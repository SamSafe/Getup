import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { categories, closetCategory, currentPhotos, linkPhoto, photoSchema, createCloset, commitImport, wearableGarments } from '../lib/garments.ts';

test('closet rows require a supported type and a unique id', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(createCloset);
    const insert = db.prepare('INSERT INTO garments VALUES (?, ?)');
    for (const category of categories) insert.run(category, category);
    assert.throws(() => insert.run('new', 'invalid'));
    assert.throws(() => insert.run('Tops', 'Tops'));
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM garments').get().n, 6);
  } finally { db.close(); }
});

test('an interrupted copy or rejected row discards only the destination', () => {
  for (const failure of ['copy', 'record', null]) {
    const steps = [];
    const step = name => { steps.push(name); if (name === failure) throw Error(name); };
    const save = () => commitImport({
      copyPreview: () => step('copy'), record: () => step('record'), discardCopy: () => step('discard')
    });
    if (failure) assert.throws(save); else save();
    assert.deepEqual(steps, failure === 'copy' ? ['copy','discard'] :
      failure === 'record' ? ['copy','record','discard'] : ['copy','record']);
  }
});

test('a saved garment keeps its id and type when the closet reopens', t => {
  const folder = mkdtempSync(join(tmpdir(), 'getup-closet-'));
  t.after(() => rmSync(folder, {recursive: true, force: true}));
  const path = join(folder, 'closet.db');
  const first = new DatabaseSync(path);
  try {
    first.exec(createCloset);
    first.prepare('INSERT INTO garments VALUES (?, ?)').run('shirt1', 'Tops');
  } finally { first.close(); }

  const reopened = new DatabaseSync(path);
  try {
    reopened.exec(createCloset);
    const row = reopened.prepare('SELECT id, category FROM garments').get();
    assert.deepEqual({...row}, {id: 'shirt1', category: 'Tops'});
  } finally { reopened.close(); }
});

test('dressing tray preserves closet order and offers only available pieces of the chosen type', () => {
  const items = [
    {id:'boots',category:'Shoes',status:'Available'}, {id:'shirt',category:'Tops',status:'In wash'},
    {id:'tee',category:'Tops',status:'Available'}, {id:'coat',category:'Outerwear',status:'Away'}
  ];
  assert.deepEqual(wearableGarments(items, 'All'), [items[0], items[2]]);
  assert.deepEqual(wearableGarments(items, closetCategory('Tops')), [items[2]]);
  assert.deepEqual(wearableGarments(items, 'Outerwear'), []);
  for (const input of [undefined, 'Other', ['Tops']]) assert.equal(closetCategory(input), 'All');
});

test('repair updates a shared garment photo while preserving existing identifiers', t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(createCloset);
  db.exec(photoSchema);
  db.exec("INSERT INTO garments VALUES ('shirt','Tops')");
  assert.deepEqual({...db.prepare(currentPhotos).get()}, {id:'shirt', photo:'shirt'});
  const replace = db.prepare(linkPhoto);
  replace.run('shirt','first');
  replace.run('shirt','second');
  assert.deepEqual(db.prepare(currentPhotos).all().map(row => ({...row})), [{id:'shirt', photo:'second'}]);
});
