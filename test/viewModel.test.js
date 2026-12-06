import { describe, expect, it, vi } from 'vitest';
import { MarkersViewModel, matchesFilter } from '../src/viewModel.js';
import { locations } from '../src/locations.js';

function setup() {
  const places = locations.map((location) => ({ ...location }));
  const map = { showPlace: vi.fn(), selectPlace: vi.fn() };
  const viewModel = new MarkersViewModel(places, map);
  return { places, map, viewModel };
}

const titles = (places) => places.map((place) => place.title);

describe('matchesFilter', () => {
  it('matches case-insensitive substrings', () => {
    expect(matchesFilter('Colombia', 'lom')).toBe(true);
    expect(matchesFilter('Colombia', 'COL')).toBe(true);
    expect(matchesFilter('Colombia', 'peru')).toBe(false);
  });

  it('treats an empty or blank filter as matching everything', () => {
    expect(matchesFilter('France', '')).toBe(true);
    expect(matchesFilter('France', '   ')).toBe(true);
  });
});

describe('MarkersViewModel', () => {
  it('lists every place and shows every marker when there is no filter', () => {
    const { places, map, viewModel } = setup();

    expect(titles(viewModel.filteredMarkers())).toEqual(titles(places));
    expect(map.showPlace).toHaveBeenCalledTimes(places.length);
    for (const place of places) expect(map.showPlace).toHaveBeenCalledWith(place, true);
  });

  it('filters the list and hides markers that do not match', () => {
    const { places, map, viewModel } = setup();
    map.showPlace.mockClear();

    viewModel.filter('u');

    expect(titles(viewModel.filteredMarkers())).toEqual(['USA', 'Peru']);
    const france = places.find((place) => place.title === 'France');
    const peru = places.find((place) => place.title === 'Peru');
    expect(map.showPlace).toHaveBeenCalledWith(france, false);
    expect(map.showPlace).toHaveBeenCalledWith(peru, true);
  });

  it('shows everything again when the filter is cleared', () => {
    const { places, viewModel } = setup();
    viewModel.filter('zzz');
    expect(viewModel.filteredMarkers()).toEqual([]);

    viewModel.filter('');
    expect(viewModel.filteredMarkers()).toHaveLength(places.length);
  });

  it('selects the clicked place on the map', () => {
    const { places, map, viewModel } = setup();
    viewModel.itemIsClicked(places[2]);
    expect(map.selectPlace).toHaveBeenCalledWith(places[2]);
  });
});
