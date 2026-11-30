import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { CAMPAIGN_FILE, newCampaignMeta, serializeCampaignMeta } from "../src/state/campaign";
import { archiveFileName, buildCampaignArchive, readCampaignArchive, safeArchivePath, type ArchivedCharacter } from "../src/state/campaignArchive";

const hero = { meta: { id: "c1", name: "Mira", summary: "Elf Wizard", level: 3, updatedAt: "2026-01-01T00:00:00.000Z" }, state: { name: "Mira" } } as unknown as ArchivedCharacter;

describe("campaign archives", () => {
  it("round-trips notes, images and characters", () => {
    const meta = newCampaignMeta("Curse of the Moon", { memberIds: ["c1"] });
    const png = new Uint8Array([137, 80, 78, 71, 1, 2, 3]);
    const data = buildCampaignArchive(
      {
        name: meta.name,
        files: [
          { path: CAMPAIGN_FILE, content: serializeCampaignMeta(meta) },
          { path: "Notes/Strahd.md", content: "# Strahd\n" },
        ],
        images: [{ path: "Images/map.png", data: png }],
        characters: [hero],
      },
      "2.0.0",
    );
    const back = readCampaignArchive(data, "fallback");
    expect(back.name).toBe("Curse of the Moon");
    expect(back.files.map((f) => f.path).sort()).toEqual(["Notes/Strahd.md", CAMPAIGN_FILE]);
    expect(back.images).toEqual([{ path: "Images/map.png", data: png }]);
    expect(back.characters).toEqual([hero]);
  });

  it("reads a zipped vault folder and skips hidden and unsafe entries", () => {
    const data = zipSync({
      "My Vault/Notes/Town.md": strToU8("Town"),
      "My Vault/.obsidian/app.json": strToU8("{}"),
      "My Vault/__MACOSX/x.md": strToU8("junk"),
      "My Vault/readme.txt": strToU8("ignored"),
    });
    const back = readCampaignArchive(data, "fallback");
    expect(back.name).toBe("My Vault");
    expect(back.files.map((f) => f.path)).toEqual(["Notes/Town.md"]);
    expect(back.characters).toEqual([]);
  });

  it("rejects things that aren't campaigns", () => {
    expect(() => readCampaignArchive(new Uint8Array([1, 2, 3]), "x")).toThrow(/zip/);
    expect(() => readCampaignArchive(zipSync({ "a.txt": strToU8("x") }), "x")).toThrow(/No notes/);
  });

  it("keeps paths inside the campaign", () => {
    expect(safeArchivePath("../etc/passwd")).toBeNull();
    expect(safeArchivePath("/abs.md")).toBeNull();
    expect(safeArchivePath("C:/x.md")).toBeNull();
    expect(safeArchivePath("Notes\\a.md")).toBe("Notes/a.md");
    expect(archiveFileName('Act 1: "Start"')).toBe("Act 1 Start.zip");
  });
});

describe("party treasury in campaign files", () => {
  it("loads old campaigns without one and round-trips one through save and export", async () => {
    const { parseCampaignMeta } = await import("../src/state/campaign");
    const { depositCoins, emptyTreasury, addLoot } = await import("@daybreakbuilder/engine");
    const old = parseCampaignMeta(JSON.stringify({ name: "Old", party: { memberIds: [] } }), "x");
    expect(old.party.treasury).toBeUndefined();

    const meta = newCampaignMeta("Rich");
    let t = depositCoins(emptyTreasury(), { cp: 0, sp: 0, ep: 0, gp: 120, pp: 3 }, { id: "a", at: "2026-12-01T00:00:00Z" });
    t = addLoot(t, { uid: "u1", id: "ID_TEST_RING", quantity: 1, unidentified: true }, { id: "b", at: "2026-12-01T00:00:00Z", session: "Session 2" });
    meta.party.treasury = t;
    const data = buildCampaignArchive({ name: meta.name, files: [{ path: CAMPAIGN_FILE, content: serializeCampaignMeta(meta) }], images: [], characters: [] }, "2.1.0");
    const back = readCampaignArchive(data, "x");
    const loaded = parseCampaignMeta(back.files.find((f) => f.path === CAMPAIGN_FILE)!.content, "x");
    expect(loaded.party.treasury).toEqual(t);
  });
});
