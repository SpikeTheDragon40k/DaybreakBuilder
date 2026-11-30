---
description: Build a test APK of the 2.5.0-b1 branch and run it on the tablet
argument-hint: [beta number, e.g. 2 for 2.5.0-2]
---

Build and run the Android app from branch `2.5.0-b1` for testing on the tablet.

1. If a beta number was given ($ARGUMENTS), set it with `node scripts/version.mjs 2.5.0-$ARGUMENTS`; otherwise keep
   the current version. Beta bumps go into the current phase's commit (amend it), not a commit of their own.
2. Run `npx tauri android dev` with the tablet connected over USB (or `npx tauri android build --apk` to produce an
   APK to install), from `apps/desktop`.
3. Report the APK path or the run's result. Do not push.

When every phase has passed on the tablet: `node scripts/version.mjs 2.5.0`, commit, push `2.5.0-b1` and open one
pull request to `main`.
