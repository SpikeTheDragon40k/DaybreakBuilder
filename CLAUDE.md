# DaybreakBuilder

Open-source D&D 5e character builder (Aurora content format). TypeScript monorepo: `packages/engine` (rules, no UI),
`apps/desktop` (React UI + Tauri 2 shell). Read `CONTRIBUTING.md`.

- Check: `npm run typecheck && npm test` (what CI runs). UI in the browser: `npm run dev`. Desktop: `npm run tauri dev`.
- Rules changes go in `packages/engine` with a test in `packages/engine/test`; read `docs/aurora-format.md` before
  changing how content is read. UI state tests live in `apps/desktop/test`.
- One feature per branch and PR. Beta branches `X.Y.Z-bN`; beta versions `X.Y.Z-N` via `node scripts/version.mjs`.
- Platform differences live in `apps/desktop/src/platform/index.ts`; Rust platform code behind `cfg` attributes.
- Don't break saved data: new fields are optional, old characters and campaigns load unchanged.
- Ask before adding dependencies, renaming or moving files, or changing the app identifier or file formats.
- Never add non-SRD game content to the repository.

Current plans: `docs/plan-android.md` (Android tablets; run all of it with `/android-run`, or one phase with `/android-phase <n>`), `docs/SUGGESTIONS.md`.
