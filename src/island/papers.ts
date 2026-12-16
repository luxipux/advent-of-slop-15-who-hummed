// Chapter 4: open a paper, see where it got the island from, go there, until nobody is left to ask.
import { rustle, tick } from '../audio';
import { continueButton, finding, heading, hint } from '../parts';
import { question } from '../question';
import { a, h } from '../ui';
import { type Chapter, SOURCE } from './case';
import { COPIED_FROM, type PaperId } from './model';

type Paper = { name: string; when: string; text: () => (Node | string)[]; from: string; wrong: string };

const eos = (): HTMLElement => a(SOURCE.eosCopy, 'Eos 2013');

const PAPERS: Record<PaperId, Paper> = {
  web: {
    name: 'The web map',
    when: '2012',
    text: () => ['A black shape in the sea, with a name. The satellite pictures show no land there, so the shape stayed empty. ', eos()],
    from: 'A shoreline file.',
    wrong: 'It was the last to show the island, and the one that made it famous. But it got the shape from a file.',
  },
  heat: {
    name: 'Sea temperatures from space',
    when: 'before 2012',
    text: () => ['Satellite data with a hole where the island should be. It looks like proof. But the hole was cut with a ready-made mask of all land. ', eos()],
    from: 'The mask was made from a shoreline file.',
    wrong: 'The satellite never saw any land. Somebody cut the hole with a mask.',
  },
  grid: {
    name: 'The world depth grid GEBCO',
    when: '2008',
    text: () => ['Thirteen points, one metre above the sea. Nobody measured them. The scientists traced this land back to the digital shoreline. ', eos()],
    from: 'A shoreline file.',
    wrong: 'The grid says one metre, but no ship took that sounding. It came from somewhere else.',
  },
  gshhs: {
    name: 'The shoreline file GSHHS',
    when: '1990s',
    text: () => ['The coasts of the whole world in one free file. Scientists use it everywhere. It was built out of older files. ', eos()],
    from: 'World Vector Shoreline, a file from an American mapping agency.',
    wrong: 'An older file stands behind this one.',
  },
  wvs: {
    name: 'World Vector Shoreline',
    when: 'around 1990',
    text: () => ['The oldest digital shoreline in our chain. Which paper sheet the island came from is not on record. The scientists only say that the island on the chart of 1908 looks very similar. ', eos()],
    from: 'Paper charts, probably one like the chart of 1908.',
    wrong: 'The first digital one in the chain, yes. But it was made from paper, and the island was already on it.',
  },
  chart: {
    name: 'The British Admiralty chart',
    when: '1908',
    text: () => ['A dotted oval and a note: “Velocity 1876”. The chart also warns sailors that the positions of many dangers may not be exact. ', a(SOURCE.scan, 'The scan')],
    from: 'The ship that is named on the chart.',
    wrong: 'The chart itself says who told it: a ship, 32 years earlier.',
  },
  directory: {
    name: 'A directory for sailors',
    when: '1879',
    text: () => ['An Australian handbook of coasts and dangers. It lists sandy islets from 19°07′ to 19°20′ south. ', a(SOURCE.guardian, 'The Guardian 2012')],
    from: 'The same ship, three years before.',
    wrong: 'Close. But the book only passes on what a ship had reported three years before.',
  },
  velocity: {
    name: 'The report of the Velocity',
    when: '1876',
    text: () => [
      'The master of a whaling ship reports heavy breakers and a line of sandy islands to the officers of a navy ship. Nobody has confirmed it. ',
      a(SOURCE.blog, 'Australian Hydrographic Service 2012'),
    ],
    from: 'From its own crew, at sea. No earlier source is known.',
    wrong: '',
  },
  cook: {
    name: 'Captain Cook’s chart',
    when: '1776',
    text: () => ['It has a “Sandy I.” as well, but more than 400 kilometres to the east, close to New Caledonia. ', a(SOURCE.wiki, 'Wikipedia')],
    from: 'His own voyage. But none of the other papers names this chart as its source.',
    wrong: 'The same name, but a different place. This paper is not in the chain at all.',
  },
};

const LOOSE: PaperId[] = ['web', 'heat', 'grid', 'cook'];
const BUTTON: Partial<Record<PaperId, string>> = {
  gshhs: 'Open the shoreline file',
  wvs: 'Open World Vector Shoreline',
  chart: 'Open the chart of 1908',
  directory: 'See a directory of 1879',
  velocity: 'Open the report of the Velocity',
};

export const papers: Chapter = (sheet, file, next) => {
  const { findings } = file;
  const open: PaperId[] = [...LOOSE];
  let at: PaperId = 'web';
  let wrong = 0;
  let done = false;

  const desk = h('nav', { class: 'papers', 'aria-label': 'Papers on the desk' });
  const card = h('article', { class: 'paper-card' });
  const say = h('p', { class: 'readout', 'aria-live': 'polite' });
  const slot = h('div', { class: 'stack' });

  const go = (id: PaperId): void => {
    rustle();
    if (!open.includes(id)) open.push(id);
    at = id;
    say.textContent = '';
    show();
  };
  const accuse = (): void => {
    if (at !== 'velocity') {
      wrong++;
      tick();
      say.textContent = PAPERS[at].wrong;
      return;
    }
    done = true;
    findings.firstWrong = wrong;
    help.remove();
    say.remove();
    show();
    slot.append(ask);
  };
  const show = (): void => {
    const { name, when, text, from } = PAPERS[at];
    desk.replaceChildren(
      ...open.map((id) =>
        h(
          'button',
          {
            type: 'button',
            'aria-current': id === at ? 'true' : undefined,
            class: done && id === 'velocity' ? 'first' : undefined,
            onclick: () => go(id),
          },
          h('small', {}, PAPERS[id].when),
          PAPERS[id].name,
        ),
      ),
    );
    card.replaceChildren(
      h('h3', {}, name),
      h('p', { class: 'when' }, when),
      h('p', {}, ...text()),
      h('p', {}, h('b', {}, 'Where did it get the island? '), from),
      h(
        'div',
        { class: 'buttons' },
        ...COPIED_FROM[at].map((id) => h('button', { type: 'button', onclick: () => go(id) }, BUTTON[id] ?? PAPERS[id].name)),
        ...(done ? [] : [h('button', { type: 'button', class: 'first-entry', onclick: accuse }, 'This is the first entry')]),
      ),
    );
  };

  const ask = question(
    'How many of the papers in this chain saw the island for themselves?',
    [
      { text: 'All of them', why: 'Look again at where each of them got it. Almost every answer is “from another paper”.' },
      {
        text: 'Three: the ship, the depth grid and the satellite',
        why: 'The grid took its land from the shoreline file, and the hole in the satellite data was cut with a shoreline too.',
      },
      { text: 'One, and nobody ever confirmed it', right: true, why: 'Yes. One sighting in 1876. Everything after that is an echo.' },
      { text: 'None, somebody made it up', why: 'There was a real report by a real ship. What its crew saw is open. It may have been something that floated.' },
    ],
    (wrongAnswers) => {
      findings.witnessWrong = wrongAnswers;
      sheet.append(
        finding(
          true,
          'With every copy, a doubt got lost',
          h(
            'p',
            {},
            'In 1876 it was an unconfirmed report. On the charts it became a dotted oval with a note. In the shoreline file it was a line like any other coast. On the web map it was a solid black shape with a name.',
          ),
          h(
            'p',
            {},
            'What did the crew of the Velocity see? Nobody knows. It may have been a wrong position, or a raft of pumice, the light volcanic stone that floats. Such rafts do drift through this part of the sea.',
          ),
          continueButton('Make the accusation', next),
        ),
      );
    },
  );
  const help = hint(
    file,
    'Start at the web map and keep asking “where did you get it?”. You are at the end when a paper has nobody to copy from. And beware of islands that only share the name.',
  );

  show();
  sheet.append(
    heading('Follow the papers', 'Open a paper and see where it got the island from. Go back, step by step, and point at the very first entry.'),
    desk,
    card,
    say,
    slot,
    help,
  );
  return () => {};
};
