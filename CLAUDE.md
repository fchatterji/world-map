# World map

Single-page map of a few world locations with Wikipedia links (2016 Udacity project, revived).
Stack: Vite, Knockout 3.5, Bootstrap 3.4 CSS, Google Maps JavaScript API, Wikipedia opensearch.
Vitest + jsdom for tests, ESLint + Prettier.

## Commands

- Install: `npm.cmd install` (Node 24, see `.nvmrc`)
- Run / dev server: `npm.cmd run dev` on port 5184; `open: false` is set in `vite.config.js`, so it
  never opens a browser. Needs `VITE_GOOGLE_MAPS_API_KEY` in `.env` (copy `.env.example`).
- Test: `npm.cmd test`
- Lint / build: `npm.cmd run lint`, `npm.cmd run format`, `npm.cmd run build` (output in `dist/`)

## Architecture

- `src/main.js`: entry. Builds `places` from `src/locations.js` (each with a `content` HTML
  string), awaits `loadGoogleMaps(key)`, then `createWorldMap(google.maps, #map, places)` and
  `ko.applyBindings(new MarkersViewModel(places, worldMap))`. Then fetches Wikipedia HTML per place
  and calls `worldMap.refreshPlace(place)`. On load failure (or `gm_authFailure`) it replaces
  `.row` with an error message.
- `src/worldMap.js`: all Google Maps calls. Takes the `maps` namespace as an argument so tests use
  `test/fakeGoogleMaps.js`. Exposes `selectPlace`, `showPlace`, `refreshPlace`.
- `src/viewModel.js`: Knockout view model; `filteredMarkers` computed calls `showPlace` for each
  place. `index.html` binds `filter`, `filteredMarkers` and `itemIsClicked`.
- `src/wikipedia.js`: opensearch URL, `fetchArticles` (injectable `fetch`), escaped HTML list,
  error fallback text.

## Conventions

- ES modules, 2-space indent, single quotes, Prettier width 100.
- Keep Google Maps and `fetch` injectable so logic stays testable without network.
- Escape any text inserted into info-window HTML (`src/html.js`).

## Rules

- Never commit `.env` or any API key; the key comes only from `VITE_GOOGLE_MAPS_API_KEY`.
- Keep the look (Bootstrap 3 layout, heading, marker animations); don't upgrade to Bootstrap 4/5.
- Public repo: no personal data. Default branch is `master`: commit there and push.
