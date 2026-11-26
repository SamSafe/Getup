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

test('legacy plans and personal outfits with overlapping ids survive a restart', () => {
  const old = {...saveLook(initial(), 'Office'), version: 1, days: {'2026-11-25':1}};
  const migrated = restore(JSON.stringify(old));
  assert.equal(migrated.version, 2);
  assert.equal(migrated.days['2026-11-25'], 1);
  const updated = {...migrated, days:{...migrated.days, '2026-11-26':'personal:1'}};
  assert.deepEqual(restore(JSON.stringify(updated)), updated);
  for (const id of ['personal:1x','personal:0',-1]) {
    assert.throws(() => restore(JSON.stringify({...updated,days:{'2026-11-26':id}})));
  }
});
