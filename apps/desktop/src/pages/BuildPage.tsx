import { currencyValue, formatPrice } from "@daybreakbuilder/engine";
import { PortraitButton } from "../components/Portrait";
import { StartingWealthCard } from "../components/StartingWealthCard";
import { useCharacter } from "../state/app";
import { AbilityEditor } from "./build/AbilityEditor";
import { ChoicesPanel } from "./build/ChoicesPanel";
import { DetailsPanel } from "./build/DetailsPanel";
import { LevelPanel } from "./build/LevelPanel";

export function BuildPage() {
  const { character, sheet, update, resolved } = useCharacter();
  // Choices the 2024 rules add to an older background (content/core/background-ability-scores.xml).
  const open2024 = resolved.selections.some((p) => /\(2024 rules\)$/.test(p.rule.name) && p.chosen.some((c) => c === null));
  const gold = currencyValue(character.state.currency);
  return (
    <div className="build-page">
      <div className="build-header">
        <PortraitButton
          src={character.state.portrait}
          name={character.state.name}
          size={72}
          onChange={(src) => update((d) => void (d.portrait = src))}
          tokenColor={character.state.tokenColor}
          onTokenColor={(color) => update((d) => void (d.tokenColor = color))}
        />
        <div className="build-title">
          <input
            className="name-input"
            value={character.state.name}
            aria-label="Character name"
            onChange={(e) => update((d) => void (d.name = e.target.value))}
          />
          <span className="muted">{[sheet.race, sheet.subrace, sheet.classSummary, sheet.background, gold > 0 && formatPrice(gold)].filter(Boolean).join(" · ")}</span>
        </div>
      </div>
      {sheet.warnings.length > 0 && (
        <ul className="warnings">
          {sheet.warnings.slice(0, 8).map((w) => (
            <li key={w}>{w}</li>
          ))}
          {sheet.warnings.length > 8 && <li className="muted">…and {sheet.warnings.length - 8} more</li>}
        </ul>
      )}
      {open2024 && (
        <div className="callout">
          <strong>New choices from the 2024 rules.</strong> Under the 2024 rules your background gives your ability score
          increases and an Origin feat, and your species no longer does. Make the choices marked “(2024 rules)” below to get
          your ability scores back up. To keep the 2014 rules instead, switch this character to <em>2014 rules</em> in Choices.
        </div>
      )}
      {character.state.levels[0] && <StartingWealthCard onBuildPage />}
      <div className="build-columns">
        <div className="col">
          <LevelPanel />
          <AbilityEditor />
          <DetailsPanel />
        </div>
        <div className="col wide">
          <ChoicesPanel />
        </div>
      </div>
    </div>
  );
}
