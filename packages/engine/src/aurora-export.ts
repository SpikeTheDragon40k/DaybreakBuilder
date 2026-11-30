/**
 * Export to Aurora Builder character files (*.dnd5e), the reverse of
 * aurora-import.ts. The build is written as Aurora's tree, built from the
 * resolved character: a granted element is `<element type name id>`, a choice
 * is `<element type name requiredLevel number registered>` holding the chosen
 * element's own tree. The importer rebuilds the same selection paths from it.
 */
import type { CharacterState, EquipSlot } from "./character.js";
import { ABILITIES } from "./model.js";
import { levelOf, type ResolvedCharacter, type ResolvedNode, type SelectionPoint } from "./resolver.js";
import { escapeAttr, escapeText } from "./xml.js";

const AVERAGE_HP_OPTION = "ID_INTERNAL_OPTION_ALLOW_AVERAGE_HP";

const LOCATION: Record<EquipSlot, string> = { armor: "Armor", main: "Primary Hand", offhand: "Secondary Hand", worn: "" };

const attrs = (o: Record<string, string | number | undefined>) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => ` ${k}="${escapeAttr(String(v))}"`)
    .join("");
const tag = (name: string, value: string | number) => `<${name}>${escapeText(String(value))}</${name}>`;

/** The element's tree under a node: what it was granted and what was chosen for it. */
function inner(node: ResolvedNode, indent: string): string {
  const out: string[] = [];
  for (const child of node.children) {
    if (child.via.kind === "grant") out.push(element(child, indent, { type: child.element.type, name: child.element.name, id: child.element.id }));
  }
  for (const point of node.selections) out.push(...selection(point, node, indent));
  return out.join("");
}

function element(node: ResolvedNode, indent: string, a: Record<string, string | number | undefined>): string {
  const body = inner(node, `${indent}\t`);
  return body ? `${indent}<element${attrs(a)}>\n${body}${indent}</element>\n` : `${indent}<element${attrs(a)} />\n`;
}

function selection(point: SelectionPoint, owner: ResolvedNode, indent: string): string[] {
  const { rule } = point;
  if (rule.type === "Class" || rule.type === "Multiclass") return []; // written with the levels
  return point.chosen.flatMap((id, slot) => {
    if (!id) return [];
    const a = { type: rule.type, name: rule.name, requiredLevel: rule.level, number: point.chosen.length > 1 ? slot + 1 : undefined, registered: id };
    if (rule.type === "List") return [`${indent}<element${attrs({ ...a, isList: "true" })} />\n`];
    const chosen = owner.children.find((c) => c.via.kind === "select" && c.via.point.key === point.key && c.via.slot === slot);
    return [chosen ? element(chosen, indent, a) : `${indent}<element${attrs(a)} />\n`];
  });
}

/** Aurora keeps rolled hit points per class (index = class level - 1), on the level where the class starts. */
function hpRolls(state: CharacterState, classId: string): string | undefined {
  if (state.hitPoints.method !== "rolled") return undefined;
  const rolls: number[] = [];
  state.levels.forEach((cls, i) => {
    if (cls === classId) rolls.push(state.hitPoints.rolls[i + 1] ?? 0);
  });
  return rolls.join(",");
}

export function exportAuroraCharacter(rc: ResolvedCharacter, appVersion = ""): string {
  const { state } = rc;
  const levels = rc.nodes.filter((n) => !n.parent && n.element.type === "Level").sort((a, b) => levelOf(a.element) - levelOf(b.element));
  const options = rc.nodes.filter((n) => !n.parent && n.element.type === "Option");
  const mainClass = state.levels[0] ?? "";
  const t = "\t\t\t";

  const els: string[] = [];
  for (const opt of options) {
    // The importer reads this option as "average hit points", so it only goes in when they are.
    if (opt.element.id === AVERAGE_HP_OPTION && state.hitPoints.method === "rolled") continue;
    els.push(element(opt, t, { type: "Option", name: opt.element.name, id: opt.element.id }));
  }
  if (state.hitPoints.method === "average" && !options.some((o) => o.element.id === AVERAGE_HP_OPTION)) {
    els.push(`${t}<element${attrs({ type: "Option", name: "Average Hit Points", id: AVERAGE_HP_OPTION })} />\n`);
  }
  for (const lvNode of levels) {
    const lv = levelOf(lvNode.element);
    const classId = state.levels[lv - 1] ?? "";
    const startsClass = state.levels.indexOf(classId) === lv - 1;
    const cls = lvNode.children.find((c) => c.via.kind === "class");
    const a: Record<string, string | number | undefined> = { type: "Level", name: String(lv), id: lvNode.element.id };
    let classXml = "";
    if (cls && lv === 1) {
      classXml = element(cls, `${t}\t`, { type: "Class", name: "Class", requiredLevel: 1, registered: cls.element.id });
    } else if (cls) {
      Object.assign(a, { multiclass: "true", starting: "true", class: cls.element.id });
      classXml = element(cls, `${t}\t`, { type: "Multiclass", name: `Multiclass (Level ${lv})`, requiredLevel: lv, registered: cls.element.id });
    }
    if (startsClass) a.rndhp = hpRolls(state, classId);
    // Grants and choices of the level itself (race, background…), without the multiclass marker.
    const own = inner({ ...lvNode, children: lvNode.children.filter((c) => c.via.kind !== "class" && c.via.kind !== "root") }, `${t}\t`);
    const body = classXml + own;
    els.push(body ? `${t}<element${attrs(a)}>\n${body}${t}</element>\n` : `${t}<element${attrs(a)} />\n`);
  }

  const items = state.inventory
    .filter((i) => i.id)
    .map(
      (i, n) =>
        `\t\t\t<item${attrs({ identifier: `db-${n + 1}`, name: i.name || rc.registry.get(i.id)?.name || i.id, id: i.id, amount: i.quantity > 1 ? i.quantity : undefined })}>` +
        (i.equipped ? `<equipped${attrs({ location: LOCATION[i.equipped] })}>true</equipped>` : "") +
        (i.attuned ? tag("attunement", "true") : "") +
        `<details card="false">${tag("name", i.name ?? "")}${tag("notes", i.notes ?? "")}</details></item>\n`,
    )
    .join("");

  const d = state.details;
  const portrait = /^data:image\/[a-z]+;base64,(.*)$/.exec(state.portrait)?.[1];
  const c = state.currency;
  return `<?xml version="1.0" encoding="utf-8"?>
<character version="1.19.331" preview="false"${attrs({ generator: appVersion ? `DaybreakBuilder ${appVersion}` : undefined })}>
\t<display-properties favorite="false">${tag("name", state.name)}${tag("level", state.levels.length)}${portrait ? `<portrait>${tag("base64", portrait)}</portrait>` : ""}</display-properties>
\t<build>
\t\t<input>${tag("name", state.name)}${tag("gender", d.gender)}${tag("player-name", state.playerName)}${tag("experience", state.experience)}<currency>${tag("copper", c.cp)}${tag("silver", c.sp)}${tag("electrum", c.ep)}${tag("gold", c.gp)}${tag("platinum", c.pp)}</currency>${tag("backstory", d.backstory)}${tag("background-traits", d.traits)}${tag("background-ideals", d.ideals)}${tag("background-bonds", d.bonds)}${tag("background-flaws", d.flaws)}<organization>${tag("name", d.organization)}${tag("allies", d.allies)}</organization></input>
\t\t<appearance>${(["age", "height", "weight", "eyes", "skin", "hair"] as const).map((k) => tag(k, d[k])).join("")}</appearance>
\t\t<abilities>${ABILITIES.map((a) => tag(a, state.abilities[a])).join("")}</abilities>
\t\t<elements${attrs({ "level-count": state.levels.length })}>
${els.join("")}\t\t</elements>
\t\t<equipment>
${items}\t\t</equipment>
\t</build>
</character>
`;
}
