# Suggestions: from character builder to an all-in-one table tool

Ideas for growing DaybreakBuilder into a tool for both players and GMs. Kept as a backlog: move an item into the
roadmap in the README when work on it starts, and into *Done* when it ships. The full history, release by release,
is in [CHANGELOG.md](CHANGELOG.md).

## Done

| Version | Feature | What it does |
| --- | --- | --- |
| 1.2.0 | **Play mode** | *Start Play Session* on the sheet: live HP (temporary HP, death saves), spell slots and Pact Magic, limited-use features, hit dice, conditions, Exhaustion, Heroic Inspiration, short and long rests, and attacks with the dice rolled at the table (pick a weapon, enter the d20 and the damage). Everything goes into a session log and can be undone. Ability scores, saves, skills, features and spells are on the same page too (after 2.5.2). |
| 1.3.0 | **Character portraits and tokens** | Portraits from the built-in gallery or an image file, cropped and zoomed in an editor and saved inside the character (so exports and PDFs keep them). A round token with a ring colour per character, shown in Play mode and on the Party tab, downloadable as a 512 px PNG for virtual tabletops. |
| 1.3.0 | **Initiative tracker** | On a campaign's Party tab: turn order and rounds, initiative typed in from the table (or 10 + bonus for monsters), monsters from the loaded content with their stat blocks, several of a kind lettered *Goblin A, B, C…*, HP and temporary HP, conditions with durations, concentration save DCs, legendary actions. Player characters' HP and conditions are shared with their Play mode. |
| 1.3.0 | **Campaigns and notes** | A campaign holds the party (overview, encounter calculator, initiative tracker) plus Notes, Sessions and Quests. Notes are Markdown with live formatting; `[[links]]` go to notes, characters and compendium entries, with hover cards, autocomplete and backlinks, and are updated when a note is renamed. Note types and tags, full-text search of the notes. Sessions record dates, in-game date, who played, XP and loot; quests are open, done or failed. On desktop a campaign is a folder of Markdown files that also works as an Obsidian vault. GM-only. |
| 1.3.5 | **Navigation** | The top bar holds the sections (Characters, Campaigns, Compendium, Content) and a Settings menu (units, theme); the open character gets its own bar with its pages, Undo, Redo, History and Close. Fits down to the 900 px minimum window width. |
| 2.0.0 | **Notes extras and random tables** | Images in notes (paste, drop or insert; `![[map.png]]`), note templates (Obsidian's Templates folder, starter set), a graph of the links between notes, random tables written as notes (with dice and nested tables) and generators for NPCs, names, taverns, shops, encounters from the loaded monsters and coin treasure. |
| 2.0.0 | **Campaign export and import** | *Export…* saves a campaign as one `.zip` (notes, images, `campaign.json` and the party's characters); *Import…* makes a campaign from it or from any zipped notes folder or Obsidian vault. Works between desktop and browser. |
| 2.0.0 | **Saved encounters** | Pick monsters from the loaded content in the planner (search by name and CR), save named encounters with notes to the campaign, load them back or *Run* one straight into the initiative tracker with the party. |
| 2.1.0 | **Campaign calendar** | Harptos, Gregorian or custom calendar per campaign, today's in-game date with time moving on, and a timeline of sessions, dated notes, spans and quest deadlines. |
| 2.1.0 | **Export to Aurora** | *Aurora* on the Characters page saves a `.dnd5e` file: levels, choices, hit points, options, abilities, details, portrait, currency and inventory, as Aurora's own build tree. |
| 2.1.0 | **Maps and handouts** | Campaign images shown in the player window, with fog of war revealed by dragging rectangles (kept in campaign.json); handouts without fog. |
| 2.1.0 | **Player view and lair actions** | A second window for the players' screen: turn order, round, current turn, monsters as Healthy / Bloodied / Down (no numbers), hidden monsters left out, character HP optional. Lair actions on initiative 20, losing ties. |
| 2.1.0 | **Party treasury** | Shared purse and loot on the Party tab: deposit, withdraw, split coins (by value or coin by coin, half shares), give items to characters and take them back, unidentified magic items (generic name for players, no attunement), and a ledger with undo. |
| 2.1.0 | **Level-up wizard** | *Level up* on the Sheet and in Play mode: class or multiclass (prerequisites checked), hit points (average or rolled), only the new level's choices, and a before/after summary. One undo step; Cancel changes nothing. |
| 2.1.0 | **Compendium filters and rules glossary** | Spells by level, school, class, ritual and concentration; magic items by rarity, category and attunement; creatures by CR. Conditions and weapon properties show their rules as tooltips in Play mode, the tracker and item details (from the loaded content, picking the version for the character's rules). |
| 2.5.0 | **Android tablet app** | The same app on Android tablets: touch-sized controls, tap instead of hover, numeric keypads, portrait layout, the player screen, a signed APK with each release. Campaign folders, the custom content folder and portable mode stay desktop-only. |

Also in the app before this backlog: the rules engine that computes every character's real numbers (AC, HP, saves,
passives, spell DCs, attacks, feature uses), creature stat blocks from loaded content, the party overview, the
encounter difficulty calculator, metric units and a dark theme.

## Campaigns and notes (GM)

- **Apply session XP and loot** to the characters (level-up prompt, items into inventories).
- A player-facing side (shared notes, player journals): out of scope for now, the campaign tools are GM-only.

## GM tools

- **Initiative tracker extras:** monster portraits as tokens (letters and initials today).
- **More generators:** treasure hoards and magic items, plot hooks, dungeon rooms; a shared library of tables between
  campaigns.

## Portraits

- **Tokens for monsters** in the initiative tracker (characters already show theirs).
- **NPC and monster portraits** for notes and encounters, and a bigger built-in gallery (species, classes, monsters).

## Interface

Follow-ups from the navigation review (1.3.5):

- A campaign shows its own *Saved* label next to the character bar's; consider one save indicator.
- Check the desktop window with a screen reader (only keyboard navigation has been checked so far).

## Sharing between GM and players

- **First step (done):** export and import a campaign as a file, since the app is local-only.
- **Later:** live sync between devices, which needs a server.

## Not planned

- **Dice roller:** players roll real dice; Play mode only asks for the result.
- **Windows code signing and other Windows channels (for now):** Windows builds stay on GitHub releases, unsigned, so
  SmartScreen shows *Windows protected your PC* until users choose *More info → Run anyway*. Revisit when the project
  is better known (about 100 GitHub stars, or hundreds of Windows downloads per release). What was found (2026-12):
  * Azure Artifact Signing (from $9.99/month) only accepts individual developers in the US or Canada.
  * SignPath Foundation signs open-source projects for free, but the publisher shown is "SignPath Foundation", the
    project needs some reputation, and each release needs manual approval.
  * Certum's Open Source certificate is about €49/year in the owner's name; signing it from GitHub Actions is
    unofficial.
  * No certificate (OV or EV) removes the warning on day one: SmartScreen reputation builds over weeks and hundreds of
    installs.
  * Free channels that skip the warning: winget and Scoop (unsigned packages accepted; Scoop's official Extras
    bucket wants about 100 stars), and the Microsoft Store (free individual account; Microsoft signs MSIX packages, but
    Tauri builds only MSI/EXE).
  * If signing is added later, it plugs into `bundle.windows.signCommand` in `tauri.conf.json`; the portable exe needs
    its own signing step because Tauri restores the unsigned exe after bundling.
