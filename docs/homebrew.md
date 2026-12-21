# Adding your own content (homebrew)

DaybreakBuilder reads the same XML format as Aurora Builder, so homebrew made for Aurora works here too. This guide
writes a small content file from scratch (a feat, a magic item and a spell), loads it and checks it.

The finished file is [`examples/my-homebrew.xml`](examples/my-homebrew.xml). Copy it and change it to your own content.

## 1. Load a file

* **Desktop (Windows, Linux):** put `.xml` files in the `custom` folder, then press *Rescan* on the **Content** page:
  * installed app: `Documents/DaybreakBuilder/custom`;
  * portable exe: the `custom` folder next to it.

  Subfolders are fine.
* **Android and the browser:** **Content** → *Import XML files…*, and pick the files.

After loading, the Content page lists your file. If something in it is wrong, a *Content warnings* box says which
element and why.

## 2. The shape of a content file

```xml
<?xml version="1.0" encoding="utf-8"?>
<elements>
	<info>
		<name>My Homebrew</name>
		<description>A feat, a magic item and a spell for my table.</description>
		<author>Your Name</author>
	</info>

	<element name="…" type="…" source="My Homebrew" id="ID_MYHB_…">
		…
	</element>
</elements>
```

Every `<element>` needs four things:

| Attribute | What it is |
|---|---|
| `name` | The name shown in the app. |
| `type` | What it is: `Feat`, `Magic Item`, `Spell`, `Background`, `Race`, `Sub Race`, `Class`, `Archetype` (subclass), `Weapon`, `Armor`, `Item`… Capitals and spaces matter. |
| `source` | Your book or project name. The app's source filters use it. |
| `id` | A unique id, in capitals, with no spaces. Start every id with your own prefix (`ID_MYHB_` here), so it never clashes with another pack. Loading an element with an existing id **replaces** that element. |

Inside an element:

* `<description>` is the text shown in the app, written as simple HTML: `<p>`, `<b>`, `<i>`, `<ul>`/`<li>`, `<table>`.
* `<sheet><description>` is an optional short version for the character sheet and the PDF.
* `<setters>` holds facts about the element: a spell's level, an item's cost, rarity and so on.
* `<rules>` holds what the element does to a character: bonuses (`<stat>`), things it gives (`<grant>`) and choices
  it asks for (`<select>`).

## 3. A feat

```xml
<element name="Watchful Sentry" type="Feat" source="My Homebrew" id="ID_MYHB_FEAT_WATCHFUL_SENTRY">
	<prerequisite>Wisdom 13 or higher</prerequisite>
	<requirements>[wis:13]</requirements>
	<description>
		<p>Long nights on watch have sharpened your senses.</p>
		<ul>
			<li>Increase your Wisdom score by 1, to a maximum of 20.</li>
			<li>You gain a +5 bonus to your passive Wisdom (Perception) score.</li>
		</ul>
	</description>
	<sheet>
		<description>+5 to passive Perception.</description>
	</sheet>
	<rules>
		<stat name="wisdom" value="1" />
		<stat name="perception:passive" value="5" />
	</rules>
</element>
```

* `<prerequisite>` is only the text shown to the player. `<requirements>` is what the app checks: `[wis:13]` means
  Wisdom 13 or higher. Other examples: `[level:4]` for level 4 or higher, or an id such as
  `ID_WOTC_PHB_CLASS_FIGHTER` for "has this element".
* `<stat name="wisdom" value="1"/>` adds 1 to Wisdom. The maximum of 20 is applied for you.
* Some useful stat names:
  * `ac:misc`: Armor Class;
  * `initiative`;
  * `speed:misc`: walking speed;
  * `hp`: hit points;
  * `<skill>:misc` (e.g. `stealth:misc`): a skill bonus;
  * `<skill>:passive`: a passive score;
  * `<ability>:save:misc` (e.g. `dexterity:save:misc`): a saving throw.

  The full list is in [aurora-format.md](aurora-format.md).
* This feat can be picked wherever a class offers a feat (the *Ability Score Improvement* choices). To also offer it
  as a 2024 **Origin feat**, from a background, add `<supports>Origin</supports>`.

## 4. A magic item

```xml
<element name="Cloak of First Light" type="Magic Item" source="My Homebrew" id="ID_MYHB_MAGIC_ITEM_CLOAK_OF_FIRST_LIGHT">
	<description>
		<p>This pale gold cloak glows faintly at dawn. While wearing it, you gain a +1 bonus to Armor Class and to Dexterity saving throws.</p>
	</description>
	<setters>
		<set name="category">Wondrous Items</set>
		<set name="type">Wondrous item</set>
		<set name="rarity">Uncommon</set>
		<set name="attunement">true</set>
		<set name="cost" currency="gp">500</set>
		<set name="slot">shoulders</set>
	</setters>
	<rules>
		<stat name="ac:misc" value="1" />
		<stat name="dexterity:save:misc" value="1" />
	</rules>
</element>
```

* An item's rules only count while the item is **equipped**. With `attunement` set to `true`, it must also be
  **attuned**; the Equipment page has both switches.
* `slot` says where the item is worn (`head`, `neck`, `shoulders`, `body`, `waist`, `feet`, `misc`, `onehand`,
  `twohand`). DaybreakBuilder keeps it for Aurora but only reads `twohand`. It picks the slot itself from the
  element's type: armor, a hand, or worn.
* `rarity` and `category` drive the Compendium filters.

## 5. A spell

```xml
<element name="Sunrise Spark" type="Spell" source="My Homebrew" id="ID_MYHB_SPELL_SUNRISE_SPARK">
	<supports>Cleric, Sorcerer, Wizard</supports>
	<description>
		<p>A mote of dawn light streaks toward a creature you can see within range. Make a ranged spell attack. On a hit, the target takes 1d10 radiant damage and sheds dim light in a 5-foot radius until the start of your next turn.</p>
		<p><b><i>Cantrip Upgrade.</i></b> The damage increases by 1d10 when you reach levels 5 (2d10), 11 (3d10) and 17 (4d10).</p>
	</description>
	<setters>
		<set name="level">0</set>
		<set name="school">Evocation</set>
		<set name="time">1 action</set>
		<set name="range">60 feet</set>
		<set name="duration">Instantaneous</set>
		<set name="hasVerbalComponent">true</set>
		<set name="hasSomaticComponent">true</set>
		<set name="hasMaterialComponent">false</set>
		<set name="isConcentration">false</set>
		<set name="isRitual">false</set>
	</setters>
</element>
```

* `<supports>` puts the spell on those classes' spell lists. Here it's a cantrip (`level` 0) for clerics, sorcerers
  and wizards.
* Write distances in feet. The app converts them when metric units are on.

## 6. Change existing content without copying it

To add to an element defined in another file, use `<append>` with that element's id instead of copying it. This adds
the homebrew spell to the Druid spell list too:

```xml
<append id="ID_MYHB_SPELL_SUNRISE_SPARK">
	<supports>Druid</supports>
</append>
```

## 7. 2014 or 2024 rules

Homebrew shows up under both rule sets, with one exception. Under the 2024 rules, an element with the **same type and
name** as one in a loaded 2024 book is hidden, because it counts as the old version. Give your homebrew its own name.
To mark a source as 2024 content, end its name with the year, for example `source="My Homebrew (2025)"`.

## 8. Check your file

* **In the app:** look for *Content warnings* on the Content page, then make a test character that uses your content.
* **With the validator** (needs Node.js and a copy of this repository):

  ```sh
  npm run validate-content -- path/to/my-homebrew
  ```

  It reports broken XML, ids that point at nothing, and malformed requirements. It also builds a test character with
  every class, race and background it finds. See *Writing and converting content* in the [README](../README.md).

## 9. Share it

Send the `.xml` file to your players. To share a whole pack that updates itself, put the files online (a GitHub
repository works) together with an **index file** that lists them:

```xml
<index>
	<info>
		<name>My Homebrew</name>
		<update version="1.0.0"><file name="my-homebrew.index" url="https://example.com/my-homebrew.index" /></update>
	</info>
	<files>
		<file name="my-homebrew.xml" url="https://example.com/my-homebrew.xml" />
	</files>
</index>
```

Others paste the index URL on the Content page and press *Download*.

Only share content you wrote yourself or that is openly licensed. Books you own and converted are for your own use.

## Learn more

* [aurora-format.md](aurora-format.md): everything the app understands (grants, choices, stats, expressions, levels).
* The community content repository, [AuroraLegacy/elements](https://github.com/AuroraLegacy/elements): thousands of
  real examples to copy patterns from.
