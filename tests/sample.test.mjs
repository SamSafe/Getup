import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, restore, salvage } from '../lib/sample.ts';

const looks = [{id:1, name:'Office', top:'shirt'}];

test('missing storage starts fresh; unreadable or newer records fail visibly', () => {
  assert.deepEqual(restore(null), initial());
  for (const raw of ['{','{"version":2}', JSON.stringify({...initial(),days:{'2026-11-25':1}}),
    JSON.stringify({...initial(),version:3}), JSON.stringify({...initial(),worn:{'2026-11-25':1}})]) {
    assert.throws(() => restore(raw));
  }
});

test('legacy plans and personal outfits with overlapping ids survive a restart', () => {
  const old = {...initial(), looks, version: 1, days: {'2026-11-25':1}};
  const migrated = restore(JSON.stringify(old));
  assert.equal(migrated.version, 2);
  assert.equal(migrated.days['2026-11-25'], 1);
  const updated = {...migrated, days:{...migrated.days, '2026-11-26':'personal:1'}, worn:{'2026-11-26':'personal:1'}};
  assert.deepEqual(restore(JSON.stringify(updated)), updated);
  for (const id of ['personal:1x','personal:0',-1]) {
    assert.throws(() => restore(JSON.stringify({...updated,days:{'2026-11-26':id}})));
  }
});

test('repairing an unreadable planner keeps the days that still make sense', () => {
  const broken = {...initial(), looks, base:'Robot',
    days:{'2026-11-25':1, '2026-11-26':'personal:4', '2026-11-27':null, tomorrow:'personal:4'}, worn:'no'};
  assert.throws(() => restore(JSON.stringify(broken)));
  const repaired = salvage(JSON.stringify(broken));
  assert.deepEqual(repaired.days, {'2026-11-25':1, '2026-11-26':'personal:4'});
  assert.deepEqual(restore(JSON.stringify(repaired)), repaired);
  for (const raw of ['{', 'null', '[]']) assert.deepEqual(restore(JSON.stringify(salvage(raw))).days, {});
});
