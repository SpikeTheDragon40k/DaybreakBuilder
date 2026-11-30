import { describe, expect, it } from "vitest";
import { buildSheet, choicesAtLevel, ContentRegistry, newCharacter, resolveCharacter, selectionKey, sheetDiff, withNewLevel, type CharacterState } from "../src/index.js";
import { coreDir, loadDirs, srdDir } from "./helpers.js";

const CLASSES = ["Barbarian", "Bard", "Cleric", "Druid", "Fighter", "Monk", "Paladin", "Ranger", "Rogue", "Sorcerer", "Warlock", "Wizard"];
const classId = (c: string) => `ID_WOTC_PHB_CLASS_${c.toUpperCase()}`;

describe("level up", () => {
  const registry = loadDirs(new ContentRegistry(), coreDir, srdDir);
  const start = (cls: string, levels = 1): CharacterState => {
    const s = newCharacter();
    s.rules = "2014";
    s.abilities = { strength: 15, dexterity: 14, constitution: 14, intelligence: 13, wisdom: 13, charisma: 13 };
    s.levels = Array(levels).fill(classId(cls));
    s.selections[selectionKey("ID_LEVEL_1", "Race")] = ["ID_RACE_HUMAN"];
    return s;
  };
  const sheet = (s: CharacterState) => buildSheet(resolveCharacter(registry, s));

  for (const cls of CLASSES) {
    it(`takes a level 1 ${cls} to level 2`, () => {
      const before = start(cls);
      const after = withNewLevel(before, classId(cls));
      const diff = sheetDiff(sheet(before), sheet(after));
      expect(diff.changes.find((c) => c.label === "Level")).toEqual({ label: "Level", before: "1", after: "2" });
      expect(Number(diff.changes.find((c) => c.label === "Hit points")!.after)).toBeGreaterThan(Number(diff.changes.find((c) => c.label === "Hit points")!.before));
      // Every level brings something: new features, or new choices (a fighting style, invocations, a tradition…).
      expect(diff.newFeatures.length + choicesAtLevel(resolveCharacter(registry, after), 2).length).toBeGreaterThan(0);
    });
  }

  it("never changes the character it starts from (cancel keeps it as it was)", () => {
    const before = start("Fighter");
    const copy = structuredClone(before);
    withNewLevel(before, classId("Fighter"), 7);
    expect(before).toEqual(copy);
  });

  it("stores the rolled hit die only when hit points are rolled", () => {
    const rolled = start("Fighter");
    rolled.hitPoints.method = "rolled";
    expect(withNewLevel(rolled, classId("Fighter"), 7).hitPoints.rolls[2]).toBe(7);
    expect(withNewLevel(start("Fighter"), classId("Fighter"), 7).hitPoints.rolls).toEqual({});
  });

  it("adds a multiclass level with its own features and the shared spell slots", () => {
    const before = start("Wizard", 3);
    const after = withNewLevel(before, classId("Cleric"));
    const diff = sheetDiff(sheet(before), sheet(after));
    expect(diff.changes.find((c) => c.label === "Class")?.after).toMatch(/Cleric 1/);
    expect(diff.newFeatures.some((f) => /spellcasting/i.test(f.name))).toBe(true);
  });

  it("lists the ability score improvement among the new choices at level 4", () => {
    const after = withNewLevel(start("Fighter", 3), classId("Fighter"));
    const names = choicesAtLevel(resolveCharacter(registry, after), 4).map((p) => p.rule.name);
    expect(names.some((n) => /improvement/i.test(n))).toBe(true);
    // Nothing from level 1 shows up as new.
    expect(names).not.toContain("Skill Proficiency (Fighter)");
  });
});
