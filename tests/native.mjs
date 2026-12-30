// Stand-ins backed by node:sqlite and a temporary folder. GETUP_TEST_FOLDER is set by the test.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const folder = () => process.env.GETUP_TEST_FOLDER;
export const Paths = { get document() { return folder(); } };
export class File {
  constructor(...parts) { this.uri = join(...parts.map(part => part.uri ?? part)); }
  get name() { return basename(this.uri); }
  get exists() { return existsSync(this.uri); }
  copySync(to) { copyFileSync(this.uri, to.uri); }
  delete() { rmSync(this.uri); }
}
export class Directory {
  constructor(...parts) { this.uri = join(...parts); }
  create() { mkdirSync(this.uri, {recursive: true}); }
  list() { return readdirSync(this.uri).map(name => new File(this, name)); }
}
export const ImageManipulator = {};
export const SaveFormat = {};

export function openDatabaseSync(name) {
  const db = new DatabaseSync(join(folder(), name));
  return {
    execSync: sql => db.exec(sql),
    getAllSync: (sql, ...values) => db.prepare(sql).all(...values).map(row => ({...row})),
    getFirstSync: (sql, ...values) => db.prepare(sql).get(...values) ?? null,
    runSync(sql, ...values) {
      const {changes, lastInsertRowid} = db.prepare(sql).run(...values);
      return {changes, lastInsertRowId: lastInsertRowid};
    },
    withTransactionSync(action) {
      db.exec('BEGIN');
      try { action(); db.exec('COMMIT'); } catch (error) { db.exec('ROLLBACK'); throw error; }
    },
    closeSync: () => db.close(),
  };
}
