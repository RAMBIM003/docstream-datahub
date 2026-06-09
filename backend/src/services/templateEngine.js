const ejs  = require('ejs');
const path = require('path');

async function renderTemplate(data) {
  const templatePath = path.join(__dirname, '../templates/statement.ejs');

  const html = await ejs.renderFile(templatePath, {
    ...data,
    generatedAt: new Date().toLocaleDateString('en-KE', {
      year: 'numeric', month: 'long', day: 'numeric'
    }),
  });

  return html;
}

module.exports = { renderTemplate };
