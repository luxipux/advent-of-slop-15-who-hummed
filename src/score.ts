// The points every case shares: four fifths for the investigation, one fifth for the accusation. No DOM in here.
export type Verdict = 'confirmed' | 'disproved';
export type Line = { label: string; got: number; of: number };
export type Score = {
  lines: Line[];
  detective: number;
  accusation: number;
  bonus: number;
  total: number;
  solved: boolean;
  title: string;
};

/** Five points for every stamp that matches the truth. */
export const stampPoints = <Id extends string>(truth: Record<Id, Verdict>, stamps: Partial<Record<Id, Verdict>>): number =>
  5 * (Object.keys(truth) as Id[]).filter((id) => stamps[id] === truth[id]).length;

/** Points for the first, second, third... try. */
export const tryPoints = (wrong: number | null, steps: number[]): number => (wrong === null ? 0 : (steps[wrong] ?? steps.at(-1) ?? 0));

export const tally = (lines: Line[], accusation: number, hints: number, seconds: number, trainee: string): Score => {
  const detective = lines.reduce((sum, l) => sum + l.got, 0);
  const bonus = (hints === 0 ? 3 : 0) + (seconds <= 360 ? 2 : 0);
  const solved = accusation === 20;
  const title =
    solved && detective >= 68
      ? 'Chief detective'
      : detective >= 48
        ? 'Field detective'
        : accusation >= 14
          ? 'Lucky guesser'
          : trainee;
  return { lines, detective, accusation, bonus, total: Math.min(100, detective + accusation + bonus), solved, title };
};

export const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
