// Case 3: the shipped depths have to prove the point, and the chain of copies has to end at one report.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cellAt, COPIED_FROM, echoSeconds, inOutline, kmBetween, OLDEST, OUTLINE, type PackedGrid, type PaperId, partOf, SHEETS, SPOT, unpack } from '../src/island/model.ts';
import { ANSWER, depthPoints, type Findings, score, TRUTH } from '../src/island/score.ts';

const file = JSON.parse(readFileSync(new URL('../public/data/island.json', import.meta.url), 'utf8')) as { depth: PackedGrid };
const grid = unpack(file.depth);
const cells = Array.from({ length: grid.rows * grid.cols }, (_, i) => ({
  i,
  at: { lat: grid.north - Math.floor(i / grid.cols) * grid.step, lon: grid.west + (i % grid.cols) * grid.step },
}));
const inside = cells.filter(({ at }) => inOutline(at));

const perfect: Findings = {
  sheetWrong: 0, sounded: ['north', 'middle', 'south', 'outside'], depthWrong: 0, stamps: TRUTH, firstWrong: 0, witnessWrong: 0,
  accusation: ANSWER, hints: 0, seconds: 200,
};

test('the grid unpacks to its own size and finds its own cells', () => {
  assert.equal(grid.now.length, grid.rows * grid.cols);
  assert.equal(grid.old.length, grid.now.length);
  assert.equal(grid.measured.length, grid.now.length);
  for (const { i, at } of cells) assert.equal(cellAt(grid, at), i);
});

test('no land in the outline: the sea is at least 1.4 km deep there, the old grid had an island', () => {
  assert.ok(inside.length > 20);
  for (const { i } of inside) assert.ok((grid.now[i] ?? 0) < -1400);
  assert.ok(inside.some(({ i }) => (grid.old[i] ?? -1) > 0));
  assert.ok(inside.filter(({ i }) => grid.measured[i]).length > inside.length / 2);
});

test('the outline is about 25 km by 5 km', () => {
  const tall = kmBetween({ lat: OUTLINE.north, lon: SPOT.lon }, { lat: OUTLINE.south, lon: SPOT.lon });
  const wide = kmBetween({ lat: SPOT.lat, lon: OUTLINE.west }, { lat: SPOT.lat, lon: OUTLINE.east });
  assert.ok(Math.abs(tall - 24) < 2 && Math.abs(wide - 5) < 1, `${tall} × ${wide}`);
  assert.equal(partOf(SPOT), 'middle');
  assert.equal(partOf({ lat: -19, lon: 160.5 }), 'outside');
  assert.ok(Math.abs(echoSeconds(1500) - 2) < 1e-9);
});

test('every map with the island goes back to the Velocity', () => {
  const origins = (id: PaperId): PaperId[] => (COPIED_FROM[id].length ? COPIED_FROM[id].flatMap(origins) : [id]);
  for (const id of ['web', 'heat', 'grid', 'chart', 'directory'] as const) assert.deepEqual([...new Set(origins(id))], ['velocity']);
  assert.equal(OLDEST, 'behr');
  assert.ok(SHEETS.every((s, i) => i === 0 || s.year > (SHEETS[i - 1]?.year ?? 0)));
});

test('points: soundings in different places count, the same place twice does not', () => {
  assert.equal(depthPoints(['middle', 'middle', 'middle'], null), 3);
  const best = score(perfect);
  assert.deepEqual([best.detective, best.accusation, best.total, best.title], [80, 20, 100, 'Chief detective']);
  const guess = score({ ...perfect, sheetWrong: null, sounded: [], depthWrong: null, stamps: {}, firstWrong: null, witnessWrong: null });
  assert.equal(guess.title, 'Lucky guesser');
  assert.ok(guess.total <= 25);
});
