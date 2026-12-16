// Chapter 5: the accusation.
import { accusation, type Choice, nameIn, type Row } from '../accusation';
import type { Case, Chapter } from './case';
import type { SuspectId } from './score';
import { mugshot } from './suspects';

const who = (id: SuspectId, text: string): Choice => ({ id, text, face: () => mugshot(id) });
const WHO: Choice[] = [
  who('quake', 'The earthquake'),
  who('volcano', 'The volcano'),
  who('bomb', 'The explosion'),
  who('machine', 'The machine'),
  who('water', 'The water'),
  who('landslide', 'The landslide'),
];
const ROWS: Row<'where' | 'starter' | 'singer'>[] = [
  {
    key: 'where',
    title: 'Where did it happen?',
    choices: [
      { id: 'jan-mayen', text: 'Jan Mayen, a volcanic island' },
      { id: 'iceland', text: 'North coast of Iceland' },
      { id: 'dickson', text: 'Dickson Fjord, East Greenland' },
      { id: 'west', text: 'Karrat Fjord, West Greenland' },
    ],
  },
  { key: 'starter', title: 'Who started it?', choices: WHO },
  { key: 'singer', title: 'Who kept humming for nine days?', choices: WHO },
];

export const nameOf = (id: string): string => nameIn(ROWS, id);

export const accuse: Chapter = accusation({
  title: 'Make your accusation',
  task: 'Name the place, the one who started it and the one who kept humming. The last two may be different suspects.',
  rows: ROWS,
  said: (file: Case) => file.findings.accusation,
  hint: 'Who was there at 12:35? And who was still moving a week later, at almost the same beat?',
});
