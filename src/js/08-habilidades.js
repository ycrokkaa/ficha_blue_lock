/* ================= ABA HABILIDADES ================= */
// Fôlego: barra, botões e as últimas habilidades usadas
function folegoBox() {
  const a = num(S.folego.atual), m = num(S.folego.max);
  return `<section class="p c12 folbox"><div class="fol"><span>🫁 Fôlego <b class="folnum">${cv('folego', '')}</b></span>
    <button class="sm ghost" data-act="fol" data-d="-1" aria-label="Fôlego −1">−1</button><button class="sm ghost" data-act="fol" data-d="1" aria-label="Fôlego +1">+1</button>
    <label class="folq">Gastar/recuperar<input type="number" id="folQ" value="1" min="1"></label><button class="sm ghost" data-act="folGasta">Gastar</button><button class="sm ghost" data-act="folRecupera">Recuperar</button>
    <button class="sm ghost" data-act="folGol" title="Regra: após sair um gol, +5 de Fôlego">Gol +5</button><button class="sm ghost" data-act="folCheio" title="Regra: no intervalo recupera todo o Fôlego">Intervalo (encher)</button></div>
    ${S.folego.atual !== '' && exaustao(a) ? `<p class="warn">${exaustao(a)}</p>` : ''}
    ${S.folego.max === '' ? '<p class="note">Preencha o Fôlego máximo na aba Ficha para os botões “Usar” funcionarem.</p>' : bar(a, m)}
    ${S.usos.length ? `<p class="note usos">Últimas: ${S.usos.slice(0, 5).map(u => `${esc(u.n)} <b>−${u.c}</b> <small>(${tempo(u.t)})</small>`).join(' · ')}</p>` : ''}</section>`;
}
function gastaFolego(n, nome) {
  if (S.folego.max === '' && S.folego.atual === '') { toast('Preencha o Fôlego (atual e máximo) na aba Ficha primeiro.'); return false; }
  // Pode ficar negativo: a regra pune com exaustão e lesão, não proíbe.
  const at = num(S.folego.atual), fica = at - n;
  S.folego.atual = fica; S.usos.unshift({n: nome, c: n, t: Date.now()}); S.usos = S.usos.slice(0, 8);
  toast(fica > 0 ? `−${n} Fôlego: ${nome}. Restam ${fica}.` : `−${n} Fôlego: ${nome}. Fôlego em ${fica}. ${exaustao(fica)}`); return true;
}
function blocoClasse(c, opts = {}) {
  if (!c) return '';
  const ok = (b, pref) => pendente(b.alvo) || opcoesDe(b.alvo).every(o => alvoDe(o, pref) || pref === 'per');
  const chips = (L, pref) => L.length ? `<div class="chips">${L.map(b => `<span class="chip ${ok(b, pref) ? '' : 'bad'} ${pendente(b.alvo) ? 'pend' : ''}"><b>${sg(num(b.v))}</b> ${pendente(b.alvo) ? 'a definir' : esc(b.alvo)}</span>`).join('')}</div>` : '<span class="note">—</span>';
  const usar = h => opts.usar && !S._vazia ? custos(h.custo).map(n => `<button class="sm usar" data-act="usar" data-c="${n}" data-n="${esc(h.n || 'habilidade')}" title="Gasta ${n} de Fôlego">Usar −${n}</button>`).join('') : '';
  const hab = (h, pas) => (h.n || h.d) ? `<article class="hab ${pas ? 'pas' : ''}"><header>${pas ? '<span class="tag">PASSIVA</span>' : ''}<b>${esc(h.n || 'Sem nome')}</b>${h.custo ? `<span class="custo">${esc(h.custo)}</span>` : ''}${pas ? '' : usar(h)}</header><p>${txt(h.d)}</p></article>` : '';
  const qtd = c.habs.filter(h => h.n || h.d).length;
  return `<div class="cls">
    <div class="clsh">${c.imagem ? `<img src="${esc(c.imagem)}" alt="">` : `<span class="clsemo">${esc(c.emoji || '🏆')}</span>`}
      <div><h3>${esc(c.nome)}${c.numero ? ` <small>classe ${esc(c.numero)}</small>` : ''}</h3>
      <div class="bon"><div><span class="note">Atributos</span>${chips(c.atr, 'atr')}</div><div><span class="note">Perícias</span>${chips(c.per, 'per')}</div></div></div></div>
    ${hab(c.passiva, true)}${c.habs.map(h => hab(h)).join('')}
    ${!opts.semAviso && qtd < 2 ? `<p class="note">${qtd ? 'Só 1 habilidade cadastrada' : 'Nenhuma habilidade cadastrada'} (as classes do Discord têm a passiva e 2 habilidades na v1).</p>` : ''}</div>`;
}
function vHabs() {
  const habs = S.habs.map((h, i) => `<details class="hab own" ${h.aberta ? 'open' : ''}>
      <summary><b>${esc(h.n || 'Nova habilidade')}</b>${h.custo ? `<span class="custo">Custo: ${esc(h.custo)}</span>` : ''}${custos(h.custo).map(n => `<button class="sm usar" data-act="usar" data-c="${n}" data-n="${esc(h.n || 'habilidade')}">Usar −${n}</button>`).join('')}</summary>
      <div class="row"><label style="flex:3 1 200px">Nome da habilidade${inp('habs.' + i + '.n', 'text', 'data-rn')}</label><label style="flex:1 1 90px">Custo${inp('habs.' + i + '.custo')}</label></div>
      <label>Descrição da habilidade${ta('habs.' + i + '.d')}</label>
      <label>Bônus da habilidade${ta('habs.' + i + '.bonus')}</label>
      <div class="row" style="justify-content:flex-end"><button class="sm ghost" data-act="rmHab" data-i="${i}">Excluir habilidade</button></div></details>`).join('');
  const tr = i => `<label class="tr"><span>${(i % 3) + 1}:</span>${inp('treinos.' + i)}</label>`;
  return `<div class="grid">${folegoBox()}
  <section class="p c7"><h2>Classe</h2>${S.classe ? blocoClasse(S.classe, {usar: true}) : '<p class="note">Sem classe. Escolha uma na aba Ficha ou em Classes.</p>'}</section>
  <section class="p c5"><h2>🎯 Treinos / ganhos</h2>
    <div class="trs">${[0, 1, 2].map(tr).join('')}<hr>${[3, 4, 5].map(tr).join('')}</div></section>
  <section class="p c12"><h2>🧠 Habilidades próprias <small>custo padrão 10</small></h2>
    ${habs || '<p class="note">Nenhuma ainda.</p>'}
    <button class="sm" data-act="addHab" style="margin-top:8px">+ Habilidade</button></section>
  <section class="p c12"><h2>Anotações</h2>${ta('notas')}</section></div>`;
}
