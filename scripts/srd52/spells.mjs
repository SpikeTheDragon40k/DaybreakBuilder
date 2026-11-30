/**
 * SRD 5.2.1 spells (2024 rules). Game data (ids, level, school, time, range,
 * components, duration, class lists) comes from spell-data.json, extracted
 * from the community 2024 content by extract-spell-data.mjs. The text is the
 * condensed SRD 5.1 description with a 2024-style heading.
 *
 * shortcut: where the 2024 rules changed a spell's effect, the text can still
 * describe the 2014 version; rewrite those descriptions in a later pass.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { element, esc, repoRoot } from "../lib/content.mjs";
import { SOURCE } from "./common.mjs";

const CLASSES = new Set(["Bard", "Cleric", "Druid", "Paladin", "Ranger", "Sorcerer", "Warlock", "Wizard"]);

function srd51Descriptions() {
  const xml = readFileSync(join(repoRoot, "content/srd/spells.xml"), "utf8");
  const out = new Map();
  for (const [, id, body] of xml.matchAll(/<element name="[^"]+" type="Spell"[^>]*id="([^"]+)">([\s\S]*?)<\/element>/g)) {
    const setters = [...body.matchAll(/<set name="([^"]+)"[^>]*>([^<]*)<\/set>/g)].map(([, k, v]) => [k, v]);
    out.set(id, { description: /<description>([\s\S]*?)<\/description>/.exec(body)?.[1] ?? "", setters });
  }
  return out;
}

/** Spells new to the SRD with the 2024 rules (not in SRD 5.1), with text of our own. */
const NEW_SPELLS = [
  {
    name: "Ray of Sickness",
    id: "ID_WOTC_PHB24_SPELL_RAY_OF_SICKNESS",
    supports: ["Sorcerer", "Wizard", "Damaging Spell", "Ranged", "Spell Attack"],
    setters: [["level", "1"], ["school", "Necromancy"], ["time", "Action"], ["range", "60 feet"], ["hasVerbalComponent", "true"], ["hasSomaticComponent", "true"], ["duration", "Instantaneous"]],
    text: "Make a ranged spell attack. On a hit, the target takes 2d8 Poison damage and has the Poisoned condition until the end of your next turn. Higher levels: +1d8 per slot level above 1.",
  },
];

export function spells() {
  const data = JSON.parse(readFileSync(join(repoRoot, "scripts/srd52/spell-data.json"), "utf8"));
  const text = srd51Descriptions();
  const extra = NEW_SPELLS.map((s) =>
    element({ name: s.name, type: "Spell", source: SOURCE, id: s.id, supports: s.supports, description: `<p><em>Level 1 Necromancy (Sorcerer, Wizard)</em></p><p>${esc(s.text)}</p>`, setters: s.setters }),
  );
  return [...extra, ...data.map((s) => {
    const level = Number(s.setters.find(([k]) => k === "level")?.[1] ?? 0);
    const school = s.setters.find(([k]) => k === "school")?.[1] ?? "";
    const classes = s.supports.filter((c) => CLASSES.has(c));
    const heading = `${level === 0 ? `${school} Cantrip` : `Level ${level} ${school}`}${classes.length ? ` (${classes.join(", ")})` : ""}`;
    const old = text.get(s.srd51Id) ?? { description: "", setters: [] };
    // The community data misses a few setters (Shield has no casting time): fall back to SRD 5.1's.
    const setters = [...s.setters, ...old.setters.filter(([k]) => !s.setters.some(([n]) => n === k))];
    const body = old.description.replace(/^<p><em>[^<]*<\/em><\/p>/, "");
    return element({
      name: s.name,
      type: "Spell",
      source: SOURCE,
      id: s.id,
      supports: s.supports,
      description: `<p><em>${esc(heading)}</em></p>${body}`,
      setters,
    });
  })];
}
