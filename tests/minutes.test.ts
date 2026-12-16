// Case 2: the delay has to follow from the published averages, and guessing must not pay.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CEASED, CITIES, dateText, isLate, lateAt, lostSeconds, NOMINAL, REPORT, RESTORED, SLOW, span } from '../src/minutes/model.ts';
import { daysPoints, type Findings, score, TRUTH } from '../src/minutes/score.ts';

const perfect: Findings = {
  clockErrors: 0, plugWrong: 0, calls: 6, calledLate: true, calledFine: true, mapWrong: 0, days: REPORT, stamps: TRUTH,
  accusation: { missing: 'energy', effect: 'slow', clocks: 'count' }, hints: 0, seconds: 200,
};

test('49.996 Hz from mid-January makes "close to six minutes" on 6 March', () => {
  assert.equal(dateText(REPORT), '6 March');
  const late = lateAt(REPORT);
  assert.ok(late > 330 && late < 360, `${late} s`);
  assert.equal(span(late), '5 min 46 s');
  assert.ok(Math.abs(lostSeconds(1) - 6.912) < 1e-6);
  assert.ok(Math.abs(1 / (NOMINAL - SLOW) - 250) < 1e-6);
});

test('the clocks are worst when the deviation ends and right again by 3 April', () => {
  assert.equal(dateText(CEASED), '8 March');
  assert.equal(dateText(RESTORED), '3 April');
  for (let day = 0; day <= RESTORED; day++) assert.ok(lateAt(day) <= lateAt(CEASED));
  assert.ok(lateAt(RESTORED) < 5);
});

test('every city on the shipped map has a grid, and the sea splits Denmark', () => {
  const map = JSON.parse(readFileSync(new URL('../public/data/europe.json', import.meta.url), 'utf8')) as { cities: { name: string }[] };
  assert.deepEqual(map.cities.map((c) => c.name).sort(), Object.keys(CITIES).sort());
  assert.ok(isLate('Aarhus') && !isLate('Copenhagen'));
});

test('points: full marks for the investigation, few for a lucky accusation', () => {
  const best = score(perfect);
  assert.deepEqual([best.detective, best.accusation, best.total, best.title], [80, 20, 100, 'Chief detective']);
  const guess = score({ ...perfect, clockErrors: null, plugWrong: null, calls: 0, calledLate: false, calledFine: false, mapWrong: null, days: null, stamps: {} });
  assert.equal(guess.title, 'Lucky guesser');
  assert.ok(guess.total <= 25);
});

test('a start date within a week is right, a month off is not', () => {
  assert.equal(daysPoints(REPORT - 7), 20);
  assert.equal(daysPoints(REPORT + 30), 2);
  assert.equal(daysPoints(null), 0);
});
