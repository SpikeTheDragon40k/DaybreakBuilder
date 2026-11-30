/** The bundled SRD 5.2.1 pack (2024 rules), built in stages; see docs/plan-2.1.md. */
import { describe, expect, it } from "vitest";
import { buildSheet, ContentRegistry, hasRevisedContent, newCharacter, resolveCharacter, selectionKey, selectionOptions, type CharacterState } from "../src/index.js";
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

  function build(race: string, background: string, picks: Record<string, string[]> = {}) {
    const s: CharacterState = newCharacter();
    s.rules = "2024";
    s.abilities = { strength: 15, dexterity: 14, constitution: 13, intelligence: 12, wisdom: 10, charisma: 8 };
    s.levels = Array(5).fill("ID_WOTC_PHB_CLASS_FIGHTER");
    s.selections[selectionKey("ID_LEVEL_1", "Race")] = [race];
    s.selections[selectionKey("ID_LEVEL_1", "Background")] = [background];
    Object.assign(s.selections, picks);
    const rc = resolveCharacter(registry, s);
    return { rc, sheet: buildSheet(rc) };
  }

  it("builds 2024 species without species ability increases", () => {
    const dwarf = build("ID_WOTC_PHB24_RACE_DWARF", "ID_WOTC_PHB24_BACKGROUND_SOLDIER");
    expect(dwarf.rc.issues).toEqual([]);
    expect(dwarf.sheet.abilities.map((a) => a.score).slice(0, 3)).toEqual([15, 14, 13]);
    expect(dwarf.sheet.vision.find((v) => /darkvision/i.test(v.name))?.range).toBe(120);
    // Dwarven Toughness: +1 HP per level over the same build as a goliath.
    const goliath = build("ID_WOTC_PHB24_RACE_GOLIATH", "ID_WOTC_PHB24_BACKGROUND_SOLDIER");
    expect(dwarf.sheet.maxHp - goliath.sheet.maxHp).toBe(5);
    expect(goliath.sheet.speed.walk).toBe(35);
  });

  it("gives 2024 backgrounds their own ability scores and Origin feat, not the legacy choices", () => {
    const { rc, sheet } = build("ID_WOTC_PHB24_RACE_ORC", "ID_WOTC_PHB24_BACKGROUND_CRIMINAL");
    const names = rc.selections.map((p) => p.rule.name);
    expect(names.some((n) => n.endsWith("(2024 rules)"))).toBe(false);
    expect(sheet.features.map((f) => f.name)).toContain("Alert");
    // Alert adds the proficiency bonus (+3 at level 5) to initiative: Dex 14 (+2), no background increase chosen yet.
    expect(sheet.initiative).toBe(5);
  });

  const T = (k: string) => `ID_WOTC_PHB24_RACIAL_TRAIT_${k}`;

  it("grants lineage and legacy spells through the chosen spellcasting ability", () => {
    const pick = (rcSel: string, ids: string[]) => ({ [rcSel]: ids });
    // First pass to find the selection keys, then choose.
    let { rc } = build("ID_WOTC_PHB24_RACE_TIEFLING", "ID_WOTC_PHB24_BACKGROUND_SOLDIER");
    const legacy = rc.selections.find((p) => p.rule.name === "Fiendish Legacy")!;
    ({ rc } = build("ID_WOTC_PHB24_RACE_TIEFLING", "ID_WOTC_PHB24_BACKGROUND_SOLDIER", pick(legacy.key, [T("TIEFLING_FIENDISH_LEGACY_INFERNAL")])));
    const ability = rc.selections.find((p) => p.rule.name === "Spellcasting Ability (Fiendish Legacy)")!;
    ({ rc } = build("ID_WOTC_PHB24_RACE_TIEFLING", "ID_WOTC_PHB24_BACKGROUND_SOLDIER", {
      ...pick(legacy.key, [T("TIEFLING_FIENDISH_LEGACY_INFERNAL")]),
      ...pick(ability.key, [T("TIEFLING_FIENDISH_LEGACY_INFERNAL_CHARISMA")]),
    }));
    for (const id of ["FIRE_BOLT", "HELLISH_REBUKE", "DARKNESS", "THAUMATURGY"]) expect(rc.ids.has(`ID_WOTC_PHB24_SPELL_${id}`)).toBe(true);
    expect(rc.ids.has("ID_INTERNAL_CONDITION_DAMAGE_RESISTANCE_FIRE")).toBe(true);
  });

  it("gives the Sage Magic Initiate with wizard cantrips to choose", () => {
    const { rc } = build("ID_WOTC_PHB24_RACE_HUMAN", "ID_WOTC_PHB24_BACKGROUND_SAGE");
    const cantrips = rc.selections.find((p) => p.rule.name === "Cantrip (Magic Initiate)")!;
    expect(cantrips.chosen).toHaveLength(2);
    const names = selectionOptions(rc, cantrips).map((o) => o.element.id);
    expect(names).toContain("ID_WOTC_PHB24_SPELL_FIRE_BOLT");
    expect(names.every((id) => id.startsWith("ID_WOTC_PHB24_SPELL_"))).toBe(true);
  });
});
