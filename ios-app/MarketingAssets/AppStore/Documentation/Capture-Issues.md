# Capture issues for iOS follow-up

Observed during the App Store screenshot session on 2026-12-08. No app code was changed to work around these behaviors.

1. **Game detail tap crashes:** On the populated Play Together feed, tapping a visible game row stopped the app. The feed itself remained available before the tap. Retest the game detail route with the DEBUG screenshot fixture and capture a game detail only after the crash is resolved.
2. **Pickleball fixture venues have tennis-specific names/details:** Selecting Pickleball through the visible sport control changes the map/list mode and shows three nearby results, but sample names include “Maplewood Tennis Center” and the court detail shows tennis-oriented surface/outdoor data. Confirm whether fixtures represent shared-use courts; correct the fixture data if these are intended to be pickleball examples.
3. **Pickleball game feed not captured:** After switching sports, tapping Play Together left the court details sheet open in this run; no pickleball-specific games list was captured. Verify the expected route from a fresh map state.
4. **iPad group detail cover:** Opening the sample group showed “Cover unavailable” and the detail required membership/sign-in. The group listing is captured; the detail is excluded.
5. **Pickleball Groups shows Tennis groups:** With Pickleball selected, the Groups tab still lists Tennis-labelled groups with tennis icons. That state is saved only under `RawScreenshots/LatestCapture/.../Community/` as a diagnostic and is not used to claim Pickleball group availability.
6. **Players listings require sign-in:** The Players tab on iPhone and iPad, in both sport modes, displays the sign-in gate rather than player profiles. Marketing comps use that exact gate and accurately state that sign-in is needed. No synthetic login account or credentials were supplied, so no player list was captured.
7. **Duo native screenshot export unavailable:** The device-interaction tool returned 466 × 678 captures. A `simctl` full-resolution export attempt failed after CoreSimulatorService disconnected. Duo final comps preserve the app aspect ratio and use the captured app view, but are upscaled; recapture at native resolution when simulator service is restored.

These are capture observations, not a root-cause diagnosis. No synthetic login credentials were found or used. The app's public DEBUG fixture was sufficient for court discovery, Tennis Groups, and the general tennis game feed, so no account creation or authentication flow was attempted.
