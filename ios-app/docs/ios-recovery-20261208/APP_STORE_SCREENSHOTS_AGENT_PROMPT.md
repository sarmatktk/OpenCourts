# Agent brief: OpenCourts App Store screenshots

Act as a senior iOS product designer, App Store screenshot producer, and careful device QA partner. Create a premium, coherent screenshot set for **both iPhone and iPad** using the current OpenCourts iOS app. Keep the product recognizable and truthful. Do not change app source, permissions, account data, API, website, database, or release settings as part of screenshot work.

## Source and candidate

- Read `docs/ios-recovery-20261208/CURRENT_HANDOFF.md`, `docs/ios-recovery-20261208/ADDRESS_INTERNATIONAL_HANDOFF.md`, the iOS `AGENTS.md`, and the monorepo parent deployment architecture/workflow at `/Users/bigdataanalalytica/Documents/OpenCourts/docs/DEPLOYMENT_ARCHITECTURE.md` and `/Users/bigdataanalalytica/Documents/OpenCourts/docs/DEPLOYMENT_WORKFLOW.md` before acting.
- The active source is the canonical Xcode checkout at `/Users/bigdataanalalytica/Documents/OpenCourts/ios-app`, branch `feature/ios-performance-reconciled-20261201`, based at `147dbc9478fb64b3388f0ddc320525d71565771e` plus the recovered iOS overlay documented in `docs/ios-recovery-20261208/CURRENT_HANDOFF.md`. The original recovery worktree remains at `/private/var/tmp/opencourts-ios-recovery-20261208` as a reference.
- The canonical Debug device build (Preview API) is backed up at `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208/address-candidate-prepared/canonical-debug-iphoneos-build13.app`. The Release `.xcarchive` is locally signed with Apple Development and targets Production; do not use it for screenshot capture. Verify the Debug binary before capture. The physical phone install is still pending because Xcode device services could not target the connected phone.
- Confirm current App Store Connect screenshot dimensions and device requirements from current Apple documentation before exporting. Produce true native-resolution screenshots for supported iPhone and iPad classes, with separate files for each required size.

## Visual direction

Make the sequence feel polished, calm, athletic, and premium. Use the app's existing typography, colors, tennis-ball and pickleball-paddle symbols, spacing, and surfaces. Establish one visual story from discovery to planning to playing. Compose for each device size independently so iPad captures use the available space naturally instead of looking like a stretched phone. Keep UI text large enough to read at App Store preview size. Add only concise, accurate marketing headlines if overlays are used; keep them outside important controls and content.

## Feature coverage

Choose a concise story sequence that truthfully demonstrates the current shipped native UI, including:

1. Tennis and pickleball choice, with the correct shared site icons.
2. Player discovery/profile presentation, including one or both sport icons according to the profile's enabled sports.
3. Find courts and nearby play, showing the correct sport and recognizable map/list treatment.
4. Feed, Find Games, and My Games with sport markers in the app's existing consistent title placement.
5. Creating or managing a game/series and seeing the relevant player/participation information.
6. General-area location privacy. Never show a real street address, email, private group content, push token, or personal account data.

Only include features that can be reached and verified in this exact candidate. Do not imply web-only behavior as an iOS feature. Do not fabricate live counts, profiles, availability, court records, weather, or interactions.

## Data safety and capture method

- Use an isolated simulator and synthetic/demo account or the approved local fixture workflow. Do not use real customer profiles or make writes to Production. Never create, edit, join, invite, cancel, or delete real games/groups for screenshots.
- If safe synthetic fixtures or a supported iPad build are unavailable, stop at that blocker and report it. Do not silently use personal data or invent fixture state.
- Capture actual app screens from the running candidate at native resolution. Do not redraw controls, alter text/data, fake device status, or composite fictional UI. If adding a device frame or headline overlay, preserve the untouched source capture and provide an editable source file. Keep exported screenshots compliant with the latest Apple requirements.
- Avoid transient loading, error, keyboard, selection, debug, and permission-alert states. Use a clean status bar and consistent appearance where the real app allows it.

## Deliverables

- An ordered iPhone set and an ordered iPad set; same story, device-specific composition.
- Full-resolution PNG originals, exact dimensions, sequence/headline list, and a short capture log naming device/simulator, OS, app build, and whether each screen was verified.
- If edited, include editable source files and untouched captures. Keep the work in a clearly named screenshot-only folder/branch, separate from native source and backend/web/API changes.
- Do not commit or publish without authorization. Report unsupported sizes, inaccessible screens, Preview/API limitations, and any feature that could not be verified.
