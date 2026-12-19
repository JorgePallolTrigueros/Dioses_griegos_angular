'use strict';

const { error, idPositivo } = require('./validacion');

const recursos = [
  {
    tabla: 'dios', clave: 'Id', campos: ['Name'],
    opcionales: ['Origen', 'Descripcion', 'Simbolo', 'Poderes', 'Genero', 'Clase', 'Mitologia', 'Fotografia', 'Id_mitologia']
  },
  { tabla: 'batallas', clave: 'BatallaId', campos: ['Nombre'] },
  { tabla: 'categorias', clave: 'id', campos: ['nombre'], opcionales: ['definicion'] },
  { tabla: 'actualentes', clave: 'ActualenteId', campos: ['Estado', 'Informacion', 'DiosId'], porDios: ['actualentes'] },
  { tabla: 'mito', clave: 'Id', campos: ['Historia', 'DiosId'], porDios: ['mitos'] },
  { tabla: 'bibliografias', clave: 'BibliografiaId', campos: ['Referencia', 'DiosId'], porDios: ['bibliografias'] },
  {
    tabla: 'modo_transporte', clave: 'Modo_TransporteId', campos: ['Medio', 'DiosId'],
    porDios: ['modo_transporte', 'modo_transportes']
  }
];

function leerDatos(body, { tabla, campos, opcionales = [] }) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) error(400, 'Se esperaba un objeto JSON');

  const entrada = new Map();
  for (const [nombre, valor] of Object.entries(body)) {
    if (valor !== null && typeof valor === 'object') error(400, 'Valor de campo no válido');
    let campo = nombre.toLowerCase();
    if (tabla === 'dios' && campo === 'nombre') campo = 'name';
    if (tabla === 'dios' && campo === 'categoria_id') campo = 'id_mitologia';
    if (entrada.has(campo)) error(400, 'Campo duplicado');
    entrada.set(campo, valor);
  }

  // Solo los nombres declarados en recursos pueden formar parte de las consultas.
  const datos = {};
  for (const campo of [...campos, ...opcionales]) {
    const valor = entrada.get(campo.toLowerCase());
    const opcional = opcionales.includes(campo);
    if (opcional && valor === undefined) continue;
    if (opcional && (valor === null || valor === '')) {
      datos[campo] = null;
    } else if (campo === 'DiosId' || campo === 'Id_mitologia') {
      datos[campo] = idPositivo(valor);
    } else {
      if (typeof valor !== 'string' || (!opcional && !valor.trim())) error(400, `Campo no válido: ${campo}`);
      datos[campo] = valor.trim();
    }
  }
  return datos;
}

module.exports = function registrarCatalogo(router, db) {
  for (const recurso of recursos) {
    const { tabla, clave, porDios = [] } = recurso;
    const ruta = `/${tabla}`;
    const detalle = `${ruta}/:id`;
    const filtro = `WHERE ${clave} = ?`;

    async function obtener(id) {
      const [fila] = await db.query(`SELECT * FROM ${tabla} ${filtro}`, [id]);
      if (!fila) error(404, 'Registro no encontrado');
      return fila;
    }

    router.get(ruta, async (req, res) => {
      res.json(await db.query(`SELECT * FROM ${tabla} ORDER BY ${clave}`));
    });

    router.get(detalle, async (req, res) => {
      res.json(await obtener(idPositivo(req.params.id)));
    });

    for (const alias of porDios) {
      router.get(`/${alias}/dios/:id`, async (req, res) => {
        const id = idPositivo(req.params.id);
        res.json(await db.query(`SELECT * FROM ${tabla} WHERE DiosId = ? ORDER BY ${clave}`, [id]));
      });
    }

    router.post(ruta, async (req, res) => {
      const datos = leerDatos(req.body, recurso);
      const columnas = Object.keys(datos);
      const marcas = columnas.map(() => '?').join(', ');
      const sql = `INSERT INTO ${tabla} (${columnas.join(', ')}) VALUES (${marcas})`;
      const { insertId } = await db.query(sql, Object.values(datos));
      res.status(201).json(await obtener(insertId));
    });

    router.put(detalle, async (req, res) => {
      const id = idPositivo(req.params.id);
      const datos = leerDatos(req.body, recurso);
      const cambios = Object.keys(datos).map(campo => `${campo} = ?`).join(', ');
      await db.query(`UPDATE ${tabla} SET ${cambios} ${filtro}`, [...Object.values(datos), id]);
      res.json(await obtener(id));
    });

    router.delete(detalle, async (req, res) => {
      const { affectedRows } = await db.query(`DELETE FROM ${tabla} ${filtro}`, [idPositivo(req.params.id)]);
      if (!affectedRows) error(404, 'Registro no encontrado');
      res.status(204).end();
    });
  }
};
