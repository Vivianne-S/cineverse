const EXCLUDED_GENRE_KEYS = new Set(["adult"]);

/** Prefer the first label when multiple names mean the same thing. */
const SYNONYM_GROUPS = [
  ["Children", "Kids"],
  ["Science-Fiction", "Science Fiction"],
];

export function normalizeGenreKey(name) {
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

function pruneExcludedGenres(names) {
  return names.filter((name) => !EXCLUDED_GENRE_KEYS.has(normalizeGenreKey(name)));
}

function pruneRedundantCompoundGenres(names) {
  const keySet = new Set(names.map((name) => normalizeGenreKey(name)));

  return names.filter((name) => {
    if (!name.includes("&")) {
      return true;
    }

    const parts = splitCompoundGenreParts(name).map((part) =>
      normalizeGenreKey(part),
    );

    if (parts.length < 2) {
      return true;
    }

    return !parts.every((part) => keySet.has(part));
  });
}

function pruneSynonymGenres(names) {
  const byKey = new Map();

  names.forEach((name) => {
    const key = normalizeGenreKey(name);
    if (key.length === 0 || byKey.has(key)) {
      return;
    }
    byKey.set(key, name);
  });

  for (const group of SYNONYM_GROUPS) {
    const [preferred, ...alternates] = group;
    const preferredKey = normalizeGenreKey(preferred);

    if (!byKey.has(preferredKey)) {
      continue;
    }

    byKey.set(preferredKey, preferred);

    alternates.forEach((alternate) => {
      byKey.delete(normalizeGenreKey(alternate));
    });
  }

  return [...byKey.values()];
}

export function cleanupGenreNameList(names) {
  const merged = [];
  const seen = new Set();

  names.forEach((name) => {
    if (typeof name !== "string") {
      return;
    }

    const trimmed = name.trim();
    const key = normalizeGenreKey(trimmed);

    if (trimmed.length === 0 || seen.has(key)) {
      return;
    }

    seen.add(key);
    merged.push(trimmed);
  });

  let cleaned = pruneExcludedGenres(merged);
  cleaned = pruneRedundantCompoundGenres(cleaned);
  cleaned = pruneSynonymGenres(cleaned);

  return cleaned.sort((a, b) => a.localeCompare(b, "en"));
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