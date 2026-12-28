# Gainful 0.9.0 — beta and release preparation

Based on Phase 8 plus Patch 003. Keep your existing project and back up local records using Export local data. Copy App.tsx and src/WorkoutScreen.tsx into your existing project for the interface update, or use the full source archive. Keep your private .env file out of source control. Storage key is unchanged.

## Windows verification
Run npm install, npx expo install --fix, npm run typecheck, npm run test:calendar, npm run test:analytics, npm run test:workout, then npx expo start --clear. Test on both platforms: generate, start, log sets, next/previous, substitute, rest, resume after restart, finish, discard, keyboard, saved routines, light mode, calendar, offline. Test incomplete workouts and empty generation.

## Build preparation
EAS profiles are included, but no build has been executed. After testing, run npx eas-cli login and npx eas-cli build:configure, then npx eas-cli build --profile preview --platform android. For iOS internal distribution, register test devices and configure Apple credentials before building. Production builds: npx eas-cli build --profile production --platform all. Verify bundle identifiers are available and owned by you before registering. Do not submit until release gates are met.

## Release gates (not completed)
- Full native type check, device and accessibility testing, supported Expo SDK verification.
- Remaining 16 exercise images and technique review; onboarding.
- Cloud remains manual backup, not automatic sync. Verify Supabase RLS and concurrency in a real project; implement secure session storage, account isolation, recovery and account deletion before public account-enabled release.
- Publish accurate privacy policy and support contact, data deletion mechanism, store privacy/data safety declarations, screenshots, age rating and developer accounts. Review third-party asset rights and brand availability. Do not represent this beta as production ready.
