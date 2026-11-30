import type { PlayerView } from "@daybreakbuilder/engine";
import { isTauri, settings } from "../platform";

/** What the player window shows: the turn order as players may see it, plus how to draw each token. */
export interface PlayerViewSnapshot {
  title: string;
  view: PlayerView;
  tokens: Record<string, { label: string; color: string; portrait?: string }>;
}

const CHANNEL = "daybreak-player-view";
const KEY = "playerViewSnapshot";
let channel: BroadcastChannel | null = null;
const getChannel = () => (channel ??= typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL) : null);

/** Send the latest snapshot to any open player window (and keep it for one that opens later). */
export function publishPlayerView(s: PlayerViewSnapshot): void {
  settings.set(KEY, s);
  getChannel()?.postMessage(s);
}

export function lastPlayerView(): PlayerViewSnapshot | null {
  return settings.get<PlayerViewSnapshot | null>(KEY, null);
}

export function onPlayerView(fn: (s: PlayerViewSnapshot) => void): () => void {
  const ch = getChannel();
  const handler = (e: MessageEvent<PlayerViewSnapshot>) => fn(e.data);
  ch?.addEventListener("message", handler);
  // Fallback where BroadcastChannel doesn't reach another window: the stored snapshot changes.
  const onStorage = (e: StorageEvent) => e.key?.endsWith(KEY) && e.newValue && fn(JSON.parse(e.newValue) as PlayerViewSnapshot);
  window.addEventListener("storage", onStorage);
  return () => {
    ch?.removeEventListener("message", handler);
    window.removeEventListener("storage", onStorage);
  };
}

/** Open (or focus) the player window: a second desktop window, or a browser popup. */
export async function openPlayerWindow(): Promise<void> {
  const url = `${location.pathname}?view=player`;
  if (isTauri) {
    const { WebviewWindow } = await import("@tauri-apps/api/webviewWindow");
    const existing = await WebviewWindow.getByLabel("player-view");
    if (existing) return void (await existing.setFocus());
    new WebviewWindow("player-view", { url: "index.html?view=player", title: "DaybreakBuilder: players", width: 900, height: 700 });
    return;
  }
  window.open(url, "player-view", "popup,width=900,height=700");
}
