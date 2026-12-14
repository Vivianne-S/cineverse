// Öppnar och stänger bevakningslistan och håller fokus och aria-expanded i synk med panelens läge.
const WATCHLIST_CLOSE_MS = 300;

let isWatchlistOpen = false;

function getWatchlistCloseDuration() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return 0;
  }
  return WATCHLIST_CLOSE_MS;
}

export function closeWatchlistPanel() {
  setWatchlistOpen(false);
}

function setWatchlistOpen(open) {
  const shell = document.querySelector(".app-shell");
  const toggle = document.getElementById("watchlist-toggle");
  const panel = document.getElementById("watchlist-panel");
  const closeButton = panel?.querySelector(".watchlist-panel__close");

  if (!shell || !toggle || !panel || !closeButton) {
    return;
  }

  if (open === isWatchlistOpen) {
    return;
  }

  isWatchlistOpen = open;

  if (open) {
    panel.hidden = false;
    requestAnimationFrame(() => {
      shell.classList.add("app-shell--watchlist-open");
      panel.classList.add("watchlist-panel--open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.classList.add("nav-link--watchlist-open");
      closeButton.focus();
    });
    return;
  }

  shell.classList.remove("app-shell--watchlist-open");
  panel.classList.remove("watchlist-panel--open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.classList.remove("nav-link--watchlist-open");

  window.setTimeout(() => {
    if (!isWatchlistOpen) {
      panel.hidden = true;
    }
    toggle.focus();
  }, getWatchlistCloseDuration());
}

export function initWatchlistPanel() {
  const toggle = document.getElementById("watchlist-toggle");
  const panel = document.getElementById("watchlist-panel");
  const closeButton = panel?.querySelector(".watchlist-panel__close");

  if (!toggle || !panel || !closeButton) {
    console.error("Cineverse: watchlist panel elements are missing.");
    return;
  }

  panel.hidden = true;
  isWatchlistOpen = false;

  toggle.addEventListener("click", () => {
    setWatchlistOpen(!isWatchlistOpen);
  });

  closeButton.addEventListener("click", () => {
    setWatchlistOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isWatchlistOpen) {
      setWatchlistOpen(false);
    }
  });
}