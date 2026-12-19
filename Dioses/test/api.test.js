'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const crearApp = require('../index');
const crearDemo = require('../database/demo');

async function iniciar(t) {
  const db = crearDemo();
  const token = 'x'.repeat(48);
  const servidor = crearApp({ db, demo: false, token }).listen(0, '127.0.0.1');
  t.after(async () => {
    await new Promise(resolve => servidor.close(resolve));
    db.close();
  });
  await once(servidor, 'listening');
  const base = `http://127.0.0.1:${servidor.address().port}/v1`;

  async function pedir(method, ruta, estado, datos, autorizado = method !== 'GET' || ruta.startsWith('/usuarios')) {
    const headers = {};
    if (autorizado) headers.Authorization = `Bearer ${token}`;
    if (datos !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(base + ruta, { method, headers, body: JSON.stringify(datos) });
    const texto = await res.text();
    assert.equal(res.status, estado, `${method} ${ruta} devolvió ${res.status}, se esperaba ${estado}`);
    if (res.ok && texto) return JSON.parse(texto);
  }

  async function batallas(id) {
    const filas = await pedir('GET', `/batallas/dios/${id}`, 200);
    return filas.map(fila => fila.BatallaId).sort((a, b) => a - b);
  }

  return { db, pedir, batallas };
}

test('El catálogo es público, las escrituras y los usuarios requieren autorización', async t => {
  const { pedir } = await iniciar(t);
  const dioses = await pedir('GET', '/dios', 200);
  assert.ok(dioses.some(dios => dios.Name === 'Zeus'));
  await pedir('POST', '/dios', 401, { Name: 'Hera' }, false);
  await pedir('PUT', '/diosbatallas/1', 401, { BatallasIds: [] }, false);
  await pedir('DELETE', '/dios/1', 401, undefined, false);
  await pedir('GET', '/usuarios', 401, undefined, false);
  await pedir('GET', '/usuarios/1', 401, undefined, false);
});

test('El alta de usuario no expone ni guarda la contraseña en claro', async t => {
  const { pedir, db } = await iniciar(t);
  const datos = { Nombre: 'Prueba', Correo: 'prueba@example.org', Contraseña: 'Solo-para-pruebas-123' };
  const usuario = await pedir('POST', '/usuarios', 201, datos);
  assert.equal(usuario.Correo, datos.Correo);
  assert.ok(!('Contraseña' in usuario));
  const [fila] = db.query('SELECT Contraseña FROM usuarios WHERE Correo = ?', [datos.Correo]);
  assert.ok(fila.Contraseña && !fila.Contraseña.includes(datos.Contraseña));
  assert.deepEqual(await pedir('GET', '/usuarios', 200), [usuario]);
  assert.deepEqual(await pedir('GET', `/usuarios/${usuario.UsuarioId}`, 200), usuario);
});

test('Añadir una batalla individual respeta las asociaciones previas', async t => {
  const { pedir, batallas } = await iniciar(t);
  assert.deepEqual(await batallas(1), [1, 2]);
  await pedir('POST', '/diosbatallas', 201, { DiosId: 1, BatallaId: 3 });
  assert.deepEqual(await batallas(1), [1, 2, 3]);
});

test('Reemplazar las batallas conserva las fechas existentes y permite vaciar la selección', async t => {
  const { pedir, batallas, db } = await iniciar(t);
  db.query('UPDATE diosbatallas SET FechaParticipacion = ? WHERE DiosId = 1 AND BatallaId = 2', ['2024-05-01']);
  await pedir('PUT', '/diosbatallas/1', 204, { BatallasIds: [2, 3] });
  assert.deepEqual(await batallas(1), [2, 3]);
  const [fila] = db.query('SELECT FechaParticipacion FROM diosbatallas WHERE DiosId = 1 AND BatallaId = 2');
  assert.equal(fila.FechaParticipacion, '2024-05-01');
  await pedir('PUT', '/diosbatallas/1', 204, { BatallasIds: [] });
  assert.deepEqual(await batallas(1), []);
  assert.deepEqual(await batallas(2), [2, 3]);
});

test('Una selección inválida o inexistente no modifica las asociaciones', async t => {
  const { pedir, batallas } = await iniciar(t);
  await pedir('PUT', '/diosbatallas/1', 400, {});
  for (const BatallasIds of [[3, -1], [1, 1], [true], '2']) {
    await pedir('PUT', '/diosbatallas/1', 400, { BatallasIds });
  }
  await pedir('PUT', '/diosbatallas/1', 404, { BatallasIds: [3, 999] });
  await pedir('PUT', '/diosbatallas/999', 404, { BatallasIds: [] });
  assert.deepEqual(await batallas(1), [1, 2]);
});

test('Un fallo durante la inserción revierte la transacción completa', async t => {
  const { pedir, db } = await iniciar(t);
  const relaciones = () => db.query('SELECT * FROM diosbatallas ORDER BY DiosId, BatallaId');
  const antes = relaciones();
  // FAIL deja los cambios parciales en SQLite hasta que la aplicación hace ROLLBACK.
  db.query(`CREATE TEMP TRIGGER fallo AFTER INSERT ON diosbatallas WHEN NEW.BatallaId = 3
            BEGIN SELECT RAISE(FAIL, 'Fallo simulado'); END`);
  await pedir('PUT', '/diosbatallas/1', 500, { BatallasIds: [2, 3] });
  assert.deepEqual(relaciones(), antes);
});

test('Los mitos aceptan ambas capitalizaciones y devuelven las entidades guardadas', async t => {
  const { pedir } = await iniciar(t);
  const mito = await pedir('POST', '/mito', 201, { historia: 'El olivo', diosId: '2' });
  assert.deepEqual(mito, { Id: mito.Id, Historia: 'El olivo', DiosId: 2 });
  const ruta = `/mito/${mito.Id}`;
  const cambios = { Historia: 'El olivo de Atenea', DiosId: 2 };
  assert.deepEqual(await pedir('PUT', ruta, 200, cambios), { Id: mito.Id, ...cambios });
  assert.deepEqual(await pedir('GET', ruta, 200), { Id: mito.Id, ...cambios });
  await pedir('DELETE', ruta, 204);
  await pedir('GET', ruta, 404);
});

test('Borrar una referencia conserva las demás del mismo dios', async t => {
  const { pedir } = await iniciar(t);
  const creada = await pedir('POST', '/bibliografias', 201, { DiosId: 1, Referencia: 'Otra fuente' });
  await pedir('DELETE', '/bibliografias/1', 204);
  assert.deepEqual(await pedir('GET', '/bibliografias/dios/1', 200), [creada]);
});
