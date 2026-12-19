'use strict';

const { DatabaseSync } = require('node:sqlite');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// Base efímera. No lee variables de MySQL ni escribe archivos.
module.exports = function crearDemo() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(join(__dirname, 'demo.sql'), 'utf8'));

  function query(sql, params = []) {
    const stmt = sqlite.prepare(sql);
    if (/^SELECT/i.test(sql.trim())) return stmt.all(...params);
    const result = stmt.run(...params);
    return { insertId: result.lastInsertRowid, affectedRows: result.changes };
  }

  return {
    query,
    async transaction(trabajo) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        await trabajo(query, '');
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    close: () => sqlite.close()
  };
};
