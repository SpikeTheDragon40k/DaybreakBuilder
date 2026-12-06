import { beforeAll, describe, expect, it } from "vitest";
import { backgroundAbilities, compendiumFacets, ContentRegistry, facetValues, filterElements, glossaryEntry, matchesFilter } from "../src/index.js";
import { coreDir, loadDirs, srdDir } from "./helpers.js";

const FIXTURE = `<elements>
  <element name="Ring of Testing" type="Magic Item" source="Test Book" id="ID_TEST_RING">
    <setters>
      <set name="type">Ring</set><set name="category">Rings</set><set name="rarity">Rare</set>
      <set name="attunement" addition="by a Wizard">true</set><set name="cost" currency="gp">500</set>
    </setters>
  </element>
  <element name="Potion of Testing" type="Magic Item" source="Test Book" id="ID_TEST_POTION">
    <setters><set name="type">Potion</set><set name="rarity">Common</set></setters>
  </element>
  <element name="Test Imp" type="Companion" source="Test Book" id="ID_TEST_IMP"><setters><set name="challenge">1/4</set></setters></element>
  <element name="Test Ogre" type="Information" source="Test Book" id="ID_TEST_OGRE"><description><p>AC 11 HP 68 CR 2</p></description></element>
  <element name="Test Rat" type="Companion" source="Test Book" id="ID_TEST_RAT"><setters><set name="challenge">0.125</set></setters></element>
  <element name="Grappled" type="Rule" source="Test Book (2024)" id="ID_TEST24_GRAPPLED"><description><p>2024 text.</p></description></element>
</elements>`;

describe("compendium filters", () => {
  let registry: ContentRegistry;
  beforeAll(() => {
    registry = loadDirs(new ContentRegistry(), coreDir, srdDir);
    registry.addXml(FIXTURE, "fixture.xml");
    registry.finalize();
  });

  it("reads spell facets from the SRD", () => {
    const f = compendiumFacets(registry.ofType("Spell").find((s) => s.name === "Fireball")!);
    expect(f).toMatchObject({ level: 3, school: "Evocation", ritual: false, concentration: false });
    expect(f.classes).toEqual(expect.arrayContaining(["Sorcerer", "Wizard"]));
    const spells = registry.ofType("Spell");
    expect(filterElements(spells, { className: "wizard", levelMin: 3, levelMax: 3 }).map((s) => s.name)).toContain("Fireball");
    expect(filterElements(spells, { levelMax: 0 }).every((s) => compendiumFacets(s).level === 0)).toBe(true);
    expect(filterElements(spells, { ritual: true }).map((s) => s.name)).toContain("Detect Magic");
    expect(facetValues(spells, "school")).toContain("Necromancy");
  });

  it("reads magic item rarity and attunement", () => {
    const ring = registry.get("ID_TEST_RING")!;
    expect(compendiumFacets(ring)).toMatchObject({ rarity: "Rare", attunement: true, attunementBy: "by a Wizard", itemType: "Ring", cost: 500 });
    const items = registry.ofType("Magic Item");
    expect(filterElements(items, { attunement: false }).map((i) => i.id)).toEqual(["ID_TEST_POTION"]);
    expect(filterElements(items, { rarity: "rare" }).map((i) => i.id)).toEqual(["ID_TEST_RING"]);
  });

  it("filters creatures by challenge rating, fractions included", () => {
    const rat = registry.get("ID_TEST_RAT")!;
    const imp = registry.get("ID_TEST_IMP")!;
    const ogre = registry.get("ID_TEST_OGRE")!;
    expect(compendiumFacets(rat).challenge).toBe("1/8");
    expect(compendiumFacets(ogre).challenge).toBe("2");
    expect(matchesFilter(imp, { crMin: "1/8", crMax: "1/2" })).toBe(true);
    expect(matchesFilter(rat, { crMin: "1/4" })).toBe(false);
    expect(matchesFilter(ogre, { crMin: "1", crMax: "2" })).toBe(true);
    // Elements without a challenge never match a CR filter.
    expect(matchesFilter(registry.get("ID_TEST_RING")!, { crMax: "30" })).toBe(false);
  });
});

describe("glossary", () => {
  const RULES = `<elements>
    <element name="Grappled" type="Rule" source="Player's Handbook" id="ID_TEST14_GRAPPLED"><description><p>2014 text.</p></description></element>
    <element name="Finesse" type="Weapon Property" source="Test Book" id="ID_TEST_FINESSE"><description><p>Use Strength or Dexterity.</p></description></element>
    <element name="Resistance to Fire" type="Condition" source="Test Book" id="ID_TEST_RESIST_FIRE" />
  </elements>`;
  const load = (...extra: string[]) => {
    const registry = loadDirs(new ContentRegistry(), coreDir, srdDir);
    for (const [i, xml] of [RULES, ...extra].entries()) registry.addXml(xml, `rules-${i}.xml`);
    registry.finalize();
    return registry;
  };

  it("finds rules and weapon properties from loaded content by name, ignoring case", () => {
    const registry = load();
    expect(glossaryEntry(registry, "grappled")?.id).toBe("ID_TEST14_GRAPPLED");
    expect(glossaryEntry(registry, " Finesse ")?.type).toBe("Weapon Property");
    // Aurora's Condition type is damage resistances, not glossary entries.
    expect(glossaryEntry(registry, "Resistance to Fire")).toBeUndefined();
    expect(glossaryEntry(registry, "No such rule")).toBeUndefined();
    expect(glossaryEntry(registry, "")).toBeUndefined();
  });

  it("picks the version for the character's rules when 2014 and 2024 both exist", () => {
    const registry = load(FIXTURE);
    expect(glossaryEntry(registry, "Grappled", "2024")?.id).toBe("ID_TEST24_GRAPPLED");
    expect(glossaryEntry(registry, "Grappled", "2014")?.id).toBe("ID_TEST14_GRAPPLED");
  });
});

describe("background ability scores", () => {
  const xml = `<elements>
<element name="Sage" type="Background" source="Test 2024" id="ID_TEST_BACKGROUND_SAGE"><rules>
  <grant type="Ability Score Improvement" id="ID_INTERNAL_ABILITY_SCORE_IMPROVEMENT_COMBINATION_CON_INT_WIS" />
  <grant type="Feat" id="ID_TEST_FEAT" />
</rules></element>
<element name="Odd" type="Background" source="Test 2024" id="ID_TEST_BACKGROUND_ODD"><rules>
  <grant type="Ability Score Improvement" id="ID_INTERNAL_ABILITY_SCORE_IMPROVEMENT_COMBINATION_STR_WIS_CHA_" />
</rules></element>
<element name="Old" type="Background" source="Test 2014" id="ID_TEST_BACKGROUND_OLD"><rules>
  <grant type="Proficiency" id="ID_PROFICIENCY_SKILL_HISTORY" />
</rules></element>
</elements>`;
  const reg = new ContentRegistry();
  reg.addXml(xml, "bg.xml");
  reg.finalize();
  const [sage, odd, old] = ["ID_TEST_BACKGROUND_SAGE", "ID_TEST_BACKGROUND_ODD", "ID_TEST_BACKGROUND_OLD"].map((id) => reg.get(id)!);

  it("reads the ability scores from the combination grant", () => {
    expect(backgroundAbilities(sage)).toEqual(["constitution", "intelligence", "wisdom"]);
    expect(backgroundAbilities(odd)).toEqual(["strength", "wisdom", "charisma"]);
    expect(backgroundAbilities(old)).toEqual([]);
    expect(compendiumFacets(sage).abilities).toEqual(["constitution", "intelligence", "wisdom"]);
  });

  it("filters backgrounds by an ability score", () => {
    expect(filterElements([sage, odd, old], { ability: "intelligence" }).map((e) => e.name)).toEqual(["Sage"]);
    expect(filterElements([sage, odd, old], { ability: "wisdom" }).map((e) => e.name)).toEqual(["Sage", "Odd"]);
    expect(filterElements([sage, odd, old], {}).length).toBe(3);
  });
});
