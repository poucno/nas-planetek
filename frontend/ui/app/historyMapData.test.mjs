import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';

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
  const zones = data('overlays-1941').features.filter(({ properties }) => properties.kind === 'occupation');
  const fronts = data('overlays-1917').features.filter(({ properties }) => properties.kind === 'front');

  assert.equal(zones.length, 3);
  assert.deepEqual(zones.map(({ properties }) => properties.zone).sort(), ['de', 'hu', 'it']);
  assert.ok(zones.every(({ properties }) => properties.label.length > 5));
  assert.equal(fronts.length, 2);
  assert.ok(fronts.every(({ properties }) => properties.label.length > 5));
});
