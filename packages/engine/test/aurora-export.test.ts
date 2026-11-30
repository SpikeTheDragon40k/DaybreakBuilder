import { describe, expect, it } from "vitest";
import { buildSheet, ContentRegistry, exportAuroraCharacter, importAuroraCharacter, newCharacter, resolveCharacter, selectionKey, selectionOptions, type CharacterState } from "../src/index.js";
import { auroraLegacyDir, coreDir, hasAuroraLegacy, loadDirs, srdDir } from "./helpers.js";

/** Make every open choice with the first available option, as the SRD tests do. */
function autoChoose(registry: ContentRegistry, state: CharacterState): CharacterState {
  for (let pass = 0; pass < 12; pass++) {
    const rc = resolveCharacter(registry, state);
    let changed = false;
    for (const point of rc.selections) {
      if (point.rule.type === "Class" || point.rule.optional || !point.chosen.some((c) => c === null)) continue;
      if (point.rule.type === "List") {
        state.selections[point.key] = point.chosen.map((c) => c ?? String(point.rule.items[0]?.id ?? 1));
        changed = true;
        continue;
      }
      const used = new Set(point.chosen.filter(Boolean));
      const options = selectionOptions(rc, point).filter((o) => o.available && !used.has(o.element.id));
      const picks = point.chosen.map((c) => c ?? options.shift()?.element.id ?? null);
      if (picks.some((p, i) => p !== point.chosen[i])) {
        state.selections[point.key] = picks;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return state;
}

const numbers = (registry: ContentRegistry, s: CharacterState) => {
  const sheet = buildSheet(resolveCharacter(registry, s));
  return { ac: sheet.armorClass, hp: sheet.maxHp, cls: sheet.classSummary, abilities: sheet.abilities.map((a) => a.score), skills: sheet.skills.filter((k) => k.proficient).map((k) => k.name), spells: sheet.spellcasting.map((c) => c.spells.length) };
};

describe("Aurora .dnd5e export", () => {
  const registry = loadDirs(new ContentRegistry(), coreDir, srdDir);

  function character(): CharacterState {
    const s = newCharacter();
    s.rules = "2014";
    s.name = "Brannoc & Co <test>";
    s.playerName = "Alex";
    s.details.hair = "Black";
    s.abilities = { strength: 15, dexterity: 13, constitution: 14, intelligence: 13, wisdom: 12, charisma: 10 };
    s.levels = [...Array(4).fill("ID_WOTC_PHB_CLASS_FIGHTER"), "ID_WOTC_PHB_CLASS_WIZARD"];
    s.hitPoints = { method: "rolled", rolls: { 2: 7, 3: 9, 4: 4, 5: 3 } };
    s.selections[selectionKey("ID_LEVEL_1", "Race")] = ["ID_SRD_RACE_DWARF"];
    s.selections[selectionKey("ID_LEVEL_1", "Background")] = ["ID_BACKGROUND_ACOLYTE"];
    s.inventory = [
      { uid: "a", id: "ID_WOTC_ARMOR_HEAVY_CHAIN_MAIL", quantity: 1, equipped: "armor" },
      { uid: "b", id: "ID_WOTC_GEAR_SHIELD", quantity: 1, equipped: "offhand" },
      { uid: "c", id: "ID_WOTC_ARMOR_HEAVY_CHAIN_MAIL", quantity: 2, notes: "Spares" },
    ];
    s.currency.gp = 42;
    return autoChoose(registry, s);
  }

  it("round-trips an SRD multiclass character through export and import", () => {
    const before = character();
    const xml = exportAuroraCharacter(resolveCharacter(registry, before), "2.1.0");
    const { state: after, warnings } = importAuroraCharacter(xml, registry);
    expect(warnings).toEqual([]);
    expect(after.name).toBe(before.name);
    expect(after.levels).toEqual(before.levels);
    expect(after.hitPoints).toEqual(before.hitPoints);
    expect(after.currency).toEqual(before.currency);
    expect(after.details.hair).toBe("Black");
    for (const [key, picks] of Object.entries(before.selections)) expect(after.selections[key], key).toEqual(picks);
    expect(after.inventory.map(({ id, quantity, equipped, notes }) => ({ id, quantity, equipped, notes }))).toEqual(
      before.inventory.map(({ id, quantity, equipped, notes }) => ({ id, quantity, equipped, notes })),
    );
    expect(numbers(registry, after)).toEqual(numbers(registry, before));
  });

  it("keeps average hit points and the portrait", () => {
    const before = character();
    before.hitPoints = { method: "average", rolls: {} };
    before.portrait = "data:image/png;base64,iVBORw0KGgo=";
    const { state: after } = importAuroraCharacter(exportAuroraCharacter(resolveCharacter(registry, before)), registry);
    expect(after.hitPoints.method).toBe("average");
    expect(after.portrait).toBe(before.portrait);
  });
});

describe.skipIf(!hasAuroraLegacy)("Aurora .dnd5e export with community content", () => {
  it("round-trips a character built from the AuroraLegacy content", () => {
    const registry = loadDirs(new ContentRegistry(), coreDir, auroraLegacyDir);
    const s = newCharacter();
    s.rules = "2014";
    s.abilities = { strength: 10, dexterity: 14, constitution: 14, intelligence: 16, wisdom: 12, charisma: 10 };
    s.levels = Array(6).fill("ID_WOTC_PHB_CLASS_WIZARD");
    s.selections[selectionKey("ID_LEVEL_1", "Race")] = ["ID_RACE_ELF"];
    autoChoose(registry, s);
    const { state: after } = importAuroraCharacter(exportAuroraCharacter(resolveCharacter(registry, s)), registry);
    for (const [key, picks] of Object.entries(s.selections)) expect(after.selections[key], key).toEqual(picks);
    expect(numbers(registry, after)).toEqual(numbers(registry, s));
  });
});
