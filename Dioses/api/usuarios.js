'use strict';

const { randomBytes, scrypt } = require('node:crypto');
const derivar = require('node:util').promisify(scrypt);
const { error, idPositivo } = require('./validacion');

async function preparar(body, nuevo) {
  const { Nombre, Correo, Contraseña } = body || {};
  if (typeof Nombre !== 'string' || !Nombre.trim() || Nombre.length > 255 ||
      typeof Correo !== 'string' || Correo.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(Correo)) {
    error(400, 'Nombre o correo no válido');
  }
  const datos = [Nombre.trim(), Correo.trim()];
  if (!nuevo && Contraseña === undefined) return datos;
  if (typeof Contraseña !== 'string' || Contraseña.length < 12 || Contraseña.length > 256) {
    error(400, 'La contraseña debe tener entre 12 y 256 caracteres');
  }
  const salt = randomBytes(16);
  const hash = await derivar(Contraseña, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
  datos.push(['scrypt', 32768, 8, 3, salt.toString('base64'), hash.toString('base64')].join('$'));
  return datos;
}

module.exports = function registrarUsuarios(router, db) {
  const consulta = 'SELECT UsuarioId, Nombre, Correo FROM usuarios';
  async function obtener(id) {
    const [fila] = await db.query(consulta + ' WHERE UsuarioId = ?', [id]);
    if (!fila) error(404, 'Usuario no encontrado');
    return fila;
  }

  router.get('/usuarios', async (req, res) => res.json(await db.query(consulta)));
  router.get('/usuarios/:id', async (req, res) => res.json(await obtener(idPositivo(req.params.id))));
  router.post('/usuarios', async (req, res) => {
    const datos = await preparar(req.body, true);
    const result = await db.query('INSERT INTO usuarios (Nombre, Correo, Contraseña) VALUES (?, ?, ?)', datos);
    res.status(201).json(await obtener(result.insertId));
  });
  router.put('/usuarios/:id', async (req, res) => {
    const id = idPositivo(req.params.id);
    const datos = await preparar(req.body, false);
    const clave = datos.length === 3 ? ', Contraseña = ?' : '';
    await db.query('UPDATE usuarios SET Nombre = ?, Correo = ?' + clave + ' WHERE UsuarioId = ?', [...datos, id]);
    res.json(await obtener(id));
  });
  router.delete('/usuarios/:id', async (req, res) => {
    const result = await db.query('DELETE FROM usuarios WHERE UsuarioId = ?', [idPositivo(req.params.id)]);
    if (!result.affectedRows) error(404, 'Usuario no encontrado');
    res.status(204).end();
  });
};
