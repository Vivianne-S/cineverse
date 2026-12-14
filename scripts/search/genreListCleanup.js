// Jämför genrenamn även när API:t använder bindestreck eller sammansatta namn.
function normalizeGenreKey(name) {
  if (typeof name !== "string") {
    return "";
  }

  return name.trim().toLowerCase().replace(/-/g, " ").replace(/\s+/g, " ");
}

function splitCompoundGenreParts(name) {
  return name
    .split(/\s*&\s*/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function genreLabelMatchesShowGenre(showGenre, filterLabel) {
  const filterKey = normalizeGenreKey(filterLabel);
  if (filterKey.length === 0) {
    return false;
  }

  if (typeof showGenre !== "string" || showGenre.trim().length === 0) {
    return false;
  }

  if (normalizeGenreKey(showGenre) === filterKey) {
    return true;
  }

  if (showGenre.includes("&")) {
    return splitCompoundGenreParts(showGenre).some(
      (part) => normalizeGenreKey(part) === filterKey,
    );
  }

  return false;
}
