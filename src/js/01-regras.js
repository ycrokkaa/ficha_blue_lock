/* ================= REGRAS (estrutura da ficha do sistema) ================= */
// Os 8 atributos, na ordem da ficha. Cada um tem bônus fixo [+1] e dado [1d].
const ATRS = [
  {k: 'finalizacao', n: 'Finalização', e: '🎯'},
  {k: 'fisico', n: 'Físico', e: '💪'},
  {k: 'tecnica', n: 'Técnica', e: '⚽'},
  {k: 'velocidade', n: 'Velocidade', e: '💨'},
  {k: 'agilidade', n: 'Agilidade', e: '⚡'},
  {k: 'conhecimento', n: 'Conhecimento', e: '🧠'},
  {k: 'presenca', n: 'Presença', e: '🔥'},
  {k: 'controle', n: 'Controle', e: '🧬'}
];
const ATRN = Object.fromEntries(ATRS.map(a => [a.k, a.n]));
// Perícias por atributo. star = tem a linha "⭐ X ?" (chute, cabeceio ou passe especial).
// "Salto" aparece em Físico E em Agilidade na ficha original: são duas perícias com o mesmo nome.
const PERS = {
  finalizacao: [{k: 'chute', n: 'Chute', star: 1}, {k: 'cabeceio', n: 'Cabeceio', star: 1}],
  fisico: [{k: 'forca', n: 'Força'}, {k: 'investida', n: 'Investida'}, {k: 'saltoFis', n: 'Salto'}],
  tecnica: [{k: 'dominio', n: 'Domínio'}, {k: 'passe', n: 'Passe', star: 1}, {k: 'drible', n: 'Drible'}],
  velocidade: [{k: 'corrida', n: 'Corrida'}, {k: 'carrinho', n: 'Carrinho'}, {k: 'furtividade', n: 'Furtividade'}],
  agilidade: [{k: 'reflexo', n: 'Reflexo'}, {k: 'interceptacao', n: 'Interceptação'}, {k: 'roubo', n: 'Roubo de Bola'}, {k: 'saltoAgi', n: 'Salto'}],
  conhecimento: [{k: 'visao', n: 'Visão de Jogo'}, {k: 'enganacao', n: 'Enganação'}, {k: 'diplomacia', n: 'Diplomacia'}],
  presenca: [{k: 'percepcao', n: 'Percepção'}, {k: 'intuicao', n: 'Intuição'}, {k: 'intimidacao', n: 'Intimidação'}],
  controle: [{k: 'precisao', n: 'Precisão'}, {k: 'posicionamento', n: 'Posicionamento'}, {k: 'equilibrio', n: 'Equilíbrio'}]
};
const ALLPER = Object.entries(PERS).flatMap(([a, L]) => L.map(p => ({...p, a})));
const PERN = Object.fromEntries(ALLPER.map(p => [p.k, p.n]));
const PERNOMES = [...new Set(ALLPER.map(p => p.n))];
const PERNA = [['', '—'], ['E', 'E · esquerda'], ['D', 'D · direita'], ['A', 'A · ambidestro']];
const sg = n => (n >= 0 ? '+' : '') + n;
const num = v => (v === '' || v == null || isNaN(+v)) ? 0 : +v;
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
// nome escrito → atributo ou perícia(s). "Salto" devolve as duas perícias de Salto.
function alvoDe(nome) {
  const n = norm(nome);
  const a = ATRS.find(x => norm(x.n) === n); if (a) return {tipo: 'atr', ks: [a.k], n: a.n};
  const ps = ALLPER.filter(x => norm(x.n) === n); if (ps.length) return {tipo: 'per', ks: ps.map(p => p.k), n: ps[0].n};
  return null;
}
