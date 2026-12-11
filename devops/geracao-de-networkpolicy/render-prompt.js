// Renders prompt.md for promptfoo: strips the frontmatter and fills {{placeholders}}.
const fs = require('fs');
const path = require('path');

const raw = fs.readFileSync(path.join(__dirname, 'prompt.md'), 'utf8');
const body = raw.replace(/^---\n[\s\S]*?\n---\n+/, '');

module.exports = async function ({ vars }) {
  return body.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, name) => {
    if (!(name in vars)) throw new Error('missing var: ' + name);
    return fs.readFileSync(path.join(__dirname, vars[name]), 'utf8');
  });
};
