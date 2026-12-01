# Local conversation fixtures

Run `python3 PerformanceTests/ConversationUIFixtures/server.py`. It binds only
127.0.0.1:8788 and reuses the synthetic game/group/account routes from ActionsUIFixtures.
Use the temporary adapter/restoration procedure in InboxUIFixtures/README.md,
with per-launch `OPENCOURTS_NATIVE_API_ORIGIN=http://127.0.0.1:8788`, fixture flag1
and biometric unlock disabled. It never forwards a request or uses real accounts.
Restore the exact NativeAccount hash and build normal source when finished.

Config/request log: `/private/tmp/opencourts-conversations-ui/`. Chat messages and
deduplication attempts live in server memory; restart the owned server for a fresh
case. Do not remove the older action request log. Base fallback routes log to the
ActionsUIFixtures directory; conversation routes log query, body, status and JSON
bytes separately. Timings are server request spans, not tap-to-frame measurements.

Chat config: `read_delay` (default0.4s), `post_delay` (default5s),
`readback_delay` (applies to all chat GETs after a message exists), `post_status`,
`malformed_ack`, `lost_ack` (save then503), `readback_status`, `read_only`, `room`,
`chat_status`. Lost-ack retries must use the same clientId/body and produce one
saved message. Read/mute routes return synthetic acknowledgements; no real
notification/read cursor changes occur. These fixtures do not execute moderation
providers or prove server authorization; backend tests cover those separately.

Discussions: `post_count` (default25), `reply_count` (default55),
`discussion_status`, `unavailable`, `read_delay`. Pages have stable UUIDs, descending
posts and ascending reply order. Group membership responses are independently
controlled by ActionsUIFixtures config. Verify current membership after retained
history rebuilds; no private result cache or optimistic permission is justified.

Capture pending/Sent/history phases independently; reject false confirmation,
automatic retry, duplicate rows and obsolete follow-up reads. Verify rejected
content remains editable; uncertain retry/discard stays explicit. Exercise
pagination, refresh, access loss, navigation, foreground and both appearances.
Fixture success cannot establish live moderation, real role transitions, provider
sign-in, biometric behavior or physical CPU/frame/memory/energy performance.
