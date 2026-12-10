export function scrollToSearchSection(behavior = "smooth") {
  document.getElementById("search")?.scrollIntoView({ behavior, block: "start" });
}

export function updateSearchHash() {
  if (window.location.hash !== "#search") {
    history.replaceState(null, "", "#search");
  }
}