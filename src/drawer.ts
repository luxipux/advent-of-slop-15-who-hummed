// The drawer where finished cases are kept: the best result of each, in this browser only.
import { better, type Kept } from './rank';
import type { StoryId } from './story';

const KEY = 'public-detective';
export type Drawer = Partial<Record<StoryId, Kept>>;

// Without storage (private windows, strict settings) results last until the page is closed.
let memory: Drawer = {};

export const look = (): Drawer => {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return typeof kept === 'object' && kept !== null ? { ...(kept as Drawer), ...memory } : memory;
  } catch {
    return memory;
  }
};

export const keep = (id: StoryId, result: Kept): void => {
  memory = { ...look(), [id]: better(look()[id], result) };
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // kept in memory only
  }
};
