import Foundation
import Testing
@testable import AccountRefresh

private final class HTTPFixture: @unchecked Sendable {
    static let shared = HTTPFixture()
    private let lock = NSLock()
    private var pending: [FixtureURLProtocol] = []
    private var captured: [URLRequest] = []
    private var capturedProtocols: [FixtureURLProtocol] = []
    var requests: [URLRequest] { lock.withLock { captured } }
    func reset() { lock.withLock { pending = []; captured = []; capturedProtocols = [] } }
    func receive(_ request: FixtureURLProtocol) {
        // URLSession may expose POST bodies as streams to URLProtocol.
        var capturedRequest = request.request
        if capturedRequest.httpBody == nil, let stream = capturedRequest.httpBodyStream {
            stream.open()
            defer { stream.close() }
            var body = Data()
            var buffer = [UInt8](repeating: 0, count: 1024)
            while true {
                let count = stream.read(&buffer, maxLength: buffer.count)
                guard count > 0 else { break }
                body.append(contentsOf: buffer.prefix(count))
            }
            capturedRequest.httpBody = body
        }
        lock.withLock { captured.append(capturedRequest); capturedProtocols.append(request); pending.append(request) }
    }
    func remove(_ request: FixtureURLProtocol) { lock.withLock { pending.removeAll { $0 === request } } }
    func respond(status: Int = 200, actor: String? = "actor-a", name: String = "Fixture", requestIndex: Int? = nil, rawBody: Data? = nil) {
        let waiting = lock.withLock {
            if let requestIndex, captured.indices.contains(requestIndex) {
                let selected = pending.filter { $0 === capturedProtocols[requestIndex] }
                pending.removeAll { selected.contains($0) }
                return selected
            }
            let value = pending; pending = []; return value
        }
        for request in waiting { request.respond(status: status, actor: actor, name: name, rawBody: rawBody) }
    }
}
private final class FixtureURLProtocol: URLProtocol, @unchecked Sendable {
    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() { HTTPFixture.shared.receive(self) }
    override func stopLoading() { HTTPFixture.shared.remove(self) }
    func respond(status: Int, actor: String?, name: String, rawBody: Data?) {
        guard let url = request.url,
              let response = HTTPURLResponse(url: url, statusCode: status, httpVersion: nil, headerFields: ["Content-Type": url.path.hasPrefix("/api/media/player/") ? "image/webp" : "application/json"]) else { return }
        var body: [String: Any] = actor.map { ["player": ["id": $0, "displayName": name, "bio": "", "generalLocation": "", "skillLevel": "any", "discoverable": false], "connectedProviders": ["apple"]] }
            ?? ["player": NSNull(), "connectedProviders": []]
        if url.path.hasSuffix("/games/notifications") {
            body = ["notifications": [
                ["id": "update-1", "kind": "approved", "createdAt": 1],
                ["id": "update-1", "kind": "approved", "createdAt": 1],
                ["id": "chat-1", "kind": "chat_message", "createdAt": 2],
                ["id": "read-1", "kind": "requested", "createdAt": 3, "readAt": 4],
                ["id": "archive-1", "kind": "removed", "createdAt": 4, "archived": true]
            ]]
        }
        if request.httpMethod == "POST", url.path.hasSuffix("/read") { body = ["ok": true] }
        do {
            let data = try rawBody ?? JSONSerialization.data(withJSONObject: body)
            client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
            client?.urlProtocol(self, didLoad: data)
            client?.urlProtocolDidFinishLoading(self)
        } catch { client?.urlProtocol(self, didFailWithError: error) }
    }
}

@Suite(.serialized) @MainActor
struct AccountRefreshTests {
    private func credential(_ token: String = "synthetic-a") -> NativeCredential {
        NativeCredential(token: token, csrfToken: "synthetic-csrf", expiresAt: Date().addingTimeInterval(3600).timeIntervalSince1970 * 1000)
    }
    private func api() async throws -> NativeCommunityAPI {
        HTTPFixture.shared.reset()
        FixtureCredentialVault.shared.save(credential())
        let config = URLSessionConfiguration.ephemeral
        config.protocolClasses = [FixtureURLProtocol.self]
        config.urlCache = nil
        let api = NativeCommunityAPI(session: URLSession(configuration: config))
        await api.unlockSession()
        try await api.restore()
        return api
    }
    private func waitForRequests(_ count: Int) async throws {
        let deadline = ContinuousClock.now.advanced(by: .seconds(3))
        while HTTPFixture.shared.requests.count < count, ContinuousClock.now < deadline { await Task.yield() }
        #expect(HTTPFixture.shared.requests.count >= count)
    }
    private func settle() async { for _ in 0..<100 { await Task.yield() } }

    @Test func latePhoto401CannotClearSameTokenRestoredSession() async throws {
        let api = try await api()
        let old = Task { try await api.playerPhoto("actor-a") }
        try await waitForRequests(1)
        await api.lockSession()
        await api.unlockSession()
        try await api.restore()
        HTTPFixture.shared.respond(status: 401, requestIndex: 0)
        do { _ = try await old.value; Issue.record("Obsolete photo response accepted") } catch { }
        #expect(await api.hasSession)
        #expect(FixtureCredentialVault.shared.read() != nil)
    }

    @Test func photo404AfterSameTokenLockUnlockIsRejected() async throws {
        let api = try await api()
        let old = Task { try await api.playerPhoto("actor-a") }
        try await waitForRequests(1)
        await api.lockSession()
        await api.unlockSession()
        try await api.restore()
        HTTPFixture.shared.respond(status: 404, requestIndex: 0)
        do { _ = try await old.value; Issue.record("Obsolete photo absence accepted") } catch { }
        #expect(await api.hasSession)
    }

    @Test func currentPhoto401StillInvalidatesSession() async throws {
        let api = try await api()
        let read = Task { try await api.playerPhoto("actor-a") }
        try await waitForRequests(1)
        HTTPFixture.shared.respond(status: 401)
        await #expect(throws: (any Error).self) { try await read.value }
        #expect(await api.hasSession == false)
        #expect(FixtureCredentialVault.shared.read() == nil)
    }

    @Test func latePhotoBytesCannotCrossAccountChange() async throws {
        let api = try await api()
        let read = Task { try await api.playerPhoto("actor-a") }
        try await waitForRequests(1)
        FixtureCredentialVault.shared.save(credential("synthetic-b"))
        try await api.restore()
        HTTPFixture.shared.respond(rawBody: Data([1, 2, 3]))
        await #expect(throws: (any Error).self) { try await read.value }
        #expect(await api.hasSession)
    }

    @Test func privatePhotoReadsRemainFreshAndPreserveGameContext() async throws {
        let api = try await api()
        let game = "00000000-0000-4000-8000-000000000001"
        for index in 0..<2 {
            let read = Task { try await api.playerPhoto("actor-a", gameID: game) }
            try await waitForRequests(index + 1)
            HTTPFixture.shared.respond(rawBody: Data([1, 2, 3]))
            #expect(try await read.value == Data([1, 2, 3]))
        }
        #expect(HTTPFixture.shared.requests.count == 2)
        for request in HTTPFixture.shared.requests {
            #expect(request.url?.query == "gameId=" + game)
            #expect(request.value(forHTTPHeaderField: "Authorization") == "Bearer synthetic-a")
            #expect(request.cachePolicy == .reloadIgnoringLocalCacheData)
        }
    }

    @Test func concurrentOwnerAvatarsShareOnlyInFlightAndCompletedReadsStayFresh() async throws {
        let api = try await api()
        let revision = UUID()
        let first = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        try await waitForRequests(1)
        let second = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        let third = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        await settle()
        #expect(HTTPFixture.shared.requests.count == 1)
        HTTPFixture.shared.respond(rawBody: Data([1, 2, 3]))
        #expect(try await first.value == Data([1, 2, 3]))
        #expect(try await second.value == Data([1, 2, 3]))
        #expect(try await third.value == Data([1, 2, 3]))
        let fresh = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        try await waitForRequests(2)
        HTTPFixture.shared.respond(status: 404)
        #expect(try await fresh.value == nil)
    }

    @Test func ownerPhotoRevisionAndTargetNeverShare() async throws {
        let api = try await api()
        let revision = UUID()
        let first = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        try await waitForRequests(1)
        let changed = Task { try await api.ownPlayerPhoto("actor-a", revision: UUID()) }
        let other = Task { try await api.ownPlayerPhoto("actor-b", revision: revision) }
        try await waitForRequests(3)
        HTTPFixture.shared.respond(status: 404)
        _ = try await (first.value, changed.value, other.value)
        #expect(HTTPFixture.shared.requests.count == 3)
    }

    @Test func canceledOwnerAvatarDoesNotCancelAnotherWaiter() async throws {
        let api = try await api()
        let revision = UUID()
        let first = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        try await waitForRequests(1)
        let second = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        await settle()
        first.cancel()
        HTTPFixture.shared.respond(rawBody: Data([1]))
        await #expect(throws: (any Error).self) { try await first.value }
        #expect(try await second.value == Data([1]))
        #expect(HTTPFixture.shared.requests.count == 1)
    }

    @Test func ownerPhotoOldSessionCannotJoinOrInvalidateRestoredRead() async throws {
        let api = try await api()
        let revision = UUID()
        let first = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        try await waitForRequests(1)
        await api.lockSession()
        await api.unlockSession()
        try await api.restore()
        let second = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        try await waitForRequests(2)
        HTTPFixture.shared.respond(status: 401, requestIndex: 0)
        await #expect(throws: (any Error).self) { try await first.value }
        #expect(await api.hasSession)
        HTTPFixture.shared.respond(requestIndex: 1, rawBody: Data([2]))
        #expect(try await second.value == Data([2]))
    }

    @Test func ownerPhotoFailureAllowsExplicitFreshRead() async throws {
        let api = try await api()
        let revision = UUID()
        let first = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        try await waitForRequests(1)
        HTTPFixture.shared.respond(status: 503)
        await #expect(throws: (any Error).self) { try await first.value }
        #expect(HTTPFixture.shared.requests.count == 1)
        let retry = Task { try await api.ownPlayerPhoto("actor-a", revision: revision) }
        try await waitForRequests(2)
        HTTPFixture.shared.respond(rawBody: Data([3]))
        #expect(try await retry.value == Data([3]))
    }

    @Test func simultaneousReadsShareOneTransportAndCompletedReadIsNotCached() async throws {
        let api = try await api()
        let first = Task { try await api.account() }
        try await waitForRequests(1)
        let second = Task { try await api.account() }
        await settle()
        #expect(HTTPFixture.shared.requests.count == 1)
        HTTPFixture.shared.respond()
        #expect(try await first.value.player?.id == "actor-a")
        #expect(try await second.value.player?.id == "actor-a")
        let next = Task { try await api.account() }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        _ = try await next.value
        #expect(HTTPFixture.shared.requests.count == 2)
    }

    @Test func canceledWaiterDoesNotCancelOtherConsumer() async throws {
        let api = try await api()
        let first = Task { try await api.account() }
        try await waitForRequests(1)
        let second = Task { try await api.account() }
        await settle()
        first.cancel()
        HTTPFixture.shared.respond()
        await #expect(throws: CancellationError.self) { try await first.value }
        #expect(try await second.value.player?.id == "actor-a")
        #expect(HTTPFixture.shared.requests.count == 1)
    }

    @Test func failureClearsFlightAndAllowsRetry() async throws {
        let api = try await api()
        let first = Task { try await api.account() }
        try await waitForRequests(1)
        HTTPFixture.shared.respond(status: 503)
        await #expect(throws: (any Error).self) { try await first.value }
        let retry = Task { try await api.account() }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        #expect(try await retry.value.player?.id == "actor-a")
    }

    @Test func differentCredentialsNeverJoinAndOldResponseIsRejected() async throws {
        let api = try await api()
        let old = Task { try await api.account() }
        try await waitForRequests(1)
        FixtureCredentialVault.shared.save(credential("synthetic-b"))
        try await api.restore()
        let new = Task { try await api.account() }
        try await waitForRequests(2)
        #expect(HTTPFixture.shared.requests.map { $0.value(forHTTPHeaderField: "Authorization") } == ["Bearer synthetic-a", "Bearer synthetic-b"])
        HTTPFixture.shared.respond(actor: "actor-b")
        await #expect(throws: (any Error).self) { try await old.value }
        #expect(try await new.value.player?.id == "actor-b")
    }

    @Test func lockUnlockWithSameTokenDoesNotReuseOldRead() async throws {
        let api = try await api()
        let old = Task { try await api.account() }
        try await waitForRequests(1)
        await api.lockSession()
        await #expect(throws: (any Error).self) { try await api.account() }
        await api.unlockSession()
        try await api.restore()
        let new = Task { try await api.account() }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        await #expect(throws: (any Error).self) { try await old.value }
        #expect(try await new.value.player?.id == "actor-a")
    }

    @Test func lateUnauthorizedResponseCannotClearUnlockedSessionWithSameToken() async throws {
        let api = try await api()
        let old = Task { try await api.account() }
        try await waitForRequests(1)
        await api.lockSession()
        await api.unlockSession()
        try await api.restore()
        HTTPFixture.shared.respond(status: 401)
        await #expect(throws: (any Error).self) { try await old.value }
        #expect(await api.hasSession)
        #expect(FixtureCredentialVault.shared.read() != nil)
        let fresh = Task { try await api.account() }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        #expect(try await fresh.value.player?.id == "actor-a")
    }

    @Test func invalidationRejectsLateReadAndPreventsNewTransport() async throws {
        let api = try await api()
        let old = Task { try await api.account() }
        try await waitForRequests(1)
        await api.invalidate()
        HTTPFixture.shared.respond()
        await #expect(throws: (any Error).self) { try await old.value }
        await #expect(throws: (any Error).self) { try await api.account() }
        #expect(HTTPFixture.shared.requests.count == 1)
    }

    @Test func storeRefreshesShareTransportAndRetainPhotoFreshness() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.biometricUnlockEnabled = false
        store.isSessionLocked = false
        let first = Task { await store.refresh() }
        try await waitForRequests(1)
        let second = Task { await store.refresh() }
        await settle()
        HTTPFixture.shared.respond()
        await first.value; await second.value
        #expect(HTTPFixture.shared.requests.count == 1)
        #expect(store.player?.id == "actor-a")
        let revision = store.photoRevision
        let fresh = Task { await store.refresh() }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        await fresh.value
        #expect(store.photoRevision != revision)
    }

    @Test func profileMutationRequiresFreshReadAndRejectsPreMutationResponse() async throws {
        let api = try await api()
        let old = Task { try await api.account() }
        try await waitForRequests(1)
        let patch = Task {
            let _: NativeCommunityAPI.Empty = try await api.request("auth/me", method: "PATCH", body: Data("{}".utf8))
        }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        try await patch.value
        await #expect(throws: (any Error).self) { try await old.value }
        let fresh = Task { try await api.account() }
        try await waitForRequests(3)
        HTTPFixture.shared.respond(name: "Updated")
        #expect(try await fresh.value.player?.displayName == "Updated")
    }

    @Test func logoutRejectsPendingReadAndClearsCredential() async throws {
        let api = try await api()
        let old = Task { try await api.account() }
        try await waitForRequests(1)
        let logout = Task { try await api.logout() }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        try await logout.value
        await #expect(throws: (any Error).self) { try await old.value }
        #expect(await api.hasSession == false)
        await #expect(throws: (any Error).self) { try await api.account() }
    }

    @Test func unauthorizedReadClearsAccountAndDoesNotStickAsCachedFailure() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.biometricUnlockEnabled = false
        store.isSessionLocked = false
        let refresh = Task { await store.refresh() }
        try await waitForRequests(1)
        HTTPFixture.shared.respond(status: 401)
        await refresh.value
        #expect(store.player == nil && store.connectedProviders.isEmpty)
        #expect(await api.hasSession == false)
        #expect(FixtureCredentialVault.shared.read() == nil)
    }

    @Test func nilAccountResponseInvalidatesSession() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.biometricUnlockEnabled = false
        store.isSessionLocked = false
        let refresh = Task { await store.refresh() }
        try await waitForRequests(1)
        HTTPFixture.shared.respond(actor: nil)
        await refresh.value
        #expect(store.player == nil && store.connectedProviders.isEmpty)
        #expect(await api.hasSession == false)
    }

    @Test func storeLockPreventsLateAccountPublication() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.biometricUnlockEnabled = false
        store.isSessionLocked = false
        let refresh = Task { await store.refresh() }
        try await waitForRequests(1)
        store.biometricUnlockEnabled = true
        store.lockSession()
        await settle()
        HTTPFixture.shared.respond()
        await refresh.value
        #expect(store.isSessionLocked && store.player == nil)
    }

    @Test func postProviderExchangeRefreshBypassesNormalRefreshSuppression() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.biometricUnlockEnabled = false
        store.isSessionLocked = false
        store.beginProviderAuthorization()
        await store.refresh()
        #expect(HTTPFixture.shared.requests.isEmpty)
        let exchange = Task { try await api.exchangeProvider(challengeId: "synthetic", idToken: "synthetic", linking: true) }
        try await waitForRequests(1)
        HTTPFixture.shared.respond()
        try await exchange.value
        let refresh = Task { await store.refresh(allowDuringProviderAuthorization: true) }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        await refresh.value
        #expect(store.player?.id == "actor-a")
        store.endProviderAuthorization()
    }

    @Test func providerAuthorizationInvalidatesOldStoreResponse() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.biometricUnlockEnabled = false
        store.isSessionLocked = false
        let old = Task { await store.refresh() }
        try await waitForRequests(1)
        store.beginProviderAuthorization()
        HTTPFixture.shared.respond()
        await old.value
        #expect(store.player == nil)
        await store.refresh()
        #expect(HTTPFixture.shared.requests.count == 1)
        store.endProviderAuthorization()
    }

    @Test func inboxAndBadgeShareOneReadAndDeduplicateUnread() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.isSessionLocked = false
        store.player = NativePlayer(id: "actor-a", displayName: "Fixture", bio: "", generalLocation: "", skillLevel: "any", discoverable: false)
        let summary = NativeNotificationSummary(api: api)
        let badge = Task { await summary.refresh(account: store) }
        try await waitForRequests(1)
        let inbox = Task { try await api.notifications(scope: summary.readScope) }
        await settle()
        #expect(HTTPFixture.shared.requests.count == 1)
        HTTPFixture.shared.respond()
        let result = try await inbox.value
        await badge.value
        #expect(result.uniqueNotifications.count == 4)
        #expect(summary.unreadCount == 2)
        let fresh = Task { try await api.notifications(scope: summary.readScope) }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        _ = try await fresh.value
    }

    @Test func notificationCancellationDoesNotCancelInboxConsumer() async throws {
        let api = try await api()
        let scope = UUID()
        let badge = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(1)
        let inbox = Task { try await api.notifications(scope: scope) }
        await settle()
        badge.cancel()
        HTTPFixture.shared.respond()
        await #expect(throws: CancellationError.self) { try await badge.value }
        #expect(try await inbox.value.uniqueNotifications.count == 4)
        #expect(HTTPFixture.shared.requests.count == 1)
    }

    @Test func notificationFailureAllowsFreshRetry() async throws {
        let api = try await api()
        let scope = UUID()
        let old = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(1)
        HTTPFixture.shared.respond(status: 503)
        await #expect(throws: (any Error).self) { try await old.value }
        let retry = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        #expect(try await retry.value.uniqueNotifications.count == 4)
    }

    @Test func notificationReadMutationSeparatesReadbackAndRejectsOldResponse() async throws {
        let api = try await api()
        let scope = UUID()
        let old = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(1)
        let mutation = Task {
            let _: NativeCommunityAPI.Empty = try await api.request("games/notifications/read", method: "POST", body: Data("{}".utf8))
        }
        try await waitForRequests(2)
        HTTPFixture.shared.respond(requestIndex: 1)
        try await mutation.value
        let readback = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(3)
        HTTPFixture.shared.respond(requestIndex: 2)
        #expect(try await readback.value.uniqueNotifications.count == 4)
        HTTPFixture.shared.respond(requestIndex: 0)
        await #expect(throws: (any Error).self) { try await old.value }
    }

    @Test func notificationLate401AfterLockCannotClearRestoredSession() async throws {
        let api = try await api()
        let scope = UUID()
        let old = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(1)
        await api.lockSession()
        await api.unlockSession()
        try await api.restore()
        let fresh = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(2)
        HTTPFixture.shared.respond(status: 401, requestIndex: 0)
        await #expect(throws: (any Error).self) { try await old.value }
        #expect(await api.hasSession)
        HTTPFixture.shared.respond(requestIndex: 1)
        #expect(try await fresh.value.uniqueNotifications.count == 4)
    }

    @Test func notificationDifferentActorNeverJoinsOldRead() async throws {
        let api = try await api()
        let scope = UUID()
        let old = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(1)
        FixtureCredentialVault.shared.save(credential("synthetic-b"))
        try await api.restore()
        let fresh = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        await #expect(throws: (any Error).self) { try await old.value }
        _ = try await fresh.value
        #expect(HTTPFixture.shared.requests.map { $0.value(forHTTPHeaderField: "Authorization") } == ["Bearer synthetic-a", "Bearer synthetic-b"])
    }

    @Test func notificationLifecycleScopePreventsBackgroundReadReuse() async throws {
        let api = try await api()
        let summary = NativeNotificationSummary(api: api)
        let old = Task { try await api.notifications(scope: summary.readScope) }
        try await waitForRequests(1)
        let oldScope = summary.readScope
        summary.clear()
        #expect(summary.readScope != oldScope)
        let fresh = Task { try await api.notifications(scope: summary.readScope) }
        try await waitForRequests(2)
        HTTPFixture.shared.respond()
        _ = try await old.value
        _ = try await fresh.value
    }

    @Test func visibleInboxPausesSummaryReadsAndOwnerReleaseIsIndependent() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.isSessionLocked = false
        store.player = NativePlayer(id: "actor-a", displayName: "Fixture", bio: "", generalLocation: "", skillLevel: "any", discoverable: false)
        let summary = NativeNotificationSummary(api: api)
        let first = UUID(), second = UUID()
        summary.setInboxVisible(true, owner: first)
        summary.setInboxVisible(true, owner: second)
        summary.setInboxVisible(false, owner: first)
        await summary.refresh(account: store)
        #expect(summary.inboxIsVisible && HTTPFixture.shared.requests.isEmpty)
        summary.setInboxVisible(false, owner: second)
        #expect(!summary.inboxIsVisible)
        let refresh = Task { await summary.refresh(account: store) }
        try await waitForRequests(1)
        HTTPFixture.shared.respond()
        await refresh.value
        #expect(summary.unreadCount == 2)
    }


    @Test func chatReadMutationInvalidatesNotificationRead() async throws {
        let api = try await api()
        let scope = UUID()
        let old = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(1)
        let read = Task {
            let _: NativeCommunityAPI.Empty = try await api.request("games/synthetic/chat/read", method: "POST", body: Data("{}".utf8))
        }
        try await waitForRequests(2)
        HTTPFixture.shared.respond(requestIndex: 1)
        try await read.value
        HTTPFixture.shared.respond(requestIndex: 0)
        await #expect(throws: (any Error).self) { try await old.value }
    }

    @Test func logoutRejectsNotificationReadAndPreventsAnotherTransport() async throws {
        let api = try await api()
        let scope = UUID()
        let old = Task { try await api.notifications(scope: scope) }
        try await waitForRequests(1)
        let logout = Task { try await api.logout() }
        try await waitForRequests(2)
        HTTPFixture.shared.respond(requestIndex: 1)
        try await logout.value
        HTTPFixture.shared.respond(requestIndex: 0)
        await #expect(throws: (any Error).self) { try await old.value }
        await #expect(throws: (any Error).self) { try await api.notifications(scope: scope) }
        #expect(HTTPFixture.shared.requests.count == 2)
    }

    @Test func summaryFailureIsUnknownAndDoesNotRestartLifecycleScope() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.isSessionLocked = false
        store.player = NativePlayer(id: "actor-a", displayName: "Fixture", bio: "", generalLocation: "", skillLevel: "any", discoverable: false)
        let summary = NativeNotificationSummary(api: api)
        let refresh = Task { await summary.refresh(account: store) }
        try await waitForRequests(1)
        HTTPFixture.shared.respond(status: 503)
        await refresh.value
        #expect(summary.unreadCount == nil)
        let scope = summary.readScope
        summary.clear(invalidateReads: false)
        #expect(summary.readScope == scope)
    }

    @Test func summaryClearPreventsLatePrivatePublication() async throws {
        let api = try await api()
        let store = NativeAccountStore(api: api)
        store.isSessionLocked = false
        store.player = NativePlayer(id: "actor-a", displayName: "Fixture", bio: "", generalLocation: "", skillLevel: "any", discoverable: false)
        let summary = NativeNotificationSummary(api: api)
        let refresh = Task { await summary.refresh(account: store) }
        try await waitForRequests(1)
        summary.clear()
        HTTPFixture.shared.respond()
        await refresh.value
        #expect(summary.unreadCount == nil && summary.actorID == nil)
        store.isSessionLocked = true
        await summary.refresh(account: store)
        #expect(HTTPFixture.shared.requests.count == 1)
    }


    @Test func readBatchIsSequentialAndUsesOnlyExplicitSnapshot() async throws {
        let api = try await api()
        let batch = Task { try await NativeNotificationReadBatch.mark(["one", "two"], api: api) { true } }
        try await waitForRequests(1)
        await settle()
        #expect(HTTPFixture.shared.requests.count == 1)
        HTTPFixture.shared.respond(requestIndex: 0)
        try await waitForRequests(2)
        HTTPFixture.shared.respond(requestIndex: 1)
        try await batch.value
        let ids = try HTTPFixture.shared.requests.map { request in
            let body = try #require(request.httpBody)
            let json = try #require(JSONSerialization.jsonObject(with: body) as? [String: String])
            return json["id"]
        }
        #expect(ids == ["one", "two"])
        #expect(HTTPFixture.shared.requests.allSatisfy { $0.httpMethod == "POST" })
    }

    @Test func readBatchStopsAfterPartialFailureWithoutReplay() async throws {
        let api = try await api()
        let batch = Task { try await NativeNotificationReadBatch.mark(["one", "two", "three"], api: api) { true } }
        try await waitForRequests(1)
        HTTPFixture.shared.respond(requestIndex: 0)
        try await waitForRequests(2)
        HTTPFixture.shared.respond(status: 503, requestIndex: 1)
        do { try await batch.value; Issue.record("Expected partial failure") }
        catch let error as NativeNotificationReadFailure { #expect(error.confirmed == 1) }
        #expect(HTTPFixture.shared.requests.count == 2)
    }

    @Test func readBatchRejectsMalformedAndNegativeAcknowledgements() async throws {
        for payload in [Data("{}".utf8), Data("{\"ok\":false}".utf8)] {
            let api = try await api()
            let batch = Task { try await NativeNotificationReadBatch.mark(["one", "two"], api: api) { true } }
            try await waitForRequests(1)
            HTTPFixture.shared.respond(rawBody: payload)
            do { try await batch.value; Issue.record("Expected invalid acknowledgement") }
            catch let error as NativeNotificationReadFailure { #expect(error.confirmed == 0) }
            #expect(HTTPFixture.shared.requests.count == 1)
        }
    }

    @Test func readBatchStopsWhenInboxBecomesHidden() async throws {
        let api = try await api()
        var visible = true
        let batch = Task { try await NativeNotificationReadBatch.mark(["one", "two"], api: api) { visible } }
        try await waitForRequests(1)
        visible = false
        HTTPFixture.shared.respond()
        do { try await batch.value; Issue.record("Expected visibility cancellation") }
        catch let error as NativeNotificationReadFailure {
            #expect(error.confirmed == 1)
            #expect(error.underlying is CancellationError)
        }
        #expect(HTTPFixture.shared.requests.count == 1)
    }

    @Test func readBatchCancellationPreventsFurtherWrites() async throws {
        let api = try await api()
        let batch = Task { try await NativeNotificationReadBatch.mark(["one", "two"], api: api) { true } }
        try await waitForRequests(1)
        batch.cancel()
        do { try await batch.value; Issue.record("Expected cancellation") }
        catch let error as NativeNotificationReadFailure { #expect(error.confirmed == 0) }
        #expect(HTTPFixture.shared.requests.count == 1)
    }

    @Test func pinnedReadCannotSendAfterSameTokenLockUnlock() async throws {
        let api = try await api()
        let session = try await api.authenticatedReadSession()
        await api.lockSession()
        await api.unlockSession()
        try await api.restore()
        await #expect(throws: (any Error).self) { try await api.markNotificationRead("one", session: session) }
        #expect(HTTPFixture.shared.requests.isEmpty)
    }

    @Test func readBatchCannotContinueInAnotherAccount() async throws {
        let api = try await api()
        let batch = Task { try await NativeNotificationReadBatch.mark(["one", "two"], api: api) { true } }
        try await waitForRequests(1)
        FixtureCredentialVault.shared.save(credential("synthetic-b"))
        try await api.restore()
        HTTPFixture.shared.respond()
        do { try await batch.value; Issue.record("Expected account boundary failure") }
        catch let error as NativeNotificationReadFailure { #expect(error.confirmed == 0) }
        #expect(HTTPFixture.shared.requests.count == 1)
        #expect(await api.hasSession)
    }

    @Test func staleMutationDoesNotInvalidateCurrentNotificationRead() async throws {
        let api = try await api()
        let oldSession = try await api.authenticatedReadSession()
        await api.lockSession()
        await api.unlockSession()
        try await api.restore()
        let fresh = Task { try await api.notifications(scope: UUID()) }
        try await waitForRequests(1)
        await #expect(throws: (any Error).self) { try await api.markNotificationRead("one", session: oldSession) }
        HTTPFixture.shared.respond()
        #expect(try await fresh.value.uniqueNotifications.count == 4)
        #expect(HTTPFixture.shared.requests.count == 1)
    }


    @Test func lateMapSchedule401CannotClearAnotherActorsSession() async throws {
        let api = try await api()
        let session = try await api.authenticatedReadSession()
        let old = Task {
            let page: NativeSchedulePage = try await api.request("games/mine",
                expectedSessionFingerprint: session.fingerprint, expectedAccountReadEpoch: session.epoch)
            return page
        }
        try await waitForRequests(1)
        FixtureCredentialVault.shared.save(credential("synthetic-b"))
        try await api.restore()
        HTTPFixture.shared.respond(status: 401)
        await #expect(throws: (any Error).self) { try await old.value }
        #expect(await api.hasSession)
        #expect(FixtureCredentialVault.shared.read()?.token == "synthetic-b")
    }

    @Test func mapDetailPinnedBeforeLockCannotDispatchAfterSameTokenUnlock() async throws {
        let api = try await api()
        let session = try await api.authenticatedReadSession()
        await api.lockSession()
        await api.unlockSession()
        try await api.restore()
        await #expect(throws: (any Error).self) {
            let _: CommunityGameDetail = try await api.request("games/synthetic",
                expectedSessionFingerprint: session.fingerprint, expectedAccountReadEpoch: session.epoch)
        }
        #expect(HTTPFixture.shared.requests.isEmpty)
    }

}
