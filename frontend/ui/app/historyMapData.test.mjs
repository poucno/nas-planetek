import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { historyLegendZones } from '../api/historyLegend.ts';

const data = (name) =>
  JSON.parse(readFileSync(new URL(`../api/history/${name}.json`, import.meta.url), 'utf8'));

const SLICES = ['1914', '1917', '1921', '1939', '1941', '1944'];

test('every dated slice can be coloured and labelled per country', () => {
  for (const slice of SLICES) {
    const { features } = data(`borders-${slice}`);
    assert.ok(features.length > 10, `${slice} has too few countries`);

    const ids = new Set();
    for (const { properties, geometry } of features) {
      assert.equal(properties.kind, 'border');
      assert.ok(properties.id && !ids.has(properties.id), `${slice} has a duplicate id`);
      ids.add(properties.id);
      assert.ok(typeof properties.label === 'string' && properties.label.length > 1);
      assert.ok(Number.isFinite(properties.labelLng) && Number.isFinite(properties.labelLat));
      assert.ok(['Polygon', 'MultiPolygon'].includes(geometry.type));
    }
  }
});

test('country labels are Slovenian and match the era', () => {
  const labels = (slice) =>
    new Map(
      data(`borders-${slice}`).features.map(({ properties }) => [properties.id, properties.label]),
    );

  const common = {
    france: 'Francija',
    'united-kingdom': 'Velika Britanija',
    belgium: 'Belgija',
    luxembourg: 'Luksemburg',
    netherlands: 'Nizozemska',
    serbia: 'Srbija',
    switzerland: 'Švica',
  };

  for (const slice of SLICES) {
    const byId = labels(slice);
    for (const [id, name] of Object.entries(common)) {
      if (byId.has(id)) {
        assert.equal(byId.get(id), name, `${slice} labels ${id} in English`);
      }
    }
  }

  const ww1 = labels('1914');
  assert.equal(ww1.get('germany--prussia'), 'Nemško cesarstvo');
  assert.equal(ww1.get('austria-hungary'), 'Avstro-Ogrska');
  assert.equal(ww1.get('russia--soviet-union'), 'Rusko cesarstvo');
  assert.equal(ww1.get('turkey--ottoman-empire'), 'Osmansko cesarstvo');

  const ww2 = labels('1941');
  assert.match(ww2.get('germany--prussia'), /^Nemčija/);
  assert.equal(ww2.get('russia--soviet-union'), 'Sovjetska zveza');
  assert.equal(ww2.get('turkey--ottoman-empire'), 'Turčija');
});

test('rivers carry Slovenian names and drawable lines', () => {
  const { features } = data('rivers-europe');
  const names = new Set(features.map(({ properties }) => properties.name));

  assert.ok(features.length >= 40);
  for (const { properties, geometry } of features) {
    assert.equal(properties.kind, 'river');
    assert.ok(properties.name.length > 1);
    assert.ok(Number.isFinite(properties.rank));
    assert.equal(geometry.type, 'LineString');
    assert.ok(geometry.coordinates.length >= 2);
  }

  // Reke, na katere se sklicujejo namigi in vprašanja
  for (const river of ['Soča', 'Sava', 'Mura', 'Drava', 'Meza', 'Somme', 'Volga', 'Donava', 'Visla', 'Ren']) {
    assert.ok(names.has(river), `missing river ${river}`);
  }
});

test('places are named points with the places used by the questions', () => {
  const { features } = data('places-europe');
  const names = new Set(features.map(({ properties }) => properties.name));

  assert.ok(features.length >= 30);
  for (const { properties, geometry } of features) {
    assert.equal(properties.kind, 'place');
    assert.ok(properties.name.length > 1);
    assert.equal(geometry.type, 'Point');
    const [lng, lat] = geometry.coordinates;
    assert.ok(lng >= -25 && lng <= 45 && lat >= 33 && lat <= 72);
  }

  for (const place of ['Kobarid', 'Verdun', 'Ypres', 'Bastogne', 'Arnhem', 'Ljubljana', 'Sarajevo']) {
    assert.ok(names.has(place), `missing place ${place}`);
  }
});

test('occupation zones and fronts carry labels for the map', () => {
  const zones = data('overlays-1941').features.filter(
    ({ properties }) => properties.kind === 'occupation' && properties.zone,
  );
  const fronts = data('overlays-1917').features.filter(({ properties }) => properties.kind === 'front');

  // Štiri dokumentirana območja; NDH ima ločeno oznako za vas Čedem brez napisa
  assert.equal(zones.length, 5);
  assert.deepEqual(
    [...new Set(zones.map(({ properties }) => properties.zone))].sort(),
    ['de', 'hu', 'it', 'ndh'],
  );
  const labelled = zones.filter(({ properties }) => properties.label.length > 0);
  assert.equal(labelled.length, 4, 'one NDH label is enough for the map');
  assert.ok(labelled.every(({ properties }) => properties.label.length > 2));
  assert.equal(fronts.length, 2);
  assert.ok(fronts.every(({ properties }) => properties.label.length > 5));
});

const inRing = ([lng, lat], ring) => {
  let inside = false;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index, index += 1) {
    const [x1, y1] = ring[index];
    const [x2, y2] = ring[previous];
    if (y1 > lat !== y2 > lat && lng < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) {
      inside = !inside;
    }
  }
  return inside;
};

const inPolygon = ([lng, lat], rings) =>
  inRing([lng, lat], rings[0]) && !rings.slice(1).some((ring) => inRing([lng, lat], ring));

/** Feature that contains the coordinate, or undefined when the point is in no feature. */
const owner = (slice, coordinates) =>
  data(slice).features.find(({ geometry }) =>
    geometry.type === 'Polygon'
      ? inPolygon(coordinates, geometry.coordinates)
      : geometry.coordinates.some((rings) => inPolygon(coordinates, rings)),
  )?.properties?.id;

test('the 1920 Rapallo border puts the Julian March in Italy', () => {
  const places = {
    Trst: [13.7768, 45.6495],
    Gorica: [13.6222, 45.9413],
    Idrija: [14.029, 46.0025],
    Postojna: [14.2126, 45.7749],
    Kobarid: [13.5772, 46.2469],
    Ljubljana: [14.5058, 46.0569],
    Kranj: [14.356, 46.239],
  };

  for (const slice of ['1921', '1939', '1941', '1944']) {
    for (const [place, coordinates] of Object.entries(places)) {
      const expected = ['Ljubljana', 'Kranj'].includes(place) ? 'yugoslavia' : 'italy-sardinia';
      assert.equal(owner(`borders-${slice}`, coordinates), expected, `${slice}: ${place}`);
    }
  }

  // Before the war the same towns were Austro-Hungarian
  assert.equal(owner('borders-1914', places.Gorica), 'austria-hungary');
  assert.equal(owner('borders-1914', places.Postojna), 'austria-hungary');
});

test('Slovakia is independent from March 1939 on', () => {
  assert.equal(owner('borders-1921', [17.1077, 48.1486]), 'czechoslovakia');
  for (const slice of ['1939', '1941', '1944']) {
    assert.equal(owner(`borders-${slice}`, [17.1077, 48.1486]), 'slovakia', `Bratislava ${slice}`);
    assert.equal(owner(`borders-${slice}`, [14.4378, 50.0755]), 'czechia', `Prague ${slice}`);
    assert.equal(owner(`borders-${slice}`, [22.29, 48.62]), 'hungary', `Uzhhorod ${slice}`);
  }
});

test('the 1941 zones follow the occupiers and skip pre-war Italian land', () => {
  const zones = data('overlays-1941').features.filter(
    ({ properties }) => properties.kind === 'occupation' && properties.zone,
  );
  const zoneAt = (coordinates) =>
    zones.find(({ geometry }) =>
      geometry.type === 'Polygon'
        ? inPolygon(coordinates, geometry.coordinates)
        : geometry.coordinates.some((rings) => inPolygon(coordinates, rings)),
    )?.properties?.zone;

  assert.equal(zoneAt([14.5058, 46.0569]), 'it', 'Ljubljana');
  assert.equal(zoneAt([14.356, 46.239]), 'de', 'Kranj');
  assert.equal(zoneAt([15.6459, 46.5547]), 'de', 'Maribor');
  assert.equal(zoneAt([16.1664, 46.6625]), 'hu', 'Murska Sobota');
  assert.equal(zoneAt([15.1729, 45.8027]), 'it', 'Novo mesto');
  // Bela krajina and Kočevje were part of the Italian Ljubljana Province
  assert.equal(zoneAt([15.19, 45.57]), 'it', 'Črnomelj');
  assert.equal(zoneAt([15.31, 45.65]), 'it', 'Metlika');
  assert.equal(zoneAt([14.86, 45.64]), 'it', 'Kočevje');
  // Postojna, Kobarid and Koper were Italian before the war, so no occupation zone covers them
  assert.equal(zoneAt([14.2126, 45.7749]), undefined, 'Postojna');
  assert.equal(zoneAt([13.5772, 46.2469]), undefined, 'Kobarid');
  assert.equal(zoneAt([13.7302, 45.5481]), undefined, 'Koper');
});

test('the NDH area marks every documented village and nothing else', () => {
  const zones = data('overlays-1941').features.filter(
    ({ properties }) => properties.kind === 'occupation',
  );
  const ndh = zones.filter(({ properties }) => properties.zone === 'ndh');
  assert.equal(ndh.length, 2, 'the Sava cluster and the separate Čedem mark');

  const covers = (coordinates) =>
    ndh.some(({ geometry }) => {
      const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
      return polygons.some((rings) => inPolygon(coordinates, rings));
    });

  // Real coordinates: en.wikipedia settlement articles and GeoNames 3194255 for Obrežje
  for (const [village, coordinates] of Object.entries({
    'Slovenska vas (Bregansko selo)': [15.6647, 45.8416],
    'Nova vas pri Mokricah': [15.6805, 45.8473],
    'Jesenice na Dolenjskem': [15.6907, 45.859],
    Obrežje: [15.6939, 45.8484],
    Čedem: [15.5586, 45.8442],
  })) {
    assert.ok(covers(coordinates), `${village} is missing from the NDH area`);
  }

  // Croatian Bregana, Bela krajina and Kočevje stay outside the NDH marks
  for (const place of [[15.6881, 45.8383], [15.19, 45.57], [15.31, 45.65], [14.86, 45.64]]) {
    assert.ok(!covers(place), `${place} must not be inside the NDH area`);
  }

  const cedem = ndh.find(({ properties }) => properties.id === 'zone-si-ndh-cedem');
  assert.ok(cedem, 'Čedem is marked separately from the Sava cluster');
  assert.equal(cedem.properties.label, '', 'only one NDH label belongs on the map');
  assert.ok(
    Object.keys(cedem.properties).includes('note'),
    'the separate mark has to explain what it approximates',
  );

  const cluster = ndh.find(({ properties }) => properties.id === 'zone-si-ndh');
  assert.equal(cluster.geometry.type, 'MultiPolygon');
  assert.equal(cluster.geometry.coordinates.length, 4, 'one mark per clustered village');
  assert.equal(cluster.properties.label, 'NDH (približno)');
});

test('no point belongs to two occupation zones', () => {
  const zones = data('overlays-1941').features.filter(
    ({ properties }) => properties.kind === 'occupation' && properties.zone,
  );
  const hits = (coordinates) =>
    zones.filter(({ geometry }) => {
      const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
      return polygons.some((rings) => inPolygon(coordinates, rings));
    }).map(({ properties }) => properties.zone);

  // Čedem was cut out of the Italian zone instead of being drawn on top of it
  assert.deepEqual(hits([15.5586, 45.8442]), ['ndh']);
  assert.deepEqual(hits([15.19, 45.57]), ['it']);
  assert.deepEqual(hits([14.5058, 46.0569]), ['it']);
  assert.deepEqual(hits([15.5899, 45.9048]), ['de']);
});

test('occupied Poland reuses the prewar outline on the wartime slices', () => {
  assert.ok(
    data('borders-1939').features.some(({ properties }) => properties.id === 'poland'),
    'the 1939 slice must show the Polish state',
  );
  for (const slice of ['1941', '1944']) {
    assert.equal(
      data(`borders-${slice}`).features.some(({ properties }) => properties.id === 'poland'),
      false,
      `the ${slice} slice must not show a Polish state`,
    );
    const overlay = data(`overlays-${slice}`).features.find(
      ({ properties }) => properties.id === `poland-occupied-${slice}`,
    );
    assert.ok(overlay, `missing the occupation overlay on the ${slice} slice`);
    assert.match(overlay.properties.label, /shematsko/i);

    const geometry = overlay.geometry.type === 'Polygon'
      ? [overlay.geometry.coordinates]
      : overlay.geometry.coordinates;
    const covers = ([lng, lat]) => geometry.some((rings) => inPolygon([lng, lat], rings));
    assert.ok(covers([21.0122, 52.2297]), `Warsaw is not covered on the ${slice} slice`);
    assert.ok(covers([23.6861, 52.0976]), `Brest is not covered on the ${slice} slice`);
  }
});

test('the legend does not give away the answers', () => {
  const source = readFileSync(new URL('../api/historyMapData.ts', import.meta.url), 'utf8');
  for (const giveaway of ['Gorica', 'Idrija', 'Postojna', 'Primorska', 'Bela krajina', 'NDH']) {
    assert.ok(!source.includes(giveaway), `legend text mentions ${giveaway}`);
  }
});

test('occupation zone names stay out of the legend until the answer is in', () => {
  const zones = [
    { zone: 'de', label: 'nemško okupacijsko območje' },
    { zone: 'it', label: 'italijansko okupacijsko območje' },
    { zone: 'ndh', label: 'območje NDH ob Savi (približno)' },
  ];

  assert.deepEqual(historyLegendZones(zones, false), []);
  assert.deepEqual(historyLegendZones(zones, true), zones);
});

test('schematic occupation areas are separated from the documented zones', () => {
  for (const slice of ['1941', '1944']) {
    const { features } = data(`overlays-${slice}`);
    const occupation = features.filter(({ properties }) => properties.kind === 'occupation');
    const schematic = occupation.filter(({ properties }) => !properties.zone);
    const zones = occupation.filter(({ properties }) => properties.zone);

    assert.ok(schematic.length > 0, `${slice} has no schematic area to key in the legend`);
    for (const { properties } of schematic) {
      assert.match(properties.label, /shematsko/i);
    }
    for (const { properties } of zones) {
      assert.ok(['de', 'it', 'hu', 'ndh'].includes(properties.zone), `unknown zone ${properties.zone}`);
    }
  }
});
