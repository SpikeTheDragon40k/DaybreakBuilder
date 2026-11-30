---
description: Work on one phase of the Android tablet plan (docs/plan-android.md)
argument-hint: <phase: 0 | 1 | 2a | 2b | 2c | 3 | 4> [extra notes]
---

You are working on one phase of the Android tablet plan for DaybreakBuilder. Arguments: `$ARGUMENTS`. The first word
is the phase; anything after it is extra notes from the user, which take priority over this file.

## 1. Load context (don't skip)

Read, in this order:
1. `docs/plan-android.md`: the ground rules, the table, the section for this phase, *What the code needs*, *Findings*.
2. `CONTRIBUTING.md`.
3. The files that phase names. At minimum `apps/desktop/src/platform/index.ts`, and for Rust work
   `apps/desktop/src-tauri/src/lib.rs`, `tauri.conf.json` and `capabilities/`.

Then check the starting state and report it in two or three lines:
- `git status` is clean and you are on an up-to-date `main` (if not, stop and ask).
- Earlier phases in the table are done, or the user said to go ahead anyway.
- For device work: `adb devices` lists the tablet, and `ANDROID_HOME`, `NDK_HOME`, `JAVA_HOME` are set.

## 2. Plan before code

Write a short plan for this phase only: the files you'll change, the approach for each item in the phase section,
what you'll test and how, and anything you need the user to decide or do (dependencies, the device, signing).
**Stop and wait for approval.** If the plan needs a dependency, a renamed file, or a change to the identifier or
saved-data formats, say so in the plan; don't do it first.

## 3. Build

- Create the branch named in the table, from `main`.
- Work in small commits, each one passing `npm run typecheck && npm test`.
- Keep Android differences behind the `Platform` interface and `#[cfg(mobile)]` / `#[cfg(desktop)]`.
- After any Rust or config change, check the desktop still builds (`npm run tauri build -- --debug` or
  `cargo check` in `apps/desktop/src-tauri`) as well as Android.

## 4. Check on the tablet

When the tablet is connected:
- Run it with `npx tauri android dev` (or build `npx tauri android build --apk --debug --target aarch64` and
  `adb install -r` the APK).
- Take screenshots with `adb exec-out screencap -p > /tmp/android-<name>.png` and look at them, in landscape and
  portrait (`adb shell settings put system user_rotation 0|1` with auto-rotate off, or ask the user to turn it).
- Read errors with `adb logcat` filtered to the app, and ask the user to open `chrome://inspect` when you need the
  WebView console.

What you can't judge from a screenshot (how a tap feels, a long-press, the keyboard, file pickers, the share sheet),
put in a numbered checklist and ask the user to try it. Don't mark those items done until they answer.

## 5. Finish

- Update `docs/plan-android.md`: the row in the table, and *Findings* with what you measured, what worked, what
  didn't, and the decisions taken (and who took them).
- If users would notice the change, update `README.md`.
- Open the PR (only when the user says to push): what changed, how it was checked (tests, screenshots, the user's
  device checks), what is left for later phases.
- End with: what's done, what the user still has to check, and the next phase.

## Rules for this session

- Only this phase. If you find work for another phase, add it to that phase's section in the plan instead of doing it.
- Don't guess about Tauri or Android behaviour you can't see. Look it up (docs, the crate source under
  `~/.cargo/registry`, `node_modules/@tauri-apps`) or try it on the device, and say which.
- If a build or the device fails the same way twice, stop and report what you tried instead of trying variations.
