import { describe, expect, it } from "vitest";
import {
  addLoot,
  canAttune,
  canUndo,
  cleanTreasury,
  ContentRegistry,
  currencyValue,
  depositCoins,
  displayName,
  emptyCurrency,
  emptyTreasury,
  giveItem,
  identifyItem,
  splitCurrency,
  splitToMembers,
  takeItem,
  undoEntry,
  withdrawCoins,
  type Currency,
} from "../src/index.js";
import { coreDir, loadDirs, srdDir } from "./helpers.js";

const purse = (c: Partial<Currency>): Currency => ({ ...emptyCurrency(), ...c });
let n = 0;
const meta = (session?: string) => ({ id: `e${n++}`, at: "2026-12-01T00:00:00Z", session });
const sum = (list: Currency[]) => list.reduce((a, c) => a + currencyValue(c), 0);

describe("splitting coins", () => {
  it("splits 7 gp three ways by coins and by value", () => {
    const coins = splitCurrency(purse({ gp: 7 }), [1, 1, 1], "coins");
    expect(coins.shares).toEqual([purse({ gp: 2 }), purse({ gp: 2 }), purse({ gp: 2 })]);
    expect(coins.remainder).toEqual(purse({ gp: 1 }));
    const value = splitCurrency(purse({ gp: 7 }), [1, 1, 1], "value");
    expect(value.shares[0]).toEqual(purse({ gp: 2, sp: 3, cp: 3 }));
    expect(value.remainder).toEqual(purse({ cp: 1 }));
  });

  it("never creates or loses a copper, with weighted shares too", () => {
    const total = purse({ cp: 37, sp: 11, ep: 3, gp: 123, pp: 2 });
    for (const mode of ["coins", "value"] as const) {
      for (const shares of [[1, 1, 0.5], [1], [2, 1, 1, 1, 0.5]]) {
        const r = splitCurrency(total, shares, mode);
        expect(sum(r.shares) + currencyValue(r.remainder)).toBe(currencyValue(total));
        if (mode === "coins") for (const k of ["cp", "sp", "ep", "gp", "pp"] as const) expect(r.shares.reduce((a, c) => a + c[k], 0) + r.remainder[k]).toBe(total[k]);
      }
    }
    // A half share gets half as much.
    const half = splitCurrency(purse({ gp: 30 }), [1, 0.5], "value");
    expect(half.shares.map((c) => c.gp)).toEqual([20, 10]);
  });

  it("handles one member, nobody and an empty purse", () => {
    expect(splitCurrency(purse({ gp: 5 }), [1], "coins").shares).toEqual([purse({ gp: 5 })]);
    expect(splitCurrency(purse({ gp: 5 }), [], "value").remainder).toEqual(purse({ gp: 5 }));
    expect(splitCurrency(emptyCurrency(), [1, 1], "value").shares).toEqual([emptyCurrency(), emptyCurrency()]);
  });
});

describe("party treasury", () => {
  const ring = { uid: "r1", id: "ID_TEST_RING", quantity: 1, unidentified: true };

  it("keeps coins and items when loot goes to a character and comes back", () => {
    let t = depositCoins(emptyTreasury(), purse({ gp: 50 }), meta("Session 1"));
    t = addLoot(t, ring, meta("Session 1"));
    expect(t.items[0].foundIn).toBe("Session 1");
    const given = giveItem(t, "r1", "Mira", meta())!;
    expect(given.treasury.items).toEqual([]);
    const back = takeItem(given.treasury, { ...given.item, equipped: "ring1" as never, attuned: true }, "Mira", meta());
    expect(back.items).toHaveLength(1);
    expect(back.items[0].equipped).toBeUndefined();
    expect(back.items[0].attuned).toBeUndefined();
    expect(currencyValue(back.currency)).toBe(5000);
    expect(back.ledger.map((e) => e.kind)).toEqual(["deposit", "loot", "give", "take"]);
  });

  it("refuses to withdraw coins the purse doesn't hold", () => {
    const t = depositCoins(emptyTreasury(), purse({ gp: 5 }), meta());
    expect(withdrawCoins(t, purse({ gp: 6 }), meta())).toBeNull();
    expect(withdrawCoins(t, purse({ sp: 1 }), meta())).toBeNull();
    expect(withdrawCoins(t, purse({ gp: 5 }), meta())!.currency).toEqual(emptyCurrency());
  });

  it("splits the purse to members and keeps the remainder", () => {
    const t = depositCoins(emptyTreasury(), purse({ gp: 7 }), meta());
    const r = splitToMembers(t, [{ name: "A", weight: 1 }, { name: "B", weight: 1 }, { name: "C", weight: 1 }], "coins", meta());
    expect(r.payouts.map((c) => c.gp)).toEqual([2, 2, 2]);
    expect(r.treasury.currency).toEqual(purse({ gp: 1 }));
    expect(r.treasury.ledger.filter((e) => e.kind === "split").map((e) => e.who)).toEqual(["A", "B", "C"]);
  });

  it("undoes with a reversing entry, once, and never deletes entries", () => {
    let t = depositCoins(emptyTreasury(), purse({ gp: 10 }), meta());
    const dep = t.ledger[0].id;
    t = undoEntry(t, dep, meta())!;
    expect(t.currency).toEqual(emptyCurrency());
    expect(t.ledger.map((e) => e.kind)).toEqual(["deposit", "undo"]);
    expect(canUndo(t, dep)).toBe(false);
    expect(undoEntry(t, dep, meta())).toBeNull();
    t = addLoot(t, ring, meta());
    t = identifyItem(t, "r1", meta());
    expect(t.items[0].unidentified).toBeUndefined();
    t = undoEntry(t, t.ledger.at(-1)!.id, meta())!;
    expect(t.items[0].unidentified).toBe(true);
    const given = giveItem(t, "r1", "Mira", meta())!;
    expect(canUndo(given.treasury, given.treasury.ledger.at(-1)!.id)).toBe(false);
    // The loot entry can't be undone once the item has left the treasury.
    const loot = given.treasury.ledger.find((e) => e.kind === "loot")!;
    expect(canUndo(given.treasury, loot.id)).toBe(false);
  });

  it("cleans a treasury read from a file", () => {
    expect(cleanTreasury(undefined)).toEqual(emptyTreasury());
    const t = cleanTreasury({ currency: { gp: "12", sp: -3 }, items: [{ uid: "a", id: "x", quantity: 0 }, { nope: 1 }], ledger: [{ id: "1", kind: "deposit" }, null] });
    expect(t.currency).toEqual(purse({ gp: 12 }));
    expect(t.items).toEqual([{ uid: "a", id: "x", quantity: 1 }]);
    expect(t.ledger).toHaveLength(1);
  });
});

describe("unidentified items", () => {
  const registry = loadDirs(new ContentRegistry(), coreDir, srdDir);
  registry.addXml(`<elements><element name="Ring of Testing" type="Magic Item" source="Test" id="ID_TEST_RING"><setters><set name="type">Ring</set></setters></element></elements>`, "t.xml");
  registry.finalize();

  it("shows players a generic name and the GM the real one", () => {
    const item = { uid: "r", id: "ID_TEST_RING", quantity: 1, unidentified: true };
    expect(displayName(registry, item)).toBe("Unidentified ring");
    expect(displayName(registry, item, { gm: true })).toBe("Ring of Testing");
    expect(displayName(registry, { ...item, unidentified: false })).toBe("Ring of Testing");
    expect(displayName(registry, { id: "", name: "Gold chalice", unidentified: true })).toBe("Unidentified item");
  });

  it("can't be attuned until identified", () => {
    expect(canAttune({ unidentified: true })).toBe(false);
    expect(canAttune({})).toBe(true);
  });
});
