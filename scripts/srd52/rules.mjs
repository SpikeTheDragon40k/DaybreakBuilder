/**
 * The 2024 rules glossary: conditions and weapon masteries, condensed.
 * Conditions are `Rule` elements (Aurora's `Condition` type means damage
 * resistances). Mastery ids match the community 2024 content.
 */
import { element } from "../lib/content.mjs";
import { SOURCE, SOURCE_ID } from "./common.mjs";

const CONDITIONS = {
  Blinded: "Can't see; fails checks that need sight. Attack rolls against it have advantage; its attack rolls have disadvantage.",
  Charmed: "Can't attack the charmer or target it with damaging abilities or magic. The charmer has advantage on checks to interact socially with it.",
  Deafened: "Can't hear; fails checks that need hearing.",
  Exhaustion: "Levels 1 to 6, cumulative. Each level gives -2 to every d20 test and -5 feet of speed. Level 6 is death. A long rest removes one level.",
  Frightened: "Disadvantage on ability checks and attack rolls while the source of fear is in sight; can't willingly move closer to it.",
  Grappled: "Speed 0. Disadvantage on attacks against anyone other than the grappler. The grappler can drag or carry it (extra movement cost). Escape with an action.",
  Incapacitated: "No actions, bonus actions or reactions; concentration breaks; can't speak. Disadvantage on initiative if incapacitated when it is rolled.",
  Invisible: "Can't be seen; advantage on initiative. Attacks against it have disadvantage and its attacks have advantage, unless the other creature can see it.",
  Paralyzed: "Incapacitated, speed 0. Fails Strength and Dexterity saves. Attacks against it have advantage; hits from within 5 feet are critical hits.",
  Petrified: "Turned to an inanimate substance: incapacitated, speed 0, fails Strength and Dexterity saves, attacks against it have advantage; resistance to all damage, immune to poison.",
  Poisoned: "Disadvantage on attack rolls and ability checks.",
  Prone: "Can crawl or spend half its speed to stand. Disadvantage on its attacks. Attacks against it have advantage within 5 feet, disadvantage beyond.",
  Restrained: "Speed 0. Attacks against it have advantage; its attacks have disadvantage. Disadvantage on Dexterity saves.",
  Stunned: "Incapacitated. Fails Strength and Dexterity saves. Attacks against it have advantage.",
  Unconscious: "Incapacitated and prone, drops what it holds, speed 0. Fails Strength and Dexterity saves. Attacks against it have advantage; hits within 5 feet are critical hits.",
};

const MASTERIES = {
  CLEAVE: ["Cleave", "Once per turn, after a melee hit, make one more attack against a second creature within 5 feet of the first, without your ability modifier to damage unless negative."],
  GRAZE: ["Graze", "When the attack misses, the target still takes damage equal to your attack ability modifier."],
  NICK: ["Nick", "The extra attack from the Light property becomes part of the Attack action instead of a bonus action, once per turn."],
  PUSH: ["Push", "On a hit, push a Large or smaller target up to 10 feet straight away from you."],
  SAP: ["Sap", "On a hit, the target has disadvantage on its next attack roll before your next turn."],
  SLOW: ["Slow", "On a hit that deals damage, the target's speed drops by 10 feet until your next turn (not cumulative)."],
  TOPPLE: ["Topple", "On a hit, the target makes a Constitution save (DC 8 + your attack modifier and proficiency) or falls prone."],
  VEX: ["Vex", "On a hit that deals damage, your next attack against that creature before the end of your next turn has advantage."],
};

export function sourceElement() {
  return element({
    name: SOURCE,
    type: "Source",
    source: "Core",
    id: SOURCE_ID,
    text: "The System Reference Document 5.2.1 is the openly licensed part of the 2024 rules, bundled with the app (CC-BY-4.0).",
    setters: [["abbreviation", "SRD52"], ["url", "https://www.dndbeyond.com/srd"], ["release", "20250401"]],
  });
}

export function glossary() {
  return [
    ...Object.entries(CONDITIONS).map(([name, text]) =>
      element({ name, type: "Rule", source: SOURCE, id: `ID_SRD52_RULE_CONDITION_${name.toUpperCase()}`, supports: ["Condition"], text, sheet: false }),
    ),
    ...Object.entries(MASTERIES).map(([key, [name, text]]) =>
      element({ name, type: "Weapon Property", source: SOURCE, id: `ID_WOTC_PHB24_WEAPON_PROPERTY_${key}`, supports: ["Weapon Mastery"], text, sheet: false }),
    ),
  ];
}
