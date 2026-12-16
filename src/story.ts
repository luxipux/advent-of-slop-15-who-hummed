// What a case is made of. main.ts runs any of the three the same way.
import type { Score } from './score';

export type Basics = {
  findings: { hints: number; seconds: number };
  /** When the reader opened the folder (performance.now). */
  opened: number;
};

/** A chapter fills its sheet, calls `next` when its task is done, and returns what to do on leaving it. */
export type Chapter<C extends Basics> = (sheet: HTMLElement, file: C, next: () => void) => () => void;

/** The last screen of a case. */
export type Report = {
  score: Score;
  headline: string;
  art: (Node | string)[];
  corrections: string[];
  extra?: HTMLElement;
  stop?: () => void;
};

export type StoryId = 'hum' | 'minutes' | 'island';

export type Story<C extends Basics, Evidence> = {
  id: StoryId;
  name: string;
  /** One sentence on the folder. */
  pitch: string;
  /** The drawing on the folder. */
  emblem: () => SVGSVGElement;
  tabs: string[];
  /** One for each tab, then the film. */
  chapters: Chapter<C>[];
  cover: { lead: string; text: string[]; button: string; small: string };
  load: () => Promise<Evidence>;
  open: (evidence: Evidence) => C;
  report: (file: C) => Report;
  evidence: () => (Node | string)[];
};
