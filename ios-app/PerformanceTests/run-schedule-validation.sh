#!/bin/zsh
set -eu
source_root=$(cd "$(dirname "$0")/.." && pwd)
package_dir=$(mktemp -d /private/tmp/opencourts-schedule-validation.XXXXXX)
trap 'rm -rf "$package_dir"' EXIT
mkdir -p "$package_dir/Sources/ScheduleValidation" "$package_dir/Tests/ScheduleValidationTests"
cat > "$package_dir/Package.swift" <<'PACKAGE'
// swift-tools-version: 6.2
import PackageDescription
let package = Package(name: "ScheduleValidation", platforms: [.macOS(.v26)], targets: [
    .target(name: "ScheduleValidation"),
    .testTarget(name: "ScheduleValidationTests", dependencies: ["ScheduleValidation"])
])
PACKAGE
ln -s "$source_root/ios-app/NativeScheduleModels.swift" "$package_dir/Sources/ScheduleValidation/NativeScheduleModels.swift"
ln -s "$source_root/PerformanceTests/NativeScheduleValidationTests.swift" "$package_dir/Tests/ScheduleValidationTests/NativeScheduleValidationTests.swift"
export CLANG_MODULE_CACHE_PATH=/private/tmp/opencourts-schedule-validation-module-cache
export SWIFTPM_MODULECACHE_OVERRIDE=/private/tmp/opencourts-schedule-validation-module-cache
swift test --disable-sandbox --cache-path /private/tmp/opencourts-schedule-validation-package-cache --package-path "$package_dir" --scratch-path /private/tmp/opencourts-schedule-validation-build
