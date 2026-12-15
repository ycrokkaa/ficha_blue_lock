/* ================= CÁLCULOS ================= */
// "+3 em Cabeceio" → {v: 3, alvo: 'Cabeceio'}. Linhas com escolha ("Força ou Investida") não somam sozinhas.
function linhaBonus(l) {
  const m = String(l || '').replace(/^\s*>\s?/, '').trim().match(/^([+-]\s*\d+)\s*(?:em|de|no|na)?\s+(.+?)\.?$/i);
  if (!m || /\sou\s/i.test(m[2])) return null;
  return {v: num(m[1].replace(/\s/g, '')), alvo: m[2].trim()};
}
// "+3 em Reflexos e +3 em Interceptação" vira duas linhas.
const bonusDoTexto = t => String(t || '').split(/\r?\n/).flatMap(l => l.split(/\s+e\s+(?=[+-]\s*\d)/i)).map(linhaBonus).filter(b => b && alvoDe(b.alvo));
// Bônus da classe com escolha ("A ou B"): lista para a ficha mostrar um seletor. key = a0, p3…
function escolhasDe(c) {
  if (!c) return [];
  const out = [];
  c.atr.forEach((b, i) => { const o = opcoesDe(b.alvo); if (o.length > 1) out.push({key: 'a' + i, v: num(b.v), ops: o, tipo: 'atr'}); });
  c.per.forEach((b, i) => { const o = opcoesDe(b.alvo); if (o.length > 1) out.push({key: 'p' + i, v: num(b.v), ops: o, tipo: 'per'}); });
  return out;
}
function calc(s) {
  const A = {}, P = {}, avisos = [];
  for (const a of ATRS) A[a.k] = {base: num(s.atr[a.k].base), dado: s.atr[a.k].dado || '', t: 0, parts: [{v: num(s.atr[a.k].base), l: 'base'}]};
  for (const p of ALLPER) P[p.k] = {base: num(s.per[p.k]), t: 0, parts: [{v: num(s.per[p.k]), l: 'base'}]};
  const X = {};  // perícias que só existem por causa da classe (Malícia, Predação…)
  const soma = (b, l, pref, key) => {
    if (pendente(b.alvo)) { if (!avisos.some(x => x.startsWith('Esta classe'))) avisos.push('Esta classe ainda tem bônus “???” no Discord (a definir). Eles ficam de fora até o mestre preencher na aba Classes.'); return; }
    const ops = opcoesDe(b.alvo);
    let alvo = ops[0] || b.alvo;
    if (ops.length > 1) {
      const e = (s.escolhas || {})[key];
      if (!key || !ops.includes(e)) { avisos.push(`Escolha onde vai o ${sg(num(b.v))} de ${l}: ${ops.join(' ou ')} (seção “Escolhas da classe”).`); return; }
      alvo = e;
    }
    if (pref === 'pas' && X[slugPer(alvo)]) { X[slugPer(alvo)].parts.push({v: num(b.v), l}); return; }
    // Na lista PERÍCIAS da classe, só vale perícia: "Finalização" (Cyborg) é uma perícia nova, não o atributo.
    const al = pref === 'per' ? (alvoDe(alvo, 'per') || {}).tipo === 'per' && alvoDe(alvo, 'per') : alvoDe(alvo);
    if (!al && pref === 'per') {
      const k = slugPer(alvo);
      X[k] = X[k] || {n: alvo, base: num((s.perX || {})[k]), parts: [{v: num((s.perX || {})[k]), l: 'base'}], t: 0};
      X[k].parts.push({v: num(b.v), l}); return;
    }
    if (!al) { avisos.push(`A classe dá ${sg(num(b.v))} em “${alvo}”, que não é atributo nem perícia da ficha. Confira o nome na aba Classes.`); return; }
    for (const k of al.ks) (al.tipo === 'atr' ? A : P)[k].parts.push({v: num(b.v), l});
    if (al.ks.length > 1 && !avisos.some(x => x.startsWith('Salto'))) avisos.push('Salto existe em Físico e em Agilidade. O bônus em “Salto” foi somado nos dois. Se a mesa decidir que é só um, mude o alvo na aba Classes.');
  };
  const c = s.classe;
  if (c) {
    c.atr.forEach((b, i) => soma(b, c.nome, 'atr', 'a' + i));
    c.per.forEach((b, i) => soma(b, c.nome, 'per', 'p' + i));
    if (s.togs.passiva) for (const b of bonusDoTexto(c.passiva.d)) soma(b, 'passiva ' + (c.passiva.n || ''), 'pas');
  }
  for (const o of [...Object.values(A), ...Object.values(P), ...Object.values(X)]) o.t = o.parts.reduce((x, y) => x + y.v, 0);
  for (const a of ATRS) { A[a.k].auto = dadosDe(A[a.k].t); A[a.k].dado = String(s.atr[a.k].dado || '').trim() || A[a.k].auto; }
  // Criação: todo atributo começa em +1 e o jogador distribui 3 pontos (Selvagem: +3 extras pela passiva).
  const extra = c ? num((String(c.passiva.d || '').match(/recebe\s*\+?(\d+)\s*pontos? de atributos? extras?/i) || [])[1]) : 0;
  const pc = {usados: ATRS.reduce((x, a) => x + Math.max(0, num(s.atr[a.k].base) - 1), 0), total: PONTOS_CRIACAO + extra, extra};
  if (pc.usados > pc.total) avisos.push(`Você distribuiu ${pc.usados} pontos de atributo, mas a criação dá ${pc.total}${extra ? ` (3 + ${extra} da passiva)` : ''}. Se os pontos extras vieram de treino ou despertar, ignore este aviso.`);
  return {A, P, X, pc, avisos};
}
function calcOf(f) { try { const s = migrate(f); return {s, c: calc(s)}; } catch (e) { console.warn(e); return null; } }
