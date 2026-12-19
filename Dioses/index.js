'use strict';

const { timingSafeEqual } = require('node:crypto');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swagger = require('swagger-ui-express');
const spec = require('yaml').parse(readFileSync(join(__dirname, 'api/openapi.yaml'), 'utf8'));
const web = join(__dirname, '../proyecto-dioses/dist/proyecto-dioses/browser');

function crearApp({ db, demo = false, token = '', port = 8080 }) {
  const app = express();
  const api = express.Router();
  const origenes = [4200, port].flatMap(p => ['http://localhost:' + p, 'http://127.0.0.1:' + p]);
  const secreto = Buffer.from('Bearer ' + token);
  app.use(helmet({
    contentSecurityPolicy: { directives: {
      'upgrade-insecure-requests': null,
      'img-src': ["'self'", 'data:', 'https:'],
      'connect-src': ["'self'", ...origenes]
    } }
  }));
  app.use((req, res, next) => {
    if (req.get('Origin') && !origenes.includes(req.get('Origin'))) {
      return res.status(403).json({ error: 'Origen no permitido' });
    }
    next();
  });
  app.use(cors({ origin: origenes, methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
  app.use('/docs', swagger.serve, swagger.setup(spec, { swaggerOptions: { validatorUrl: null } }));
  app.use('/v1', api);

  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const valor = Buffer.from(req.get('Authorization') || '');
    req.editor = token.length >= 32 && valor.length === secreto.length && timingSafeEqual(valor, secreto);
    next();
  });
  api.get('/acceso', (req, res) => res.json({ demo, editor: demo || req.editor }));
  function requiereClave(req, res, next) {
    if (req.editor) return next();
    res.set('WWW-Authenticate', 'Bearer').status(401).json({ error: 'Se necesita una clave de edición' });
  }
  api.use('/usuarios', requiereClave);
  api.use((req, res, next) => {
    if (demo || ['GET', 'HEAD'].includes(req.method)) return next();
    requiereClave(req, res, next);
  });
  api.use(express.json({ limit: '128kb' }));
  require('./api/catalogo')(api, db);
  require('./api/batallas')(api, db);
  require('./api/usuarios')(api, db);
  api.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

  if (existsSync(join(web, 'index.html'))) {
    app.use(express.static(web));
    app.get('/{*ruta}', (req, res, next) => {
      if (!req.accepts('html') || req.path.includes('.')) return next();
      res.sendFile(join(web, 'index.html'));
    });
  }

  app.use((err, req, res, next) => {
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Solicitud demasiado grande' });
    if (err.type || err instanceof URIError) return res.status(400).json({ error: 'Solicitud no válida' });
    if ([400, 404].includes(err.status)) return res.status(err.status).json({ error: err.message });
    if (['ER_DUP_ENTRY', 'ER_ROW_IS_REFERENCED_2', 'ER_NO_REFERENCED_ROW_2'].includes(err.code) ||
        [787, 1555, 2067].includes(err.errcode)) {
      return res.status(409).json({ error: 'El registro ya existe o tiene relaciones que lo impiden' });
    }
    console.error('Error de la API', err.code || err.name);
    res.status(500).json({ error: 'No se pudo completar la operación' });
  });
  return app;
}

if (require.main === module) {
  const demo = process.argv.includes('--demo');
  const port = Number(process.env.PORT || 8080);
  const db = demo ? require('./database/demo')() : require('./database/Database')(process.env);
  const token = process.env.ADMIN_TOKEN || '';
  if (!demo && token.length < 32) console.warn('Modo de solo lectura. Configura ADMIN_TOKEN para editar.');
  crearApp({ db, demo, token, port }).listen(port, '127.0.0.1', () => {
    console.log((demo ? 'Demo en memoria' : 'MySQL') + ' · http://localhost:' + port + ' · API en /docs');
  });
}

module.exports = crearApp;
