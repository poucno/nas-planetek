import type { HistoryQuestion } from "./schema.js";
import type { HistoryMapSliceId, HistoryMapView, HistorySource } from "../history.js";

const verdun = {
  title: "Mémorial de Verdun — bitka pri Verdunu",
  url: "https://memorial-verdun.fr/en/ressources/la-bataille-de-verdun",
};
const somme = {
  title: "National Army Museum — bitka na Sommi",
  url: "https://www.nam.ac.uk/explore/battle-somme",
};
const omaha = {
  title: "U.S. Army Center of Military History — izkrcanje na plaži Omaha",
  url: "https://history.army.mil/portals/143/Images/Publications/catalog/100-14.pdf",
};
const arnhem = {
  title: "National Army Museum — operacija Market Garden",
  url: "https://www.nam.ac.uk/explore/market-garden",
};
const bastogne = {
  title: "U.S. Army Center of History & Heritage — bitka za Bastogne",
  url: "https://achh.army.mil/history/book-wwii-bulge-garandchap-files-garandchap/",
};
const kobariskiMuzej: HistorySource = {
  title: "Kobariški muzej — soška fronta",
  url: "https://kobariski-muzej.si/en/",
};
const kobarid: HistorySource = {
  title: "Občina Kobarid — Kobarid v prvi svetovni vojni",
  url: "https://www.kobarid.si/objava/59741",
};
const sarajevo: HistorySource = {
  title: "Heeresgeschichtliches Museum — atentat v Sarajevu",
  url: "https://www.hgm.at/en/visit-our-museums/museum-of-military-history/exhibitions/the-sarajevo-assassination",
};
const zahodnaMeja: HistorySource = {
  title: "Muzej novejše zgodovine Slovenije — določitev slovenske zahodne meje v 20. stoletju",
  url: "https://www.muzej-nz.si/izobrazevanje/interaktivne-vsebine/ucna-gradiva/dolocitev-slovenske-zahodne-meje-v-20-stoletju/",
};
const avstroOgrska: HistorySource = {
  title: "1914-1918-online — Avstro-Ogrska",
  url: "https://encyclopedia.1914-1918-online.net/article/austria-hungary",
};
const poljska1939: HistorySource = {
  title: "U.S. Holocaust Memorial Museum — napad na Poljsko jeseni 1939",
  url: "https://encyclopedia.ushmm.org/content/en/article/invasion-of-poland-fall-1939",
};
const westerplatte: HistorySource = {
  title: "Muzeum II Wojny Światowej — Westerplatte",
  url: "https://www.muzeum1939.pl/en",
};
const stalingrad: HistorySource = {
  title: "The National WWII Museum — pričevanja iz bitke pri Stalingradu",
  url: "https://www.nationalww2museum.org/war/articles/unsung-witnesses-battle-stalingrad",
};
const okupacijaSlovenije: HistorySource = {
  title: "Okupacijske meje — okupacija Slovenije leta 1941",
  url: "https://okupacijskemeje.si/preface.html",
};
const jugoslavija: HistorySource = {
  title: "U.S. Holocaust Memorial Museum — Jugoslavija",
  url: "https://encyclopedia.ushmm.org/content/en/article/yugoslavia",
};
const vzhodnaFronta: HistorySource = {
  title: "U.S. Holocaust Memorial Museum — Sovjetska zveza in vzhodna fronta",
  url: "https://encyclopedia.ushmm.org/content/en/article/the-soviet-union-and-the-eastern-front",
};
const barbarossa: HistorySource = {
  title: "The National WWII Museum — operacija Barbarossa",
  url: "https://www.nationalww2museum.org/war/articles/operation-barbarossa",
};

const entities = {
  britishEmpire: "Britanski imperij",
  france: "Francija",
  germanEmpire: "Nemško cesarstvo",
  austriaHungary: "Avstro-Ogrska",
  belgium: "Belgija",
  italy: "Italija",
  russianEmpire: "Rusko cesarstvo",
  ottomanEmpire: "Osmansko cesarstvo",
  usa: "Združene države Amerike",
  serbia: "Srbija",
  naziGermany: "Nacistična Nemčija",
  uk: "Združeno kraljestvo",
  canada: "Kanada",
  ussr: "Sovjetska zveza",
  japan: "Japonska",
  poland: "Poljska",
};

type EntityId = keyof typeof entities;

const participants = (
  options: EntityId[],
  correctOptionIds: EntityId[],
  map: HistoryMapView,
): HistoryQuestion["data"] => ({
  kind: "participants",
  options: options.map((id) => ({ id, label: entities[id] })),
  correctOptionIds,
  map,
});

type InterpretationOption = { id: string; label: string };

const interpretation = ({
  options,
  correctOptionId,
  map,
  evidence,
  revealSlice,
  revealHighlightIds,
}: {
  options: InterpretationOption[];
  correctOptionId: string;
  map: HistoryMapView;
  evidence: string;
  revealSlice?: HistoryMapSliceId;
  revealHighlightIds: string[];
}): HistoryQuestion["data"] => ({
  kind: "interpretation",
  options,
  correctOptionId,
  map,
  evidence,
  revealSlice,
  revealHighlightIds,
});

const degrees = (whole: number, minutes: number, seconds: number) => whole + minutes / 60 + seconds / 3600;

export const seedHistoryQuestions: HistoryQuestion[] = [
  {
    id: 1,
    era: "ww1",
    period: "Februar 1916",
    prompt: "Kje je utrdba Douaumont, ki so jo nemške enote zavzele na začetku bitke pri Verdunu?",
    hint: "Poišči območje reke Meuse na severovzhodu Francije.",
    answerLabel: "Utrdba Douaumont, severovzhodno od Verduna",
    explanation: "Douaumont je bil del obrambnega obroča okoli Verduna. Zgodnja izguba utrdbe je Nemcem dala oporišče v obrambnem pasu, Francozi pa so jo oktobra ponovno zavzeli.",
    significance:
      "Bitka pri Verdunu je pokazala, kako dolgotrajno obstreljevanje in velike izgube izčrpavajo vojski. Postala je simbol vojne izčrpavanja na zahodni fronti.",
    sources: [
      { title: "Mémorial de Verdun — utrdba Douaumont", url: "https://memorial-verdun.fr/en/memorial-et-forts/visiter-le-fort-de-douaumont" },
      { title: "UNESCO — lokacija utrdbe (ME06)", url: "https://whc.unesco.org/document/198556" },
    ],
    data: {
      kind: "location",
      coordinates: { lat: degrees(49, 13, 1), lng: degrees(5, 26, 19) },
      fullRadiusKm: 10,
      outerRadiusKm: 65,
      reference: "Točka ME06 označuje utrdbo. Notranji polmer zajame ožjo okolico Verduna, zunanji pa izloči oddaljene dele fronte.",
      map: { slice: "1917", center: { lat: 49.15, lng: 5.4 }, zoom: 4.6 },
    },
  },
  {
    id: 2,
    era: "ww1",
    period: "Julij–november 1916",
    prompt: "Kje je greben pri Thiepvalu, eno izmed prizorišč bitke na Sommi?",
    hint: "Poišči območje severno od reke Somme v severni Franciji.",
    answerLabel: "Thiepval, severno od mesta Albert",
    explanation: "Thiepval je ležal na vzpetini v nemškem obrambnem pasu. Zavzetje grebena je bilo eden izmed ciljev britanskih sil; današnji spomenik stoji ob nekdanjem bojišču.",
    significance:
      "Na Sommi je prvič v velikem obsegu sodelovalo tudi britansko prostovoljno vojsko. Prvi dan ofenzive je bilo največ izgub v enem dnevu v britanski vojaški zgodovini.",
    sources: [
      somme,
      { title: "UNESCO — lokacija spomenika pri Thiepvalu (SE03)", url: "https://whc.unesco.org/document/198547" },
    ],
    data: {
      kind: "location",
      coordinates: { lat: degrees(50, 3, 1), lng: degrees(2, 41, 8) },
      fullRadiusKm: 12,
      outerRadiusKm: 75,
      reference: "Točka SE03 je spomenik ob bojišču. Notranji polmer zajame okolico grebena, zunanji pa omeji delne točke na širšo okolico Somme.",
      map: { slice: "1917", center: { lat: 50.05, lng: 2.85 }, zoom: 4.6 },
    },
  },
  {
    id: 3,
    era: "ww1",
    period: "Julij–november 1917",
    prompt: "Označi območje mesta Ypres, okoli katerega je potekala bitka pri Passchendaelu.",
    hint: "Mesto leži v zahodnem delu Belgije blizu meje s Francijo.",
    answerLabel: "Ypres (Ieper), Zahodna Flandrija",
    explanation: "Zavezniki so hoteli zavzeti vzpetine okoli mesta, tudi greben pri Passchendaelu. Obstreljevanje in dež sta tla spremenila v blato, ki je oviralo premike in oskrbo.",
    significance:
      "Bitka pri Passchendaelu je pokazala, da tehnika in vreme odločata o uspehu ofenzive bolj kot število vojakov. Mesto Ypres je bilo med vojno skoraj v celoti porušeno.",
    sources: [
      { title: "National Army Museum — bitka pri Passchendaelu", url: "https://www.nam.ac.uk/explore/battle-passchendaele" },
      { title: "UNESCO — lokacija Meninskih vrat v mestu Ypres (1567-033)", url: "https://whc.unesco.org/document/167876" },
    ],
    data: {
      kind: "location",
      coordinates: { lat: degrees(50, 51, 7), lng: degrees(2, 53, 28) },
      fullRadiusKm: 12,
      outerRadiusKm: 60,
      reference: "Meninska vrata so mestna referenčna točka. Notranji polmer zajame tudi bližnje bojišče pri Passchendaelu, zunanji loči širšo regijo.",
      map: { slice: "1917", center: { lat: 50.85, lng: 2.9 }, zoom: 4.6 },
    },
  },
  {
    id: 4,
    era: "ww1",
    period: "Februar–december 1916",
    prompt: "Katere politične entitete so neposredno vodile napad in obrambo v bitki pri Verdunu?",
    hint: "Obramba Verduna je na zahodni fronti vezala velik del vojske ene od držav antante.",
    answerLabel: "Francija in Nemško cesarstvo",
    explanation: "Nemško cesarstvo je napadlo francoski obrambni pas pri Verdunu. Dolgotrajni boji in velike izgube na obeh straneh so iz bitke naredili primer izčrpavanja na zahodni fronti.",
    significance:
      "Verdun je pokazal, da lahko ena bitka veže večino vojske ene države za mesece. Zaradi tega so nemške enote zamujale na druga bojišča.",
    sources: [verdun],
    data: participants(["austriaHungary", "france", "germanEmpire", "britishEmpire"], ["france", "germanEmpire"], {
      slice: "1917",
      center: { lat: 49.15, lng: 5.4 },
      zoom: 4.4,
    }),
  },
  {
    id: 5,
    era: "ww1",
    period: "1. julij 1916",
    prompt: "Katere politične entitete so se spopadle v uvodnem kopenskem napadu na Sommi?",
    hint: "Ofenziva se je začela na odseku, kjer sta se stikali dve zavezniški vojski.",
    answerLabel: "Britanski imperij, Francija in Nemško cesarstvo",
    explanation: "Britanske in francoske enote so prvi dan napadle položaje Nemškega cesarstva. Usklajena ofenziva je med drugim razbremenila francoske sile pri Verdunu.",
    significance:
      "Ofenziva na Sommi je bila prva velika skupna operacija zaveznikov in je pokazala pomen usklajevanja med vojskami različnih držav.",
    sources: [somme],
    data: participants(
      ["germanEmpire", "belgium", "britishEmpire", "russianEmpire", "france", "austriaHungary"],
      ["britishEmpire", "france", "germanEmpire"],
      { slice: "1917", center: { lat: 50.0, lng: 2.9 }, zoom: 4.4 },
    ),
  },
  {
    id: 6,
    era: "ww1",
    period: "April 1915–januar 1916",
    prompt: "Katere navedene politične entitete so prispevale glavnino kopenskih sil na polotoku Galipoli?",
    hint: "Zavezniki so želeli odpreti pomorsko pot skozi Dardanele.",
    answerLabel: "Britanski imperij, Francija in Osmansko cesarstvo",
    explanation: "Z britanskimi in francoskimi silami so se borile tudi avstralske in novozelandske enote v sestavu imperijskih sil. Osmanski branilci so zadržali polotok, zavezniki pa so ga po neuspešni kampanji zapustili.",
    significance:
      "Neuspeh pri Galipoliju je pokazal, da samo pomorska premoč ne prinese zmage na kopnem. Kampanja je okrepila položaj Osmanskega cesarstva in oslabila zavezniško načrtovanje na Balkanu.",
    sources: [{ title: "National Army Museum — kampanja na Galipoliju", url: "https://www.nam.ac.uk/explore/gallipoli" }],
    data: participants(
      ["france", "italy", "ottomanEmpire", "russianEmpire", "belgium", "britishEmpire"],
      ["britishEmpire", "france", "ottomanEmpire"],
      { slice: "1917", center: { lat: 40.3, lng: 26.4 }, zoom: 4.6 },
    ),
  },
  {
    id: 7,
    era: "ww1",
    period: "Oktober 1917",
    prompt: "Kje je Kobarid, kjer je bila oktobra 1917 prebita soška fronta?",
    hint: "Poišči dolino reke Soče v Julijskih Alpah.",
    answerLabel: "Kobarid v Zgornjem Posočju",
    explanation: "Pri Kobaridu so avstro-ogrske in nemške enote po dolgotrajnih soških bitkah prebile italijansko fronto. Italijanska vojska se je umaknila vse do reke Piave.",
    significance:
      "Prelom pri Kobaridu je pokazal, da je lahko en sam prodor odločil usodo celotne fronte. Bojišče je ostalo v slovenskem spominu, ker je vojna neposredno prizadela civilno prebivalstvo v Posočju.",
    sources: [kobarid, kobariskiMuzej],
    data: {
      kind: "location",
      coordinates: { lat: 46.2469, lng: 13.5772 },
      fullRadiusKm: 12,
      outerRadiusKm: 60,
      reference: "Kobarid je na sredini Zgornjega Posočja. Notranji polmer zajame dolino Soče okoli kraja, zunanji omeji delne točke na Julijske Alpe.",
      map: { slice: "1914", center: { lat: 46.25, lng: 13.7 }, zoom: 5 },
    },
  },
  {
    id: 8,
    era: "ww1",
    period: "28. junij 1914",
    prompt: "Kje je Sarajevo, kjer je bil atentat na prestolonaslednika Franca Ferdinanda?",
    hint: "Mesto leži na Balkanu, v pokrajini, ki jo je Avstro-Ogrska priključila leta 1908.",
    answerLabel: "Sarajevo v Bosni",
    explanation: "Gavrilo Princip je 28. junija 1914 v Sarajevu ustrelil Franca Ferdinanda in njegovo ženo Sofijo. Avstro-Ogrska je Srbiji postavila ultimat, ki ga ta ni mogla v celoti sprejeti.",
    significance:
      "Atentat je sprožil julijsko krizo in v nekaj tednih vojno med velikimi silami. Pokazal je, kako lahko lokalni dogodek zaradi zavezništev preraste v svetovno vojno.",
    sources: [sarajevo],
    data: {
      kind: "location",
      coordinates: { lat: 43.8563, lng: 18.4131 },
      fullRadiusKm: 15,
      outerRadiusKm: 80,
      reference: "Sarajevo je v središču Bosne. Notranji polmer zajame mesto, zunanji pa dopušča delne točke na Balkanu.",
      map: { slice: "1914", center: { lat: 44.1, lng: 17.6 }, zoom: 4.6 },
    },
  },
  {
    id: 9,
    era: "ww1",
    period: "1915–1917",
    prompt: "Katere navedene države so imele svoje enote v bojih na soški fronti?",
    hint: "Fronta je potekala ob Soči med Italijo in Avstro-Ogrsko, leta 1917 so se branilcem pridružile še enote ene od velikih sil.",
    answerLabel: "Italija, Avstro-Ogrska in Nemško cesarstvo",
    explanation: "Italijanske enote so napadale avstro-ogrske položaje ob Soči. Pred prelomom leta 1917 so na strani branilcev sodelovale tudi nemške enote, ki so izvedle prodor pri Kobaridu.",
    significance:
      "Dvanajst soških bitk je za več kot dve leti ustavilo vojskovanje na ozkem gorskem pasu. Za prebivalce Posočja in Goriške je fronta pomenila izselitev in uničenje domov.",
    sources: [kobariskiMuzej, kobarid],
    data: participants(
      ["italy", "austriaHungary", "germanEmpire", "serbia", "ottomanEmpire", "france"],
      ["italy", "austriaHungary", "germanEmpire"],
      { slice: "1917", center: { lat: 46.15, lng: 13.65 }, zoom: 5 },
    ),
  },
  {
    id: 10,
    era: "ww1",
    period: "Primerjava 1914 in 1921",
    prompt: "Kaj pokaže primerjava meje med letoma 1914 in 1921 na območju med Alpami in Jadranom?",
    hint: "Poišči rapalsko pogodbo iz leta 1920 in preveri, kdo je dobil Primorsko.",
    answerLabel: "Italija je dobila Trst, Gorico, Idrijo in del Posočja, zato je meja potekala vzhodneje kot leta 1914.",
    explanation: "Po rapalski pogodbi leta 1920 je Italija dobila Trst, Gorico, Idrijo, Postojno in večji del Posočja. Kraljevina Srbov, Hrvatov in Slovencev je izgubila približno 700.000 prebivalcev na zahodu.",
    significance:
      "Nova meja je ločila slovensko prebivalstvo od matične države. Sprememba je vplivala na šolstvo, kulturo in gospodarstvo Primorske vse do leta 1947.",
    sources: [zahodnaMeja],
    data: interpretation({
      map: { slice: "1914", compareSlice: "1921", center: { lat: 46.15, lng: 13.85 }, zoom: 6.4 },
      evidence:
        "Primerjaj potek državne meje med Alpami in Jadranom na obeh prerezih. Leta 1914 sega Avstro-Ogrska do morja, leta 1921 pa si isto območje delita Italija in Kraljevina Srbov, Hrvatov in Slovencev. Na vsakem prerezu poglej, kako daleč proti vzhodu sega zahodna država in kje seka reko, ki teče proti morju. Tudi brez karte: zahodna država se je po letu 1920 razširila proti vzhodu, saj je segala dlje od morja v notranjost.",
      revealSlice: "1921",
      revealHighlightIds: ["italy-sardinia", "yugoslavia"],
      options: [
        {
          id: "vzhodneje",
          label: "Italija je dobila Trst, Gorico, Idrijo in del Posočja, zato je meja potekala vzhodneje kot leta 1914.",
        },
        { id: "nespremenjena", label: "Meja se ni spremenila, ker so mirovne pogodbe urejale le meje vzhodne Evrope." },
        { id: "slovenija-dobila", label: "Slovenija je dobila ozemlje zahodno od Soče, ker je Italija izgubila vojno." },
        { id: "zahodneje", label: "Meja se je premaknila proti zahodu, ker je Avstro-Ogrska po vojni obdržala Primorsko." },
      ],
      correctOptionId: "vzhodneje",
    }),
  },
  {
    id: 11,
    era: "ww1",
    period: "Primerjava 1914 in 1917",
    prompt: "Kaj pokaže približen potek fronte leta 1917 ob Soči?",
    hint: "Oglej si črtkano črto na prerezu 1917 in jo primerjaj s prerezom 1914.",
    answerLabel: "Fronta je potekala po dolini Soče in po Krasu do morja, torej neposredno na slovenskem ozemlju.",
    explanation: "Soška fronta se je začela v Julijskih Alpah pod Rombonom in potekala ob Soči mimo Tolmina, Gorice in po Krasu do Tržaškega zaliva. Vojna je zato neposredno prizadela slovensko ozemlje.",
    significance:
      "Zaradi fronte so oblasti izselile več deset tisoč civilistov iz Posočja in Goriške. Bojišče je ostalo v pokrajini zaznamovano z ostanki rovov in vojaških poti.",
    sources: [kobariskiMuzej, kobarid],
    data: interpretation({
      map: { slice: "1917", compareSlice: "1914", center: { lat: 46.15, lng: 13.75 }, zoom: 6.6 },
      evidence:
        "Na prerezu 1917 poišči črtkano črto fronte in jo primerjaj s prerezom 1914, kjer je na tem območju ni. Leta 1917 se črta vije po dolini reke, ki teče od visokih gora na severu proti morju na jugozahodu, in se konča ob morju. Tudi brez karte: črta se začne v visokih gorah in se konča ob morju.",
      revealHighlightIds: ["front-isonzo-1917"],
      options: [
        {
          id: "na-slovenskem",
          label: "Fronta je potekala po dolini Soče in po Krasu do morja, torej neposredno na slovenskem ozemlju.",
        },
        { id: "vzhodno", label: "Fronta je potekala daleč vzhodno od slovenskega ozemlja, zato civilno prebivalstvo ni bilo prizadeto." },
        { id: "donava", label: "Fronta je potekala po Donavi in je zajela le madžarsko nižino." },
        { id: "brez-fronte", label: "Na tem območju fronte ni bilo, boji so potekali le na zahodni fronti." },
      ],
      correctOptionId: "na-slovenskem",
    }),
  },
  {
    id: 12,
    era: "ww1",
    period: "Primerjava 1914 in 1921",
    prompt: "Kaj se je po karti zgodilo z Avstro-Ogrsko med letoma 1914 in 1921?",
    hint: "Primerjaj obseg države v srednji Evropi na obeh prerezih.",
    answerLabel: "Razpadla je na več držav, med njimi Avstrijo, Madžarsko, Češkoslovaško in Kraljevino Srbov, Hrvatov in Slovencev.",
    explanation: "Po razpadu Avstro-Ogrske leta 1918 so na njenem ozemlju nastale nove države. Mirovne pogodbe v Saint-Germainu in Trianonu so določile meje Avstrije in Madžarske.",
    significance:
      "Razpad cesarstva je spremenil politično karto srednje Evrope in omogočil nastanek jugoslovanske države. Nove meje so pogosto ločevale prebivalstvo, ki je živelo v istem gospodarskem prostoru.",
    sources: [avstroOgrska, zahodnaMeja],
    data: interpretation({
      map: { slice: "1921", compareSlice: "1914", center: { lat: 47.6, lng: 17.5 }, zoom: 4.4 },
      evidence:
        "Na prerezu 1914 je v srednji Evropi ena velika država z enotnim ozemljem. Na prerezu 1921 primerjaj isti prostor: meje so drugačne, na ozemlju je več samostojnih območij z različnimi barvami. Tudi brez karte: leta 1914 je bilo v srednji Evropi eno samo veliko cesarstvo, leta 1921 pa je na istem prostoru več manjših držav.",
      revealHighlightIds: ["austria", "hungary", "czechoslovakia", "yugoslavia"],
      options: [
        {
          id: "razpadla",
          label: "Razpadla je na več držav, med njimi Avstrijo, Madžarsko, Češkoslovaško in Kraljevino Srbov, Hrvatov in Slovencev.",
        },
        { id: "razsirila", label: "Po vojni se je razširila na jug in zajela tudi Srbijo." },
        { id: "nespremenjena", label: "Ostala je nespremenjena, spremenile so se le meje v Afriki." },
        { id: "dve-drzavi", label: "Razdelila se je le na Avstrijo in Madžarsko, južnoslovanske države pa so nastale šele leta 1945." },
      ],
      correctOptionId: "razpadla",
    }),
  },
  {
    id: 13,
    era: "ww2",
    period: "6. junij 1944",
    prompt: "Kje je bila plaža Omaha, eden od sektorjev zavezniškega izkrcanja v Normandiji?",
    hint: "Poišči obalo severozahodne Francije ob Rokavskem prelivu.",
    answerLabel: "Plaža Omaha med krajema Vierville-sur-Mer in Colleville-sur-Mer",
    explanation: "Ameriške enote so se izkrcale pod nemškim ognjem. Strmi obalni bregovi in malo prehodov v notranjost so otežili širitev mostišča.",
    significance:
      "Izkrcanje v Normandiji je odprlo zahodno fronto v Franciji in prisililo nemške enote v boj na dveh straneh. Omaha je zaradi velikih izgub postala simbol težavnosti amfibijskega napada.",
    sources: [omaha, { title: "UNESCO — lokacija plaže Omaha (1581-003)", url: "https://whc.unesco.org/fr/list/1581/cartes" }],
    data: {
      kind: "location",
      coordinates: { lat: degrees(49, 22, 10), lng: -degrees(0, 52, 17) },
      fullRadiusKm: 8,
      outerRadiusKm: 70,
      reference: "Točka 1581-003 označuje sektor Omaha. Notranji polmer pokrije dolg odsek plaže, zunanji omogoča delne točke na širši normandijski obali.",
      map: { slice: "1944", center: { lat: 49.3, lng: -0.7 }, zoom: 5 },
    },
  },
  {
    id: 14,
    era: "ww2",
    period: "September 1944",
    prompt: "Kje je stal cestni most pri Arnhemu, ki so ga britanski padalci skušali obdržati med operacijo Market Garden?",
    hint: "Poišči prehod čez spodnji Ren v vzhodnem delu Nizozemske.",
    answerLabel: "Cestni most čez spodnji Ren v Arnhemu",
    explanation: "Most je bil najoddaljenejši pomembni prehod na poti kopenskih okrepitev. Te niso pravočasno dosegle branilcev, zato zavezniki niso zadržali prehoda čez Ren.",
    significance:
      "Operacija Market Garden je pokazala, da zračnodesantne enote brez hitre kopenske podpore ne morejo obdržati ključnih prehodov. Po njej so zavezniki spremenili načrtovanje napredovanja proti Nemčiji.",
    sources: [
      arnhem,
      { title: "Nizozemski register dediščine — John Frostbrug", url: "https://monumentenregister.cultureelerfgoed.nl/monumenten/529907" },
      { title: "OpenStreetMap — lokacija današnjega mostu", url: "https://www.openstreetmap.org/way/595322843" },
    ],
    data: {
      kind: "location",
      coordinates: { lat: 51.9743, lng: 5.9111 },
      fullRadiusKm: 8,
      outerRadiusKm: 55,
      reference: "Današnji most označuje lokacijo nekdanjega prehoda. Notranji polmer zajame Arnhem, zunanji razlikuje ta prehod od drugih oddaljenih ciljev operacije.",
      map: { slice: "1944", center: { lat: 51.95, lng: 5.9 }, zoom: 5 },
    },
  },
  {
    id: 15,
    era: "ww2",
    period: "December 1944",
    prompt: "Kje je Bastogne, oblegano cestno vozlišče med nemško ofenzivo v Ardenih?",
    hint: "Poišči območje jugovzhodne Belgije blizu meje z Luksemburgom.",
    answerLabel: "Bastogne v belgijskih Ardenih",
    explanation: "Ceste, ki so se stekale v mestu, so bile pomembne za premik in oskrbo nemških sil. Ameriška obramba je Nemcem otežila uporabo te prometne povezave.",
    significance:
      "Obramba Bastogna je zadržala nemško ofenzivo dovolj dolgo, da so zavezniki okrepili svoje enote. Bitka v Ardenih je bila zadnja velika nemška ofenziva na zahodni fronti.",
    sources: [
      bastogne,
      { title: "Accueil Champêtre en Wallonie — lokacija Mardassona pri Bastognu", url: "https://www.cirkwi.com/en/point-interet/198391-mardasson-and-bastogne-war-museum" },
    ],
    data: {
      kind: "location",
      coordinates: { lat: 50.0101, lng: 5.7384 },
      fullRadiusKm: 10,
      outerRadiusKm: 65,
      reference: "Objavljena točka Mardasson označuje bližnjo okolico Bastogna. Notranji polmer zajame mesto in cestne dostope, zunanji omeji delne točke na širše Ardene.",
      map: { slice: "1944", center: { lat: 50.05, lng: 5.7 }, zoom: 5 },
    },
  },
  {
    id: 16,
    era: "ww2",
    period: "1. september 1939",
    prompt: "Kje je Westerplatte, kjer so se 1. septembra 1939 začeli nemški napadi na Poljsko?",
    hint: "Poišči pristaniško mesto ob Baltskem morju na severu Poljske.",
    answerLabel: "Westerplatte v Gdańsku (Danzig)",
    explanation: "Nemška bojna ladja Schleswig-Holstein je obstreljevala poljsko vojaško skladišče na Westerplatteju. Branilci so se upirali več dni, čeprav je bila njihova predaja le vprašanje časa.",
    significance:
      "Napad na Westerplatte je postal simbol začetka druge svetovne vojne v Evropi. Poljska je bila prva država, ki se je oboroženemu napadu uprla z lastno vojsko.",
    sources: [westerplatte, poljska1939],
    data: {
      kind: "location",
      coordinates: { lat: 54.4076, lng: 18.6717 },
      fullRadiusKm: 6,
      outerRadiusKm: 50,
      reference: "Polotok Westerplatte leži v gdańskem pristanišču. Notranji polmer zajame pristanišče, zunanji pa razlikuje mesto od drugih baltskih pristanišč.",
      map: { slice: "1939", center: { lat: 54.35, lng: 18.7 }, zoom: 5 },
    },
  },
  {
    id: 17,
    era: "ww2",
    period: "1942–1943",
    prompt: "Kje je Stalingrad (današnji Volgograd), kjer je potekala največja bitka na vzhodni fronti?",
    hint: "Mesto leži na zahodnem bregu reke Volge, kjer se reka približa Donu.",
    answerLabel: "Stalingrad (Volgograd) ob Volgi",
    explanation: "Nemške enote so mesto zavzele le delno, sovjetske sile pa so novembra 1942 obkolile napadalce. Po kapitulaciji nemške 6. armade leta 1943 se je pobuda na vzhodni fronti prevesila na sovjetsko stran.",
    significance:
      "Bitka je pokazala, da lahko obkolitev uniči tudi močno vojsko. Po Stalingradu so nemške sile na vzhodu prešle v umikanje.",
    sources: [stalingrad],
    data: {
      kind: "location",
      coordinates: { lat: 48.708, lng: 44.5133 },
      fullRadiusKm: 15,
      outerRadiusKm: 90,
      reference: "Mesto leži ob Volgi. Notranji polmer zajame mesto, zunanji pa omogoča delne točke ob spodnji Volgi.",
      map: { slice: "1941", center: { lat: 48.9, lng: 44.5 }, zoom: 4.6 },
    },
  },
  {
    id: 18,
    era: "ww2",
    period: "6. junij 1944",
    prompt: "Katere navedene države so imele kopenske enote, ki so neposredno napadale oziroma branile sektor Omaha?",
    hint: "Osredotoči se na ta sektor, enega od petih odsekov izkrcanja.",
    answerLabel: "Združene države Amerike in nacistična Nemčija",
    explanation: "Na plaži Omaha so ameriške pehotne enote napadle nemške obalne položaje. Kopenske enote Združenega kraljestva in Kanade so se izkrcavale v drugih sektorjih.",
    significance:
      "Izkrcanje je pokazalo, kako pomembna je koordinacija med mornarico, letalstvom in pehoto. Uspeh na obali je omogočil nadaljnje napredovanje proti notranjosti Francije.",
    sources: [omaha],
    data: participants(["uk", "naziGermany", "canada", "usa"], ["usa", "naziGermany"], {
      slice: "1944",
      center: { lat: 49.35, lng: -0.6 },
      zoom: 4.8,
    }),
  },
  {
    id: 19,
    era: "ww2",
    period: "17.–21. september 1944",
    prompt: "Katere navedene države so imele kopenske enote v neposrednem boju za cestni most v Arnhemu?",
    hint: "Ameriški padalci so v isti operaciji dobili druge cilje, med njimi prehode pri Nijmegnu.",
    answerLabel: "Združeno kraljestvo in nacistična Nemčija",
    explanation: "Britanski padalci so dosegli severni konec mostu. Nemške enote so jih izolirale in premagale, preden so branilce dosegle kopenske okrepitve.",
    significance:
      "Boj je pokazal pomen bližine lastnih kopenskih enot pri zračnodesantnih operacijah. Neuspeh je zaveznike prisilil v počasnejše napredovanje proti Renu.",
    sources: [arnhem],
    data: participants(["usa", "uk", "naziGermany", "japan"], ["uk", "naziGermany"], {
      slice: "1944",
      center: { lat: 51.95, lng: 5.9 },
      zoom: 4.8,
    }),
  },
  {
    id: 20,
    era: "ww2",
    period: "December 1944",
    prompt: "Katere navedene države so poveljevale glavnim enotam, ki so oblegale oziroma branile Bastogne?",
    hint: "Med branilci je bila 101. zračnodesantna divizija.",
    answerLabel: "Nacistična Nemčija in Združene države Amerike",
    explanation: "Nemške divizije so obkolile mesto. Ameriško obrambo so sestavljale padalske, oklepne in druge enote. Ameriške sile so konec decembra prebile obroč obleganja.",
    significance:
      "Obkoljeno mesto je pokazalo, kako pomembna je oskrba po zraku. Odločnost branilcev je Nemcem preprečila, da bi dosegli cilje ofenzive v Ardenih.",
    sources: [bastogne],
    data: participants(["ussr", "usa", "uk", "naziGermany"], ["naziGermany", "usa"], {
      slice: "1944",
      center: { lat: 50.05, lng: 5.7 },
      zoom: 4.8,
    }),
  },
  {
    id: 21,
    era: "ww2",
    period: "September 1939",
    prompt: "Katere navedene države so septembra 1939 z lastnimi enotami vstopile na poljsko ozemlje?",
    hint: "Napad ni prišel le z zahoda; 17. septembra je Poljsko napadla še ena velika sila.",
    answerLabel: "Nacistična Nemčija in Sovjetska zveza",
    explanation: "Nemčija je Poljsko napadla 1. septembra z zahoda in severa, Sovjetska zveza pa je 17. septembra vstopila z vzhoda. Združeno kraljestvo in Francija sta napovedali vojno, a kopenskih enot na Poljsko nista poslali.",
    significance:
      "Država je bila razdeljena med dva okupatorja, vojna pa se je razširila po Evropi. Poljski civilisti so bili izpostavljeni okupacijski politiki obeh sil.",
    sources: [poljska1939, westerplatte],
    data: participants(["naziGermany", "ussr", "uk", "france", "italy", "poland"], ["naziGermany", "ussr"], {
      slice: "1939",
      center: { lat: 52.2, lng: 19.5 },
      zoom: 4.4,
    }),
  },
  {
    id: 22,
    era: "ww2",
    period: "Primerjava 1939 in 1941",
    prompt:
      "Kaj pokaže primerjava tistega dela slovenskega ozemlja, ki je leta 1939 spadal k Jugoslaviji?",
    hint: "Na prerezu 1941 poišči barvna območja in jih primerjaj z ozemljem, ki je bilo leta 1939 jugoslovansko.",
    answerLabel:
      "To ozemlje je bilo razdeljeno na nemško, italijansko in madžarsko okupacijsko območje, ob Savi južno od Brežic pa je bilo majhno območje NDH.",
    explanation: "Po napadu na Jugoslavijo aprila 1941 so si okupatorji razdelili slovensko pokrajino. Nemčija je zasedla Štajersko in Gorenjsko, Italija pa je izza rapalske meje pridobila Ljubljano z Notranjsko in Dolenjsko ter ustanovila Ljubljansko pokrajino, v kateri je bila tudi Bela krajina. Madžarska je dobila Prekmurje. Neodvisna država Hrvaška je dobila pet vasi na desnem bregu Save južno od Brežic, skupaj približno 20 km².",
    significance:
      "Okupacijske meje so ločile slovenske pokrajine in prekinile vsakdanje povezave. Na okupiranih območjih so potekali izgoni, nasilje in upor, ki je prerasel v narodnoosvobodilni boj.",
    sources: [okupacijaSlovenije, jugoslavija],
    data: interpretation({
      map: { slice: "1941", compareSlice: "1939", center: { lat: 46.1, lng: 14.8 }, zoom: 7 },
      evidence:
        "Na prerezu 1939 je tisto slovensko ozemlje, ki je takrat spadalo k Jugoslaviji, del ene države brez notranjih mej. Na prerezu 1941 je isto ozemlje razdeljeno na več barvnih območij. Eno od njih je majhno in leži ob Savi južno od Brežic. Tudi brez karte: isto ozemlje je leta 1941 prekrilo več barvnih območij, eno od njih je majhno in ločeno od drugih.",
      revealHighlightIds: ["zone-si-de", "zone-si-it", "zone-si-hu", "zone-si-ndh", "zone-si-ndh-cedem"],
      options: [
        {
          id: "razdeljena",
          label:
            "Ozemlje je bilo razdeljeno na nemško, italijansko in madžarsko okupacijsko območje, ob Savi južno od Brežic pa je bilo majhno območje NDH.",
        },
        { id: "enotna", label: "Ozemlje je po okupaciji ostalo enotna pokrajina pod italijansko upravo." },
        { id: "samo-nemcija", label: "Vse to ozemlje je pripadlo Nemčiji, Italija pa je dobila le Trst." },
        { id: "brez-italije", label: "Ozemlje sta si razdelili Avstrija in Madžarska, Italija pri okupaciji ni sodelovala." },
      ],
      correctOptionId: "razdeljena",
    }),
  },
  {
    id: 23,
    era: "ww2",
    period: "Primerjava 1941 in 1944",
    prompt: "Kaj pokaže primerjava poteka vzhodne fronte med septembrom 1941 in junijem 1944?",
    hint: "Na obeh prerezih poglej, kje se črta začne in konča ob morju ter kje v sredini poteka glede na sivo shematsko območje na zahodu.",
    answerLabel: "Fronta se je premaknila proti zahodu; junija 1944 je potekala že po vzhodni Poljski in ob Karpatih.",
    explanation: "Leta 1941 je fronta segala do Leningrada, Smolenska in Dnjepra. Do junija 1944 so sovjetske enote potisnile nemške sile nazaj proti Visli in Karpatom, a Wehrmacht je še vedno držal velik del Poljske in Baltskega prostora.",
    significance:
      "Premik fronte je pokazal, da so sovjetske sile prevzele pobudo na vzhodu. Vojna se je približala srednji Evropi, kar je vplivalo tudi na dogajanje na Balkanu.",
    sources: [vzhodnaFronta, barbarossa],
    data: interpretation({
      map: { slice: "1941", compareSlice: "1944", center: { lat: 52, lng: 27.5 }, zoom: 4 },
      revealSlice: "1944",
      evidence:
        "Na obeh prerezih se črtkana črta začne ob vzhodnem koncu Finskega zaliva in konča ob Črnem morju, zato jo najdeš brez imen krajev. Leta 1941 je njen srednji del daleč vzhodno od sivega shematskega območja na zahodu; junija 1944 črta v sredini poteka čez to sivo območje, ob obeh morjih pa se premakne le za okoli sto kilometrov. Tudi brez karte: v sredini karte je ista črta leta 1944 več kot 700 kilometrov zahodneje kot leta 1941.",
      revealHighlightIds: ["front-east-1944"],
      options: [
        {
          id: "zahod",
          label: "Fronta se je premaknila proti zahodu; junija 1944 je potekala že po vzhodni Poljski in ob Karpatih.",
        },
        { id: "vzhod", label: "Fronta se je premaknila proti vzhodu, saj je Nemčija leta 1944 zasedla Moskvo." },
        { id: "ni-fronte", label: "Fronte med letoma 1941 in 1944 ni bilo več, ker sta se strani dogovorili za premirje." },
        { id: "nespremenjena", label: "Fronta je ostala na isti črti kot leta 1941, premiki so bili le na Balkanu." },
      ],
      correctOptionId: "zahod",
    }),
  },
  {
    id: 24,
    era: "ww2",
    period: "Primerjava junij 1939 in jesen 1941",
    prompt:
      "Septembra 1939 sta Poljsko napadli Nemčija in Sovjetska zveza. Kaj pokaže primerjava prereza junija 1939 in prereza jeseni 1941?",
    hint: "Primerjaj, kako je isto območje prikazano na obeh prerezih.",
    answerLabel:
      "Jeseni 1941 poljske države na karti ni več: na njenem predvojnem obrisu je shematsko prikazano okupirano ozemlje.",
    explanation:
      "Nemčija je Poljsko napadla 1. septembra 1939 z zahoda in severa, Sovjetska zveza pa 17. septembra z vzhoda. Država je bila razdeljena med dva okupatorja, po napadu na Sovjetsko zvezo junija 1941 pa je celotno predvojno poljsko ozemlje prišlo pod nemško upravo. Karta tega ne riše podrobno: na prerezu 1941 poljske državne meje ni več, predvojni obris pa je prikazan shematsko kot okupirano območje, brez notranjih upravnih mej.",
    significance:
      "Zemljepisni položaj je odločilno vplival na potek vojne. Zavezniki na zahodu Poljski niso mogli pomagati po kopnem, zato je država hitro padla.",
    sources: [poljska1939],
    data: interpretation({
      map: { slice: "1939", compareSlice: "1941", center: { lat: 52.3, lng: 19.5 }, zoom: 4.2 },
      evidence:
        "Na prerezu junija 1939 je poljsko ozemlje obarvano z barvo države. Na prerezu jeseni 1941 te barve ni več; čez isti predvojni obris je položen sivo obarvan sloj s črtkano obrobo, ki ga legenda označi kot shematsko prikazano območje. Meje sosednjih držav so na obeh prerezih izrisane enako. Tudi brez karte: barva države izgine in isto območje dobi drugačen vzorec.",
      revealSlice: "1941",
      revealHighlightIds: ["poland-occupied-1941", "germany--prussia", "russia--soviet-union"],
      options: [
        {
          id: "okupirana",
          label:
            "Jeseni 1941 na tem območju ni samostojne poljske države; ozemlje je prikazano kot okupirano, predvojni obris pa le shematsko.",
        },
        { id: "razsirila", label: "Poljska je med letoma 1939 in 1941 pridobila ozemlje na vzhodu, ker je premagala Sovjetsko zvezo." },
        { id: "zaveznica", label: "Poljska je leta 1941 postala nemška zaveznica, zato je na karti še vedno prikazana kot samostojna država." },
        { id: "nespremenjena", label: "Meje Poljske med letoma 1939 in 1941 so ostale enake in država je ostala neodvisna." },
      ],
      correctOptionId: "okupirana",
    }),
  },
];
