import { describe, expect, it, vi } from 'vitest';
import {
  ERROR_MESSAGE,
  buildSearchUrl,
  fetchArticles,
  formatArticles,
  loadArticlesHtml,
} from '../src/wikipedia.js';

const OPENSEARCH_PERU = [
  'Peru',
  ['Peru', 'Perugia'],
  ['', ''],
  ['https://en.wikipedia.org/wiki/Peru', 'https://en.wikipedia.org/wiki/Perugia'],
];

function jsonResponse(body, { ok = true, status = 200 } = {}) {
  return { ok, status, json: async () => body };
}

describe('buildSearchUrl', () => {
  it('builds a keyless CORS opensearch request', () => {
    const url = new URL(buildSearchUrl('Peru & co'));
    expect(url.origin + url.pathname).toBe('https://en.wikipedia.org/w/api.php');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      action: 'opensearch',
      search: 'Peru & co',
      format: 'json',
      origin: '*',
    });
  });
});

describe('fetchArticles', () => {
  it('pairs titles with their article URLs', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(OPENSEARCH_PERU));

    await expect(fetchArticles('Peru', fetchImpl)).resolves.toEqual([
      { title: 'Peru', url: 'https://en.wikipedia.org/wiki/Peru' },
      { title: 'Perugia', url: 'https://en.wikipedia.org/wiki/Perugia' },
    ]);
    expect(fetchImpl).toHaveBeenCalledWith(buildSearchUrl('Peru'), {
      signal: expect.any(AbortSignal),
    });
  });

  it('returns an empty list when nothing matches', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(['zzz', [], [], []]));
    await expect(fetchArticles('zzz', fetchImpl)).resolves.toEqual([]);
  });

  it('throws on an HTTP error', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(null, { ok: false, status: 503 }));
    await expect(fetchArticles('Peru', fetchImpl)).rejects.toThrow('503');
  });
});

describe('formatArticles', () => {
  it('renders a list of links', () => {
    expect(formatArticles([{ title: 'Peru', url: 'https://en.wikipedia.org/wiki/Peru' }])).toBe(
      '<ul><li><a href="https://en.wikipedia.org/wiki/Peru">Peru</a></li></ul>',
    );
  });

  it('escapes titles and URLs', () => {
    const html = formatArticles([{ title: '<b>"x"</b>', url: 'https://x/?a=1&b="2"' }]);
    expect(html).toBe(
      '<ul><li><a href="https://x/?a=1&amp;b=&quot;2&quot;">&lt;b&gt;&quot;x&quot;&lt;/b&gt;</a></li></ul>',
    );
  });
});

describe('loadArticlesHtml', () => {
  it('returns the formatted articles', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(OPENSEARCH_PERU));
    await expect(loadArticlesHtml('Peru', fetchImpl)).resolves.toContain('wiki/Perugia');
  });

  it('falls back to the error message when the request fails', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(loadArticlesHtml('Peru', fetchImpl)).resolves.toBe(ERROR_MESSAGE);
  });
});
