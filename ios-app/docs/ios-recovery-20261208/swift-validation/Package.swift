// swift-tools-version: 6.0
import PackageDescription
let package = Package(name: "OpenCourtsSportRecovery", platforms: [.macOS(.v14)], targets: [
    .target(name: "SportRecovery", path: "Sources/SportRecovery"),
    .testTarget(name: "SportRecoveryTests", dependencies: ["SportRecovery"], path: "SportTests")
])
