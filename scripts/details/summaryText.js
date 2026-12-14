// Plockar ut vanlig text ur sammanfattningens HTML innan den visas på sidan.
import { FALLBACK_SUMMARY } from "./constants.js";

function htmlSummaryToPlainText(html) {
  if (typeof html !== "string" || html.trim().length === 0) {
    return null;
  }

  const doc = new DOMParser().parseFromString(html, "text/html");
  const paragraphs = doc.body.querySelectorAll("p");

  if (paragraphs.length > 0) {
    const parts = [];
    paragraphs.forEach((paragraph) => {
      const text = paragraph.textContent.trim();
      if (text.length > 0) {
        parts.push(text);
      }
    });

    if (parts.length > 0) {
      return parts.join("\n\n");
    }
  }

  const fallbackText = doc.body.textContent.trim();
  if (fallbackText.length === 0) {
    return null;
  }

  return fallbackText;
}

export function resolveSummaryText(summaryHtml) {
  const plain = htmlSummaryToPlainText(summaryHtml);
  if (plain === null) {
    return FALLBACK_SUMMARY;
  }
  return plain;
}