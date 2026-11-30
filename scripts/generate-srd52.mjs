#!/usr/bin/env node
/**
 * Generates content/srd52/*.xml: the System Reference Document 5.2.1 (2024
 * rules, CC-BY-4.0) as Aurora-format content. Element ids match the community
 * 2024 content (SpikeTheDragon40k/elements, branch dnd-2024) so characters stay
 * valid when the full books are loaded. Built in stages; see docs/plan-2.1.md.
 *
 * Run: node scripts/generate-srd52.mjs
 */
import { join } from "node:path";
import { repoRoot, writeElementsFile } from "./lib/content.mjs";
import { FILE_INFO } from "./srd52/common.mjs";
import { glossary, sourceElement } from "./srd52/rules.mjs";
import { species2a, species2b } from "./srd52/species.mjs";
import { magicInitiate, originFeats } from "./srd52/feats.mjs";
import { backgrounds } from "./srd52/backgrounds.mjs";
import { spells } from "./srd52/spells.mjs";

const out = (name) => join(repoRoot, "content", "srd52", name);

writeElementsFile(out("rules.xml"), FILE_INFO("SRD 5.2.1: Rules", "The source, and the 2024 conditions and weapon masteries, condensed, for the glossary."), [sourceElement(), ...glossary()]);
writeElementsFile(out("species.xml"), FILE_INFO("SRD 5.2.1: Species", "The nine SRD species."), [...species2a(), ...species2b()]);
writeElementsFile(out("feats.xml"), FILE_INFO("SRD 5.2.1: Feats", "Origin feats (more to come)."), [...originFeats(), ...magicInitiate()]);
writeElementsFile(out("backgrounds.xml"), FILE_INFO("SRD 5.2.1: Backgrounds", "Acolyte, Criminal, Sage and Soldier."), backgrounds());
writeElementsFile(out("spells.xml"), FILE_INFO("SRD 5.2.1: Spells", "The SRD spells under the 2024 rules."), spells());
