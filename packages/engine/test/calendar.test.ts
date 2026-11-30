import { describe, expect, it } from "vitest";
import { addDays, calendarEntries, compareDates, customCalendar, daysBetween, daysInYear, formatGameDate, GREGORIAN, HARPTOS, parseGameDate, type CalendarDef } from "../src/index.js";

const p = (cal: CalendarDef, s: string) => parseGameDate(cal, s)!;
const f = (cal: CalendarDef, s: string, n: number) => formatGameDate(cal, addDays(cal, p(cal, s), n));

describe("Gregorian calendar", () => {
  it("rolls over months and years, with leap years", () => {
    expect(f(GREGORIAN, "30 January 2023", 3)).toBe("2 February 2023");
    expect(f(GREGORIAN, "28 February 2024", 1)).toBe("29 February 2024");
    expect(f(GREGORIAN, "28 February 2023", 1)).toBe("1 March 2023");
    expect(f(GREGORIAN, "31 December 1999", 1)).toBe("1 January 2000");
    expect(f(GREGORIAN, "1 March 1900", -1)).toBe("28 February 1900");
    expect(daysInYear(GREGORIAN, 2000)).toBe(366);
    expect(f(GREGORIAN, "2024-03-01", -1)).toBe("29 February 2024");
  });

  it("rejects dates that don't exist", () => {
    expect(parseGameDate(GREGORIAN, "29 February 2023")).toBeNull();
    expect(parseGameDate(GREGORIAN, "Smarch 3, 2023")).toBeNull();
    expect(parseGameDate(GREGORIAN, "")).toBeNull();
  });
});

describe("Harptos calendar", () => {
  it("has 365 days, 366 with Shieldmeet every four years", () => {
    expect(daysInYear(HARPTOS, 1491)).toBe(365);
    expect(daysInYear(HARPTOS, 1492)).toBe(366);
  });

  it("steps through the festival days", () => {
    expect(f(HARPTOS, "30 Hammer 1491", 1)).toBe("Midwinter 1491");
    expect(f(HARPTOS, "30 Hammer 1491", 2)).toBe("1 Alturiak 1491");
    expect(f(HARPTOS, "Midsummer 1492", 1)).toBe("Shieldmeet 1492");
    expect(f(HARPTOS, "Midsummer 1491", 1)).toBe("1 Eleasis 1491");
    expect(f(HARPTOS, "30 Nightal 1491 DR", 1)).toBe("1 Hammer 1492");
    expect(f(HARPTOS, "Mirtul 12, 1492", 3)).toBe("15 Mirtul 1492");
    expect(parseGameDate(HARPTOS, "Shieldmeet 1491")).toBeNull();
  });

  it("compares and counts days", () => {
    expect(compareDates(HARPTOS, p(HARPTOS, "1 Ches 1492"), p(HARPTOS, "30 Alturiak 1492"))).toBeGreaterThan(0);
    expect(daysBetween(HARPTOS, p(HARPTOS, "1 Hammer 1492"), p(HARPTOS, "1 Hammer 1493"))).toBe(366);
    expect(f(HARPTOS, "1 Hammer 1", -1)).toBe("30 Nightal 0");
  });
});

describe("custom calendars", () => {
  it("reads months from lines and does the arithmetic", () => {
    const cal = customCalendar("Frostmoon: 20\nThe Long Night: 1 festival\nThawmoon: 25\nbad line");
    expect(cal.months.map((m) => m.name)).toEqual(["Frostmoon", "The Long Night", "Thawmoon"]);
    expect(daysInYear(cal, 5)).toBe(46);
    expect(f(cal, "20 Frostmoon 5", 1)).toBe("The Long Night 5");
    expect(f(cal, "25 Thawmoon 5", 1)).toBe("1 Frostmoon 6");
    expect(customCalendar("").months).toEqual([{ name: "Month", days: 30 }]);
  });
});

describe("calendar entries", () => {
  it("collects in-game dates, spans and quest deadlines in order", async () => {
    const { parseNote } = await import("../src/index.js");
    const notes = [
      parseNote("Sessions/Session 2.md", "---\ntype: session\nin_game_date: 3 Mirtul 1492\n---\n"),
      parseNote("Notes/Downtime.md", "---\ntype: general\nin_game_date: 20 Ches 1492\nin_game_end: 2 Mirtul 1492\n---\n"),
      parseNote("Quests/Clear the Mill.md", "---\ntype: quest\ndeadline: Greengrass 1492\n---\n"),
      parseNote("Notes/Undated.md", "Nothing here."),
      parseNote("Notes/Bad.md", "---\nin_game_date: someday\n---\n"),
    ];
    const entries = calendarEntries(HARPTOS, notes);
    expect(entries.map((e) => `${e.kind}:${e.title}:${formatGameDate(HARPTOS, e.date)}`)).toEqual([
      "event:Downtime:20 Ches 1492",
      "deadline:Clear the Mill:Greengrass 1492",
      "session:Session 2:3 Mirtul 1492",
    ]);
    expect(formatGameDate(HARPTOS, entries[0].end!)).toBe("2 Mirtul 1492");
  });
});
