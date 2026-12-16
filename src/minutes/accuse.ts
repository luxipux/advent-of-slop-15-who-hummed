// Chapter 5: not a name, but a chain of three links.
import { accusation, nameIn, type Row } from '../accusation';
import type { Case, Chapter } from './case';

const ROWS: Row<'missing' | 'effect' | 'clocks'>[] = [
  {
    key: 'missing',
    title: 'What went missing first?',
    choices: [
      { id: 'data', text: 'The time signal: somebody switched it off' },
      { id: 'energy', text: 'Energy: a little less went into the grid than came out' },
      { id: 'rotation', text: 'The spin of the Earth: the days got longer' },
      { id: 'copper', text: 'Copper: the wires were worn out' },
    ],
  },
  {
    key: 'effect',
    title: 'What did that do to the grid?',
    choices: [
      { id: 'dark', text: 'It went dark for a few seconds every night' },
      { id: 'fast', text: 'It beat slightly more than 50 times a second' },
      { id: 'weak', text: 'Nothing changed but the electricity bill' },
      { id: 'slow', text: 'It beat slightly less than 50 times a second' },
    ],
  },
  {
    key: 'clocks',
    title: 'Why did the clocks fall behind?',
    choices: [
      { id: 'count', text: 'They count beats, and there were fewer to count' },
      { id: 'restart', text: 'They restarted after every power cut' },
      { id: 'tired', text: 'Their displays and motors ran out of strength' },
      { id: 'told', text: 'The grid sent them the wrong time' },
    ],
  },
];

export const nameOf = (id: string): string => nameIn(ROWS, id);

export const accuse: Chapter = accusation({
  title: 'Make your accusation',
  task: 'This thief is not a person and not a country. It is a chain of cause and effect. Pick the three links.',
  rows: ROWS,
  said: (file: Case) => file.findings.accusation,
  hint: 'Think of a heavy wheel that everybody pushes and everybody brakes. What happens if the push is a little too small?',
});
