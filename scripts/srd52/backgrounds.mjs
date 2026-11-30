/**
 * SRD 5.2.1 backgrounds (2024 rules), condensed. Each gives ability scores
 * (+2/+1 or +1/+1/+1 among three), an Origin feat, two skills and a tool. Ids
 * match the community 2024 content. Stage 2a: Criminal and Soldier; Acolyte
 * and Sage (Magic Initiate) follow with the spells.
 */
import { element, grant, select } from "../lib/content.mjs";
import { SOURCE } from "./common.mjs";

const background = (name, { abilities, feat, skills, tool, text }) =>
  element({
    name,
    type: "Background",
    source: SOURCE,
    id: `ID_WOTC_PHB24_BACKGROUND_${name.toUpperCase()}`,
    text,
    sheet: false,
    setters: [["short", `${abilities.join(", ")}; ${feat.name} feat; ${skills.join(" and ")} skills; ${tool.name}`]],
    rules: [
      grant({ type: "Ability Score Improvement", id: `ID_INTERNAL_ABILITY_SCORE_IMPROVEMENT_COMBINATION_${abilities.map((a) => a.slice(0, 3).toUpperCase()).join("_")}` }),
      grant({ type: "Grants", id: "ID_INTERNAL_GRANTS_BACKGROUND_ASI" }),
      grant({ type: "Feat", id: `ID_WOTC_PHB24_FEAT_${feat.key}` }),
      ...skills.map((s) => grant({ type: "Proficiency", id: `ID_PROFICIENCY_SKILL_${s.replace(/ /g, "").toUpperCase()}` })),
      tool.id ? grant({ type: "Proficiency", id: tool.id }) : select({ type: "Proficiency", name: `${tool.name} (${name})`, supports: tool.name }),
    ],
  });

export function backgrounds2a() {
  return [
    background("Criminal", {
      abilities: ["Dexterity", "Constitution", "Intelligence"],
      feat: { name: "Alert", key: "ALERT" },
      skills: ["Sleight of Hand", "Stealth"],
      tool: { name: "Thieves' Tools", id: "ID_PROFICIENCY_TOOL_PROFICIENCY_THIEVES_TOOLS" },
      text: "You made a living in back alleys, picking pockets and breaking into places you weren't welcome.",
    }),
    background("Soldier", {
      abilities: ["Strength", "Dexterity", "Constitution"],
      feat: { name: "Savage Attacker", key: "SAVAGE_ATTACKER" },
      skills: ["Athletics", "Intimidation"],
      tool: { name: "Gaming Set" },
      text: "You trained for war from a young age and know the discipline of the march and the shock of battle.",
    }),
  ];
}
