import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloset } from '../lib/garments.ts';
import { samePieces, shuffleOutfit, outfitSchema, wearSlot, snapshotSlots, loadSlots } from '../lib/outfits.ts';

test('swapping a slot preserves other garments and leaves the saved outfit intact', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec('PRAGMA foreign_keys=ON');
    db.exec(createCloset);
    db.exec(outfitSchema);
    const insert = db.prepare('INSERT INTO garments VALUES (?,?)');
    for (const [id,type] of [['tee','Tops'],['shirt','Tops'],['jeans','Bottoms']]) insert.run(id,type);
    const wear = db.prepare(wearSlot);
    wear.run('Tops','tee');
    wear.run('Bottoms','jeans');
    assert.throws(() => wear.run('Shoes','tee'));
    db.exec("INSERT INTO outfits(name) VALUES ('Office')");
    db.prepare(snapshotSlots).run(1);
    wear.run('Tops','shirt');
    const read = () => db.prepare('SELECT garment_id FROM draft_slots ORDER BY category').all().map(s=>s.garment_id);
    assert.deepEqual(read(), ['jeans','shirt']);
    db.exec('DELETE FROM draft_slots');
    db.prepare(loadSlots).run(1);
    assert.deepEqual(read(), ['jeans','tee']);
  } finally { db.close(); }
});

test('the planning shortcut matches the saved combination regardless of slot order', () => {
  const top = {category:'Tops', id:'shirt'};
  const shoes = {category:'Shoes', id:'boots'};
  assert.equal(samePieces([top, shoes], [shoes, top]), true);
  assert.equal(samePieces([top], [top, shoes]), false);
  assert.equal(samePieces([top], [{...top, id:'tee'}]), false);
});

test('shuffling uses available pieces and keeps layers in place', () => {
  const items = [['tee','Tops','In wash'], ['shirt','Tops','Available'], ['jeans','Bottoms','Available'],
    ['gown','Dresses','Available']].map(([id, category, status]) => ({id, category, status, name:''}));
  const coat = {category:'Outerwear', id:'coat'};
  assert.deepEqual(shuffleOutfit(items, [coat, {category:'Dresses', id:'gown'}], false, () => 0),
    [{category:'Tops', id:'shirt'}, {category:'Bottoms', id:'jeans'}, coat]);
  assert.deepEqual(shuffleOutfit(items, [coat, {category:'Tops', id:'shirt'}], true, () => 0),
    [{category:'Dresses', id:'gown'}, coat]);
});
