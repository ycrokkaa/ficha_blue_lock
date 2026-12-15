/* ================= INÍCIO ================= */
function vHome() {
  const fs = fichas(); if (!S._vazia && !fs.find(f => f.id === S.id) && S.updated) fs.push(S);
  fs.sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const cards = fs.map(f => { const r = calcOf(f); if (!r) return ''; const {s, c} = r;
    const top = ATRS.map(a => ({a, t: c.A[a.k].t})).sort((x, y) => y.t - x.t).slice(0, 3);
    return `<article class="fc ${s.id === S.id ? 'on' : ''}"><div class="fcimg">${s.imagem ? `<img src="${esc(s.imagem)}" alt="">` : '<span>⚽</span>'}</div>
      <div class="fcb"><b>${esc(s.nome || 'Sem nome')}</b><small>${esc([s.classe && s.classe.nome, s.posicao, s.perna && 'perna ' + s.perna].filter(Boolean).join(' · ') || 'sem classe')}</small>
      <small>${top.map(x => `${x.a.e} ${sg(x.t)}`).join('  ')}${s.campId && CINFO[s.campId] ? ' · ' + esc(CINFO[s.campId].nome) : ''}</small>
      <div class="row" style="gap:6px;margin-top:8px"><button class="sm pri" data-act="hAbrir" data-id="${esc(s.id)}">Abrir</button><button class="sm ghost" data-act="hDup" data-id="${esc(s.id)}">Duplicar</button><button class="sm ghost" data-act="hDel" data-id="${esc(s.id)}">Excluir</button></div></div></article>`; }).join('');
  const login = supaOn() && !RB;
  return `<div class="home">
  <section class="hero"><span class="hbg" aria-hidden="true">EGO</span>
    <h2>Monte o seu <em>personagem</em>.</h2><p>Ficha com bônus de classe somados sozinhos, passiva e habilidades à mão, e campanhas onde o mestre vê todo mundo.</p>
    <div class="choices">
      <button class="choice" data-act="hNova"><b>Criar ficha</b><small>Atributos, perícias, Ego, Fôlego e classe.</small></button>
      <button class="choice" data-act="hClasses"><b>Ver classes</b><small>${classesDisp().length} cadastrada(s). Crie, edite ou cole do Discord.</small></button>
      <button class="choice" data-act="hCamp"><b>Criar campanha</b><small>Você vira o mestre e convida por link.</small></button>
    </div>
    ${login ? `<p class="note" style="margin-top:14px">Entre com o Google para salvar na sua conta e usar campanhas. <button class="sm pri" id="bIn">Entrar com Google</button></p>` : ''}</section>
  <section class="p"><h2>Minhas fichas <small>${fs.length}</small></h2>
    ${cards ? `<div class="fcgrid">${cards}</div>` : '<p class="note">Nenhuma ficha ainda. Crie uma em Criar ficha.</p>'}</section></div>`;
}
