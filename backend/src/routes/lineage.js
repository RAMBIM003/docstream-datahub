const express  = require('express');
const { pool } = require('../services/db');

const router = express.Router();

/**
 * GET /api/lineage/tables/all
 * Returns all tables for the selector dropdown.
 * MUST be defined before /:schema/:table to avoid conflict.
 */
router.get('/tables/all', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`
      SELECT table_schema AS schema, table_name AS name
      FROM information_schema.tables
      WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
        AND table_type = 'BASE TABLE'
      ORDER BY table_schema, table_name
    `);
    res.json({ tables: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/lineage/:schema/:table
 * Returns upstream, downstream, columns and sample rows.
 */
router.get('/:schema/:table', async (req, res, next) => {
  try {
    const { schema, table } = req.params;

    // Upstream — tables this table points TO via foreign keys
    const { rows: upstream } = await pool.query(`
      SELECT DISTINCT
        ccu.table_schema  AS schema,
        ccu.table_name    AS name,
        kcu.column_name   AS from_column,
        ccu.column_name   AS to_column
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = $1
        AND tc.table_name   = $2
    `, [schema, table]);

    // Downstream — tables that point TO this table via foreign keys
    const { rows: downstream } = await pool.query(`
      SELECT DISTINCT
        tc.table_schema   AS schema,
        tc.table_name     AS name,
        kcu.column_name   AS from_column,
        ccu.column_name   AS to_column
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND ccu.table_schema = $1
        AND ccu.table_name   = $2
    `, [schema, table]);

    // Columns with data types
    const { rows: columns } = await pool.query(`
      SELECT
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_schema = $1 AND table_name = $2
      ORDER BY ordinal_position
    `, [schema, table]);

    // Row count
    const { rows: countRows } = await pool.query(
      `SELECT COUNT(*) as count FROM "${schema}"."${table}"`
    );

    // Sample rows (first 5)
    const { rows: sample } = await pool.query(
      `SELECT * FROM "${schema}"."${table}" LIMIT 5`
    );

    res.json({
      table, schema,
      rowCount:   parseInt(countRows[0].count),
      columns,
      upstream,
      downstream,
      sample,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
