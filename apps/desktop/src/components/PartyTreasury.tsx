import {
  addCurrency,
  addLoot,
  canUndo,
  COINS,
  coinWeight,
  depositCoins,
  displayName,
  emptyCurrency,
  emptyTreasury,
  formatCurrency,
  giveItem,
  identifyItem,
  splitToMembers,
  takeItem,
  undoEntry,
  withdrawCoins,
  type CharacterState,
  type ContentRegistry,
  type Currency,
  type LedgerEntry,
  type PartyTreasury as Treasury,
} from "@daybreakbuilder/engine";
import { useMemo, useState } from "react";
import { newId } from "../state/app";
import type { PartyMember } from "../state/party";
import { Picker } from "./Picker";

const ITEM_TYPES = ["Item", "Weapon", "Armor", "Magic Item"];

interface Props {
  treasury: Treasury | undefined;
  members: PartyMember[];
  states: Record<string, CharacterState>;
  registry: ContentRegistry | undefined;
  onChange: (t: Treasury) => void;
  updateCharacter: (id: string, fn: (d: CharacterState) => void) => void;
}

/** The party's shared purse and loot: deposit and withdraw, split coins, hand out and take back items, with a ledger. */
export function PartyTreasury({ treasury, members, states, registry, onChange, updateCharacter }: Props) {
  const t = treasury ?? emptyTreasury();
  const [coins, setCoins] = useState<Currency>(emptyCurrency());
  const [foundIn, setFoundIn] = useState("");
  const [freeText, setFreeText] = useState("");
  const [picking, setPicking] = useState(false);
  const [present, setPresent] = useState<Record<string, number>>({});
  const [mode, setMode] = useState<"coins" | "value">("value");
  const [takeFrom, setTakeFrom] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const meta = () => ({ id: newId(), at: new Date().toISOString(), session: foundIn.trim() || undefined });
  const name = (item: { id: string; base?: string; name?: string; unidentified?: boolean }) => (registry ? displayName(registry, item, { gm: true }) : item.name || item.id);
  const anyCoins = COINS.some((k) => coins[k] > 0);
  const weightOf = (id: string) => present[id] ?? 1;

  const itemOptions = useMemo(
    () => (picking && registry ? ITEM_TYPES.flatMap((type) => registry.ofType(type)).map((element) => ({ element, available: true })) : []),
    [picking, registry],
  );

  const deposit = () => {
    onChange(depositCoins(t, coins, meta()));
    setCoins(emptyCurrency());
  };
  const withdraw = () => {
    const next = withdrawCoins(t, coins, meta());
    if (!next) return setMessage("The purse doesn't hold those coins.");
    onChange(next);
    setCoins(emptyCurrency());
  };
  const split = () => {
    const chosen = members.filter((m) => weightOf(m.id) > 0);
    if (!chosen.length) return;
    const r = splitToMembers(t, chosen.map((m) => ({ name: m.name, weight: weightOf(m.id) })), mode, meta());
    chosen.forEach((m, i) => updateCharacter(m.id, (d) => void (d.currency = addCurrency(d.currency, r.payouts[i]))));
    onChange(r.treasury);
    setMessage(`Split: ${chosen.map((m, i) => `${m.name} ${formatCurrency(r.payouts[i])}`).join("; ")}. Left in the purse: ${formatCurrency(r.treasury.currency)}.`);
  };
  const give = (uid: string, memberId: string) => {
    const m = members.find((x) => x.id === memberId);
    const r = m && giveItem(t, uid, m.name, meta());
    if (!m || !r) return;
    const { foundIn: _, ...item } = r.item;
    updateCharacter(m.id, (d) => void d.inventory.push({ ...item, uid: newId() }));
    onChange(r.treasury);
  };
  const take = (memberId: string, uid: string) => {
    const m = members.find((x) => x.id === memberId);
    const item = states[memberId]?.inventory.find((i) => i.uid === uid);
    if (!m || !item) return;
    updateCharacter(m.id, (d) => void (d.inventory = d.inventory.filter((i) => i.uid !== uid)));
    onChange(takeItem(t, { ...item, uid: newId() }, m.name, meta()));
    setTakeFrom("");
  };

  return (
    <section className="panel treasury">
      <div className="panel-header">
        <h2>Party treasury</h2>
        <span className="muted small">
          {formatCurrency(t.currency)} · {coinWeight(t.currency).toLocaleString(undefined, { maximumFractionDigits: 1 })} lb of coins
        </span>
      </div>

      <div className="row wrap treasury-coins">
        {[...COINS].reverse().map((k) => (
          <label key={k} className="coin-input">
            <input type="number" min={0} value={coins[k] || ""} placeholder="0" aria-label={k} onChange={(e) => setCoins({ ...coins, [k]: Math.max(0, Math.floor(e.target.valueAsNumber || 0)) })} />
            {k}
          </label>
        ))}
        <button className="small primary" disabled={!anyCoins} onClick={deposit}>
          Deposit
        </button>
        <button className="small" disabled={!anyCoins} onClick={withdraw}>
          Withdraw
        </button>
        <input className="grow" value={foundIn} onChange={(e) => setFoundIn(e.target.value)} placeholder="Session (optional), e.g. Session 3" aria-label="Session for new entries" />
      </div>

      {members.length > 0 && (
        <div className="treasury-split">
          <h3>Split coins</h3>
          <div className="row wrap">
            {members.map((m) => (
              <label key={m.id} className="split-member">
                <select value={weightOf(m.id)} aria-label={`${m.name}'s share`} onChange={(e) => setPresent({ ...present, [m.id]: Number(e.target.value) })}>
                  <option value={1}>full share</option>
                  <option value={0.5}>half share</option>
                  <option value={0}>absent</option>
                </select>
                {m.name}
              </label>
            ))}
            <select value={mode} onChange={(e) => setMode(e.target.value as "coins" | "value")} aria-label="How to split">
              <option value="value">by value (paid in gp, sp, cp)</option>
              <option value="coins">coin by coin</option>
            </select>
            <button className="small primary" disabled={!COINS.some((k) => t.currency[k] > 0)} onClick={split}>
              Split the purse
            </button>
          </div>
        </div>
      )}

      <h3>Loot</h3>
      {t.items.length === 0 ? (
        <p className="muted small">No loot yet.</p>
      ) : (
        <ul className="plain treasury-items">
          {t.items.map((item) => (
            <li key={item.uid} className="row wrap">
              <span className="grow">
                {item.quantity > 1 && `${item.quantity} × `}
                {name(item)}
                {item.unidentified && <span className="chip"> unidentified</span>}
                {item.foundIn && <span className="muted small"> · {item.foundIn}</span>}
              </span>
              {item.unidentified && (
                <button className="small" onClick={() => onChange(identifyItem(t, item.uid, meta()))} title="Players learn what it is">
                  Identify
                </button>
              )}
              {members.length > 0 && (
                <select value="" aria-label={`Give ${name(item)} to`} onChange={(e) => e.target.value && give(item.uid, e.target.value)}>
                  <option value="">Give to…</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="row wrap">
        <button className="small" disabled={!registry} onClick={() => setPicking(true)}>
          Add item…
        </button>
        <form
          className="row grow"
          onSubmit={(e) => {
            e.preventDefault();
            if (!freeText.trim()) return;
            onChange(addLoot(t, { uid: newId(), id: "", name: freeText.trim(), quantity: 1 }, meta()));
            setFreeText("");
          }}
        >
          <input className="grow" value={freeText} onChange={(e) => setFreeText(e.target.value)} placeholder="Or describe it: a silver chalice (25 gp)" aria-label="Loot description" />
          <button className="small" type="submit" disabled={!freeText.trim()}>
            Add
          </button>
        </form>
        {members.length > 0 && (
          <select value={takeFrom} onChange={(e) => setTakeFrom(e.target.value)} aria-label="Take an item from a character">
            <option value="">Take from…</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        )}
        {takeFrom && (
          <select value="" aria-label="Item to take" onChange={(e) => e.target.value && take(takeFrom, e.target.value)}>
            <option value="">Which item?</option>
            {(states[takeFrom]?.inventory ?? []).map((i) => (
              <option key={i.uid} value={i.uid}>
                {name(i)}
              </option>
            ))}
          </select>
        )}
      </div>
      {message && (
        <p className="ok-text small" role="status">
          {message}
        </p>
      )}

      {t.ledger.length > 0 && (
        <details className="treasury-ledger">
          <summary>Ledger ({t.ledger.length})</summary>
          <ul className="plain">
            {[...t.ledger].reverse().map((e) => (
              <li key={e.id} className="row wrap small">
                <span className="muted">{new Date(e.at).toLocaleDateString()}</span>
                <span className="grow">{describe(e, name)}</span>
                {e.session && <span className="muted">{e.session}</span>}
                {canUndo(t, e.id) && (
                  <button
                    className="link small"
                    onClick={() => {
                      const next = undoEntry(t, e.id, meta());
                      if (next) onChange(next);
                      else setMessage("Can't undo that now: the coins or item have already left the treasury.");
                    }}
                  >
                    Undo
                  </button>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      {picking && registry && (
        <Picker
          title="Add loot"
          options={itemOptions}
          current={null}
          registry={registry}
          allowClear={false}
          onPick={(id) => {
            const el = id ? registry.get(id) : undefined;
            if (el) onChange(addLoot(t, { uid: newId(), id: el.id, quantity: 1, ...(el.type === "Magic Item" ? { unidentified: true } : {}) }, meta()));
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </section>
  );
}

function describe(e: LedgerEntry, name: (i: NonNullable<LedgerEntry["item"]>) => string): string {
  const coins = e.currency ? formatCurrency(e.currency) : "";
  const item = e.item ? name({ ...e.item, unidentified: false }) : "";
  switch (e.kind) {
    case "deposit":
      return `Deposited ${coins}`;
    case "withdraw":
      return `Withdrew ${coins}`;
    case "loot":
      return `Found ${item}${e.item?.unidentified ? " (unidentified)" : ""}`;
    case "identify":
      return `Identified ${item}`;
    case "give":
      return `Gave ${item} to ${e.who}`;
    case "take":
      return `${e.who} put ${item} in the loot`;
    case "split":
      return `${e.who} got ${coins} from a split`;
    case "undo":
      return `Undid: ${coins || item}`;
  }
}
