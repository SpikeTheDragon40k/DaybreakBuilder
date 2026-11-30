/**
 * Fog of war for campaign images: the revealed parts are rectangles in
 * fractions of the image (0–1), so they don't depend on its pixel size. Kept
 * in campaign.json, so the Attachments folder stays a plain notes folder.
 */
export interface FogRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MapFog {
  /** Off: a handout, shown whole. */
  enabled: boolean;
  revealed: FogRect[];
}

export const NO_FOG: MapFog = { enabled: false, revealed: [] };

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** The rectangle between two dragged points (fractions of the image), or null when it's too small to mean anything. */
export function rectFromDrag(a: { x: number; y: number }, b: { x: number; y: number }): FogRect | null {
  const x = clamp(Math.min(a.x, b.x));
  const y = clamp(Math.min(a.y, b.y));
  const w = clamp(Math.max(a.x, b.x)) - x;
  const h = clamp(Math.max(a.y, b.y)) - y;
  return w < 0.005 || h < 0.005 ? null : { x, y, w, h };
}

export const revealAll = (f: MapFog): MapFog => ({ ...f, revealed: [{ x: 0, y: 0, w: 1, h: 1 }] });
export const resetFog = (f: MapFog): MapFog => ({ ...f, revealed: [] });

/** Fog settings read from a file: anything malformed is dropped. */
export function cleanMaps(raw: unknown): Record<string, MapFog> {
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, MapFog> = {};
  for (const [path, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== "object") continue;
    const f = v as Partial<MapFog>;
    const revealed = Array.isArray(f.revealed)
      ? f.revealed
          .filter((r): r is FogRect => !!r && ["x", "y", "w", "h"].every((k) => typeof (r as unknown as Record<string, unknown>)[k] === "number"))
          .map((r) => ({ x: clamp(r.x), y: clamp(r.y), w: clamp(r.w), h: clamp(r.h) }))
      : [];
    out[path] = { enabled: !!f.enabled, revealed };
  }
  return out;
}

/** Draw the fog over a canvas the size of the shown image: everything dark except the revealed rectangles. */
export function paintFog(canvas: HTMLCanvasElement, fog: MapFog, opacity: number): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!fog.enabled) return;
  ctx.fillStyle = `rgba(0, 0, 0, ${opacity})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const r of fog.revealed) ctx.clearRect(r.x * canvas.width, r.y * canvas.height, r.w * canvas.width, r.h * canvas.height);
}
