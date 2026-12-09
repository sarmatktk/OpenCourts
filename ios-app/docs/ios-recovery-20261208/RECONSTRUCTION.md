> Current next-agent entry point: [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md). Source, installed app and durable backup locations are recorded there. Older entries below are chronological evidence.

# Implementation record

This is reconstructed source, not a recovered byte-identical December6 build. Keep this distinction in future handoffs.

Shared NativeSport.swift defines strict tennis/pickleball codes, tennis fallback and saved selection key, adaptive shared icons and court count/environment policy. CommunityAPI adds optional decoded actual sport to games/groups and scoped public requests; NativeAccount request adds capability headers/scoped queries, checks pickleball creation support, preserves backend-separated credentials. Profile editor sends independent pickleball skill/discovery with tennis legacy fields untouched; absent pickleball defaults off.

NativeCreateGame captures one draft sport, reads group actual sport, adds explicit sport to creation/plan payloads, scopes proofs/cache keys and invalidates old proof requests on sport change. Receipt must match requested sport. NativeGroupEditor adds single-sport creation and verifies id-only receipt by fetching actual group. Existing group edits do not change sport.

PlayTogether root uses persisted selector identity to cancel/recreate discovery on switching; generic transport never filters My Games/notifications/object endpoints. My Groups explicitly scope=all with bounded before/next pagination; feed shortcut scope=all; group-feed section receives actual group sport. Group/list/feed/game-map icons use actual object sport, group detail icon follows name.

OpenCourtsAPI court requests scoped to sport; supports explicit shared source tags, unknown shared counts unless sport-specific source tag, indoor/covered/unknown environments. Dedicated tennis retains existing venue grouping; shared courts bypass ambiguous count merging; pickleball source objects not destructively merged. Store disk cache sport-scoped and stale court result guarded. Court markers retain lighting semantic colors; weather raw-data endpoints remain location-based; pickleball wind penalty separately calibrated while tennis formula unchanged.

NativeGameParticipation metadata-backed cancel routes existing schedule flow; acknowledged single cancellation gets explicit alert before reload. Modern/legacy schedule apply gets acknowledged completion notice/alert; original guards retained. Schedule summary decodes additive sport without rewriting recurring templates.

Limits: exact December6 icon artwork and every prior native patch cannot be recovered. New paddle is a shared code-native drawing; owner visual acceptance required. Full native UI, VoiceOver/Dynamic Type, provider/APNs, old-client decoding matrix, DST/extension/cancellation UI regressions are not established by compilation or the5pure Swift tests. Existing backend regressions from December6 remain historical, not rerun here. No hosted authenticated writes or real account inspection. Physical acceptance is still necessary before Production/store release.

## Sequential loading audit follow-up
See [SEQUENTIAL_AUDIT.md](SEQUENTIAL_AUDIT.md) and CURRENT_HANDOFF.md for the five checked items, preserved behavior, narrow fixes and current verification. No web/API/schema release.

## Address/international continuation
See ADDRESS_INTERNATIONAL_HANDOFF.md for uninstalled candidate changes, fresh public Preview failures, 61 local passing tests, exact source/build paths and next steps. Do not claim international hosted acceptance.
