/* ================= CÁLCULOS ================= */
// "+3 em Cabeceio" → {v: 3, alvo: 'Cabeceio'}. Linhas com escolha ("Força ou Investida") não somam sozinhas.
function linhaBonus(l) {
  const m = String(l || '').replace(/^\s*>\s?/, '').trim().match(/^([+-]\s*\d+)\s*(?:em|de|no|na)?\s+(.+?)\.?$/i);
  if (!m || /\sou\s/i.test(m[2])) return null;
  return {v: num(m[1].replace(/\s/g, '')), alvo: m[2].trim()};
}
const bonusDoTexto = t => String(t || '').split(/\r?\n/).map(linhaBonus).filter(b => b && alvoDe(b.alvo));
function calc(s) {
  const A = {}, P = {}, avisos = [];
  for (const a of ATRS) A[a.k] = {base: num(s.atr[a.k].base), dado: s.atr[a.k].dado || '', t: 0, parts: [{v: num(s.atr[a.k].base), l: 'base'}]};
  for (const p of ALLPER) P[p.k] = {base: num(s.per[p.k]), t: 0, parts: [{v: num(s.per[p.k]), l: 'base'}]};
  const soma = (b, l) => {
    const al = alvoDe(b.alvo);
    if (!al) { avisos.push(`A classe dá ${sg(num(b.v))} em “${b.alvo}”, que não é atributo nem perícia da ficha. Confira o nome na aba Classes.`); return; }
    for (const k of al.ks) (al.tipo === 'atr' ? A : P)[k].parts.push({v: num(b.v), l});
    if (al.ks.length > 1 && !avisos.some(x => x.startsWith('Salto'))) avisos.push('Salto existe em Físico e em Agilidade. O bônus em “Salto” foi somado nos dois. Se a mesa decidir que é só um, mude o alvo na aba Classes.');
  };
  const c = s.classe;
  if (c) {
    for (const b of c.atr) soma(b, c.nome);
    for (const b of c.per) soma(b, c.nome);
    if (s.togs.passiva) for (const b of bonusDoTexto(c.passiva.d)) soma(b, 'passiva ' + (c.passiva.n || ''));
  }
  for (const o of [...Object.values(A), ...Object.values(P)]) o.t = o.parts.reduce((x, y) => x + y.v, 0);
  return {A, P, avisos};
}
function calcOf(f) { try { const s = migrate(f); return {s, c: calc(s)}; } catch (e) { console.warn(e); return null; } }
