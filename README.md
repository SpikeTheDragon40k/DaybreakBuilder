# DaybreakBuilder


[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20me-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/spikethedragon)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support%20me-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/spike_the_dragon)



An open-source, cross-platform (Linux and Windows) character builder and GM toolkit for D&D 5th edition (2014 and 2024
rules), compatible with **[Aurora Builder](https://aurorabuilder.com/)** content files.

Aurora was a well-loved Windows-only builder whose development stopped around 2020. Its data format lives on in the
community-maintained [AuroraLegacy/elements](https://github.com/AuroraLegacy/elements) repository. DaybreakBuilder is a
from-scratch reimplementation of the rules engine, with a modern UI:

* loads Aurora `.xml` element files and `.index` content indexes, including updates from the AuroraLegacy repository;
* builds characters with races, classes, multiclassing, backgrounds, feats, ASIs, spells and equipment, driven entirely
  by content rules;
* supports the 2024 rules' backgrounds with imported 2024 content: Origin feats, background ability score increases
  (+2/+1 or +1/+1/+1) and feat categories;
* computes the full sheet (abilities, saves, skills, AC, HP, speeds, proficiencies, features, spellcasting) with
  breakdowns showing where each number comes from;
* imports and exports Aurora `.dnd5e` character files and exports PDF character sheets;
* has a Play mode for using a character at the table (hit points, slots, rests, conditions, attacks);
* gives GMs campaigns with linked Markdown notes (Obsidian-compatible), sessions, quests, random tables and
  generators, an encounter planner and an initiative tracker;
* includes a searchable compendium of everything loaded, with filters for spells, magic items and creatures, and a
  rules glossary (conditions, weapon properties) shown where the terms appear;
* runs as a native desktop app (Tauri) on Linux and Windows. The UI also runs in a plain browser for development.

> **About content.** The app ships with the rules plumbing (`content/core`) and the
> [System Reference Document 5.1](https://dnd.wizards.com/resources/systems-reference-document) (`content/srd`), which
> is licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/): nine races, the twelve classes with one
> subclass each, the Acolyte background, equipment and 315 spells, so it works out of the box. It does not ship any other
> copyrighted game content. Load content you own or that is openly licensed, from an index URL or your own XML files.
> SRD element ids match the community content, so characters stay valid when you add more sources.

## Download

Get the latest version from [Releases](https://github.com/SpikeTheDragon40k/DaybreakBuilder/releases/latest):

| System | File |
|---|---|
| Windows 10/11 | `…_x64-setup.exe` or `…_x64_en-US.msi` (installers), or `…_x64_portable.exe` (no install; keeps its data next to the exe, good for a USB stick) |
| Linux | `….AppImage` (any distribution), `….deb` (Debian, Ubuntu), `….rpm` (Fedora, openSUSE) |
| Android tablets (Android 7 or later) | `…_android.apk` |

`SHA256SUMS.txt` on each release lists the files' checksums. The builds aren't code-signed, so Windows SmartScreen may
warn the first time: *More info* → *Run anyway*. On Linux, make the AppImage executable (`chmod +x`) before running it. If the app then says *Unable to establish IDB
database file*, its saved data was written by a different build: close it, rename `~/.local/share/io.github.dndbuilder`
and start it again (export your characters from the old build first if you need them).

### Install and keep it updated

**Android tablets with [Obtainium](https://obtainium.imranr.dev).** Obtainium installs apps straight from their
GitHub releases and updates them when a new release comes out.

1. Install Obtainium from its [GitHub releases](https://github.com/ImranR98/Obtainium/releases),
   [F-Droid](https://f-droid.org/packages/dev.imranr.obtainium.fdroid/) or
   [IzzyOnDroid](https://apt.izzysoft.de/fdroid/index/apk/dev.imranr.obtainium).
2. In Obtainium, add an app with the source URL `https://github.com/SpikeTheDragon40k/DaybreakBuilder`. GitHub is
   detected on its own.
3. If it asks which file to use, pick `…_android.apk`. To make that automatic, set **Filter APKs by Regular
   Expression** to `android\.apk$` in the app's options.
4. Install it. The first time, Android asks you to allow Obtainium to install apps: allow it.

Obtainium then checks for new releases and offers the update. The APK is the same signed build attached to each
release, so you can also download it by hand and later switch to Obtainium without losing your data.

**Linux with [Gear Lever](https://gearlever.mijorus.it).** Gear Lever puts AppImages in your app menu and updates
them from GitHub.

1. Install it from Flathub: `flatpak install flathub it.mijorus.gearlever`.
2. Download `DaybreakBuilder_…_amd64.AppImage`, open it with Gear Lever and add it to the app menu.
3. In Gear Lever's update settings for DaybreakBuilder, choose GitHub and enter:
   * **Repo:** `SpikeTheDragon40k/DaybreakBuilder`
   * **Release file name:** `DaybreakBuilder_*_amd64.AppImage`

Gear Lever then shows when a newer release is available and updates the AppImage in place.

## Repository layout

| Path | What |
|---|---|
| `packages/engine` | TypeScript rules engine: XML parser, content registry, expression language, resolver, stat calculator, sheet builder, Aurora import. No UI or platform dependencies. |
| `apps/desktop` | React UI and Tauri v2 desktop shell (`src-tauri`). |
| `content/core` | Built-in system content, generated by `scripts/generate-core.mjs`. |
| `content/srd` | Built-in SRD 5.1 content (CC-BY-4.0), generated by `scripts/generate-srd.mjs` from data in `scripts/srd/`. |
| `docs/aurora-format.md` | Behaviour reference for the content format: read this before changing the engine. |
| `docs/CHANGELOG.md` | What each release added, with its pull requests. |
| `CLAUDE.md` | Project notes Claude Code reads at the start of every session: layout, conventions, decisions. |

## Getting started

Requirements: Node.js 20+; for the desktop build, Rust (stable) and the
[Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) (on Debian/Ubuntu: `libwebkit2gtk-4.1-dev`,
`librsvg2-dev`, `patchelf`; on Windows: WebView2, which ships with Windows 10/11).

```sh
npm install
npm test                 # engine and app tests
npm run dev              # UI in the browser at http://localhost:1420
npm run tauri dev        # desktop app with hot reload
npm run tauri build      # installers in apps/desktop/src-tauri/target/release/bundle
```

### Integration tests with community content

The engine's integration tests run against a local checkout of the community content when it is present:

```sh
git clone --depth 1 https://github.com/AuroraLegacy/elements.git fixtures/external/aurora-legacy
npm test
```

(`fixtures/external` is git-ignored. Set `AURORA_LEGACY_DIR` to use another path.)

## Using the app

The top bar has the app's sections (Characters, Campaigns, Compendium, Content) and *Settings* (units, theme and the app
version). When a character is open, a second bar shows its name and its pages (Build, Equipment, Spells, Sheet,
Play), with Undo, Redo, the change history and *Close*.

1. **Content** tab → *Download* (prefilled with the 2024-rules index; *Aurora Legacy: everything* switches to the full one) or *Import XML files…*. In the desktop app
   you can also drop XML files into `Documents/DaybreakBuilder/custom` (like Aurora's custom folder) and press *Rescan*.
   To write your own content, see [Adding your own content (homebrew)](docs/homebrew.md).
2. **Characters** → *New character* (or *Import…* an Aurora `.dnd5e` file).
3. **Build**: choose class and levels, ability scores, and work through the choices. Red dots mark open choices.
   The choice lists can be searched and filtered by source; the background list also by the ability score a 2024
   background raises (*Raises Intelligence*), and each background shows its three abilities.
   Click the portrait square next to the name to pick a portrait from the built-in gallery or from an image file;
   for an image, drag and zoom to choose the square to keep (*Adjust crop…* changes it later). The portrait is saved
   inside the character and shows on the character list, the sheet and the PDF; portraits in imported Aurora files
   come along too. The same dialog sets the character's **token**: a round portrait with a ring colour, shown in Play
   mode and on a campaign's Party tab, and *Download token (PNG)* saves a 512 px token for virtual tabletops.
4. **Equipment**: add items and equip armor, shields and weapons. AC updates automatically.
5. **Spells**: prepare spells for each spellcasting class; slots, save DC and attack bonus are calculated for you.
6. **Level up**: *⬆ Level up* on the Sheet or in Play mode walks through a new level: which class gains it (or a
   multiclass, with its prerequisites checked), hit points (the average, or the die you rolled when hit points are
   rolled), only the choices that level brings, and a before/after summary (hit points, hit dice, proficiency bonus,
   spell slots, new features). *Cancel* changes nothing; *Level up* is one step in the history, so one *Undo* takes it
   back.
7. **Sheet**: the finished character. *Export PDF* writes a multi-page character sheet (US Letter or A4) with
   spellcasting, companion and background pages.
8. **Play**: press *Start Play Session* on the sheet to use the character at the table. Track hit points (damage
   comes off temporary HP first, death saves at 0), spell slots and limited-use features (click a pip to spend or get
   one back), conditions, Exhaustion (its 2024 penalties applied to initiative, speed and attacks) and Heroic
   Inspiration. *Short Rest* spends hit dice and restores Short Rest uses and Pact Magic slots; *Long Rest* restores
   everything. Dice are rolled for real: pick a weapon, enter the d20 you rolled (and the target's AC if you know it),
   then the damage dice; the app adds the bonuses and handles critical hits. Everything goes into a session log, is
   saved with the character and can be undone. The character's reference is on the same page, so you don't need the
   Sheet at the table: ability scores and saving throws, all skills with passive scores (Exhaustion's 2024 penalty
   included), and *Features & spells*: features searchable and filtered by action, bonus action or reaction, and the
   prepared spells by level, each one opening its full description. Each section folds away and stays folded.
9. **Campaigns** (for GMs): a campaign keeps the party, notes, a session log and quests together.
   * **Notes** are Markdown with live formatting: headings, bold, lists and checkboxes render as you type, and a line
     shows its raw Markdown only while you edit it. Type `[[` to link another note, a party character or anything in
     the loaded content: `[[Fireball]]` shows the spell when you hover it and opens it when clicked, and a link to a
     note that doesn't exist yet creates it. Each note lists the notes that link to it; renaming a note updates every
     link to it. Notes have a type (NPC, Location, Item, Faction…) and tags, and the search box finds words in titles,
     tags and text, with type and tag filters. The compendium has its own search.
   * **Sessions** record the date, in-game date, who played, XP and loot, with the recap as the note text.
   * **Quests** are open, done or failed.
   * **Images**: paste or drop an image into a note, or use *Insert image…*. It is saved in the campaign's
     `Attachments` folder and shown in the note (`![[map.png]]`, Obsidian style; `![[map.png|300]]` sets the width).
   * **Templates**: notes in the `Templates` folder. A new NPC, location, session… starts from the template with that
     name; `{{title}}`, `{{date}}` and `{{time}}` are filled in. *Add starter templates* creates a set to edit.
   * **Tables**: random tables are notes of type *Random table* holding a Markdown table (a d6, d20 or d100 column
     with numbers or ranges, and the results) or a bulleted list. *Roll* picks a result; dice in it are rolled
     ("2d6 goblins") and a result that links another table rolls that one too. Generators make NPCs, names, taverns,
     shops, coin treasure by CR, and encounters from the loaded monsters sized to the party (one click puts them in
     the encounter planner). Results can be saved as notes.
   * **Graph**: every note and the links between them; click a note to open it.
   * **Calendar**: the campaign's in-game calendar (Harptos, Gregorian, or your own months as `Name: days` lines, with
     festival days), today's date in the game, and *+1 day*, *+7 days*, *+30 days* or *Advance* by any number to move
     time on. A timeline lists the notes with an in-game date: sessions (their in-game date), any note with
     `in_game_date` in its front matter (and `in_game_end` for a span such as downtime), and quests with a `deadline`;
     click one to open it. Harptos counts Midwinter, Greengrass, Midsummer, Highharvestide, the Feast of the Moon and
     Shieldmeet every fourth year.
   * **Maps**: the campaign's images as maps and handouts. Turn on *Fog of war* and drag over the map to reveal an
     area (*Undo reveal*, *Reveal all*, *Reset*); *Show to players* puts it in the player window, which shows only the
     revealed parts and follows your changes; *Back to the turn order* returns it to the initiative. The revealed
     areas are kept in `campaign.json`.
   * **Export and import**: *Export…* saves the campaign as one `.zip` file with its notes, images, `campaign.json` and
     the party's characters (in a hidden `.daybreakbuilder` folder, so the unzipped archive is still a plain notes
     folder). *Import…* in the campaign list makes a new campaign from such a file, or from any zipped folder of
     Markdown notes such as an Obsidian vault. Characters already in the app are kept as they are. Use it for backups,
     to move a campaign between the desktop and browser versions, or to hand it to another GM.
   * **Party**: the party view lines up AC, HP, initiative, speed, passive Perception/Insight/Investigation, spell
     save DCs, senses and coin for every member, rates encounters against the party's XP budget (2024 DMG budget, or the 2014 DMG thresholds and multipliers), and shows who
     speaks which language, who is best at each skill, saving throw coverage and who needs light. Edits to a
     character show up automatically. In the encounter planner, search the loaded monsters (by name and challenge
     rating) and click to add them, or add one by hand. **Saved encounters**: name the planned encounter and save it to
     the campaign, with notes; later *Load* it back into the planner or *Run* it, which starts it in the initiative
     tracker with the whole party and the monsters' stats. The **Initiative** view runs an encounter: add the party and monsters (picked
     from the loaded content, which fills in AC, HP and initiative bonus and offers the stat block, or typed in),
     several of a kind labelled *Goblin A, B, C…*; enter the initiative rolled at the table (or give monsters
     10 + bonus); then *Start encounter* and *Next turn* through the rounds. Track hit points, temporary HP,
     conditions with a number of rounds (counted down at the start of that creature's turn), concentration (with the
     save DC when hit), legendary actions and defeated monsters. Player characters' hit points and conditions are the
     same ones as in their Play mode, both ways.
     **Party treasury** (on the Overview): deposit and withdraw coins (with their weight), add loot from the loaded
     items (magic items start unidentified) or as a description, *Identify* it, *Give to…* a character or *Take from…*
     one, and *Split the purse* among the party by value or coin by coin, with half shares for hirelings and absent
     members left out; what doesn't divide stays in the purse. A ledger records every change, with the session it
     belongs to; deposits, withdrawals, finds and identifications can be undone. Players see an unidentified item as
     "Unidentified ring" (on the sheet and the PDF too) and can't attune to it until it's identified.
     *Add lair actions* gives the lair a turn on initiative 20 (after anyone else on 20). **Player view** opens a second
     window for the players' screen (a second desktop window, or a browser popup): the turn order, the round and whose
     turn it is, with monsters shown as *Healthy*, *Bloodied* (half hit points or less) or *Down*, never their numbers.
     Tick *Hidden* on a monster to keep it off that screen until it's revealed, and *Character HP* to show the
     characters' hit points there. It follows the tracker as you play.

   In the desktop app each campaign is a **folder of Markdown files** (in `Documents/DaybreakBuilder/Campaigns`, or
   in the portable data folder): `Notes/`, `Sessions/` and `Quests/` hold one `.md` file per note, with the type,
   tags and session or quest fields as YAML front matter, and `campaign.json` holds the party, the planned and saved encounters and the initiative tracker.
   The folder works as an Obsidian vault, and *Open folder…* uses an existing one (an Obsidian vault, a folder synced
   with Dropbox or Syncthing) as a campaign; its images and templates work too. Changes made in other programs show up when you switch back to the app.
   Deleted notes go to the campaign's `.trash` folder. In the browser version campaigns are kept in browser storage.
   Parties made with earlier versions become campaigns automatically.

Characters autosave locally. Use *Export* to get a portable `.json` file, or *Aurora* to save an Aurora Builder
character file (`.dnd5e`) that Aurora, and DaybreakBuilder's own *Import…*, can open.

**Compendium:** search everything loaded by name, or pick a type. Spells filter by level range, school, class, ritual
and concentration; magic items by rarity, category and attunement; creatures by challenge rating; backgrounds by the
ability score they raise. The last filter per
type is remembered. **Glossary:** hover a condition in Play mode or the initiative tracker, or a weapon property on an
item, to read its rules, when the loaded content defines them (as rules or weapon properties). With both a 2014 and
a 2024 version loaded, the one for the character's rules is shown.

**Units:** *Settings* (top right) → *Meters, kilograms* shows distances and weights in meters and kilograms everywhere
(sheet, descriptions, compendium, PDF export). It uses the convention of the game's metric editions, which keeps the
5-foot grid: 5 ft = 1.5 m, 1 mile = 1.5 km, 1 inch = 2.5 cm, 1 lb = 0.5 kg. Content files stay in feet and pounds.

## 2024-only community index

The Content page offers two community indexes. *Aurora Legacy: 2024 rules* (the default) is the `dnd-2024` branch of
the project's fork, [SpikeTheDragon40k/elements](https://github.com/SpikeTheDragon40k/elements/tree/dnd-2024):

```
https://raw.githubusercontent.com/SpikeTheDragon40k/elements/dnd-2024/AuroraLegacy.index
```

It has only content for the 2024 rules (D&D 5.5e), so nothing written for the 2014 rules can end up on a 5.5e
character: the shared `internal.xml` and `ALE.xml`, the 2024 Player's Handbook, Dungeon Master's Guide and Monster Manual,
and the 2024 books still waiting in AuroraLegacy pull requests (Astarion's Book of Hungers, Netheril's Fall, Heroes of
Faerûn, Adventures in Faerûn, Lorwyn: First Light, Eberron: Forge of the Artificer, Arcana Unleashed and Deadfall,
Ravenloft: The Horrors Within), with their broken references fixed. The fork's `master` stays an unmodified copy of
AuroraLegacy; to pick up upstream changes, merge them into `dnd-2024`. *Aurora Legacy: everything* is the upstream index
with every book, 2014 and 2024.

## Writing and converting content

New to the format? [docs/homebrew.md](docs/homebrew.md) walks through a small homebrew file (a feat, a magic item
and a spell): how to load it, what each part does, and how to share it.

Check your own XML (homebrew, or books you own converted for personal use) before loading it:

```sh
npm run validate-content -- ~/Documents/DaybreakBuilder/custom/my-homebrew
npm run validate-content -- my-files/ --base other-pack/   # content that builds on another pack
```

The validator loads the bundled core and SRD content, then your files, and reports per file and line: broken XML,
grants and choices that point at nothing, malformed requirements, missing spell or class data, and elements nothing
can reach. It also puts every class, subclass, race, subrace and background on a test character (classes up to level
20) with every choice made, so a clean run means the content is playable. Options: `--no-srd`, `--no-build`,
`--strict` (fail on warnings), `--json`.

**Converting a PDF with Claude Code:** the repository ships a project skill,
[`.claude/skills/convert-pdf`](.claude/skills/convert-pdf/SKILL.md). Run `claude` in the repository and ask, for
example, *"convert the spells on pages 211–289 of ~/books/phb.pdf"*. Claude reads the pages, writes the XML into your
custom folder (outside the repository), runs the validator until it is clean, and checks the numbers against the page.
Converted books are for your own use: don't commit them or share them.

### Portable Windows version

Every release also ships `DaybreakBuilder_X.Y.Z_x64_portable.exe`: a single file that runs without installing anything
(it needs the WebView2 runtime, which Windows 10 and 11 already include). Put it in any folder you can write to, for
example on a USB stick, and run it. It keeps all of its data in a `DaybreakBuilder-data` folder next to the exe: saved
characters and settings in `webview`, your own XML content in `custom`. Move or copy the exe together with that
folder to take everything with you.

The app used to be called dndbuilder. Updating keeps your saved characters and settings, and an existing
`dndbuilder-data` folder (or `Documents/dndbuilder`) is renamed to the new name the first time the app runs.

Portable mode is on whenever the exe's file name contains `portable`, or a file called `portable` or `portable.txt`
sits next to it. If the folder isn't writable the app falls back to the normal locations (your Documents and AppData
folders), like the installed version.

## Releasing

GitHub Actions runs two workflows on their own:

* **CI** (`.github/workflows/ci.yml`): typecheck, tests and a web build on every push and pull request; on pushes to
  `main` (and when started by hand) it also builds the Linux and Windows installers and keeps them for 3 days.
* **Release** (`.github/workflows/release.yml`): runs when a `vX.Y.Z` tag is pushed (or from Actions → *Release* →
  *Run workflow* with a version, which bumps, commits and tags for you). It tests, creates a draft release with notes
  generated from merged pull requests (grouped by label, see `.github/release.yml`), builds the Linux `.deb`, `.rpm`
  and `.AppImage`, the Windows `.msi` and setup `.exe` and the portable Windows exe, adds `SHA256SUMS.txt` and
  publishes the release. If anything fails, the draft is deleted.

*Windows portable build* (`.github/workflows/windows-portable.yml`) is still there for rebuilding only the portable exe
by hand.

* **itch.io** (`.github/workflows/itch.yml`): after a successful *Release* it uploads the Windows setup and portable
  exe, the AppImage and the APK to the itch.io page with butler, one channel each (`windows-installer`,
  `windows-portable`, `linux`, `android`). It needs the repository secret `BUTLER_API_KEY` (itch.io → Settings → API
  keys) and the repository variable `ITCH_TARGET` (`username/daybreakbuilder`); without them it only warns. To upload
  an existing release: Actions → *itch.io* → *Run workflow* with the tag.

To release:

1. `node scripts/version.mjs X.Y.Z` (sets every version file; `node scripts/version.mjs` alone prints the version and
   fails if any file is out of sync), commit and merge to `main`.
2. Tag and push: `git tag -a vX.Y.Z -m "DaybreakBuilder vX.Y.Z" && git push origin vX.Y.Z`.

To build installers locally instead:

```sh
npm ci
cd apps/desktop
npx tauri build                      # or --bundles appimage for just the AppImage
```

On Arch Linux, install the build dependencies first:

```sh
sudo pacman -S --needed webkit2gtk-4.1 base-devel curl wget file openssl appmenu-gtk-module libappindicator-gtk3 librsvg xdotool rustup
rustup default stable
```

If the AppImage step fails while stripping libraries (linuxdeploy's `strip` doesn't understand newer binaries),
build with `NO_STRIP=true npx tauri build --bundles appimage`.

## Roadmap

* More GM tools: see [docs/SUGGESTIONS.md](docs/SUGGESTIONS.md); what each release brought is in [docs/CHANGELOG.md](docs/CHANGELOG.md)
* SRD 5.2 (2024 rules) content pack
* Live reload of the custom content folder

Contributions are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Please add a test in `packages/engine/test` for any
rules behaviour you change.

## License

MIT for the code. Content you load keeps its own license.

This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") by Wizards of the Coast LLC,
available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative
Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
