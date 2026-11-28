// Concatenates src/*.js into src/page.html and writes the single-file game twice:
// index.html (standalone page for web hosting) and ironwright.html (the same page without the document shell).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'src');
const js = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()
  .map(f => `// ---- ${f} ----\n` + fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const html = fs.readFileSync(path.join(dir, 'page.html'), 'utf8').replace('/*__JS__*/', () => js);
fs.writeFileSync(path.join(__dirname, 'ironwright.html'), html);
fs.writeFileSync(path.join(__dirname, 'index.html'), '<!doctype html>\n<html lang="en">\n' + html);
console.log('ironwright.html', (html.length / 1024).toFixed(1) + ' KB');
