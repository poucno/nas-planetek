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
  type StyleSpecification,
} from 'maplibre-gl';
import { HISTORY_ZONE_COLORS } from './historyZoneColors';
import styles from './EuropeMap.module.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Feature, FeatureCollection, GeoJsonProperties, Geometry, LineString, Position } from 'geojson';

const INITIAL_VIEW = {
  center: [4, 52.5] as [number, number],
  zoom: 3.6,
};
const USA_VIEW = {
  center: [-98.5, 39.8] as [number, number],
  zoom: 3.3,
};
const NOTHING_FILTER: FilterSpecification = ['==', ['get', 'country'], ''];
const GLOBE_BASE_SOURCE = 'globe-base-source';
const GLOBE_BASE_LAYER = 'globe-base-layer';

const COUNTRY_FILL_COLOR: ExpressionSpecification = [
  'match',
  ['get', 'country'],

  ['Albania', 'Cyprus No Mans Area', 'Czechia', 'Finland', 'Iceland', 'Italy', 'Lithuania', 'Netherlands', 'Republic of Serbia', 'Ukraine', 'Alabama', 'Alaska', 'Arizona', 'Delaware', 'Idaho', 'Illinois', 'Kansas', 'Maine', 'Minnesota', 'New York', 'North Carolina', 'Oregon'],
  '#4bd472',

  ['Estonia', 'France', 'Greece', 'Hungary', 'Kosovo', 'Malta', 'Norway', 'Poland', 'Portugal', 'Vatican', 'Arkansas', 'California', 'Colorado', 'Florida', 'Indiana', 'Maryland', 'Massachusetts', 'Montana', 'Nebraska', 'Ohio', 'Vermont'],
  '#da0468',

  ['Austria', 'Belgium', 'Cyprus', 'Denmark', 'Montenegro', 'Romania', 'Russia', 'Spain', 'Sweden', 'United Kingdom', 'District of Columbia', 'Georgia', 'Hawaii', 'Iowa', 'Kentucky', 'Louisiana', 'New Hampshire', 'New Mexico', 'North Dakota', 'Pennsylvania', 'Washington'],
  '#d22a04',

  ['Croatia', 'Latvia', 'Luxembourg', 'Moldova', 'Monaco', 'North Macedonia', 'Northern Cyprus', 'San Marino', 'Switzerland', 'Turkey', 'Connecticut', 'Michigan', 'Mississippi', 'Missouri', 'Nevada', 'New Jersey', 'Oklahoma', 'Puerto Rico', 'South Carolina', 'South Dakota', 'Utah'],
  '#3807dc',

  ['Andorra', 'Belarus', 'Bosnia and Herzegovina', 'Bulgaria', 'Germany', 'Ireland', 'Liechtenstein', 'Slovakia', 'Slovenia', 'Rhode Island', 'Tennessee', 'Texas', 'Virginia', 'West Virginia', 'Wisconsin', 'Wyoming'],
  '#d89206',

  '#daa208',
];
const MAP_THEMES = {
  light: {
    style: 'https://tiles.openfreemap.org/styles/liberty',
    water: '#b9ddf0',
    globeBase: '#f4f0e8',
    outline: '#f5f5f5',
    fillOpacity: 0.38,
    history: {
      land: '#f4eee1',
      landOpacity: 0.94,
      border: '#38425c',
      borderOpacity: 0.9,
      occupationOpacity: 0.38,
      fillOpacity: 0.38,
      front: '#b8460f',
      highlight: '#0b7285',
      river: '#3f86b5',
      label: '#232c42',
      labelHalo: 'rgba(255, 255, 255, 0.88)',
    },
  },
  dark: {
    style: 'https://tiles.openfreemap.org/styles/dark',
    water: '#0d2238',
    globeBase: '#151c2e',
    outline: '#8a96b4',
    fillOpacity: 0.42,
    history: {
      land: '#1d2839',
      landOpacity: 0.94,
      border: '#c3cee6',
      borderOpacity: 0.85,
      occupationOpacity: 0.5,
      fillOpacity: 0.42,
      front: '#ff9a5a',
      highlight: '#63d4e0',
      river: '#5f9fd0',
      label: '#e8edf8',
      labelHalo: 'rgba(9, 15, 28, 0.85)',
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

  Alabama: '#4bd472',
  Alaska: '#4bd472',
  Arizona: '#4bd472',
  Delaware: '#4bd472',
  Idaho: '#4bd472',
  Illinois: '#4bd472',
  Kansas: '#4bd472',
  Maine: '#4bd472',
  Minnesota: '#4bd472',
  'New York': '#4bd472',
  'North Carolina': '#4bd472',
  Oregon: '#4bd472',

  Arkansas: '#da0468',
  California: '#da0468',
  Colorado: '#da0468',
  Florida: '#da0468',
  Indiana: '#da0468',
  Maryland: '#da0468',
  Massachusetts: '#da0468',
  Montana: '#da0468',
  Nebraska: '#da0468',
  Ohio: '#da0468',
  Vermont: '#da0468',

  'District of Columbia': '#d22a04',
  Georgia: '#d22a04',
  Hawaii: '#d22a04',
  Iowa: '#d22a04',
  Kentucky: '#d22a04',
  Louisiana: '#d22a04',
  'New Hampshire': '#d22a04',
  'New Mexico': '#d22a04',
  'North Dakota': '#d22a04',
  Pennsylvania: '#d22a04',
  Washington: '#d22a04',

  Connecticut: '#3807dc',
  Michigan: '#3807dc',
  Mississippi: '#3807dc',
  Missouri: '#3807dc',
  Nevada: '#3807dc',
  'New Jersey': '#3807dc',
  Oklahoma: '#3807dc',
  'Puerto Rico': '#3807dc',
  'South Carolina': '#3807dc',
  'South Dakota': '#3807dc',
  Utah: '#3807dc',

  'Rhode Island': '#d89206',
  Tennessee: '#d89206',
  Texas: '#d89206',
  Virginia: '#d89206',
  'West Virginia': '#d89206',
  Wisconsin: '#d89206',
  Wyoming: '#d89206',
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
/* Shematsko prikazana območja (npr. predvojni obris Poljske) dobijo svoje polnilo in črtkano obrobo. */
const HISTORY_SCHEMATIC_FILL_LAYER = 'history-schematic-fill';
const HISTORY_SCHEMATIC_LINE_LAYER = 'history-schematic-line';
const HISTORY_FRONT_LAYER = 'history-front-line';
const HISTORY_HIGHLIGHT_FILL_LAYER = 'history-highlight-fill';
const HISTORY_HIGHLIGHT_LINE_LAYER = 'history-highlight-line';
/* Države, ki jih vprašanje zahteva, so v sloju meja in ne v sloju območij. */
const HISTORY_COUNTRY_HIGHLIGHT_FILL_LAYER = 'history-country-highlight-fill';
const HISTORY_COUNTRY_HIGHLIGHT_LINE_LAYER = 'history-country-highlight-line';
const HISTORY_COUNTRY_FILL_LAYER = 'history-country-fill';
const HISTORY_COUNTRY_LABELS_SOURCE = 'history-country-labels-source';
const HISTORY_COUNTRY_LABELS_LAYER = 'history-country-labels';
const HISTORY_ZONE_LABELS_LAYER = 'history-zone-labels';
/* Najmanjše območje (NDH) dobi svojo plast, da se oznaka ne izgubi v gneči. */
const HISTORY_NDH_LABELS_LAYER = 'history-ndh-label';
const HISTORY_FRONT_LABELS_SOURCE = 'history-front-labels-source';
const HISTORY_FRONT_LABELS_LAYER = 'history-front-labels';
const HISTORY_RIVERS_SOURCE = 'history-rivers-source';
const HISTORY_RIVERS_LAYER = 'history-rivers-line';
const HISTORY_RIVER_LABELS_LAYER = 'history-river-labels';
const HISTORY_PLACES_SOURCE = 'history-places-source';
const HISTORY_PLACE_LABELS_LAYER = 'history-place-labels';

/* Barve držav, enake paleti kot pri ostalih načinih igre, da so meje ločljive. */
const HISTORY_COUNTRY_PALETTE = ['#4bd472', '#da0468', '#d22a04', '#3807dc', '#d89206', '#daa208'];
/* Pisave, ki jih ponuja slog podlage; napačna družina vrne 404 in oznake se ne izrišejo. */
const HISTORY_LABEL_FONTS = ['Noto Sans Regular'];
const HISTORY_LABEL_FONTS_BOLD = ['Noto Sans Bold'];
const HISTORY_LABEL_FONTS_ITALIC = ['Noto Sans Italic'];

const countryColor = (id: string) => {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) % 9973;
  }
  return HISTORY_COUNTRY_PALETTE[hash % HISTORY_COUNTRY_PALETTE.length];
};

const countryFillColor = (
  features: Feature<Geometry, GeoJsonProperties>[],
): ExpressionSpecification => {
  const stops: string[] = [];
  for (const feature of features) {
    const id = String(feature.properties?.id ?? '');
    if (id) stops.push(id, countryColor(id));
  }
  const expression = [
    'match',
    ['get', 'id'],
    ...stops,
    HISTORY_COUNTRY_PALETTE[HISTORY_COUNTRY_PALETTE.length - 1],
  ] as unknown as ExpressionSpecification;
  return expression;
};

const labelPointCollection = (
  features: Feature<Geometry, GeoJsonProperties>[],
): FeatureCollection<Geometry, GeoJsonProperties> => ({
  type: 'FeatureCollection',
  features: features.flatMap((feature) => {
    const { label, labelLng, labelLat } = feature.properties ?? {};
    if (typeof label !== 'string' || typeof labelLng !== 'number' || typeof labelLat !== 'number') {
      return [];
    }
    return [{
      type: 'Feature' as const,
      properties: { id: feature.properties?.id, kind: 'country-label', label },
      geometry: { type: 'Point' as const, coordinates: [labelLng, labelLat] },
    }];
  }),
});

const frontLabelPointCollection = (
  features: Feature<Geometry, GeoJsonProperties>[],
): FeatureCollection<Geometry, GeoJsonProperties> => ({
  type: 'FeatureCollection',
  features: features.flatMap((feature) => {
    const { label, kind, id } = feature.properties ?? {};
    if (kind !== 'front' || typeof label !== 'string' || feature.geometry.type !== 'LineString') {
      return [];
    }
    /* Oznaka fronte se izriše na sredini črte; krajše fronte tako dobijo ime, ki se ne izgubi. */
    const coordinates = feature.geometry.coordinates as [number, number][];
    const segments: number[] = [];
    let total = 0;
    for (let index = 1; index < coordinates.length; index += 1) {
      const [lngA, latA] = coordinates[index - 1];
      const [lngB, latB] = coordinates[index];
      const length = Math.hypot(lngB - lngA, latB - latA);
      segments.push(length);
      total += length;
    }
    let remaining = total / 2;
    let midpoint = coordinates[Math.floor(coordinates.length / 2)];
    for (let index = 0; index < segments.length; index += 1) {
      if (remaining <= segments[index]) {
        const [lngA, latA] = coordinates[index];
        const [lngB, latB] = coordinates[index + 1];
        const ratio = segments[index] === 0 ? 0 : remaining / segments[index];
        midpoint = [lngA + (lngB - lngA) * ratio, latA + (latB - latA) * ratio];
        break;
      }
      remaining -= segments[index];
    }
    return [{
      type: 'Feature' as const,
      properties: { id, kind: 'front-label', label },
      geometry: { type: 'Point' as const, coordinates: midpoint },
    }];
  }),
});

const HISTORY_OCCUPATION_FILL_COLOR: ExpressionSpecification = [
  'match',
  ['get', 'zone'],
  'de', HISTORY_ZONE_COLORS.de,
  'it', HISTORY_ZONE_COLORS.it,
  'hu', HISTORY_ZONE_COLORS.hu,
  'ndh', HISTORY_ZONE_COLORS.ndh,
  '#6b7280',
];

/* Nevtralna siva za shematska območja, ki niso dokumentirana cona. */
const HISTORY_SCHEMATIC_FILL_COLOR = '#6b7280';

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
  region?: 'europe' | 'usa';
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
  /** Rivers of the physical base, always drawn so river hints can be followed. */
  rivers?: FeatureCollection<Geometry, GeoJsonProperties>;
  /** Cities and places, labelled once the answer is checked. */
  places?: FeatureCollection<Geometry, GeoJsonProperties>;
  /** Country, place, occupation zone and front names are revealed with the answer. */
  showLabels?: boolean;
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
    HISTORY_PLACE_LABELS_LAYER,
    HISTORY_RIVER_LABELS_LAYER,
    HISTORY_COUNTRY_LABELS_LAYER,
    HISTORY_FRONT_LABELS_LAYER,
    HISTORY_ZONE_LABELS_LAYER,
    HISTORY_NDH_LABELS_LAYER,
    HISTORY_COUNTRY_HIGHLIGHT_LINE_LAYER,
    HISTORY_COUNTRY_HIGHLIGHT_FILL_LAYER,
    HISTORY_HIGHLIGHT_LINE_LAYER,
    HISTORY_HIGHLIGHT_FILL_LAYER,
    HISTORY_FRONT_LAYER,
    HISTORY_SCHEMATIC_LINE_LAYER,
    HISTORY_SCHEMATIC_FILL_LAYER,
    HISTORY_OCCUPATION_LINE_LAYER,
    HISTORY_OCCUPATION_FILL_LAYER,
    HISTORY_BORDERS_LAYER,
    HISTORY_COUNTRY_FILL_LAYER,
    HISTORY_RIVERS_LAYER,
    HISTORY_LAND_LAYER,
  ]) {
    if (map.getLayer(layer)) map.removeLayer(layer);
  }

  for (const source of [
    HISTORY_PLACES_SOURCE,
    HISTORY_FRONT_LABELS_SOURCE,
    HISTORY_COUNTRY_LABELS_SOURCE,
    HISTORY_RIVERS_SOURCE,
    HISTORY_OVERLAYS_SOURCE,
    HISTORY_BORDERS_SOURCE,
    HISTORY_LAND_SOURCE,
  ]) {
    if (map.getSource(source)) map.removeSource(source);
  }
};

const HISTORY_LAYER_ORDER = [
  HISTORY_LAND_LAYER,
  HISTORY_COUNTRY_FILL_LAYER,
  HISTORY_RIVERS_LAYER,
  HISTORY_BORDERS_LAYER,
  HISTORY_OCCUPATION_FILL_LAYER,
  HISTORY_OCCUPATION_LINE_LAYER,
  HISTORY_SCHEMATIC_LINE_LAYER,
  HISTORY_SCHEMATIC_FILL_LAYER,
  HISTORY_FRONT_LAYER,
  HISTORY_HIGHLIGHT_FILL_LAYER,
  HISTORY_HIGHLIGHT_LINE_LAYER,
  HISTORY_COUNTRY_HIGHLIGHT_FILL_LAYER,
  HISTORY_COUNTRY_HIGHLIGHT_LINE_LAYER,
  HISTORY_COUNTRY_LABELS_LAYER,
  HISTORY_ZONE_LABELS_LAYER,
  HISTORY_NDH_LABELS_LAYER,
  HISTORY_FRONT_LABELS_LAYER,
  HISTORY_RIVER_LABELS_LAYER,
  HISTORY_PLACE_LABELS_LAYER,
];

const reorderHistoryLayers = (map: MapGL) => {
  for (const layer of HISTORY_LAYER_ORDER) {
    if (map.getLayer(layer)) map.moveLayer(layer);
  }
};

const syncHistoryLayers = (
  map: MapGL,
  {
    land,
    history,
    theme,
  }: {
    land?: FeatureCollection<Geometry, GeoJsonProperties>;
    history?: EuropeMapHistory;
    theme: EuropeMapTheme;
  },
) => {
  const colors = MAP_THEMES[theme].history;
  const slice = history
    ? (history.slices.find(({ id }) => id === history.activeSliceId) ?? history.slices[0])
    : undefined;

  if (!history || !slice) {
    removeHistoryLayers(map);
    return;
  }

  const borders = slice.borders as FeatureCollection<Geometry, GeoJsonProperties>;
  const overlays = slice.overlays as FeatureCollection<Geometry, GeoJsonProperties>;
  const showLabels = history.showLabels ?? false;
  const labelVisibility = showLabels ? 'visible' : 'none';

  const setSource = (
    id: string,
    data: FeatureCollection<Geometry, GeoJsonProperties>,
    attribution?: string,
  ) => {
    const source = map.getSource(id);
    if (source) {
      (source as GeoJSONSource).setData(data);
    } else {
      map.addSource(id, { type: 'geojson', data, attribution });
    }
  };

  if (land) {
    setSource(HISTORY_LAND_SOURCE, land as FeatureCollection<Geometry, GeoJsonProperties>);
    if (!map.getLayer(HISTORY_LAND_LAYER)) {
      map.addLayer({
        id: HISTORY_LAND_LAYER,
        type: 'fill',
        source: HISTORY_LAND_SOURCE,
        paint: { 'fill-color': colors.land, 'fill-opacity': colors.landOpacity },
      });
    }
  }

  setSource(HISTORY_BORDERS_SOURCE, borders, history.attribution);
  setSource(HISTORY_OVERLAYS_SOURCE, overlays);
  setSource(HISTORY_COUNTRY_LABELS_SOURCE, labelPointCollection(borders.features));
  setSource(HISTORY_FRONT_LABELS_SOURCE, frontLabelPointCollection(overlays.features));
  if (history.rivers) setSource(HISTORY_RIVERS_SOURCE, history.rivers as FeatureCollection<Geometry, GeoJsonProperties>);
  if (history.places) setSource(HISTORY_PLACES_SOURCE, history.places as FeatureCollection<Geometry, GeoJsonProperties>);

  // Vsaka država dobi svojo barvo, kot pri ostalih načinih igre
  if (!map.getLayer(HISTORY_COUNTRY_FILL_LAYER)) {
    map.addLayer({
      id: HISTORY_COUNTRY_FILL_LAYER,
      type: 'fill',
      source: HISTORY_BORDERS_SOURCE,
      paint: { 'fill-color': countryFillColor(borders.features), 'fill-opacity': colors.fillOpacity },
    });
  } else {
    map.setPaintProperty(HISTORY_COUNTRY_FILL_LAYER, 'fill-color', countryFillColor(borders.features));
    map.setPaintProperty(HISTORY_COUNTRY_FILL_LAYER, 'fill-opacity', colors.fillOpacity);
  }

  // Reke so del fizične podlage in so vidne tudi pred odgovorom
  if (map.getSource(HISTORY_RIVERS_SOURCE)) {
    if (!map.getLayer(HISTORY_RIVERS_LAYER)) {
      map.addLayer({
        id: HISTORY_RIVERS_LAYER,
        type: 'line',
        source: HISTORY_RIVERS_SOURCE,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.river,
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.7, 6, 1.6, 9, 2.6],
          'line-opacity': 0.85,
        },
      });
    }

    if (!map.getLayer(HISTORY_RIVER_LABELS_LAYER)) {
      map.addLayer({
        id: HISTORY_RIVER_LABELS_LAYER,
        type: 'symbol',
        source: HISTORY_RIVERS_SOURCE,
        layout: {
          'symbol-placement': 'line',
          'text-field': ['get', 'name'],
          'text-font': HISTORY_LABEL_FONTS_ITALIC,
          'text-size': ['interpolate', ['linear'], ['zoom'], 3, 8, 6, 10, 9, 12],
          'text-letter-spacing': 0.08,
          'text-max-angle': 40,
          'text-padding': 4,
        },
        paint: {
          'text-color': colors.river,
          'text-halo-color': colors.labelHalo,
          'text-halo-width': 1.2,
        },
      });
    }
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
  } else {
    map.setPaintProperty(HISTORY_BORDERS_LAYER, 'line-color', colors.border);
  }

  if (!map.getLayer(HISTORY_OCCUPATION_FILL_LAYER)) {
    map.addLayer({
      id: HISTORY_OCCUPATION_FILL_LAYER,
      type: 'fill',
      source: HISTORY_OVERLAYS_SOURCE,
      filter: ['all', ['==', ['get', 'kind'], 'occupation'], ['has', 'zone']],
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
      filter: ['all', ['==', ['get', 'kind'], 'occupation'], ['has', 'zone']],
      paint: {
        'line-color': HISTORY_OCCUPATION_FILL_COLOR,
        // Najmanjše območje (NDH) dobi debelejšo črto, da je vidno tudi v širšem pogledu
        'line-width': ['case', ['==', ['get', 'zone'], 'ndh'], 2.4, 1.6],
        'line-opacity': 0.85,
      },
    });
  }

  if (!map.getLayer(HISTORY_SCHEMATIC_FILL_LAYER)) {
    map.addLayer({
      id: HISTORY_SCHEMATIC_FILL_LAYER,
      type: 'fill',
      source: HISTORY_OVERLAYS_SOURCE,
      filter: ['all', ['==', ['get', 'kind'], 'occupation'], ['!', ['has', 'zone']]],
      paint: {
        'fill-color': HISTORY_SCHEMATIC_FILL_COLOR,
        // Shematsko območje mora biti jasno ločeno od barv držav
        'fill-opacity': colors.occupationOpacity + 0.2,
      },
    });
  }

  if (!map.getLayer(HISTORY_SCHEMATIC_LINE_LAYER)) {
    map.addLayer({
      id: HISTORY_SCHEMATIC_LINE_LAYER,
      type: 'line',
      source: HISTORY_OVERLAYS_SOURCE,
      filter: ['all', ['==', ['get', 'kind'], 'occupation'], ['!', ['has', 'zone']]],
      paint: {
        'line-color': HISTORY_OCCUPATION_FILL_COLOR,
        'line-width': 1.6,
        'line-opacity': 0.85,
        'line-dasharray': [2, 1.5],
      },
    });
  }

  if (!map.getLayer(HISTORY_FRONT_LAYER)) {
    map.addLayer({
      id: HISTORY_FRONT_LAYER,
      type: 'line',
      source: HISTORY_OVERLAYS_SOURCE,
      filter: ['==', ['get', 'kind'], 'front'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': colors.front,
        'line-width': 2.8,
        'line-dasharray': [2, 1.4],
      },
    });
  }

  const filter = historyHighlightFilter(history.highlightIds);

  if (!map.getLayer(HISTORY_COUNTRY_HIGHLIGHT_FILL_LAYER)) {
    map.addLayer({
      id: HISTORY_COUNTRY_HIGHLIGHT_FILL_LAYER,
      type: 'fill',
      source: HISTORY_BORDERS_SOURCE,
      filter,
      paint: { 'fill-color': colors.highlight, 'fill-opacity': 0.18 },
    });
  } else {
    map.setFilter(HISTORY_COUNTRY_HIGHLIGHT_FILL_LAYER, filter);
  }

  if (!map.getLayer(HISTORY_COUNTRY_HIGHLIGHT_LINE_LAYER)) {
    map.addLayer({
      id: HISTORY_COUNTRY_HIGHLIGHT_LINE_LAYER,
      type: 'line',
      source: HISTORY_BORDERS_SOURCE,
      filter,
      paint: { 'line-color': colors.highlight, 'line-width': 3.2, 'line-opacity': 1 },
    });
  } else {
    map.setFilter(HISTORY_COUNTRY_HIGHLIGHT_LINE_LAYER, filter);
  }

  if (!map.getLayer(HISTORY_HIGHLIGHT_FILL_LAYER)) {
    map.addLayer({
      id: HISTORY_HIGHLIGHT_FILL_LAYER,
      type: 'fill',
      source: HISTORY_OVERLAYS_SOURCE,
      filter,
      paint: { 'fill-color': colors.highlight, 'fill-opacity': 0.24 },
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
      paint: { 'line-color': colors.highlight, 'line-width': 3.4, 'line-opacity': 1 },
    });
  } else {
    map.setFilter(HISTORY_HIGHLIGHT_LINE_LAYER, filter);
  }

  // Imena držav se prikažejo šele po oddaji odgovora
  if (!map.getLayer(HISTORY_COUNTRY_LABELS_LAYER)) {
    map.addLayer({
      id: HISTORY_COUNTRY_LABELS_LAYER,
      type: 'symbol',
      source: HISTORY_COUNTRY_LABELS_SOURCE,
      layout: {
        'text-field': ['get', 'label'],
        'text-font': HISTORY_LABEL_FONTS_BOLD,
        'text-size': ['interpolate', ['linear'], ['zoom'], 3, 9, 5, 11, 7, 13],
        'text-transform': 'uppercase',
        'text-letter-spacing': 0.06,
        'text-max-width': 6,
        'text-padding': 6,
        visibility: labelVisibility,
      },
      paint: {
        'text-color': colors.label,
        'text-halo-color': colors.labelHalo,
        'text-halo-width': 1.3,
      },
    });
  }

  if (!map.getLayer(HISTORY_ZONE_LABELS_LAYER)) {
    map.addLayer({
      id: HISTORY_ZONE_LABELS_LAYER,
      type: 'symbol',
      source: HISTORY_OVERLAYS_SOURCE,
      // NDH ima svojo plast, da se oznaka ne podvoji in ne izgine
      filter: ['all', ['==', ['get', 'kind'], 'occupation'], ['!=', ['get', 'zone'], 'ndh']],
      layout: {
        'text-field': ['get', 'label'],
        'text-font': HISTORY_LABEL_FONTS,
        'text-size': ['interpolate', ['linear'], ['zoom'], 5, 9, 7, 11, 9, 13],
        'text-max-width': 7,
        'text-padding': 4,
        visibility: labelVisibility,
      },
      paint: {
        'text-color': colors.label,
        'text-halo-color': colors.labelHalo,
        'text-halo-width': 1.4,
      },
    });
  }

  if (!map.getLayer(HISTORY_NDH_LABELS_LAYER)) {
    map.addLayer({
      id: HISTORY_NDH_LABELS_LAYER,
      type: 'symbol',
      source: HISTORY_OVERLAYS_SOURCE,
      filter: ['all', ['==', ['get', 'kind'], 'occupation'], ['==', ['get', 'zone'], 'ndh']],
      layout: {
        'text-field': ['get', 'label'],
        'text-font': HISTORY_LABEL_FONTS_BOLD,
        'text-size': ['interpolate', ['linear'], ['zoom'], 6, 9, 8, 11, 10, 13],
        'text-max-width': 7,
        // Oznaka majhnega območja se ne sme izgubiti, tudi kadar se stika z drugimi
        'text-allow-overlap': true,
        'text-ignore-placement': true,
        visibility: labelVisibility,
      },
      paint: {
        'text-color': HISTORY_ZONE_COLORS.ndh,
        'text-halo-color': colors.labelHalo,
        'text-halo-width': 1.6,
      },
    });
  }

  if (!map.getLayer(HISTORY_FRONT_LABELS_LAYER)) {
    map.addLayer({
      id: HISTORY_FRONT_LABELS_LAYER,
      type: 'symbol',
      source: HISTORY_FRONT_LABELS_SOURCE,
      layout: {
        'text-field': ['get', 'label'],
        'text-font': HISTORY_LABEL_FONTS,
        'text-size': ['interpolate', ['linear'], ['zoom'], 3, 9, 6, 11, 8, 13],
        'text-letter-spacing': 0.05,
        'text-max-width': 8,
        'text-padding': 3,
        /* Imena front se ne smejo izgubiti ob gneči z imeni mest. */
        'text-allow-overlap': true,
        visibility: labelVisibility,
      },
      paint: {
        'text-color': colors.front,
        'text-halo-color': colors.labelHalo,
        'text-halo-width': 1.3,
      },
    });
  }

  if (map.getSource(HISTORY_PLACES_SOURCE) && !map.getLayer(HISTORY_PLACE_LABELS_LAYER)) {
    map.addLayer({
      id: HISTORY_PLACE_LABELS_LAYER,
      type: 'symbol',
      source: HISTORY_PLACES_SOURCE,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': HISTORY_LABEL_FONTS,
        'text-size': [
          'interpolate', ['linear'], ['zoom'],
          3, ['case', ['==', ['get', 'capital'], 1], 10, 8.5],
          6, ['case', ['==', ['get', 'capital'], 1], 12, 10.5],
          9, ['case', ['==', ['get', 'capital'], 1], 14, 12.5],
        ],
        'text-max-width': 7,
        'text-padding': 3,
        visibility: labelVisibility,
      },
      paint: {
        'text-color': colors.label,
        'text-halo-color': colors.labelHalo,
        'text-halo-width': 1.3,
      },
    });
  }

  for (const labelLayer of [
    HISTORY_COUNTRY_LABELS_LAYER,
    HISTORY_ZONE_LABELS_LAYER,
    HISTORY_NDH_LABELS_LAYER,
    HISTORY_FRONT_LABELS_LAYER,
    HISTORY_PLACE_LABELS_LAYER,
  ]) {
    if (map.getLayer(labelLayer)) {
      map.setLayoutProperty(labelLayer, 'visibility', labelVisibility);
    }
  }

  reorderHistoryLayers(map);
};

type LoadedMapStyle = string | StyleSpecification;

const styleCache = new Map<EuropeMapTheme, Promise<LoadedMapStyle>>();

// Naša zemljevidna podlaga pokrije ves globus, zato je dovolj, da iz sloga
// obdržimo le ozadje in vodo. Tako ne nalagamo nepotrebnih rastrskih sličic,
// pisav in ikon, ki jih kasneje tako ali tako skrijemo.
const filterMapStyle = (style: StyleSpecification): StyleSpecification => {
  style.layers = style.layers.filter((layer) => layer.id === 'background' || layer.id === 'water');
  for (const sourceId of Object.keys(style.sources)) {
    if (sourceId !== 'openmaptiles') {
      delete style.sources[sourceId];
    }
  }
  delete style.sprite;
  delete style.glyphs;
  return style;
};

const loadMapStyle = (theme: EuropeMapTheme): Promise<LoadedMapStyle> => {
  const cached = styleCache.get(theme);
  if (cached) return cached;

  const promise = fetch(MAP_THEMES[theme].style)
    .then((response) => {
      if (!response.ok) throw new Error(`Map style request failed: ${response.status}`);
      return response.json() as Promise<StyleSpecification>;
    })
    .then(filterMapStyle)
    .catch(() => MAP_THEMES[theme].style);

  styleCache.set(theme, promise);
  return promise;
};

const createMap = (
  container: HTMLDivElement,
  { display, geojson, theme = 'light' }: MapProps,
  mapStyle?: LoadedMapStyle,
): MapGL => {
  const mapTheme = MAP_THEMES[theme];
  const compactAttribution =
    typeof window !== 'undefined' &&
    window.matchMedia('(max-width: 600px)').matches;

  const map = new MapGL({
    container,
    style: mapStyle ?? mapTheme.style,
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
    if (map.getLayer('background')) {
      map.setPaintProperty('background', 'background-color', 'rgba(3, 6, 18, 0.24)');
    }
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

    map.addSource(GLOBE_BASE_SOURCE, {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [[[-180, -89.9], [180, -89.9], [180, 89.9], [-180, 89.9], [-180, -89.9]]],
        },
      },
    });

    map.addLayer({
      id: GLOBE_BASE_LAYER,
      type: 'fill',
      source: GLOBE_BASE_SOURCE,
      paint: {
        'fill-color': mapTheme.globeBase,
        'fill-opacity': 1,
      },
    }, 'water');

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

  const { display, geojson, theme = 'light', land, history, onClick, onLoaded, ...rest } = props;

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
  const region = display?.region ?? 'europe';
  const regionRef = useRef(region);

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
    let cancelled = false;

    const initialize = async () => {
      const mapStyle = await loadMapStyle(theme);
      if (cancelled || !mapContainer.current || mapInstance.current) return;

      const instance = createMap(mapContainer.current, { display, geojson, theme }, mapStyle);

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
    };

    void initialize();

    return () => {
      cancelled = true;
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    regionRef.current = region;
    const map = mapInstance.current;
    if (!map) return;

    if (region === 'usa') {
      map.easeTo({
        center: USA_VIEW.center,
        zoom: USA_VIEW.zoom,
        duration: 650,
      });
    }
  }, [region]);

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

        const view = regionRef.current === 'usa' ? USA_VIEW : INITIAL_VIEW;
        map?.easeTo({
          center: view.center,
          zoom: view.zoom,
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

        const element = document.createElement('div');
        element.className = [
          styles.playerMarker,
          hideModernPoliticsRef.current && styles.playerMarkerMuted,
        ]
          .filter(Boolean)
          .join(' ');
        element.setAttribute('aria-label', 'Izbrana lokacija');
        element.innerHTML = `
          <svg viewBox="0 0 24 25" aria-hidden="true">
            <ellipse cx="12" cy="23.6" rx="4.2" ry="1.2" fill="rgba(15, 23, 42, 0.28)" />
            <path
              d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7"
              fill="currentColor"
              stroke="#fff"
              stroke-width="1.8"
              stroke-linejoin="round"
              paint-order="stroke"
            />
          </svg>
        `;

        const marker = new Marker({ element, anchor: 'bottom' })
          .setLngLat(lngLat)
          .addTo(mapInstance.current);
        markers.current.push(marker);
        return marker;
      },
    }),
    [],
  );

  return <div {...rest} ref={mapContainer} />;
};

export default EuropeMap;
