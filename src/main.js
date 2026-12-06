import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/css/bootstrap-theme.min.css';
import '../css/style.css';
import ko from 'knockout';
import { locations } from './locations.js';
import { loadGoogleMaps } from './googleMaps.js';
import { createWorldMap } from './worldMap.js';
import { MarkersViewModel } from './viewModel.js';
import { LOADING_MESSAGE, loadArticlesHtml } from './wikipedia.js';

const MAP_ERROR = 'Sorry, there was a problem when loading google maps. Please try again later.';

function showMapError() {
  document.querySelector('.row').textContent = MAP_ERROR;
}

// Google calls this global when the key is invalid or not authorised for this site.
window.gm_authFailure = showMapError;

async function start() {
  const places = locations.map((location) => ({ ...location, content: LOADING_MESSAGE }));

  let maps;
  try {
    maps = await loadGoogleMaps(import.meta.env.VITE_GOOGLE_MAPS_API_KEY);
  } catch (error) {
    console.error(error);
    showMapError();
    return;
  }

  const worldMap = createWorldMap(maps, document.getElementById('map'), places);
  ko.applyBindings(new MarkersViewModel(places, worldMap));

  for (const place of places) {
    loadArticlesHtml(place.title).then((html) => {
      place.content = html;
      worldMap.refreshPlace(place);
    });
  }
}

start();
