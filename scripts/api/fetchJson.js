// Gemensam hämtning för TVMaze och TMDB. Ett nätverksfel eller HTTP-fel skickas vidare till sidan som bad om data.
export async function fetchJson(url, provider) {
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Network request failed";
    throw new Error(`${provider} network error: ${message}`);
  }

  if (!response.ok) {
    throw new Error(`${provider} request failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}
