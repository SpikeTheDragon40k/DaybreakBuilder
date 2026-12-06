import { ABILITIES, CHALLENGE_RATINGS, compendiumFacets, facetValues, featCategory, matchesFilter, type Ability, type CompendiumFilter, type ElementDef } from "@daybreakbuilder/engine";
import { useEffect, useMemo, useState } from "react";
import { ElementDetail } from "../components/ElementDetail";
import { settings } from "../platform";
import { useApp } from "../state/app";

const HIDDEN_TYPES = new Set(["Grants", "Level", "Support", "Ignore", "Multiclass", "Option"]);
const LIMIT = 300;
const FILTERS_KEY = "compendiumFilters";
const LEVELS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

type Saved = Record<string, CompendiumFilter>;

export function CompendiumPage() {
  const { content } = useApp();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  // Last filter per type, remembered between visits (settings.get/set already catch storage errors).
  const [saved, setSaved] = useState<Saved>(() => settings.get<Saved>(FILTERS_KEY, {}));
  const [selected, setSelected] = useState<ElementDef | null>(null);
  const registry = content?.registry;
  const filter = saved[type] ?? {};
  const setFilter = (patch: Partial<CompendiumFilter>) => setSaved((s) => ({ ...s, [type]: { ...s[type], ...patch } }));
  useEffect(() => settings.set(FILTERS_KEY, saved), [saved]);

  const types = useMemo(() => (registry ? registry.types().filter((t) => !HIDDEN_TYPES.has(t)) : []), [registry]);
  const ofType = useMemo(() => (registry && type ? registry.ofType(type).filter((el) => el.compendiumDisplay && el.source !== "Internal") : []), [registry, type]);

  const matches = useMemo(() => {
    if (!registry) return [];
    const q = query.trim().toLowerCase();
    if (!q && !type) return [];
    const pool = type ? ofType : types.flatMap((t) => registry.ofType(t)).filter((el) => el.compendiumDisplay && el.source !== "Internal");
    const out = pool.filter((el) => matchesFilter(el, { ...(type ? filter : {}), query: q }));
    out.sort((a, b) => {
      const ai = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bi = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return ai - bi || a.name.localeCompare(b.name);
    });
    return out;
  }, [registry, types, ofType, query, type, filter]);

  if (!registry) return <p className="muted">Loading content…</p>;
  const active = Object.values(filter).some((v) => v !== undefined && v !== "");
  const isCreature = type === "Companion" || type === "Information";
  const hasCr = isCreature && ofType.some((el) => compendiumFacets(el).challenge);
  const hasAbilities = type === "Background" && ofType.some((el) => compendiumFacets(el).abilities?.length);
  const select = (label: string, value: string | undefined, values: string[], set: (v: string | undefined) => void, show = (v: string) => v) => (
    <select value={value ?? ""} aria-label={label} onChange={(e) => set(e.target.value || undefined)}>
      <option value="">{label}: any</option>
      {values.map((v) => (
        <option key={v} value={v}>
          {show(v)}
        </option>
      ))}
    </select>
  );
  const yesNo = (label: string, value: boolean | undefined, set: (v: boolean | undefined) => void) => (
    <select value={value === undefined ? "" : String(value)} aria-label={label} onChange={(e) => set(e.target.value === "" ? undefined : e.target.value === "true")}>
      <option value="">{label}: any</option>
      <option value="true">{label}: yes</option>
      <option value="false">{label}: no</option>
    </select>
  );
  const levelLabel = (v: string) => (v === "0" ? "Cantrip" : `Level ${v}`);

  return (
    <div className="two-pane compendium">
      <section className="panel">
        <div className="row">
          <input type="search" placeholder="Search the compendium…" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Type">
            <option value="">All types</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t} ({registry.ofType(t).length})
              </option>
            ))}
          </select>
        </div>
        {(type === "Spell" || type === "Magic Item" || hasCr || hasAbilities) && (
          <div className="row wrap compendium-filters">
            {type === "Spell" && (
              <>
                {select("From", filter.levelMin?.toString(), LEVELS, (v) => setFilter({ levelMin: v === undefined ? undefined : Number(v) }), levelLabel)}
                {select("To", filter.levelMax?.toString(), LEVELS, (v) => setFilter({ levelMax: v === undefined ? undefined : Number(v) }), levelLabel)}
                {select("School", filter.school, facetValues(ofType, "school"), (school) => setFilter({ school }))}
                {select("Class", filter.className, [...new Set(registry.ofType("Class").map((c) => c.name))].sort(), (className) => setFilter({ className }))}
                {yesNo("Ritual", filter.ritual, (ritual) => setFilter({ ritual }))}
                {yesNo("Concentration", filter.concentration, (concentration) => setFilter({ concentration }))}
              </>
            )}
            {type === "Magic Item" && (
              <>
                {select("Rarity", filter.rarity, facetValues(ofType, "rarity"), (rarity) => setFilter({ rarity }))}
                {select("Category", filter.category, facetValues(ofType, "category"), (category) => setFilter({ category }))}
                {yesNo("Attunement", filter.attunement, (attunement) => setFilter({ attunement }))}
              </>
            )}
            {hasAbilities &&
              select(
                "Raises",
                filter.ability,
                ABILITIES.filter((a) => ofType.some((el) => compendiumFacets(el).abilities?.includes(a))),
                (v) => setFilter({ ability: v as Ability | undefined }),
                (v) => v.charAt(0).toUpperCase() + v.slice(1),
              )}
            {hasCr && (
              <>
                {select("CR from", filter.crMin, CHALLENGE_RATINGS, (crMin) => setFilter({ crMin }), (v) => `CR ${v}`)}
                {select("CR to", filter.crMax, CHALLENGE_RATINGS, (crMax) => setFilter({ crMax }), (v) => `CR ${v}`)}
              </>
            )}
            {active && (
              <button className="small ghost" onClick={() => setSaved((s) => ({ ...s, [type]: {} }))}>
                Clear filters
              </button>
            )}
          </div>
        )}
        {(query || type) && (
          <p className="muted small" role="status">
            {matches.length.toLocaleString()} result{matches.length === 1 ? "" : "s"}
            {matches.length > LIMIT && `, showing the first ${LIMIT}`}
          </p>
        )}
        <ul className="result-list">
          {matches.slice(0, LIMIT).map((el) => (
            <li key={el.id} className={selected?.id === el.id ? "selected" : ""} onClick={() => setSelected(el)}>
              <span className="grow">{el.name}</span>
              <span className="muted small">
                {el.type}
                {featCategory(el) ? ` (${featCategory(el)})` : ""} · {el.source}
              </span>
            </li>
          ))}
          {matches.length === 0 && <li className="muted">{query || type ? "No results." : `${registry.size.toLocaleString()} elements loaded. Search by name or pick a type.`}</li>}
        </ul>
      </section>
      <section className="panel">{selected ? <ElementDetail element={selected} registry={registry} /> : <p className="muted">Select an entry.</p>}</section>
    </div>
  );
}
