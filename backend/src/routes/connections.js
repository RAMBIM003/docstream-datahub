const express = require('express');
const { Pool } = require('pg');
const { pool } = require('../services/db');

const router = express.Router();

/**
 * GET /api/connections
 * Returns all saved DB connections for this user.
 */
router.get('/', async (req, res, next) => {
  try {
    // Ensure connections table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS db_connections (
        id          SERIAL PRIMARY KEY,
        user_id     INTEGER NOT NULL,
        name        VARCHAR(100) NOT NULL,
        host        VARCHAR(255) NOT NULL,
        port        INTEGER DEFAULT 5432,
        database    VARCHAR(100) NOT NULL,
        username    VARCHAR(100) NOT NULL,
        password    VARCHAR(255),
        db_type     VARCHAR(20) DEFAULT 'postgresql',
        is_active   BOOLEAN DEFAULT false,
        created_at  TIMESTAMP DEFAULT NOW()
      )
    `);

    const { rows } = await pool.query(
      `SELECT id, name, host, port, database, username, db_type, is_active, created_at
       FROM db_connections WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({ connections: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/connections
 * Save a new DB connection.
 */
router.post('/', async (req, res, next) => {
  try {
    const { name, host, port, database, username, password, db_type } = req.body;

    if (!name || !host || !database || !username)
      return res.status(400).json({ error: 'Name, host, database and username are required.' });

    const { rows } = await pool.query(
      `INSERT INTO db_connections (user_id, name, host, port, database, username, password, db_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, host, port, database, username, db_type, is_active, created_at`,
      [req.user.id, name, host, port || 5432, database, username, password, db_type || 'postgresql']
    );

    res.status(201).json({ connection: rows[0] });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/connections/:id/test
 * Test a saved connection.
 */
router.post('/:id/test', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM db_connections WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (rows.length === 0)
      return res.status(404).json({ error: 'Connection not found.' });

    const conn = rows[0];
    const testPool = new Pool({
      host:     conn.host,
      port:     conn.port,
      database: conn.database,
      user:     conn.username,
      password: conn.password,
      connectionTimeoutMillis: 5000,
    });

    try {
      const client = await testPool.connect();
      await client.query('SELECT 1');
      client.release();
      await testPool.end();

      // Mark as active
      await pool.query(`UPDATE db_connections SET is_active = true WHERE id = $1`, [conn.id]);

      res.json({ success: true, message: 'Connection successful!' });
    } catch (err) {
      await pool.query(`UPDATE db_connections SET is_active = false WHERE id = $1`, [conn.id]);
      res.json({ success: false, message: err.message });
    }
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/connections/:id
 * Remove a saved connection.
 */
router.delete('/:id', async (req, res, next) => {
  try {
    await pool.query(
      `DELETE FROM db_connections WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
