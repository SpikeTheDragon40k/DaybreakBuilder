import { describe, expect, it } from "vitest";
import { cleanCalendar, newCampaignMeta, parseCampaignMeta, serializeCampaignMeta } from "../src/state/campaign";
import { calendarOf } from "../src/pages/CampaignCalendar";

describe("campaign calendar settings", () => {
  it("cleans what campaign.json holds and defaults to Harptos", () => {
    expect(cleanCalendar(null)).toEqual({ kind: "harptos" });
    expect(cleanCalendar({ kind: "lunar", current: 5, custom: "A: 10" })).toEqual({ kind: "harptos", custom: "A: 10" });
    expect(calendarOf(undefined).kind).toBe("harptos");
    expect(calendarOf({ kind: "custom", custom: "A: 10\nB: 20" }).months.map((m) => m.name)).toEqual(["A", "B"]);
  });

  it("travels in campaign.json, and old files have none", () => {
    const meta = { ...newCampaignMeta("Time"), calendar: { kind: "gregorian" as const, current: "3 May 1500" } };
    expect(parseCampaignMeta(serializeCampaignMeta(meta), "x").calendar).toEqual(meta.calendar);
    expect(parseCampaignMeta(JSON.stringify({ name: "Old" }), "x").calendar).toBeUndefined();
  });
});
