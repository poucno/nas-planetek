import type { FeatureCollection } from 'geojson';
import borders1914 from './history/borders-1914.json';
import borders1917 from './history/borders-1917.json';
import borders1921 from './history/borders-1921.json';
import borders1939 from './history/borders-1939.json';
import borders1941 from './history/borders-1941.json';
import borders1944 from './history/borders-1944.json';
import overlays1914 from './history/overlays-1914.json';
import overlays1917 from './history/overlays-1917.json';
import overlays1921 from './history/overlays-1921.json';
import overlays1939 from './history/overlays-1939.json';
import overlays1941 from './history/overlays-1941.json';
import overlays1944 from './history/overlays-1944.json';
import landEurope from './history/land-europe.json';
import placesEurope from './history/places-europe.json';
import riversEurope from './history/rivers-europe.json';
import type { HistoryMapSlice, HistoryMapSliceId } from './types';

// Dated historical slices: borders from CShapes 2.0, physical base from Natural Earth,
// occupation zones and front lines hand drawn after the sources listed in history/README.md.
const SLICES: Record<HistoryMapSliceId, Omit<HistoryMapSlice, 'borders' | 'overlays'>> = {
  '1914': {
    id: '1914',
    date: 'junij 1914',
    caption: 'Evropa pred prvo svetovno vojno',
    borderNote: 'Državne meje tik pred vojno (CShapes 2.0).',
  },
  '1917': {
    id: '1917',
    date: 'jesen 1917',
    caption: 'Evropa med prvo svetovno vojno',
    borderNote: 'Državne meje leta 1917 (CShapes 2.0). Fronti sta približni.',
  },
  '1921': {
    id: '1921',
    date: 'leto 1921',
    caption: 'Evropa po mirovnih pogodbah',
    borderNote:
      'Državne meje po pariških mirovnih pogodbah, tudi po rapalski leta 1920 (CShapes 2.0). Rapalska meja je prikazana približno: Gorica, Idrija, Postojna in Posočje so italijanski.',
  },
  '1939': {
    id: '1939',
    date: 'junij 1939',
    caption: 'Evropa tik pred drugo svetovno vojno',
    borderNote:
      'Državne meje junija 1939 (CShapes 2.0, ročno dopolnjeno). Nemčija je prikazana skupaj s priključeno Avstrijo, Češka in Moravska sta ločeni od Slovaške, Karpatska Ukrajina pa je prikazana pri Madžarski. Poznejših okupacij karta ne vsebuje.',
  },
  '1941': {
    id: '1941',
    date: 'jesen 1941',
    caption: 'Okupirana Evropa leta 1941',
    borderNote:
      'Državne meje so po stanju pred vojno (CShapes 2.0, ročno dopolnjeno). Okupacijska območja v Sloveniji so približna: izhajajo iz rapalske meje leta 1920, Primorska je torej italijanska že pred vojno in ni prikazana kot okupirano območje. Fronta je približna.',
  },
  '1944': {
    id: '1944',
    date: 'junij 1944',
    caption: 'Evropa po izkrcanju v Normandiji',
    borderNote:
      'Državne meje so po stanju pred vojno (CShapes 2.0, ročno dopolnjeno). Potek vzhodne fronte je približen.',
  },
};

const BORDERS: Record<HistoryMapSliceId, FeatureCollection> = {
  '1914': borders1914 as FeatureCollection,
  '1917': borders1917 as FeatureCollection,
  '1921': borders1921 as FeatureCollection,
  '1939': borders1939 as FeatureCollection,
  '1941': borders1941 as FeatureCollection,
  '1944': borders1944 as FeatureCollection,
};

const OVERLAYS: Record<HistoryMapSliceId, FeatureCollection> = {
  '1914': overlays1914 as FeatureCollection,
  '1917': overlays1917 as FeatureCollection,
  '1921': overlays1921 as FeatureCollection,
  '1939': overlays1939 as FeatureCollection,
  '1941': overlays1941 as FeatureCollection,
  '1944': overlays1944 as FeatureCollection,
};

export const HISTORY_MAP_ATTRIBUTION = {
  text: 'Meje: CShapes 2.0 (ETH Zürich, nekomercialna raba) · Podlaga: Natural Earth · Okupacijske meje: okupacijskemeje.si',
  links: [
    { title: 'CShapes 2.0 in licenca', url: 'https://icr.ethz.ch/data/cshapes/' },
    { title: 'Natural Earth — pogoji uporabe', url: 'https://www.naturalearthdata.com/about/terms-of-use/' },
    { title: 'Okupacijske meje', url: 'https://okupacijskemeje.si/preface.html' },
  ],
};

export const getHistoryMapLand = (): FeatureCollection => landEurope as FeatureCollection;

/** Important European rivers, drawn on every historical slice so river hints can be followed. */
export const getHistoryMapRivers = (): FeatureCollection => riversEurope as FeatureCollection;

/** Cities and places labelled after the answer, with their Slovenian names. */
export const getHistoryMapPlaces = (): FeatureCollection => placesEurope as FeatureCollection;

export const getHistoryMapSlice = (id: HistoryMapSliceId): HistoryMapSlice => ({
  ...SLICES[id],
  borders: BORDERS[id],
  overlays: OVERLAYS[id],
});
