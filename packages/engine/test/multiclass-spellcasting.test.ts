/** Aurora's built-in ID_INTERNAL_GRANTS_MULTICLASS_SPELLCASTING: content appends grants that depend on the combined caster level. */
import { beforeAll, describe, expect, it } from "vitest";
import { ContentRegistry, newCharacter, resolveCharacter, type CharacterState } from "../src/index.js";
import { coreDir, loadDirs, srdDir } from "./helpers.js";

// The shape of the 2024 community content's "has level N spell slots" markers (core/internal.xml in the 2024 fork).
const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const MARKERS = `<elements>
${levels.map((n) => `<element name="Has Level ${n} Spell Slots Grant" type="Grants" source="Internal" id="ID_INTERNAL_GRANTS_HAS_LEVEL_${n}_SPELL_SLOTS" />`).join("\n")}
<append id="ID_INTERNAL_GRANTS_MULTICLASS_SPELLCASTING"><rules>
${levels.map((n) => `<grant type="Grants" id="ID_INTERNAL_GRANTS_HAS_LEVEL_${n}_SPELL_SLOTS" requirements="[multiclass:spellcasting:level:${2 * n - 1}]" />`).join("\n")}
</rules></append>
</elements>`;

const WIZARD = "ID_WOTC_PHB_CLASS_WIZARD";
const CLERIC = "ID_WOTC_PHB_CLASS_CLERIC";
const FIGHTER = "ID_WOTC_PHB_CLASS_FIGHTER";

describe("multiclass spellcasting grant", () => {
  let registry: ContentRegistry;
  beforeAll(() => {
    registry = new ContentRegistry();
    registry.addXml(MARKERS, "markers.xml");
    loadDirs(registry, coreDir, srdDir);
  });

  const character = (classLevels: string[]): CharacterState => {
    const s = newCharacter();
    s.abilities = { strength: 13, dexterity: 14, constitution: 14, intelligence: 16, wisdom: 15, charisma: 10 };
    s.levels = classLevels;
    s.selections["ID_LEVEL_1|Race"] = ["ID_SRD_RACE_HUMAN"];
    return s;
  };
  const markers = (classLevels: string[]) => {
    const rc = resolveCharacter(registry, character(classLevels));
    return levels.filter((n) => rc.ids.has(`ID_INTERNAL_GRANTS_HAS_LEVEL_${n}_SPELL_SLOTS`));
  };

  it("exists, so content can append to it", () => {
    expect(registry.get("ID_INTERNAL_GRANTS_MULTICLASS_SPELLCASTING")).toBeDefined();
    expect(registry.warnings.filter((w) => w.message === "append target not found")).toEqual([]);
  });

  it("gives multiclass casters the markers for their combined caster level", () => {
    // Wizard 3 + Cleric 2: caster level 5, slots up to level 3.
    expect(markers([WIZARD, WIZARD, WIZARD, CLERIC, CLERIC])).toEqual([1, 2, 3]);
    // Wizard 1 + Fighter 1: caster level 1.
    expect(markers([WIZARD, FIGHTER])).toEqual([1]);
  });

  it("adds nothing for single-class characters (their class grants its own markers)", () => {
    expect(markers([WIZARD, WIZARD, WIZARD, WIZARD, WIZARD])).toEqual([]);
    expect(markers([FIGHTER])).toEqual([]);
  });
});
