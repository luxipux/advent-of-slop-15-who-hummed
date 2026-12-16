import assert from 'node:assert/strict';
import { test } from 'node:test';
import { better, type Kept, rank } from '../src/rank.ts';

const kept = (total: number, solved = true): Kept => ({ total, title: '', solved });

test('no rank before all three cases are solved', () => {
  assert.equal(rank([kept(100), kept(100), undefined]), null);
  assert.equal(rank([kept(100), kept(100), kept(90, false)]), null);
});

test('the rank follows the sum', () => {
  assert.deepEqual(rank([kept(90), kept(90), kept(90)]), { total: 270, title: 'Chief inspector' });
  assert.equal(rank([kept(89), kept(90), kept(90)])?.title, 'Inspector');
  assert.equal(rank([kept(50), kept(60), kept(70)])?.title, 'Constable');
});

test('a replay never makes the drawer worse', () => {
  assert.equal(better(kept(70), kept(60)).total, 70);
  assert.equal(better(kept(60), kept(70)).total, 70);
  assert.equal(better(kept(50), kept(75, false)).total, 50);
  assert.equal(better(undefined, kept(10, false)).total, 10);
});
