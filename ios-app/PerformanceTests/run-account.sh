#!/bin/zsh
set -eu
source_root=$(cd "$(dirname "$0")/.." && pwd)
package_dir=$(mktemp -d /private/tmp/opencourts-account-refresh.XXXXXX)
trap 'rm -rf "$package_dir"' EXIT
mkdir -p "$package_dir/Sources/AccountRefresh" "$package_dir/Tests/AccountRefreshTests"
cat > "$package_dir/Package.swift" <<'PACKAGE'
// swift-tools-version: 6.2
import PackageDescription
let package = Package(name: "AccountRefreshChecks", platforms: [.macOS(.v26)], targets: [
    .target(name: "AccountRefresh"),
    .testTarget(name: "AccountRefreshTests", dependencies: ["AccountRefresh"])
])
PACKAGE
# Compile the production models/coalescer/API/store unchanged, excluding unrelated
# SwiftUI/provider UI and iOS photo decoding. Photo transport is included; the
# thumbnail conversion below is an inert fixture. Keychain, biometrics and push hooks
# are inert fixtures; no credential/biometric/push service is used by these checks.
python3 - "$source_root/ios-app/NativeAccount.swift" "$package_dir/Sources/AccountRefresh/Account.swift" <<'PYTHON'
from pathlib import Path
import sys
s = Path(sys.argv[1]).read_text()
models = s[s.index('nonisolated struct NativeCredential'):s.index('nonisolated private enum NativeKeychain')]
api = s[s.index('// Only identical authenticated reads'):s.index('@MainActor @Observable final class NativeAccountStore')]
photo_source = Path(sys.argv[1]).with_name('NativeProfilePhoto.swift').read_text()
redirect_guard = photo_source[photo_source.index('nonisolated final class NativePhotoRedirectGuard'):photo_source.index('nonisolated private struct NativePhotoVisibility')]
api += redirect_guard
participation_source = Path(sys.argv[1]).with_name('NativeGameParticipation.swift').read_text()
api += participation_source[participation_source.index('@MainActor final class NativeGameParticipationLifetime'):participation_source.index('nonisolated private struct NativeGameMutationAcknowledgement')]
notification_source = Path(sys.argv[1]).with_name('NativeNotifications.swift').read_text()
notifications = notification_source[notification_source.index('nonisolated struct NativeNotificationInbox'):notification_source.index('struct NativeInboxToolbarLabel')]
# Badge delivery is a platform effect; keep the production state/queue code but
# use an inert center so tests never change the Mac app badge or request permission.
store = s[s.index('@MainActor @Observable final class NativeAccountStore'):s.index('struct NativeSessionUnlockOverlay')]
community_source = Path(sys.argv[1]).with_name('CommunityAPI.swift').read_text()
community_models = community_source[:community_source.index('nonisolated enum CommunityError')]
list_source = Path(sys.argv[1]).with_name('NativeCommunityLists.swift').read_text()
schedule_models = list_source[list_source.index('nonisolated struct NativeScheduledGame:'):list_source.index('struct NativeScheduledGameStatus:')]
schedule_models += list_source[list_source.index('nonisolated struct NativeSchedulePage:'):list_source.index('struct NativeMyGamesView:')]
map_source = Path(sys.argv[1]).with_name('NativeGamesMap.swift').read_text()
map_loader = map_source[map_source.index('nonisolated struct NativeGamesMapSnapshot'):map_source.index('/// One marker per location')]
chat_source = Path(sys.argv[1]).with_name('NativeGameChat.swift').read_text()
chat_models = chat_source[chat_source.index('nonisolated struct NativeChatPage'):chat_source.index('private struct NativeChatPendingRow')]
discussion_source = Path(sys.argv[1]).with_name('NativeGroupDiscussions.swift').read_text()
discussion_models = discussion_source[discussion_source.index('nonisolated struct NativeDiscussionContent'):discussion_source.index('struct NativeGroupDiscussionsView')]
sport_source = Path(sys.argv[1]).with_name('NativeSport.swift').read_text()
sport_models = sport_source[sport_source.index('nonisolated enum NativeSport:'):sport_source.index('struct NativeSportIcon:')]
Path(sys.argv[2]).write_text('import Foundation\nimport Observation\nimport CryptoKit\n' + sport_models + models + api + store + notifications + community_models + schedule_models + map_loader + chat_models + discussion_models)
PYTHON
ln -s "$source_root/PerformanceTests/AccountPlatformFixtures.swift" "$package_dir/Sources/AccountRefresh/Platform.swift"
ln -s "$source_root/PerformanceTests/AccountRefreshTests.swift" "$package_dir/Tests/AccountRefreshTests/AccountRefreshTests.swift"
ln -s "$source_root/PerformanceTests/MapLoadingTests.swift" "$package_dir/Tests/AccountRefreshTests/MapLoadingTests.swift"
ln -s "$source_root/PerformanceTests/ActionLifetimeTests.swift" "$package_dir/Tests/AccountRefreshTests/ActionLifetimeTests.swift"
ln -s "$source_root/PerformanceTests/ChatSendTests.swift" "$package_dir/Tests/AccountRefreshTests/ChatSendTests.swift"
ln -s "$source_root/PerformanceTests/DiscussionLoadingTests.swift" "$package_dir/Tests/AccountRefreshTests/DiscussionLoadingTests.swift"
export CLANG_MODULE_CACHE_PATH=/private/tmp/opencourts-account-refresh-module-cache
export SWIFTPM_MODULECACHE_OVERRIDE=/private/tmp/opencourts-account-refresh-module-cache
swift test -c release --disable-sandbox --cache-path /private/tmp/opencourts-account-refresh-package-cache --package-path "$package_dir" --scratch-path /private/tmp/opencourts-account-refresh-build
