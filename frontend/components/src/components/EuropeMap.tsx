import React, { useEffect, useRef, useImperativeHandle, useState } from 'react';
import {
  Map as MapGL,
  NavigationControl,
  Marker,
  Popup,
  LngLatBounds,
  type GeoJSONSource,
  type Point,
  type FilterSpecification,
  type LayerSpecification,
  type LngLat,
  type LngLatLike,
  type ExpressionSpecification,
} from 'maplibre-gl';
import { HISTORY_ZONE_COLORS } from './historyZoneColors';
import styles from './EuropeMap.module.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Feature, FeatureCollection, GeoJsonProperties, Geometry, LineString, Position } from 'geojson';

const INITIAL_VIEW = {
  center: [4, 52.5] as [number, number],
  zoom: 3.6,
};
const NOTHING_FILTER: FilterSpecification = ['==', ['get', 'country'], ''];

const COUNTRY_FILL_COLOR: ExpressionSpecification = [
  'match',
  ['get', 'country'],

  ['Albania', 'Cyprus No Mans Area', 'Czechia', 'Finland', 'Iceland', 'Italy', 'Lithuania', 'Netherlands', 'Republic of Serbia', 'Ukraine'],
  '#4bd472',

  ['Estonia', 'France', 'Greece', 'Hungary', 'Kosovo', 'Malta', 'Norway', 'Poland', 'Portugal', 'Vatican'],
  '#da0468',

  ['Austria', 'Belgium', 'Cyprus', 'Denmark', 'Montenegro', 'Romania', 'Russia', 'Spain', 'Sweden', 'United Kingdom'],
  '#d22a04',

  ['Croatia', 'Latvia', 'Luxembourg', 'Moldova', 'Monaco', 'North Macedonia', 'Northern Cyprus', 'San Marino', 'Switzerland', 'Turkey'],
  '#3807dc',

  ['Andorra', 'Belarus', 'Bosnia and Herzegovina', 'Bulgaria', 'Germany', 'Ireland', 'Liechtenstein', 'Slovakia', 'Slovenia'],
  '#d89206',

  '#daa208',
];
const MAP_THEMES = {
  light: {
    style: 'https://tiles.openfreemap.org/styles/liberty',
    water: '#b9ddf0bf',
    outline: '#f5f5f5',
    fillOpacity: 0.38,
    history: {
      land: '#f4eee1',
      landOpacity: 0.94,
      border: '#38425c',
      borderOpacity: 0.9,
      occupationOpacity: 0.38,
      front: '#b8460f',
      highlight: '#0b7285',
    },
  },
  dark: {
    style: 'https://tiles.openfreemap.org/styles/dark',
    water: '#0d2238',
    outline: '#8a96b4',
    fillOpacity: 0.42,
    history: {
      land: '#1d2839',
      landOpacity: 0.94,
      border: '#c3cee6',
      borderOpacity: 0.85,
      occupationOpacity: 0.5,
      front: '#ff9a5a',
      highlight: '#63d4e0',
    },
  },
} as const;
/* Barva, ki se ne ponovi v paleti držav, da je iskana država nedvoumna. */
const HIGHLIGHT_FILL_COLOR = '#0bbcd6';

const COUNTRY_COLORS: Record<string, string> = {
  Albania: '#4bd472',
  'Cyprus No Mans Area': '#4bd472',
  Czechia: '#4bd472',
  Finland: '#4bd472',
  Iceland: '#4bd472',
  Italy: '#4bd472',
  Lithuania: '#4bd472',
  Netherlands: '#4bd472',
  'Republic of Serbia': '#4bd472',
  Ukraine: '#4bd472',

  Estonia: '#da0468',
  France: '#da0468',
  Greece: '#da0468',
  Hungary: '#da0468',
  Kosovo: '#da0468',
  Malta: '#da0468',
  Norway: '#da0468',
  Poland: '#da0468',
  Portugal: '#da0468',
  Vatican: '#da0468',

  Austria: '#d22a04',
  Belgium: '#d22a04',
  Cyprus: '#d22a04',
  Denmark: '#d22a04',
  Montenegro: '#d22a04',
  Romania: '#d22a04',
  Russia: '#d22a04',
  Spain: '#d22a04',
  Sweden: '#d22a04',
  'United Kingdom': '#d22a04',

  Croatia: '#3807dc',
  Latvia: '#3807dc',
  Luxembourg: '#3807dc',
  Moldova: '#3807dc',
  Monaco: '#3807dc',
  'North Macedonia': '#3807dc',
  'Northern Cyprus': '#3807dc',
  'San Marino': '#3807dc',
  Switzerland: '#3807dc',
  Turkey: '#3807dc',

  Andorra: '#d89206',
  Belarus: '#d89206',
  'Bosnia and Herzegovina': '#d89206',
  Bulgaria: '#d89206',
  Germany: '#d89206',
  Ireland: '#d89206',
  Liechtenstein: '#d89206',
  Slovakia: '#d89206',
  Slovenia: '#d89206',
};

const getCountryColor = (country: unknown) =>
  typeof country === 'string' ? COUNTRY_COLORS[country] ?? '#daa208' : '#daa208';

const ANSWER_LINE_SOURCE = 'answer-connector-source';
const ANSWER_LINE_LAYER = 'answer-connector-layer';

const HISTORY_LAND_SOURCE = 'history-land-source';
const HISTORY_LAND_LAYER = 'history-land-fill';
const HISTORY_BORDERS_SOURCE = 'history-borders-source';
const HISTORY_BORDERS_LAYER = 'history-borders-line';
const HISTORY_OVERLAYS_SOURCE = 'history-overlays-source';
const HISTORY_OCCUPATION_FILL_LAYER = 'history-occupation-fill';
const HISTORY_OCCUPATION_LINE_LAYER = 'history-occupation-line';
const HISTORY_FRONT_LAYER = 'history-front-line';
const HISTORY_HIGHLIGHT_FILL_LAYER = 'history-highlight-fill';
const HISTORY_HIGHLIGHT_LINE_LAYER = 'history-highlight-line';

const HISTORY_OCCUPATION_FILL_COLOR: ExpressionSpecification = [
  'match',
  ['get', 'zone'],
  'de', HISTORY_ZONE_COLORS.de,
  'it', HISTORY_ZONE_COLORS.it,
  'hu', HISTORY_ZONE_COLORS.hu,
  '#6b7280',
];

export interface EuropeMapRefHandle {
  remove: (r: Marker | Popup) => void;
  addMarker: (lngLat: LngLat) => Marker | null;
  addPopup: (lngLat: LngLat, content: string) => Popup | null;
  clear: () => void;
  highlightCountries: (countries: string[] | null) => void;
  focusCountries: (countries: string[] | null) => void;
  showAnswerLocation: (lngLat: LngLat) => void;
  addDottedLine: (start: LngLat, end: LngLat) => void;
  /** Moves the map to a dated slice view, used by the history quiz. */
  focusHistory: (center: LngLatLike, zoom: number) => void;

  addAnswerMarker: (lngLat: LngLat) => Marker | null;
  addAnswerPopup: (
    lngLat: LngLat,
    locationName: string,
    fact: string,
    distance: string,
    distanceTier: 'good' | 'medium' | 'far',
  ) => Popup | null;
}

export type EuropeMapClickEvent = {
  country?: string;
  city?: string;
  point: Point;
  lngLat: LngLat;
};

export type EuropeMapDisplay = {
  country?: boolean;
  city?: boolean;
  navigation?: boolean;
  hideModernPolitics?: boolean;
  lockNavigation?: boolean;
};

export type EuropeMapTheme = 'light' | 'dark';

export type HistoryMapLayerProperties = {
  id: string;
  kind: 'border' | 'occupation' | 'front';
  zone?: 'de' | 'it' | 'hu';
  label?: string;
};

/** One dated historical slice rendered on top of the physical base. */
export type HistoryMapSliceData = {
  id: string;
  date: string;
  caption: string;
  borderNote: string;
  borders: FeatureCollection<Geometry, GeoJsonProperties>;
  overlays: FeatureCollection<Geometry, GeoJsonProperties>;
};

export type EuropeMapHistory = {
  slices: HistoryMapSliceData[];
  activeSliceId: string;
  /** Feature ids highlighted after the answer is checked. */
  highlightIds?: string[];
  attribution: string;
};

type MapProps = {
  display?: EuropeMapDisplay;
  geojson: FeatureCollection<Geometry, GeoJsonProperties>;
  /** Chosen when the map is created, remount the map (change its key) to switch theme. */
  theme?: EuropeMapTheme;
  /** Physical base of the historical slices, for example Natural Earth land polygons. */
  land?: FeatureCollection<Geometry, GeoJsonProperties>;
  /** Dated historical layers, rendered from the data the app passes in. */
  history?: EuropeMapHistory;

  onLoaded?: () => void;
  onClick?: (data: EuropeMapClickEvent) => void;
};

export type EuropeMapProps = MapProps &
  Omit<React.ComponentProps<'div'>, keyof MapProps | 'ref'> & {
    ref?: React.Ref<EuropeMapRefHandle>;
  };

const updateSymbolVisibility = (map: MapGL, layer: LayerSpecification) => {
  const id = layer.id;

  const shouldHide =
    layer.type === 'symbol' ||
    /^(road|tunnel|bridge|building|aeroway|highway|railway)/.test(id) ||
    /park|protected|national/i.test(id) ||
    id === 'boundary_3' ||
    id === 'boundary_state' ||
    [
      'landcover_grass',
      'landcover_ice',
      'landcover_wetland',
      'landcover_sand',
      'landuse_pitch',
      'landuse_track',
      'landuse_cemetery',
      'landuse_hospital',
      'landuse_school',
    ].includes(id);

  if (shouldHide) {
    map.setLayoutProperty(id, 'visibility', 'none');
  }
};

const isModernPoliticalLayer = (layer: LayerSpecification) =>
  ['data-layer', 'country-outlines', 'highlight-fill', 'highlight-line'].includes(layer.id) ||
  ('source-layer' in layer && layer['source-layer'] === 'boundary') ||
  /^(boundary|admin)[_-]/i.test(layer.id) ||
  (layer.type === 'symbol' && /country|state|province/i.test(layer.id));

const ringArea = (ring: Position[]) =>
  Math.abs(
    ring.reduce((sum, [lng, lat], index) => {
      const [nextLng, nextLat] = ring[(index + 1) % ring.length];
      return sum + lng * nextLat - nextLng * lat;
    }, 0),
  ) / 2;

// Samo največji del države, da čezmorska ozemlja (npr. Francije) ne odmaknejo pogleda iz Evrope
const countryBounds = (feature: Feature<Geometry, GeoJsonProperties>): LngLatBounds | null => {
  const { geometry } = feature;
  if (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon') {
    return null;
  }

  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const mainland = polygons.reduce((largest, polygon) =>
    ringArea(polygon[0]) > ringArea(largest[0]) ? polygon : largest,
  );

  const bounds = new LngLatBounds();
  for (const [lng, lat] of mainland[0]) {
    bounds.extend([lng, lat]);
  }

  return bounds;
};

const pointInRing = (point: LngLat, ring: Position[]) => {
  let inside = false;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];

    if (
      (yi > point.lat) !== (yj > point.lat) &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }

  return inside;
};

const containsPoint = (
  feature: Feature<Geometry, GeoJsonProperties>,
  point: LngLat,
) => {
  const geometry = feature.geometry;

  if (geometry.type === 'Polygon') {
    return (
      pointInRing(point, geometry.coordinates[0]) &&
      !geometry.coordinates.slice(1).some((ring) => pointInRing(point, ring))
    );
  }

  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.some(
      (polygon) =>
        pointInRing(point, polygon[0]) &&
        !polygon.slice(1).some((ring) => pointInRing(point, ring)),
    );
  }

  return false;
};

const historyHighlightFilter = (ids: string[] | undefined): FilterSpecification =>
  ids && ids.length > 0 ? ['in', ['get', 'id'], ['literal', ids]] : NOTHING_FILTER;

const removeHistoryLayers = (map: MapGL) => {
  for (const layer of [
    HISTORY_HIGHLIGHT_LINE_LAYER,
    HISTORY_HIGHLIGHT_FILL_LAYER,
    HISTORY_FRONT_LAYER,
    HISTORY_OCCUPATION_LINE_LAYER,
    HISTORY_OCCUPATION_FILL_LAYER,
    HISTORY_BORDERS_LAYER,
    HISTORY_LAND_LAYER,
  ]) {
    if (map.getLayer(layer)) map.removeLayer(layer);
  }

  for (const source of [HISTORY_OVERLAYS_SOURCE, HISTORY_BORDERS_SOURCE, HISTORY_LAND_SOURCE]) {
    if (map.getSource(source)) map.removeSource(source);
  }
};

const syncHistoryLayers = (
  map: MapGL,
  { land, history, theme }: { land?: FeatureCollection<Geometry, GeoJsonProperties>; history?: EuropeMapHistory; theme: EuropeMapTheme },
) => {
  const colors = MAP_THEMES[theme].history;
  const slice = history
    ? (history.slices.find(({ id }) => id === history.activeSliceId) ?? history.slices[0])
    : undefined;

  if (!history || !slice) {
    removeHistoryLayers(map);
    return;
  }

  if (land) {
    const data = land as FeatureCollection<Geometry, GeoJsonProperties>;
    if (map.getSource(HISTORY_LAND_SOURCE)) {
      (map.getSource(HISTORY_LAND_SOURCE) as GeoJSONSource).setData(data);
    } else {
      map.addSource(HISTORY_LAND_SOURCE, { type: 'geojson', data });
    }

    if (!map.getLayer(HISTORY_LAND_LAYER)) {
      map.addLayer({
        id: HISTORY_LAND_LAYER,
        type: 'fill',
        source: HISTORY_LAND_SOURCE,
        paint: {
          'fill-color': colors.land,
          'fill-opacity': colors.landOpacity,
        },
      });
    }
  }

  if (map.getSource(HISTORY_BORDERS_SOURCE)) {
    (map.getSource(HISTORY_BORDERS_SOURCE) as GeoJSONSource).setData(slice.borders);
  } else {
    map.addSource(HISTORY_BORDERS_SOURCE, {
      type: 'geojson',
      data: slice.borders,
      attribution: history.attribution,
    });
  }

  if (map.getSource(HISTORY_OVERLAYS_SOURCE)) {
    (map.getSource(HISTORY_OVERLAYS_SOURCE) as GeoJSONSource).setData(slice.overlays);
  } else {
    map.addSource(HISTORY_OVERLAYS_SOURCE, { type: 'geojson', data: slice.overlays });
  }

  if (!map.getLayer(HISTORY_BORDERS_LAYER)) {
    map.addLayer({
      id: HISTORY_BORDERS_LAYER,
      type: 'line',
      source: HISTORY_BORDERS_SOURCE,
      paint: {
        'line-color': colors.border,
        'line-width': 1.5,
        'line-opacity': colors.borderOpacity,
      },
    });
  }

  if (!map.getLayer(HISTORY_OCCUPATION_FILL_LAYER)) {
    map.addLayer({
      id: HISTORY_OCCUPATION_FILL_LAYER,
      type: 'fill',
      source: HISTORY_OVERLAYS_SOURCE,
      filter: ['==', ['get', 'kind'], 'occupation'],
      paint: {
        'fill-color': HISTORY_OCCUPATION_FILL_COLOR,
        'fill-opacity': colors.occupationOpacity,
      },
    });
  }

  if (!map.getLayer(HISTORY_OCCUPATION_LINE_LAYER)) {
    map.addLayer({
      id: HISTORY_OCCUPATION_LINE_LAYER,
      type: 'line',
      source: HISTORY_OVERLAYS_SOURCE,
      filter: ['==', ['get', 'kind'], 'occupation'],
      paint: {
        'line-color': HISTORY_OCCUPATION_FILL_COLOR,
        'line-width': 1.6,
        'line-opacity': 0.85,
      },
    });
  }

  if (!map.getLayer(HISTORY_FRONT_LAYER)) {
    map.addLayer({
      id: HISTORY_FRONT_LAYER,
      type: 'line',
      source: HISTORY_OVERLAYS_SOURCE,
      filter: ['==', ['get', 'kind'], 'front'],
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': colors.front,
        'line-width': 2.8,
        'line-dasharray': [2, 1.4],
      },
    });
  }

  const filter = historyHighlightFilter(history.highlightIds);

  if (!map.getLayer(HISTORY_HIGHLIGHT_FILL_LAYER)) {
    map.addLayer({
      id: HISTORY_HIGHLIGHT_FILL_LAYER,
      type: 'fill',
      source: HISTORY_OVERLAYS_SOURCE,
      filter,
      paint: {
        'fill-color': colors.highlight,
        'fill-opacity': 0.24,
      },
    });
  } else {
    map.setFilter(HISTORY_HIGHLIGHT_FILL_LAYER, filter);
  }

  if (!map.getLayer(HISTORY_HIGHLIGHT_LINE_LAYER)) {
    map.addLayer({
      id: HISTORY_HIGHLIGHT_LINE_LAYER,
      type: 'line',
      source: HISTORY_OVERLAYS_SOURCE,
      filter,
      paint: {
        'line-color': colors.highlight,
        'line-width': 3.4,
        'line-opacity': 1,
      },
    });
  } else {
    map.setFilter(HISTORY_HIGHLIGHT_LINE_LAYER, filter);
  }

  if (map.getLayer(HISTORY_BORDERS_LAYER)) {
    map.setPaintProperty(HISTORY_BORDERS_LAYER, 'line-color', colors.border);
  }
};

const createMap = (
  container: HTMLDivElement,
  { display, geojson, theme = 'light' }: MapProps,
): MapGL => {
  const mapTheme = MAP_THEMES[theme];
  const compactAttribution =
    typeof window !== 'undefined' &&
    window.matchMedia('(max-width: 600px)').matches;

  const map = new MapGL({
    container,
    style: mapTheme.style,
    center: INITIAL_VIEW.center,
    zoom: INITIAL_VIEW.zoom,
    minZoom: 3,
    maxZoom: 10,
    attributionControl: { compact: compactAttribution },
    dragPan: !display?.lockNavigation,
    scrollZoom: !display?.lockNavigation,
    boxZoom: false,
    doubleClickZoom: false,
    keyboard: false,
    touchZoomRotate: false,
    dragRotate: false,
  });

  map.once('style.load', () => {
    map.setProjection({ type: 'globe' });
  });

  if (display?.navigation) {
    map.addControl(new NavigationControl(), 'top-right');
  }

  map.once('load', () => {
    map.getStyle().layers.forEach((layer) => {
      if (layer.type === 'symbol') {
        const isCityLayer = layer.id.includes('city');
        const isCountryLayer = layer.id.includes('country');

        if (isCityLayer || isCountryLayer) {
          map.setLayoutProperty(layer.id, 'text-font', ['Open Sans Regular', 'Arial Unicode MS Regular']);
        }
      }

      updateSymbolVisibility(map, layer);
    });

    if (map.getLayer('water')) {
      map.setPaintProperty('water', 'fill-color', mapTheme.water);
    }

    map.addSource('data', {
      type: 'geojson',
      data: geojson,
    });

    map.addLayer({
      id: 'data-layer',
      type: 'fill',
      source: 'data',
      paint: {
        'fill-color': COUNTRY_FILL_COLOR,
        'fill-opacity': mapTheme.fillOpacity,
      },
    }, 'water');

    map.addLayer({
      id: 'country-outlines',
      type: 'line',
      source: 'data',
      paint: {
        'line-color': mapTheme.outline,
        'line-width': 1.7,
        'line-opacity': 0.85,
      },
    });

    map.addLayer({
      id: 'highlight-fill',
      type: 'fill',
      source: 'data',
      filter: NOTHING_FILTER,
      paint: {
        'fill-color': HIGHLIGHT_FILL_COLOR,
        'fill-opacity': 0.68,
      },
    });

    map.addLayer({
      id: 'highlight-line',
      type: 'line',
      source: 'data',
      filter: NOTHING_FILTER,
      paint: {
        'line-color': mapTheme.outline,
        'line-width': 4.2,
        'line-opacity': 1,
      },
    });
  });

  return map;
};

const EuropeMap = ({ ref, ...props }: EuropeMapProps) => {
  const { display, geojson, theme, land, history, onClick, onLoaded, ...rest } = props;

  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<MapGL>(null);
  const markers = useRef<Marker[]>([]);
  const popups = useRef<Popup[]>([]);
  const handlersRef = useRef({ onClick, onLoaded });
  const geojsonRef = useRef(geojson);
  const answerColorRef = useRef('#daa208');
  const [mapReady, setMapReady] = useState(false);
  const hideModernPolitics = display?.hideModernPolitics ?? false;
  const hideModernPoliticsRef = useRef(hideModernPolitics);
  const lockNavigation = display?.lockNavigation ?? false;
  const lockNavigationRef = useRef(lockNavigation);

  const getAnswerColor = (lngLat: LngLat) => {
    if (hideModernPoliticsRef.current) return '#334155';
    const feature = geojsonRef.current.features.find((feature) =>
      containsPoint(feature, lngLat),
    );
    const color = getCountryColor(feature?.properties?.country);
    answerColorRef.current = color;
    return color;
  };

  useEffect(() => {
    handlersRef.current.onClick = onClick;
    handlersRef.current.onLoaded = onLoaded;
    geojsonRef.current = geojson;
  }, [onClick, onLoaded, geojson]);

  useEffect(() => {
    if (mapContainer.current && !mapInstance.current) {
      const instance = createMap(mapContainer.current, { display, geojson, theme });

      instance.on('idle', () => {
        setMapReady(true);
        handlersRef.current.onLoaded?.();
      });
      instance.on('click', (event) => {
        const features = instance.queryRenderedFeatures(event.point);
        const relevantFeatures = features.filter((feature) => feature.layer.id === 'data-layer');
        const clickedFeature =
          relevantFeatures.find((feature) => 'city' in feature.properties && 'country' in feature.properties) ??
          relevantFeatures.find((feature) => 'city' in feature.properties || 'country' in feature.properties);

        handlersRef.current.onClick?.({
          lngLat: event.lngLat,
          point: event.point,
          city: clickedFeature?.properties.city,
          country: clickedFeature?.properties.country,
        });
      });

      mapInstance.current = instance;
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    lockNavigationRef.current = lockNavigation;
    const map = mapInstance.current;
    if (!map) return;

    if (lockNavigation) {
      map.dragPan.disable();
      map.scrollZoom.disable();
    } else {
      map.dragPan.enable();
      map.scrollZoom.enable();
    }
  }, [lockNavigation]);

  useEffect(() => {
    hideModernPoliticsRef.current = hideModernPolitics;
    const map = mapInstance.current;
    if (!map || !hideModernPolitics) return;

    const restoreVisibility: (() => void)[] = [];
    const hidePoliticalLayers = () => {
      for (const layer of map.getStyle().layers.filter(isModernPoliticalLayer)) {
        const { id } = layer;
        const visibility = map.getLayoutProperty(id, 'visibility') ?? 'visible';
        map.setLayoutProperty(id, 'visibility', 'none');
        restoreVisibility.push(() => {
          if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', visibility);
        });
      }
    };

    if (map.getLayer('data-layer')) hidePoliticalLayers();
    else map.once('load', hidePoliticalLayers);

    return () => {
      if (mapInstance.current !== map) return;
      map.off('load', hidePoliticalLayers);
      restoreVisibility.forEach((restore) => restore());
    };
  }, [hideModernPolitics]);

  // Dated historical slices, drawn above the basemap once it has loaded
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !mapReady) return;
    syncHistoryLayers(map, { land, history, theme: theme ?? 'light' });
  }, [history, land, mapReady, theme]);

  useImperativeHandle(
    ref,
    () => ({
      remove: (element) => {
        if (element instanceof Marker) {
          markers.current = markers.current.filter((marker) => marker !== element);
        } else if (element instanceof Popup) {
          popups.current = popups.current.filter((popup) => popup !== element);
        }
        element.remove();
      },
      clear: () => {
        markers.current.forEach((marker) => marker.remove());
        popups.current.forEach((popup) => popup.remove());
        markers.current = [];
        popups.current = [];

        const map = mapInstance.current;

        if (map?.getLayer(ANSWER_LINE_LAYER)) {
          map.removeLayer(ANSWER_LINE_LAYER);
        }
        if (map?.getSource(ANSWER_LINE_SOURCE)) {
          map.removeSource(ANSWER_LINE_SOURCE);
        }

        if (map?.getLayer('highlight-fill')) {
          map.setFilter('highlight-fill', NOTHING_FILTER);
          map.setFilter('highlight-line', NOTHING_FILTER);
        }

        map?.easeTo({
          center: INITIAL_VIEW.center,
          zoom: INITIAL_VIEW.zoom,
          duration: 650,
        });
      },
      showAnswerLocation: (lngLat: LngLat) => {
        const map = mapInstance.current;
        if (!map?.getLayer('highlight-fill')) return;

        const feature = geojsonRef.current.features.find((feature) =>
          containsPoint(feature, lngLat),
        );

        const country = feature?.properties?.country;
        getAnswerColor(lngLat);

        const filter: FilterSpecification =
          typeof country === 'string'
            ? ['==', ['get', 'country'], country]
            : NOTHING_FILTER;

        map.setFilter('highlight-fill', filter);
        map.setFilter('highlight-line', filter);

        map.easeTo({
          center: lngLat,
          zoom: lockNavigationRef.current ? map.getZoom() : Math.min(map.getZoom() + 0.45, 6),
          duration: 650,
        });
      },
      addDottedLine: (start, end) => {
        const map = mapInstance.current;
        if (!map) return;
        const answerColor = getAnswerColor(end);

        if (map.getLayer(ANSWER_LINE_LAYER)) {
          map.removeLayer(ANSWER_LINE_LAYER);
        }
        if (map.getSource(ANSWER_LINE_SOURCE)) {
          map.removeSource(ANSWER_LINE_SOURCE);
        }

        const route: Feature<LineString, GeoJsonProperties> = {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: [
              [start.lng, start.lat],
              [end.lng, end.lat],
            ],
          },
        };

        map.addSource(ANSWER_LINE_SOURCE, {
          type: 'geojson',
          data: route,
        });

        map.addLayer({
          id: ANSWER_LINE_LAYER,
          type: 'line',
          source: ANSWER_LINE_SOURCE,
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': answerColor,
            'line-width': 2.5,
            'line-opacity': 0.95,
            'line-dasharray': [0.1, 1.5],
          },
        });
      },
      focusHistory: (center, zoom) => {
        const map = mapInstance.current;
        if (!map) return;
        map.easeTo({ center, zoom, duration: 700 });
      },
      addAnswerMarker: (lngLat) => {
        const map = mapInstance.current;
        if (!map) return null;
        const answerColor = getAnswerColor(lngLat);

        const marker = new Marker({ color: answerColor })
          .setLngLat(lngLat)
          .addTo(map);
        if (hideModernPoliticsRef.current) marker.getElement().setAttribute('aria-label', 'Pravilna lokacija');

        markers.current.push(marker);
        return marker;
      },
      addAnswerPopup: (lngLat, locationName, fact, distance, distanceTier) => {
        const map = mapInstance.current;
        if (!map) return null;
        const answerColor = getAnswerColor(lngLat);

        const card = document.createElement('div');
        card.className = styles.answerPopup;

        const header = document.createElement('div');
        header.className = styles.answerPopupHeader;

        const titleGroup = document.createElement('div');
        titleGroup.className = styles.answerPopupTitleGroup;

        const dot = document.createElement('span');
        dot.className = styles.answerPopupDot;
        dot.style.backgroundColor = answerColor;

        const title = document.createElement('strong');
        title.className = styles.answerPopupTitle;
        title.textContent = locationName;

        titleGroup.append(dot, title);

        const distanceLabel = document.createElement('span');
        distanceLabel.className = `${styles.answerPopupDistance} ${styles[`answerPopupDistance_${distanceTier}`]}`;
        distanceLabel.textContent = distance;

        header.append(titleGroup, distanceLabel);

        const eyebrow = document.createElement('div');
        eyebrow.className = styles.answerPopupEyebrow;
        eyebrow.style.color = answerColor;
        eyebrow.textContent = 'ALI VEŠ?';

        const factText = document.createElement('p');
        factText.className = styles.answerPopupFact;
        factText.textContent = fact;

        card.append(header, eyebrow, factText);

        const popup = new Popup({
          closeButton: false,
          closeOnClick: false,
          closeOnMove: false,
          anchor: 'left',
          offset: [14, 0],
          maxWidth: '340px',
          className: styles.answerPopupRoot,
        })
          .setLngLat(lngLat)
          .setDOMContent(card)
          .addTo(map);

        popups.current.push(popup);
        return popup;
      },
      highlightCountries: (countries) => {
        const map = mapInstance.current;
        if (!map?.getLayer('highlight-fill')) return;

        const filter: FilterSpecification = countries
          ? ['in', ['get', 'country'], ['literal', countries]]
          : NOTHING_FILTER;

        map.setFilter('highlight-fill', filter);
        map.setFilter('highlight-line', filter);

        if (!countries) {
          return;
        }

        const bounds = new LngLatBounds();

        for (const feature of geojsonRef.current.features) {
          if (countries.includes(feature.properties?.country)) {
            const featureBounds = countryBounds(feature);
            if (featureBounds) bounds.extend(featureBounds);
          }
        }

        if (!bounds.isEmpty()) {
          map.easeTo({
            center: bounds.getCenter(),
            zoom: Math.min(map.getZoom() + 0.65, 6),
            duration: 600,
          });
        }
      },
      focusCountries: (countries) => {
        const map = mapInstance.current;
        if (!map || !countries || countries.length === 0) return;

        const bounds = new LngLatBounds();
        for (const feature of geojsonRef.current.features) {
          if (countries.includes(feature.properties?.country)) {
            const featureBounds = countryBounds(feature);
            if (featureBounds) bounds.extend(featureBounds);
          }
        }

        if (!bounds.isEmpty()) {
          const isMobile = typeof window !== 'undefined' && window.innerWidth <= 600;
          map.fitBounds(bounds, {
            padding: isMobile
              ? { top: 60, bottom: 220, left: 40, right: 40 }
              : { top: 70, bottom: 70, left: 320, right: 70 },
            maxZoom: 9.5,
            duration: 650,
          });
        }
      },
      addPopup: (lngLat, content) => {
        if (!mapInstance.current) {
          return null;
        }

        const popup = new Popup({ closeButton: false, closeOnClick: false, closeOnMove: false })
          .setLngLat(lngLat)
          .setText(content)
          .addTo(mapInstance.current);
          
        const popupElement = popup.getElement();
        popupElement.addEventListener('mouseenter', () => {
          popupElement.style.zIndex = '10';
        });
        popupElement.addEventListener('mouseleave', () => {
          popupElement.style.zIndex = '';
        });

        popups.current.push(popup);
        return popup;
      },
      addMarker: (lngLat) => {
        if (!mapInstance.current) {
          return null;
        }

        const marker = new Marker(hideModernPoliticsRef.current ? { color: '#64748b' } : undefined)
          .setLngLat(lngLat)
          .addTo(mapInstance.current);
        if (hideModernPoliticsRef.current) marker.getElement().setAttribute('aria-label', 'Izbrana lokacija');
        markers.current.push(marker);
        return marker;
      },
    }),
    [],
  );

  return <div {...rest} ref={mapContainer} />;
};

export default EuropeMap;
