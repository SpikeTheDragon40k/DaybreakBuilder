# DaybreakBuilder 2.1 — implementation plan

Working plan. Each feature ships on its own beta branch and pull request; tick a feature off here (and move it to
*Done* in `docs/SUGGESTIONS.md`) when it merges.

## Ground rules (read first, every session)

- **One feature per branch and PR**, as `CONTRIBUTING.md` asks. Branch names keep the beta number:
  `2.1.0-b1`, `2.1.0-b2`, … in the order below. Branch each one from the latest `main`.
- **Version for a beta build:** `node scripts/version.mjs 2.1.0-N` (N = beta number). The script only accepts numeric
  pre-release identifiers because Windows MSI rejects `-beta.1`, so the *branch* is `2.1.0-bN` but the *version* is
  `2.1.0-N`. Final release: `2.1.0`.
- **Before changing how content is read**, read `docs/aurora-format.md`.
- **Engine first, UI second.** Rules and data logic go in `packages/engine/src` (no UI or platform imports) with tests
  in `packages/engine/test`; UI state logic gets tests in `apps/desktop/test`.
- **Done means:** `npm run typecheck && npm test` pass; the feature is described in `README.md` (*Using the app*) and
  moved to *Done* in `docs/SUGGESTIONS.md`; the PR says what changed and how it was checked.
- **Check real content, not guesses.** Setter and type names differ between the SRD files and community content.
  Clone the community content once and grep it before relying on a field:
  `git clone --depth 1 https://github.com/AuroraLegacy/elements.git fixtures/external/aurora-legacy` (git-ignored;
  the integration tests use it too). The 2024 fork is `SpikeTheDragon40k/elements`, branch `dnd-2024`.
- **Out of scope:** a dice roller (players roll real dice), servers or live sync, player-facing campaign tools,
  shipping any non-SRD content in the repo.
- **Don't break saved data.** New fields on `CharacterState`, `InventoryItem` or `campaign.json` are optional and
  default sensibly when missing; old files must load unchanged. Campaign export/import (`state/campaignArchive.ts`)
  must round-trip anything new.
- **SRD text:** write rules text for new SRD content as condensed summaries, not long verbatim passages.
- Ask before: renaming or moving existing files, changing the character file `version`, adding dependencies.

## Order

| Beta | Branch | Feature | Size | Status |
|---|---|---|---|---|
| 1 | `2.1.0-b1` | Compendium filters + Rules glossary | S–M | done (PR) |
| 2 | `2.1.0-b2` | Level-up wizard | M | done (PR) |
| 3 | `2.1.0-b3` | Party treasury, loot ledger and coin splitting | M | done (PR) |
| 4 | `2.1.0-b4` | Initiative player view + lair actions | M | done (PR) |
| 5 | `2.1.0-b5` | Map and handout viewer (uses b4's second window) | M–L | done (PR): rectangles in campaign.json instead of a mask PNG; no brush, no synced pan/zoom |
| 6 | `2.1.0-b6` | Export to Aurora `.dnd5e` | M | done (PR) |
| 7 | `2.1.0-b7` | Campaign calendar | M | done (PR): a timeline, not a month grid; dates use `in_game_date` (`date` is the real session date) |
| 8 | — | ~~SRD 5.2 content pack~~ | — | dropped: content lives in `SpikeTheDragon40k/elements` |
| — | — | Free slot (candidate: treasure hoard / magic item generators, feeding b3's loot bag) | — | |

---

## b1 — Compendium filters + Rules glossary (done)

What shipped: `packages/engine/src/compendium.ts` (`compendiumFacets`, `matchesFilter`, `filterElements`,
`facetValues`, `glossaryEntry`), a filter row in `CompendiumPage.tsx` (last filter per type kept in settings), glossary
tooltips on condition chips (Play mode, initiative tracker) and weapon property chips (item details). The glossary
reads the loaded content only: game content lives in the content repository, not here (an SRD `rules.xml` added in
b1 was removed again).

Findings that changed the plan:
- Aurora's `Condition` type is **damage resistances and immunities** (`ID_INTERNAL_CONDITION_DAMAGE_RESISTANCE_*`), not
  Blinded, Grappled… No loaded content (SRD, AuroraLegacy, the 2024 fork) defines the game conditions as elements. The
  glossary shows conditions only once the content repository defines them (as `Rule` elements).
- The SRD weapons reference `ID_INTERNAL_WEAPON_PROPERTY_*` ids that no file defines. The
  community content only defines firearm properties and the 2024 masteries (Cleave, Graze, Nick, Push, Sap, Slow,
  Topple, Vex) as `Weapon Property`, with other ids.
- There is no `Monster` type: creatures are `Information` stat blocks (text, "CR x") and `Companion` elements
  (`challenge` setter). `Information` is no longer hidden in the compendium.
- Glossary hover cards are tooltips (`title`): the condition chips are click-to-toggle buttons, so a click popover
  would clash.

## b2 — Level-up wizard

- *Level up* button on the Sheet and in Play mode, opening a step-by-step dialog: class (multiclass prerequisites
  checked via the engine), hit points (average or roll entered by the player; `hitPoints.rolls` exists), only the new
  choices at that level (reuse the Build page's choice components), then a summary.
- Summary diff: before/after `CharacterSheet` (HP, proficiency bonus, spell slots, new features, new choices). Put the
  diff function in the engine (`sheetDiff(before, after)`), pure and tested.
- One undo step for the whole level-up (`state/history.ts`).
- Tests: level 1→2 for every SRD class, a multiclass level, a level-4 ASI/feat choice, cancel leaves the character
  unchanged.

## b3 — Party treasury, loot ledger and coin splitting

**Today:** `currency.ts` has `addCurrency`, `spendCurrency`, `makeChange`, `consolidateCurrency`, `coinWeight`, but
**no split**. `InventoryItem` has `attuned` but **no identified flag**. Party state is in `apps/desktop/src/state/party.ts`
and saved in `campaign.json`.

**Engine:**
- `splitCurrency(total, shares, mode)` in `currency.ts`, where `shares` is an array of weights (1 = full share,
  0.5 = half share for a hireling):
  - `"coins"`: divide each coin pile as is; what doesn't divide stays as the remainder.
  - `"value"`: convert to cp, divide by weight, give each share back with `makeChange`; the remainder is in cp.
  - Returns `{ shares: Currency[]; remainder: Currency }`. Never creates or loses a copper: sum(shares) + remainder ==
    total, by value and (in coin mode) by coin.
- `InventoryItem.unidentified?: boolean` in `character.ts`. `displayName(registry, item, { gm })` in `items.ts`:
  players see a generic name built from the item's `type`/`category` ("Unidentified ring", "Unknown potion"), the GM
  sees the real name.
- Attunement: an unidentified item can't be attuned (block it in the UI and in the engine helper that toggles
  attunement). Its bonuses still apply when equipped: in the rules an item works whether or not you know what it is.
- New `treasury.ts`: types `PartyTreasury { currency; items: PartyItem[]; ledger: LedgerEntry[] }`, `PartyItem`
  (InventoryItem fields + `foundIn?` session title + `unidentified?`), `LedgerEntry { id; at; session?; who?; kind;
  currency?; itemUid?; note? }`. Pure functions: `depositCoins`, `withdrawCoins`, `addLoot`, `giveItem`,
  `takeItem`, `splitToMembers`, `undoEntry` (writes a reversing entry, never deletes one).

**UI:**
- New `apps/desktop/src/components/PartyTreasury.tsx`, shown on the Party tab of `CampaignParty.tsx` (keep that file
  from growing): fund with total value and coin weight, loot list (add from the item `Picker`, magic items on a base
  item via `baseItemCandidates`/`withBaseItem`, or free text), *Identify*, *Split coins* with a present/absent
  checkbox and share weight per member, *Give to…*, and the ledger with session links.
- `EquipmentPage.tsx`: for a character in a campaign, *Send to party* on items and coin. Unidentified items show the
  generic name, `ItemDetail.tsx` hides the description, *Attune* is disabled with a tooltip. The PDF
  (`pdf/characterSheetPdf.ts`) prints the generic name.
- Writing to a character uses the same path the initiative tracker uses to share HP with Play mode, so each transfer
  is in that character's undo history.
- `campaign.json`: `treasury` is optional; `cleanSavedEncounters`-style sanitizing on load.

**Tests:** split in both modes (7 gp / 3 → coins: 2 gp each, 1 gp left; value: 2 gp 3 sp 3 cp each, 1 cp left),
weighted shares, one member, zero coins; a give/take round trip conserves items and value; attunement blocked while
unidentified; treasury survives `campaignArchive` export → import; old `campaign.json` without `treasury` loads.

## b4 — Initiative player view + lair actions

- A second Tauri window (`WebviewWindow`, label `player-view`) opened from the tracker: read-only turn order, current
  turn, round. Monsters show *Healthy / Bloodied / Down* (Bloodied ≤ half HP), never numbers; hidden/not-yet-revealed
  monsters can be toggled off. Player characters can show HP if the GM ticks it.
- State goes to the window via Tauri events from the main window; in the browser build, fall back to
  `window.open` + `BroadcastChannel`. Capabilities in `src-tauri/capabilities/default.json` as needed.
- Lair actions: a fixed entry at initiative count 20 (losing ties) when any monster in the encounter has lair actions
  (check how community content stores them), or added by hand.
- Monster tokens: a generic token per creature (initials + ring colour) as the first step to monster portraits.
- Tests: the player-view projection function (`initiative.ts`) hides HP and hidden creatures; lair-action ordering.

## b5 — Map and handout viewer

- Pick an image from the campaign's `Attachments` and *Show to players*: it opens in the b4 player window
  (tabs or a switch: initiative / map / handout).
- Fog of war: the GM paints rectangles or a brush to reveal; saved as a mask PNG next to the image
  (`Attachments/map.png` → `Attachments/map.fog.png`) so the folder stays a plain Obsidian vault. Reset / reveal all.
- Pan and zoom on both sides; the player window follows the GM's view only if *Sync view* is on.
- Included in campaign export/import automatically (it's a file in `Attachments`); test that.

## b6 — Export to Aurora `.dnd5e`

- `aurora-export.ts` in the engine, the reverse of `aurora-import.ts`: build, levels, selections, inventory,
  currency, details, portrait.
- Tests: import → export → import round trip on the existing import fixtures gives the same `CharacterState` and the
  same sheet numbers; with `fixtures/external` present, also for characters built from community content.
- UI: *Export as Aurora (.dnd5e)* next to the JSON export on the Characters page.

## b7 — Campaign calendar

- Calendar settings in `campaign.json`: Gregorian, Harptos, or custom (month names and lengths, week length, named
  days). Current in-game date.
- A Calendar view that collects session in-game dates, notes with a `date:` (and optional `end:`) in front matter,
  quest deadlines, and downtime spans; click an entry to open the note.
- Date parsing and arithmetic in an engine module (`calendar.ts`) with tests (month rollover, Harptos festival days,
  custom calendars). Advance time from a session ("+3 days").

## b8 — dropped

Game content (SRD 5.2.1 included) is maintained in the content repository, `SpikeTheDragon40k/elements` (branch
`dnd-2024`), and downloaded by the app. This repository keeps only the rules plumbing (`content/core`) and the SRD 5.1
pack it already ships. The one app change from the attempt, a Build page hint for the choices the 2024 rules add to an
older background, shipped on its own.
