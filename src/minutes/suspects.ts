// Chapter 4: five suspects. Only the grid has no alibi.
import { tick } from '../audio';
import { lineUp, mug, type Suspect } from '../line-up';
import { quote, table } from '../parts';
import { a, h, s } from '../ui';
import { type Case, type Chapter, ENTSOE } from './case';
import { lostSeconds, REPORT, SLOW, span } from './model';
import { type SuspectId, TRUTH } from './score';

export const NASA = 'https://eclipse.gsfc.nasa.gov/SEhelp/rotation.html';

const sun = (): string => {
  const points = Array.from({ length: 24 }, (_, i) => {
    const far = i % 2 ? 24 : 40;
    const turn = (i * Math.PI) / 12;
    return `${(50 + far * Math.sin(turn)).toFixed(1)} ${(52 - far * Math.cos(turn)).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
};
const SHAPES: Record<SuspectId, string> = {
  hackers: 'M50 12C34 12 28 26 28 42L14 90H86L72 42C72 26 66 12 50 12ZM50 22C58 22 62 30 62 40 62 50 56 56 50 56 44 56 38 50 38 40 38 30 42 22 50 22ZM32 66H68V84H32Z',
  summer: sun(),
  batch: 'M50 24a32 32 0 1 0 .1 0ZM46 36H54V55L68 64 64 70 46 59ZM18 34 34 14 42 20 24 40ZM82 34 66 14 58 20 76 40Z',
  moon: 'M60 12A39 39 0 1 0 88 66 33 33 0 0 1 60 12Z',
  grid: 'M46 8H54L58 24H82V31H60L62 42H90V49H64L74 90H66L50 62 34 90H26L36 49H10V42H38L40 31H18V24H42Z',
};

/** Summer time is a step of a whole hour; the theft is a slope. Both on one ruler. */
const stepAndSlope = (): SVGSVGElement => {
  const X = (day: number): number => 8 + (day / 90) * 344; // 1 January to 1 April
  const Y = (minutes: number): number => 22 + minutes * 2.1;
  return s(
    'svg',
    { viewBox: '0 0 360 176', class: 'plot', role: 'img', 'aria-label': 'A clock hit by a summer time bug jumps by 60 minutes on one night. These clocks slid by 6 minutes over 50 days.' },
    s('path', { d: `M8 ${Y(0)}H352`, class: 'axis' }),
    s('path', { d: `M${X(0)} ${Y(0)}H${X(83)}V${Y(60)}H352`, class: 'wrong' }),
    s('path', { d: `M${X(14)} ${Y(0)}L${X(64)} ${Y(5.76)}`, class: 'right' }),
    s('text', { x: 8, y: 14 }, 'On time'),
    s('text', { x: X(83) - 8, y: Y(60), 'text-anchor': 'end', class: 'wrong' }, 'Summer time bug: one jump of an hour'),
    s('text', { x: X(14), y: Y(5.76) + 22, class: 'right' }, 'Our clocks: a slow slide to 6 minutes'),
    s('text', { x: 8, y: 172 }, '1 January'),
    s('text', { x: 352, y: 172, 'text-anchor': 'end' }, '1 April'),
  );
};

/** A frequency meter with a "look closer" button: at first the needle seems to sit exactly on 50. */
const meter = (): HTMLElement => {
  const marks = s('g');
  const needle = s('path', { d: 'M0 0V-88', class: 'needle' });
  const note = h('p', { class: 'readout', 'aria-live': 'polite' });
  const ZOOMS = [
    { half: 5, step: 1, digits: 0, text: 'Exactly on 50, it seems.' },
    { half: 0.1, step: 0.02, digits: 2, text: 'Fifty times closer. Is the needle still in the middle?' },
    { half: 0.01, step: 0.002, digits: 3, text: `Five hundred times closer: ${SLOW}. Not fifty.` },
  ];
  let zoom = 0;
  const draw = (): void => {
    const { half, step, digits, text } = ZOOMS[zoom]!;
    const turn = (hz: number): number => ((hz - 50) / half) * 60;
    marks.replaceChildren(
      ...Array.from({ length: 11 }, (_, i) => {
        const hz = 50 + (i - 5) * step;
        const at = (turn(hz) * Math.PI) / 180;
        const [x, y] = [Math.sin(at), -Math.cos(at)];
        return s(
          'g',
          {},
          s('path', { d: `M${x * 92} ${y * 92}L${x * (i === 5 ? 106 : 100)} ${y * (i === 5 ? 106 : 100)}`, class: i === 5 ? 'mid' : 'mark' }),
          i % 2 ? s('text', { x: x * 116, y: y * 116 + 4, 'text-anchor': i < 5 ? 'end' : i > 5 ? 'start' : 'middle' }, hz.toFixed(digits)) : null,
        );
      }),
    );
    needle.setAttribute('transform', `rotate(${turn(SLOW)})`);
    note.textContent = text;
    closer.textContent = zoom === ZOOMS.length - 1 ? 'Step back' : 'Look closer';
  };
  const closer = h('button', {
    type: 'button',
    onclick: () => {
      zoom = (zoom + 1) % ZOOMS.length;
      tick();
      draw();
    },
  });
  draw();
  return h(
    'div',
    {},
    s('svg', { viewBox: '-180 -130 360 142', class: 'meter', role: 'img', 'aria-label': `Frequency meter. The needle points to ${SLOW} hertz.` }, marks, needle, s('circle', { r: 7, class: 'hub' })),
    h('div', { class: 'buttons' }, closer),
    note,
    quote(
      'From mid-January to 6 March 2018 the average was about 49.996 hertz. 113 gigawatt hours were missing from the grid by then.',
      h('span', {}, 'In short, from ', a(ENTSOE.march6, 'ENTSO-E, 6 March 2018')),
    ),
  );
};

const SUSPECTS: Suspect<Case, SuspectId>[] = [
  {
    id: 'hackers',
    face: () => mug('hackers', SHAPES.hackers),
    name: 'The hackers',
    alibi: 'We would love to take the credit. But how do you hack a heating timer that has never heard of the internet?',
    look: 'The same flat on 6 March 2018. Compare the third column with the last.',
    exhibit: () => ({
      el: h(
        'div',
        {},
        table(
          '',
          ['Clock', 'Plug', 'Online', 'Late by'],
          ['Phone', 'no', 'yes', '0'],
          ['Wall clock', 'no', 'no', '0'],
          ['Oven', 'yes', 'no', '6 min'],
          ['Clock radio', 'yes', 'no', '6 min'],
          ['Heating timer', 'yes', 'no', '6 min'],
        ),
        h('p', { class: 'small' }, 'Our example flat. Some newer ovens do go online, and those can fetch the right time.'),
      ),
    }),
    why: 'The alibi holds. The only thing online is the one clock you can trust. The late ones have no way in, except the power cable.',
  },
  {
    id: 'summer',
    face: () => mug('summer', SHAPES.summer),
    name: 'The summer time bug',
    alibi: 'I only work two nights a year, and when I steal, I take a whole hour.',
    look: 'What a summer time bug looks like next to this case. In 2018 the clocks went forward on 25 March.',
    exhibit: () => ({ el: h('div', {}, stepAndSlope()) }),
    why: 'The alibi holds. A bug like this makes one jump of an hour. Our clocks lost about seven seconds every single day, and the trouble was reported weeks before 25 March.',
  },
  {
    id: 'batch',
    face: () => mug('batch', SHAPES.batch),
    name: 'The bad batch',
    alibi: 'A few broken clocks from one factory? Half a continent? You flatter me.',
    look: 'Two cities in one country, and what happened a month later.',
    exhibit: () => ({
      el: h(
        'div',
        {},
        table('', ['City', 'Grid', 'Oven clocks on 6 March'], ['Aarhus, Denmark', 'Continental', 'about 6 min late'], ['Copenhagen, Denmark', 'Nordic', 'no such gap']),
        quote(
          'By 3 April 2018 the clocks that follow the grid were back on time.',
          h('span', {}, 'In short, from ', a(ENTSOE.april3, 'ENTSO-E, 3 April 2018')),
        ),
      ),
    }),
    why: 'The alibi holds. A bad batch would not stop at a line through Denmark that only power cables know. And a faulty clock does not heal by itself in four weeks, together with all the others.',
  },
  {
    id: 'moon',
    face: () => mug('moon', SHAPES.moon),
    name: 'The Moon',
    alibi: 'I do slow the Earth down with my tides. Officer, I have been doing it for billions of years, and I am very patient.',
    look: 'How much time each of them can take.',
    exhibit: () => ({
      el: h(
        'div',
        {},
        table('', ['Thief', 'Takes', 'In'], ['The tides of the Moon and the Sun', 'about 40 s', '100 years'], ['Our thief', span(lostSeconds(REPORT)), `${REPORT} days`]),
        quote(
          'The day gets longer by about 2.3 milliseconds per century. Over a century that adds up to roughly 40 seconds.',
          h('span', {}, 'In short, from ', a(NASA, 'NASA, “Eclipses and the Earth’s rotation”')),
        ),
      ),
    }),
    why: 'The alibi holds. The Moon is a real time thief, only far too slow. It would also rob phones and wristwatches, because it changes the day and not the clocks.',
  },
  {
    id: 'grid',
    face: () => mug('grid', SHAPES.grid),
    name: 'The power grid',
    alibi: 'Fifty beats a second. Always. You can set your clock by me.',
    look: 'The beat of the grid, as an average from mid-January to 6 March 2018.',
    exhibit: () => ({ el: meter() }),
    why: 'The alibi falls apart. The needle is off by 0.004, less than a hundredth of one percent. That is nothing for a kettle. For a clock that counts every beat for 50 days, it is almost six minutes.',
  },
];

export const suspects: Chapter = lineUp({
  suspects: SUSPECTS,
  truth: TRUTH,
  stamps: (file) => file.findings.stamps,
  title: 'Question the suspects',
  task: 'Each of them has a story. Check it against the exhibit, then use a stamp. Confirmed means they are off the hook.',
  hint: 'Only one of them is lying. The thief takes a few seconds every day, only from clocks with a plug, only on one grid.',
  closing: 'One liar, and it was in every kitchen all along. But the grid did not slow down for fun. Put the whole chain together.',
  button: 'Make the accusation',
});
