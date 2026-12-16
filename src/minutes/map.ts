// Chapter 2: ask ten cities, find the line between late and on time.
import { tick } from '../audio';
import { continueButton, finding, heading, hint } from '../parts';
import { question } from '../question';
import { a, h, s } from '../ui';
import { type Chapter, ENTSOE } from './case';
import { CITIES, isLate } from './model';

const NEEDED = 4;
const BOX = { x: -262, y: -172, width: 440, height: 316 };

// Where a label would run into its neighbour or off the map.
const LEFT = new Set(['Aarhus', 'Dublin', 'Istanbul']);

export const map: Chapter = (sheet, file, next) => {
  const { evidence, findings } = file;
  const called = new Set<string>();
  let done = false;
  const say = h('p', { class: 'readout', 'aria-live': 'polite' }, 'Tap a city to ask about the oven clock there.');
  const slot = h('div');

  const small = matchMedia('(max-width: 760px)').matches; // larger letters there, see style.css

  const asks = new Map<string, () => void>();
  const nearest = ({ clientX, clientY }: MouseEvent): string => {
    const at = new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM()?.inverse());
    const far = (c: { x: number; y: number }): number => Math.hypot(c.x - at.x, c.y - at.y);
    return evidence.cities.reduce((best, c) => (far(c) < far(best) ? c : best)).name;
  };
  const places = evidence.cities.map(({ name, x, y }) => {
    const { country } = CITIES[name]!;
    const left = LEFT.has(name);
    const x0 = left ? -9 : 9;
    const answer = s('text', { x: x0, y: small ? 19 : 16, class: 'answer' });
    const call = (event?: Event): void => {
      // Aarhus and Copenhagen are so close that their touch areas overlap: the nearest dot answers.
      const other = event instanceof MouseEvent && (event.target as Element).matches('.grab') ? nearest(event) : name;
      if (other !== name) return asks.get(other)?.();
      if (called.has(name) || done) return;
      tick();
      called.add(name);
      const late = isLate(name);
      findings.calls = called.size;
      if (late) findings.calledLate = true;
      else findings.calledFine = true;
      place.classList.add(late ? 'late' : 'fine');
      place.setAttribute('aria-label', `${name}, ${late ? 'six minutes late' : 'no gap'}`);
      answer.textContent = late ? '6 min late' : 'fine';
      say.replaceChildren(
        h('b', {}, `${name}, ${country}. `),
        late ? 'The oven clock is about six minutes late.' : 'No six-minute gap here.',
        called.size < NEEDED ? ` ${NEEDED - called.size} more before you can form a theory.` : ' Every extra call makes a theory safer.',
      );
      if (called.size === NEEDED) slot.append(ask);
    };
    const place = s(
      'g',
      {
        class: `city ${left ? 'left' : ''}`,
        transform: `translate(${x} ${y})`,
        role: 'button',
        tabindex: '0',
        'aria-label': `Ask ${name}`,
        onclick: call,
        onkeydown: (event) => {
          const { key } = event as KeyboardEvent;
          if (key !== 'Enter' && key !== ' ') return;
          event.preventDefault();
          call();
        },
      },
      s('circle', { r: 20, class: 'grab' }),
      s('circle', { r: 5 }),
      s('text', { x: x0, y: 3 }, name),
      answer,
    );
    asks.set(name, call);
    return place;
  });
  const svg = s(
    'svg',
    { viewBox: Object.values(BOX).join(' '), class: 'map europe', role: 'group', 'aria-label': 'Map of Europe with ten cities' },
    s('rect', { ...BOX, class: 'sea' }),
    ...Object.entries(evidence.grids).map(([name, d]) => s('path', { d, class: `land ${name}` })),
    s('path', { d: evidence.borders, class: 'borders' }),
    ...places,
  );

  const ask = question(
    'What do the late cities share?',
    [
      { text: 'They are in the European Union', why: 'Zurich and Istanbul are outside it and late. Stockholm is inside and fine.' },
      { text: 'They share a time zone', why: 'Warsaw and Stockholm show the same time, but only Warsaw is late. Lisbon lives an hour earlier and is late too.' },
      { text: 'They are wired to the same power grid', right: true, why: 'Yes. Of the four, only this line can run through the middle of Denmark.' },
      { text: 'It depends on the country', why: 'Then Denmark has a problem: Aarhus is late, Copenhagen is fine.' },
    ],
    (wrong) => {
      findings.mapWrong = wrong;
      done = true;
      help.remove();
      svg.classList.add('grids');
      sheet.append(
        finding(
          true,
          'One machine from Portugal to Türkiye',
          h(
            'p',
            {},
            'The red area on the map is one synchronous grid. All its big generators turn in step, so the 50 swings a second are the same swings everywhere. Britain, Ireland, the Nordic countries and the Baltic states had other grids, each with a beat of its own. Denmark is split: the west belongs to the continent, Copenhagen to the Nordic side.',
          ),
          h(
            'p',
            {},
            'ENTSO-E, the association of the grid operators, spoke of 25 countries in its ',
            a(ENTSOE.march6, 'press release of 6 March 2018'),
            '. No burglar works in 25 countries at once. Something happened to the beat itself.',
          ),
          continueButton('Find the first day', next),
        ),
      );
    },
  );
  const help = hint(file, 'Denmark is the key. Ask both Aarhus and Copenhagen, then think of a border that runs between them.');

  sheet.append(
    heading('Ask the neighbours', 'Ask at least four cities how their oven clocks are doing. Choose them so that each answer rules something out.'),
    h('div', { class: 'map-box flat' }, svg),
    say,
    slot,
    h(
      'p',
      { class: 'small' },
      'Nobody really picked up a phone. The answers follow from the grid each city was wired to in early 2018. The map is simplified, so small islands and border areas are not exact.',
    ),
    help,
  );
  return () => {};
};
