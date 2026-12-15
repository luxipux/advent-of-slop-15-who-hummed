// What the reader has found out so far, and what every chapter gets to work with.
import type { Evidence } from './data';
import type { LatLon } from './geo';
import type { Findings } from './score';

export type Case = {
  evidence: Evidence;
  findings: Findings;
  pin: LatLon | null;
  start: number;
  opened: number;
};

/** A chapter fills its sheet, calls `next` when its task is done, and returns what to do on leaving it. */
export type Chapter = (sheet: HTMLElement, file: Case, next: () => void) => () => void;

export const newCase = (evidence: Evidence): Case => ({
  evidence,
  findings: {
    onsetErrorH: null,
    circles: 0,
    pinErrorKm: null,
    stamps: {},
    glacier: false,
    water: false,
    wrongTaps: 0,
    accusation: { where: '', starter: '', singer: '' },
    hints: 0,
    seconds: 0,
  },
  pin: null,
  start: 0,
  opened: performance.now(),
});
