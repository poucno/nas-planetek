# Historical map data

Dated slices used by the history quiz map. Every slice has two layers:

- `borders-<year>.json` - state borders of the given year,
- `overlays-<year>.json` - occupation zones and approximate front lines,
- `land-europe.json` - physical base (land polygons) clipped to the map window.

- `rivers-europe.json` - river courses with Slovenian names, shown on every history slice,
- `places-europe.json` - larger cities and the places used by the quiz, labelled after an answer.

## Sources and licences

- **State borders**: CShapes 2.0 (Weidmann, Nils B.; Kuse, Doreen; Gleditsch, Kristian Skrede, 2010), Center for Comparative
  and International Studies, ETH Zurich. Free for non-commercial use, so the data is included here for a non-commercial
  school project only. Method and known omissions: <https://icr.ethz.ch/data/cshapes/> and
  <https://beta.icr.ethz.ch/data/cshapes/CShapes-2.0_Codebook.pdf>.
- **Physical base**: Natural Earth 1:50m land, public domain, <https://www.naturalearthdata.com/about/terms-of-use/>.
- **1941 occupation zones in Slovenia**: approximate polygons drawn after the research project *Okupacijske meje*
  (<https://okupacijskemeje.si/preface.html>). The described borders are a teaching approximation, not a survey.
- **Rivers and cities**: Natural Earth 1:10m rivers/lake centerlines and 1:50m populated places,
  public domain. Rivers that Natural Earth does not carry (Soča, Somme, Vardar) are drawn by hand from
  known place coordinates and are approximate. City names are the Slovenian exonyms used in the quiz.
- **Front lines**: approximate polylines between well-known anchor places (western front 1917, Soča front 1917, eastern
  front September 1941 and June 1944). They show the general course only.

## Processing

1. The CShapes 2.0 shapefile is read and every country record valid on the slice date is kept (`1914-06-01`,
   `1917-10-01`, `1921-06-01`, `1939-06-01`, `1941-09-01`, `1944-06-06`).
2. Polygons are clipped to the map window (25° W - 45° E, 33° N - 72° N), simplified with Douglas-Peucker (0.02°) and
   coordinates are rounded to three decimals.
3. CShapes keeps Austria as a separate state after the 1938 Anschluss, so Austria is merged into Germany on the 1939,
   1941 and 1944 slices. CShapes does not represent wartime annexations and occupations (Poland, Czechoslovakia and
   Yugoslavia keep their pre-war outlines); each slice therefore carries a note in the legend.
4. The 1941 Slovene occupation zones are cut from the modern Slovene outline along the approximate German-Italian
   demarcation line (Julian Alps - Žiri - Polhov Gradec - Ljubljana - Sava) and the Mura river (Prekmurje).
5. Land polygons come from Natural Earth 1:50m land, clipped to the same window and simplified (0.008°).

Feature properties: `id` (stable identifier used for highlighting after an answer), `kind` (`border`, `occupation`
or `front`), optional `zone` (`de`, `it`, `hu`), `label` (the Slovenian name shown on the map, era-correct: the 1914 and
1917 slices say *Nemško cesarstvo*, *Avstro-Ogrska*, *Rusko cesarstvo* and *Osmansko cesarstvo*, later slices use the
interwar and wartime names) and, for borders, `labelLng`/`labelLat` (the representative point where the name is drawn).
