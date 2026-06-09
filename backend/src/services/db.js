const { Pool }    = require('pg');
const QueryStream = require('pg-query-stream');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

/**
 * Returns all user-created table names in the public schema.
 */
async function getAvailableTables() {
  const { rows } = await pool.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
    ORDER BY table_name ASC
  `);
  return rows.map(r => r.table_name);
}

/**
 * Stream rows from any table with an optional row limit.
 * Rows arrive in chunks — never loads the full dataset into RAM.
 *
 * @param {string} tableName  any public table
 * @param {number} limit      max rows to fetch
 * @returns {Promise<object[]>} collected rows
 */
async function streamTable(tableName, limit = 1000) {
  // Whitelist: only allow real table names to prevent SQL injection
  const allowed = await getAvailableTables();
  if (!allowed.includes(tableName)) {
    throw new Error(`Table "${tableName}" does not exist or is not accessible.`);
  }

  const client = await pool.connect();

  try {
    const sql   = `SELECT * FROM "${tableName}" LIMIT ${parseInt(limit)}`;
    const query = new QueryStream(sql, [], { batchSize: 100 });
    const stream = client.query(query);

    const rows = [];

    await new Promise((resolve, reject) => {
      stream.on('data',  row => rows.push(row));
      stream.on('end',   ()  => resolve());
      stream.on('error', err => reject(err));
    });

    return rows;
  } finally {
    client.release();
  }
}

module.exports = { pool, getAvailableTables, streamTable };
