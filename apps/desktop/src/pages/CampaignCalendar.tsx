import { addDays, calendarEntries, compareDates, customCalendar, formatGameDate, GREGORIAN, HARPTOS, parseGameDate, type CalendarDef, type Note } from "@daybreakbuilder/engine";
import { useMemo, useState } from "react";

/** What campaign.json keeps about the calendar. */
export interface CalendarSettings {
  kind: "gregorian" | "harptos" | "custom";
  /** Custom months as "Name: days" lines. */
  custom?: string;
  /** Today in the game, as written ("3 Mirtul 1492"). */
  current?: string;
}

export function calendarOf(s: CalendarSettings | undefined): CalendarDef {
  if (s?.kind === "gregorian") return GREGORIAN;
  if (s?.kind === "custom") return customCalendar(s.custom ?? "");
  return HARPTOS;
}

const KINDS: [CalendarSettings["kind"], string][] = [
  ["harptos", "Harptos (Forgotten Realms)"],
  ["gregorian", "Gregorian"],
  ["custom", "Custom"],
];

/** The campaign's in-game calendar: today's date, moving time on, and the dated notes as a timeline. */
export function CampaignCalendar({ settings, notes, onChange, onOpen }: { settings: CalendarSettings | undefined; notes: Note[]; onChange: (s: CalendarSettings) => void; onOpen: (path: string) => void }) {
  const s: CalendarSettings = settings ?? { kind: "harptos" };
  const cal = useMemo(() => calendarOf(s), [s.kind, s.custom]);
  const today = parseGameDate(cal, s.current);
  const [draft, setDraft] = useState(s.current ?? "");
  const [days, setDays] = useState("3");
  const entries = useMemo(() => calendarEntries(cal, notes), [cal, notes]);

  const advance = (n: number) => {
    if (!today) return;
    const next = formatGameDate(cal, addDays(cal, today, n));
    setDraft(next);
    onChange({ ...s, current: next });
  };

  // Group the timeline by month; entries before today are dimmed.
  const groups: { label: string; items: (typeof entries)[number][] }[] = [];
  for (const e of entries) {
    const label = cal.months[e.date.month]?.festival ? `${e.date.year}` : `${cal.months[e.date.month]?.name} ${e.date.year}`;
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(e);
    else groups.push({ label, items: [e] });
  }

  return (
    <div className="campaign-calendar">
      <section className="panel">
        <div className="row wrap">
          <label>
            Calendar{" "}
            <select value={s.kind} onChange={(e) => onChange({ ...s, kind: e.target.value as CalendarSettings["kind"] })}>
              {KINDS.map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="grow">
            Today in the game{" "}
            <input
              value={draft}
              placeholder={formatGameDate(cal, { year: s.kind === "gregorian" ? 2024 : 1492, month: 0, day: 1 })}
              aria-invalid={!!draft && !parseGameDate(cal, draft)}
              onChange={(e) => {
                setDraft(e.target.value);
                if (parseGameDate(cal, e.target.value)) onChange({ ...s, current: e.target.value });
              }}
            />
          </label>
          {draft && !parseGameDate(cal, draft) && <span className="error-text small">Not a date in this calendar.</span>}
        </div>
        {today && (
          <div className="row wrap calendar-advance">
            <span className="muted small">Move time on:</span>
            {[1, 7, 30].map((n) => (
              <button key={n} className="small" onClick={() => advance(n)}>
                +{n} day{n > 1 ? "s" : ""}
              </button>
            ))}
            <input type="number" min={1} value={days} onChange={(e) => setDays(e.target.value)} aria-label="Days to advance" className="tiny-number" />
            <button className="small" disabled={!(Number(days) > 0)} onClick={() => advance(Number(days))}>
              Advance
            </button>
          </div>
        )}
        {s.kind === "custom" && (
          <label className="block">
            Months, one per line as <code>Name: days</code> (add <code>festival</code> for a named single day)
            <textarea rows={6} value={s.custom ?? ""} onChange={(e) => onChange({ ...s, custom: e.target.value })} placeholder={"Frostmoon: 30\nThe Long Night: 1 festival\nThawmoon: 30"} />
          </label>
        )}
        <p className="muted small">
          Notes show here with <code>in_game_date</code> in their front matter (sessions have it as their in-game date), spans with <code>in_game_end</code> too, and quests with a{" "}
          <code>deadline</code>.
        </p>
      </section>

      {entries.length === 0 ? (
        <p className="muted">No dated notes yet.</p>
      ) : (
        <ol className="plain calendar-timeline">
          {groups.map((g) => (
            <li key={g.label}>
              <h3>{g.label}</h3>
              <ul className="plain">
                {g.items.map((e, i) => {
                  const past = today ? compareDates(cal, e.end ?? e.date, today) < 0 : false;
                  return (
                    <li key={`${e.path}-${e.kind}-${i}`} className={`calendar-entry ${e.kind} ${past ? "past" : ""}`}>
                      <span className="calendar-date">
                        {formatGameDate(cal, e.date)}
                        {e.end && ` – ${formatGameDate(cal, e.end)}`}
                      </span>
                      <button className="link" onClick={() => onOpen(e.path)}>
                        {e.title}
                      </button>
                      <span className="muted small">{e.kind === "deadline" ? "deadline" : e.kind === "session" ? "session" : ""}</span>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
