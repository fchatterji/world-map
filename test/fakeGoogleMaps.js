import { vi } from 'vitest';

// Minimal stand-in for the `google.maps` namespace, recording what the app does with it.
export function createFakeMaps() {
  class Listenable {
    listeners = {};
    addListener(event, handler) {
      (this.listeners[event] ??= []).push(handler);
    }
    trigger(event) {
      for (const handler of this.listeners[event] ?? []) handler();
    }
  }

  class Map {
    constructor(element, options) {
      this.element = element;
      this.options = options;
      this.fitBounds = vi.fn();
    }
  }

  class Marker extends Listenable {
    constructor(options) {
      super();
      this.options = options;
      this.map = options.map;
      this.animation = options.animation;
    }
    setMap(map) {
      this.map = map;
    }
    getAnimation() {
      return this.animation;
    }
    setAnimation(animation) {
      this.animation = animation;
    }
  }

  class InfoWindow extends Listenable {
    content = '';
    open = vi.fn();
    setContent(content) {
      this.content = content;
    }
  }

  class LatLngBounds {
    points = [];
    extend(point) {
      this.points.push(point);
    }
  }

  const maps = {
    Animation: { DROP: 'DROP', BOUNCE: 'BOUNCE' },
    created: { markers: [], infoWindows: [] },
    Map,
    LatLngBounds,
    Marker: class extends Marker {
      constructor(options) {
        super(options);
        maps.created.markers.push(this);
      }
    },
    InfoWindow: class extends InfoWindow {
      constructor() {
        super();
        maps.created.infoWindows.push(this);
      }
    },
  };
  return maps;
}
