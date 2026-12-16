// Case 2: Six Stolen Minutes.
import type { Story } from '../story';
import { accuse } from './accuse';
import { type Case, type Evidence, loadEvidence, newCase } from './case';
import { clocks } from './clocks';
import { days } from './days';
import { evidence } from './evidence';
import { digital } from './faces';
import { film } from './film';
import { map } from './map';
import { report } from './report';
import { suspects } from './suspects';

export const minutes: Story<Case, Evidence> = {
  id: 'minutes',
  name: 'Six Stolen Minutes',
  pitch: 'In early 2018, oven clocks and clock radios in 25 European countries quietly fell about six minutes behind. Who stole the time?',
  emblem: () => {
    const { el, set } = digital('oven');
    set(7.4 * 3600);
    el.classList.add('emblem');
    return el;
  },
  tabs: ['Clocks', 'Map', 'Dates', 'Suspects', 'Accuse'],
  chapters: [clocks, map, days, suspects, accuse, film],
  cover: {
    lead: 'In early 2018, oven clocks and clock radios across much of Europe quietly fell about six minutes behind. Nobody had touched them, and phones and wristwatches were fine.',
    text: [
      'You have six clocks in a kitchen, a map and one very small number published by the people who run the power lines.',
      'Find out which clocks lie, how far the trouble reaches and when it began. Then name the thief. It is not who you think, and it is not a who.',
    ],
    button: 'Look at the clocks',
    small: 'About five minutes. Careful work earns more than a lucky guess.',
  },
  load: loadEvidence,
  open: newCase,
  report,
  evidence,
};
