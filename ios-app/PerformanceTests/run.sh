#!/bin/zsh
set -eu
source_root=$(cd "$(dirname "$0")/.." && pwd)
package_dir=$(mktemp -d /private/tmp/opencourts-court-loading.XXXXXX)
trap 'rm -rf "$package_dir"' EXIT
mkdir -p "$package_dir/Sources/CourtLoading" "$package_dir/Tests/CourtLoadingTests"
cat > "$package_dir/Package.swift" <<'PACKAGE'
// swift-tools-version: 6.2
import PackageDescription
let package = Package(
    name: "CourtLoadingChecks",
    platforms: [.macOS(.v26)],
    targets: [
        .target(name: "CourtLoading"),
        .testTarget(name: "CourtLoadingTests", dependencies: ["CourtLoading"])
    ]
)
PACKAGE
for source_file in Models.swift OpenCourtsAPI.swift; do
    ln -s "$source_root/$source_file" "$package_dir/Sources/CourtLoading/$source_file"
done
python3 - "$source_root/ios-app/NativeSport.swift" "$package_dir/Sources/CourtLoading/NativeSport.swift" <<'PYTHON'
from pathlib import Path
import sys
s = Path(sys.argv[1]).read_text()
Path(sys.argv[2]).write_text('import Foundation\n' + s[s.index('nonisolated enum NativeSport:'):s.index('struct NativeSportIcon:')] + s[s.index('nonisolated enum NativeCourtSportPolicy'):])
PYTHON
# Keep the production loading implementation unchanged; omit iOS-only location
# permission/delegate/directions methods from this macOS command-line harness.
python3 - "$source_root/OpenCourtsStore.swift" "$package_dir/Sources/CourtLoading/OpenCourtsStore.swift" <<'PYTHON'
from pathlib import Path
import sys
source = Path(sys.argv[1]).read_text()
start = source.index("    func requestLocation() {")
Path(sys.argv[2]).write_text(source[:start] + "}\n")
PYTHON
ln -s "$source_root/PerformanceTests/CourtLoadingTests.swift" "$package_dir/Tests/CourtLoadingTests/CourtLoadingTests.swift"
export CLANG_MODULE_CACHE_PATH=/private/tmp/opencourts-court-loading-module-cache
export SWIFTPM_MODULECACHE_OVERRIDE=/private/tmp/opencourts-court-loading-module-cache
swift test -c release --disable-sandbox --cache-path /private/tmp/opencourts-court-loading-package-cache --package-path "$package_dir" --scratch-path /private/tmp/opencourts-court-loading-build
