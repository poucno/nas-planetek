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
  (<https://okupacijskemeje.si/preface.html>, chapters <https://okupacijskemeje.si/exh06-ch07.html> and
  <https://okupacijskemeje.si/exh07-ch02.html>). The zones start at the Rapallo border of 1920 and follow the
  German-Italian demarcation line north of Ljubljana. Bela krajina and Kočevje stayed in the Italian Ljubljana Province.
  The Independent State of Croatia (NDH) received only five villages south of Brežice (Bregansko selo - today Slovenska
  vas, Nova vas pri Mokricah, Jesenice na Dolenjskem, Obrežje and Čedem, roughly 20 km² and about 800 inhabitants).
  Instead of one hull that bridged the sites, the slice now marks each village with its own small square: four of them
  in a MultiPolygon feature (`zone-si-ndh`) and the separate Čedem (`zone-si-ndh-cedem`) on the Gorjanci ridge, so the
  Čedem square is also cut out of the Italian zone instead of being painted on top of it. Coordinates come from the
  settlement articles on en.wikipedia.org (Slovenska vas 45.8416 N 15.6647 E, Nova vas pri Mokricah 45.8473 N
  15.6805 E, Jesenice na Dolenjskem 45.8590 N 15.6907 E, Čedem 45.8442 N 15.5586 E) and GeoNames feature 3194255 for
  Obrežje (45.8484 N 15.6939 E). Croatian Bregana (45.8383 N 15.6881 E) stays outside every mark. The marks cover about
  6 km² of drawn area, which is deliberately smaller than the documented 20 km² of the five cadastral areas; they are a
  teaching approximation, not a survey.
- **Occupied Poland in 1941 and 1944**: CShapes keeps the Polish state polygon in those slices, although no Polish state
  existed then. The Polish state is therefore removed from the 1941 and 1944 slices and replaced by one occupation
  overlay that simply reuses the prewar outline, labelled as a schematic footprint. The overlay is drawn in a neutral
  grey with a dashed outline so the player can tell it apart from a state border, and the dashed key in the legend names
  it a schematic area rather than a surveyed territory. No internal administrative lines are invented and no claim is
  made about the whole prewar territory; the occupation itself is documented by the U.S. Holocaust Memorial Museum
  (<https://encyclopedia.ushmm.org/content/en/article/invasion-of-poland-fall-1939>).
- **Rapallo border of 1920**: CShapes only moves Trieste to Italy, so the Julian March (Gorica, Idrija, Postojna,
  Tolmin, Kobarid, Ilirska Bistrica) is added to Italy by hand for the 1921, 1939, 1941 and 1944 slices after the
  museum teaching material *Določitev slovenske zahodne meje v 20. stoletju*
  (<https://www.muzej-nz.si/izobrazevanje/interaktivne-vsebine/ucna-gradiva/dolocitev-slovenske-zahodne-meje-v-20-stoletju/>).
  The line follows the ridge of the Julian Alps and the watershed between the Soča and the Sava; it is approximate.
- **Czechoslovakia in 1939-1944**: after 15 March 1939 the country no longer existed, so the slice splits CShapes
  Czechoslovakia into the Protectorate of Bohemia and Moravia and the Slovak Republic, and moves Carpathian Ruthenia to
  Hungary, following the key dates of the U.S. Holocaust Memorial Museum
  (<https://encyclopedia.ushmm.org/content/en/article/1939-key-dates>).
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
3. Two hand corrections are applied on top of CShapes: the Julian March is added to Italy on the 1921-1944 slices, and
   Czechoslovakia is split into the Protectorate and the Slovak Republic (with Carpathian Ruthenia going to Hungary) on
   the 1939-1944 slices.
4. CShapes keeps Austria as a separate state after the 1938 Anschluss, so Austria is also merged into Germany on the
   1939, 1941 and 1944 slices. CShapes does not represent other wartime annexations and occupations (Poland and
   Yugoslavia keep their pre-war outlines); each slice therefore carries a note in the legend.
5. The 1941 Slovene occupation zones start from the modern Slovene outline minus the pre-war Italian territory, then
   split along the approximate German-Italian demarcation line (north of Ljubljana, along the Sava) and the Mura river
   (Prekmurje). The small NDH area is drawn separately as a buffered convex hull of the five documented villages, and the
   pre-war Italian Littoral is shown as Italian state territory, not as an occupation zone.
6. On the 1941 and 1944 slices the Polish state polygon is replaced by the occupation overlay described above. The
   schematic overlay is drawn with a dashed outline (layer `history-schematic-line`, overlays without a `zone`), while
   the documented occupation zones keep a solid outline.
7. Land polygons come from Natural Earth 1:50m land, clipped to the same window and simplified (0.008°).

Feature properties: `id` (stable identifier used for highlighting after an answer), `kind` (`border`, `occupation`
or `front`), optional `zone` (`de`, `it`, `hu`, `ndh`), `label` (the Slovenian name shown on the map, era-correct: the 1914 and
1917 slices say *Nemško cesarstvo*, *Avstro-Ogrska*, *Rusko cesarstvo* and *Osmansko cesarstvo*, later slices use the
interwar and wartime names) and, for borders, `labelLng`/`labelLat` (the representative point where the name is drawn).
