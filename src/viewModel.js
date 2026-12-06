import ko from 'knockout';

export function matchesFilter(title, filter) {
  return title.toLowerCase().includes(filter.trim().toLowerCase());
}

// Knockout view model for the side list: filters places and keeps the map markers in sync.
// `showPlace(place, visible)` and `selectPlace(place)` are provided by the map.
export class MarkersViewModel {
  constructor(places, { showPlace, selectPlace }) {
    this.filter = ko.observable('');

    this.filteredMarkers = ko.computed(() => {
      const filter = this.filter();
      return places.filter((place) => {
        const visible = matchesFilter(place.title, filter);
        showPlace(place, visible);
        return visible;
      });
    });

    this.itemIsClicked = (place) => selectPlace(place);
  }
}
