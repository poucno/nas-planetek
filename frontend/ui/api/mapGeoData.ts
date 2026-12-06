import type { FeatureCollection } from 'geojson';
import europeGeoData from './europe.geo.json';
import type { MapGeoData } from './types';

export const getBundledMapGeoData = (): MapGeoData => europeGeoData as FeatureCollection;
