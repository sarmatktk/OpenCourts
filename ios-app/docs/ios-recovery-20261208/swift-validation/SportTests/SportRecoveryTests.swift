import Foundation
import Testing
@testable import SportRecovery

@Suite(.serialized) struct SportRecoveryTests {
    @Test func firstLaunchAndSavedSelection() {
        let old = UserDefaults.standard.object(forKey: NativeSport.storageKey)
        defer { UserDefaults.standard.set(old, forKey: NativeSport.storageKey) }
        UserDefaults.standard.removeObject(forKey: NativeSport.storageKey)
        #expect(NativeSport.selected == .tennis)
        UserDefaults.standard.set("invalid", forKey: NativeSport.storageKey)
        #expect(NativeSport.selected == .tennis)
        UserDefaults.standard.set("pickleball", forKey: NativeSport.storageKey)
        #expect(NativeSport.selected == .pickleball)
    }
    @Test func membershipAndAccountContracts() {
        let all = [URLQueryItem(name: "scope", value: "all")]
        #expect(NativeSport.query("groups/mine", items: all) == all)
        for path in ["auth/me", "games/mine", "games/notifications", "groups/id", "games/id"] {
            #expect(NativeSport.query(path, items: []).isEmpty)
        }
    }
    @Test func explicitGroupContextSurvivesBrowsing() {
        let explicit = [URLQueryItem(name: "sport", value: "pickleball"), URLQueryItem(name: "groupId", value: "synthetic")]
        #expect(NativeSport.query("games/feed", items: explicit) == explicit)
        #expect(NativeSport.query("groups", items: []).contains(where: { $0.name == "sport" }))
    }
    @Test func sharedCountsAndEnvironment() {
        let shared = ["sport": "tennis;pickleball", "count": "6"]
        #expect(NativeCourtSportPolicy.count(shared, sport: .tennis) == nil)
        #expect(NativeCourtSportPolicy.count(shared, sport: .pickleball) == nil)
        #expect(NativeCourtSportPolicy.count(["sport": "pickleball", "count": "4"], sport: .pickleball) == 4)
        #expect(NativeCourtSportPolicy.count(["sport": "tennis", "count": "-1"], sport: .tennis) == nil)
        #expect(NativeCourtSportPolicy.environment(["covered": "yes"]) == "covered_outdoor")
        #expect(NativeCourtSportPolicy.environment(["indoor": "yes"]) == "indoor")
        #expect(NativeCourtSportPolicy.environment([:]) == "unknown")
    }
    @Test func independentDiscoveryDefaults() throws {
        let preferences = try JSONDecoder().decode(NativeSportPreferences.self, from: Data(#"{"tennis":{"skillLevel":"advanced","discoverable":true},"pickleball":{"skillLevel":"unspecified","discoverable":false}}"#.utf8))
        #expect(preferences.tennis.discoverable)
        #expect(!preferences.pickleball.discoverable)
    }

    @Test func generalLocationPrivacyRejectsStreetAddresses() {
        #expect(NativeGeneralLocationPrivacy.isStreetAddress("123, Example Terrace, Example City, Example County, Virginia, 20105, United States"))
        #expect(NativeGeneralLocationPrivacy.isStreetAddress("Apartment 4, 10 High Street"))
        #expect(!NativeGeneralLocationPrivacy.isStreetAddress("Stone Ridge, Virginia"))
        #expect(!NativeGeneralLocationPrivacy.isStreetAddress("20105"))
    }
}
