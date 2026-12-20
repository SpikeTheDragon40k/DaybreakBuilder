import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { buildSheet, ContentRegistry, newCharacter, resolveCharacter, selectionKey, type CharacterState } from "../src/index.js";
import { coreDir, loadDirs, repoRoot, srdDir } from "./helpers.js";

// The example in docs/homebrew.md must keep working: load it and check each element does what the guide says.
const EXAMPLE = join(repoRoot, "docs", "examples", "my-homebrew.xml");

// A test background that hands out the example feat, so a character can take it, and the guide's append example.
const GRANTS_FEAT = `<elements>
  <element name="Sentry Background" type="Background" source="Test" id="ID_TEST_BACKGROUND_SENTRY">
    <description><p>Test only.</p></description>
    <rules><grant type="Feat" id="ID_MYHB_FEAT_WATCHFUL_SENTRY" /></rules>
  </element>
  <append id="ID_MYHB_SPELL_SUNRISE_SPARK">
    <supports>Druid</supports>
  </append>
</elements>`;

const FEAT = "ID_MYHB_FEAT_WATCHFUL_SENTRY";
const CLOAK = "ID_MYHB_MAGIC_ITEM_CLOAK_OF_FIRST_LIGHT";
const SPELL = "ID_MYHB_SPELL_SUNRISE_SPARK";

describe("homebrew guide example", () => {
  let registry: ContentRegistry;
  beforeAll(() => {
    registry = new ContentRegistry();
    loadDirs(registry, coreDir, srdDir);
    registry.addXml(readFileSync(EXAMPLE, "utf8"), "docs/examples/my-homebrew.xml");
    registry.addXml(GRANTS_FEAT, "test.xml");
    registry.finalize();
  });

  function fighter(opts: { background?: string; inventory?: CharacterState["inventory"]; wisdom?: number } = {}) {
    const s = newCharacter();
    s.abilities = { strength: 16, dexterity: 14, constitution: 14, intelligence: 10, wisdom: opts.wisdom ?? 13, charisma: 10 };
    s.levels = ["ID_WOTC_PHB_CLASS_FIGHTER"];
    s.selections[selectionKey("ID_LEVEL_1", "Race")] = ["ID_RACE_HUMAN"];
    if (opts.background) s.selections[selectionKey("ID_LEVEL_1", "Background")] = [opts.background];
    s.inventory = opts.inventory ?? [];
    return buildSheet(resolveCharacter(registry, s));
  }

  it("loads all three elements", () => {
    expect(registry.get(FEAT)?.type).toBe("Feat");
    expect(registry.get(CLOAK)?.type).toBe("Magic Item");
    expect(registry.get(SPELL)?.type).toBe("Spell");
    expect(registry.get(SPELL)?.supports).toEqual(expect.arrayContaining(["Wizard", "Cleric", "Sorcerer"]));
  });

  it("an append adds the spell to another class list", () => {
    expect(registry.get(SPELL)?.supports).toContain("Druid");
  });

  it("the feat raises Wisdom by 1 and passive Perception by 5", () => {
    const plain = fighter();
    const sentry = fighter({ background: "ID_TEST_BACKGROUND_SENTRY" });
    const wis = (s: typeof plain) => s.abilities.find((a) => a.ability === "wisdom")!.score;
    expect(wis(sentry)).toBe(wis(plain) + 1);
    // Wisdom 13, 14 with the human +1, 15 with the feat: the modifier stays +2, so the +5 is all from the feat.
    expect(sentry.passivePerception).toBe(plain.passivePerception + 5);
  });

  it("the cloak adds +1 AC and +1 to Dexterity saves only while worn and attuned", () => {
    const plain = fighter();
    const dexSave = (s: typeof plain) => s.savingThrows.find((t) => t.name.startsWith("Dex"))!.total;
    const worn = fighter({ inventory: [{ uid: "c", id: CLOAK, quantity: 1, equipped: "worn", attuned: true }] });
    expect(worn.armorClass).toBe(plain.armorClass + 1);
    expect(dexSave(worn)).toBe(dexSave(plain) + 1);
    const notAttuned = fighter({ inventory: [{ uid: "c", id: CLOAK, quantity: 1, equipped: "worn" }] });
    expect(notAttuned.armorClass).toBe(plain.armorClass);
  });
});
