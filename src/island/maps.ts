// Chapter 1: a pile of map sheets. Which is the oldest one that has the island?
import { rustle, tick } from '../audio';
import { continueButton, finding, heading, hint } from '../parts';
import { a, h } from '../ui';
import { type Chapter, SOURCE } from './case';
import { OLDEST, type SheetId, SHEETS } from './model';
import { drawSheet } from './sheets';

type Text = (Node | string)[];
const NOTES: Record<SheetId, { title: string; text: () => Text; wrong: string }> = {
  cook: {
    title: 'After the charts of Captain Cook',
    text: () => ['Cook sailed along New Caledonia in 1774. His chart has a “Sandy I.” between 19 and 20 degrees south.'],
    wrong: 'Right name, wrong place. Cook’s island lies about 430 km east of our circle and is much smaller. Sand is a popular name for islands.',
  },
  levasseur: {
    title: 'After the atlas of Brué and Levasseur',
    text: () => ['A French atlas map of Australia and the islands around it.'],
    wrong: 'Look inside the circle. There is only sea on this sheet.',
  },
  behr: {
    title: 'After “Neue Karte von Australien” by Behr',
    text: () => ['A German map, printed in Stuttgart. Not every mapmaker agreed: another German map from 1889 leaves the spot empty.'],
    wrong: '',
  },
  admiralty: {
    title: 'British Admiralty chart, the real scan',
    text: () => [
      'First made in 1875, updated until 1908. Look right of the words Bampton Reefs. ',
      a(SOURCE.scan, 'Wikimedia Commons, public domain'),
    ],
    wrong: 'The island is there, with a name and a year next to it. But a sheet further down in the pile has it too.',
  },
  gone: {
    title: 'After the Australian charts',
    text: () => ['On 22 March 1985 the Australian navy’s chart makers took the island off, after a search on the spot. The French had already done the same in the 1970s.'],
    wrong: 'This is the sheet where the island disappears. We want the one where it turns up.',
  },
  gebco: {
    title: 'GEBCO world depth grid, the real data',
    text: () => ['Scientists use this grid for the shape of the sea floor. At our spot it has 13 points that stand one metre above the sea.'],
    wrong: 'Here it is again, 23 years after the charts had dropped it. Strange. But this is not the oldest sheet.',
  },
  web: {
    title: 'After the online maps, November 2012',
    text: () => ['A black shape with a name, about 25 km long and 5 km wide. Black, because the satellite pictures show no land there.'],
    wrong: 'This one was famous, but it is the youngest sheet in the pile.',
  },
};

export const maps: Chapter = (sheet, file, next) => {
  const { evidence, findings } = file;
  let at = SHEETS.length - 1;
  let wrong = 0;

  const paper = h('div', { class: 'map-box flat paper' });
  const title = h('h3');
  const note = h('p');
  const say = h('p', { class: 'readout', 'aria-live': 'polite' });
  const slider = h('input', {
    type: 'range',
    min: 0,
    max: SHEETS.length - 1,
    value: at,
    'aria-label': 'Year of the map',
    oninput: () => {
      at = Number(slider.value);
      rustle();
      say.textContent = '';
      show();
    },
  });
  const years = SHEETS.map(({ year }) => h('span', {}, String(year)));
  const show = (): void => {
    const { id, year } = SHEETS[at]!;
    paper.replaceChildren(drawSheet(id, evidence));
    title.textContent = `${year}. ${NOTES[id].title}`;
    note.replaceChildren(...NOTES[id].text());
    slider.setAttribute('aria-valuetext', String(year));
    years.forEach((el, i) => el.classList.toggle('now', i === at));
  };
  const pick = h(
    'button',
    {
      class: 'main',
      type: 'button',
      onclick: () => {
        const { id } = SHEETS[at]!;
        if (id !== OLDEST) {
          wrong++;
          tick();
          say.textContent = NOTES[id].wrong;
          return;
        }
        findings.sheetWrong = wrong;
        pick.remove();
        help.remove();
        say.textContent = '';
        sheet.append(
          finding(
            true,
            '1888, and it would not go away',
            h(
              'p',
              {},
              'Right. This is the oldest sheet in our pile with an island in the circle. Older ones may well exist: Wikipedia mentions a German map from 1881. The chart of 1908 even tells us what to look for. Next to the island it says “Velocity 1876”.',
            ),
            h(
              'p',
              {},
              'Now the odd part. The people who make charts for ships deleted the island by 1985. The scientists and the web maps still had it in 2012. One of the two must be wrong. So let us go there and measure.',
            ),
            continueButton('Measure the sea', next),
          ),
        );
      },
    },
    'This is the oldest one with our island',
  );
  const help = hint(file, 'The name does not count, the place does. Ignore every sheet with an empty circle, then take the oldest of the rest.');

  show();
  sheet.append(
    heading(
      'Dig through the maps',
      'The circle marks the spot where Sandy Island was supposed to be. Slide back through the years and find the oldest sheet with an island inside the circle.',
    ),
    paper,
    h('div', { class: 'years' }, slider, h('div', { 'aria-hidden': 'true' }, ...years)),
    h('div', { class: 'sheet-note' }, title, note),
    say,
    pick,
    h(
      'p',
      { class: 'small' },
      'Only the sheet of 1908 is a scan. The others are redrawn after ',
      a(SOURCE.blog, 'the list of old maps on the GeoGarage blog'),
      ', ',
      a(SOURCE.eosCopy, 'the paper in Eos'),
      ' and the GEBCO data, on one modern coastline. The island is drawn at twice its size.',
    ),
    help,
  );
  return () => {};
};
