import { useEffect, useMemo, useState } from "react";
import { MapView } from "../components/MapView";
import { Portrait } from "../components/Portrait";
import { lastPlayerView, onPlayerView, type PlayerViewSnapshot } from "../state/playerView";

/** The window shown to players: turn order, the current turn and how hurt the monsters look. Read-only. */
export function PlayerViewPage() {
  const [snap, setSnap] = useState<PlayerViewSnapshot | null>(() => lastPlayerView());
  useEffect(() => onPlayerView(setSnap), []);
  const image = snap?.display?.image;
  const imageUrl = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);
  useEffect(() => () => void (imageUrl && URL.revokeObjectURL(imageUrl)), [imageUrl]);

  if (snap?.display && imageUrl) {
    return (
      <div className="player-view player-map">
        <MapView src={imageUrl} fog={snap.display.fog} fogOpacity={1} alt={snap.display.name} />
      </div>
    );
  }

  if (!snap || !snap.view.rows.length) return <div className="player-view empty">Waiting for the GM to start the encounter…</div>;
  const { view, tokens } = snap;
  return (
    <div className="player-view">
      <header>
        <h1>{snap.title}</h1>
        <span>{view.round ? `Round ${view.round}` : "Get ready"}</span>
      </header>
      <ol>
        {view.rows.map((r) => {
          const t = tokens[r.id];
          return (
            <li key={r.id} className={`${r.current ? "current" : ""} ${r.kind} ${r.status === "Down" ? "down" : ""}`} aria-current={r.current ? "step" : undefined}>
              {r.kind === "lair" ? (
                <span className="pv-token lair" aria-hidden>
                  ★
                </span>
              ) : t?.portrait ? (
                <Portrait src={t.portrait} name={r.name} size={48} ring={t.color} />
              ) : (
                <span className="pv-token" style={{ borderColor: t?.color }} aria-hidden>
                  {t?.label}
                </span>
              )}
              <span className="pv-name">{r.name}</span>
              {r.conditions.length > 0 && <span className="pv-conditions">{r.conditions.join(", ")}</span>}
              {r.hp ? (
                <span className="pv-hp">
                  {r.hp.current}/{r.hp.max}
                </span>
              ) : (
                r.status && <span className={`pv-status ${r.status.toLowerCase()}`}>{r.status}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
