// The evidence file: every source, what was taken from it and what was done to it.
import { EVENT, PAPER } from './suspects';
import { a, h } from './ui';

type Text = (Node | string)[];

const item = (name: string, ...facts: [string, ...Text][]): HTMLElement =>
  h(
    'section',
    { class: 'entry' },
    h('h3', {}, name),
    h('dl', {}, ...facts.flatMap(([term, ...text]) => [h('dt', {}, term), h('dd', {}, ...text)])),
  );

export const evidenceDialog = (): HTMLDialogElement => {
  const dialog = h(
    'dialog',
    { class: 'evidence', 'aria-labelledby': 'evidence-title' },
    h('form', { method: 'dialog' }, h('button', { class: 'close' }, 'Close')),
    h('h2', { id: 'evidence-title' }, 'Evidence file'),
    h(
      'p',
      {},
      h('b', {}, 'Yes, this is public. '),
      'Anyone can download the vibrations of the planet, without an account and without paying. The page itself asks none of these services for anything. It uses small copies made once, in December 2026.',
    ),
    item(
      'A. Ground motion at six stations',
      [
        'Source',
        a('https://service.earthscope.org/fdsnws/dataselect/1/', 'EarthScope data service'),
        ', networks ',
        a('https://doi.org/10.7914/SN/II', 'II'),
        ' and ',
        a('https://doi.org/10.7914/SN/IU', 'IU'),
        ' (Global Seismographic Network)',
      ],
      [
        'Taken',
        'Up and down motion, one value per second (channel LHZ), from ALE, KBS, KONO, ESK, BFO and SUR, 13 to 26 September 2023, with the description of each instrument.',
      ],
      [
        'Sound',
        'Station ALE, 14 to 25 September. Instrument effects removed, only 5 to 20 millihertz kept, thinned to one value every 10 seconds, the loudest half percent clipped. Your browser plays 4,000 of these values per second, 40,000 times too fast. A compressor lifts the quiet days a little.',
      ],
      ['Strip', 'The same data cut into overlapping pieces. Colour shows how far each pitch rises above its usual level on 14 and 15 September.'],
      [
        'Arrivals',
        'The strongest moment of the first waves between 20 and 40 millihertz, in seconds after 12:35:00 UTC: KBS 356, ALE 417, KONO 586, ESK 616, BFO 909. Read by a script, good to some tens of seconds.',
      ],
      ['Note', 'The strongest pitch from 16 to 25 September: 10.87 millihertz at all six.'],
    ),
    item(
      'B. Earthquake list',
      ['Source', a('https://earthquake.usgs.gov/fdsnws/event/1/', 'U.S. Geological Survey event catalogue')],
      ['Taken', 'All 337 entries of 16 September 2023 (UTC), and the larger quakes of 14 to 26 September to name the flashes on the strip.'],
      ['Key entry', a(EVENT, '12:35:00 UTC, M4.3, landslide, eastern Greenland')],
      ['Done to it', 'All entries counted, then only the quakes from magnitude 4.5 up, the closest quake and everything that is not a quake were kept. Coordinates rounded.'],
    ),
    item(
      'C. Satellite photographs',
      [
        'Source',
        a('https://earth-search.aws.element84.com/v1', 'Sentinel-2 through Earth Search'),
        '. Contains modified Copernicus Sentinel data 2023.',
      ],
      ['Taken', 'The red, green and blue bands of 14 and 17 September 2023, a window of 9 by 6 km (tile 26XMF).'],
      [
        'Done to it',
        'Both pictures brightened with exactly the same curve, so that dark slopes can be read, and enlarged 1.5 times. Nothing was painted, moved or removed.',
      ],
    ),
    item(
      'D. The study that solved it',
      [
        'Source',
        a(PAPER, 'Svennevig et al., “A rockslide-generated tsunami in a Greenland fjord rang Earth for 9 days”, Science 385, 2024'),
        ' (',
        a('https://pubmed.ncbi.nlm.nih.gov/39264997/', 'PubMed'),
        ')',
      ],
      ['Taken', 'Numbers for the suspects and the finale. No figures were copied. The film is our own drawing.'],
      ['Still open', 'The simulated water swings once every 87 seconds, the instruments say 92. The authors put that down to poorly known depths.'],
    ),
    item(
      'E. Map',
      ['Source', a('https://www.naturalearthdata.com/', 'Natural Earth'), ', land outlines 1:50 million, public domain'],
      ['Done to it', 'Simplified, and drawn so that distances from the middle of the map are true.'],
    ),
    h('p', {}, 'This file holds only instruments, institutions, places and a natural event. No private people.'),
    h(
      'p',
      {},
      'The raw downloads and the scripts are in ',
      a('https://github.com/luxipux/advent-of-slop-15-who-hummed/tree/main/data-prep', 'the repository'),
      '.',
    ),
  );
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  return dialog;
};
