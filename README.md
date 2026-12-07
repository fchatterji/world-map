# World map

A map of the world highlighting a few locations, with links to related Wikipedia articles.

## Status

Done. A 2016 Udacity Full Stack Web Developer Nanodegree project ("neighbourhood map"), revived in
2026: it builds, lints and passes its tests on Node 24. Running it needs your own Google Maps key.

## Quick start

```powershell
npm.cmd install
Copy-Item .env.example .env   # then set VITE_GOOGLE_MAPS_API_KEY in .env
npm.cmd run dev               # http://localhost:5184 (does not open a browser)
```

## Usage

- The map shows a marker for each location (France, USA, Mexico, Brazil, Colombia, Peru).
- Click a marker, or its button in the list, to bounce it and open an info window listing
  Wikipedia articles found for that location.
- Type in **Filter** to narrow the list; markers that don't match are hidden from the map.
- `npm.cmd run build` writes a static site to `dist/`; `npm.cmd run preview` serves it on port 5184.

## Project structure

```
index.html            Page markup and Knockout bindings
css/style.css         Map height
src/main.js           Entry point: loads Maps, wires the map, view model and Wikipedia data
src/locations.js      The locations shown on the map
src/googleMaps.js     Loads the Maps JavaScript API with the key from .env
src/worldMap.js       Markers, shared info window, bounce animation, show/hide
src/viewModel.js      Knockout view model: filter and list clicks
src/wikipedia.js      Wikipedia opensearch request and info-window HTML
test/                 Vitest tests (fake google.maps, mocked fetch, jsdom for the DOM)
```

## Development

```powershell
npm.cmd test          # Vitest
npm.cmd run lint      # ESLint + Prettier check
npm.cmd run format    # Prettier write + ESLint fix
npm.cmd run build     # Vite production build
```

Tests cover the Wikipedia request, parsing, escaping and error fallback; the filter logic; marker
and info-window behaviour against a fake `google.maps`; the Maps script loader; and the Knockout
bindings in `index.html`. CI (`.github/workflows/ci.yml`) runs lint, tests and build on push and PR.

## Notes

- **Google Maps key**: set `VITE_GOOGLE_MAPS_API_KEY` in `.env` (git-ignored). Vite inlines it into
  the built JavaScript, as with any browser Maps key, so restrict it by HTTP referrer in the Google
  Cloud Console. Without a valid key the page shows the original "problem when loading google maps"
  message.
- **Wikipedia**: uses the keyless MediaWiki opensearch API (`origin=*` for CORS). If it fails, the
  info window says the data could not be fetched.
- **What was broken / changed in the 2026 revival**:
  - A Google Maps API key was hardcoded in `index.html`; it was removed from the code, purged from git
    history and deleted in Google Cloud in 2026.
  - jQuery 1.11 and Knockout 3.4 were vendored in `js/libs/`, and Bootstrap 3.3.7 came from a CDN.
    Now pinned npm packages (Knockout 3.5.3, Bootstrap 3.4.1 CSS only); jQuery and Bootstrap JS
    were dropped because nothing needed them.
  - Wikipedia was called over JSONP; now `fetch` with CORS.
  - The info window's `closeclick` listener was re-added on every open; now registered once.
- `npm audit` reports Bootstrap 3 advisories for its tooltip/popover/data-attribute JavaScript. Only
  Bootstrap's CSS is used here, so they don't apply; moving to Bootstrap 5 would change the look.
- `google.maps.Marker` is deprecated in favour of `AdvancedMarkerElement` but still works; it is
  kept because the drop and bounce animations rely on it.
