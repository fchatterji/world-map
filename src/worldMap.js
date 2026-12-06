import { escapeHtml } from './html.js';

const BOUNCE_MS = 700;

export function infoWindowContent(place) {
  return `<div>${escapeHtml(place.title)}</div>${place.content}`;
}

// Draws one marker per place on a Google map and shares a single info window between them.
// `maps` is the `google.maps` namespace (injected so tests can pass a fake).
export function createWorldMap(maps, element, places) {
  const map = new maps.Map(element, {
    center: { lat: 40.7413549, lng: -73.9980244 },
    zoom: 13,
    mapTypeControl: false,
  });

  const infoWindow = new maps.InfoWindow();
  let openPlace = null;
  infoWindow.addListener('closeclick', () => {
    openPlace = null;
  });

  const markers = new Map();
  const bounds = new maps.LatLngBounds();
  for (const place of places) {
    const marker = new maps.Marker({
      map,
      position: place.location,
      title: place.title,
      animation: maps.Animation.DROP,
    });
    marker.addListener('click', () => selectPlace(place));
    markers.set(place, marker);
    bounds.extend(place.location);
  }
  map.fitBounds(bounds);

  function toggleBounce(marker) {
    if (marker.getAnimation()) {
      marker.setAnimation(null);
    } else {
      marker.setAnimation(maps.Animation.BOUNCE);
      setTimeout(() => marker.setAnimation(null), BOUNCE_MS);
    }
  }

  function selectPlace(place) {
    const marker = markers.get(place);
    if (openPlace !== place) {
      openPlace = place;
      infoWindow.setContent(infoWindowContent(place));
      infoWindow.open({ map, anchor: marker });
    }
    toggleBounce(marker);
  }

  function showPlace(place, visible) {
    markers.get(place).setMap(visible ? map : null);
  }

  // Re-render the info window if it is open on `place` (e.g. once its articles have loaded).
  function refreshPlace(place) {
    if (openPlace === place) {
      infoWindow.setContent(infoWindowContent(place));
    }
  }

  return { selectPlace, showPlace, refreshPlace };
}
