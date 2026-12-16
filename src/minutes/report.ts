// The last screen of case 2: the two clocks on the card to share.
import { clock } from '../score';
import type { Report } from '../story';
import { h } from '../ui';
import { nameOf } from './accuse';
import type { Case } from './case';
import { digital } from './faces';
import { ANSWER, score } from './score';

const MORNING = 7.5 * 3600;
const low = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

export const report = ({ findings }: Case): Report => {
  const done = score(findings);
  const said = findings.accusation;
  const [oven, phone] = [digital('oven'), digital('phone')];
  oven.set(MORNING - 6 * 60);
  phone.set(MORNING);
  return {
    score: done,
    headline: done.solved
      ? `My oven was a witness. I solved the case in ${clock(findings.seconds)}.`
      : `I questioned my oven for ${clock(findings.seconds)}, and the thief got away.`,
    art: [
      h(
        'div',
        { class: 'pair' },
        h('figure', {}, oven.el, h('figcaption', {}, 'The oven, March 2018')),
        h('figure', {}, phone.el, h('figcaption', {}, 'The phone, the same moment')),
      ),
    ],
    corrections: (
      [
        ['missing', 'What went missing'],
        ['effect', 'What it did to the grid'],
        ['clocks', 'Why the clocks fell behind'],
      ] as const
    )
      .filter(([key]) => said[key] !== ANSWER[key])
      .map(([key, text]) => `${text}: ${low(nameOf(ANSWER[key]))}. You said: ${low(nameOf(said[key]))}.`),
  };
};
