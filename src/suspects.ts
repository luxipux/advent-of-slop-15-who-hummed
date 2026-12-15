// Chapter 3: six suspects, six alibis, two stamps.
import { tick } from './audio';
import type { Case, Chapter } from './case';
import { drawFading, spectrumPicture } from './charts';
import { DAYS } from './data';
import { distanceKm, FJORD } from './geo';
import { continueButton, finding, heading, hint, stamp } from './parts';
import { type SuspectId, TRUTH, type Verdict } from './score';
import { a, h, s, sharpCanvas } from './ui';

type Suspect = {
  id: SuspectId;
  name: string;
  alibi: string;
  look: string;
  /** Fills the exhibit and returns what to do when it is put away. */
  exhibit: (file: Case) => { el: HTMLElement; stop?: () => void };
  why: string;
};

export const PAPER = 'https://doi.org/10.1126/science.adm9247';
export const EVENT = 'https://earthquake.usgs.gov/earthquakes/eventpage/us7000kx2u';

/** Mugshots: plain shapes in front of a height chart. */
const SHAPES: Record<SuspectId, string> = {
  quake: 'M8 62H34L42 44 50 74 58 50 64 62H92V90H8Z',
  volcano: 'M8 90 38 44H62L92 90ZM42 38C34 30 44 24 40 14 54 18 46 28 58 38Z',
  bomb: 'M46 34a27 27 0 1 0 12 0V26H46ZM55 24C58 12 68 22 76 12L79 15C69 27 61 16 59 26Z',
  machine: 'M14 90V56L34 68V56L54 68V30H66V56H88V90ZM24 76H34V84H24ZM46 76H56V84H46ZM68 76H78V84H68Z',
  water: 'M8 58C20 40 30 40 40 56 50 70 60 70 70 54 78 42 86 44 92 52V90H8Z',
  landslide: 'M8 90V30L26 22 46 50 60 58 92 84V90ZM50 34 62 30 66 42 54 46ZM68 48 78 46 80 56 70 58Z',
};
export const mugshot = (id: SuspectId): SVGSVGElement =>
  s(
    'svg',
    { viewBox: '0 0 100 100', class: `mug ${id}`, 'aria-hidden': 'true' },
    s('path', { d: 'M0 20H100M0 40H100M0 60H100M0 80H100', class: 'heights' }),
    s('path', { d: SHAPES[id], class: 'shape', 'fill-rule': 'evenodd' }),
  );

const quote = (text: string, source: HTMLElement): HTMLElement => h('blockquote', {}, h('p', {}, text), h('footer', {}, source));
const catalogue = (file: Case, ids: (type: string, time: string) => boolean): HTMLElement =>
  h(
    'table',
    { class: 'records' },
    h('tr', {}, ...['UTC', 'Size', 'Type', 'Place'].map((t) => h('th', {}, t))),
    ...file.evidence.catalogue.events
      .filter((e) => ids(e.type, e.time.slice(11)))
      .map((e) =>
        h('tr', {}, h('td', {}, e.time.slice(11, 16)), h('td', {}, `M${e.mag.toFixed(1)}`), h('td', {}, e.type), h('td', {}, e.place)),
      ),
  );
const km = (n: number): string => Math.round(n).toLocaleString('en-US');

export const SUSPECTS: Suspect[] = [
  {
    id: 'quake',
    name: 'The earthquake',
    alibi: 'I shout across every note at once, and within hours I am done. I was nowhere near Greenland that day.',
    look: 'Compare the flash of a real magnitude 6.3 (18 September, near Japan) with the steady line.',
    exhibit: (file) => {
      const picture = spectrumPicture(file.evidence);
      const canvas = h('canvas', { class: 'cut', role: 'img', 'aria-label': 'A vertical flash on 18 September crosses a thin steady horizontal line' });
      const view = sharpCanvas(canvas, (c, w, hh) => {
        const per = picture.width / DAYS;
        c.drawImage(picture, per * 3.2, 0, per * 2.6, picture.height, 0, 0, w, hh);
        c.font = '15px "Courier Prime", monospace';
        const label = (text: string, x: number, y: number): void => {
          c.fillStyle = '#12272bd9';
          c.fillRect(x - 5, y - 14, c.measureText(text).width + 10, 20);
          c.fillStyle = '#fff';
          c.fillText(text, x, y);
        };
        label('M6.3 quake', ((4.64 - 3.2) / 2.6) * w, 22);
        label('the hum', 10, hh * 0.52);
      });
      const { types, nearest_quake: nearest } = file.evidence.catalogue;
      return {
        el: h(
          'div',
          {},
          canvas,
          h(
            'p',
            {},
            `USGS lists ${types.earthquake} earthquakes on 16 September 2023. `,
            `The one closest to the fjord was ${km(distanceKm(nearest, FJORD))} km away: a tiny M${nearest.mag}, ${nearest.place}.`,
          ),
        ),
        stop: view.stop,
      };
    },
    why: 'The alibi holds. A quake is a tall flash: all pitches together, then silence. The hum is the opposite, one pitch for days. And no listed quake was within thousands of kilometres. (Small ones so far north can be missing from the list, but a small one could not ring the whole planet.)',
  },
  {
    id: 'volcano',
    name: 'The volcano',
    alibi: 'Fine, we volcanoes do hum sometimes. But not this long, not in this way, and I do not live on that coast.',
    look: 'The expert statement, and the distance to the neighbours.',
    exhibit: () => ({
      el: h(
        'div',
        {},
        quote(
          'The few known signals of this kind, one steady note above 1 millihertz seen worldwide, were all tied to volcanic activity. The Greenland signal fades much more slowly and spreads out in a different pattern.',
          h('span', {}, 'In short, from ', a(PAPER, 'Svennevig et al., Science, 2024')),
        ),
        h(
          'p',
          {},
          `Closest familiar volcanoes: Beerenberg on Jan Mayen, ${km(distanceKm(FJORD, { lat: 71.08, lon: -8.16 }))} km from the fjord, and Krafla in Iceland, ${km(distanceKm(FJORD, { lat: 65.73, lon: -16.78 }))} km.`,
        ),
      ),
    }),
    why: 'The alibi holds. It was the best suspect on paper, because volcanoes have done this before. But the fading, the pattern and the place all point elsewhere.',
  },
  {
    id: 'bomb',
    name: 'The explosion',
    alibi: 'I am one bang, not a nine-day song. Check the list: I was in Alaska, and I was tiny.',
    look: 'Everything on the list of 16 September that is called an explosion or a blast.',
    exhibit: (file) => ({
      el: h(
        'div',
        {},
        catalogue(file, (type) => type === 'explosion' || type === 'quarry blast'),
        h('p', {}, `Two out of ${file.evidence.catalogue.total} entries. The magnitude scale is steep: two steps up is about 1,000 times the energy.`),
      ),
    }),
    why: 'The alibi holds. Both blasts were far too small and thousands of kilometres away, and a blast is over in an instant.',
  },
  {
    id: 'machine',
    name: 'The machine',
    alibi: 'When I run, I run at full strength until somebody switches me off. Look at the volume.',
    look: 'Loudness of the note at all six stations. Every line on the grid is ten times louder than the one below.',
    exhibit: (file) => {
      const canvas = h('canvas', { class: 'cut tall', role: 'img', 'aria-label': 'Six curves jump up on 16 September and then fade smoothly for nine days' });
      const view = sharpCanvas(canvas, (c, w, hh) => drawFading(c, w, hh, file.evidence, true));
      return {
        el: h('div', {}, canvas, h('p', { class: 'small' }, 'Ground speed in billionths of a metre per second.')),
        stop: view.stop,
      };
    },
    why: 'The alibi holds. All six stations, from the Arctic to South Africa, heard a sudden start and then a smooth fade, like a bell after one strike. Nobody was at the controls.',
  },
  {
    id: 'water',
    name: 'The water',
    alibi: 'I splashed once, I admit it. Then I lay flat again, like any decent fjord.',
    look: 'What happens when researchers shake this very fjord inside a computer.',
    exhibit: () => ({
      el: h(
        'div',
        {},
        h(
          'table',
          { class: 'records' },
          h('tr', {}, h('th', {}, 'One swing'), h('th', {}, 'takes')),
          h('tr', {}, h('td', {}, 'Water rocking from wall to wall, in the simulation'), h('td', {}, '87 s')),
          h('tr', {}, h('td', {}, 'The hum, on real instruments'), h('td', {}, '92 s')),
        ),
        quote(
          'The simulated water settles within minutes into a slow rocking from one side of the fjord to the other. The push measured by the seismographs also points across the fjord. The 5 seconds of difference are put down to imperfect maps of the fjord bottom.',
          h('span', {}, 'In short, from ', a(PAPER, 'Svennevig et al., Science, 2024')),
        ),
      ),
    }),
    why: 'The alibi falls apart. The water did not lie flat. It kept rocking from wall to wall with almost the same beat as the hum, and it fades slowly, the way the hum does.',
  },
  {
    id: 'landslide',
    name: 'The landslide',
    alibi: 'Nothing moved in the mountains that day. I slept.',
    look: 'The USGS list around the time you set on the clock, without the quakes below magnitude 4.5. Read the third column.',
    exhibit: (file) => ({
      el: h(
        'div',
        {},
        catalogue(file, (type, time) => type !== 'quarry blast' && time > '11:0' && time < '13:31'),
        h('p', {}, a(EVENT, 'Open this entry at USGS')),
      ),
    }),
    why: 'The alibi falls apart: 12:35 UTC, eastern Greenland, type “landslide”. This one was there, at the right minute. But keep in mind that a landslide is over in minutes. Somebody else carried the tune for nine days.',
  },
];

export const suspects: Chapter = (sheet, file, next) => {
  const stamps = file.findings.stamps;
  let stop: (() => void) | undefined;
  let open: Suspect = SUSPECTS[0]!;

  const tabs = new Map(
    SUSPECTS.map((who) => {
      const tab = h(
        'button',
        { type: 'button', class: 'mug-tab', onclick: () => show(who) },
        mugshot(who.id),
        h('span', {}, who.name),
      );
      return [who.id, tab] as const;
    }),
  );
  const card = h('article', { class: 'suspect' });
  const foot = h('div');
  const isLast = (): boolean => SUSPECTS.every(({ id }) => stamps[id]);

  const decide = (who: Suspect, said: Verdict): void => {
    stamps[who.id] = said;
    const right = said === TRUTH[who.id];
    const tab = tabs.get(who.id)!;
    tab.classList.add('done', TRUTH[who.id]);
    tab.append(h('i', {}, TRUTH[who.id]));
    card.querySelector('.stamps')?.replaceWith(
      h(
        'section',
        { class: `verdict ${right ? 'good' : 'poor'}`, 'aria-live': 'polite' },
        stamp(TRUTH[who.id]),
        h('p', {}, h('b', {}, right ? 'Right. ' : `You stamped it “${said}”. `), who.why),
        isLast()
          ? null
          : h(
              'button',
              {
                class: 'main',
                type: 'button',
                onclick: () => {
                  show(SUSPECTS.find(({ id }) => !stamps[id])!);
                  card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                },
              },
              'Next suspect',
            ),
      ),
    );
    if (isLast()) {
      const good = SUSPECTS.filter(({ id }) => stamps[id] === TRUTH[id]).length;
      help.remove();
      foot.append(
        finding(
          good >= 4,
          `${good} of 6 stamps were right`,
          h('p', {}, 'Four suspects can go home. Two lied. One satellite passed over the fjord before and after that Saturday, so let us look at the photographs.'),
          continueButton('Look at the photographs', next),
        ),
      );
    }
  };

  const show = (who: Suspect): void => {
    stop?.();
    open = who;
    for (const [id, tab] of tabs) {
      if (id === who.id) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    }
    const { el, stop: leave } = who.exhibit(file);
    stop = leave;
    const said = stamps[who.id];
    card.replaceChildren(
      h('h3', {}, who.name),
      h('p', { class: 'alibi' }, `“${who.alibi}”`),
      h('div', { class: 'exhibit' }, h('p', { class: 'look' }, who.look), el),
      said
        ? h('section', { class: 'verdict' }, stamp(TRUTH[who.id], false), h('p', {}, who.why))
        : h(
            'div',
            { class: 'stamps' },
            h('p', {}, 'Does the story hold up?'),
            h('button', { type: 'button', class: 'stamp-button confirmed', onclick: () => decide(who, 'confirmed') }, 'Alibi confirmed'),
            h('button', { type: 'button', class: 'stamp-button disproved', onclick: () => decide(who, 'disproved') }, 'Alibi disproved'),
          ),
    );
    if (said) tick();
  };

  const help = hint(file, 'Four of the six are telling the truth. Ask of each one: was it there at 12:35, and could it go on for nine days?');
  sheet.append(
    heading('Question the suspects', 'Each of them has a story. Check it against the exhibit, then use a stamp. Confirmed means they are off the hook.'),
    h('nav', { class: 'line-up', 'aria-label': 'Suspects' }, ...tabs.values()),
    card,
    foot,
    help,
  );
  show(open);
  return () => stop?.();
};
