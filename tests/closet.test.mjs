import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { categories, createCloset, commitImport } from '../lib/garments.ts';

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
