import type { PlayerView } from "@daybreakbuilder/engine";
import { isTauri, settings } from "../platform";
import type { MapFog } from "./maps";

/** What the player window shows: the turn order as players may see it, plus how to draw each token. */
export interface PlayerViewSnapshot {
  title: string;
  view: PlayerView;
  tokens: Record<string, { label: string; color: string; portrait?: string }>;
  /** An image the GM is showing instead of the turn order (a map with its fog, or a handout). */
  display?: PlayerDisplay;
}

export interface PlayerDisplay {
  name: string;
  image: Blob;
  fog: MapFog;
}

type Message = { type: "snapshot"; snapshot: PlayerViewSnapshot } | { type: "hello" };

const CHANNEL = "daybreak-player-view";
const KEY = "playerViewSnapshot";
let channel: BroadcastChannel | null = null;
const getChannel = () => (channel ??= typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL) : null);

let current: PlayerViewSnapshot | null = null;
let answering = false;

function post(): void {
  if (!current) return;
  // The stored copy leaves the image out (too big for settings); a new window asks for it with "hello".
  const { display: _, ...small } = current;
  settings.set(KEY, small);
  getChannel()?.postMessage({ type: "snapshot", snapshot: current } satisfies Message);
  if (!answering) {
    answering = true;
    getChannel()?.addEventListener("message", (e: MessageEvent<Message>) => e.data?.type === "hello" && post());
  }
}

/** Send the turn order to any open player window (and keep it for one that opens later). */
export function publishPlayerView(s: Omit<PlayerViewSnapshot, "display">): void {
  current = { ...s, display: current?.display };
  post();
}

/** Show an image to the players instead of the turn order; null goes back to the turn order. */
export function publishDisplay(display: PlayerDisplay | null): void {
  current = { ...(current ?? { title: "", view: { round: 0, rows: [] }, tokens: {} }), display: display ?? undefined };
  post();
}

export function lastPlayerView(): PlayerViewSnapshot | null {
  return settings.get<PlayerViewSnapshot | null>(KEY, null);
}

export function onPlayerView(fn: (s: PlayerViewSnapshot) => void): () => void {
  const ch = getChannel();
  const handler = (e: MessageEvent<Message>) => e.data?.type === "snapshot" && fn(e.data.snapshot);
  ch?.addEventListener("message", handler);
  ch?.postMessage({ type: "hello" } satisfies Message);
  return () => ch?.removeEventListener("message", handler);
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
