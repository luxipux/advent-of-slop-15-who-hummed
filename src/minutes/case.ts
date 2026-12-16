// What the reader has found out so far in case 2.
import type { Chapter as AnyChapter } from '../story';
import type { Findings } from './score';

/** Made by data-prep/minutes.py. 1 unit = 10 km. */
export type Evidence = {
  grids: Record<'continental' | 'nordic' | 'britain' | 'ireland' | 'baltic' | 'other', string>;
  borders: string;
  cities: { name: string; x: number; y: number }[];
};
export type Case = { evidence: Evidence; findings: Findings; opened: number };
export type Chapter = AnyChapter<Case>;

export const newCase = (evidence: Evidence): Case => ({
  evidence,
  findings: {
    clockErrors: null,
    plugWrong: null,
    calls: 0,
    calledLate: false,
    calledFine: false,
    mapWrong: null,
    days: null,
    stamps: {},
    accusation: { missing: '', effect: '', clocks: '' },
    hints: 0,
    seconds: 0,
  },
  opened: performance.now(),
});

export const loadEvidence = async (): Promise<Evidence> => {
  const answer = await fetch('./data/europe.json');
  if (!answer.ok) throw new Error(`europe.json: ${answer.status}`);
  return answer.json();
};

export const ENTSOE = {
  march6:
    'https://www.entsoe.eu/news/2018/03/06/press-release-continuing-frequency-deviation-in-the-continental-european-power-system-originating-in-serbia-kosovo-political-solution-urgently-needed-in-addition-to-technical/',
  march8:
    'https://www.entsoe.eu/news/2018/03/08/deviations-affecting-frequency-in-continental-europe-have-ceased-entso-e-working-on-step-2/',
  april3:
    'https://www.entsoe.eu/news/2018/04/03/frequency-deviations-continental-european-tsos-have-restored-the-situation-to-normal/',
};
