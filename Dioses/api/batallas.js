'use strict';

const { error, idPositivo } = require('./validacion');

function fecha(valor) {
  if (valor == null) return new Date().toISOString().slice(0, 19).replace('T', ' ');
  if (typeof valor !== 'string' || !Number.isFinite(Date.parse(valor))) error(400, 'Fecha no válida');
  return new Date(valor).toISOString().slice(0, 19).replace('T', ' ');
}

module.exports = function registrarBatallas(router, db) {
  const filtro = 'WHERE DiosId = ? AND BatallaId = ?';
  const detalle = '/diosbatallas/:diosId/:batallaId';
  const claves = req => [idPositivo(req.params.diosId), idPositivo(req.params.batallaId)];
  const insertar = 'INSERT INTO diosbatallas (DiosId, BatallaId, FechaParticipacion) VALUES ';

  router.get('/batallas/dios/:diosId', async (req, res) => {
    res.json(await db.query(
      'SELECT b.* FROM batallas b JOIN diosbatallas d ON b.BatallaId = d.BatallaId WHERE d.DiosId = ? ORDER BY b.BatallaId',
      [idPositivo(req.params.diosId)]));
  });

  router.get('/diosbatallas', async (req, res) => {
    res.json(await db.query('SELECT * FROM diosbatallas'));
  });

  router.get(detalle, async (req, res) => {
    const [fila] = await db.query('SELECT * FROM diosbatallas ' + filtro, claves(req));
    if (!fila) error(404, 'Relación no encontrada');
    res.json(fila);
  });

  router.post('/diosbatallas', async (req, res) => {
    const { DiosId, BatallaId, FechaParticipacion } = req.body || {};
    await db.query(insertar + '(?, ?, ?)', [idPositivo(DiosId), idPositivo(BatallaId), fecha(FechaParticipacion)]);
    res.status(201).end();
  });

  router.put(detalle, async (req, res) => {
    if (!req.body?.FechaParticipacion) error(400, 'Falta la fecha');
    const result = await db.query('UPDATE diosbatallas SET FechaParticipacion = ? ' + filtro,
      [fecha(req.body.FechaParticipacion), ...claves(req)]);
    if (!result.affectedRows) error(404, 'Relación no encontrada');
    res.status(200).end();
  });

  router.delete(detalle, async (req, res) => {
    const result = await db.query('DELETE FROM diosbatallas ' + filtro, claves(req));
    if (!result.affectedRows) error(404, 'Relación no encontrada');
    res.status(204).end();
  });

  router.put('/diosbatallas/:diosId', async (req, res) => {
    const dios = idPositivo(req.params.diosId);
    const ids = req.body?.BatallasIds;
    if (!Array.isArray(ids) || ids.length > 1000 || ids.some(id => !Number.isSafeInteger(id) || id < 1)
        || new Set(ids).size !== ids.length) error(400, 'Selección de batallas no válida');

    await db.transaction(async (query, bloqueo) => {
      // Serializamos las ediciones del mismo dios, incluso cuando aún no tiene batallas.
      const [existe] = await query('SELECT Id FROM dios WHERE Id = ?' + bloqueo, [dios]);
      if (!existe) error(404, 'Dios no encontrado');
      if (ids.length) {
        const marcas = ids.map(() => '?').join(',');
        const filas = await query('SELECT BatallaId FROM batallas WHERE BatallaId IN (' + marcas + ')' + bloqueo, ids);
        if (filas.length !== ids.length) error(404, 'Una de las batallas no existe');
      }
      const actuales = await query('SELECT BatallaId FROM diosbatallas WHERE DiosId = ?' + bloqueo, [dios]);
      const previas = new Set(actuales.map(fila => fila.BatallaId));
      const quitar = [...previas].filter(id => !ids.includes(id));
      const nuevas = ids.filter(id => !previas.has(id));

      // No recreamos los vínculos conservados, para mantener sus fechas originales.
      if (quitar.length) {
        const marcas = quitar.map(() => '?').join(',');
        await query('DELETE FROM diosbatallas WHERE DiosId = ? AND BatallaId IN (' + marcas + ')', [dios, ...quitar]);
      }
      if (nuevas.length) {
        await query(insertar + nuevas.map(() => '(?, ?, CURRENT_TIMESTAMP)').join(', '),
          nuevas.flatMap(id => [dios, id]));
      }
    });
    res.status(204).end();
  });
};
