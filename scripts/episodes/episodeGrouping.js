// Grupperar avsnitten efter säsong och bygger etiketter som S1E1 Pilot utifrån uppgifterna från API:t.
const UNKNOWN_SEASON_KEY = "unknown";
const FALLBACK_SEASON = "No season";
const FALLBACK_EPISODE_NUMBER = "No episode number";
const FALLBACK_EPISODE_NAME = "No episode title";

export function getSeasonKey(episode) {
  if (Number.isInteger(episode.season)) {
    return String(episode.season);
  }
  return UNKNOWN_SEASON_KEY;
}

export function groupEpisodesBySeason(episodes) {
  const groups = new Map();
  const seasonKeys = [];

  episodes.forEach((episode) => {
    const key = getSeasonKey(episode);

    if (!groups.has(key)) {
      groups.set(key, []);
      seasonKeys.push(key);
    }

    groups.get(key).push(episode);
  });

  seasonKeys.sort((keyA, keyB) => {
    if (keyA === UNKNOWN_SEASON_KEY) {
      return 1;
    }
    if (keyB === UNKNOWN_SEASON_KEY) {
      return -1;
    }
    return Number(keyA) - Number(keyB);
  });

  return { groups, seasonKeys };
}

export function formatEpisodeLabel(episode) {
  const hasSeason = Number.isInteger(episode.season);
  const hasNumber = Number.isInteger(episode.number);
  const name =
    typeof episode.name === "string" && episode.name.trim().length > 0
      ? episode.name.trim()
      : FALLBACK_EPISODE_NAME;

  if (hasSeason && hasNumber) {
    return `S${episode.season}E${episode.number} ${name}`;
  }

  if (hasSeason && !hasNumber) {
    return `S${episode.season} ${FALLBACK_EPISODE_NUMBER} ${name}`;
  }

  if (!hasSeason && hasNumber) {
    return `${FALLBACK_SEASON} E${episode.number} ${name}`;
  }

  return `${FALLBACK_SEASON} ${FALLBACK_EPISODE_NUMBER} ${name}`;
}

export function seasonKeyToButtonLabel(seasonKey) {
  if (seasonKey === UNKNOWN_SEASON_KEY) {
    return FALLBACK_SEASON;
  }
  return `Season ${seasonKey}`;
}