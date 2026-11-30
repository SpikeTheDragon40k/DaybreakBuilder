/** The bundled SRD 5.2.1 pack (2024 rules), built in stages; see docs/plan-2.1.md. */
import { describe, expect, it } from "vitest";
import { buildSheet, ContentRegistry, hasRevisedContent, newCharacter, resolveCharacter, selectionKey } from "../src/index.js";
import { coreDir, loadDirs, srd52Dir, srdDir } from "./helpers.js";

describe("SRD 5.2.1 content pack", () => {
  const registry = loadDirs(new ContentRegistry(), coreDir, srdDir, srd52Dir);

  it("loads cleanly and counts as 2024 content", () => {
    expect(registry.warnings.filter((w) => !w.message.startsWith("duplicate id"))).toEqual([]);
    expect(hasRevisedContent(registry)).toBe(true);
    expect(hasRevisedContent(loadDirs(new ContentRegistry(), coreDir, srdDir))).toBe(false);
  });

  it("has the 2024 conditions and weapon masteries under the community ids", () => {
    expect(registry.get("ID_SRD52_RULE_CONDITION_EXHAUSTION")?.type).toBe("Rule");
    for (const m of ["CLEAVE", "GRAZE", "NICK", "PUSH", "SAP", "SLOW", "TOPPLE", "VEX"]) {
      expect(registry.get(`ID_WOTC_PHB24_WEAPON_PROPERTY_${m}`)?.type).toBe("Weapon Property");
    }
  });

  it("leaves SRD 5.1 characters on the 2014 rules unchanged", () => {
    const s = newCharacter();
    s.rules = "2014";
    s.levels = ["ID_WOTC_PHB_CLASS_FIGHTER"];
    s.selections[selectionKey("ID_LEVEL_1", "Race")] = ["ID_SRD_RACE_DWARF"];
    const con = (r: ContentRegistry) => buildSheet(resolveCharacter(r, s)).abilities.find((a) => a.ability === "constitution")!.score;
    expect(con(registry)).toBe(con(loadDirs(new ContentRegistry(), coreDir, srdDir)));
  });
});
