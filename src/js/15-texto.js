/* ================= FICHA NO FORMATO DE TEXTO DO DISCORD ================= */
function fichaTexto(s) {
  const c = calc(s), L = '==============================================================================', o = [];
  o.push('👤 PERSONAGEM', `> Nome: ${s.nome}`, `> Idade: ${s.idade}`, `> Altura: ${s.altura}`, `> Perna Dominante: ${s.perna}`);
  if (s.classe) o.push(`> Classe: ${s.classe.nome}${s.classe.numero ? ' (' + s.classe.numero + ')' : ''}`);
  o.push('', '📚 INFORMAÇÕES', `> Despertar: [ ${sg(num(s.despertar))} ]`, `> Nível de Ego: ${s.nivelEgo}`, `> 🔥 Ego: [+${String(s.egoDado || '').replace(/^\+/, '')} ] - [${sg(num(s.egoBonus))} ]`,
    `> Nível de Ambição: ${s.nivelAmbicao}`, `> Posição: ${s.posicao}`, `> 🫁 Fôlego: ${s.folego.atual}${s.folego.max !== '' ? '/' + s.folego.max : ''}`, L, '', '**📊 ATRIBUTOS**');
  for (const a of ATRS) o.push(`> ${a.e} ${a.n}: [${sg(c.A[a.k].t)} ]//[ ${s.atr[a.k].dado} ]`);
  o.push(L);
  for (const a of ATRS) {
    o.push(`${a.e} ${a.n.toUpperCase()}`);
    for (const p of PERS[a.k]) { o.push(`> ${p.n}: [${sg(c.P[p.k].t)} ]`); if (p.star) o.push(`> ⭐ ${p.n} ${s.esp[p.k] || '?'}`); }
    o.push('');
  }
  o.push(L, '', '👕 POSIÇÃO:', s.posicaoTxt || '', '', L, '', '⭐ ESPECIALIDADES:', 'Chute, Passe ou Cabeceio Especial:', s.especialidades || '', '', L, '', '🎯 TREINOS/GANHOS:');
  s.treinos.forEach((t, i) => { if (i === 3) o.push('--'); o.push(`${(i % 3) + 1}: ${t}`); });
  o.push('', L, '', '🧠 HABILIDADES:');
  for (const h of s.habs) o.push(`${h.n} [Custo: ${h.custo}]`, 'Descrição da Habilidade:', h.d || '...', 'Bônus da Habilidade:', h.bonus || '...', '');
  o.push(L);
  return o.join('\n');
}
