import { describe, expect, it } from "vitest";
import { cleanMaps, rectFromDrag, resetFog, revealAll } from "../src/state/maps";

describe("fog of war", () => {
  it("turns a drag in any direction into a rectangle inside the image", () => {
    expect(rectFromDrag({ x: 0.5, y: 0.6 }, { x: 0.2, y: 0.1 })).toEqual({ x: 0.2, y: 0.1, w: 0.3, h: 0.5 });
    expect(rectFromDrag({ x: -0.2, y: 0.5 }, { x: 0.3, y: 1.4 })).toEqual({ x: 0, y: 0.5, w: 0.3, h: 0.5 });
    // A click, not a drag.
    expect(rectFromDrag({ x: 0.4, y: 0.4 }, { x: 0.401, y: 0.45 })).toBeNull();
  });

  it("reveals all and resets", () => {
    const fog = { enabled: true, revealed: [{ x: 0.1, y: 0.1, w: 0.2, h: 0.2 }] };
    expect(revealAll(fog).revealed).toEqual([{ x: 0, y: 0, w: 1, h: 1 }]);
    expect(resetFog(fog)).toEqual({ enabled: true, revealed: [] });
  });

  it("cleans fog read from campaign.json", () => {
    expect(cleanMaps(null)).toEqual({});
    expect(cleanMaps({ "Attachments/map.png": { enabled: 1, revealed: [{ x: 2, y: 0, w: 0.5, h: 0.5 }, { x: "a" }] }, bad: 3 })).toEqual({
      "Attachments/map.png": { enabled: true, revealed: [{ x: 1, y: 0, w: 0.5, h: 0.5 }] },
    });
  });

  it("travels in campaign.json", async () => {
    const { parseCampaignMeta, serializeCampaignMeta, newCampaignMeta } = await import("../src/state/campaign");
    const meta = { ...newCampaignMeta("Maps"), maps: { "Attachments/map.png": { enabled: true, revealed: [{ x: 0, y: 0, w: 0.5, h: 0.5 }] } } };
    expect(parseCampaignMeta(serializeCampaignMeta(meta), "x").maps).toEqual(meta.maps);
    expect(parseCampaignMeta(JSON.stringify({ name: "Old" }), "x").maps).toBeUndefined();
  });
});
