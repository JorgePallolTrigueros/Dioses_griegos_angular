'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const mysql = require('mysql2/promise');
const conectar = require('../database/Database');

test('MySQL no intenta abrir el pool si faltan las credenciales', t => {
  const pool = t.mock.method(mysql, 'createPool', () => assert.fail('No debe conectar'));
  assert.throws(() => conectar({}), /DB_USER/);
  assert.throws(() => conectar({ DB_USER: 'prueba' }), /DB_PASSWORD/);
  assert.equal(pool.mock.callCount(), 0);
});

for (const fallo of [false, true]) {
  test('MySQL libera la misma conexión después de ' + (fallo ? 'revertir' : 'confirmar'), async t => {
    const pasos = [];
    const conexion = {
      beginTransaction: async () => pasos.push('inicio'),
      execute: async (sql, params) => {
        pasos.push([sql, params]);
        if (fallo) throw new Error('fallo simulado');
        return [[{ Id: 2 }]];
      },
      commit: async () => pasos.push('commit'),
      rollback: async () => pasos.push('rollback'),
      release: () => pasos.push('liberar')
    };
    t.mock.method(mysql, 'createPool', () => ({ getConnection: async () => conexion }));
    const db = conectar({ DB_USER: 'prueba', DB_PASSWORD: 'simulada' });
    const sql = 'SELECT Id FROM dios WHERE Id = ?';
    const operacion = db.transaction(async (query, bloqueo) => {
      assert.deepEqual(await query(sql + bloqueo, [2]), [{ Id: 2 }]);
    });
    if (fallo) await assert.rejects(operacion, /fallo simulado/);
    else await operacion;
    assert.deepEqual(pasos, ['inicio', [sql + ' FOR UPDATE', [2]], fallo ? 'rollback' : 'commit', 'liberar']);
  });
}
