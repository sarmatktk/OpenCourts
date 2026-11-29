# Android notifications — resolved November 29, 2026

The owner reported missing Android phone notifications and launcher dot, while
the in-app bell continued to show notifications and launcher dots were enabled.
The owner then confirmed phone notifications were disabled for this device;
after enabling them, notifications are working fine. No code release is needed.

The live service worker matched repository source. Android source declares
notification permission and browser-helper delegation. Android launcher dots
normally reflect active system notifications, subject to launcher/channel/user
settings; an unread in-app inbox alone does not guarantee a dot.

During investigation, an optional web prompt change was locally tested (11
browser tests and Preview build passed). It was never deployed and was removed
after owner confirmation. Account-level push preference can suppress the
contextual opt-in prompt on another unregistered device; this is a possible
future UX improvement, not an established cause of this incident.

Read-only production registration/delivery queries could not complete because
Cloudflare authentication had expired; no database findings are claimed.
No synthetic notification, database/settings change, deployment or store upload
was performed. Native iOS source and the APNs notification system were untouched.

For recurrence: check Account → Phone & browser notifications → Enable on this
device, Android app notification permission/channel settings, and notification
shade receipt before investigating launcher dots.

References: [Android badges](https://developer.android.com/develop/ui/views/notifications/badges),
[Chrome Badging API](https://developer.chrome.com/docs/capabilities/web-apis/badging-api).

## Authorized device-specific opt-in improvement

After the incident was resolved, the owner separately requested the web prompt
improvement. Contextual prompts no longer hide solely because account push is
already enabled. They still hide for a matching local subscription registered
to the current session, permission denial, unavailable/unsupported push, or the
existing 30-day dismissal. An old-session registration does not suppress opt-in.
Prompts remain attached to joining/requesting a game, joining a waitlist and
opening a newly created game. Permission is requested only after a button tap.
No shared preference API, iOS/APNs source, Android wrapper or database change.
This follow-up is intended for feature-branch Preview review, not Production.

Validation for the authorized improvement: all 12 notification browser tests
passed, Preview frontend build passed, and git diff whitespace checks passed.
Production notification preferences, delivery and APNs remain unchanged.
