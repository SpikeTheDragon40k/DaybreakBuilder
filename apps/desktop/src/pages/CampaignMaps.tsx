import { useState } from "react";
import { MapView } from "../components/MapView";
import type { CampaignImages } from "../state/useCampaignImages";
import { NO_FOG, resetFog, revealAll, type MapFog } from "../state/maps";
import { openPlayerWindow, publishDisplay } from "../state/playerView";

/** Campaign images as maps and handouts: fog of war, and showing one in the players' window. */
export function CampaignMaps({ images, maps, onChange }: { images: CampaignImages; maps: Record<string, MapFog>; onChange: (maps: Record<string, MapFog>) => void }) {
  const [selected, setSelected] = useState<string | null>(images.paths[0] ?? null);
  const [showing, setShowing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fog = (selected && maps[selected]) || NO_FOG;
  const src = selected ? images.url(selected) : null;

  const show = async (path: string, f: MapFog) => {
    const url = images.url(path);
    if (!url) return;
    try {
      const image = await (await fetch(url)).blob();
      publishDisplay({ name: path.split("/").pop() ?? path, image, fog: f });
      setShowing(path);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const setFog = (f: MapFog) => {
    if (!selected) return;
    onChange({ ...maps, [selected]: f });
    // What the players see follows the GM's changes.
    if (showing === selected) void show(selected, f);
  };

  if (!images.paths.length) {
    return <div className="callout">Add images to the campaign (paste or drop them into a note, or use Insert image…) to show them here as maps and handouts.</div>;
  }

  return (
    <div className="campaign-maps">
      <aside className="panel maps-list">
        <ul className="plain">
          {images.paths.map((p) => (
            <li key={p}>
              <button className={`note-link ${p === selected ? "active" : ""}`} onClick={() => setSelected(p)}>
                <span className="note-link-title">
                  <span>{p.split("/").pop()}</span>
                  {p === showing && <span className="note-type">shown</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <section className="maps-main">
        {selected && (
          <>
            <div className="row wrap maps-toolbar">
              <label className="check small" title="Off: a handout, shown whole">
                <input type="checkbox" checked={fog.enabled} onChange={(e) => setFog({ ...fog, enabled: e.target.checked })} />
                Fog of war
              </label>
              {fog.enabled && (
                <>
                  <button className="small" onClick={() => setFog(revealAll(fog))}>
                    Reveal all
                  </button>
                  <button className="small" disabled={!fog.revealed.length} onClick={() => setFog({ ...fog, revealed: fog.revealed.slice(0, -1) })} title="Hide the last revealed area again">
                    Undo reveal
                  </button>
                  <button className="small" onClick={() => confirm("Cover the whole map again?") && setFog(resetFog(fog))}>
                    Reset
                  </button>
                </>
              )}
              <span className="spacer" />
              <button className="small primary" onClick={() => void show(selected, fog)}>
                Show to players
              </button>
              {showing && (
                <button
                  className="small"
                  onClick={() => {
                    publishDisplay(null);
                    setShowing(null);
                  }}
                >
                  Back to the turn order
                </button>
              )}
              <button className="small" onClick={() => void openPlayerWindow()}>
                Player view
              </button>
            </div>
            {fog.enabled && <p className="muted small">Drag over the map to reveal an area. The players see only what's revealed.</p>}
            {error && <p className="error-text small">{error}</p>}
            {src ? <MapView src={src} fog={fog} fogOpacity={0.55} onReveal={(r) => setFog({ ...fog, revealed: [...fog.revealed, r] })} alt={selected} /> : <p className="muted">Loading…</p>}
          </>
        )}
      </section>
    </div>
  );
}
