// Case 2 in numbers: how late a clock gets when it counts the beats of the grid. No DOM in here.
// The three frequencies are averages published by ENTSO-E; the curve between them is our own simple model.
export const NOMINAL = 50;
export const SLOW = 49.996;
export const FAST = 50.01;
const DAY_S = 86_400;

/** Day 0 of the model. ENTSO-E says "mid-January". */
export const START = Date.UTC(2018, 0, 15);
/** 6 March 2018: the press release that says "close to six minutes". */
export const REPORT = 50;
/** 8 March 2018: ENTSO-E confirms that the deviations have ceased. */
export const CEASED = 52;
/** 3 April 2018: the clocks are reported back on time. */
export const RESTORED = 78;

/** Seconds a clock falls behind in so many days at this frequency. */
export const lostSeconds = (days: number, hz = SLOW): number => (days * DAY_S * (NOMINAL - hz)) / NOMINAL;

/** Seconds behind on a day of the model: a steady loss, then a steady recovery. */
export const lateAt = (day: number): number =>
  day <= 0 ? 0 : day <= CEASED ? lostSeconds(day) : Math.max(0, lostSeconds(CEASED) + lostSeconds(day - CEASED, FAST));

export const dateText = (day: number): string =>
  new Date(START + Math.round(day) * DAY_S * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });

/** "5 min 46 s" */
export const span = (seconds: number): string => {
  const all = Math.round(seconds);
  return all < 60 ? `${all} s` : `${Math.floor(all / 60)} min ${all % 60} s`;
};

export type Grid = 'continental' | 'nordic' | 'britain' | 'ireland' | 'baltic';
/** Which grid each city was wired to in early 2018. East of the Great Belt, Denmark belongs to the Nordic grid. */
export const CITIES: Record<string, { country: string; grid: Grid }> = {
  Lisbon: { country: 'Portugal', grid: 'continental' },
  Zurich: { country: 'Switzerland', grid: 'continental' },
  Warsaw: { country: 'Poland', grid: 'continental' },
  Istanbul: { country: 'Türkiye', grid: 'continental' },
  Aarhus: { country: 'Denmark', grid: 'continental' },
  Copenhagen: { country: 'Denmark', grid: 'nordic' },
  London: { country: 'United Kingdom', grid: 'britain' },
  Dublin: { country: 'Ireland', grid: 'ireland' },
  Stockholm: { country: 'Sweden', grid: 'nordic' },
  Riga: { country: 'Latvia', grid: 'baltic' },
};
export const isLate = (city: string): boolean => CITIES[city]?.grid === 'continental';
