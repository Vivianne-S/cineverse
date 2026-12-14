// Samlar lagringsfunktionerna som sidorna importerar. Varje lagringsmodul hanterar sin egen data.
export {
  clearSearchRestorePending,
  clearSearchQuery,
  consumeSearchRestorePending,
  isSearchRestorePending,
  markSearchRestorePending,
  parseSearchQueryString,
  readSearchQuery,
  readSearchQueryParam,
  saveSearchQuery,
} from "./storage/searchSessionStorage.js";

export { buildShowDetailsHref } from "./storage/detailsLinks.js";

export {
  readSearchMediaMode,
  saveSearchMediaMode,
} from "./storage/mediaTypeStorage.js";

export {
  isValidShowId,
  parseShowIdString,
  readSelectedShowId,
  resolveDetailsShowId,
  saveSelectedShowId,
} from "./storage/showIdStorage.js";

export {
  addShowToWatchlist,
  isShowInWatchlist,
  readWatchlist,
  removeShowFromWatchlist,
} from "./storage/watchlistStorage.js";