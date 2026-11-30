#!/usr/bin/env node
/**
 * One-off helper: reads the community 2024 spells (a local checkout at
 * fixtures/external/dnd-2024) and writes scripts/srd52/spell-data.json with the
 * game data of the SRD spells only (id, setters, class supports), no text.
 * The spell list is the SRD 5.1 one under its 2024 names.
 *
 * Run: node scripts/srd52/extract-spell-data.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "../lib/content.mjs";

/** SRD 5.1 name → 2024 SRD name, when the 2024 rules renamed it. */
const RENAMED = { Feeblemind: "Befuddlement" };
/** SRD name → the book name to find it by, when the ending alone doesn't match. */
const BOOK_NAME = { "Arcanist’s Magic Aura": "Nystul's Magic Aura", "Arcane Hand": "Bigby's Hand", "Arcane Sword": "Mordenkainen's Sword" };
const norm = (n) => n.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z]/g, "");
const forkXml = readFileSync(join(repoRoot, "fixtures/external/dnd-2024/core/players-handbook-2024/spells.xml"), "utf8");
const srdXml = readFileSync(join(repoRoot, "content/srd/spells.xml"), "utf8");

const fork = [...forkXml.matchAll(/<element name="([^"]+)" type="Spell"[^>]*id="([^"]+)">([\s\S]*?)<\/element>/g)].map(([, name, id, body]) => ({
  name,
  id,
  supports: (/<supports>([^<]*)<\/supports>/.exec(body)?.[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  setters: [...body.matchAll(/<set name="([^"]+)"[^>]*>([^<]*)<\/set>/g)].filter(([, k]) => k !== "keywords").map(([, k, v]) => [k, v]),
}));
const byName = new Map(fork.map((s) => [norm(s.name), s]));
const srd = [...srdXml.matchAll(/<element name="([^"]+)" type="Spell"[^>]*id="([^"]+)"/g)].map(([, name, id]) => ({ name, id }));

const out = [];
const missing = [];
for (const s of srd) {
  const want = norm(BOOK_NAME[s.name] ?? RENAMED[s.name] ?? s.name);
  // Books add a wizard's name ("Melf's Acid Arrow"); the SRD uses the plain one.
  const f = byName.get(want) ?? fork.find((x) => norm(x.name).endsWith(want));
  if (!f) missing.push(s.name);
  else out.push({ name: RENAMED[s.name] ?? s.name, srd51Id: s.id, id: f.id, supports: f.supports, setters: f.setters });
}
writeFileSync(join(repoRoot, "scripts/srd52/spell-data.json"), `${JSON.stringify(out, null, 1)}\n`);
console.log(`${out.length} spells written; not found: ${missing.join(", ") || "none"}`);
