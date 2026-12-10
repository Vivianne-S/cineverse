import { initBackNavigation } from "./details/backNavigation.js";
import { getPageErrorMessages } from "./details/constants.js";
import { loadShowDetails } from "./details/loadShow.js";
import { getShowDetailsElements } from "./details/domElements.js";
import { setTextContent } from "./dom.js";
import { resolveDetailsShowId } from "./storage.js";

function initDetailsPage() {
  const elements = getShowDetailsElements();

  initBackNavigation();

  const resolved = resolveDetailsShowId();

  const errorContextMediaType = (() => {
    if (resolved.ok) {
      return resolved.mediaType;
    }

    const params = new URLSearchParams(window.location.search);
    return params.get("type") === "movie" ? "movie" : "tv";
  })();

  const pageErrors = getPageErrorMessages(errorContextMediaType);

  if (!resolved.ok) {
    setTextContent(
      elements.pageErrorText,
      pageErrors[resolved.error] ?? pageErrors.missing,
    );
    if (elements.pageError) {
      elements.pageError.hidden = false;
    }
    if (elements.showDetails) {
      elements.showDetails.hidden = true;
    }
    return;
  }

  if (elements.pageError) {
    elements.pageError.hidden = true;
  }
  if (elements.showDetails) {
    elements.showDetails.hidden = false;
  }

  void loadShowDetails(resolved.id, resolved.mediaType, elements);
}

initDetailsPage();