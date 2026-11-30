/**
 * Level-up helpers: add a level to a character and summarize what changed.
 * Pure functions; the app's level-up dialog edits a copy of the character and
 * writes it back in one step.
 */
import type { CharacterState } from "./character.js";
import { levelWhenGained, type ResolvedCharacter, type SelectionPoint } from "./resolver.js";
import type { CharacterSheet } from "./sheet.js";

/** A copy of the character with one more level in `classId`; `roll` is the hit die roll when hit points are rolled. */
export function withNewLevel(state: CharacterState, classId: string, roll?: number): CharacterState {
  const next = structuredClone(state);
  next.levels.push(classId);
  if (roll !== undefined && next.hitPoints.method === "rolled") next.hitPoints.rolls[next.levels.length] = roll;
  return next;
}

/** Choices that come with character level `level` (open or already filled by a default). */
export function choicesAtLevel(rc: ResolvedCharacter, level: number): SelectionPoint[] {
  return rc.selections.filter((p) => p.rule.type !== "Class" && levelWhenGained(rc, p) === level);
}

export interface SheetChange {
  label: string;
  before: string;
  after: string;
}

export interface SheetDiff {
  changes: SheetChange[];
  /** Features on the new sheet that weren't on the old one. */
  newFeatures: { id: string; name: string; text: string }[];
}

const slots = (s: number[]) => s.map((n, i) => (n ? `${i + 1}:${n}` : "")).filter(Boolean).join(" ") || "none";

/** What changed between two sheets of the same character, for the level-up summary. */
export function sheetDiff(before: CharacterSheet, after: CharacterSheet): SheetDiff {
  const changes: SheetChange[] = [];
  const add = (label: string, a: string | number | undefined, b: string | number | undefined) => {
    if (String(a ?? "") !== String(b ?? "")) changes.push({ label, before: String(a ?? "—"), after: String(b ?? "—") });
  };
  add("Level", before.level, after.level);
  add("Class", before.classSummary, after.classSummary);
  add("Hit points", before.maxHp, after.maxHp);
  add("Hit dice", before.hitDice, after.hitDice);
  add("Proficiency bonus", `+${before.proficiencyBonus}`, `+${after.proficiencyBonus}`);
  add("Armor class", before.armorClass, after.armorClass);
  for (const c of after.spellcasting) {
    const old = before.spellcasting.find((x) => x.name === c.name);
    add(`${c.name} spell slots`, old ? slots(old.slots) : "none", slots(c.slots));
    add(`${c.name} cantrips known`, old?.cantripsKnown, c.cantripsKnown);
    add(`${c.name} spells known`, old?.spellsKnown, c.spellsKnown);
    add(`${c.name} spells prepared`, old?.prepareCount, c.prepareCount);
  }
  add(
    "Multiclass spell slots",
    before.multiclassSpellcasting ? slots(before.multiclassSpellcasting.slots) : undefined,
    after.multiclassSpellcasting ? slots(after.multiclassSpellcasting.slots) : undefined,
  );
  const had = new Set(before.features.map((f) => f.id));
  const newFeatures = after.features.filter((f) => !had.has(f.id)).map((f) => ({ id: f.id, name: f.name, text: f.text }));
  return { changes, newFeatures };
}
