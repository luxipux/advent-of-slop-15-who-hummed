// Chapter 5: the culprit, the first entry and the proof.
import { accusation, nameIn, type Row } from '../accusation';
import { mug } from '../line-up';
import type { Case, Chapter } from './case';
import type { SuspectId } from './score';
import { SHAPES } from './suspects';

const face = (id: SuspectId, text: string) => ({ id, text, face: () => mug(id, SHAPES[id]) });

const ROWS: Row<'culprit' | 'first' | 'proof'>[] = [
  {
    key: 'culprit',
    title: 'Who kept the island on the map?',
    choices: [
      face('volcano', 'The sunken volcano'),
      face('erosion', 'The waves'),
      face('trap', 'The map trap'),
      face('typo', 'The computer typo'),
      face('copies', 'The copies'),
    ],
  },
  {
    key: 'first',
    title: 'Where is the first entry?',
    choices: [
      { id: 'cook', text: 'Captain Cook’s chart, 1776' },
      { id: 'velocity', text: 'The report of the Velocity, 1876' },
      { id: 'chart', text: 'The Admiralty chart, 1908' },
      { id: 'wvs', text: 'The digital shoreline, around 1990' },
    ],
  },
  {
    key: 'proof',
    title: 'What proves that it never existed?',
    choices: [
      { id: 'name', text: 'Other islands have the same name' },
      { id: 'web', text: 'The web maps deleted it in 2012' },
      { id: 'doubt', text: 'Some charts called it doubtful' },
      { id: 'depth', text: 'The sea floor there is more than a kilometre down' },
    ],
  },
];

export const nameOf = (id: string): string => nameIn(ROWS, id);

export const accuse: Chapter = accusation({
  title: 'Make your accusation',
  task: 'No villain this time, and no crew to blame. Name what kept the island alive, where it began, and the one thing that settles it.',
  rows: ROWS,
  said: (file: Case) => file.findings.accusation,
  hint: 'A deleted or doubtful island could still be real. Which of the four facts leaves no room for an island at all?',
});
