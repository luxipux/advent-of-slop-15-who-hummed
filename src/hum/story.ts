// Case 1: Who Hummed?
import type { Story } from '../story';
import { s } from '../ui';
import { accuse } from './accuse';
import { type Case, newCase } from './case';
import { type Evidence, loadEvidence } from './data';
import { evidence } from './evidence';
import { listen } from './listen';
import { locate } from './locate';
import { photos } from './photos';
import { reconstruct } from './reconstruct';
import { setRecording } from './recording';
import { report } from './report';
import { suspects } from './suspects';

/** Quiet, a sudden start, a long fade. */
const wave = (): string =>
  Array.from({ length: 116 }, (_, i) => {
    const x = 8 + i * 2;
    const loud = i < 34 ? 2 : 40 * Math.exp(-(i - 34) / 34) * (0.82 + 0.18 * Math.sin(i * 2.4)) + 1.5;
    return `M${x} ${60 - loud}V${60 + loud}`;
  }).join('');

export const hum: Story<Case, Evidence> = {
  id: 'hum',
  name: 'Who Hummed?',
  pitch: 'In September 2023 the Earth hummed one note for nine days. Somebody started it. Somebody else kept singing.',
  emblem: () =>
    s(
      'svg',
      { viewBox: '0 0 248 120', class: 'emblem hum', 'aria-hidden': 'true' },
      s('path', { d: 'M0 20H248M0 40H248M0 60H248M0 80H248M0 100H248', class: 'rule' }),
      s('path', { d: wave(), class: 'ink' }),
    ),
  tabs: ['Listen', 'Locate', 'Suspects', 'Photos', 'Accuse'],
  chapters: [listen, locate, suspects, photos, accuse, reconstruct],
  cover: {
    lead: 'On 16 September 2023, the Earth began to hum. One note, one beat every 92 seconds, for nine days. Instruments from the Arctic to South Africa heard it. Nobody knew what it was.',
    text: [
      'You have the same evidence the scientists had: real seismograms, a real earthquake catalogue and real satellite images, all public, all free.',
      'Listen to the planet. Find the place. Question the suspects. But be careful: the one who started it is not the one who kept singing.',
    ],
    button: 'Press to listen to the Earth',
    small: 'About five minutes. Best with sound, works without it. Careful work earns more than a lucky guess.',
  },
  load: async () => {
    const found = await loadEvidence();
    setRecording(found.hum);
    return found;
  },
  open: newCase,
  report,
  evidence,
};
