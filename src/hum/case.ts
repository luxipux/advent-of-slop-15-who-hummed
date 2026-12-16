// What the reader has found out so far, and what every chapter gets to work with.
import type { Chapter as AnyChapter } from '../story';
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

export type Chapter = AnyChapter<Case>;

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
