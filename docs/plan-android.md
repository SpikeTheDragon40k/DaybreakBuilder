# DaybreakBuilder for Android tablets: plan

A tablet app for players and GMs at the table, built from the same project with Tauri 2's Android support (APK/AAB).
Phones are out of scope: on a tablet the current interface mostly fits, so the work is touch, a few layout breakpoints
and the platform differences.

## What carries over unchanged

- **Rules engine** (`packages/engine`): pure TypeScript, no platform dependencies. Building, the sheet, Play mode,
  encounters, the initiative tracker, the treasury, the calendar, Aurora import and export.
- **Storage:** characters, content packs and settings live in IndexedDB and localStorage, which the Android WebView has.
- **Campaigns:** `browserStore` in `apps/desktop/src/state/campaign.ts` keeps each campaign in IndexedDB with no file
  system; Android uses it (as the browser build does today).
- **Content downloads:** the Tauri HTTP plugin supports Android.
- **PDF export and campaign zips:** `pdf-lib` and `fflate` are plain JavaScript.

## What changes for tablets

- **Layout.** Landscape tablets are about 1000–1400 CSS px wide: enough for today's layout. Portrait (about 800 px)
  needs the two-column pages (Build, Equipment, campaigns, notes) to stack below a breakpoint, and the 900 px minimum
  window width in `tauri.conf.json` doesn't apply on Android.
- **Touch targets.** Buttons, chips, pips and the tracker's small controls (Dmg, Heal, Conc., Hidden, Legendary) at
  44 px or more.
- **No hover.** Link hover cards in notes (`MarkdownEditor`), glossary tooltips (`useGlossaryText`, shown as `title`
  today) and the Equipment page's preview-on-hover become tap or long-press.
- **Number entry.** `inputmode="numeric"` on HP, initiative, dice results and coin inputs so the numeric keypad opens.
- **Saving files.** PDF, `.dnd5e`, campaign zip and character JSON go through the Android share sheet (Drive, mail, a
  player's device) instead of a save dialog; `Platform.saveTextFile` / `saveBinaryFile` in
  `apps/desktop/src/platform/index.ts` get an Android path.
- **Images in notes.** No drag and drop: *Insert image…* (already there) with the photo picker or camera.
- **Fog of war:** already pointer events (`components/MapView.tsx`), so a finger works.

## What doesn't come to Android

- **Campaign folders**, Obsidian vaults, *Open folder…* and *Show folder*: Android's scoped storage makes arbitrary
  folders impractical. Campaigns stay in the app; zip export and import moves them between devices.
- **The custom content folder** (`Documents/DaybreakBuilder/custom` + *Rescan*): *Import XML files…* covers it.
- **Portable mode** and the Windows/Linux-only Rust commands (`reveal_folder`, the campaign folder commands): hidden or
  not compiled for Android.

## How players and GMs use it

- **Player:** Play mode on the tablet at the table: hit points, slots, conditions and rests with large controls, dice
  results entered on the keypad. Close to tablet-ready already; mostly touch targets.
- **GM:** a campaign in landscape: notes, the initiative tracker and the party side by side.
- **Player screen:** Android has no second windows, so the desktop's *Player view* becomes a full-screen *Player
  screen* mode. On one tablet the GM toggles between their view and the player screen. With two tablets, the player
  tablet needs the GM's live data; the app has no sync, so the simplest option is the GM tablet serving the player
  view on the local Wi-Fi for the second tablet's browser. That is the only genuinely new piece and is decided in
  phase 3.

## Workflow

- **Target version: 2.5.0.** Every phase is built on the single branch `2.5.0-b1`, one commit per phase. No pull
  request per phase and nothing is pushed. Phases 1–3 are tested on the tablet together after phase 3, before
  the release CI phase.
- **Test builds** may carry beta versions `2.5.0-1`, `2.5.0-2`, … set with `node scripts/version.mjs 2.5.0-N`.
- **At the end:** `node scripts/version.mjs 2.5.0`, push `2.5.0-b1`, open one pull request for the whole port.

## Phases

1. **Proof of concept** (small): `npx tauri android init`, run on a tablet with `browserStore` campaigns, list what
   breaks. Measure parsing a large content index (about 6500 elements) and check what Tauri's dialog plugin and a
   share plugin can do on Android.
2. **Tablet UI** (medium): touch targets, tap instead of hover, numeric keypads, the portrait breakpoint, the share
   sheet, the folder features hidden on Android. Checked on a real tablet in both orientations.
3. **Player screen** (medium–large): the full-screen mode on one tablet; then, if wanted, the second tablet over local
   Wi-Fi.
4. **Release** (small–medium): a CI job with the Android SDK, NDK and Java that builds and signs the APK (signing key
   as a GitHub secret) and attaches it to the GitHub release. F-Droid or the Play Store later, if wanted.

Phases run in this order; the release CI phase comes last, after the player screen.

## Phase 1 findings

- `npx tauri android init` generates `apps/desktop/src-tauri/gen/android` (now committed; the rest of `gen/` stays
  ignored). The app already had the mobile entry point and the `cdylib` crate type, so no Rust changes were needed.
- A debug APK builds for arm64 with no errors (`npx tauri android build --apk --debug --target aarch64`, with
  `ANDROID_HOME`, `NDK_HOME` and `JAVA_HOME` set).
- The dialog and HTTP plugins both compile for Android. Tauri has no official share plugin, so phase 2 has to pick
  one (or write a small one) for the share sheet.
- `reveal_folder` compiles but runs `xdg-open` on Android, which fails. Phase 2 hides it.
- **Still to check on the tablet:** startup, `browserStore` campaigns, a content download, and how long the
  ~6500-element content index takes to parse.

## Phase 2 notes

- `isAndroid` (`platform/index.ts`) drops the custom content folder and makes campaigns use `browserStore`, which
  hides *Open folder…*, *Show folder*, *Rescan* and the custom folder's *Open folder*.
- Files are read and saved through Android's own picker and save screen with the official `tauri-plugin-fs`, since
  the dialogs return `content://` addresses. A share sheet can come later if wanted.
- Touch: 44 px controls and larger pips under `@media (pointer: coarse)`; a long press shows an element's `title`
  (glossary entries, tracker hints) in a bubble (`src/touch.ts`). Hover previews already follow taps.
- Number inputs are `type="number"`, which already opens the numeric keypad and keeps the minus sign for initiative.
- The portrait breakpoint already existed: the two-column pages stack below 1000 px.

## Phase 3 notes

- On Android, *Player view* (initiative tracker, maps) covers the app with the full-screen player screen
  (`PlayerScreen` in `pages/PlayerViewPage.tsx`); *Back to GM* returns. It updates live, since `publishPlayerView`
  now also calls listeners in the same page (a BroadcastChannel never delivers to its sender).
- Two tablets over local Wi-Fi is not built: the one-tablet toggle comes first; add the server only if it's missed.

## Phase 4 notes

- `release.yml` has an Android job: Java 17, the SDK and NDK 27.2, a signed universal APK attached to the release as
  `DaybreakBuilder_X.Y.Z_android.apk` (and covered by SHA256SUMS.txt).
- Signing uses three repository secrets: `ANDROID_KEY_BASE64` (a `.jks` keystore, base64), `ANDROID_KEY_ALIAS`
  and `ANDROID_KEY_PASSWORD` (store and key share it). Without them the release fails. Keep the keystore safe:
  Android only installs updates signed with the same key.
- `gen/android/app/build.gradle.kts` signs release builds when `keystore.properties` exists (gitignored); local
  release builds without it stay unsigned.

## Open questions

- Content index parsing speed and memory on a mid-range tablet (phase 1 decides whether it needs work).
- Which share/file plugin to use on Android (Tauri's official plugins first; no new dependency without asking).
- Whether two-tablet play (phase 3) is worth a local server, or a one-tablet toggle is enough.
- Distribution: GitHub Releases only, or also F-Droid / the Play Store (a developer account and review).
