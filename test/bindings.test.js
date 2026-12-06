// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ko from 'knockout';
import { MarkersViewModel } from '../src/viewModel.js';
import { locations } from '../src/locations.js';

// Applies the view model to the real index.html markup to check the Knockout bindings.
const html = readFileSync(resolve(import.meta.dirname, '../index.html'), 'utf8');
const body = html.match(/<body>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '');

let map;
let places;

beforeEach(() => {
  document.body.innerHTML = body;
  places = locations.map((location) => ({ ...location }));
  map = { showPlace: vi.fn(), selectPlace: vi.fn() };
  ko.applyBindings(new MarkersViewModel(places, map), document.body);
  return () => ko.cleanNode(document.body);
});

const buttonLabels = () => [...document.querySelectorAll('button')].map((b) => b.textContent);

describe('index.html bindings', () => {
  it('renders one button per location', () => {
    expect(buttonLabels()).toEqual(locations.map((location) => location.title));
  });

  it('filters the buttons as the user types', () => {
    const input = document.querySelector('input');
    input.value = 'bra';
    input.dispatchEvent(new Event('input'));
    expect(buttonLabels()).toEqual(['Brazil']);
  });

  it('selects the place on the map when its button is clicked', () => {
    document.querySelectorAll('button')[4].click();
    expect(map.selectPlace).toHaveBeenCalledWith(places[4]);
  });
});
