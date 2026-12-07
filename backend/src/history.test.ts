import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { seedHistoryQuestions } from "./db/seedHistoryQuestions.js";
import { distanceInKilometers } from "./scoring.js";
import {
  gradeHistoryAnswer,
  HISTORY_LOCATION_VIEW,
  HISTORY_MAP_SLICE_IDS,
  makeHistoryRound,
  parseHistoryAnswer,
  pointsForBattleDistance,
} from "./history.js";
import type { HistoryMapSliceId } from "./history.js";

const mapData = (name: string) =>
  JSON.parse(
    readFileSync(new URL(`../../frontend/ui/api/history/${name}.json`, import.meta.url), "utf8"),
  ) as { features: { properties: { id: string } }[] };

test("battle location uses inclusive thresholds and bounded partial scores", () => {
  assert.equal(pointsForBattleDistance(0, 10, 60), 1000);
  assert.equal(pointsForBattleDistance(10, 10, 60), 1000);
  assert.equal(pointsForBattleDistance(10.01, 10, 60), 999);
  assert.equal(pointsForBattleDistance(35, 10, 60), 500);
  assert.equal(pointsForBattleDistance(59.999, 10, 60), 1);
  assert.equal(pointsForBattleDistance(60, 10, 60), 0);
  assert.equal(pointsForBattleDistance(61, 10, 60), 0);
});

test("invalid answer shapes are rejected", () => {
  for (const answer of [
    null,
    {},
    { kind: "other" },
    { kind: "location", coordinates: { lat: 91, lng: 0 } },
    { kind: "location", coordinates: { lat: 0, lng: Infinity } },
    { kind: "location", coordinates: { lat: 0, lng: "0" } },
    { kind: "participants", optionIds: [] },
    { kind: "participants", optionIds: ["one", "one"] },
    { kind: "participants", optionIds: [""] },
    { kind: "participants", optionIds: [1] },
    { kind: "interpretation", optionId: "" },
    { kind: "interpretation", optionId: 3 },
  ]) {
    assert.equal(parseHistoryAnswer(answer), null);
  }
});

test("interpretation answers are parsed and graded without partial credit", () => {
  const question = seedHistoryQuestions.find(({ data }) => data.kind === "interpretation");
  assert.ok(question && question.data.kind === "interpretation");
  const { options, correctOptionId } = question.data;
  const wrongOption = options.find(({ id }) => id !== correctOptionId)!;

  assert.deepEqual(parseHistoryAnswer({ kind: "interpretation", optionId: correctOptionId }), {
    kind: "interpretation",
    optionId: correctOptionId,
  });

  const correct = gradeHistoryAnswer(question, { kind: "interpretation", optionId: correctOptionId });
  assert.equal(correct?.points, 1000);
  assert.equal(correct?.correctness, "yes");
  assert.equal(correct?.kind, "interpretation");
  assert.equal(correct?.correctAnswer, correctOptionId);
  assert.equal(correct?.significance, question.significance);
  assert.deepEqual(correct?.reveal.highlightIds, question.data.revealHighlightIds);
  assert.equal(correct?.reveal.slice, question.data.revealSlice ?? question.data.map.slice);

  const wrong = gradeHistoryAnswer(question, { kind: "interpretation", optionId: wrongOption.id });
  assert.equal(wrong?.points, 0);
  assert.equal(wrong?.correctness, "no");
  assert.equal(wrong?.reveal.highlightIds.length, question.data.revealHighlightIds.length);

  assert.equal(gradeHistoryAnswer(question, { kind: "interpretation", optionId: "unknown" }), null);
  assert.equal(gradeHistoryAnswer(question, { kind: "participants", optionIds: [correctOptionId] }), null);
});

test("seed questions have valid answers, sources and sufficient distractors", () => {
  assert.equal(new Set(seedHistoryQuestions.map(({ id }) => id)).size, seedHistoryQuestions.length);

  for (const question of seedHistoryQuestions) {
    const { data, sources } = question;
    assert.ok(question.significance.length > 20, `question ${question.id} has no significance text`);
    assert.ok(sources.length > 0 && sources.every(({ url }) => new URL(url).protocol === "https:"));
    assert.ok(HISTORY_MAP_SLICE_IDS.includes(data.map.slice));
    assert.ok(data.map.zoom > 0 && data.map.zoom <= 10);
    if (data.map.compareSlice) {
      assert.ok(HISTORY_MAP_SLICE_IDS.includes(data.map.compareSlice));
    }

    if (data.kind === "location") {
      const answer = { kind: "location", coordinates: data.coordinates } as const;
      assert.deepEqual(parseHistoryAnswer(answer), answer);
      assert.ok(data.outerRadiusKm > data.fullRadiusKm && data.fullRadiusKm > 0);
      const result = gradeHistoryAnswer(question, answer);
      assert.equal(result?.kind, "location");
      assert.equal(result?.distanceKm, 0);
      assert.equal(result?.points, 1000);
      assert.equal(result?.correctness, "yes");
      assert.deepEqual(result?.reveal, {
        slice: data.map.slice,
        center: data.coordinates,
        zoom: 6,
        highlightIds: [],
      });
      continue;
    }

    const ids = data.options.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.length >= 3);

    if (data.kind === "participants") {
      const correct = new Set(data.correctOptionIds);
      assert.equal(correct.size, data.correctOptionIds.length);
      assert.ok(correct.size >= 2 && data.correctOptionIds.every((id) => ids.includes(id)));
      assert.ok(ids.length >= correct.size * 2);

      const grade = (optionIds: string[]) => gradeHistoryAnswer(question, { kind: "participants", optionIds });
      const correctId = data.correctOptionIds[0];
      const wrongId = ids.find((id) => !correct.has(id))!;
      assert.equal(grade(data.correctOptionIds)?.points, 1000);
      assert.equal(grade([correctId])?.points, Math.round(1000 / correct.size));
      assert.equal(grade([correctId])?.correctness, "partially");
      assert.equal(grade([correctId, wrongId])?.points, 0);
      assert.equal(grade(ids)?.correctness, "no");
      assert.equal(grade(ids)?.points, 0);
      assert.equal(grade(["unknown"]), null);
      assert.equal(gradeHistoryAnswer(question, { kind: "location", coordinates: { lat: 0, lng: 0 } }), null);
      continue;
    }

    assert.ok(ids.includes(data.correctOptionId));
    assert.ok(data.evidence.length > 40, `question ${question.id} has no map evidence text`);
    assert.ok(
      data.revealHighlightIds.length > 0 && data.revealHighlightIds.every((id) => typeof id === "string"),
      `question ${question.id} has no map markings to show after the answer`,
    );
  }
});

test("location questions open far from the answer, so the map centre gives no points", () => {
  for (const question of seedHistoryQuestions) {
    if (question.data.kind !== "location") continue;
    const distance = distanceInKilometers(HISTORY_LOCATION_VIEW.center, question.data.coordinates);
    assert.ok(
      distance > question.data.outerRadiusKm,
      `question ${question.id} opens ${Math.round(distance)} km from the answer`,
    );
    assert.equal(
      gradeHistoryAnswer(question, { kind: "location", coordinates: HISTORY_LOCATION_VIEW.center })?.points,
      0,
      `question ${question.id} rewards a click on the map centre`,
    );
  }

  // Vsak krog uporabi nevtralen pogled tudi v javnem odgovoru
  for (const era of ["ww1", "ww2"]) {
    const round = makeHistoryRound(seedHistoryQuestions.filter((question) => question.era === era));
    const locations = round.filter((question) => question.kind === "location");
    assert.ok(locations.length > 0);
    for (const question of locations) {
      assert.deepEqual(question.map.center, HISTORY_LOCATION_VIEW.center);
      assert.equal(question.map.zoom, HISTORY_LOCATION_VIEW.zoom);
    }
  }
});

test("option order is shuffled so the correct answer is not always first", () => {
  const available = seedHistoryQuestions.filter(({ era }) => era === "ww1");
  const positions = new Map<number, Set<number>>();

  for (let draw = 0; draw < 40; draw += 1) {
    for (const question of makeHistoryRound([...available])) {
      if (!("options" in question)) continue;
      const seed = seedHistoryQuestions.find(({ id }) => id === question.id);
      assert.ok(seed && (seed.data.kind === "participants" || seed.data.kind === "interpretation"));
      const expectedIds = seed.data.options.map(({ id }) => id).sort();
      assert.deepEqual(question.options.map(({ id }) => id).sort(), expectedIds);

      const correctId = seed.data.kind === "interpretation"
        ? seed.data.correctOptionId
        : seed.data.correctOptionIds[0];
      const position = question.options.findIndex(({ id }) => id === correctId);
      assert.ok(position >= 0);
      const seen = positions.get(seed.id) ?? new Set<number>();
      seen.add(position);
      positions.set(seed.id, seen);
    }
  }

  assert.ok(positions.size >= 2, "the round returned too few choice questions");
  for (const [id, seen] of positions) {
    assert.ok(seen.size > 1, `question ${id} always puts the correct option in the same place`);
  }
});

test("the pre-answer evidence describes the map without repeating the solution", () => {
  const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

  for (const question of seedHistoryQuestions) {
    const data = question.data;
    if (data.kind !== "interpretation") continue;
    const evidence = normalize(data.evidence);
    const correct = data.options.find(({ id }) => id === data.correctOptionId);
    assert.ok(correct);
    assert.ok(
      !evidence.includes(normalize(correct.label)),
      `question ${question.id} repeats the correct option above the map`,
    );
    assert.ok(
      !evidence.includes(normalize(question.answerLabel)),
      `question ${question.id} repeats the answer label above the map`,
    );
  }
});

test("interpretation clues describe only what is visible before the answer", () => {
  const hiddenLabelInstructions = [
    "preberi imena",
    "izpisana imena",
    "izpisanih imen",
    "v legendi preberi",
    "preberi v legendi",
    "ime države",
    "imena držav",
  ];
  const sliceOf = (question: (typeof seedHistoryQuestions)[number]) =>
    question.data.kind === "location" ? undefined : question.data.map;

  for (const question of seedHistoryQuestions) {
    const map = sliceOf(question);
    if (!map) continue;
    const text = `${question.data.kind === "interpretation" ? question.data.evidence : ""} ${question.hint}`.toLowerCase();
    for (const phrase of hiddenLabelInstructions) {
      assert.ok(!text.includes(phrase), `question ${question.id} asks for names that only appear after submitting`);
    }
  }

  // Vsaka interpretacijska naloga mora opisati oba prereza, ki jih primerja
  for (const question of seedHistoryQuestions) {
    if (question.data.kind !== "interpretation") continue;
    const { map, evidence } = question.data;
    assert.ok(map.compareSlice, `question ${question.id} has no slice to compare with`);
    assert.ok(
      evidence.includes(map.slice) || evidence.includes(`19${map.slice.slice(2)}`),
      `question ${question.id} does not describe slice ${map.slice}`,
    );
    assert.ok(
      evidence.includes(map.compareSlice) || evidence.includes(`19${map.compareSlice.slice(2)}`),
      `question ${question.id} does not describe slice ${map.compareSlice}`,
    );
  }
});

test("interpretation clues never rely on names that are hidden before the answer", () => {
  const places = (mapData("places-europe") as unknown as {
    features: { properties: { name?: string } }[];
  }).features.map(({ properties }) => String(properties.name));
  const hiddenNames = [
    ...places,
    // mesta in reke, ki jih karta pred oddajo ne označi, a so jih prejšnje različice namigov zahtevale
    "Moskva", "Moskve", "Leningrad", "Leningrada", "Minsk", "Minska", "Smolensk", "Smolenska",
    "Dnepr", "Dnjepr", "Dnjepra", "Visla", "Visle", "Kijev", "Kijeva", "Volga", "Volge",
  ];

  for (const question of seedHistoryQuestions) {
    if (question.data.kind !== "interpretation") continue;
    const text = `${question.data.evidence} ${question.hint}`;
    for (const name of hiddenNames) {
      assert.ok(
        !text.includes(name),
        `question ${question.id} points at ${name}, which the map only labels after the answer`,
      );
    }
    // Besedilni opis mora zadoščati tudi učencu, ki karte ne more prebrati
    assert.match(
      question.data.evidence,
      /Tudi brez karte:/,
      `question ${question.id} has no observation for the case without the map`,
    );
    assert.ok(
      !/preveri, mimo katerih krajev|preberi imena/i.test(text),
      `question ${question.id} still asks the player to read hidden labels`,
    );
  }
});

test("the 1941 Slovene question keeps Bela krajina Italian and the NDH area small", () => {
  const question = seedHistoryQuestions.find(({ id }) => id === 22);
  assert.ok(question && question.data.kind === "interpretation");
  const { options, correctOptionId } = question.data;
  const correct = options.find(({ id }) => id === correctOptionId);
  assert.ok(correct);

  for (const text of [correct.label, question.answerLabel, question.explanation]) {
    assert.ok(
      !/Bela krajina[^.]{0,60}NDH/i.test(text),
      "Bela krajina must not be attributed to the NDH",
    );
  }
  assert.match(correct.label, /južno od Brežic/);
  assert.match(question.explanation, /Bela krajina/);
  assert.match(question.explanation, /20 km/);

  // Naloga velja samo za slovensko ozemlje, ki je leta 1939 spadalo k Jugoslaviji
  assert.match(question.prompt, /k Jugoslaviji/);
  assert.match(question.data.evidence, /k Jugoslaviji/);
  assert.match(correct.label, /ob Savi južno od Brežic/);
  assert.doesNotMatch(question.data.evidence, /celotno slovensko ozemlje/i);
  assert.doesNotMatch(question.hint, /celotnim ozemljem/);

  // vsaka napačna možnost mora ostati napačna
  for (const option of options) {
    const points: number | undefined = gradeHistoryAnswer(question, {
      kind: "interpretation",
      optionId: option.id,
    })?.points;
    assert.equal(points, option.id === correctOptionId ? 1000 : 0, `option ${option.id}`);
  }
});

test("the Poland question compares a state with an occupied territory", () => {
  const question = seedHistoryQuestions.find(({ id }) => id === 24);
  assert.ok(question && question.data.kind === "interpretation");
  const { map, evidence, options, correctOptionId, revealSlice, revealHighlightIds } = question.data;

  assert.equal(map.slice, "1939");
  assert.equal(map.compareSlice, "1941");
  assert.equal(revealSlice, "1941");
  assert.ok(revealHighlightIds.includes("poland-occupied-1941"));
  assert.match(evidence, /1939/);
  assert.match(evidence, /1941/);
  // Dokaz mora opisati vidno razliko v polnilu, ne pa povedati odgovora
  assert.match(evidence, /barvo države/);
  assert.match(evidence, /črtkano obrobo/);
  assert.match(evidence, /shematsko/);
  assert.doesNotMatch(evidence, /okupacijsko območje|okupirano/);
  // Polne meje sosedov ostanejo izrisane, zato dokaz ne sme trditi, da izginejo
  assert.match(evidence, /Meje sosednjih držav so na obeh prerezih izrisane enako/);
  assert.doesNotMatch(evidence, /meje ni več|meja izgine/);
  assert.match(question.prompt, /Nemčija in Sovjetska zveza/);
  assert.match(question.explanation, /1\. septembra 1939/);
  assert.match(question.explanation, /17\. septembra/);
  // Shematski prikaz ne sme obljubljati natančnih upravnih črt
  assert.match(question.explanation, /brez notranjih upravnih mej/);

  const correct = options.find(({ id }) => id === correctOptionId);
  assert.ok(correct);
  assert.match(correct.label, /okupirano/);
  assert.match(correct.label, /shematsko/);
  for (const option of options) {
    const points: number | undefined = gradeHistoryAnswer(question, {
      kind: "interpretation",
      optionId: option.id,
    })?.points;
    assert.equal(points, option.id === correctOptionId ? 1000 : 0, `option ${option.id}`);
  }
});

test("interpretation questions point at features that exist in the shipped map data", () => {
  const borders = new Map<string, Set<string>>();
  const overlays = new Map<string, Set<string>>();
  for (const slice of HISTORY_MAP_SLICE_IDS) {
    borders.set(slice, new Set(mapData(`borders-${slice}`).features.map(({ properties }) => properties.id)));
    overlays.set(slice, new Set(mapData(`overlays-${slice}`).features.map(({ properties }) => properties.id)));
  }

  let countryHighlights = 0;
  let overlayHighlights = 0;

  for (const { id, data } of seedHistoryQuestions) {
    if (data.kind !== "interpretation") continue;
    const revealSlice: HistoryMapSliceId = data.revealSlice ?? data.map.slice;
    for (const highlightId of data.revealHighlightIds) {
      const inBorders = borders.get(revealSlice)!.has(highlightId);
      const inOverlays = overlays.get(revealSlice)!.has(highlightId);
      assert.ok(
        inBorders || inOverlays,
        `question ${id} highlights ${highlightId}, which is not in slice ${revealSlice}`,
      );
      // Poudarek mora pripadati natanko enemu sloju, sicer ga eden od njiju ne izriše
      assert.ok(
        inBorders !== inOverlays,
        `question ${id} highlights ${highlightId}, which is in both map sources of slice ${revealSlice}`,
      );
      if (inBorders) countryHighlights += 1;
      else overlayHighlights += 1;
    }
    const slices = [data.map.slice, data.map.compareSlice].filter(Boolean) as HistoryMapSliceId[];
    for (const slice of slices) {
      assert.ok(borders.get(slice)!.size > 0);
    }
  }

  // Obe vrsti poudarkov morata biti v uporabi, sicer en sloj ne bi bil potreben
  assert.ok(countryHighlights > 0, "no question highlights a country");
  assert.ok(overlayHighlights > 0, "no question highlights an occupation zone or a front");
});

test("a round holds five location, three participants and two interpretation questions", () => {
  const perEra = (era: string) => seedHistoryQuestions.filter((question) => question.era === era);

  for (const era of ["ww1", "ww2"]) {
    const available = perEra(era);
    assert.equal(available.length, 12);
    assert.equal(available.filter(({ data }) => data.kind === "location").length, 5);
    assert.equal(available.filter(({ data }) => data.kind === "participants").length, 4);
    assert.equal(available.filter(({ data }) => data.kind === "interpretation").length, 3);

    const round = makeHistoryRound([...available].reverse());
    assert.equal(round.length, 10);
    assert.equal(round.filter(({ kind }) => kind === "location").length, 5);
    assert.equal(round.filter(({ kind }) => kind === "participants").length, 3);
    assert.equal(round.filter(({ kind }) => kind === "interpretation").length, 2);

    for (const question of round) {
      const publicKeys = ["hint", "id", "kind", "map", "period", "prompt"];
      if (question.kind === "participants") publicKeys.push("options");
      if (question.kind === "interpretation") publicKeys.push("evidence", "options");
      assert.deepEqual(Object.keys(question).sort(), publicKeys.sort());
      assert.ok(!("correctOptionId" in question) && !("revealHighlightIds" in question));
      assert.ok(!("coordinates" in question) && !("correctOptionIds" in question));
    }
  }
});

test("the draw keeps the queried order and can surface every question", () => {
  const available = seedHistoryQuestions.filter(({ era }) => era === "ww2");

  // Picks the same questions by kind, but not with the production algorithm
  const expectedIds = (list: typeof available) => [
    ...list.filter(({ data }) => data.kind === "location").slice(0, 5),
    ...list.filter(({ data }) => data.kind === "participants").slice(0, 3),
    ...list.filter(({ data }) => data.kind === "interpretation").slice(0, 2),
  ].map(({ id }) => id).sort();

  const reversed = [...available].reverse();
  assert.deepEqual(
    makeHistoryRound(reversed).map(({ id }) => id).sort(),
    expectedIds(reversed),
  );

  // Rotating the same pool lets every question appear in some round
  const drawn = new Set<number>();
  for (let offset = 0; offset < available.length; offset += 1) {
    const pool = [...available.slice(offset), ...available.slice(0, offset)];
    const round = makeHistoryRound(pool);
    assert.equal(round.length, 10);
    round.forEach(({ id }) => drawn.add(id));
  }
  assert.equal(drawn.size, available.length);

  // Without enough questions of a kind the round stays empty instead of being short
  assert.deepEqual(makeHistoryRound(available.filter(({ data }) => data.kind !== "interpretation")), []);
  assert.deepEqual(makeHistoryRound(available.slice(0, 3)), []);
});
