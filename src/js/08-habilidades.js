/* ================= ABA HABILIDADES ================= */
function blocoClasse(c, opts = {}) {
  if (!c) return '';
  const chips = L => L.length ? `<div class="chips">${L.map(b => `<span class="chip ${alvoDe(b.alvo) ? '' : 'bad'}"><b>${sg(num(b.v))}</b> ${esc(b.alvo)}</span>`).join('')}</div>` : '<span class="note">—</span>';
  const hab = (h, pas) => (h.n || h.d) ? `<article class="hab ${pas ? 'pas' : ''}"><header>${pas ? '<span class="tag">PASSIVA</span>' : ''}<b>${esc(h.n || 'Sem nome')}</b>${h.custo ? `<span class="custo">${esc(h.custo)}</span>` : ''}</header><p>${txt(h.d)}</p></article>` : '';
  const qtd = c.habs.filter(h => h.n || h.d).length;
  return `<div class="cls">
    <div class="clsh">${c.imagem ? `<img src="${esc(c.imagem)}" alt="">` : `<span class="clsemo">${esc(c.emoji || '🏆')}</span>`}
      <div><h3>${esc(c.nome)}${c.numero ? ` <small>classe ${esc(c.numero)}</small>` : ''}</h3>
      <div class="bon"><div><span class="note">Atributos</span>${chips(c.atr)}</div><div><span class="note">Perícias</span>${chips(c.per)}</div></div></div></div>
    ${hab(c.passiva, true)}${c.habs.map(h => hab(h)).join('')}
    ${!opts.semAviso && qtd < 4 ? `<p class="note">${qtd} de 4 habilidades cadastradas.</p>` : ''}</div>`;
}
function vHabs() {
  const habs = S.habs.map((h, i) => `<details class="hab own" ${h.aberta ? 'open' : ''}>
      <summary><b>${esc(h.n || 'Nova habilidade')}</b>${h.custo ? `<span class="custo">Custo: ${esc(h.custo)}</span>` : ''}</summary>
      <div class="row"><label style="flex:3 1 200px">Nome da habilidade${inp('habs.' + i + '.n', 'text', 'data-rn')}</label><label style="flex:1 1 90px">Custo${inp('habs.' + i + '.custo')}</label></div>
      <label>Descrição da habilidade${ta('habs.' + i + '.d')}</label>
      <label>Bônus da habilidade${ta('habs.' + i + '.bonus')}</label>
      <div class="row" style="justify-content:flex-end"><button class="sm ghost" data-act="rmHab" data-i="${i}">Excluir habilidade</button></div></details>`).join('');
  const tr = i => `<label class="tr"><span>${(i % 3) + 1}:</span>${inp('treinos.' + i)}</label>`;
  return `<div class="grid">
  <section class="p c7"><h2>Classe</h2>${S.classe ? blocoClasse(S.classe) : '<p class="note">Sem classe. Escolha uma na aba Ficha ou em Classes.</p>'}</section>
  <section class="p c5"><h2>🎯 Treinos / ganhos</h2>
    <div class="trs">${[0, 1, 2].map(tr).join('')}<hr>${[3, 4, 5].map(tr).join('')}</div></section>
  <section class="p c12"><h2>🧠 Habilidades próprias <small>custo padrão 10</small></h2>
    ${habs || '<p class="note">Nenhuma ainda.</p>'}
    <button class="sm" data-act="addHab" style="margin-top:8px">+ Habilidade</button></section>
  <section class="p c12"><h2>Anotações</h2>${ta('notas')}</section></div>`;
}
