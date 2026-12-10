import { initBackNavigation } from "./details/backNavigation.js";
import { ERROR_MESSAGES } from "./details/constants.js";
import { loadShowDetails } from "./details/loadShowDetails.js";
import { getShowDetailsElements } from "./details/showDetailsContext.js";
import { setTextContent } from "./dom.js";
import { resolveDetailsShowId } from "./storage.js";

function initDetailsPage() {
  const elements = getShowDetailsElements();

  initBackNavigation();

  const resolved = resolveDetailsShowId();

  if (!resolved.ok) {
    setTextContent(
      elements.pageErrorText,
      ERROR_MESSAGES[resolved.error] ?? ERROR_MESSAGES.missing,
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

  void loadShowDetails(resolved.id, elements);
}

initDetailsPage();