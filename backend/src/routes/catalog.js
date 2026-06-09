const express = require('express');
const { pool } = require('../services/db');

const router = express.Router();

/**
 * GET /api/catalog
 * Returns full catalog — all tables with column counts, row counts, schemas.
 */
router.get('/', async (req, res, next) => {
  try {
    // Get all tables with schema and column count
    const { rows: tables } = await pool.query(`
      SELECT
        t.table_schema   AS schema,
        t.table_name     AS name,
        COUNT(c.column_name) AS column_count
      FROM information_schema.tables t
      LEFT JOIN information_schema.columns c
        ON c.table_name = t.table_name
        AND c.table_schema = t.table_schema
      WHERE t.table_schema NOT IN ('pg_catalog', 'information_schema')
        AND t.table_type = 'BASE TABLE'
      GROUP BY t.table_schema, t.table_name
      ORDER BY t.table_schema, t.table_name
    `);

    // Get row counts for each table
    const rowCounts = await Promise.all(
      tables.map(async (t) => {
        try {
          const { rows } = await pool.query(
            `SELECT COUNT(*) as count FROM "${t.schema}"."${t.name}"`
          );
          return { name: t.name, schema: t.schema, count: parseInt(rows[0].count) };
        } catch {
          return { name: t.name, schema: t.schema, count: 0 };
        }
      })
    );

    // Merge
    const catalog = tables.map(t => {
      const rc = rowCounts.find(r => r.name === t.name && r.schema === t.schema);
      return {
        name:         t.name,
        schema:       t.schema,
        columnCount:  parseInt(t.column_count),
        rowCount:     rc?.count || 0,
      };
    });

    // Summary stats
    const totalTables  = catalog.length;
    const totalColumns = catalog.reduce((s, t) => s + t.columnCount, 0);
    const totalRows    = catalog.reduce((s, t) => s + t.rowCount, 0);
    const schemas      = [...new Set(catalog.map(t => t.schema))];

    res.json({ catalog, totalTables, totalColumns, totalRows, schemas });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/catalog/:schema/:table
 * Returns detailed column info for a specific table.
 */
router.get('/:schema/:table', async (req, res, next) => {
  try {
    const { schema, table } = req.params;

    const { rows: columns } = await pool.query(`
      SELECT
        column_name,
        data_type,
        is_nullable,
        column_default,
        character_maximum_length
      FROM information_schema.columns
      WHERE table_schema = $1 AND table_name = $2
      ORDER BY ordinal_position
    `, [schema, table]);

    const { rows: countRows } = await pool.query(
      `SELECT COUNT(*) as count FROM "${schema}"."${table}"`
    );

    res.json({
      table, schema,
      rowCount: parseInt(countRows[0].count),
      columns,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
