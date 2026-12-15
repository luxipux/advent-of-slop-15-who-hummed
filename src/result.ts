// The last screen: the card to share, and where the points came from.
import { nameOf } from './accuse';
import { playHum, stopHum, thud } from './audio';
import type { Case } from './case';
import { drawWave } from './charts';
import { DAYS, FIRST_DAY } from './data';
import { ANSWER, clock, type Score, score } from './score';
import { h, sharpCanvas } from './ui';

const headline = (done: Score, seconds: number): string =>
  done.solved
    ? `I solved the case in ${clock(seconds)}. The Earth hummed A.`
    : `I spent ${clock(seconds)} on the case, and it fooled me.`;

const low = (text: string): string => text.replace(/^The/, 'the');

export const result = (sheet: HTMLElement, file: Case, again: () => void): (() => void) => {
  const { findings } = file;
  const done = score(findings);
  const title = headline(done, findings.seconds);
  document.title = `${title} Who Hummed?`; // what the Share button of the badge sends
  const canvas = h('canvas', {
    class: 'wave',
    role: 'img',
    'aria-label': 'Outline of the recording: quiet, a sudden start, then nine days of fading',
  });
  const wave = sharpCanvas(canvas, (c, w, hh) => drawWave(c, w, hh, file.evidence.hum, '#23408e'));

  const line = (label: string, got: number, of: number): HTMLElement =>
    h(
      'tr',
      {},
      h('td', {}, label),
      h('td', { class: 'bar' }, h('span', { style: `width:${(got / of) * 100}%` })),
      h('td', {}, `${got}/${of}`),
    );
  const said = findings.accusation;
  const corrections = (
    [
      ['where', 'It happened in'],
      ['starter', 'It was started by'],
      ['singer', 'The humming was done by'],
    ] as const
  )
    .filter(([key]) => said[key] !== ANSWER[key])
    .map(([key, text]) => h('li', {}, `${text} ${low(nameOf(ANSWER[key]))}. You said: ${low(nameOf(said[key]))}.`));

  const copy = h(
    'button',
    {
      type: 'button',
      onclick: async () => {
        const text = [
          title,
          `Detective work ${done.detective}/80 · Accusation ${done.accusation}/20 · ${done.title}`,
          location.origin + location.pathname,
        ].join('\n');
        try {
          await navigator.clipboard.writeText(text);
          copy.textContent = 'Copied';
        } catch {
          copy.textContent = 'Could not copy';
        }
      },
    },
    'Copy my result',
  );
  const bonuses = [
    findings.hints === 0 ? 'no hints +3' : '',
    findings.seconds <= 360 ? 'under six minutes +2' : '',
  ].filter(Boolean);
  sheet.append(
    h(
      'article',
      { class: 'share' },
      h('p', { class: 'share-name' }, 'Who Hummed?'),
      h('h2', { tabindex: '-1' }, title),
      canvas,
      h('p', { class: 'small' }, '14 to 25 September 2023, recorded in Alert, Arctic Canada'),
      h(
        'div',
        { class: 'share-foot' },
        h('p', { class: 'total' }, h('b', {}, String(done.total)), '/100'),
        h('p', {}, `Detective work ${done.detective}/80`, h('br'), `Accusation ${done.accusation}/20`),
        h('span', { class: `stamp ${done.solved ? 'confirmed' : 'disproved'}` }, done.title),
      ),
    ),
    h(
      'div',
      { class: 'buttons' },
      h('button', { class: 'main', type: 'button', onclick: again }, 'Play again'),
      copy,
      h('button', { type: 'button', onclick: () => playHum(FIRST_DAY, FIRST_DAY + DAYS) }, 'Hear the hum again'),
    ),
    h('p', { class: 'small' }, 'To share the page itself, use Share in the top right corner.'),
  );
  if (corrections.length) sheet.append(h('h3', {}, 'What the file says'), h('ul', {}, ...corrections));
  sheet.append(
    h('h3', {}, 'Where the points came from'),
    h(
      'table',
      { class: 'records points' },
      ...done.lines.map((l) => line(l.label, l.got, l.of)),
      line('Accusation', done.accusation, 20),
    ),
    h(
      'p',
      {},
      bonuses.length
        ? `Bonus: ${bonuses.join(', ')}. The total stops at 100.`
        : 'No bonus this time. Playing without hints and finishing under six minutes add a few points.',
    ),
  );
  thud();
  return () => {
    stopHum();
    wave.stop();
  };
};
