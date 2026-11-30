/**
 * In-game calendars and date arithmetic: Gregorian, Harptos (the Forgotten
 * Realms calendar) or a custom one. Festival days are one-day "months", so
 * every calendar is a list of months; a month may get extra days in leap years
 * (February) or exist only in them (Shieldmeet, 0 days + 1 in leap years).
 */
import { entryValue, type Note } from "./notes.js";

export interface CalendarMonth {
  name: string;
  days: number;
  /** Extra days in leap years. */
  leapDays?: number;
  /** A named single day between months (Harptos festivals). */
  festival?: boolean;
}

export interface CalendarDef {
  kind: "gregorian" | "harptos" | "custom";
  months: CalendarMonth[];
  /** "gregorian": every 4 years except centuries not divisible by 400; "every4": every 4 years; "none". */
  leap: "gregorian" | "every4" | "none";
}

export interface GameDate {
  year: number;
  /** Index into the calendar's months. */
  month: number;
  /** 1-based. */
  day: number;
}

const GREGORIAN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const GREGORIAN_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const GREGORIAN: CalendarDef = {
  kind: "gregorian",
  leap: "gregorian",
  months: GREGORIAN_MONTHS.map((name, i) => ({ name, days: GREGORIAN_DAYS[i], ...(i === 1 ? { leapDays: 1 } : {}) })),
};

const festival = (name: string, days = 1, leapDays?: number): CalendarMonth => ({ name, days, festival: true, ...(leapDays ? { leapDays } : {}) });
const month = (name: string): CalendarMonth => ({ name, days: 30 });

export const HARPTOS: CalendarDef = {
  kind: "harptos",
  leap: "every4",
  months: [
    month("Hammer"),
    festival("Midwinter"),
    month("Alturiak"),
    month("Ches"),
    month("Tarsakh"),
    festival("Greengrass"),
    month("Mirtul"),
    month("Kythorn"),
    month("Flamerule"),
    festival("Midsummer"),
    festival("Shieldmeet", 0, 1),
    month("Eleasis"),
    month("Eleint"),
    festival("Highharvestide"),
    month("Marpenoth"),
    month("Uktar"),
    festival("Feast of the Moon"),
    month("Nightal"),
  ],
};

/** A custom calendar from "Name: days" lines (a line ending in "festival" is a named single day). */
export function customCalendar(text: string): CalendarDef {
  const months = text
    .split("\n")
    .map((l) => /^\s*(.+?)\s*:\s*(\d+)\s*(festival)?\s*$/i.exec(l))
    .filter((m): m is RegExpExecArray => !!m && Number(m[2]) > 0)
    .map((m) => ({ name: m[1], days: Number(m[2]), ...(m[3] ? { festival: true } : {}) }));
  return { kind: "custom", leap: "none", months: months.length ? months : [{ name: "Month", days: 30 }] };
}

export function isLeapYear(cal: CalendarDef, year: number): boolean {
  if (cal.leap === "none") return false;
  if (cal.leap === "every4") return year % 4 === 0;
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(cal: CalendarDef, year: number, month: number): number {
  const m = cal.months[month];
  return m ? m.days + (isLeapYear(cal, year) ? (m.leapDays ?? 0) : 0) : 0;
}

export function daysInYear(cal: CalendarDef, year: number): number {
  return cal.months.reduce((n, _, i) => n + daysInMonth(cal, year, i), 0);
}

/** Days since day 1 of year 0 (negative before it), for comparing and adding. */
function ordinal(cal: CalendarDef, d: GameDate): number {
  let n = 0;
  if (d.year >= 0) for (let y = 0; y < d.year; y++) n += daysInYear(cal, y);
  else for (let y = d.year; y < 0; y++) n -= daysInYear(cal, y);
  for (let m = 0; m < d.month; m++) n += daysInMonth(cal, d.year, m);
  return n + d.day - 1;
}

function fromOrdinal(cal: CalendarDef, n: number): GameDate {
  let year = 0;
  while (n < 0) n += daysInYear(cal, --year);
  while (n >= daysInYear(cal, year)) n -= daysInYear(cal, year++);
  let month = 0;
  while (n >= daysInMonth(cal, year, month)) n -= daysInMonth(cal, year, month++);
  return { year, month, day: n + 1 };
}

export function addDays(cal: CalendarDef, d: GameDate, days: number): GameDate {
  return fromOrdinal(cal, ordinal(cal, d) + Math.trunc(days));
}

export function compareDates(cal: CalendarDef, a: GameDate, b: GameDate): number {
  return ordinal(cal, a) - ordinal(cal, b);
}

export function daysBetween(cal: CalendarDef, a: GameDate, b: GameDate): number {
  return ordinal(cal, b) - ordinal(cal, a);
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * "12 Mirtul 1492", "Mirtul 12, 1492", "Midwinter 1492", "1492-05-12" (month
 * number among the non-festival months). A year suffix ("1492 DR") is ignored.
 * Null when it isn't a valid date in this calendar.
 */
export function parseGameDate(cal: CalendarDef, text: string | undefined): GameDate | null {
  const t = (text ?? "").trim().replace(/\s+[A-Za-z]{1,4}\.?$/, "");
  if (!t) return null;
  let d: GameDate | null = null;
  const iso = /^(-?\d+)-(\d{1,2})-(\d{1,2})$/.exec(t);
  if (iso) {
    const regular = cal.months.map((m, i) => (m.festival ? -1 : i)).filter((i) => i >= 0);
    const month = regular[Number(iso[2]) - 1];
    if (month !== undefined) d = { year: Number(iso[1]), month, day: Number(iso[3]) };
  } else {
    const year = /(-?\d+)\s*$/.exec(t);
    const rest = year ? t.slice(0, year.index).replace(/,\s*$/, "").trim() : "";
    const day = /\b(\d{1,3})\b/.exec(rest);
    const name = norm(rest.replace(/\b\d{1,3}(st|nd|rd|th)?\b/, ""));
    const month = cal.months.findIndex((m) => norm(m.name) === name);
    if (year && month >= 0) d = { year: Number(year[1]), month, day: day ? Number(day[1]) : 1 };
  }
  if (!d || d.day < 1 || d.day > daysInMonth(cal, d.year, d.month)) return null;
  return d;
}

export function formatGameDate(cal: CalendarDef, d: GameDate): string {
  const m = cal.months[d.month];
  if (!m) return `${d.year}`;
  return m.festival && daysInMonth(cal, d.year, d.month) === 1 ? `${m.name} ${d.year}` : `${d.day} ${m.name} ${d.year}`;
}

// ---------------------------------------------------------------------------
// What happened when: the campaign's notes on the calendar

export interface CalendarEntry {
  date: GameDate;
  /** Last day, for spans (downtime, a journey). */
  end?: GameDate;
  kind: "session" | "event" | "deadline";
  title: string;
  path: string;
}

const frontValue = (n: Note, key: string): string | undefined => {
  const e = n.frontMatter.find((x) => x.key.toLowerCase() === key);
  const v = e ? entryValue(e) : null;
  return typeof v === "string" ? v : undefined;
};

/**
 * Notes with an in-game date (`in_game_date`, and `in_game_end` for a span) and
 * quests with a `deadline`, in date order. Dates this calendar can't read are
 * left out.
 */
export function calendarEntries(cal: CalendarDef, notes: Note[]): CalendarEntry[] {
  const out: CalendarEntry[] = [];
  for (const n of notes) {
    const date = parseGameDate(cal, n.session.inGameDate);
    if (date) {
      const end = parseGameDate(cal, frontValue(n, "in_game_end")) ?? undefined;
      out.push({ date, ...(end && compareDates(cal, end, date) > 0 ? { end } : {}), kind: n.type === "session" ? "session" : "event", title: n.title, path: n.path });
    }
    const deadline = n.type === "quest" ? parseGameDate(cal, frontValue(n, "deadline")) : null;
    if (deadline) out.push({ date: deadline, kind: "deadline", title: n.title, path: n.path });
  }
  return out.sort((a, b) => compareDates(cal, a.date, b.date) || a.title.localeCompare(b.title));
}
