// Concatenates src/*.js into src/page.html and writes the single-file game twice:
// index.html (standalone page for web hosting) and ironwright.html (the same page without the document shell).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'src');
const js = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()
  .map(f => `// ---- ${f} ----\n` + fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
const html = fs.readFileSync(path.join(dir, 'page.html'), 'utf8').replace('__BUILD__', stamp).replace('/*__JS__*/', () => js);
fs.writeFileSync(path.join(__dirname, 'ironwright.html'), html);
// play.html is the game. index.html is a tiny loader that always asks for the newest play.html, so a stale browser cache cannot serve an old build.
fs.writeFileSync(path.join(__dirname, 'play.html'), '<!doctype html>\n<html lang="en">\n' + html);
fs.writeFileSync(path.join(__dirname, 'index.html'), '<!doctype html>\n<meta charset="utf-8">\n<title>Ironwright</title>\n<script>location.replace("play.html?v=" + Date.now() + location.hash);</script>\n');
console.log('ironwright.html', (html.length / 1024).toFixed(1) + ' KB');
