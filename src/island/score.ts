// The points of case 3. No DOM in here.
import { type Score, stampPoints, tally, tryPoints, type Verdict } from '../score.ts';
import type { Part } from './model.ts';

export type SuspectId = 'volcano' | 'erosion' | 'trap' | 'typo' | 'copies';
export const TRUTH: Record<SuspectId, Verdict> = {
  volcano: 'confirmed',
  erosion: 'confirmed',
  trap: 'confirmed',
  typo: 'confirmed',
  copies: 'disproved',
};
export const ANSWER = { culprit: 'copies', first: 'velocity', proof: 'depth' } as const;

export type Findings = {
  /** Wrong tries before the right one; null when never solved. */
  sheetWrong: number | null;
  /** Where the reader has dropped a sounding. */
  sounded: Part[];
  depthWrong: number | null;
  stamps: Partial<Record<SuspectId, Verdict>>;
  firstWrong: number | null;
  witnessWrong: number | null;
  accusation: { culprit: string; first: string; proof: string };
  hints: number;
  seconds: number;
};

/** Three points for each end of the island, its middle, and one sounding next to it to compare. */
export const depthPoints = (sounded: Part[], wrong: number | null): number =>
  3 * new Set(sounded).size + tryPoints(wrong, [8, 3, 1]);

export const accusationPoints = ({ culprit, first, proof }: Findings['accusation']): number =>
  (culprit === ANSWER.culprit ? 8 : 0) + (first === ANSWER.first ? 6 : 0) + (proof === ANSWER.proof ? 6 : 0);

export const score = (f: Findings): Score =>
  tally(
    [
      { label: 'Compared the maps', got: tryPoints(f.sheetWrong, [15, 9, 4, 1]), of: 15 },
      { label: 'Measured the sea', got: depthPoints(f.sounded, f.depthWrong), of: 20 },
      { label: 'Checked the alibis', got: stampPoints(TRUTH, f.stamps), of: 25 },
      { label: 'Traced the copies', got: tryPoints(f.firstWrong, [12, 7, 3, 1]) + tryPoints(f.witnessWrong, [8, 4, 1]), of: 20 },
    ],
    accusationPoints(f.accusation),
    f.hints,
    f.seconds,
    'Trainee, lost at sea',
  );
