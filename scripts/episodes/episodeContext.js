export function getEpisodeElements() {
  return {
    section: document.getElementById("episodes-section"),
    loading: document.getElementById("episodes-loading"),
    loadingText: document.getElementById("episodes-loading-text"),
    error: document.getElementById("episodes-error"),
    errorText: document.getElementById("episodes-error-text"),
    empty: document.getElementById("episodes-empty"),
    content: document.getElementById("episodes-content"),
    seasonNav: document.getElementById("season-nav"),
    episodeList: document.getElementById("episode-list"),
  };
}