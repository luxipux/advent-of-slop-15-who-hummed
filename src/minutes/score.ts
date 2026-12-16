// The points of case 2. No DOM in here.
import { type Score, stampPoints, tally, tryPoints, type Verdict } from '../score.ts';
import { REPORT } from './model.ts';

export type SuspectId = 'hackers' | 'summer' | 'batch' | 'moon' | 'grid';
export const TRUTH: Record<SuspectId, Verdict> = {
  hackers: 'confirmed',
  summer: 'confirmed',
  batch: 'confirmed',
  moon: 'confirmed',
  grid: 'disproved',
};
export const ANSWER = { missing: 'energy', effect: 'slow', clocks: 'count' } as const;

export type Findings = {
  /** Clocks put in the wrong group; null until checked. */
  clockErrors: number | null;
  /** Wrong answers before the right one; null when never solved. */
  plugWrong: number | null;
  calls: number;
  calledLate: boolean;
  calledFine: boolean;
  mapWrong: number | null;
  /** Days between the reader's start date and 6 March; null when skipped. */
  days: number | null;
  stamps: Partial<Record<SuspectId, Verdict>>;
  accusation: { missing: string; effect: string; clocks: string };
  hints: number;
  seconds: number;
};

export const clockPoints = (errors: number | null, wrong: number | null): number =>
  (errors === null ? 0 : Math.max(0, 8 - errors * 3)) + tryPoints(wrong, [7, 3, 1]);

/** Eight points for asking around on both sides of the border, twelve for the conclusion. */
export const mapPoints = ({ calls, calledLate, calledFine, mapWrong }: Findings): number =>
  Math.min(6, calls) + (calledLate && calledFine ? 2 : 0) + tryPoints(mapWrong, [12, 6, 2]);

/** "Close to six minutes" and "mid-January" are soft words, so a week either way is fine. */
export const daysPoints = (days: number | null): number => {
  if (days === null) return 0;
  const off = Math.abs(days - REPORT);
  return off <= 7 ? 20 : off <= 13 ? 13 : off <= 22 ? 7 : 2;
};

export const accusationPoints = ({ missing, effect, clocks }: Findings['accusation']): number =>
  (missing === ANSWER.missing ? 6 : 0) + (effect === ANSWER.effect ? 7 : 0) + (clocks === ANSWER.clocks ? 7 : 0);

export const score = (f: Findings): Score =>
  tally(
    [
      { label: 'Compared the clocks', got: clockPoints(f.clockErrors, f.plugWrong), of: 15 },
      { label: 'Asked around Europe', got: mapPoints(f), of: 20 },
      { label: 'Found the first day', got: daysPoints(f.days), of: 20 },
      { label: 'Checked the alibis', got: stampPoints(TRUTH, f.stamps), of: 25 },
    ],
    accusationPoints(f.accusation),
    f.hints,
    f.seconds,
    'Trainee, slightly late',
  );
