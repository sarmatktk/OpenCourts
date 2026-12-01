import Foundation

// Fixtures only: no access to actual Keychain, LocalAuthentication or push services.
final class FixtureCredentialVault: @unchecked Sendable {
    static let shared = FixtureCredentialVault()
    private let lock = NSLock()
    private var credential: NativeCredential?
    func read() -> NativeCredential? { lock.withLock { credential } }
    func save(_ value: NativeCredential?) { lock.withLock { credential = value } }
}
enum NativeKeychain {
    static func read() throws -> NativeCredential? { FixtureCredentialVault.shared.read() }
    static func save(_ value: NativeCredential) throws { FixtureCredentialVault.shared.save(value) }
    static func clear() { FixtureCredentialVault.shared.save(nil) }
}
enum FixturePolicy { case deviceOwnerAuthenticationWithBiometrics, deviceOwnerAuthentication }
enum FixtureBiometry { case faceID, touchID, none }
final class LAContext: Sendable {
    let biometryType = FixtureBiometry.none
    func canEvaluatePolicy(_ policy: FixturePolicy, error: inout NSError?) -> Bool { false }
    @discardableResult func evaluatePolicy(_ policy: FixturePolicy, localizedReason: String) async throws -> Bool { false }
}
@MainActor final class NativePushCoordinator {
    static let shared = NativePushCoordinator()
    func accountChanged(to playerID: String?) {}
}
enum CommunityError: LocalizedError {
    case invalidResponse, unavailable, accessChanged
    var errorDescription: String? { "Synthetic transport failure" }
}

struct UNUserNotificationCenter: Sendable {
    static func current() -> Self { Self() }
    func setBadgeCount(_ count: Int) async throws {}
}

// Transport/session checks use an identity transform; UIKit decoding is not tested here.
enum NativeCoverSelection {
    static func thumbnailData(_ data: Data) throws -> Data { data }
}
