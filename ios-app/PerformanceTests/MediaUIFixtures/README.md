# Synthetic media UI checks

Run `python3 PerformanceTests/MediaUIFixtures/server.py` from the iOS directory.
The server binds only to 127.0.0.1:8789 and reads an existing repository WebP; it
never proxies remote requests. Configuration and request logs live outside the
repository in `/private/tmp/opencourts-media-ui`. Logs record only paths, status,
byte counts, times and presence of auth/cookies, never header values.

Use the existing temporary Debug-simulator credential adapter procedure in
[the Inbox fixture guide](../InboxUIFixtures/README.md). Back up the exact current
NativeAccount source including all local changes; require explicit fixture flag
and loopback origin, and restore/hash-check the exact backup before the final
normal Xcode build. Never use real credentials, actual Keychain state or live APIs.

`config.json` supports `signed_in`, `has_photo`, `shared`, `photo_status`,
`photo_delay`, `visibility_delay`, `cover_status` and `cover_delay`. Defaults
remain signed out; private image status defaults to200 and photo delay to0.1s.
Reset local state before each comparable pass. The only synthetic mutations are
sharing, removal and logout; upload is not implemented by this fixture. Settings
and own-avatar views use the same synthetic player ID as the Inbox adapter.

Compare Account entry/back/reopen request windows, excluding root startup and
separate profile-editor requests. Photo revision changes deliberately require
fresh reads; do not describe all temporal neighbors as identical in-flight keys.
Use a visibility delay longer than the complete interaction/tool interval before
dismissing to check that obsolete settings reads do not dispatch dependent photos.

These checks validate UI/request behavior with synthetic data. They do not prove
server-side sharing/block/membership revocation, actual uploads, physical memory
stability or real-world latency. Close the simulator session/server after checks.
