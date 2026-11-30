import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { PlayerScreen, PlayerViewPage } from "./pages/PlayerViewPage";
import { AppProvider } from "./state/app";
import "./styles.css";
import { applyTheme, storedTheme } from "./theme";
import { showTitlesOnLongPress } from "./touch";

// Before the first render, so the page never flashes in the wrong theme.
applyTheme(storedTheme());
showTitlesOnLongPress();

// The players' window (opened from the initiative tracker) shows only the shared turn order.
const playerWindow = new URLSearchParams(location.search).get("view") === "player";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {playerWindow ? (
      <PlayerViewPage />
    ) : (
      <AppProvider>
        <App />
        <PlayerScreen />
      </AppProvider>
    )}
  </StrictMode>,
);
