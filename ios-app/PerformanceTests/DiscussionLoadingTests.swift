import Foundation
import Testing
@testable import AccountRefresh

@Suite @MainActor
struct DiscussionLoadingTests {
    private let actor = "actor-a"
    private func id(_ number: Int) -> String { String(format: "00000000-0000-4000-8000-%012d", number) }
    private func row(_ number: Int, body: String? = nil, locked: Int = 0) -> [String: Any] {
        ["id": id(number), "authorId": actor, "displayName": "Fixture", "body": body ?? "Body \(number)",
         "title": "Thread \(number)", "createdAt": number * 1000, "updatedAt": number * 1000,
         "version": 1, "likes": 0, "liked": 0, "locked": locked, "muted": 0, "commentCount": 4]
    }
    private func page(_ numbers: [Int], replies: Bool = false, next: String? = nil,
                      available: Bool = true, locked: Int = 0, body: String? = nil,
                      total: Int = 4) throws -> NativeDiscussionPage {
        var data: [String: Any] = ["available": available, "total": total, "viewerId": actor, "canManage": true]
        if let next { data["next"] = next }
        data[replies ? "comments" : "posts"] = numbers.map { row($0, body: body) }
        if replies { data["post"] = row(100, locked: locked) }
        return try JSONDecoder().decode(NativeDiscussionPage.self, from: JSONSerialization.data(withJSONObject: data))
    }

    @Test func retainedPostPagesAreFreshOrderedAndFinallyAuthorized() async throws {
        var events: [String] = []
        let value = try await NativeDiscussionLoader.load(actor: actor, postID: nil, desiredPages: 2) { before in
            events.append(before ?? "latest")
            return try before == nil ? page([4, 3], next: "older", body: "Fresh body") : page([2, 1], body: "Fresh body")
        } validateMembership: { events.append("membership") } isCurrent: { true }
        #expect(events == ["latest", "older", "membership"])
        #expect(value.rows.map(\.id) == [4, 3, 2, 1].map(id))
        #expect(value.rows.allSatisfy { $0.body == "Fresh body" })
        #expect(value.loadedPages == 2)
        #expect(value.next == nil)
    }

    @Test func repliesRetainAscendingOrderAndRecheckLatestPostAfterMembership() async throws {
        var events: [String] = []
        var latestReads = 0
        let value = try await NativeDiscussionLoader.load(actor: actor, postID: id(100), desiredPages: 2) { before in
            events.append(before ?? "latest")
            if before != nil { return try page([1, 2], replies: true) }
            latestReads += 1
            return try page([3, 4], replies: true, next: "older", locked: latestReads > 1 ? 1 : 0)
        } validateMembership: { events.append("membership") } isCurrent: { true }
        #expect(events == ["latest", "older", "membership", "latest"])
        #expect(value.rows.map(\.id) == [1, 2, 3, 4].map(id))
        #expect(value.page.post?.locked == 1)
    }

    @Test func disappearingDuringFirstPageStopsFurtherPrivateReads() async throws {
        var visible = true
        var reads = 0
        var checks = 0
        await #expect(throws: CancellationError.self) {
            try await NativeDiscussionLoader.load(actor: actor, postID: nil, desiredPages: 2) { _ in
                reads += 1; visible = false; return try page([4, 3], next: "older")
            } validateMembership: { checks += 1 } isCurrent: { visible }
        }
        #expect(reads == 1)
        #expect(checks == 0)
    }

    @Test func disappearingDuringOlderPageStopsMembershipAndPublication() async throws {
        var current = true
        var checks = 0
        await #expect(throws: CancellationError.self) {
            try await NativeDiscussionLoader.load(actor: actor, postID: nil, desiredPages: 2) { before in
                if before == nil { return try page([4, 3], next: "older") }
                current = false; return try page([2, 1])
            } validateMembership: { checks += 1 } isCurrent: { current }
        }
        #expect(checks == 0)
    }

    @Test func membershipRevocationNeverReturnsPrivateSnapshotOrFetchesLatestAgain() async throws {
        var reads = 0
        await #expect(throws: CommunityError.self) {
            try await NativeDiscussionLoader.load(actor: actor, postID: id(100), desiredPages: 2) { before in
                reads += 1
                return try before == nil ? page([3, 4], replies: true, next: "older") : page([1, 2], replies: true)
            } validateMembership: { throw CommunityError.accessChanged } isCurrent: { true }
        }
        #expect(reads == 2)
    }

    @Test(arguments: ["duplicate", "order", "cursor"])
    func invalidHistoryCannotReturnACompleteSnapshot(_ failure: String) async throws {
        var membershipReads = 0
        await #expect(throws: (any Error).self) {
            try await NativeDiscussionLoader.load(actor: actor, postID: nil, desiredPages: 2) { before in
                if before == nil { return try page([4, 3], next: "older") }
                switch failure {
                case "duplicate": return try page([3, 2])
                case "order": return try page([1, 2])
                default: return try page([2, 1], next: "older")
                }
            } validateMembership: { membershipReads += 1 } isCurrent: { true }
        }
        #expect(membershipReads == 0)
    }

    @Test func laterPageFailureDoesNotReturnPartialHistory() async throws {
        var reads = 0
        await #expect(throws: URLError.self) {
            try await NativeDiscussionLoader.load(actor: actor, postID: nil, desiredPages: 2) { before in
                reads += 1
                if before != nil { throw URLError(.notConnectedToInternet) }
                return try page([4, 3], next: "older")
            } validateMembership: { Issue.record("Membership must not run after failed history") } isCurrent: { true }
        }
        #expect(reads == 2)
    }

    @Test func cancelledTaskDispatchesNoRequests() async throws {
        var reads = 0
        let task = Task {
            try await NativeDiscussionLoader.load(actor: actor, postID: nil, desiredPages: 1) { _ in
                reads += 1; return try page([])
            } validateMembership: {} isCurrent: { true }
        }
        task.cancel()
        await #expect(throws: CancellationError.self) { try await task.value }
        #expect(reads == 0)
    }

    @Test func unavailableResultStillChecksMembershipAndReturnsNoRows() async throws {
        var checks = 0
        let result = try await NativeDiscussionLoader.load(actor: actor, postID: nil, desiredPages: 1) { _ in
            try page([4, 3], available: false)
        } validateMembership: { checks += 1 } isCurrent: { true }
        #expect(checks == 1)
        #expect(result.rows.isEmpty)
        #expect(!result.page.available)
    }

    @Test func emptyFirstPageDoesNotRequestPhantomRetainedPages() async throws {
        var reads = 0
        var checks = 0
        let result = try await NativeDiscussionLoader.load(actor: actor, postID: nil, desiredPages: 10) { _ in
            reads += 1; return try page([], total: 0)
        } validateMembership: { checks += 1 } isCurrent: { true }
        #expect(reads == 1)
        #expect(checks == 1)
        #expect(result.page.available)
        #expect(result.page.total == 0)
        #expect(result.rows.isEmpty)
        #expect(result.next == nil)
        #expect(result.loadedPages == 1)
    }
}
