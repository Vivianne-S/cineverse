// Skriver text till ett befintligt element och väljer reservtext för saknad metadata.
export function setTextContent(element, message) {
  if (!element) {
    return;
  }
  element.textContent = message;
}

export function resolveMetaText(value, fallback) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }
  return fallback;
}