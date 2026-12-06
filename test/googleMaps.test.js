// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { loadGoogleMaps } from '../src/googleMaps.js';

function injectedScript() {
  return document.head.querySelector('script[src^="https://maps.googleapis.com/"]');
}

afterEach(() => {
  document.head.innerHTML = '';
  delete window.google;
});

describe('loadGoogleMaps', () => {
  it('rejects without injecting a script when no key is configured', async () => {
    await expect(loadGoogleMaps(undefined, window)).rejects.toThrow('VITE_GOOGLE_MAPS_API_KEY');
    await expect(loadGoogleMaps('', window)).rejects.toThrow();
    expect(injectedScript()).toBeNull();
  });

  it('injects an async script with the key and resolves with google.maps on callback', async () => {
    const promise = loadGoogleMaps('test-key', window);

    const script = injectedScript();
    expect(script.async).toBe(true);
    const params = new URL(script.src).searchParams;
    expect(params.get('key')).toBe('test-key');
    expect(params.get('loading')).toBe('async');

    const fakeMaps = { Map: class {} };
    window.google = { maps: fakeMaps };
    window[params.get('callback')]();

    await expect(promise).resolves.toBe(fakeMaps);
  });

  it('rejects when the script fails to load', async () => {
    const promise = loadGoogleMaps('test-key', window);
    injectedScript().onerror(new Event('error'));
    await expect(promise).rejects.toThrow('failed to load');
  });
});
