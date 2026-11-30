/**
 * SRD 5.2.1 feats (2024 rules), condensed. Ids match the community 2024
 * content (players-handbook-2024/feats). Stage 2a: the Origin feats that need
 * no spells; Magic Initiate follows with the spells.
 */
import { element, grant, select, stat } from "../lib/content.mjs";
import { SOURCE } from "./common.mjs";

const feat = (name, key, category, text, extra = {}) =>
  element({ name, type: "Feat", source: SOURCE, id: `ID_WOTC_PHB24_FEAT_${key}`, supports: [category], text, sheet: extra.sheet ?? text, rules: extra.rules });

export function originFeats() {
  return [
    feat("Alert", "ALERT", "Origin", "Add your proficiency bonus to initiative. After rolling initiative, you can swap yours with a willing ally's.", {
      rules: [stat({ name: "initiative", value: "proficiency", bonus: "proficiency" })],
    }),
    feat("Savage Attacker", "SAVAGE_ATTACKER", "Origin", "Once per turn when you hit with a weapon, roll its damage dice twice and use either roll.", {
      sheet: [{ text: "Once per turn when you hit with a weapon, roll its damage dice twice and use either roll.", usage: "1/Turn" }],
    }),
    feat("Skilled", "SKILLED", "Origin", "Gain proficiency in any combination of three skills or tools.", {
      sheet: false,
      rules: [select({ type: "Proficiency", name: "Skill or Tool Proficiency (Skilled)", supports: "Skill||Tool", number: 3 })],
    }),
  ];
}

// ---------------------------------------------------------------------------
// Magic Initiate: choose a spell list (Cleric, Druid or Wizard) and a casting
// ability, then two cantrips and one level 1 spell from that list. Backgrounds
// grant a list's element directly (Acolyte: Cleric, Sage: Wizard).

const MI = "ID_WOTC_PHB24_FEAT_MAGIC_INITIATE";
const MI_LISTS = ["CLERIC", "DRUID", "WIZARD"];
const MI_ABILITIES = ["INTELLIGENCE", "WISDOM", "CHARISMA"];
const cap = (s) => s.charAt(0) + s.slice(1).toLowerCase();

export function magicInitiate() {
  return [
    feat(
      "Magic Initiate",
      "MAGIC_INITIATE",
      "Origin",
      "Choose the Cleric, Druid or Wizard list: learn two of its cantrips and one level 1 spell, which you always have prepared and can cast once per long rest without a slot. Intelligence, Wisdom or Charisma is your spellcasting ability for them.",
      { sheet: false, rules: [select({ type: "Feat Feature", name: "Spell List (Magic Initiate)", supports: MI_LISTS.map((l) => `${MI}_${l}`).join("|") })] },
    ),
    ...MI_LISTS.flatMap((list) => [
      element({
        name: cap(list),
        type: "Feat Feature",
        source: SOURCE,
        id: `${MI}_${list}`,
        compendium: false,
        text: `Magic Initiate with the ${cap(list)} spell list.`,
        sheet: false,
        rules: [
          select({ type: "Feat Feature", name: "Spellcasting Ability (Magic Initiate)", supports: MI_ABILITIES.map((a) => `ID_WOTC_PHB24_FEAT_FEATURE_MAGIC_INITIATE_${list}_${a}`).join("|") }),
          select({ type: "Spell", name: "Cantrip (Magic Initiate)", supports: `0,${cap(list)}`, number: 2 }),
          select({ type: "Spell", name: "Level 1 Spell (Magic Initiate)", supports: `1,${cap(list)}` }),
        ],
      }),
      ...MI_ABILITIES.map((a) =>
        element({
          name: cap(a),
          type: "Feat Feature",
          source: SOURCE,
          id: `ID_WOTC_PHB24_FEAT_FEATURE_MAGIC_INITIATE_${list}_${a}`,
          compendium: false,
          text: `You cast your Magic Initiate spells with ${cap(a)}.`,
          sheet: `Magic Initiate (${cap(list)}): cast these spells with ${cap(a)}; the level 1 spell once per long rest without a slot.`,
          sheetAlt: "Magic Initiate",
        }),
      ),
    ]),
  ];
}
