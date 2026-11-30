/**
 * Glossary entries: the SRD 5.1 conditions and weapon properties, condensed.
 * Conditions are `Rule` elements supporting "Condition" (Aurora's `Condition`
 * type means damage resistances and immunities). Weapon properties use the
 * ids the SRD weapons already reference in their supports.
 */
import { element } from "../lib/content.mjs";
import { SOURCE } from "./common.mjs";

const CONDITIONS = {
  Blinded: "Can't see and automatically fails checks that need sight. Attacks against it have advantage; its attacks have disadvantage.",
  Charmed: "Can't attack the charmer or target it with harmful abilities or magic. The charmer has advantage on checks to interact socially with it.",
  Deafened: "Can't hear and automatically fails checks that need hearing.",
  Exhaustion:
    "Measured in six levels, each adding to the ones before: 1 disadvantage on ability checks; 2 speed halved; 3 disadvantage on attacks and saves; 4 hit point maximum halved; 5 speed 0; 6 death. A long rest with food and drink removes one level.",
  Frightened: "Disadvantage on ability checks and attacks while the source of its fear is in sight, and can't willingly move closer to it.",
  Grappled: "Speed becomes 0. Ends if the grappler is incapacitated or the creature is moved out of the grappler's reach.",
  Incapacitated: "Can't take actions or reactions.",
  Invisible: "Can't be seen without magic or a special sense; counts as heavily obscured for hiding. Attacks against it have disadvantage; its attacks have advantage.",
  Paralyzed: "Incapacitated, can't move or speak. Fails Strength and Dexterity saves. Attacks against it have advantage, and hits from within 5 feet are critical hits.",
  Petrified:
    "Turned to stone with its gear: incapacitated, can't move or speak, unaware of its surroundings. Attacks against it have advantage; it fails Strength and Dexterity saves, resists all damage and is immune to poison and disease.",
  Poisoned: "Disadvantage on attack rolls and ability checks.",
  Prone:
    "Can only crawl unless it stands up. Disadvantage on its attacks. Attacks against it have advantage from within 5 feet and disadvantage from farther away.",
  Restrained: "Speed becomes 0. Attacks against it have advantage; its attacks have disadvantage. Disadvantage on Dexterity saves.",
  Stunned: "Incapacitated, can't move, speaks only falteringly. Fails Strength and Dexterity saves; attacks against it have advantage.",
  Unconscious:
    "Incapacitated, can't move or speak, unaware of its surroundings; drops what it holds and falls prone. Fails Strength and Dexterity saves. Attacks against it have advantage, and hits from within 5 feet are critical hits.",
};

const PROPERTIES = {
  AMMUNITION: ["Ammunition", "Needs ammunition to make a ranged attack; drawing it is part of the attack. Half the ammunition can be recovered after a fight."],
  FINESSE: ["Finesse", "Use Strength or Dexterity, your choice, for the attack and damage rolls."],
  HEAVY: ["Heavy", "Small creatures have disadvantage on attack rolls with it."],
  LIGHT: ["Light", "Small and easy to handle, so it works for fighting with two weapons."],
  LOADING: ["Loading", "Fires only one piece of ammunition per action, bonus action or reaction, however many attacks you have."],
  REACH: ["Reach", "Adds 5 feet to your reach when you attack with it, and for opportunity attacks."],
  SPECIAL: ["Special", "Has unusual rules, explained in the weapon's description."],
  THROWN: ["Thrown", "Can be thrown for a ranged attack, using the same ability as a melee attack with it."],
  TWOHANDED: ["Two-Handed", "Needs two hands to attack with it."],
  VERSATILE: ["Versatile", "Can be used with one or two hands; the second damage value is for two hands."],
  RANGE: ["Range", "The two numbers are the normal and long range. Beyond normal range the attack has disadvantage; beyond long range it can't be made."],
};

export function glossary() {
  return [
    ...Object.entries(CONDITIONS).map(([name, text]) =>
      element({ name, type: "Rule", source: SOURCE, id: `ID_SRD_RULE_CONDITION_${name.toUpperCase()}`, supports: ["Condition"], text, sheet: false }),
    ),
    ...Object.entries(PROPERTIES).map(([key, [name, text]]) =>
      element({ name, type: "Weapon Property", source: SOURCE, id: `ID_INTERNAL_WEAPON_PROPERTY_${key}`, text, sheet: false }),
    ),
  ];
}
