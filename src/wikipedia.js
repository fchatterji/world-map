import { escapeHtml } from './html.js';

const API_URL = 'https://en.wikipedia.org/w/api.php';
const TIMEOUT_MS = 3000;

export const LOADING_MESSAGE = 'Loading Wikipedia articles...';
export const ERROR_MESSAGE = 'The wikipedia data could not be fetched. Please try again later.';

// MediaWiki opensearch endpoint; origin=* enables anonymous CORS requests (no key needed).
export function buildSearchUrl(search) {
  const params = new URLSearchParams({ action: 'opensearch', search, format: 'json', origin: '*' });
  return `${API_URL}?${params}`;
}

// Returns [{ title, url }] for the articles matching `search`.
export async function fetchArticles(search, fetchImpl = globalThis.fetch) {
  const response = await fetchImpl(buildSearchUrl(search), {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Wikipedia request failed with status ${response.status}`);
  }
  const [, titles = [], , urls = []] = await response.json();
  return titles.map((title, index) => ({ title, url: urls[index] }));
}

export function formatArticles(articles) {
  const items = articles.map(
    ({ title, url }) => `<li><a href="${escapeHtml(url)}">${escapeHtml(title)}</a></li>`,
  );
  return `<ul>${items.join('')}</ul>`;
}

// Resolves to the info window HTML for `search`, or the error message if the request fails.
export async function loadArticlesHtml(search, fetchImpl = globalThis.fetch) {
  try {
    return formatArticles(await fetchArticles(search, fetchImpl));
  } catch {
    return ERROR_MESSAGE;
  }
}
