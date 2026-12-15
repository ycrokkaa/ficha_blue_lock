// Gera data.js e data.json a partir de classes/*.txt (texto colado do Discord).
// Uso: node tools/classes.js
// Imagem: classes/img/<arquivo>.jpg|png|webp com o mesmo nome do .txt.
// O leitor é o mesmo do site (src/js/09a-discord.js), então o resultado é igual ao "Colar do Discord".
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const {parseDiscord} = require(path.join(raiz, 'src/js/09a-discord.js'));
const dir = path.join(raiz, 'classes');
const imgs = fs.existsSync(path.join(dir, 'img')) ? fs.readdirSync(path.join(dir, 'img')) : [];
const classes = [], avisos = [];
for (const arq of fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort()) {
  const base = arq.replace(/\.txt$/, '');
  const {c, avisos: av} = parseDiscord(fs.readFileSync(path.join(dir, arq), 'utf8'));
  const img = imgs.find(f => f.replace(/\.(jpe?g|png|webp|gif)$/i, '') === base);
  delete c.texto;
  classes.push({id: base, ...c, imagem: img ? 'classes/img/' + img : ''});
  for (const a of av) avisos.push(`${arq}: ${a}`);
}
const n = c => { const x = parseInt(String(c.numero).replace(/\D/g, ''), 10); return isNaN(x) ? 1e9 : x; };
classes.sort((a, b) => n(a) - n(b) || a.nome.localeCompare(b.nome));
const data = {gerado: new Date().toISOString().slice(0, 10), classes};
fs.writeFileSync(path.join(raiz, 'data.json'), JSON.stringify(data, null, 1));
fs.writeFileSync(path.join(raiz, 'data.js'), '/* gerado por tools/classes.js a partir de classes/*.txt — não editar à mão */\nwindow.BL_DATA=' + JSON.stringify(data) + ';\n');
console.log(`${classes.length} classe(s) em data.js`);
for (const a of avisos) console.log('aviso: ' + a);
