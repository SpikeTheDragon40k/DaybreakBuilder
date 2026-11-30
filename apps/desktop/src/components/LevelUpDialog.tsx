import { buildSheet, choicesAtLevel, hitDieSize, maxLevel, resolveCharacter, sheetDiff, withNewLevel, type CharacterState } from "@daybreakbuilder/engine";
import { useMemo, useState } from "react";
import { SelectionRow } from "../pages/build/ChoicesPanel";
import { multiclassChoices } from "../pages/build/LevelPanel";
import { DraftCharacter, useCharacter } from "../state/app";

type Step = "class" | "hp" | "choices" | "summary";

/**
 * Level up step by step: class (or a multiclass), hit points, the choices the
 * new level brings, then a before/after summary. Edits a copy of the character;
 * *Level up* writes it in one step (one undo), *Cancel* leaves it unchanged.
 */
export function LevelUpDialog({ onClose }: { onClose: () => void }) {
  const { character, resolved, sheet, content, update } = useCharacter();
  const { registry } = content;
  const start = character.state;
  const level = start.levels.length + 1;
  const [step, setStep] = useState<Step>("class");
  const [classId, setClassId] = useState(start.levels[start.levels.length - 1] ?? "");
  const [roll, setRoll] = useState("");
  // The copy the choices step edits; rebuilt from scratch when the class or roll changes.
  const [draft, setDraft] = useState<CharacterState | null>(null);

  const taken = [...new Set(start.levels.filter(Boolean))];
  const multiclass = useMemo(() => multiclassChoices(registry, resolved, start), [registry, resolved, start]);
  const die = hitDieSize(registry.get(classId));
  const rolled = start.hitPoints.method === "rolled";
  const rollValue = Number(roll);
  const rollOk = !rolled || (Number.isInteger(rollValue) && rollValue >= 1 && rollValue <= die);

  const fresh = () => withNewLevel(start, classId, rolled ? rollValue : undefined);
  const current = draft ?? fresh();
  const draftResolved = useMemo(() => resolveCharacter(registry, current), [registry, current]);
  const diff = useMemo(() => sheetDiff(sheet, buildSheet(draftResolved)), [sheet, draftResolved]);
  const newChoices = choicesAtLevel(draftResolved, level);
  const open = newChoices.filter((p) => !p.rule.optional && p.chosen.some((c) => c === null)).length;

  if (start.levels.length >= (maxLevel(registry) || 20)) {
    return (
      <Shell title="Level up" onClose={onClose} footer={<button onClick={onClose}>Close</button>}>
        <p>This character is already at the highest level.</p>
      </Shell>
    );
  }

  const go = (next: Step) => {
    if (next === "choices" && !draft) setDraft(fresh());
    setStep(next);
  };
  const changeClass = (id: string) => {
    setClassId(id);
    setDraft(null);
  };

  const commit = () => {
    update((d) => Object.assign(d, structuredClone(current)));
    onClose();
  };

  const steps: Step[] = ["class", "hp", "choices", "summary"];
  const nav = (
    <>
      <span className="muted small">
        Step {steps.indexOf(step) + 1} of {steps.length}
      </span>
      <span className="spacer" />
      <button onClick={onClose}>Cancel</button>
      {step !== "class" && <button onClick={() => go(steps[steps.indexOf(step) - 1])}>Back</button>}
      {step === "summary" ? (
        <button className="primary" onClick={commit}>
          Level up
        </button>
      ) : (
        <button className="primary" disabled={!classId || (step === "hp" && !rollOk)} onClick={() => go(steps[steps.indexOf(step) + 1])}>
          Next
        </button>
      )}
    </>
  );

  return (
    <Shell title={`Level up to ${level}`} onClose={onClose} footer={nav}>
      {step === "class" && (
        <fieldset className="levelup-classes">
          <legend>Which class gains the level?</legend>
          {taken.map((id) => (
            <label key={id} className="radio-row">
              <input type="radio" name="levelup-class" checked={classId === id} onChange={() => changeClass(id)} />
              {registry.get(id)?.name ?? id} {start.levels.filter((x) => x === id).length + 1}
            </label>
          ))}
          {multiclass.map((o) => (
            <label key={o.element.id} className={`radio-row ${o.available ? "" : "muted"}`} title={o.reason}>
              <input type="radio" name="levelup-class" disabled={!o.available} checked={classId === o.element.id} onChange={() => changeClass(o.element.id)} />
              Multiclass: {o.element.name} 1{o.reason && <span className="small"> · {o.reason}</span>}
            </label>
          ))}
        </fieldset>
      )}

      {step === "hp" && (
        <div className="levelup-hp">
          {rolled ? (
            <label>
              Roll a d{die} and enter the result{" "}
              <input
                type="number"
                min={1}
                max={die}
                value={roll}
                autoFocus
                onChange={(e) => {
                  setRoll(e.target.value);
                  setDraft(null);
                }}
                aria-label={`Hit die roll (d${die})`}
              />
            </label>
          ) : (
            <p>
              Hit points use the fixed average: {Math.floor(die / 2) + 1} on a d{die}, plus your Constitution modifier. Switch to rolled hit points on the Build
              page to roll instead.
            </p>
          )}
        </div>
      )}

      {step === "choices" && (
        <DraftCharacter state={current} onChange={setDraft}>
          {newChoices.length === 0 ? (
            <p className="muted">No new choices at this level.</p>
          ) : (
            <div className="levelup-choices">
              {newChoices.map((p) => (
                <SelectionRow key={p.key} point={p} />
              ))}
            </div>
          )}
          {open > 0 && <p className="muted small">{open} choice{open > 1 ? "s" : ""} still open. You can also make them later on the Build page.</p>}
        </DraftCharacter>
      )}

      {step === "summary" && (
        <div className="levelup-summary">
          <table className="levelup-diff">
            <tbody>
              {diff.changes.map((c) => (
                <tr key={c.label}>
                  <th scope="row">{c.label}</th>
                  <td className="muted">{c.before}</td>
                  <td aria-hidden>→</td>
                  <td>
                    <strong>{c.after}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {diff.newFeatures.length > 0 && (
            <>
              <h3>New features</h3>
              <ul className="levelup-features">
                {diff.newFeatures.map((f) => (
                  <li key={f.id}>
                    <strong>{f.name}</strong>
                    {f.text && <span className="muted small"> · {f.text}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
          {open > 0 && <p className="callout small">{open} new choice{open > 1 ? "s are" : " is"} still open; they show on the Build page with a red dot.</p>}
        </div>
      )}
    </Shell>
  );
}

function Shell({ title, onClose, footer, children }: { title: string; onClose: () => void; footer: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal levelup" role="dialog" aria-label={title}>
        <header className="modal-header">
          <h2>{title}</h2>
          <button className="ghost" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>
        <div className="levelup-body">{children}</div>
        <footer className="modal-footer">{footer}</footer>
      </div>
    </div>
  );
}
