/**
 * SRD 5.2.1 species (2024 rules), condensed. Ids match the community 2024
 * content (players-handbook-2024/races in SpikeTheDragon40k/elements). Species
 * give no ability score increases under the 2024 rules: backgrounds do.
 *
 * Stage 2a: the species that grant no spells. Dragonborn, Elf, Gnome and
 * Tiefling follow once the spells exist.
 */
import { element, grant, select, stat } from "../lib/content.mjs";
import { SOURCE } from "./common.mjs";

const race = (key) => `ID_WOTC_PHB24_RACE_${key}`;
const trait = (key) => `ID_WOTC_PHB24_RACIAL_TRAIT_${key}`;

/** Common plus two standard languages, as every 2024 species has. */
const languages = (name) => [grant({ type: "Language", id: "ID_LANGUAGE_COMMON" }), select({ type: "Language", name: `Language (${name})`, supports: "Standard", number: 2 })];
const base = (name, size, speed) => [grant({ type: "Size", id: `ID_SIZE_${size}` }), stat({ name: "innate speed", value: speed, bonus: "base" }), ...languages(name)];
const darkvision = (range) => [grant({ type: "Vision", id: "ID_VISION_DARKVISION" }), stat({ name: "darkvision:range", value: range, bonus: "base" })];
const species = (name, key, text, rules) => element({ name, type: "Race", source: SOURCE, id: race(key), text, sheet: false, rules });
const feature = (name, key, text, extra = {}) => element({ name, type: "Racial Trait", source: SOURCE, id: trait(key), text, sheet: extra.sheet ?? text, sheetAlt: extra.alt, rules: extra.rules, supports: extra.supports, ...(extra.sheetAttrs ? { sheet: [{ text: extra.sheet ?? text, ...extra.sheetAttrs }] } : {}) });

function dwarf() {
  return [
    species("Dwarf", "DWARF", "Dwarves are sturdy folk who carved their cities into mountains and under the earth.", [
      ...base("Dwarf", "MEDIUM", 30),
      ...darkvision(120),
      grant({ type: "Racial Trait", id: trait("DWARF_DWARVEN_RESILIENCE") }),
      grant({ type: "Racial Trait", id: trait("DWARF_DWARVEN_TOUGHNESS") }),
      grant({ type: "Racial Trait", id: trait("DWARF_STONECUNNING") }),
    ]),
    feature("Dwarven Resilience", "DWARF_DWARVEN_RESILIENCE", "Resistance to Poison damage, and advantage on saves to avoid or end the Poisoned condition.", {
      rules: [grant({ type: "Condition", id: "ID_INTERNAL_CONDITION_DAMAGE_RESISTANCE_POISON" })],
    }),
    feature("Dwarven Toughness", "DWARF_DWARVEN_TOUGHNESS", "Your hit point maximum increases by 1 per level.", { sheet: false, rules: [stat({ name: "hp", value: "level" })] }),
    feature("Stonecunning", "DWARF_STONECUNNING", "Bonus action: Tremorsense 60 feet for 10 minutes while on or touching stone.", {
      sheetAttrs: { action: "Bonus Action", usage: "{{proficiency}}/Long Rest" },
    }),
  ];
}

const ANCESTRIES = [
  ["CLOUDS_JAUNT", "Cloud’s Jaunt (Cloud Giant)", "Cloud’s Jaunt", "Bonus action: teleport up to 30 feet to a space you can see.", "Bonus Action"],
  ["FIRES_BURN", "Fire’s Burn (Fire Giant)", "Fire’s Burn", "When you hit with an attack roll, deal an extra 1d10 Fire damage.", undefined],
  ["FROSTS_CHILL", "Frost’s Chill (Frost Giant)", "Frost’s Chill", "When you hit with an attack roll, deal an extra 1d6 Cold damage and reduce the target's speed by 10 feet until your next turn.", undefined],
  ["HILLS_TUMBLE", "Hill’s Tumble (Hill Giant)", "Hill’s Tumble", "When you hit a Large or smaller creature with an attack roll, knock it prone.", undefined],
  ["STONES_ENDURANCE", "Stone’s Endurance (Stone Giant)", "Stone’s Endurance", "Reaction when you take damage: roll 1d12, add your Constitution modifier, and reduce the damage by that much.", "Reaction"],
  ["STORMS_THUNDER", "Storm’s Thunder (Storm Giant)", "Storm’s Thunder", "Reaction when a creature within 60 feet damages you: it takes 1d8 Thunder damage.", "Reaction"],
];

function goliath() {
  return [
    species("Goliath", "GOLIATH", "Towering and strong, goliaths carry a spark of their giant ancestors.", [
      ...base("Goliath", "MEDIUM", 35),
      grant({ type: "Racial Trait", id: trait("GOLIATH_GIANT_ANCESTRY") }),
      grant({ type: "Racial Trait", id: trait("GOLIATH_LARGE_FORM"), level: 5 }),
      grant({ type: "Racial Trait", id: trait("GOLIATH_POWERFUL_BUILD") }),
    ]),
    feature("Giant Ancestry", "GOLIATH_GIANT_ANCESTRY", "Choose a supernatural boon from your giant ancestry; you can use it a number of times equal to your proficiency bonus per long rest.", {
      sheet: false,
      rules: [select({ type: "Racial Trait", name: "Ancestral Boon (Giant Ancestry)", supports: "Giant Ancestry 2024" })],
    }),
    ...ANCESTRIES.map(([key, name, alt, text, action]) =>
      feature(name, `GOLIATH_GIANT_ANCESTRY_${key}`, text, { alt, supports: ["Giant Ancestry 2024"], sheetAttrs: { action, usage: "{{proficiency}}/Long Rest" } }),
    ),
    feature("Large Form", "GOLIATH_LARGE_FORM", "Bonus action: become Large for 10 minutes, with advantage on Strength checks and +10 feet of speed.", {
      sheetAttrs: { action: "Bonus Action", usage: "1/Long Rest" },
    }),
    feature("Powerful Build", "GOLIATH_POWERFUL_BUILD", "Advantage on checks to end the Grappled condition; you count as one size larger for carrying capacity.", {
      rules: [grant({ type: "Grants", id: "ID_INTERNAL_GRANTS_WEIGHT_CAPACITY_COUNTS_AS_LARGER" })],
    }),
  ];
}

function halfling() {
  return [
    species("Halfling", "HALFLING", "Small, cheerful and lucky, halflings are at home in villages and on the road alike.", [
      ...base("Halfling", "SMALL", 30),
      ...["BRAVE", "HALFLING_NIMBLENESS", "LUCK", "NATURALLY_STEALTHY"].map((k) => grant({ type: "Racial Trait", id: trait(`HALFLING_${k}`) })),
    ]),
    feature("Brave", "HALFLING_BRAVE", "Advantage on saves to avoid or end the Frightened condition."),
    feature("Halfling Nimbleness", "HALFLING_HALFLING_NIMBLENESS", "You can move through the space of a creature larger than you, but can't stop there."),
    feature("Luck", "HALFLING_LUCK", "When you roll a 1 on a d20 test, you can reroll it and must use the new roll."),
    feature("Naturally Stealthy", "HALFLING_NATURALLY_STEALTHY", "You can take the Hide action when only a creature at least one size larger than you obscures you."),
  ];
}

function human() {
  return [
    species("Human", "HUMAN", "Humans are the most widespread and varied of the peoples, ambitious and adaptable.", [
      select({ type: "Racial Trait", name: "Size (Human)", supports: "ID_INTERNAL_RACIAL_TRAIT_SMALL|ID_INTERNAL_RACIAL_TRAIT_MEDIUM" }),
      stat({ name: "innate speed", value: 30, bonus: "base" }),
      ...languages("Human"),
      ...["RESOURCEFUL", "SKILLFUL", "VERSATILE"].map((k) => grant({ type: "Racial Trait", id: trait(`HUMAN_${k}`) })),
    ]),
    element({ name: "Small", type: "Racial Trait", source: "Internal", id: "ID_INTERNAL_RACIAL_TRAIT_SMALL", text: "Your size is Small.", sheet: false, rules: [grant({ type: "Size", id: "ID_SIZE_SMALL" })] }),
    element({ name: "Medium", type: "Racial Trait", source: "Internal", id: "ID_INTERNAL_RACIAL_TRAIT_MEDIUM", text: "Your size is Medium.", sheet: false, rules: [grant({ type: "Size", id: "ID_SIZE_MEDIUM" })] }),
    feature("Resourceful", "HUMAN_RESOURCEFUL", "You gain Heroic Inspiration whenever you finish a long rest."),
    feature("Skillful", "HUMAN_SKILLFUL", "You gain proficiency in one skill of your choice.", { sheet: false, rules: [select({ type: "Proficiency", name: "Skill Proficiency (Skillful)", supports: "Skill" })] }),
    feature("Versatile", "HUMAN_VERSATILE", "You gain an Origin feat of your choice.", { sheet: false, rules: [select({ type: "Feat", name: "Feat (Versatile)", supports: "Origin" })] }),
  ];
}

function orc() {
  return [
    species("Orc", "ORC", "Orcs are tireless travellers, made to endure the wide places of the world.", [
      ...base("Orc", "MEDIUM", 30),
      ...darkvision(120),
      grant({ type: "Racial Trait", id: trait("ORC_ADRENALINE_RUSH") }),
      grant({ type: "Racial Trait", id: trait("ORC_RELENTLESS_ENDURANCE") }),
    ]),
    feature("Adrenaline Rush", "ORC_ADRENALINE_RUSH", "Bonus action: take the Dash action and gain temporary hit points equal to your proficiency bonus.", {
      sheetAttrs: { action: "Bonus Action", usage: "{{proficiency}}/Short Rest" },
    }),
    feature("Relentless Endurance", "ORC_RELENTLESS_ENDURANCE", "When you drop to 0 hit points but aren't killed outright, drop to 1 instead.", { sheetAttrs: { usage: "1/Long Rest" } }),
  ];
}

export function species2a() {
  return [...dwarf(), ...goliath(), ...halfling(), ...human(), ...orc()];
}

// ---------------------------------------------------------------------------
// Stage 2b: species that grant spells.

const spell = (key) => `ID_WOTC_PHB24_SPELL_${key}`;
const ABILITIES = ["INTELLIGENCE", "WISDOM", "CHARISMA"];
const cap = (s) => s.charAt(0) + s.slice(1).toLowerCase();

/**
 * A lineage or legacy: choose Intelligence, Wisdom or Charisma for its spells,
 * then gain a cantrip and spells at levels 3 and 5 (as the community content
 * models it: one option element per ability, granting the same spells).
 */
function spellLineage({ name, key, group, alt, text, rules = [], spells: [cantrip, at3, at5], marker }) {
  const options = ABILITIES.map((a) =>
    element({
      name: cap(a),
      type: "Racial Trait",
      source: SOURCE,
      id: trait(`${key}_${a}`),
      compendium: false,
      sheet: `You cast these spells with ${cap(a)}.`,
      sheetAlt: alt,
      rules: [
        marker && grant({ type: "Grants", id: `${marker}_${a}` }),
        cantrip.startsWith("<") ? cantrip : grant({ type: "Spell", id: spell(cantrip) }),
        at3 && grant({ type: "Spell", id: spell(at3), level: 3 }),
        at5 && grant({ type: "Spell", id: spell(at5), level: 5 }),
      ],
    }),
  );
  return [
    element({
      name,
      type: "Racial Trait",
      source: SOURCE,
      id: trait(key),
      supports: [group],
      text,
      sheet: false,
      rules: [...rules, select({ type: "Racial Trait", name: `Spellcasting Ability (${group.replace(/ 2024$/, "")})`, supports: options.map((_, i) => trait(`${key}_${ABILITIES[i]}`)).join("|") })],
    }),
    ...options,
  ];
}

const DRAGONS = [
  ["BLACK", "Acid"],
  ["BLUE", "Lightning"],
  ["BRASS", "Fire"],
  ["BRONZE", "Lightning"],
  ["COPPER", "Acid"],
  ["GOLD", "Fire"],
  ["GREEN", "Poison"],
  ["RED", "Fire"],
  ["SILVER", "Cold"],
  ["WHITE", "Cold"],
];

function dragonborn() {
  const anc = (c) => trait(`DRAGONBORN_DRACONIC_ANCESTRY_${c}`);
  return [
    species("Dragonborn", "DRAGONBORN", "Dragonborn carry the blood of dragons and can exhale their ancestors' breath.", [
      ...base("Dragonborn", "MEDIUM", 30),
      ...darkvision(60),
      grant({ type: "Racial Trait", id: trait("DRAGONBORN_DRACONIC_ANCESTRY") }),
      grant({ type: "Racial Trait", id: trait("DRAGONBORN_BREATH_WEAPON") }),
      grant({ type: "Racial Trait", id: trait("DRAGONBORN_DAMAGE_RESISTANCE") }),
      grant({ type: "Racial Trait", id: trait("DRAGONBORN_DRACONIC_FLIGHT"), level: 5 }),
    ]),
    feature("Draconic Ancestry", "DRAGONBORN_DRACONIC_ANCESTRY", "Choose the kind of dragon in your ancestry; it sets your breath weapon's damage and your resistance.", {
      sheet: false,
      rules: [select({ type: "Racial Trait", name: "Draconic Ancestry", supports: "Draconic Ancestry 2024" })],
    }),
    ...DRAGONS.map(([c, dmg]) =>
      element({ name: cap(c), type: "Racial Trait", source: SOURCE, id: anc(c), supports: ["Draconic Ancestry 2024"], text: `${dmg} damage.`, sheet: false }),
    ),
    feature(
      "Breath Weapon",
      "DRAGONBORN_BREATH_WEAPON",
      "In place of an attack, exhale in a 15-foot cone or a 30-foot line. Each creature there makes a Dexterity save (DC 8 + Constitution modifier + proficiency bonus): 1d10 damage of your ancestry's type on a failure, half on a success. The damage grows to 2d10 at level 5, 3d10 at 11 and 4d10 at 17.",
      {
        sheetAttrs: { usage: "{{proficiency}}/Long Rest" },
        rules: [
          stat({ name: "breath weapon:dc", value: 8, bonus: "base" }),
          stat({ name: "breath weapon:dc", value: "constitution:modifier", bonus: "ability" }),
          stat({ name: "breath weapon:dc", value: "proficiency", bonus: "proficiency" }),
        ],
      },
    ),
    feature("Draconic Resistance", "DRAGONBORN_DAMAGE_RESISTANCE", "Resistance to the damage type of your draconic ancestry.", {
      rules: DRAGONS.map(([c, dmg]) => grant({ type: "Condition", id: `ID_INTERNAL_CONDITION_DAMAGE_RESISTANCE_${dmg.toUpperCase()}`, requirements: anc(c) })),
    }),
    feature("Draconic Flight", "DRAGONBORN_DRACONIC_FLIGHT", "Bonus action: sprout spectral wings for 10 minutes, gaining a fly speed equal to your speed.", {
      sheetAttrs: { action: "Bonus Action", usage: "1/Long Rest" },
    }),
  ];
}

function elf() {
  return [
    species("Elf", "ELF", "Elves are a magical people of otherworldly grace, long-lived and close to the Feywild.", [
      ...base("Elf", "MEDIUM", 30),
      ...darkvision(60),
      ...["ELVEN_LINEAGE", "FEY_ANCESTRY", "KEEN_SENSES", "TRANCE"].map((k) => grant({ type: "Racial Trait", id: trait(`ELF_${k}`) })),
    ]),
    feature("Elven Lineage", "ELF_ELVEN_LINEAGE", "Choose a lineage: drow, high elf or wood elf.", {
      sheet: false,
      rules: [select({ type: "Racial Trait", name: "Elven Lineage", supports: "Elven Lineage 2024" })],
    }),
    ...spellLineage({
      name: "Drow",
      key: "ELF_ELVEN_LINEAGE_DROW",
      group: "Elven Lineage 2024",
      alt: "Elven Lineage (Drow)",
      text: "Darkvision 120 feet. You know Dancing Lights, and gain Faerie Fire at level 3 and Darkness at level 5, each castable once per long rest without a slot.",
      rules: [stat({ name: "darkvision:range", value: 120, bonus: "base" })],
      spells: ["DANCING_LIGHTS", "FAERIE_FIRE", "DARKNESS"],
    }),
    ...spellLineage({
      name: "High Elf",
      key: "ELF_ELVEN_LINEAGE_HIGH_ELF",
      group: "Elven Lineage 2024",
      alt: "Elven Lineage (High Elf)",
      text: "You know a wizard cantrip (Prestidigitation by default; swap it after a long rest), and gain Detect Magic at level 3 and Misty Step at level 5, each once per long rest without a slot.",
      spells: [select({ type: "Spell", name: "Wizard Cantrip (High Elf)", supports: "Wizard,0", default: spell("PRESTIDIGITATION") }), "DETECT_MAGIC", "MISTY_STEP"],
    }),
    ...spellLineage({
      name: "Wood Elf",
      key: "ELF_ELVEN_LINEAGE_WOOD_ELF",
      group: "Elven Lineage 2024",
      alt: "Elven Lineage (Wood Elf)",
      text: "Your speed is 35 feet. You know Druidcraft, and gain Longstrider at level 3 and Pass without Trace at level 5, each once per long rest without a slot.",
      rules: [stat({ name: "innate speed", value: 35, bonus: "base" })],
      spells: ["DRUIDCRAFT", "LONGSTRIDER", "PASS_WITHOUT_TRACE"],
    }),
    feature("Fey Ancestry", "ELF_FEY_ANCESTRY", "Advantage on saves to avoid or end the Charmed condition."),
    feature("Keen Senses", "ELF_KEEN_SENSES", "Proficiency in Insight, Perception or Survival.", {
      sheet: false,
      rules: [select({ type: "Proficiency", name: "Skill Proficiency (Keen Senses)", supports: "ID_PROFICIENCY_SKILL_INSIGHT|ID_PROFICIENCY_SKILL_PERCEPTION|ID_PROFICIENCY_SKILL_SURVIVAL" })],
    }),
    feature("Trance", "ELF_TRANCE", "You don't need sleep; a long rest takes 4 hours of meditation, and magic can't put you to sleep."),
  ];
}

function gnome() {
  return [
    species("Gnome", "GNOME", "Gnomes are small, curious folk with a knack for invention and illusion.", [
      ...base("Gnome", "SMALL", 30),
      ...darkvision(60),
      grant({ type: "Racial Trait", id: trait("GNOME_GNOMISH_CUNNING") }),
      grant({ type: "Racial Trait", id: trait("GNOME_GNOMISH_LINEAGE") }),
    ]),
    feature("Gnomish Cunning", "GNOME_GNOMISH_CUNNING", "Advantage on Intelligence, Wisdom and Charisma saving throws."),
    feature("Gnomish Lineage", "GNOME_GNOMISH_LINEAGE", "Choose a lineage: forest gnome or rock gnome.", {
      sheet: false,
      rules: [select({ type: "Racial Trait", name: "Gnomish Lineage", supports: "Gnomish Lineage 2024" })],
    }),
    ...spellLineage({
      name: "Forest Gnome",
      key: "GNOME_GNOMISH_LINEAGE_FOREST_GNOME",
      group: "Gnomish Lineage 2024",
      alt: "Gnomish Lineage (Forest Gnome)",
      text: "You know Minor Illusion, and always have Speak with Animals prepared; cast it without a slot a number of times equal to your proficiency bonus per long rest.",
      spells: ["MINOR_ILLUSION", "SPEAK_WITH_ANIMALS"],
    }),
    ...spellLineage({
      name: "Rock Gnome",
      key: "GNOME_GNOMISH_LINEAGE_ROCK_GNOME",
      group: "Gnomish Lineage 2024",
      alt: "Gnomish Lineage (Rock Gnome)",
      text: "You know Mending and Prestidigitation, and can spend 10 minutes casting Prestidigitation to make a tiny clockwork device.",
      spells: ["MENDING", "PRESTIDIGITATION"],
    }),
  ];
}

const LEGACY_MARKER = "ID_WOTC_PHB24_GRANTS_TIEFLING_FIENDISH_LEGACY_SPELLCASTING_ABILITY";

function tiefling() {
  return [
    species("Tiefling", "TIEFLING", "Tieflings carry the mark of the Lower Planes in their blood.", [
      select({ type: "Racial Trait", name: "Size (Tiefling)", supports: "ID_INTERNAL_RACIAL_TRAIT_SMALL|ID_INTERNAL_RACIAL_TRAIT_MEDIUM" }),
      stat({ name: "innate speed", value: 30, bonus: "base" }),
      ...languages("Tiefling"),
      ...darkvision(60),
      grant({ type: "Racial Trait", id: trait("TIEFLING_FIENDISH_LEGACY") }),
      ...ABILITIES.map((a) => grant({ type: "Racial Trait", id: trait(`TIEFLING_OTHERWORLDLY_PRESENCE_${a}`), requirements: `${LEGACY_MARKER}_${a}` })),
    ]),
    feature("Fiendish Legacy", "TIEFLING_FIENDISH_LEGACY", "Choose an abyssal, chthonic or infernal legacy.", {
      sheet: false,
      rules: [select({ type: "Racial Trait", name: "Fiendish Legacy", supports: "Fiendish Legacy 2024" })],
    }),
    ...[
      ["Abyssal Legacy", "ABYSSAL", "Poison", ["POISON_SPRAY", "RAY_OF_SICKNESS", "HOLD_PERSON"], "Poison Spray; Ray of Sickness at level 3; Hold Person at level 5"],
      ["Chthonic Legacy", "CHTHONIC", "Necrotic", ["CHILL_TOUCH", "FALSE_LIFE", "RAY_OF_ENFEEBLEMENT"], "Chill Touch; False Life at level 3; Ray of Enfeeblement at level 5"],
      ["Infernal Legacy", "INFERNAL", "Fire", ["FIRE_BOLT", "HELLISH_REBUKE", "DARKNESS"], "Fire Bolt; Hellish Rebuke at level 3; Darkness at level 5"],
    ].flatMap(([name, key, dmg, list, desc]) =>
      spellLineage({
        name,
        key: `TIEFLING_FIENDISH_LEGACY_${key}`,
        group: "Fiendish Legacy 2024",
        alt: `Fiendish Legacy (${name.replace(" Legacy", "")})`,
        text: `Resistance to ${dmg} damage. Spells: ${desc}, the leveled ones once per long rest without a slot.`,
        rules: [grant({ type: "Condition", id: `ID_INTERNAL_CONDITION_DAMAGE_RESISTANCE_${dmg.toUpperCase()}` })],
        spells: list,
        marker: LEGACY_MARKER,
      }),
    ),
    ...ABILITIES.map((a) => element({ name: `Fiendish Legacy Spellcasting Ability (${cap(a)})`, type: "Grants", source: "Internal", id: `${LEGACY_MARKER}_${a}` })),
    ...ABILITIES.map((a) =>
      element({
        name: "Otherworldly Presence",
        type: "Racial Trait",
        source: SOURCE,
        id: trait(`TIEFLING_OTHERWORLDLY_PRESENCE_${a}`),
        text: `You know Thaumaturgy, cast with ${cap(a)}.`,
        rules: [grant({ type: "Spell", id: spell("THAUMATURGY") })],
      }),
    ),
  ];
}

export function species2b() {
  return [...dragonborn(), ...elf(), ...gnome(), ...tiefling()];
}
