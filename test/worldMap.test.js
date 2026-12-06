import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createWorldMap, infoWindowContent } from '../src/worldMap.js';
import { createFakeMaps } from './fakeGoogleMaps.js';

const PLACES = [
  { title: 'France', location: { lat: 48.85, lng: 2.35 }, content: '<ul>fr</ul>' },
  { title: 'Peru', location: { lat: -12.05, lng: -77.04 }, content: '<ul>pe</ul>' },
];

function setup() {
  const maps = createFakeMaps();
  const element = {};
  const places = PLACES.map((place) => ({ ...place }));
  const worldMap = createWorldMap(maps, element, places);
  const [infoWindow] = maps.created.infoWindows;
  const [franceMarker, peruMarker] = maps.created.markers;
  return { maps, element, places, worldMap, infoWindow, franceMarker, peruMarker };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('infoWindowContent', () => {
  it('shows the escaped title above the article list', () => {
    expect(infoWindowContent({ title: 'A<B', content: '<ul></ul>' })).toBe(
      '<div>A&lt;B</div><ul></ul>',
    );
  });
});

describe('createWorldMap', () => {
  it('creates one dropping marker per place and fits the map to them', () => {
    const { maps, element, franceMarker, peruMarker } = setup();
    const map = franceMarker.map;

    expect(map.element).toBe(element);
    expect(map.options.mapTypeControl).toBe(false);
    expect(maps.created.markers).toHaveLength(2);
    expect(franceMarker.options).toMatchObject({
      title: 'France',
      position: PLACES[0].location,
      animation: 'DROP',
    });
    expect(peruMarker.map).toBe(map);

    const [bounds] = map.fitBounds.mock.calls[0];
    expect(bounds.points).toEqual([PLACES[0].location, PLACES[1].location]);
  });

  it('opens the shared info window and bounces the marker when a place is selected', () => {
    const { places, worldMap, infoWindow, peruMarker } = setup();
    peruMarker.setAnimation(null);

    worldMap.selectPlace(places[1]);

    expect(infoWindow.content).toBe('<div>Peru</div><ul>pe</ul>');
    expect(infoWindow.open).toHaveBeenCalledWith({ map: peruMarker.map, anchor: peruMarker });
    expect(peruMarker.getAnimation()).toBe('BOUNCE');

    vi.advanceTimersByTime(700);
    expect(peruMarker.getAnimation()).toBeNull();
  });

  it('selects the place when its marker is clicked', () => {
    const { infoWindow, franceMarker } = setup();
    franceMarker.trigger('click');
    expect(infoWindow.content).toContain('France');
    expect(infoWindow.open).toHaveBeenCalledTimes(1);
  });

  it('does not reopen the info window for the place it already shows', () => {
    const { places, worldMap, infoWindow } = setup();
    worldMap.selectPlace(places[0]);
    worldMap.selectPlace(places[0]);
    expect(infoWindow.open).toHaveBeenCalledTimes(1);

    infoWindow.trigger('closeclick');
    worldMap.selectPlace(places[0]);
    expect(infoWindow.open).toHaveBeenCalledTimes(2);
  });

  it('registers the closeclick listener only once', () => {
    const { places, worldMap, infoWindow } = setup();
    worldMap.selectPlace(places[0]);
    worldMap.selectPlace(places[1]);
    expect(infoWindow.listeners.closeclick).toHaveLength(1);
  });

  it('stops a bouncing marker when it is selected again', () => {
    const { places, worldMap, franceMarker } = setup();
    franceMarker.setAnimation('BOUNCE');
    worldMap.selectPlace(places[0]);
    expect(franceMarker.getAnimation()).toBeNull();
  });

  it('hides and shows markers', () => {
    const { places, worldMap, franceMarker } = setup();
    const map = franceMarker.map;

    worldMap.showPlace(places[0], false);
    expect(franceMarker.map).toBeNull();

    worldMap.showPlace(places[0], true);
    expect(franceMarker.map).toBe(map);
  });

  it('refreshes the info window only for the place it shows', () => {
    const { places, worldMap, infoWindow } = setup();
    worldMap.selectPlace(places[0]);

    places[1].content = 'new peru';
    worldMap.refreshPlace(places[1]);
    expect(infoWindow.content).toBe('<div>France</div><ul>fr</ul>');

    places[0].content = 'new france';
    worldMap.refreshPlace(places[0]);
    expect(infoWindow.content).toBe('<div>France</div>new france');
  });
});
