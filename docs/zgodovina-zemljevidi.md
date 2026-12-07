# Zgodovina na časovno usklajenem zemljevidu

Zgodovinski kviz v načinu **Zgodovina** poveže vprašanja z datiranimi prerezi zemljevida. Vsak krog
sestavlja šest vprašanj, za vsak odgovor je mogoče dobiti največ 1.000 točk, torej največ 6.000 točk
na krog.

## Učni cilji

Cilji so povzeti po prenovljenem učnem načrtu za splošno gimnazijo in po katalogu znanja za srednje
strokovno in poklicno-tehnično izobraževanje pri predmetu zgodovina.

- Dijak **umesti dogodke v čas in prostor**: ob datumu dogodka poišče prizorišče na zemljevidu in ga
  poveže s takratnimi državami.
- Dijak **razlikuje udeležence**: prepozna države oziroma politične entitete, ki so v posamezni bitki
  ali operaciji dejansko sodelovale, in loči zaveznike od nasprotnikov.
- Dijak **sklepa iz zemljevida ali vira**: primerja dva datirana prereza, prebere premik meje ali
  fronte ter izbere najbolje utemeljeno trditev.
- Dijak **poveže slovenski prostor z evropskim dogajanjem**: soška fronta, Kobarid, rapalska meja in
  okupacijska območja leta 1941 so obravnavani v istem okviru kot Verdun, Somma, Normandija ali
  vzhodna fronta.
- Dijak **razume posledice za prebivalstvo**: ob vsakem odgovoru prebere, kaj se je zgodilo, zakaj je
  pomembno in kaj pokaže vir.

Vsak krog izžreba tri lokacijska vprašanja, dve vprašanji o udeležencih in eno interpretacijsko
vprašanje. Za vsako vojno je pripravljenih 12 vprašanj (skupaj 24), zato se ob ponovitvi krog ne
ponovi nujno v isti sestavi.

## Zemljevidi in viri

Zemljevid v načinu Zgodovina sestavljata fizična podlaga in datirani politični sloj:

| Sloj | Vir | Licenca |
| --- | --- | --- |
| Fizična podlaga (kopno) | [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/), 1:50m land | javna domena |
| Državne meje 1914, 1917, 1921, 1939, 1941, 1944 | [CShapes 2.0](https://icr.ethz.ch/data/cshapes/), ETH Zürich | brezplačno za nekomercialno rabo |
| Okupacijska območja v Sloveniji leta 1941 | [Okupacijske meje](https://okupacijskemeje.si/preface.html) in [poglavje o NDH](https://okupacijskemeje.si/exh06-ch07.html) | približni prikaz po raziskavi |
| Okupirana Poljska 1941 in 1944 (predvojni obris) | [U.S. Holocaust Memorial Museum](https://encyclopedia.ushmm.org/content/en/article/invasion-of-poland-fall-1939) | shematski prikaz |
| Potek fronte 1917, 1941, 1944 | približne črte med znanimi kraji | približni prikaz |

Legenda ob karti navaja avtorstvo in licenco, opozorilo o približnosti pa je zapisano v vsakem
prerezu. Metodologija in znane omejitve CShapes so opisane v
[metodologiji CShapes](https://beta.icr.ethz.ch/data/cshapes/CShapes-2.0_Codebook.pdf) in v
[README zbirke zemljevidov](../frontend/ui/api/history/README.md). CShapes ne vsebuje vojnih
sprememb, zato so meje na prerezih 1941 in 1944 prikazane po stanju pred vojno, okupacijska območja
in fronta pa sta dodana ločeno.

Vprašanja se opirajo na muzejske in arhivske vire, med drugim na Mémorial de Verdun, National Army
Museum, Kobariški muzej, Heeresgeschichtliches Museum, Muzej novejše zgodovine Slovenije, U.S.
Holocaust Memorial Museum, The National WWII Museum in Muzeum II Wojny Światowej. Viri so navedeni
ob vsakem odgovoru.

## Dva primera

**Kobarid (prva svetovna vojna).** Lokacijsko vprašanje odpre prerez 1914 v širokem nevtralnem pogledu na
Evropo, da karta ne izda odgovora; dijak mora Zgornje Posočje poiskati sam. Po oddaji se karta približa
Kobaridu, pokaže pravilno točko in razdaljo, razlaga pa poveže kraj s prelomom soške fronte oktobra 1917. Interpretacijsko vprašanje nato preklopi med prerezoma 1914 in
1917, kjer je črtkana črta fronte narisana od Rombona mimo Tolmina in Gorice do Tržaškega zaliva;
dijak izbere trditev, da je fronta potekala neposredno na slovenskem ozemlju.

**Okupacijske meje leta 1941 (druga svetovna vojna).** Vprašanje odpre prerez 1941 in omogoči
primerjavo s prerezom 1939. Naloga velja za tisti del slovenskega ozemlja, ki je leta 1939 spadal k
Jugoslaviji; Primorska je bila po rapalski pogodbi že pred vojno v Italiji in zato ni del primerjave. Na
severu je nemško območje (Štajerska, Gorenjska), na jugu in zahodu italijansko (Ljubljana z Notranjsko
in Dolenjsko, torej tudi Bela krajina in Kočevje), v Prekmurju pa madžarsko. Neodvisna država Hrvaška je
dobila le pet vasi južno od Brežic (približno 20 km²), zato vsaka vas dobi svoj majhen kvadrat, Čedem na
Gorjancih pa je označen ločeno; hrvaška Bregana ostane zunaj. Dijak izbere trditev o razdelitvi tega
ozemlja, po oddaji pa se območja obarvajo in se ob razlagi izpišejo posledice za prebivalstvo.

**Poljska med junijem 1939 in jesenjo 1941.** Dokaz pred oddajo ne ponavlja odgovora, ampak opisuje
vidno razliko v polnilu: na prerezu 1939 je poljsko ozemlje obarvano z barvo države, na prerezu 1941 te barve
ni več, čez isti predvojni obris pa je položen sivo obarvan sloj s črtkano obrobo. Ta sloj ima v legendi svoj
ključ (shematsko prikazano območje), meje sosednjih držav pa ostanejo izrisane enako na obeh prerezih, zato
dokaz tega ne zanika. Notranjih upravnih mej ne rišemo, ker jih vir ne dokumentira na tej ravni podrobnosti.

**Vzhodna fronta med septembrom 1941 in junijem 1944.** Dokaz ne omenja mest, ker so imena pred oddajo
skrita. Opiše, da se črta na obeh prerezih začne ob vzhodnem koncu Finskega zaliva in konča ob Črnem morju,
da je leta 1941 njen srednji del daleč vzhodno od sivega shematskega območja, leta 1944 pa poteka čez to
območje, in da je premik v sredini karte več kot 700 km, ob obeh morjih pa le okoli 100 km.
