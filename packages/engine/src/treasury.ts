/**
 * The party's shared treasury: a purse, a loot list and a ledger of what came
 * in and went out. Pure functions returning a new treasury; ids and times are
 * passed in. Ledger entries are never deleted: undoing one adds a reversing entry.
 */
import type { Currency, InventoryItem } from "./character.js";
import { addCurrency, COINS, emptyCurrency, splitCurrency } from "./currency.js";

export interface PartyItem extends InventoryItem {
  /** Session (note title) the item was found in. */
  foundIn?: string;
}

export type LedgerKind = "deposit" | "withdraw" | "loot" | "identify" | "give" | "take" | "split" | "undo";

export interface LedgerEntry {
  id: string;
  /** ISO time. */
  at: string;
  kind: LedgerKind;
  session?: string;
  /** Character name for give, take and split. */
  who?: string;
  currency?: Currency;
  item?: PartyItem;
  note?: string;
  /** For "undo": the entry it reverses. */
  undoes?: string;
}

export interface PartyTreasury {
  currency: Currency;
  items: PartyItem[];
  ledger: LedgerEntry[];
}

export interface EntryMeta {
  id: string;
  at: string;
  session?: string;
  note?: string;
}

export function emptyTreasury(): PartyTreasury {
  return { currency: emptyCurrency(), items: [], ledger: [] };
}

const log = (t: PartyTreasury, meta: EntryMeta, e: Omit<LedgerEntry, keyof EntryMeta>): LedgerEntry[] => [...t.ledger, { ...meta, ...e }];
const negate = (c: Currency): Currency => Object.fromEntries(COINS.map((k) => [k, -(c[k] || 0)])) as unknown as Currency;
const has = (purse: Currency, c: Currency) => COINS.every((k) => (purse[k] || 0) >= (c[k] || 0));

export function depositCoins(t: PartyTreasury, coins: Currency, meta: EntryMeta, who?: string): PartyTreasury {
  return { ...t, currency: addCurrency(t.currency, coins), ledger: log(t, meta, { kind: "deposit", currency: coins, who }) };
}

/** Take coins out of the purse, coin by coin; null when the purse doesn't hold them. */
export function withdrawCoins(t: PartyTreasury, coins: Currency, meta: EntryMeta, who?: string): PartyTreasury | null {
  if (!has(t.currency, coins)) return null;
  return { ...t, currency: addCurrency(t.currency, negate(coins)), ledger: log(t, meta, { kind: "withdraw", currency: coins, who }) };
}

export function addLoot(t: PartyTreasury, item: PartyItem, meta: EntryMeta): PartyTreasury {
  const found = { ...item, foundIn: item.foundIn ?? meta.session };
  return { ...t, items: [...t.items, found], ledger: log(t, meta, { kind: "loot", item: found }) };
}

export function identifyItem(t: PartyTreasury, uid: string, meta: EntryMeta): PartyTreasury {
  const item = t.items.find((i) => i.uid === uid);
  if (!item?.unidentified) return t;
  const { unidentified: _, ...known } = item;
  return { ...t, items: t.items.map((i) => (i.uid === uid ? known : i)), ledger: log(t, meta, { kind: "identify", item: known }) };
}

/** Hand an item to a character: it leaves the treasury and is returned for their inventory. */
export function giveItem(t: PartyTreasury, uid: string, who: string, meta: EntryMeta): { treasury: PartyTreasury; item: PartyItem } | null {
  const item = t.items.find((i) => i.uid === uid);
  if (!item) return null;
  return { treasury: { ...t, items: t.items.filter((i) => i.uid !== uid), ledger: log(t, meta, { kind: "give", item, who }) }, item };
}

/** An item a character puts into the shared loot. */
export function takeItem(t: PartyTreasury, item: InventoryItem, who: string, meta: EntryMeta): PartyTreasury {
  const { equipped: _e, attuned: _a, ...loose } = item;
  return { ...t, items: [...t.items, loose], ledger: log(t, meta, { kind: "take", item: loose, who }) };
}

/**
 * Split the purse among characters (weights as in splitCurrency). The
 * remainder stays in the treasury; each payout is logged.
 */
export function splitToMembers(
  t: PartyTreasury,
  members: { name: string; weight: number }[],
  mode: "coins" | "value",
  meta: EntryMeta,
): { treasury: PartyTreasury; payouts: Currency[] } {
  const { shares, remainder } = splitCurrency(t.currency, members.map((m) => m.weight), mode);
  let ledger = t.ledger;
  members.forEach((m, i) => {
    ledger = [...ledger, { ...meta, id: `${meta.id}-${i}`, kind: "split", who: m.name, currency: shares[i] }];
  });
  return { treasury: { ...t, currency: remainder, ledger }, payouts: shares };
}

/** The treasury with entry `e` reversed (purse and items only), or null when that's no longer possible. */
function reversed(t: PartyTreasury, e: LedgerEntry): Omit<PartyTreasury, "ledger"> | null {
  // shortcut: give, take and split also changed a character; reverse those with Take from / Give to, not here.
  if (t.ledger.some((x) => x.kind === "undo" && x.undoes === e.id)) return null;
  const inTreasury = !!e.item && t.items.some((i) => i.uid === e.item!.uid);
  switch (e.kind) {
    case "deposit":
      return has(t.currency, e.currency!) ? { currency: addCurrency(t.currency, negate(e.currency!)), items: t.items } : null;
    case "withdraw":
      return { currency: addCurrency(t.currency, e.currency!), items: t.items };
    case "loot":
      return inTreasury ? { currency: t.currency, items: t.items.filter((i) => i.uid !== e.item!.uid) } : null;
    case "identify":
      return inTreasury ? { currency: t.currency, items: t.items.map((i) => (i.uid === e.item!.uid ? { ...i, unidentified: true } : i)) } : null;
    default:
      return null;
  }
}

/** Whether `undoEntry` can reverse this entry now. */
export function canUndo(t: PartyTreasury, id: string): boolean {
  const e = t.ledger.find((x) => x.id === id);
  return !!e && reversed(t, e) !== null;
}

/** Reverse a deposit, withdrawal, loot or identify entry with a new "undo" entry; null when it can't be done now. */
export function undoEntry(t: PartyTreasury, id: string, meta: EntryMeta): PartyTreasury | null {
  const e = t.ledger.find((x) => x.id === id);
  const next = e && reversed(t, e);
  return next ? { ...next, ledger: log(t, meta, { kind: "undo", undoes: id, currency: e.currency, item: e.item }) } : null;
}

/** A treasury read from a file (hand edits, older versions): anything malformed is dropped or defaulted. */
export function cleanTreasury(raw: unknown): PartyTreasury {
  const t = (raw && typeof raw === "object" ? raw : {}) as Partial<PartyTreasury>;
  const coins = (c: unknown): Currency => {
    const o = (c && typeof c === "object" ? c : {}) as Record<string, unknown>;
    return Object.fromEntries(COINS.map((k) => [k, Math.max(0, Math.floor(Number(o[k]) || 0))])) as unknown as Currency;
  };
  const isItem = (i: unknown): i is PartyItem => !!i && typeof i === "object" && typeof (i as PartyItem).uid === "string" && typeof (i as PartyItem).id === "string";
  return {
    currency: coins(t.currency),
    items: Array.isArray(t.items) ? t.items.filter(isItem).map((i) => ({ ...i, quantity: Math.max(1, Number(i.quantity) || 1) })) : [],
    ledger: Array.isArray(t.ledger) ? t.ledger.filter((e): e is LedgerEntry => !!e && typeof e === "object" && typeof (e as LedgerEntry).id === "string" && typeof (e as LedgerEntry).kind === "string") : [],
  };
}
