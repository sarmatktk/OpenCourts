import Foundation
import Testing
@testable import AccountRefresh

@MainActor private final class ActionLoadProbe {
    var started = false
    var finished = false
    var canceled = false
}

@MainActor struct ActionLifetimeTests {
    private func wait(until condition: @MainActor () -> Bool) async throws {
        let deadline = ContinuousClock.now.advanced(by: .seconds(3))
        while !condition(), ContinuousClock.now < deadline { await Task.yield() }
        try #require(condition())
    }

    @Test func screenInvalidationCancelsOwnedLoadAndChangesContext() async throws {
        let lifetime = NativeGameParticipationLifetime()
        defer { lifetime.invalidate() }
        let revision = lifetime.revision
        let probe = ActionLoadProbe()
        lifetime.startLoading {
            probe.started = true
            try? await Task.sleep(for: .seconds(30))
            probe.canceled = Task.isCancelled
            probe.finished = true
        }
        try await wait { probe.started }
        lifetime.invalidate()
        try await wait { probe.finished }
        #expect(probe.canceled)
        #expect(lifetime.revision != revision)
    }

    @Test func invalidationBeforeTaskStartsDoesNotRunObsoleteOperation() async throws {
        let lifetime = NativeGameParticipationLifetime()
        defer { lifetime.invalidate() }
        let old = ActionLoadProbe()
        let current = ActionLoadProbe()
        lifetime.startLoading { old.started = true }
        lifetime.invalidate()
        lifetime.startLoading { current.started = true; current.finished = true }
        try await wait { current.finished }
        #expect(!old.started)
    }

    @Test func replacingLoadCancelsPreviousWorkWithoutCancelingReplacement() async throws {
        let lifetime = NativeGameParticipationLifetime()
        defer { lifetime.invalidate() }
        let first = ActionLoadProbe()
        let second = ActionLoadProbe()
        lifetime.startLoading {
            first.started = true
            try? await Task.sleep(for: .seconds(30))
            first.canceled = Task.isCancelled
            first.finished = true
        }
        try await wait { first.started }
        lifetime.startLoading {
            second.started = true
            second.canceled = Task.isCancelled
            second.finished = true
        }
        try await wait { first.finished && second.finished }
        #expect(first.canceled)
        #expect(second.started && !second.canceled)
    }
}
