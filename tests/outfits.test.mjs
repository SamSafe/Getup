import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloset } from '../lib/garments.ts';
import { outfitSchema, wearSlot, snapshotSlots, loadSlots } from '../lib/outfits.ts';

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
