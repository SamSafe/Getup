import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, restore, saveLook } from '../lib/sample.ts';

test('saved combinations survive draft edits and a restart', () => {
  const first = saveLook(initial(), ' Office ');
  const second = saveLook({...first, top:'tee'}, '');
  assert.deepEqual(restore(JSON.stringify(second)).looks, [
    {id:1, name:'Office', top:'shirt'}, {id:2, name:'Forest tee', top:'tee'}
  ]);
  assert.equal(first.looks.length, 1);
});
test('missing storage starts fresh; unreadable or newer records fail visibly', () => {
  assert.deepEqual(restore(null), initial());
  for (const raw of ['{','{"version":2}', JSON.stringify({...initial(),days:{'2026-11-25':1}})]) {
    assert.throws(() => restore(raw));
  }
});
