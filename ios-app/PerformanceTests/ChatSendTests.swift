import Foundation
import Testing
@testable import AccountRefresh

@Suite @MainActor
struct ChatSendTests {
    private let actor = "actor-a"
    private let room = "00000000-0000-4000-8000-000000000021"
    private let message = "00000000-0000-4000-8000-000000000022"

    private func state(_ changes: [String: Any] = [:]) throws -> NativeChatPage {
        var value: [String: Any] = ["available": true, "expired": false, "canSend": true,
            "roomId": room, "viewerId": actor, "expiresAt": 1893456000000.0,
            "messages": [], "audience": [], "hasOlder": false]
        value.merge(changes) { _, new in new }
        return try JSONDecoder().decode(NativeChatPage.self, from: JSONSerialization.data(withJSONObject: value))
    }

    @Test func stateOnlyAuthorizesWithoutReplacingHistoryAndPostsStableBody() async throws {
        let pending = try NativeChatSendAttempt(actorID: actor, roomID: room, text: "  hello  ")
        var sent: [Data] = []
        let ack = try await NativeChatSendFlow.send(pending, state: { try state() }, post: {
            sent.append($0)
            return NativeChatSent(id: message, seq: 1)
        }, isCurrent: { true })
        #expect(ack.id == message)
        #expect(sent == [pending.data])
        let payload = try #require(JSONSerialization.jsonObject(with: sent[0]) as? [String: String])
        #expect(payload["body"] == "hello")
        #expect(payload["clientId"] == pending.clientID)
    }

    @Test(arguments: ["unavailable", "expired", "readOnly", "wrongViewer", "wrongRoom", "pastExpiry"])
    func rejectedPreflightNeverWrites(_ reason: String) async throws {
        let changes: [String: Any] = switch reason {
        case "unavailable": ["available": false]
        case "expired": ["expired": true]
        case "readOnly": ["canSend": false]
        case "wrongViewer": ["viewerId": "actor-b"]
        case "wrongRoom": ["roomId": "other-room"]
        default: ["expiresAt": 1.0]
        }
        let pending = try NativeChatSendAttempt(actorID: actor, roomID: room, text: "private message")
        var writes = 0
        await #expect(throws: (any Error).self) {
            try await NativeChatSendFlow.send(pending, state: { try state(changes) }, post: { _ in
                writes += 1; return NativeChatSent(id: message, seq: 1)
            }, isCurrent: { true })
        }
        #expect(writes == 0)
    }

    @Test func lifecycleChangesDuringPreflightStopTheWrite() async throws {
        let pending = try NativeChatSendAttempt(actorID: actor, roomID: room, text: "hello")
        var current = true
        var writes = 0
        await #expect(throws: CancellationError.self) {
            try await NativeChatSendFlow.send(pending, state: {
                current = false; return try state()
            }, post: { _ in writes += 1; return NativeChatSent(id: message, seq: 1) }, isCurrent: { current })
        }
        #expect(writes == 0)
    }

    @Test func lateAcknowledgementCannotConfirmAnObsoleteScreen() async throws {
        let pending = try NativeChatSendAttempt(actorID: actor, roomID: room, text: "hello")
        var current = true
        await #expect(throws: CancellationError.self) {
            try await NativeChatSendFlow.send(pending, state: { try state() }, post: { _ in
                current = false; return NativeChatSent(id: message, seq: 1)
            }, isCurrent: { current })
        }
    }

    @Test func uncertainFailureDoesNotReplayAndExplicitRetryKeepsClientID() async throws {
        let pending = try NativeChatSendAttempt(actorID: actor, roomID: room, text: "hello")
        var writes: [Data] = []
        await #expect(throws: URLError.self) {
            try await NativeChatSendFlow.send(pending, state: { try state() }, post: {
                writes.append($0); throw URLError(.timedOut)
            }, isCurrent: { true })
        }
        #expect(writes == [pending.data])
        _ = try await NativeChatSendFlow.send(pending, state: { try state() }, post: {
            writes.append($0); return NativeChatSent(id: message, seq: 1)
        }, isCurrent: { true })
        #expect(writes == [pending.data, pending.data])
    }

    @Test func malformedAcknowledgementsAreNeverConfirmed() throws {
        for json in ["{}", "{\"id\":\"\",\"seq\":1}", "{\"id\":\"not-an-id\",\"seq\":1}",
                     "{\"id\":\"00000000-0000-4000-8000-000000000022\",\"seq\":0}"] {
            #expect(throws: (any Error).self) {
                try JSONDecoder().decode(NativeChatSent.self, from: Data(json.utf8)).validated()
            }
        }
    }

    @Test func serverRejectionRemainsARejectionWithoutReplay() async throws {
        let pending = try NativeChatSendAttempt(actorID: actor, roomID: room, text: "hello")
        var writes = 0
        do {
            _ = try await NativeChatSendFlow.send(pending, state: { try state() }, post: { _ in
                writes += 1; throw NSError(domain: "OpenCourts", code: 422)
            }, isCurrent: { true })
            Issue.record("Rejection was confirmed as success")
        } catch { #expect((error as NSError).code == 422) }
        #expect(writes == 1)
    }

    @Test func textMatchesServerUTF16AndControlCharacterBoundaries() throws {
        #expect(NativeChatText.isValid(String(repeating: "😀", count: 1000)))
        #expect(!NativeChatText.isValid(String(repeating: "😀", count: 1001)))
        #expect(!NativeChatText.isValid("\u{0001}"))
        #expect(!NativeChatText.isValid("  \n "))
    }

    @Test func closureNoticeUsesConfirmedCancellationAndElapsedReplyWindow() throws {
        let past: Double = 1000
        let now: Double = 2000
        let closed = try state(["canSend": false, "closesAt": past, "series": false])
        #expect(NativeChatClosure.reason(for: closed, gameStatus: "cancelled", now: now) == .cancelled)
        #expect(NativeChatClosure.reason(for: closed, gameStatus: "scheduled", now: now) == .replyWindowEnded)
        let unnamed = try state(["canSend": false, "closesAt": 3000.0])
        #expect(NativeChatClosure.reason(for: unnamed, gameStatus: "scheduled", now: now) == .readOnly)
        #expect(NativeChatClosure.reason(for: try state(), gameStatus: "cancelled", now: now) == nil)
        let series = try state(["canSend": false, "closesAt": past, "series": true])
        #expect(NativeChatClosure.reason(for: series, gameStatus: "scheduled", now: now) == .readOnly)
        #expect(NativeChatClosure.reason(for: series, gameStatus: "cancelled", now: now) == .readOnly)
        let expired = try state(["canSend": false, "expired": true])
        #expect(NativeChatClosure.reason(for: expired, gameStatus: "cancelled", now: now) == nil)
        let unavailable = try state(["canSend": false, "available": false])
        #expect(NativeChatClosure.reason(for: unavailable, gameStatus: "cancelled", now: now) == nil)
    }
}
