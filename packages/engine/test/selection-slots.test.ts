/** A multi-pick choice ("choose two skills") can't take the same option in two slots. */
import { beforeAll, describe, expect, it } from "vitest";
import { ContentRegistry, newCharacter, resolveCharacter, selectionOptions, type CharacterState } from "../src/index.js";
import { coreDir, loadDirs, srdDir } from "./helpers.js";

describe("multi-pick choices", () => {
  let registry: ContentRegistry;
  beforeAll(() => {
    registry = loadDirs(new ContentRegistry(), coreDir, srdDir);
  });

  const fighter = (): CharacterState => {
    const s = newCharacter();
    s.levels = ["ID_WOTC_PHB_CLASS_FIGHTER"];
    s.selections["ID_LEVEL_1|Race"] = ["ID_SRD_RACE_HUMAN"];
    return s;
  };

  it("offers what one slot holds to that slot only", () => {
    const state = fighter();
    let rc = resolveCharacter(registry, state);
    const point = rc.selections.find((p) => p.rule.number >= 2 && p.rule.type !== "List" && p.chosen.every((c) => c === null))!;
    expect(point).toBeDefined();
    const first = selectionOptions(rc, point, 0).find((o) => o.available)!.element.id;
    state.selections[point.key] = [first, ...Array(point.rule.number - 1).fill(null)];
    rc = resolveCharacter(registry, state);
    const again = rc.selections.find((p) => p.key === point.key)!;

    const slot0 = selectionOptions(rc, again, 0).find((o) => o.element.id === first)!;
    expect(slot0.available).toBe(true);
    const slot1 = selectionOptions(rc, again, 1).find((o) => o.element.id === first)!;
    expect(slot1.available).toBe(false);
    expect(slot1.reason).toBe("Already chosen");
    // Without a slot (the whole choice), what it holds stays available, as before.
    expect(selectionOptions(rc, again).find((o) => o.element.id === first)!.available).toBe(true);
  });
});
