# Cover preparation measurements

Run `CoverPreparationSnippet.swift` with Xcode's RunCodeSnippet in the context of
`ios-app/NativeGroupCover.swift`, on the simulator. It uses synthetic artwork,
performs no network requests and touches no credentials or files.

The first measurement reproduces the old construction expression in cover body;
its renderer intentionally uses the device's default scale. It compares repeated
image construction against reading one retained image. It does not render a
SwiftUI list or measure actual invalidations, full decode, hitches or app speedup.
The second fixture uses explicit scale 1 to check the bounded image dimensions
and UIKit asynchronous preparation. The weak reference checks owner release,
not peak application memory or scrolling stability.

November 30 output: 200 constructions 0.031461 s; 200 retained-image reads
0.000018 s. Both width checksums 720000; default-scale fixture 103320 bytes.
Scale-1 thumbnail 12431 bytes, source/prepared 1200×600, upright orientation 0;
malformed bytes rejected and weak reference empty after release.

See `IOS_PERFORMANCE_IMPLEMENTATION_TRACKER.md` for simulator acceptance and
remaining image/network/physical-device measurement gaps.
