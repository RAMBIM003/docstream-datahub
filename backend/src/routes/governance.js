const express  = require('express');
const { pool } = require('../services/db');

const router = express.Router();

// PII column name patterns
const PII_PATTERNS = [
  'email', 'phone', 'mobile', 'ssn', 'password', 'passwd',
  'credit_card', 'card_number', 'dob', 'birth', 'address',
  'national_id', 'passport', 'license', 'salary', 'income',
  'gender', 'race', 'religion', 'ip_address', 'location',
  'latitude', 'longitude', 'secret', 'token', 'api_key'
];

/**
 * GET /api/governance/pii
 * Scans all tables for PII columns based on column name patterns.
 */
router.get('/pii', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        table_schema  AS schema,
        table_name    AS table_name,
        column_name,
        data_type
      FROM information_schema.columns
      WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
      ORDER BY table_schema, table_name, ordinal_position
    `);

    const piiFindings = [];
    const tableScores = {};

    for (const col of rows) {
      const key = `${col.schema}.${col.table_name}`;
      if (!tableScores[key]) {
        tableScores[key] = { schema: col.schema, table: col.table_name, total: 0, pii: 0, columns: [] };
      }
      tableScores[key].total++;

      const isPII = PII_PATTERNS.some(p =>
        col.column_name.toLowerCase().includes(p)
      );

      if (isPII) {
        tableScores[key].pii++;
        piiFindings.push({
          schema:      col.schema,
          table:       col.table_name,
          column:      col.column_name,
          data_type:   col.data_type,
          risk:        col.column_name.toLowerCase().includes('password') ||
                       col.column_name.toLowerCase().includes('ssn') ||
                       col.column_name.toLowerCase().includes('credit') ? 'HIGH' : 'MEDIUM',
        });
      }
    }

    // Quality score per table (100 - pii% penalty)
    const tables = Object.values(tableScores).map(t => ({
      ...t,
      qualityScore: Math.max(0, 100 - Math.round((t.pii / t.total) * 100)),
    }));

    res.json({
      totalColumns:  rows.length,
      piiCount:      piiFindings.length,
      tablesScanned: tables.length,
      piiFindings,
      tables: tables.sort((a, b) => b.pii - a.pii),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
