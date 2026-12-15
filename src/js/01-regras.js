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
// Regra do Discord (sistema › Atributos e Perícias): 1–3 pontos = 1 dado, 4–7 = 2, 8–11 = 3, 12–15 = 4…
const dadosDe = t => Math.max(1, Math.floor(num(t) / 4) + 1) + 'd';
// Regra do Discord (sistema › Personagem): tabela de Ego.
const EGOS = [['', '—'], ['Extremo', '💥 Extremo · 3#d20+3'], ['Alto', '⚡ Alto · 2#d20+3'], ['Médio', '⚖️ Médio · 1d20+3'], ['Baixo', '🌑 Baixo · 1d20']];
const EGO_ROLL = {Extremo: '3#d20+3', Alto: '2#d20+3', 'Médio': '1d20+3', Baixo: '1d20'};
// Regra do Discord (sistema › Fôlego): abaixo de zero o jogador fica exausto e pode se lesionar.
function exaustao(f) {
  if (f > 0) return '';
  if (f >= -2) return '🟢 Exausto: −1d e −5 em todos os testes. Fique um turno parado para voltar a 1.';
  if (f >= -5) return '🟡 Rode 1d100, DT 20+. Passou: cai 2 rodadas e volta a 1. Falhou: lesão leve.';
  if (f >= -8) return '🟠 Rode 1d100, DT 50+. Passou: cai 3 rodadas e volta a 1. Falhou: lesão média.';
  if (f >= -12) return '🔴 Rode 1d100, DT 80+. Passou: cai 4 rodadas e volta a 1. Falhou: lesão forte.';
  return '⚫ Fratura grave.';
}
const PONTOS_CRIACAO = 3;  // pontos livres de atributo na criação da ficha (todos começam em +1)
const sg = n => (n >= 0 ? '+' : '') + n;
const num = v => (v === '' || v == null || isNaN(+v)) ? 0 : +v;
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
// nome escrito → atributo ou perícia(s). "Salto" devolve as duas perícias de Salto.
// pref 'per' procura primeiro nas perícias (bônus da lista PERÍCIAS da classe). Aceita plural ("Reflexos").
function alvoDe(nome, pref) {
  const acha = n => {
    const a = ATRS.find(x => norm(x.n) === n), ps = ALLPER.filter(x => norm(x.n) === n);
    const ra = a && {tipo: 'atr', ks: [a.k], n: a.n}, rp = ps.length && {tipo: 'per', ks: ps.map(p => p.k), n: ps[0].n};
    return (pref === 'per' ? (rp || ra) : (ra || rp)) || null;
  };
  const n = norm(nome).replace(/[.!]+$/, '');
  return acha(n) || (n.endsWith('s') ? acha(n.slice(0, -1)) : null);
}
// "Precisão, Equilíbrio ou Posicionamento" → ['Precisão', 'Equilíbrio', 'Posicionamento'] (escolha do jogador).
const opcoesDe = alvo => String(alvo || '').split(/\s*,\s*(?:ou\s+)?|\s+ou\s+/i).map(x => x.trim()).filter(Boolean);
const pendente = alvo => /^\?+$/.test(String(alvo || '').trim());
const slugPer = n => norm(n).replace(/[^a-z0-9]/g, '');
