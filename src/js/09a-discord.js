/* ================= LER CLASSE COLADA DO DISCORD ================= */
// Também é usado por tools/classes.js (Node) para gerar data.js a partir de classes/*.txt.
// Formato do canal: "🏆 GLADIADOR:" · "> CLASSE: 56" · "> ATRIBUTOS:" / "> PERÍCIAS:" com "> +3 em X"
// e, no tópico, "v1- PASSIVA [NOME]:" e "v1- NOME DA HABILIDADE [10/12 FOL]:" seguidos das linhas do efeito.
function parseDiscord(texto) {
  const tc = s => { const peq = ['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'a', 'o', 'no', 'na']; return String(s).toLowerCase().split(/\s+/).map((w, i) => (i && peq.includes(w)) ? w : w.replace(/^([^\p{L}]*)(\p{L})/u, (_, a, b) => a + b.toUpperCase())).join(' '); };
  const nrm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const c = {nome: '', numero: '', emoji: '', atr: [], per: [], passiva: {n: '', custo: '', d: ''}, habs: [], texto: String(texto || '')};
  const avisos = [];
  let secao = null, atual = null;
  for (const raw of String(texto || '').split(/\r?\n/)) {
    const l = raw.replace(/^\s*>\s?/, '').replace(/[*_`~|]/g, '').trim();
    if (!l || /^[=\-—_]{5,}$/.test(l)) { atual = null; continue; }
    const h = l.match(/^(?:v\d+\s*[-–—:]\s*)?(.+?)\s*\[([^\]]*)\]\s*:?$/i);
    // Cabeçalho de habilidade: "v1- NOME [10 FOL]", "NOME [10 FOL]:" ou "PASSIVA [NOME]". A primeira linha é o nome da classe.
    const ehCab = h && !/^[+-]\s*\d/.test(l) && (c.nome || secao) && (/^v\d+\s*[-–—:]/i.test(l) || /\]\s*:\s*$/.test(l) || /^passiva$/.test(nrm(h[1])));
    if (ehCab) {
      if (/^passiva$/.test(nrm(h[1]))) { c.passiva = {n: tc(h[2].trim()), custo: '', d: ''}; atual = c.passiva; }
      else { atual = {n: tc(h[1].trim()), custo: h[2].trim(), d: ''}; c.habs.push(atual); }
      secao = 'hab'; continue;
    }
    let m;
    if ((m = l.match(/^classe\s*:?\s*(.*)$/i)) && !atual) { c.numero = m[1].trim(); continue; }
    if (/^atributos?\s*:?$/i.test(l)) { secao = 'atr'; atual = null; continue; }
    if (/^per[ií]cias?\s*:?$/i.test(l)) { secao = 'per'; atual = null; continue; }
    if (atual) { atual.d += (atual.d ? '\n' : '') + l; continue; }
    if ((m = l.match(/^([+-]\s*\d+)\s*(?:em|de|no|na)?\s+(.+?)\.?$/i)) && (secao === 'atr' || secao === 'per')) {
      (secao === 'atr' ? c.atr : c.per).push({v: parseInt(m[1].replace(/\s/g, ''), 10), alvo: m[2].trim()}); continue;
    }
    if (!c.nome && /[A-Za-zÀ-ú]/.test(l)) {
      const e = l.match(/\p{Extended_Pictographic}/u); if (e) c.emoji = e[0];
      c.nome = tc(l.replace(/\p{Extended_Pictographic}|️/gu, '').replace(/:\s*$/, '').trim()); continue;
    }
    avisos.push('Linha ignorada: ' + l);
  }
  if (!c.nome) avisos.push('Não achei o nome da classe (a primeira linha, tipo “🏆 GLADIADOR:”).');
  if (!c.passiva.n) avisos.push('Não achei a passiva (linha tipo “v1- PASSIVA [NOME]:”).');
  return {c, avisos};
}
if (typeof module !== 'undefined') module.exports = {parseDiscord};
