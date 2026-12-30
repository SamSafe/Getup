import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { availabilitySchema, blockerText, closetInventory, groupLooks, lookAvailability, markAbsent, markAvailable } from '../lib/availability.ts';
import { createCloset, migrations } from '../lib/garments.ts';
import { insertAvailableSlot, outfitSchema } from '../lib/outfits.ts';

test('existing outfits reflect shared laundry and independent blockers', t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(createCloset);
  db.exec(outfitSchema);
  db.exec(migrations[0]);
  db.exec(`INSERT INTO garments VALUES ('shirt','Tops','Navy shirt'), ('boots','Shoes','');
    INSERT INTO outfits VALUES (1,'Office'), (2,'Dinner');
    INSERT INTO outfit_slots VALUES (1,'Tops','shirt'), (2,'Tops','shirt'), (2,'Shoes','boots');`);
  db.exec(availabilitySchema);
  db.exec(availabilitySchema);
  assert.deepEqual(db.prepare(closetInventory).all().map(g => g.status), ['Available','Available']);
  const blockers = () => groupLooks(db.prepare(lookAvailability).all()).map(look => look.blockers);
  db.prepare(markAbsent).run('shirt', 'In wash');
  db.prepare(markAbsent).run('boots', 'Away');
  assert.deepEqual(blockers(), [[{category:'Shoes',name:'',status:'Away'}, {category:'Tops',name:'Navy shirt',status:'In wash'}],
    [{category:'Tops',name:'Navy shirt',status:'In wash'}]]);
  assert.equal(blockerText(blockers()[0]), 'Shoes · away, Navy shirt · in wash');
  db.prepare(markAvailable).run('shirt');
  const [dinner, office] = groupLooks(db.prepare(lookAvailability).all());
  assert.deepEqual(dinner.slots, [{category:'Shoes',id:'boots'}, {category:'Tops',id:'shirt'}]);
  assert.deepEqual(office.slots, [{category:'Tops',id:'shirt'}]);
  assert.deepEqual(blockers(), [[{category:'Shoes',name:'',status:'Away'}], []]);
  db.prepare(markAbsent).run('boots','In wash');
  assert.deepEqual(blockers()[0], [{category:'Shoes',name:'',status:'In wash'}]);
});

test('a replacement must be available and fit the slot, and the source outfit keeps its shirt', t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(createCloset);
  db.exec(outfitSchema);
  db.exec(availabilitySchema);
  db.exec(`INSERT INTO garments VALUES ('shirt','Tops'), ('tee','Tops'), ('jeans','Bottoms');
    INSERT INTO outfits VALUES (1,'Office'), (2,'Alternate');
    INSERT INTO outfit_slots VALUES (1,'Tops','shirt');`);
  db.prepare(markAbsent).run('shirt', 'In wash');
  const insert = db.prepare(insertAvailableSlot);
  assert.equal(insert.run(2, 'Tops', 'shirt').changes, 0);
  assert.equal(insert.run(2, 'Tops', 'jeans').changes, 0);
  assert.equal(insert.run(2, 'Tops', 'tee').changes, 1);
  assert.deepEqual(db.prepare('SELECT garment_id FROM outfit_slots ORDER BY outfit_id').all()
    .map(row => row.garment_id), ['shirt', 'tee']);
});
