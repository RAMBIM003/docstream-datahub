const express                        = require('express');
const { getAvailableTables, streamTable } = require('../services/db');
const { renderTemplate }             = require('../services/templateEngine');
const { generatePDF }                = require('../services/pdfGenerator');
const { uploadAndSign }              = require('../services/storage');

const router = express.Router();

/**
 * GET /api/tables
 * Returns all available tables in the database.
 */
router.get('/tables', async (req, res, next) => {
  try {
    const tables = await getAvailableTables();
    res.json({ tables });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/generate-report
 * Body: { tableName, limit, reportType }
 *
 * Pipeline:
 *  1. Fetch available tables (whitelist check)
 *  2. Stream rows from chosen table
 *  3. Render EJS → HTML (dynamic columns)
 *  4. Puppeteer → PDF buffer
 *  5. Upload to Cloudinary
 *  6. Return download URL
 */
router.post('/generate-report', async (req, res, next) => {
  try {
    const { tableName, limit = 1000, reportType = 'export' } = req.body;

    if (!tableName) {
      return res.status(400).json({ error: 'tableName is required.' });
    }

    // Step 1: Stream rows from chosen table
    const rows = await streamTable(tableName, limit);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'No rows found in this table.' });
    }

    // Step 2: Extract column names dynamically from first row
    const columns = Object.keys(rows[0]);

    // Step 3: Render HTML template
    const html = await renderTemplate({
      rows,
      columns,
      tableName,
      reportType,
      limit,
    });

    // Step 4: Convert HTML → PDF
    const pdfBuffer = await generatePDF(html);

    // Step 5: Upload to Cloudinary
    const filename = `docstream-${tableName}-${Date.now()}.pdf`;
    const { signedUrl } = await uploadAndSign(pdfBuffer, filename);

    res.json({
      downloadUrl: signedUrl,
      rowCount:    rows.length,
      columns,
      tableName,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

/**
 * GET /api/stats
 * Returns row counts for all tables in the database.
 */
router.get('/stats', async (req, res, next) => {
  try {
    const tables = await getAvailableTables();
    const counts = await Promise.all(
      tables.map(async (table) => {
        const { rows } = await require('../services/db').pool.query(
          `SELECT COUNT(*) as count FROM "${table}"`
        );
        return { table, count: parseInt(rows[0].count) };
      })
    );
    res.json({ stats: counts });
  } catch (err) {
    next(err);
  }
});
