import { describe, expect, it } from "vitest";
import { addLairActions, healthStatus, newCombat, newCombatant, nextTurn, playerView, turnOrder, type Combat } from "../src/index.js";

let n = 0;
const id = () => `c${n++}`;

function combat(): Combat {
  return {
    ...newCombat(),
    combatants: [
      newCombatant("pc", { kind: "character", name: "Mira", characterId: "mira", initiative: 20, initiativeBonus: 3 }),
      newCombatant("ogre", { kind: "monster", name: "Ogre", initiative: 12, maxHp: 60, hp: 25 }),
      newCombatant("gob", { kind: "monster", name: "Goblin", initiative: 15, maxHp: 7, hp: 7 }),
      newCombatant("spy", { kind: "monster", name: "Hidden Assassin", initiative: 18, maxHp: 40, hp: 40, hidden: true }),
      newCombatant("late", { kind: "monster", name: "Late", initiative: null, maxHp: 5, hp: 5 }),
    ],
  };
}

describe("player view", () => {
  it("shows monsters as Healthy, Bloodied or Down, never their numbers", () => {
    const view = playerView(combat(), { showCharacterHp: false });
    const ogre = view.rows.find((r) => r.name === "Ogre")!;
    expect(ogre.status).toBe("Bloodied");
    expect(ogre.hp).toBeUndefined();
    expect(JSON.stringify(view)).not.toMatch(/"(maxHp|ac|initiative)"/);
    expect(healthStatus(0, 10)).toBe("Down");
    expect(healthStatus(5, 10)).toBe("Bloodied");
    expect(healthStatus(6, 10)).toBe("Healthy");
    expect(healthStatus(10, 10, true)).toBe("Down");
  });

  it("leaves out hidden creatures and those without initiative", () => {
    const names = playerView(combat(), { showCharacterHp: false }).rows.map((r) => r.name);
    expect(names).toEqual(["Mira", "Goblin", "Ogre"]);
  });

  it("shows character hit points only when the GM ticks it", () => {
    const hp = () => ({ current: 9, max: 30 });
    const shown = playerView(combat(), { showCharacterHp: true, characterHp: hp }).rows[0];
    expect(shown.hp).toEqual({ current: 9, max: 30 });
    const hidden = playerView(combat(), { showCharacterHp: false, characterHp: hp }).rows[0];
    expect(hidden.hp).toBeUndefined();
    expect(hidden.status).toBe("Bloodied");
  });

  it("marks the current turn", () => {
    const c = nextTurn(combat());
    expect(playerView(c, { showCharacterHp: false }).rows.filter((r) => r.current).map((r) => r.name)).toEqual(["Mira"]);
  });
});

describe("lair actions", () => {
  it("take initiative 20 and lose ties, once per combat", () => {
    let c = addLairActions(combat(), id());
    c = addLairActions(c, id());
    expect(c.combatants.filter((x) => x.kind === "lair")).toHaveLength(1);
    const order = turnOrder(c.combatants).map((x) => x.name);
    expect(order.slice(0, 2)).toEqual(["Mira", "Lair actions"]);
    const lair = playerView(c, { showCharacterHp: false }).rows.find((r) => r.kind === "lair")!;
    expect(lair.status).toBeUndefined();
  });
});
