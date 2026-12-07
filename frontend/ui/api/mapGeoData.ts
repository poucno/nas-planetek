import type { Feature, FeatureCollection, GeoJsonProperties, Geometry } from 'geojson';
import europeGeoData from './europe.geo.json';
import usStatesGeoData from './us-states.geo.json';
import type { MapGeoData } from './types';

const usStateFeatures: Feature<Geometry, GeoJsonProperties>[] = (
  usStatesGeoData as FeatureCollection
).features.map((feature) => ({
  ...feature,
  properties: {
    ...feature.properties,
    country:
      typeof feature.properties?.name === 'string'
        ? feature.properties.name
        : feature.properties?.country,
  },
}));

const bundledMapGeoData: MapGeoData = {
  ...(europeGeoData as FeatureCollection),
  features: [...(europeGeoData as FeatureCollection).features, ...usStateFeatures],
};

export const getBundledMapGeoData = (): MapGeoData => bundledMapGeoData;
