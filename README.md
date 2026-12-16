# Public Detective: Case Files

Day 15, "Public detective", of [Advent of AI Slop](https://advent-of-slop.quesma.com).

**Play: https://luxipux.github.io/advent-of-slop-15-who-hummed/**

![A desk with three paper case files: Who Hummed?, Six Stolen Minutes and The Island That Wasn't](public/preview.png)

Three real mysteries. Each of them was cracked with data that anyone can look at, and here you get the same data.

| Case | The question | Link |
| --- | --- | --- |
| 1. Who Hummed? | In September 2023 the Earth hummed one note for nine days. Who started it, and who kept singing? | [open](https://luxipux.github.io/advent-of-slop-15-who-hummed/?case=hum) |
| 2. Six Stolen Minutes | By March 2018 oven clocks in 25 countries were almost six minutes late. Nobody had touched them. | [open](https://luxipux.github.io/advent-of-slop-15-who-hummed/?case=minutes) |
| 3. The Island That Wasn't | In 2012 a ship sailed to an island from the maps and found deep water. Who put it there? | [open](https://luxipux.github.io/advent-of-slop-15-who-hummed/?case=island) |

## How to play

Pick a folder. About five minutes for each case, sound on, mouse or touch. Look at the evidence, stamp the alibis of five
or six suspects, then accuse. 80 of the 100 points are for detective work and 20 for the accusation, so a lucky guess does
not get you far. Solve all three for a detective rank out of 300. Results are kept only in your browser.

Every source is in the **Evidence file** on the page.

## Sources

Everything was downloaded once and processed in [`data-prep/`](data-prep). The page calls no outside service and ships
about 0.6 MB of data and pictures.

### Case 1, Who Hummed?

| Evidence | Source | Licence | What was done to it |
| --- | --- | --- | --- |
| Ground motion at ALE, KBS, KONO, ESK, BFO and SUR, 13 to 26 September 2023, channel LHZ | [EarthScope data service](https://service.earthscope.org/fdsnws/dataselect/1/), networks [II](https://doi.org/10.7914/SN/II) and [IU](https://doi.org/10.7914/SN/IU) (Global Seismographic Network) | [CC BY 4.0](https://docs.earthscope.org/sponsored-open-data), [how to cite](https://www.earthscope.org/how-to-cite/) | Instrument response removed. Sound: ALE, 5 to 20 mHz, one value per 10 s, loudest 0.5% clipped. Arrivals: top of the 20 to 40 mHz envelope |
| Events of 16 September 2023 | [USGS event catalogue](https://earthquake.usgs.gov/fdsnws/event/1/), key entry [us7000kx2u](https://earthquake.usgs.gov/earthquakes/eventpage/us7000kx2u) | Public domain, credit: U.S. Geological Survey | Counted, then only quakes from M4.5, the closest quake and all other event types kept |
| Dickson Fjord, 14 and 17 September 2023 | Sentinel-2 through [Earth Search](https://earth-search.aws.element84.com/v1) | Free and open. Contains modified Copernicus Sentinel data 2023 | Cropped to 9 by 6 km, the same brightening curve on both, enlarged 1.5 times. Nothing painted or moved |
| Numbers for the suspects and the finale | Svennevig et al., "A rockslide-generated tsunami in a Greenland fjord rang Earth for 9 days", *Science* 385, 2024: [article](https://doi.org/10.1126/science.adm9247), [PubMed](https://pubmed.ncbi.nlm.nih.gov/39264997/) | Cited only, no figures used | None |

Seismic data were obtained from the NSF National Geophysical Facility, operated by EarthScope (NSF award 2435260).

### Case 2, Six Stolen Minutes

| Evidence | Source | Licence | What was done to it |
| --- | --- | --- | --- |
| Countries, dates, average frequencies, missing energy | ENTSO-E press releases of [6 March](https://www.entsoe.eu/news/2018/03/06/press-release-continuing-frequency-deviation-in-the-continental-european-power-system-originating-in-serbia-kosovo-political-solution-urgently-needed-in-addition-to-technical/), [8 March](https://www.entsoe.eu/news/2018/03/08/deviations-affecting-frequency-in-continental-europe-have-ceased-entso-e-working-on-step-2/) and [3 April 2018](https://www.entsoe.eu/news/2018/04/03/frequency-deviations-continental-european-tsos-have-restored-the-situation-to-normal/) | Cited only | Facts retold in our own words |
| The delay curve | Our own sum from those averages, in [`src/minutes/model.ts`](src/minutes/model.ts) | | A simple model, not a measurement |
| Second by second grid frequency | [TransnetBW data on Zenodo](https://zenodo.org/records/3744121) | Copyright stays with the owner | Linked only, not shipped |
| Which country was on which grid | [Wikipedia, "Synchronous grid of Continental Europe"](https://en.wikipedia.org/w/index.php?title=Synchronous_grid_of_Continental_Europe&action=history), as of March 2018 | CC BY-SA, facts only | Used to colour our own map |
| Countries | [Natural Earth](https://www.naturalearthdata.com/) 1:50m | Public domain | Projected, merged by grid, simplified |
| The slowing Earth | [NASA Goddard](https://eclipse.gsfc.nasa.gov/SEhelp/rotation.html) | Cited only | None |

### Case 3, The Island That Wasn't

| Evidence | Source | Licence | What was done to it |
| --- | --- | --- | --- |
| Sea depth, GEBCO_2022 | GEBCO Compilation Group, [GEBCO grids](https://www.gebco.net/data-products/gridded-bathymetry) | [Public domain](https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use), no endorsement, not for navigation | A window of 150 by 150 km, averaged to one minute of arc, with a flag for measured cells |
| Sea depth, 2008 | [GEBCO one minute grid](https://catalogue.ceda.ac.uk/uuid/e7b366a8516240b7a023edb25fdaf1bf) at CEDA | Public domain | The same window, unchanged |
| Chart of 1908 | [British Admiralty chart on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sandy_Island_on_1908_chart_-_cropped.jpg) | Public domain | Recompressed |
| The voyage, the size of the island, the chain of copies | Seton, Williams, Zahirovic and Micklethwaite, "Obituary: Sandy Island (1876–2012)", [*Eos* 94 (15), 2013](https://doi.org/10.1002/2013EO150001), [free copy](https://www.earthbyte.org/Resources/Pdf/Seton_etal_SandyIsland_EOS2013.pdf) | Cited only | None |
| The old maps and the Australian statement | [GeoGarage blog, 2012](https://blog.geogarage.com/2012/11/south-pacific-sandy-island-proven-not.html) | Cited only | The other map sheets are our own drawings |
| The French deletion and the underwater mountain | [SHOM press release, December 2012](https://web.archive.org/web/20160303230807/http://www.shom.fr/fileadmin/data-www/DMI/Communiques_de_presse/2012/COMMUNIQUE-DE-PRESSE-SANDY-ISLAND.doc) | Cited only | None |
| The report of 1876 and the directory of 1879 | [ABC News](https://www.abc.net.au/news/2012-12-03/an-mystery-sable-island-was-a-whaling-ship/4403904), [The Guardian](https://www.theguardian.com/world/2012/nov/29/sandy-island-whaling-ship-origin), [Wikipedia](https://en.wikipedia.org/wiki/Sandy_Island,_New_Caledonia) | Cited only | None |
| Coast and reefs, and the island itself | [Natural Earth](https://www.naturalearthdata.com/) 1:10m and 1:50m | Public domain | Projected, simplified |

### All cases

| Evidence | Source | Licence | What was done to it |
| --- | --- | --- | --- |
| Map outlines | [Natural Earth](https://www.naturalearthdata.com/) | Public domain | Projected and simplified |
| Fonts | [Zilla Slab](https://fontsource.org/fonts/zilla-slab), [Courier Prime](https://fontsource.org/fonts/courier-prime) | SIL Open Font License | None |

Drawings, stamps and sound effects are made in code.

## What the data say

**Case 1**

- The note is 10.87 mHz, one beat every 92.0 s, at all six stations. Played 40,000 times faster it is 435 Hz, close to
  concert A (440 Hz).
- The first waves peak this many seconds after 12:35:00 UTC: KBS 356, ALE 417, KONO 586, ESK 616, BFO 909. They were
  picked by a script and are good to some tens of seconds.
- At a constant 3.5 km/s the circles fit best about 135 km from the real fjord, so the game accepts a region, not a point.

**Case 2**

- The average was 49.996 Hz and not 50. One beat is lost every 250 seconds, 6.9 seconds a day.
- In the 50 days from 15 January to 6 March that makes 5 min 46 s. ENTSO-E reported "close to six minutes".
- Where the missing 113 GWh went is a matter for the reports. The culprit in the game is the physics: less energy in, a
  slower beat, and clocks that count beats.

**Case 3**

- Inside the outline of the island the sea is 1,488 to 2,474 m deep in GEBCO_2022, and 79% of that area was measured.
- The grid of 2008 still had 13 points of land there, all exactly 1 m high.
- A surprise: the Natural Earth file [`ne_50m_admin_0_countries`](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson)
  still contains the island. We saw it in version 5.1.2 and in the main branch in December 2026.
- Open: what the crew of the Velocity saw in 1876, and which paper chart was the first to be digitised.

## How it was made

- **Model:** Claude Opus 5.5
- **Agent:** Claude Code, running in OpenBot
- **Tokens:** about 0.37 million written and 1.4 million read for the first time, plus about 15 million re-read from cache, for all three cases

## Development

```sh
pnpm install
pnpm dev
pnpm build
pnpm test
```

To rebuild the data, use Python with `obspy`, `scipy`, `rasterio`, `shapely`, `numpy` and `Pillow`. `fetch.py`, `process.py`
and `images.py` in `data-prep/` make case 1, `minutes.py` case 2 and `island.py` case 3. `?preview=1` shows the 1200 by 630
share picture.
