const SCRIPT_URL = 'https://maps.googleapis.com/maps/api/js';
const CALLBACK_NAME = '__worldMapInit';

// Loads the Maps JavaScript API and resolves with the `google.maps` namespace.
// Rejects when no key is configured or the script fails to load.
export function loadGoogleMaps(apiKey, win = globalThis.window) {
  return new Promise((resolve, reject) => {
    if (!apiKey) {
      reject(new Error('VITE_GOOGLE_MAPS_API_KEY is not set'));
      return;
    }

    win[CALLBACK_NAME] = () => resolve(win.google.maps);

    const params = new URLSearchParams({
      key: apiKey,
      v: 'weekly',
      loading: 'async',
      callback: CALLBACK_NAME,
    });
    const script = win.document.createElement('script');
    script.src = `${SCRIPT_URL}?${params}`;
    script.async = true;
    script.onerror = () => reject(new Error('Google Maps script failed to load'));
    win.document.head.append(script);
  });
}
