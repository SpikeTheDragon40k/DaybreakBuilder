# DaybreakBuilder for Android tablets: plan

Working plan. A tablet app for players and GMs at the table, built from the same project with Tauri 2's Android support
(APK). Phones are out of scope. Each phase ships on its own beta branch and pull request, as `CONTRIBUTING.md` asks;
tick it off in the table below when it merges, and write what you learned in *Findings*.

## Ground rules (read first, every session)

- **One phase per branch and PR.** Branches `2.2.0-bN` in the order below, each from the latest `main`. Version for a
  beta build: `node scripts/version.mjs 2.2.0-N` (numeric pre-release only; see `docs/plan-2.1.md`).
- **Desktop must not regress.** Every PR keeps `npm run typecheck && npm test` green and the desktop build working
  (`npm run tauri dev` on Linux). Android-only Rust goes behind `#[cfg(mobile)]` / `#[cfg(desktop)]`; Android-only UI
  goes behind the platform flags from phase 2a, never behind user-agent checks scattered through components.
- **One seam for platform differences:** `apps/desktop/src/platform/index.ts` (`Platform`, `getPlatform`). Pages ask
  the platform what it can do; they don't ask which OS they are on.
- **Don't break saved data.** Characters, packs and campaigns already in IndexedDB keep loading. The app identifier
  `io.github.dndbuilder` stays: it names the desktop data folders, and on Android it becomes the permanent package
  name.
- **Check on the device, not in your head.** Anything about touch, layout, the keyboard or file pickers is only done
  when it has been seen on the tablet (screenshot or the user's confirmation). The test device is a 12.3" Android
  tablet (Honor MagicPad 4); note its CSS viewport sizes in *Findings* once measured.
- **Ask before:** adding any dependency (npm, crate or Gradle), renaming or moving files, changing the identifier,
  changing the character file `version`, anything about signing keys.
- **Out of scope:** phones, iOS, cloud sync, accounts, a dice roller, Play Store work before phase 3 ships.

## Order

| Phase | Branch | What | Size | Status |
|---|---|---|---|---|
| 0 | none | Tablet audit in the browser (no Android tooling) | S | todo |
| 1 | `2.2.0-b1` | Android scaffold and spike: builds, runs, findings, decisions | S–M | todo |
| 2a | `2.2.0-b2` | Platform layer: storage choice, open/save files, hidden desktop features, lifecycle | M | todo |
| 2b | `2.2.0-b3` | Touch: targets, tap instead of hover, keypads, screen awake | M | todo |
| 2c | `2.2.0-b4` | Layout: portrait breakpoints, system bars, on-screen keyboard | S–M | todo |
| 3 | `2.2.0-b5` | Release: signed APK built in CI and attached to the GitHub release | S–M | todo |
| 4 | `2.2.0-b6` | Player screen: full-screen mode on one tablet | M | todo |
| 5 | decide later | Second tablet over local Wi-Fi | L | not planned |

Phases 0–3 give a usable tablet app. Phase 4 adds the GM's player screen. Phase 5 only if one tablet isn't enough.

## What carries over unchanged

- **Rules engine** (`packages/engine`): pure TypeScript with its own XML parser (`xml.ts`), no DOM or platform APIs.
  Building, the sheet, Play mode, encounters, the initiative tracker, the treasury, the calendar, Aurora import/export.
- **Storage:** characters, packs, parties and settings in IndexedDB and localStorage, which the Android WebView has.
- **Content downloads:** `platform.fetchText` through the Tauri HTTP plugin, which supports Android.
- **PDF export and campaign zips:** `pdf-lib` and `fflate` are plain JavaScript.
- **Fog of war:** pointer events with `setPointerCapture` and `touch-action: none` already in `styles.css`.
- **Some responsive CSS already exists** (breakpoints at 1300, 1000, 760, 700 and 640 px), so portrait may need less
  than it seems. Phase 0 measures it.

## What the code needs (found in review)

These were wrong or missing in the first draft of this plan.

1. **Campaign storage isn't automatic.** `state/campaign.ts` picks `isTauri ? diskStore() : browserStore(...)`, so
   Android would get the disk store and its folder commands. Phase 2a adds a platform flag and uses `browserStore` on
   Android.
2. **Opening files breaks too, not only saving.** On Android the dialog plugin returns `content://` URIs, but
   `pickTextFiles` / `pickBinaryFile` pass the result to `read_text_file` / `read_binary_file`, which use `std::fs`.
   That affects importing XML, characters, Aurora `.dnd5e` files, campaign zips, portraits and *Insert image…*.
   Downloads through `<a download>` (the web platform's save) don't work in a WebView either. All of it goes through
   the `Platform` interface (about 11 call sites), so the fix stays in one file.
3. **There is no official Tauri share plugin.** The official set has dialog and fs; share sheets and full Android
   storage access are community plugins (for example `tauri-plugin-sharekit`, `tauri-plugin-android-fs`). Phase 1
   tries the options in *Open questions* and the user picks one.
4. **Window setup is desktop-shaped.** `lib.rs` `setup()` builds every configured window and sets a portable
   `data_directory`; `open_in_file_manager`'s `unix` branch also compiles for Android (and would call `xdg-open`).
   Portable mode, the custom content folder, the campaign folder commands and `reveal_folder` go behind
   `#[cfg(desktop)]` and aren't registered on mobile.
5. **Capabilities are desktop-only.** `capabilities/default.json` lists the `player-view` window and
   `core:webview:allow-create-webview-window`. Split it into desktop and mobile capability files (`"platforms"`).
6. **The dev server isn't reachable from a device.** `vite.config.ts` has no `host`; `tauri android dev` on a real
   tablet needs Vite to listen on `TAURI_DEV_HOST` (Tauri's mobile template does this, with HMR on that host).
7. **Android kills background apps.** Saves are debounced (`state/app.tsx` `saveTimer`) and campaigns flush only on
   `beforeunload` (`state/useCampaign.ts`), which doesn't fire when Android kills a backgrounded app. A GM who switches
   to another app mid-session can lose the last edits. Flush on `visibilitychange` / `pagehide` (helps desktop too).
8. **The back gesture exits the app.** Pages are in-memory state (`setPage`), with no history entries. Handle Android
   back: close the open dialog or popover, else go to the previous page, else leave.
9. **The tablet holds the only copy.** Uninstalling or *Clear data* wipes IndexedDB. Make the existing exports easy to
   reach on Android, and consider one *Back up everything* zip (characters + parties + campaigns).
10. **Hover is used more than the draft listed:** 13 `:hover` rules, `onMouseEnter` in `Picker`, `EquipmentPage` and
    `SpellsPage`, and about 50 `title=` tooltips. Gate hover-only styles with `@media (hover: hover)`.
11. **Keypads and negative numbers.** There are about 30 `type="number"` inputs and 5 with `inputMode`.
    `inputmode="numeric"` has no minus key on many Android keyboards, so use it only where values are never negative
    (HP damage and healing are separate buttons already); keep `type="number"` or `"decimal"` elsewhere.
12. **Release details:** Android's `versionCode` comes from the version; check that betas like `2.2.0-3` build and
    count upwards, or set it explicitly. The signing key is permanent: lose it and installed copies can't be updated.
13. **Things to check on the device:** edge-to-edge system bars on recent Android (content under the status bar,
    `env(safe-area-inset-*)`), the on-screen keyboard covering tracker inputs, and the screen dimming during play
    (Screen Wake Lock in the WebView, or a native keep-awake).

## Phases

### 0. Tablet audit in the browser (S, no branch)

Run `npm run dev -- --host`, open `http://<laptop-ip>:1420` in Chrome on the tablet, both orientations. The browser
build already uses `browserStore`, so everything but files and folders works. Walk through: build a character, Play
mode (HP, slots, conditions, rests), a campaign with notes, the initiative tracker, maps with fog, the treasury.

**Output:** a list in *Findings* (page, orientation, what's wrong, screenshot name) and the viewport sizes. It feeds
2b and 2c and can be done while the Android toolchain installs.

### 1. Android scaffold and spike (S–M)

- Toolchain: JDK 17, Android SDK + NDK, `ANDROID_HOME`, `NDK_HOME`, `JAVA_HOME`, Rust Android targets (for the tablet
  only `aarch64-linux-android` is needed; build with `--target aarch64` for speed).
- `npx tauri android init`; decide whether `src-tauri/gen/android` is committed (recommended: yes, it is where the
  manifest and any Kotlin live). `.gitignore` ignores all of `apps/desktop/src-tauri/gen/` today, so committing it
  means un-ignoring `gen/android` while keeping `gen/schemas` ignored.
- Make it compile and start: the `cfg` gates from item 4, the capability split from item 5, the Vite host from item 6.
- Run on the tablet with `npx tauri android dev`; debug the WebView from `chrome://inspect` on the laptop.
- **Measure:** time and memory to load a large content index (about 6500 elements) from download to ready, cold
  start time, APK size (release, aarch64).
- **Try the file options** on the device and record what works:
  a. `<input type="file">` (the web platform's picker) inside the Tauri WebView;
  b. official dialog `open` + `@tauri-apps/plugin-fs` reading the `content://` URI;
  c. official dialog `save` + plugin-fs writing; d. a share sheet (community plugin, or a small in-repo Kotlin plugin).
- **Check** items 7, 8, 12 and 13 and note the answers.

**Done when:** the app runs on the tablet, desktop is unchanged, *Findings* has the numbers and file results, and the
user has decided the open questions below. Code that only exists to try options is removed before the PR.

### 2a. Platform layer (M)

- A platform flag set once (from Rust, e.g. a `platform_info` command using `cfg!(target_os = "android")`, or
  `@tauri-apps/plugin-os` if the user agrees to the dependency), plus capability fields on `Platform`
  (`folders`, `customFolder`, `playerWindow`, `share`).
- `browserStore` for campaigns on Android.
- `pickTextFiles`, `pickBinaryFile`, `saveTextFile`, `saveBinaryFile` on Android with the option chosen in phase 1.
  Large files: avoid `Array.from(data)` over IPC for PDFs and zips.
- Hide on Android: campaign folders, Obsidian vaults, *Open folder…*, *Show folder*, the custom content folder and
  *Rescan* (*Import XML files…* covers it), portable mode.
- Lifecycle flush (item 7) and the back gesture (item 8).
- Tests in `apps/desktop/test` for store selection and the capability flags.

### 2b. Touch (M)

- Touch targets at 44 px or more on coarse pointers (`@media (pointer: coarse)`): buttons, chips, pips, the tracker's
  Dmg, Heal, Conc., Hidden, Legendary controls. Desktop density stays as it is.
- Tap or long-press instead of hover: note link previews in `MarkdownEditor`, glossary tooltips (`useGlossaryText`,
  `title` today), Equipment and Spells previews, `Picker`.
- Keypads per item 11.
- Keep the screen awake in Play mode and the initiative tracker.

### 2c. Layout (S–M)

- Portrait: the two-column pages (Build, Equipment, campaigns, notes) stack below the width measured in phase 0.
- System bars (safe areas) and the on-screen keyboard (inputs scroll into view; tracker rows aren't hidden).
- Checked with screenshots in both orientations on the tablet.

### 3. Release (S–M)

- A CI job on Ubuntu with Java, the Android SDK and NDK that builds a release APK for aarch64, signs it, and attaches
  it with its SHA-256 to the GitHub release (extend `release.yml`; add a PR-only debug build to `ci.yml` if it's fast
  enough).
- Keystore as a base64 GitHub secret plus password secrets; the user keeps an offline backup of the keystore.
- `scripts/version.mjs` covers anything Android-specific (versionCode) if phase 1 found it necessary.
- README: install from the release (allow unknown sources), what differs from desktop, how to back up.
- F-Droid or the Play Store: later, a separate decision.

### 4. Player screen (M)

Android has no second windows, so the desktop's *Player view* becomes a full-screen *Player screen* mode on the same
tablet. It renders the same content as `PlayerViewPage` from the GM's state directly (`BroadcastChannel` doesn't
deliver to the instance that sent the message). Leaving it needs a deliberate action (long-press or a two-step
button) so a player can't tap through to the GM's notes and hidden fog.

### 5. Second tablet (not planned)

The GM tablet would serve the player view on the local Wi-Fi for another tablet's browser. That is an unauthenticated
server on a shared network: if it is ever built, it is opt-in per session, read-only, sends only player-safe data,
and uses a random token in the URL. It needs a server crate (new dependency). Decide after phase 4 is in use.

## Open questions (the user decides)

- File open/save on Android: web picker, official dialog + fs, a community plugin, or a small Kotlin plugin in the
  repo (phase 1 results first).
- Share sheet: worth a dependency, or is *Save to…* via the system picker enough?
- Platform flag: own Rust command or `@tauri-apps/plugin-os`.
- Commit `src-tauri/gen/android`?
- Distribution: GitHub Releases only, or F-Droid / the Play Store later.

## Findings

Phase results go here: viewport sizes, timings, which file options worked, answers to items 7, 8, 12, 13, decisions
taken and why.
