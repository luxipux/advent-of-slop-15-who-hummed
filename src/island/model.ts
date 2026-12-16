// Case 3 in numbers: where the island was drawn, how deep the sea is there, and who copied whom. No DOM in here.
export type LatLon = { lat: number; lon: number };

/** The outline: 19°07' to 19°20' S around 159°56' E (a directory of 1879 and the world grid of 2008). */
export const OUTLINE = { north: -19.1167, south: -19.3333, west: 159.905, east: 159.955 };
export const SPOT: LatLon = { lat: -19.225, lon: 159.93 };

/** The map sheets of data-prep/island.py: one unit is one minute of latitude. */
export const toSheet = ({ lat, lon }: LatLon): [number, number] => [(lon - 156) * 60 * 0.9397, (-16.6 - lat) * 60];

export const kmBetween = (a: LatLon, b: LatLon): number =>
  Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180)) * 111.2;

/** The outline as an oval. `slack` widens it, in degrees. */
export const inOutline = ({ lat, lon }: LatLon, slack = 0): boolean => {
  const tall = (OUTLINE.north - OUTLINE.south) / 2 + slack;
  const wide = (OUTLINE.east - OUTLINE.west) / 2 + slack;
  return ((lat - SPOT.lat) / tall) ** 2 + ((lon - SPOT.lon) / wide) ** 2 <= 1;
};

export type Part = 'north' | 'middle' | 'south' | 'outside';
export const partOf = (at: LatLon): Part => {
  if (!inOutline(at, 0.005)) return 'outside';
  const third = (OUTLINE.north - OUTLINE.south) / 3;
  return at.lat > OUTLINE.north - third ? 'north' : at.lat < OUTLINE.south + third ? 'south' : 'middle';
};

/** A depth grid, north row first, west column first. Heights in metres, below zero is under water. */
export type Grid = {
  rows: number;
  cols: number;
  north: number;
  west: number;
  step: number;
  old: Int16Array;
  now: Int16Array;
  measured: Uint8Array;
};
export const cellAt = (g: Grid, { lat, lon }: LatLon): number => {
  const row = Math.min(g.rows - 1, Math.max(0, Math.round((g.north - lat) / g.step)));
  const col = Math.min(g.cols - 1, Math.max(0, Math.round((lon - g.west) / g.step)));
  return row * g.cols + col;
};

const bytes = (text: string): Uint8Array => Uint8Array.from(atob(text), (ch) => ch.charCodeAt(0));
const int16 = (text: string): Int16Array => new Int16Array(bytes(text).buffer);
export type PackedGrid = {
  rows: number;
  cols: number;
  north: number;
  west: number;
  step: number;
  gebco2008: string;
  gebco2022: string;
  measured: string;
};
export const unpack = ({ gebco2008, gebco2022, measured, ...shape }: PackedGrid): Grid => ({
  ...shape,
  old: int16(gebco2008),
  now: int16(gebco2022),
  measured: bytes(measured),
});

/** Seconds until an echo comes back: sound does about 1,500 metres a second in sea water. */
export const echoSeconds = (depth: number): number => (2 * depth) / 1500;

/** The sheets of the first chapter, oldest first. */
export const SHEETS = [
  { id: 'cook', year: 1776, island: false },
  { id: 'levasseur', year: 1875, island: false },
  { id: 'behr', year: 1888, island: true },
  { id: 'admiralty', year: 1908, island: true },
  { id: 'gone', year: 1985, island: false },
  { id: 'gebco', year: 2008, island: true },
  { id: 'web', year: 2012, island: true },
] as const;
export type SheetId = (typeof SHEETS)[number]['id'];
export const OLDEST: SheetId = SHEETS.find(({ island }) => island)!.id;

/** Who copied from whom. An empty list means: no earlier source is known. */
export type PaperId = 'web' | 'heat' | 'grid' | 'gshhs' | 'wvs' | 'chart' | 'directory' | 'velocity' | 'cook';
export const COPIED_FROM: Record<PaperId, PaperId[]> = {
  web: ['gshhs'],
  heat: ['gshhs'],
  grid: ['gshhs'],
  gshhs: ['wvs'],
  wvs: ['chart'],
  chart: ['directory', 'velocity'],
  directory: ['velocity'],
  velocity: [],
  cook: [],
};
