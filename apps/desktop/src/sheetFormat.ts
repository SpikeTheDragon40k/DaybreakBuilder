import { formatModifier, type StatPart } from "@daybreakbuilder/engine";

/** A stat's breakdown as a tooltip: one "source: +n" line per part. */
export const tip = (parts: StatPart[]) => parts.map((p) => `${p.source}: ${formatModifier(p.value)}`).join("\n");
