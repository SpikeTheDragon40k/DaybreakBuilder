/**
 * SRD 5.2.1 feats (2024 rules), condensed. Ids match the community 2024
 * content (players-handbook-2024/feats). Stage 2a: the Origin feats that need
 * no spells; Magic Initiate follows with the spells.
 */
import { element, select, stat } from "../lib/content.mjs";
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
