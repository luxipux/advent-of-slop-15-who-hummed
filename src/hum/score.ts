// The points of case 1. No DOM in here.
import { type Line, type Score, stampPoints, tally, type Verdict } from '../score.ts';

export type SuspectId = 'quake' | 'volcano' | 'bomb' | 'machine' | 'water' | 'landslide';

export const TRUTH: Record<SuspectId, Verdict> = {
  quake: 'confirmed',
  volcano: 'confirmed',
  bomb: 'confirmed',
  machine: 'confirmed',
  water: 'disproved',
  landslide: 'disproved',
};
export const ANSWER = { where: 'dickson', starter: 'landslide', singer: 'water' } as const;

export type Findings = {
  /** Hours between the reader's mark and the real start of the hum; null when skipped. */
  onsetErrorH: number | null;
  circles: number;
  pinErrorKm: number | null;
  stamps: Partial<Record<SuspectId, Verdict>>;
  glacier: boolean;
  water: boolean;
  wrongTaps: number;
  accusation: { where: string; starter: string; singer: string };
  hints: number;
  seconds: number;
};

const clamp = (v: number): number => Math.min(1, Math.max(0, v));

export const listenPoints = (errorH: number | null): number =>
  errorH === null ? 0 : errorH <= 6 ? 10 : errorH <= 18 ? 6 : 2;

/** Eight points for using the circles, seventeen for the place. Anything within 250 km is as good as it gets. */
export const locatePoints = (circles: number, errorKm: number | null): number =>
  Math.round((Math.min(circles, 4) / 4) * 8 + (errorKm === null ? 0 : 17 * clamp(1 - (errorKm - 250) / 1000)));

/** Three wrong taps are free. Careful looking is the job. */
export const photoPoints = (glacier: boolean, water: boolean, wrongTaps: number): number => {
  const found = (glacier ? 11 : 0) + (water ? 4 : 0);
  return found === 0 ? 0 : Math.max(3, found - Math.max(0, wrongTaps - 3));
};

export const accusationPoints = ({ where, starter, singer }: Findings['accusation']): number =>
  (where === ANSWER.where ? 6 : 0) + (starter === ANSWER.starter ? 6 : 0) + (singer === ANSWER.singer ? 8 : 0);

export const score = (f: Findings): Score => {
  const lines: Line[] = [
    { label: 'Heard the start', got: listenPoints(f.onsetErrorH), of: 10 },
    { label: 'Drew the circles', got: locatePoints(f.circles, f.pinErrorKm), of: 25 },
    { label: 'Checked the alibis', got: stampPoints(TRUTH, f.stamps), of: 30 },
    { label: 'Read the photographs', got: photoPoints(f.glacier, f.water, f.wrongTaps), of: 15 },
  ];
  return tally(lines, accusationPoints(f.accusation), f.hints, f.seconds, 'Trainee with a good ear');
};
