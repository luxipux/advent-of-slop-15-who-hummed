// The rank for all three cases together. No DOM in here.
export type Kept = { total: number; title: string; solved: boolean };

/** The better of two results: a solved case beats an unsolved one, then the points decide. */
export const better = (a: Kept | undefined, b: Kept): Kept =>
  a && (a.solved !== b.solved ? a.solved : a.total >= b.total) ? a : b;

/** Null until all three cases are solved. */
export const rank = (results: (Kept | undefined)[]): { total: number; title: string } | null => {
  if (results.length !== 3 || !results.every((r) => r?.solved)) return null;
  const total = results.reduce((sum, r) => sum + (r?.total ?? 0), 0);
  return { total, title: total >= 270 ? 'Chief inspector' : total >= 225 ? 'Inspector' : 'Constable' };
};
