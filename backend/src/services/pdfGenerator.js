const puppeteer = require('puppeteer');

/**
 * Converts an HTML string into a PDF buffer using Puppeteer.
 * Puppeteer spins up a headless Chrome, renders the HTML,
 * then prints it to PDF — so your CSS renders perfectly.
 */
async function generatePDF(html) {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: 'domcontentloaded', timeout: 120000 });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      timeout: 120000,
      margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
    });

    return pdfBuffer;
  } finally {
    await browser.close();
  }
}

module.exports = { generatePDF };
