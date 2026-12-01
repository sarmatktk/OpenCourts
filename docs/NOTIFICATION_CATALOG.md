# OpenCourts notification catalog

Last reviewed: November 30, 2026.

This catalog lists all **26 supported automatic push notification kinds**,
their intended recipients and current iPhone alert wording. It is a behavior
inventory, not a claim that every kind has recently been sent to a user.
Website/Android use the same event kinds through Web Push; wording may differ
slightly. In-app Inbox entries can include additional context.

| Event | Recipient | Preference | iPhone alert wording | Event kind |
| --- | --- | --- | --- | --- |
| Game chat message | Eligible other conversation members; chat/read/mute/access checks apply | Games | You have new chat messages. | `chat_message` |
| Game invitation | Invited player | Games | You have received a game invitation. | `game_invited` |
| Request to join a game | Game organizer receiving another player’s request | Games | A player has requested to join your game. | `requested` |
| Game request withdrawn | Game organizer | Games | A player withdrew their request to join your game. | `withdrawn` |
| Game join request approved | Requesting player | Games | Your request to join a game was approved. | `approved` |
| Game join request declined | Requesting player | Games | Your request to join a game was declined. | `rejected` |
| Confirmed place lost after capacity change | Player moved out of a confirmed place | Games | A capacity change moved you out of a confirmed place. | `waitlisted` |
| Playing place confirmed after capacity change | Player newly confirmed by capacity/waitlist admission | Games | Your place in the game is confirmed. | `confirmed` |
| Player removed from game | Removed player | Games | You have been removed from a game. | `removed` |
| Game cancelled | Affected organizer/participants/requesters/invitees/waitlisted players, excluding acting player | Games | A game you are involved in has been cancelled. | `game_cancelled` |
| Player cancels their place | Game organizer | Games | A player cancelled their place in your game. | `cancelled` |
| Guest places requested | Game organizer receiving the request | Games | You have a new guest request to review. | `guest_requested` |
| Guest places approved | Guest sponsor | Games | Your guest request was approved. | `guest_approved` |
| Guest places declined | Guest sponsor | Games | Your guest request was declined. | `guest_rejected` |
| Guest places cancelled | Game organizer | Games | A player cancelled their guest places. | `guest_cancelled` |
| New group staff announcement | Other active eligible group members; ordinary member posts do not broadcast | Groups | Your group has a new post from an organizer. | `discussion_post` |
| Reply to a followed discussion | Eligible followers/subscribers; mute/read/block/access checks apply | Groups | Someone replied to a group discussion you follow. | `discussion_reply` |
| Group membership requested | Current authorized group managers receiving the request | Groups | You have a new group membership request to review. | `group_requested` |
| Group membership approved | Requesting player | Groups | Your group membership request was approved. | `group_active` |
| Group membership declined | Requesting player | Groups | Your group membership request was declined. | `group_rejected` |
| Group membership ended | Removed member | Groups | Your membership in a group has ended. | `group_removed` |
| Group archived | Affected other pending/active members | Groups | A group you belong to has been archived. | `group_archived` |
| Game time changed | Affected organizer, confirmed/pending/invited/waitlisted players, excluding acting player | Games | The time of a game you are involved in has changed. | `schedule_changed` |
| 24-hour game reminder | Active confirmed participants, including a host who holds a playing place | Games | Reminder: Your game starts in about 24 hours. | `game_reminder_24h` |
| 3-hour game reminder | Active confirmed participants, including a host who holds a playing place | Games | Reminder: Your game starts in about 3 hours. | `game_reminder_3h` |
| Waitlist place offered | Player receiving a currently valid reserved offer | Games | A waitlist spot is available. Open OpenCourts to review your offer. | `waitlist_offer` |

## When delivery is allowed

- Account Push and the relevant Games/Groups preference must be on; the device
  must have OS permission and a current registration bound to a valid session.
  Backend eligibility does not prove the phone displayed the alert.
- Delivery rechecks the current event, expiry, participation/membership, blocks
  and private-game/group access. Chat/discussion read and mute rules also apply.
- Explicit actions do not notify the acting player of their own action. Automatic
  reminders, reserved waitlist offers and automatic capacity outcomes have their
  own audience rules; a participating host can receive their game reminders.
- Group-game reminders and group-series chat use the Games preference; group
  membership and discussions use Groups.
- Reminder generation requires the game to have been created strictly before
  the relevant lead time. The minute scheduler has a 30-minute catch-up window.
  Pending requests, invitations and waitlist alone do not qualify as confirmed
  participation. A host who released their place is not included.
- Reminder Inbox entries are written independently of account Push preference.
  Phone delivery still needs opt-in and registration. The Inbox hides reminders
  after start, reschedule or loss of attendance/access, and shows the newest 100
  combined visible entries.
- Foreground iOS pushes are intentionally silent. Focus, Scheduled Summary and
  other OS choices can affect presentation. Test background receipt separately.

## Actions without an automatic push

Profile edits, sign-in, notification preference/read changes, share-link creation
or revocation, likes, and ordinary role changes do not introduce their own push.
Quiet chat join/left/inactivity system notices do not create message pushes.
Reports go to the moderation workflow, not an automatic email notification.
Email delivery is not implemented by the notification sender. Unknown/legacy
APNs kinds fall back to “You have an OpenCourts update.” rather than arbitrary text.

## Operational record

The missing reminder generator in the Production scheduler is tracked in
[IOS-REMINDERS-2026-11-30](IOS_GAME_REMINDER_INVESTIGATION.md). This catalog does
not change templates, audience rules, preferences, sender configuration or user
records. The owner requested one missed-reminder test; target profile/game must
be confirmed before any test is sent. A late test must be identified as a test
rather than implying the game is still 24 hours away.

Sources: [APNs templates](../functions/lib/apns-provider.ts),
[delivery visibility checks](../functions/lib/push-delivery.ts),
[game reminders](../functions/lib/game-reminders.ts),
[notification behavior policy](NOTIFICATION_BEHAVIOR_AUDIT.md),
[notification architecture](NOTIFICATION_ARCHITECTURE.md).
