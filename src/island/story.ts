// Case 3: The Island That Wasn't.
import type { Story } from '../story';
import { s } from '../ui';
import { accuse } from './accuse';
import { type Case, type Evidence, loadEvidence, newCase } from './case';
import { depth } from './depth';
import { evidence } from './evidence';
import { film } from './film';
import { maps } from './maps';
import { papers } from './papers';
import { report } from './report';
import { suspects } from './suspects';

export const island: Story<Case, Evidence> = {
  id: 'island',
  name: 'The Island That Wasn’t',
  pitch: 'Sandy Island was on maps for more than a century. In 2012 a ship went there and found only deep water. Who put it there?',
  emblem: () =>
    s(
      'svg',
      { viewBox: '0 0 248 120', class: 'emblem isle', 'aria-hidden': 'true' },
      s('path', { d: 'M0 30H248M0 90H248M46 0V120M146 0V120', class: 'rule' }),
      s('circle', { cx: 96, cy: 60, r: 46, class: 'spot' }),
      s('ellipse', { cx: 96, cy: 60, rx: 9, ry: 34, class: 'island dots' }),
      s('text', { x: 156, y: 66 }, 'Sandy I.'),
      s('path', { d: 'M150 60H232', class: 'strike' }),
    ),
  tabs: ['Maps', 'Depth', 'Suspects', 'Papers', 'Accuse'],
  chapters: [maps, depth, suspects, papers, accuse, film],
  cover: {
    lead: 'Between Australia and New Caledonia lay Sandy Island, 25 kilometres long. It was on charts, in scientific data and on web maps. In 2012 a research ship went there and found only deep water.',
    text: [
      'You get seven map sheets, a ship with an echo sounder and a pile of papers that all swear the island is real.',
      'Find out whether it sank, washed away or never was there at all. Then follow the trail back to the very first entry.',
    ],
    button: 'Open the map drawer',
    small: 'About five minutes. Careful work earns more than a lucky guess.',
  },
  load: loadEvidence,
  open: newCase,
  report,
  evidence,
};
