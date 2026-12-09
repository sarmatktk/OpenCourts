> **Start with [ADDRESS_INTERNATIONAL_HANDOFF.md](ADDRESS_INTERNATIONAL_HANDOFF.md).** Latest address candidate is not installed; public Preview autocomplete/geocode/pickleball checks have unresolved failures.

> Current next-agent entry point: [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md). Source, installed app and durable backup locations are recorded there. Older entries below are chronological evidence.

# OpenCourts iOS reconstruction

Working source: `/private/var/tmp/opencourts-ios-recovery-20261208`
Branch: `recovery/dual-sport-ios-20261208`
Base: `147dbc9478fb64b3388f0ddc320525d71565771e`
Persistent backup destination: `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208`

Read HANDOFF.md for missing-source audit; PROGRESS.md for implementation/test evidence; RECONSTRUCTION.md for changed behavior and limits; TEST_RESULTS.md for exact checks. Native-only reconstruction; no website/API/DB/secrets changed. Original checkout/index/stashes remain preserved. Do not install an older DerivedData app as this reconstruction. Source patch/archive must be refreshed after final changes and verified before completion.

## Sequential loading audit follow-up
See [SEQUENTIAL_AUDIT.md](SEQUENTIAL_AUDIT.md) and CURRENT_HANDOFF.md for the five checked items, preserved behavior, narrow fixes and current verification. No web/API/schema release.
