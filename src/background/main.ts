// Background (controller) window.
//
// Overwolf launches this window first (it is the manifest `start_window`). Its
// job is to open the transparent overlay window when the League client is up.
// It intentionally holds no game logic — the overlay window polls the LCU itself.

const OVERLAY_WINDOW = "overlay";

function openOverlay(): void {
  if (typeof overwolf === "undefined") return;
  overwolf.windows.obtainDeclaredWindow(OVERLAY_WINDOW, (result) => {
    if (result.success && result.window) {
      overwolf.windows.restore(result.window.id);
    }
  });
}

if (typeof overwolf !== "undefined") {
  // Open the overlay immediately; it will show a "waiting for client" state
  // until the LCU is reachable. A later iteration can gate this on the League
  // launcher start/stop events to save resources.
  openOverlay();
} else {
  // Running outside Overwolf (e.g. `vite dev` in a browser) — nothing to do.
  console.info("[background] Overwolf not detected; dev mode.");
}
