/* ================= ESTADO ================= */
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const LKEY = 'bl-fichas-v1';
let DATA = {classes: []};
// sem ficha nenhuma: um rascunho só na memória, que nunca é salvo nem aparece na lista
function semFicha() { const b = blank(); b._vazia = true; return b; }
function blank() {
  return {
    id: uid(), v: 1, updated: Date.now(), nome: 'Novo jogador', jogador: '', campId: '', imagem: '',
    idade: '', altura: '', perna: '',
    despertar: 0, nivelEgo: '', egoDado: '', egoBonus: 0, nivelAmbicao: '', posicao: '',
    folego: {max: '', atual: ''},
    atr: Object.fromEntries(ATRS.map(a => [a.k, {base: 1, dado: ''}])),   // dado vazio = automático pelos pontos
    per: Object.fromEntries(ALLPER.map(p => [p.k, 0])),
    esp: {chute: '', cabeceio: '', passe: ''},
    classe: null,            // cópia da classe escolhida (assim a ficha não muda sozinha se a classe for editada)
    togs: {passiva: true},
    tipos: {},               // posição, tipo de chute e de passe: {posicao: {n, d}} (cópia do texto; bônus não somam)
    escolhas: {},            // bônus da classe com escolha: {p6: 'Equilíbrio'}
    perX: {},                // base das perícias que vêm da classe (Malícia, Predação…)   // somar os "+N em X" da passiva nos totais
    posicaoTxt: '', especialidades: '',
    treinos: ['', '', '', '', '', ''],
    habs: [],
    usos: [],                // últimas habilidades usadas (o escudo do mestre mostra)
    notas: ''
  };
}
let S = null;
function classeBlank() {
  return {id: uid(), nome: 'Nova classe', numero: '', emoji: '🏆', imagem: '', atr: [], per: [],
    passiva: {n: '', custo: '', d: ''}, habs: [0, 1, 2, 3].map(() => ({n: '', custo: '', d: ''})), texto: ''};
}
function migraClasse(c) {
  if (!c) return null;
  const o = Object.assign(classeBlank(), c);
  o.atr = Array.isArray(c.atr) ? c.atr : []; o.per = Array.isArray(c.per) ? c.per : [];
  o.passiva = Object.assign({n: '', custo: '', d: ''}, c.passiva || {});
  o.habs = (Array.isArray(c.habs) ? c.habs : []).map(h => Object.assign({n: '', custo: '', d: ''}, h));
  while (o.habs.length < 4) o.habs.push({n: '', custo: '', d: ''});
  return o;
}
function migrate(f) {
  const b = blank();
  const o = Object.assign(b, f);
  for (const k of ['folego', 'esp', 'togs', 'escolhas', 'perX', 'tipos']) o[k] = Object.assign(blank()[k], f[k] || {});
  o.atr = Object.fromEntries(ATRS.map(a => [a.k, Object.assign({base: 1, dado: ''}, (f.atr || {})[a.k] || {})]));
  for (const a of ATRS) if (o.atr[a.k].dado === '1d') o.atr[a.k].dado = '';  // fichas antigas: '1d' era só o padrão
  o.per = Object.fromEntries(ALLPER.map(p => [p.k, num((f.per || {})[p.k])]));
  for (const k of ['treinos', 'habs', 'usos']) if (!Array.isArray(o[k])) o[k] = blank()[k];
  while (o.treinos.length < 6) o.treinos.push('');
  o.classe = migraClasse(f.classe);
  return o;
}
