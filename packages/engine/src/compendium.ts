/**
 * Compendium filters and the rules glossary.
 *
 * Facets are read from the setters content actually uses (checked against the
 * SRD and the community content): spells `level`, `school`, `isRitual`,
 * `isConcentration` and classes in `<supports>`; magic items `rarity`,
 * `attunement` (with an optional `addition`, "by a Wizard"), `type`,
 * `category`; creatures a `challenge` setter (Companion) or "CR x" in a text
 * stat block (Information).
 */
import { itemCost } from "./currency.js";
import { challengeValue, normalizeChallenge } from "./encounters.js";
import { supersededIn2024 } from "./editions.js";
import { ABILITIES, ABILITY_ABBR, getSetter, getSetters, type Ability, type ElementDef } from "./model.js";
import type { ContentRegistry } from "./registry.js";
import type { RulesEdition } from "./editions.js";

export interface CompendiumFacets {
  /** Spell level, 0 = cantrip. */
  level?: number;
  school?: string;
  /** Spells: the `<supports>` entries (class names among them). */
  classes?: string[];
  ritual?: boolean;
  concentration?: boolean;
  rarity?: string;
  attunement?: boolean;
  /** "by a Wizard" and the like, when attunement is limited. */
  attunementBy?: string;
  itemType?: string;
  category?: string;
  /** In gold pieces. */
  cost?: number;
  weight?: number;
  /** Challenge rating as written ("1/4", "5"). */
  challenge?: string;
  /** Backgrounds (2024 rules): the ability scores the background can increase. */
  abilities?: Ability[];
}

const ABBR_TO_ABILITY = new Map(ABILITIES.map((a) => [ABILITY_ABBR[a].toUpperCase(), a]));

/**
 * The ability scores a 2024 background can increase. Community content grants
 * them as `ID_INTERNAL_ABILITY_SCORE_IMPROVEMENT_COMBINATION_INT_WIS_CHA` (some
 * ids carry a trailing "_" or a suffix); a background without such a grant
 * (2014 backgrounds, the custom background) returns none.
 */
export function backgroundAbilities(el: ElementDef): Ability[] {
  const out = new Set<Ability>();
  for (const r of el.rules) {
    if (r.kind !== "grant") continue;
    const m = /ABILITY_SCORE_IMPROVEMENT_COMBINATION_([A-Z_]+)/.exec(r.id);
    if (!m) continue;
    for (const part of m[1].split("_")) {
      const a = ABBR_TO_ABILITY.get(part);
      if (a) out.add(a);
    }
  }
  return ABILITIES.filter((a) => out.has(a));
}

const gp = (el: ElementDef) => {
  const cp = itemCost(el);
  return cp === undefined ? undefined : cp / 100;
};
const yes = (v: string | undefined) => v?.trim().toLowerCase() === "true";
const num = (v: string | undefined) => {
  const n = parseFloat(v ?? "");
  return Number.isFinite(n) ? n : undefined;
};

export function compendiumFacets(el: ElementDef): CompendiumFacets {
  switch (el.type) {
    case "Spell":
      return {
        level: num(getSetter(el, "level")),
        school: getSetter(el, "school"),
        classes: el.supports.map((s) => s.trim()).filter(Boolean),
        ritual: yes(getSetter(el, "isRitual")),
        concentration: yes(getSetter(el, "isConcentration")),
      };
    case "Magic Item": {
      const att = getSetters(el, "attunement")[0];
      return {
        rarity: getSetter(el, "rarity"),
        attunement: yes(att?.value),
        attunementBy: yes(att?.value) ? att?.attrs.addition : undefined,
        itemType: getSetter(el, "type"),
        category: getSetter(el, "category"),
        cost: gp(el),
        weight: num(getSetter(el, "weight")),
      };
    }
    case "Item":
    case "Weapon":
    case "Armor":
      return { category: getSetter(el, "category"), cost: gp(el), weight: num(getSetter(el, "weight")) };
    case "Companion":
    case "Information": {
      const cr = getSetter(el, "challenge") ?? /\bCR\s*([\d/]+)/.exec(el.description.replace(/<[^>]+>/g, " "))?.[1];
      const challenge = cr ? normalizeChallenge(cr) : "";
      return challenge ? { challenge } : {};
    }
    case "Background": {
      const abilities = backgroundAbilities(el);
      return abilities.length ? { abilities } : {};
    }
    default:
      return {};
  }
}

/** Plain, serializable filter (kept per type in the UI). Unset fields don't filter. */
export interface CompendiumFilter {
  query?: string;
  levelMin?: number;
  levelMax?: number;
  school?: string;
  className?: string;
  ritual?: boolean;
  concentration?: boolean;
  rarity?: string;
  attunement?: boolean;
  category?: string;
  crMin?: string;
  crMax?: string;
  /** Backgrounds that can increase this ability score. */
  ability?: Ability;
}

export function matchesFilter(el: ElementDef, f: CompendiumFilter, facets = compendiumFacets(el)): boolean {
  const q = f.query?.trim().toLowerCase();
  if (q && !el.name.toLowerCase().includes(q)) return false;
  if (f.levelMin !== undefined && !(facets.level !== undefined && facets.level >= f.levelMin)) return false;
  if (f.levelMax !== undefined && !(facets.level !== undefined && facets.level <= f.levelMax)) return false;
  if (f.school && facets.school?.toLowerCase() !== f.school.toLowerCase()) return false;
  if (f.className && !facets.classes?.some((c) => c.toLowerCase() === f.className!.toLowerCase())) return false;
  if (f.ritual !== undefined && !!facets.ritual !== f.ritual) return false;
  if (f.concentration !== undefined && !!facets.concentration !== f.concentration) return false;
  if (f.rarity && facets.rarity?.toLowerCase() !== f.rarity.toLowerCase()) return false;
  if (f.attunement !== undefined && !!facets.attunement !== f.attunement) return false;
  if (f.category && facets.category?.toLowerCase() !== f.category.toLowerCase()) return false;
  if (f.ability && !facets.abilities?.includes(f.ability)) return false;
  if (f.crMin || f.crMax) {
    if (!facets.challenge) return false;
    const cr = challengeValue(facets.challenge);
    if (f.crMin && cr < challengeValue(f.crMin)) return false;
    if (f.crMax && cr > challengeValue(f.crMax)) return false;
  }
  return true;
}

export function filterElements(elements: ElementDef[], f: CompendiumFilter): ElementDef[] {
  return elements.filter((el) => matchesFilter(el, f));
}

/** The distinct values of one facet among elements, sorted, for filter selects. */
export function facetValues(elements: ElementDef[], key: "school" | "rarity" | "category" | "itemType"): string[] {
  const out = new Set<string>();
  for (const el of elements) {
    const v = compendiumFacets(el)[key];
    if (v) out.add(v);
  }
  return [...out].sort((a, b) => a.localeCompare(b));
}

// ---------------------------------------------------------------------------
// Glossary

/** Element types the glossary looks in. Aurora's `Condition` type is damage resistances, so it is not one of them. */
export const GLOSSARY_TYPES = ["Rule", "Weapon Property", "Information"];

/**
 * The rules text for a term (a condition, a weapon property, a rule), by name,
 * ignoring case. With both a 2014 and a 2024 version loaded, the one for the
 * character's rules wins.
 */
export function glossaryEntry(registry: ContentRegistry, term: string, rules: RulesEdition = "2024"): ElementDef | undefined {
  const t = term.trim().toLowerCase();
  if (!t) return undefined;
  const found = GLOSSARY_TYPES.flatMap((type) => registry.ofType(type).filter((el) => el.name.toLowerCase() === t));
  if (found.length < 2) return found[0];
  const legacy = (el: ElementDef) => supersededIn2024(registry, el);
  return found.find((el) => (rules === "2024" ? !legacy(el) : legacy(el))) ?? found[0];
}
