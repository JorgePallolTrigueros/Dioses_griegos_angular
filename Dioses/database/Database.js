'use strict';

const mysql = require('mysql2/promise');

module.exports = function conectar(env) {
  if (!env.DB_USER || !env.DB_PASSWORD) {
    throw new Error('Configura DB_USER y DB_PASSWORD en .env o usa npm run demo.');
  }

  const pool = mysql.createPool({
    host: env.DB_HOST || '127.0.0.1',
    port: Number(env.DB_PORT || 3306),
    database: env.DB_NAME || 'diosesgriegos',
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    connectionLimit: 8,
    queueLimit: 50,
    timezone: 'Z',
    charset: 'utf8mb4'
  });

  const consultas = db => async (sql, params = []) => (await db.execute(sql, params))[0];
  return {
    query: consultas(pool),
    async transaction(trabajo) {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        await trabajo(consultas(conn), ' FOR UPDATE');
        await conn.commit();
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }
    },
    close: () => pool.end()
  };
};
