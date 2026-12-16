// The last screen of case 3: a death certificate to share.
import { clock } from '../score';
import type { Report } from '../story';
import { h } from '../ui';
import { nameOf } from './accuse';
import type { Case } from './case';
import { ANSWER, score } from './score';

const low = (text: string): string => text.replace(/^The/, 'the');

export const report = ({ findings }: Case): Report => {
  const done = score(findings);
  const said = findings.accusation;
  const line = (term: string, text: string): HTMLElement[] => [h('dt', {}, term), h('dd', {}, text)];
  return {
    score: done,
    headline: done.solved
      ? `I signed the death certificate of an island. It took me ${clock(findings.seconds)}.`
      : `I looked for an island for ${clock(findings.seconds)} and ran aground.`,
    art: [
      h(
        'section',
        { class: 'certificate' },
        h('h3', {}, 'Death certificate'),
        h(
          'dl',
          {},
          ...line('Name', 'Sandy Island'),
          ...line('Address', '19°13′ S, 159°56′ E, Coral Sea'),
          ...line('First reported', '1876, by one ship, never confirmed'),
          ...line('Last seen', 'December 2026, in a free map file'),
          ...line('Cause of death', 'An echo sounder'),
          ...line('Remarks', 'Was never born. Lived on copies.'),
        ),
      ),
    ],
    corrections: (
      [
        ['culprit', 'The culprit'],
        ['first', 'The first entry'],
        ['proof', 'The proof'],
      ] as const
    )
      .filter(([key]) => said[key] !== ANSWER[key])
      .map(([key, text]) => `${text}: ${low(nameOf(ANSWER[key]))}. You said: ${low(nameOf(said[key]))}.`),
  };
};
