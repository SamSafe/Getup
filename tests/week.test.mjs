import test from 'node:test';
import assert from 'node:assert/strict';
import { initial } from '../lib/sample.ts';
import { daysOfWeek, dateKey, assignDay, forgetOutfit, lastWorn, planDay, suggestions, wearOn } from '../lib/week.ts';

test('Sunday is the last day of the week including across years', () => {
  const anchor = new Date(2027,0,3);
  const days = daysOfWeek(anchor).map(dateKey);
  assert.equal(days[0], '2026-12-28');
  assert.equal(days[6], '2027-01-03');
  assert.equal(dateKey(daysOfWeek(anchor,1)[0]), '2027-01-04');
});
test('local dates survive daylight-saving weekends', () => {
  const keys = daysOfWeek(new Date(2026,2,8)).map(dateKey);
  assert.equal(new Set(keys).size, 7);
  assert.equal(keys[6], '2026-03-08');
});
test('replace and clear affect only the selected date', () => {
  const first = assignDay({}, '2026-11-25', 1);
  const second = assignDay(first, '2026-11-26', 1);
  const replaced = assignDay(second, '2026-11-25', 2);
  assert.deepEqual(assignDay(replaced, '2026-11-26', null), {'2026-11-25':2});
  assert.equal(second['2026-11-25'], 1);
});

test('replanning or deleting an outfit clears the days that say it was worn', () => {
  const start = wearOn(wearOn(initial(), '2026-11-25', 'personal:1'), '2026-11-27', 'personal:1');
  assert.equal(lastWorn(start, 'personal:1'), '2026-11-27');
  const replanned = planDay(start, '2026-11-27', 'personal:2');
  assert.equal(lastWorn(replanned, 'personal:1'), '2026-11-25');
  const forgotten = forgetOutfit(replanned, 'personal:1');
  assert.deepEqual([forgotten.days, forgotten.worn], [{'2026-11-27':'personal:2'}, {}]);
});

test('suggestions skip blocked outfits and start with the one unworn longest', () => {
  const look = (id, blockers = []) => ({id, name:'', blockers, slots:[{category:'Tops', id:'tee'}]});
  let state = wearOn(initial(), '2026-11-25', 'personal:1');
  state = wearOn(state, '2026-11-20', 'personal:2');
  const looks = [look(1), look(2), look(3), look(4, [{category:'Tops', name:'', status:'Away'}])];
  assert.deepEqual(suggestions(state, looks).map(item => item.id), [3, 2, 1]);
});
