# Changelog

Everything DaybreakBuilder has gained, release by release, with the pull requests that brought it. Newest first.
The planned work is in [SUGGESTIONS.md](SUGGESTIONS.md); the content changes made in the separate content repository
are at the end.

## Unreleased

- **Homebrew guide** ([docs/homebrew.md](homebrew.md)): writing your own content step by step, with an example file
  (a feat, a magic item and a spell) that a test keeps working.

## 2.5.4

- **Dependency updates**: DOMPurify 3.5.1 (clears two `npm audit` advisories for an option the app doesn't use), plus
  bug-fix updates of CodeMirror, Vite, Vitest and the build tooling.

## 2.5.3

- **Play mode reference** (#72): ability scores and saving throws, all skills with passive scores, and a *Features & spells*
  box (features searchable and filtered by action, bonus action or reaction; prepared spells by level with their full
  description) right on the Play page, so the Sheet isn't needed at the table. The 2024 Exhaustion penalty is included
  in saves and skills, and every new section can be folded away.

## 2.5.2

- **No more duplicate picks** (#68) in multi-slot choices: "choose three tools" (or skills, instruments, cantrips…) no longer
  lets the same option fill two slots; what another slot holds shows as *Already chosen*. Elements marked
  `allow duplicate` (repeatable feats) still can. Reported by Dario.
- **Backgrounds by ability score** (#69): the background picker and the Compendium filter 2024 backgrounds by the ability
  score they raise (*Raises Intelligence*), and the picker shows each background's three abilities. Suggested by
  Dario.

## 2.5.1

- **Multiclass spellcasting grant** (#66): the built-in rules define `ID_INTERNAL_GRANTS_MULTICLASS_SPELLCASTING`, which
  Aurora has built in. The 2024 content appends the "has level N spell slots" markers to it, so the Content page no
  longer warns "append target not found", and multiclass casters get the markers for their combined caster level.
- **Android on the website and in the README**: the Android tablet APK in the download tables and an FAQ entry, plus
  guides for automatic updates with Obtainium (Android) and Gear Lever (Linux AppImage).

## 2.5.0 (2026-11-30): Android tablets

- **Android tablet app** (#61 plan, #63): the same app built for Android with Tauri 2. Tablet UI (touch targets, tap
  instead of hover, numeric keypads, portrait layout, safe-area insets), the player screen, and a signed APK attached
  to each release. Campaign folders, the custom content folder and portable mode stay desktop-only.
- Release workflow fix for the Android SDK setup (#64).

## 2.1.0 (2026-11-30): table tools

Built as betas `2.1.0-b1` … `b7` ([plan-2.1.md](plan-2.1.md)).

- **Compendium filters and rules glossary** (#50): spells by level, school, class, ritual and concentration; magic
  items by rarity, category and attunement; creatures by CR. Conditions and weapon properties show their rules as
  tooltips, from the loaded content.
- **Level-up wizard** (#53): class or multiclass with prerequisites, hit points (average or rolled), only the new
  level's choices, a before/after summary, one undo step.
- **Party treasury** (#54): shared purse and loot, coin splitting, giving items to characters and back, unidentified
  magic items, a ledger with undo.
- **Initiative player view and lair actions** (#55): a second window for the players (turn order, Healthy / Bloodied /
  Down, hidden monsters left out); lair actions on initiative 20.
- **Maps and handouts** (#57): campaign images in the player window with fog of war revealed by dragging rectangles.
- **Export to Aurora `.dnd5e`** (#58).
- **Campaign calendar** (#59): Harptos, Gregorian or custom calendar, in-game date, a timeline of sessions, dated notes
  and quest deadlines.
- Fixes and docs: tracker and notes fixes (#49), unclosed CSS rules (#56), the "Unable to establish IDB database file"
  error explained (#48), tests that the party view matches the sheet under both rule sets (#47), README corrections
  (#44), the project website and screenshots (#45, #46).
- **Content stays out of the app repo** (#52): the app ships only the SRD 5.1 and rules plumbing; other content goes in
  the content repository. The Build page explains the *Ability Scores / Origin Feat (2024 rules)* choices older
  backgrounds get under the 2024 rules.

## 2.0.0 (2026-11-16): campaigns grow up, public release

- **Notes extras and random tables** (#40): images in notes (paste, drop or insert, `![[map.png]]`), note templates
  (Obsidian's `Templates` folder, starter set), a graph of the links, random tables written as notes (dice and nested
  tables), generators for NPCs, names, taverns, shops, coin treasure and encounters from the loaded monsters.
- **Campaign export/import and saved encounters** (#41): a campaign as one `.zip` (notes, images, `campaign.json`,
  the party's characters), import from it or any zipped notes folder or Obsidian vault; saved, named encounters that
  run straight into the initiative tracker.
- **Release workflows and public-repo docs** (#42): CI on every push and PR, the tag-driven release workflow restored
  (deb, rpm, AppImage, msi, setup and portable exe, checksums), Download section, `CONTRIBUTING.md`, issue templates.
- Suggestions backlog updated with what shipped (#39).

## 1.3.5 (2026-11-07)

- **Navigation** (#37): a top bar with the sections (Characters, Campaigns, Compendium, Content) and a Settings menu
  (units, theme); a second bar for the open character with its pages, Undo, Redo, History and Close. Fits the 900 px
  minimum window.

## 1.3.0 (2026-11-07): GM tools

- **Campaigns** (#35): the Party page becomes Campaigns. Linked Markdown notes with live formatting, `[[links]]` to
  notes, characters and compendium entries, backlinks, links updated on rename, note types and tags, search; a session
  log and quests. On desktop a campaign is a folder of Markdown files that also works as an Obsidian vault.
- **Initiative tracker** (#34): turn order and rounds, monsters from the loaded content lettered *Goblin A, B, C*, HP,
  conditions with durations, concentration DCs, legendary actions, shared HP and conditions with Play mode.
- **Portraits** (#33): crop editor, round tokens with a ring colour, PNG token download.

## 1.2.0 (2026-11-06)

- **Play mode** (#29): *Start Play Session*: HP, spell slots, feature uses, hit dice, conditions, Exhaustion, rests,
  attacks with the dice rolled at the table, a session log, undo.
- Multiclass spell slot table fixed (#30).
- Actions reduced to a manual Windows portable build (#28), which no longer overwrites a published exe unless asked
  (#32). (CI and the full release workflow came back in 2.0.0.)

## 1.1.x (2026-10-22)

- 1.1.3: 2024 rules: no species ability score increase before a background is chosen (#27).
- 1.1.2: prepared spells shown in Build for druids, clerics and other prepared casters (#26).
- 1.1.1: generic magic weapons and armor made from a chosen base item (#25).
- 1.1.0: several companions per character with their numbers filled in and a proper PDF stat block (#24); encounter
  difficulty calculator in the Party tab (#23).

## 1.0.x (2026-10-21 to 22)

- 1.0.2: the 2024-only community index, served from the project's fork of AuroraLegacy (#21, #22); CI artifacts kept
  out of Actions storage on PRs (#20).
- 1.0.0: the app renamed from *dndbuilder* to **DaybreakBuilder** (#19); Actions on Node 24 (#18).

## 0.9.x (2026-10-20 to 21)

- 0.9.5: 2024 background ability scores and Origin feat choices fixed (#16); PDF spell sub-headings and bold run-in
  headings fixed (#17).
- 0.9.2: a 2014 / 2024 rules switch per character (#15).
- 0.9.0: starting wealth visible after choosing it (#14).

## 0.2.0 to 0.8.x (2026-10-20): the builder

- 0.8.2: portable single-file Windows exe (#13).
- 0.8.1: starting wealth for new characters and a working purse (#12).
- 0.8.0: a Party tab for DMs (#11).
- 0.7.0: 2024 backgrounds: Origin feats and background ability scores (#10).
- 0.6.0: PDF export in classic, printer-friendly and dark styles (#9); equipment with an always-visible item preview
  and a richer item card (#8).
- 0.5.0: attacks section, undo/redo with change history (#7).
- 0.4.0: character portraits (#6).
- 0.3.0: metric units, a ft / m switch for distances and weights (#5).
- 0.2.0: the first release (#1, #2): rules engine for Aurora's content format (parser, registry, expression language,
  resolver, stat calculator, sheet builder, `.index` downloads, `.dnd5e` import), spellcasting, companions, built-in
  core rules and SRD 5.1 content, the React + Tauri desktop app with PDF export; dark theme and release automation
  (#3); a content validator and a Claude Code skill for converting rulebook PDFs you own (#4).

## Content repository ([SpikeTheDragon40k/elements](https://github.com/SpikeTheDragon40k/elements), branch `dnd-2024`)

Game content lives there, not in this repo. The app's default *Aurora Legacy: 2024 rules* index points at it.

- **2024-only branch** (2026-10-22): only 2024 (D&D 5.5e) books, plus the 2024 books still waiting in AuroraLegacy pull
  requests, with their broken references fixed. `master` stays an unmodified copy of upstream.
- **SRD 5.2.1 monsters** (2026-11-08, elements#1): 257 stat blocks from the free SRD 5.2.1 (CC-BY-4.0), the ones the
  Monster Manual (2025) file lacks: goblins, kobolds, bandits, cultists, guards, ogres, trolls, giants, fiends, every
  dragon and more, in `core/system-reference-document-5.2.1/`.
