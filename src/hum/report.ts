// The last screen of case 1: the outline of the recording on the card to share.
import type { Report } from '../story';
import { clock } from '../score';
import { h, sharpCanvas } from '../ui';
import { nameOf } from './accuse';
import type { Case } from './case';
import { drawWave } from './charts';
import { DAYS, FIRST_DAY } from './data';
import { playHum, stopHum } from './recording';
import { ANSWER, score } from './score';

const low = (text: string): string => text.replace(/^The/, 'the');

export const report = (file: Case): Report => {
  const { findings } = file;
  const done = score(findings);
  const canvas = h('canvas', {
    class: 'wave',
    role: 'img',
    'aria-label': 'Outline of the recording: quiet, a sudden start, then nine days of fading',
  });
  const wave = sharpCanvas(canvas, (c, w, hh) => drawWave(c, w, hh, file.evidence.hum, '#23408e'));
  const said = findings.accusation;
  return {
    score: done,
    headline: done.solved
      ? `I solved the case in ${clock(findings.seconds)}. The Earth hummed A.`
      : `I spent ${clock(findings.seconds)} on the case, and it fooled me.`,
    art: [canvas, h('p', { class: 'small' }, '14 to 25 September 2023, recorded in Alert, Arctic Canada')],
    corrections: (
      [
        ['where', 'It happened in'],
        ['starter', 'It was started by'],
        ['singer', 'The humming was done by'],
      ] as const
    )
      .filter(([key]) => said[key] !== ANSWER[key])
      .map(([key, text]) => `${text} ${low(nameOf(ANSWER[key]))}. You said: ${low(nameOf(said[key]))}.`),
    extra: h('button', { type: 'button', onclick: () => playHum(FIRST_DAY, FIRST_DAY + DAYS) }, 'Hear the hum again'),
    stop: () => {
      stopHum();
      wave.stop();
    },
  };
};
