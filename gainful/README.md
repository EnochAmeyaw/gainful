# Gainful — Phase 1 (0.1.0)

Mobile-first Expo SDK 54 / React Native / TypeScript starter. Requires Node 20.19+ and an Expo-compatible device client or simulator.

## Run

```sh
npm install
npx expo install --fix
npm run typecheck
npx expo start
```

Scan the QR code with a compatible Expo Go version, or press `i` for an installed iOS simulator (macOS), `a` for an Android emulator. If current Expo Go no longer supports SDK 54, use a matching development build or upgrade Expo using its migration guide.

## Included
Five tabs, 24 seed exercises, search, custom exercise creation with optional HTTPS demonstration image, four preference levels, weekly schedule, training goal/unit/duration settings, local AsyncStorage persistence, preference-weighted time-budget generator, calendar shell and typed session/routine/performance models.

## Boundaries
No authentication, live Supabase connection, licensed seed demonstration images, workout logging, saved routines, progression, streak calculation or cloud sync yet. The generator uses rough exercise-block estimates and does not yet use training goal, equipment filtering or recovery. Custom exercises default to weighted 3x10; editing and deletion are future work. The SQL file is a private per-user JSON snapshot foundation, not the final normalized schema. No real device or dependency installation was verified in the creation environment. Do not store sensitive data in this local prototype. App identifiers are provisional.

## Phase 2 (v0.2.0)

Includes editable workout plans, saved routines, favorites, active set logging, rest countdown, substitutions before an exercise has completed sets, session history and calendar highlighting. Active sessions persist using the existing local storage key. Unfinished builder drafts survive tab changes but not app restarts. Weight entries start at zero; automatic working weights arrive in Phase 3. Timed exercises use seconds in the reps field. Timer is visual only; no background notification. Duration is an estimate for generated plans, not a guaranteed limit. No cloud sync yet.

Core TypeScript workout logic compiled and passed smoke tests for session creation, empty completion rejection, duration, completed-set filtering and volume. Full Expo dependency installation, UI typecheck and device testing remain necessary. On Windows extract into a new folder, run npm install, npx expo install --fix, npm run typecheck, then npx expo start. Keep Phase 1 as a backup.

## Phase 3 (0.3.0)
Strength profiles appear in Progress. Set a working weight and optional increment, or establish a starting weight by completing all target sets. Mark readiness during a workout only if form was good and reps remained in reserve. A qualifying session queues an increase for the next Monday; an unsuccessful or unmarked session cancels the pending increase. Rollback cancels a pending increase or restores the previous weight. Records are retained. Estimated 1RM uses Epley for 2–10 reps and actual weight for one rep. Weight profiles are shared across routines; unit changes convert displayed values. Weighted exercises only. Core TypeScript compiled and smoke tests passed; Expo UI/device testing remains pending. Cloud schema is not updated for Phase 3.

## Phase 4 (v0.4.0)
Calendar and home dashboard now derive weekly streaks and monthly totals from completed local sessions. Three distinct dates qualify a Monday–Sunday week; an incomplete current week preserves the previous streak until Sunday ends. Calendar dates open recorded sets; future dates show the current recurring schedule, not historical schedule snapshots. A session with at least one completed set counts. Dates use local completion day. Existing storage key is unchanged.

Run calendar logic tests after installing dependencies: `npm run test:calendar`. Full Expo/device testing remains pending.

## Phase 5 (v0.5.0)
Progress now includes 7/30/90/365-day analytics, category and exercise filters, weekly volume and daily heaviest-set charts, muscle set distribution, frequency, improvements, historical PRs and a latest-session PR banner. Volume is normalized to pounds internally and converted for display; legacy entries without units assume pounds. Time refers to entire matching sessions. No new dependencies or storage migration. Run `npm run test:analytics` and `npm run test:calendar`. Full Expo/device testing remains pending.

## Phase 6 (v0.6.0): optional cloud accounts
Create a Supabase project, run supabase/schema.sql in its SQL editor (new project only), enable email authentication and copy .env.example to .env. Use the public publishable/anon key, never the service-role key. Restart Expo after editing .env. Home > Account and backup supports registration, login, manual backup and restore, and JSON sharing. Confirm registration by email if required. Configure confirmation redirect in Supabase to a suitable web page; in-app deep links and password recovery are not implemented.

The local workspace remains shared on the device even after sign-out. Do not use this alpha on a shared device or switch accounts with private data present. Restore replaces the local snapshot; export before restoring. Existing cloud backups must be restored before uploading, and the SQL function rejects concurrent stale writes. Automatic sync, conflict merging, per-account local isolation, secure token storage and live Supabase testing are pending. JSON export is via the native share sheet, not a guaranteed file export. No cloud project has been provisioned.

## Phase 7 (0.7.0)
Eight bundled AI-generated draft pose pairs share a consistent model and studio background. They are available offline in Library and active workout guides. All 24 seed exercises have written cues. Remaining 16 illustrations, expert technique review, custom photo uploads and remote image caching are pending. Existing HTTPS image URLs override bundled images; custom images are not guaranteed uniform. No new dependencies or storage migrations. The image panels use a 4:3 container with contain scaling. Do not treat draft illustrations as verified coaching instructions.

## Phase 8 (0.8.0)
Shared light/dark palette across screens, persisted device theme preference, refreshed header and navigation, app icon and splash configuration. Existing workout storage key is unchanged. Calendar and analytics regression tests pass. Full Expo typecheck and native visual testing require dependency installation. Onboarding, haptics, animations and full screen redesign remain pending. Cloud limitations and draft exercise image limitations from previous phases still apply.
