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
