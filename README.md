# Who Hummed?

Day 15, "Public detective", of [Advent of AI Slop](https://advent-of-slop.quesma.com).

**Play: https://luxipux.github.io/advent-of-slop-15-who-hummed/**

![Who Hummed? A map with circles around seismic stations and a stamped suspect](public/preview.png)

On 16 September 2023, the Earth began to hum. One note, one beat every 92 seconds, for nine days. Instruments from the
Arctic to South Africa heard it. Nobody knew what it was. You have the same evidence the scientists had: real
seismograms, a real earthquake catalogue and real satellite images, all public, all free. Listen to the planet. Find
the place. Question the suspects. But be careful: the one who started it is not the one who kept singing.

## How to play

Three to six minutes, sound on, mouse or touch.

1. **Listen** to the ground in Arctic Canada, 40,000 times too fast, and mark the moment the note begins.
2. **Locate** it: pick stations, move the clock until their circles meet, drop a pin.
3. **Suspects**: check six stories against the evidence and stamp each alibi.
4. **Photos**: compare two satellite pictures and tap what changed.
5. **Accuse**: name the place, the one who started it and the one who kept humming, then watch the reconstruction.

80 of the 100 points are for detective work, 20 for the accusation. Every source is in the **Evidence file** on the page.

## Sources

Everything was downloaded once and processed in [`data-prep/`](data-prep). The page calls no outside service.

| Evidence | Source | Licence | What was done to it |
| --- | --- | --- | --- |
| Ground motion at ALE, KBS, KONO, ESK, BFO and SUR, 13 to 26 September 2023, channel LHZ | [EarthScope data service](https://service.earthscope.org/fdsnws/dataselect/1/), networks [II](https://doi.org/10.7914/SN/II) and [IU](https://doi.org/10.7914/SN/IU) (Global Seismographic Network) | [CC BY 4.0](https://docs.earthscope.org/sponsored-open-data), [how to cite](https://www.earthscope.org/how-to-cite/) | Instrument response removed. Sound: ALE, 5 to 20 mHz, one value per 10 s, loudest 0.5% clipped. Arrivals: top of the 20 to 40 mHz envelope |
| Events of 16 September 2023 | [USGS event catalogue](https://earthquake.usgs.gov/fdsnws/event/1/), key entry [us7000kx2u](https://earthquake.usgs.gov/earthquakes/eventpage/us7000kx2u) | Public domain, credit: U.S. Geological Survey | Counted, then only quakes from M4.5, the closest quake and all other event types kept |
| Dickson Fjord, 14 and 17 September 2023 | Sentinel-2 through [Earth Search](https://earth-search.aws.element84.com/v1) | Free and open. Contains modified Copernicus Sentinel data 2023 | Cropped to 9 by 6 km, the same brightening curve on both, enlarged 1.5 times. Nothing painted or moved |
| Map outlines | [Natural Earth](https://www.naturalearthdata.com/) 1:50m land | Public domain | Projected and simplified |
| Numbers for the suspects and the finale | Svennevig et al., "A rockslide-generated tsunami in a Greenland fjord rang Earth for 9 days", *Science* 385, 2024: [article](https://doi.org/10.1126/science.adm9247), [PubMed](https://pubmed.ncbi.nlm.nih.gov/39264997/) | Cited only, no figures used | None |
| Fonts | [Zilla Slab](https://fontsource.org/fonts/zilla-slab), [Courier Prime](https://fontsource.org/fonts/courier-prime) | SIL Open Font License | None |

Seismic data were obtained from the NSF National Geophysical Facility, operated by EarthScope (NSF award 2435260).
Drawings, stamps and small sound effects are made in code.

### What the data say

- The note is 10.87 mHz, one beat every 92.0 s, at all six stations. Played 40,000 times faster it is 435 Hz, close to
  concert A (440 Hz).
- The first waves peak this many seconds after 12:35:00 UTC: KBS 356, ALE 417, KONO 586, ESK 616, BFO 909. They were
  picked by a script and are good to some tens of seconds.
- At a constant 3.5 km/s the circles fit best about 135 km from the real fjord, so the game accepts a region, not a point.

## How it was made

- **Model:** Claude Opus 5.5
- **Agent:** Claude Code, running in OpenBot
- **Tokens:** about 0.12 million written and 0.34 million read for the first time, plus about 4 million re-read from cache

## Development

```sh
pnpm install
pnpm dev
pnpm build
pnpm test
```

To rebuild the data, use Python with `obspy`, `scipy`, `rasterio`, `shapely`, `numpy` and `Pillow`, and run `fetch.py`, `process.py` and
`images.py` in `data-prep/`. `?preview=1` shows the 1200 by 630 share picture.
