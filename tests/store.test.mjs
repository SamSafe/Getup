import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { availabilitySchema } from '../lib/availability.ts';
import { photoSchema } from '../lib/garments.ts';
import { outfitSchema } from '../lib/outfits.ts';
import { File } from './native.mjs';

// A closet written by the first release, opened by the current code.
const folder = process.env.GETUP_TEST_FOLDER = mkdtempSync(join(tmpdir(), 'getup-store-'));
const shirt = 'a'.repeat(32), jeans = 'b'.repeat(32);
const photo = id => join(folder, 'garments', id + '.jpg');
mkdirSync(join(folder, 'garments'));
for (const id of [shirt, jeans]) writeFileSync(photo(id), id);
const old = new DatabaseSync(join(folder, 'personal-closet.db'));
old.exec(`CREATE TABLE garments (id TEXT PRIMARY KEY NOT NULL, category TEXT NOT NULL CHECK
  (category IN ('Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Headwear', 'Accessories')))`);
old.exec(outfitSchema.replace('AUTOINCREMENT', ''));
old.exec(availabilitySchema);
old.exec(photoSchema);
old.exec(`INSERT INTO garments VALUES ('${shirt}','Tops'), ('${jeans}','Bottoms');
  INSERT INTO outfits VALUES (1,'Office'), (2,'Dinner');
  INSERT INTO outfit_slots VALUES (1,'Tops','${shirt}'), (1,'Bottoms','${jeans}'), (2,'Tops','${shirt}');
  INSERT INTO draft_slots VALUES ('Tops','${shirt}');
  INSERT INTO garment_absences VALUES ('${shirt}','In wash');`);
old.close();
const closet = await import('../lib/closet.ts');

const source = join(folder, 'source.jpg');
writeFileSync(source, 'photo');
const add = (category, name = '') => closet.saveGarment(new File(source), category, name);
const look = id => closet.personalLooks().find(item => item.id === id);
const worn = () => closet.readDraft().map(slot => slot.category).sort();

test('a closet from the first release keeps its clothes, outfits, draft and laundry', () => {
  assert.deepEqual(closet.listGarments(), [
    {id: jeans, category: 'Bottoms', name: '', status: 'Available'},
    {id: shirt, category: 'Tops', name: '', status: 'In wash'}]);
  assert.deepEqual(closet.personalLooks().map(item => [item.name, item.slots.length, item.blockers.length]),
    [['Dinner', 1, 1], ['Office', 2, 1]]);
  assert.deepEqual(worn(), ['Tops']);
  assert.ok(existsSync(photo(shirt)));
});

test('a dress and separates replace each other', () => {
  const dress = add('Dresses', ' Red dress ');
  assert.equal(dress.name, 'Red dress');
  assert.deepEqual(worn(), ['Dresses']);
  closet.wearGarment({category: 'Bottoms', id: jeans});
  assert.deepEqual(worn(), ['Bottoms']);
  closet.deleteGarment(dress.id);
  assert.ok(!existsSync(photo(dress.id)));
});

test('the id of a deleted outfit is never reused', () => {
  const id = closet.savePersonalLook();
  assert.equal(look(id).name, 'Outfit ' + id);
  closet.renameLook(id, ' Weekend ');
  assert.equal(look(id).name, 'Weekend');
  closet.deleteLook(id);
  assert.equal(look(id), undefined);
  assert.equal(closet.savePersonalLook('Again'), id + 1);
  closet.deleteLook(id + 1);
});

test('a garment in a saved outfit cannot be deleted', () => {
  assert.deepEqual(closet.outfitsUsing(shirt), ['Dinner', 'Office']);
  assert.throws(() => closet.deleteGarment(shirt));
  assert.ok(existsSync(photo(shirt)));
  assert.equal(look(1).slots.length, 2);
});

test('changing a type updates saved outfits unless the new place is taken', () => {
  assert.deepEqual(closet.changeCategory(shirt, 'Dresses'), ['Office']);
  assert.deepEqual(look(2).slots, [{category: 'Tops', id: shirt}]);
  closet.replaceDraft([{category: 'Tops', id: shirt}]);
  assert.deepEqual(closet.changeCategory(shirt, 'Outerwear'), []);
  assert.deepEqual(look(2).slots, [{category: 'Outerwear', id: shirt}]);
  assert.deepEqual(worn(), []);
});

test('an outfit is not saved when it is empty or a piece is unavailable', () => {
  const before = closet.personalLooks().length;
  closet.replaceDraft([]);
  assert.throws(() => closet.savePersonalLook());
  assert.throws(() => closet.saveAvailableLook('', [{category: 'Outerwear', id: shirt}]));
  assert.equal(closet.personalLooks().length, before);
});

test('a cut-out keeps its transparency and survives a restart next to older photos', async () => {
  const cutout = join(folder, 'cutout.png');
  writeFileSync(cutout, 'cut');
  const hat = closet.saveGarment(new File(cutout), 'Headwear', '');
  closet.repairPhoto(jeans, new File(cutout));
  const stray = join(folder, 'garments', 'c'.repeat(32) + '.png');
  writeFileSync(stray, 'left by an interrupted save');
  const reopened = await import('../lib/closet.ts?restart');
  reopened.listGarments();
  for (const id of [hat.id, jeans]) {
    assert.equal(reopened.garmentUri(id), closet.garmentUri(id));
    assert.ok(reopened.isCutout(reopened.garmentUri(id)));
    assert.ok(existsSync(reopened.garmentUri(id)));
  }
  assert.ok(!reopened.isCutout(reopened.garmentUri(shirt)));
  assert.ok(existsSync(photo(shirt)));
  assert.ok(!existsSync(stray));
  assert.ok(!existsSync(photo(jeans)));
  reopened.repairPhoto(jeans, new File(source));
  assert.ok(!reopened.isCutout(reopened.garmentUri(jeans)));
  reopened.deleteGarment(hat.id);
  assert.ok(!existsSync(closet.garmentUri(hat.id)));
});
