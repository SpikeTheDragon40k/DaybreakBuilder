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
import { species2a } from "./srd52/species.mjs";
import { originFeats } from "./srd52/feats.mjs";
import { backgrounds2a } from "./srd52/backgrounds.mjs";

const out = (name) => join(repoRoot, "content", "srd52", name);

writeElementsFile(out("rules.xml"), FILE_INFO("SRD 5.2.1: Rules", "The source, and the 2024 conditions and weapon masteries, condensed, for the glossary."), [sourceElement(), ...glossary()]);
writeElementsFile(out("species.xml"), FILE_INFO("SRD 5.2.1: Species", "Dwarf, Goliath, Halfling, Human and Orc (more to come)."), species2a());
writeElementsFile(out("feats.xml"), FILE_INFO("SRD 5.2.1: Feats", "Origin feats (more to come)."), originFeats());
writeElementsFile(out("backgrounds.xml"), FILE_INFO("SRD 5.2.1: Backgrounds", "Criminal and Soldier (more to come)."), backgrounds2a());
