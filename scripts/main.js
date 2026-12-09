function init() {
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-query");

  if (!searchForm || !searchInput) {
    console.error("Cineverse: search form elements are missing.");
    return;
  }

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
  });
}

init();