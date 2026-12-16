/* ================= TORNEIO POR FASES (área do mestre) =================
   Inspirado na estrutura das seleções do anime (sem arte nem marca oficial):
   • Pontos corridos (1ª seleção / liga final): todos contra todos, 3/1/0, os N primeiros avançam e o artilheiro de cada time eliminado também.
   • Rouba-jogador (2ª seleção): quem vence leva um jogador do perdedor. Time que chega ao tamanho-alvo se classifica; time que fica abaixo do mínimo cai.
   • Desafio individual (1ª etapa da 2ª seleção): cada jogador precisa marcar a meta de gols sozinho.
   • Mata-mata (jogo decisivo): partidas avulsas, quem vence passa.
   Salva na campanha (só o mestre lê e escreve, pela RLS) ou, sem login, neste navegador. */
const T0 = () => ({nome: 'Torneio Blue Lock', blGol: 300, blAst: 150, blVit: 0, times: [], fases: [], fase: ''});
const FTIPOS = {
  liga: {n: 'Pontos corridos', d: 'Todos contra todos. Vitória 3, empate 1, derrota 0. Os primeiros avançam e o artilheiro de cada time eliminado também (como na 1ª seleção).'},
  rouba: {n: 'Rouba-jogador', d: 'Quem vence escolhe um jogador do time perdedor. O time que chega ao tamanho-alvo se classifica; quem fica abaixo do mínimo é eliminado (como na 2ª seleção).'},
  solo: {n: 'Desafio individual', d: 'Cada jogador tenta marcar a meta de gols sozinho. Quem bate a meta passa (como a 1ª etapa da 2ª seleção).'},
  mata: {n: 'Mata-mata', d: 'Partidas avulsas e decisivas. Quem vence passa (como o jogo contra a seleção sub-20).'}
};
const CORES = ['#1f6fe6', '#d62839', '#f2c14e', '#2a9d5c', '#7b2cbf', '#f77f00', '#00a6c8', '#e5e5e5', '#222831', '#ff4d9d'];
let tFichasDe = '', T = T0(), TKEY = '', tMsg = '', tSaveT = null, tVer = 0;
const tLocalKey = () => 'bl-torneio-v1:' + (tCamp() || 'local');
const tCamp = () => (SB && RB && (CAMPS || []).some(c => c.id === ESC.camp)) ? ESC.camp : '';
function tMigra(x) {
  const o = Object.assign(T0(), x && typeof x === 'object' ? x : {});
  o.times = (o.times || []).map(t => Object.assign({id: uid(), n: 'Time', cor: '#1f6fe6', jog: []}, t, {jog: (t.jog || []).map(j => Object.assign({id: uid(), n: 'Jogador', ficha: ''}, j))}));
  o.fases = (o.fases || []).map(f => Object.assign({id: uid(), tipo: 'liga', n: 'Fase', times: [], partidas: [], meta: 2, alvo: 5, min: 2, art: true, solo: {}}, f));
  return o;
}
async function loadTorneio() {
  const k = tLocalKey(); if (k === TKEY) return; TKEY = k; tMsg = '';
  let loc = null; try { loc = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {}
  T = tMigra(loc);
  const cid = tCamp(); if (!cid) return;
  const {data, error} = await SB.from('campanhas').select('torneio').eq('id', cid).single();
  if (error) { tMsg = /torneio/.test(error.message || '') ? 'O banco ainda não tem a coluna do torneio: rode o supabase.sql de novo no SQL Editor. Por enquanto salvo só neste navegador.' : 'Não consegui ler o torneio: ' + error.message; return; }
  if (data && data.torneio && Object.keys(data.torneio).length) T = tMigra(data.torneio);
}
function tSave() {
  try { localStorage.setItem(TKEY || tLocalKey(), JSON.stringify(T)); } catch (e) {}
  const cid = tCamp(); if (!cid || /coluna/.test(tMsg)) return;
  clearTimeout(tSaveT); const v = ++tVer;
  tSaveT = setTimeout(async () => {
    const {error} = await SB.from('campanhas').update({torneio: T}).eq('id', cid);
    const m = $('#tMsg'); if (v !== tVer) return;
    tMsg = error ? 'Não salvou no banco: ' + error.message : 'Salvo na campanha às ' + new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'});
    if (m) m.textContent = tMsg;
  }, 700);
}
async function enterTorneio() {
  if (SB && RB && CAMPS === null) { await loadCamps(); }
  if (SB && RB && ESC.camp && tFichasDe !== ESC.camp) { tFichasDe = ESC.camp; await loadCampFichas(); }
  const k = tLocalKey(); if (k !== TKEY) { await loadTorneio(); if (route() === 'torneio') keepScroll(render); }
}
/* ---------- consultas ---------- */
const tTime = id => T.times.find(t => t.id === id);
const tJog = id => { for (const t of T.times) { const j = t.jog.find(x => x.id === id); if (j) return {j, t}; } return null; };
const tFase = () => T.fases.find(f => f.id === T.fase) || T.fases[T.fases.length - 1];
const lum = h => { const c = String(h || '#000').replace('#', ''); const v = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const tinta = h => lum(h) > 0.22 ? '#111111' : '#ffffff';
const nomeJ = id => { const r = tJog(id); return r ? r.j.n : '(saiu do torneio)'; };
function venc(p) { if (!p.feita) return null; return num(p.ga) > num(p.gb) ? p.a : num(p.gb) > num(p.ga) ? p.b : 'empate'; }
function tabela(f) {
  const L = {}; for (const id of f.times) L[id] = {id, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, pts: 0};
  for (const p of f.partidas) {
    if (!p.feita || !L[p.a] || !L[p.b]) continue; const A = L[p.a], B = L[p.b], ga = num(p.ga), gb = num(p.gb);
    A.j++; B.j++; A.gp += ga; A.gc += gb; B.gp += gb; B.gc += ga;
    if (ga > gb) { A.v++; B.d++; A.pts += 3; } else if (gb > ga) { B.v++; A.d++; B.pts += 3; } else { A.e++; B.e++; A.pts++; B.pts++; }
  }
  return Object.values(L).sort((x, y) => y.pts - x.pts || y.v - x.v || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp);
}
function golsPorJog(partidas) { const g = {}; for (const p of partidas) if (p.feita) for (const x of p.gols || []) g[x.j] = (g[x.j] || 0) + num(x.q); return g; }
function classificados(f) {
  if (f.tipo === 'liga') {
    const tb = tabela(f), ok = tb.slice(0, num(f.meta) || 2).map(x => x.id), g = golsPorJog(f.partidas), arts = [];
    if (f.art) for (const r of tb.slice(num(f.meta) || 2)) { const t = tTime(r.id); if (!t) continue; const best = t.jog.map(j => [j, g[j.id] || 0]).sort((a, b) => b[1] - a[1])[0]; if (best && best[1] > 0) arts.push(best[0].id); }
    return {times: ok, jog: arts};
  }
  if (f.tipo === 'rouba') return {times: f.times.filter(id => { const t = tTime(id); return t && t.jog.length >= num(f.alvo); }), jog: []};
  if (f.tipo === 'solo') return {times: [], jog: Object.entries(f.solo || {}).filter(([, v]) => num(v) >= num(f.meta)).map(([k]) => k)};
  const w = f.partidas.map(venc).filter(x => x && x !== 'empate'); return {times: [...new Set(w)], jog: []};
}
function ranking() {
  const R = {};
  const add = (id, k, v) => { R[id] = R[id] || {id, g: 0, a: 0, j: 0, v: 0, bl: 0}; R[id][k] += v; };
  for (const f of T.fases) {
    for (const p of f.partidas) {
      if (!p.feita) continue; const w = venc(p);
      for (const [lado, tid] of [['ra', p.a], ['rb', p.b]]) for (const jid of p[lado] || []) { add(jid, 'j', 1); if (w === tid) { add(jid, 'v', 1); add(jid, 'bl', num(T.blVit)); } }
      for (const x of p.gols || []) { add(x.j, 'g', num(x.q)); add(x.j, 'bl', num(x.q) * num(T.blGol)); }
      for (const x of p.ast || []) { add(x.j, 'a', num(x.q)); add(x.j, 'bl', num(x.q) * num(T.blAst)); }
    }
    if (f.tipo === 'solo') for (const [jid, v] of Object.entries(f.solo || {})) { add(jid, 'g', num(v)); add(jid, 'bl', num(v) * num(T.blGol)); }
  }
  return Object.values(R).filter(r => tJog(r.id)).sort((a, b) => b.bl - a.bl || b.g - a.g);
}
/* ---------- telas ---------- */
const tIn = (p, v, extra = '') => `<input data-t="${esc(p)}" value="${esc(v ?? '')}" ${extra}>`;
const chipT = id => { const t = tTime(id); return t ? `<span class="tchip" style="--tc:${esc(t.cor)};--tt:${tinta(t.cor)}">${esc(t.n)}</span>` : '<span class="tchip">?</span>'; };
function vTorneio() {
  const cid = tCamp(), ms = CAMPS || [];
  const onde = cid ? `Salvando na campanha <b>${esc((ms.find(m => m.id === cid) || {}).nome || '')}</b>. Só você, como mestre, vê esta área.` : supaOn() && !RB ? 'Entre com o Google e crie uma campanha para o torneio ficar salvo no banco. Por enquanto fica só neste navegador.' : 'Fica só neste navegador. Crie uma campanha (aba Campanhas) para salvar no banco.';
  const f = tFase();
  return `<div class="grid">
  <section class="p c12"><h2>Torneio <small>área do mestre</small></h2>
    <div class="row" style="align-items:end">
      ${ms.length ? `<label style="flex:1 1 200px">Campanha<select id="tCampSel">${ms.map(m => `<option value="${esc(m.id)}" ${m.id === ESC.camp ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label>` : ''}
      <label style="flex:2 1 220px">Nome do torneio${tIn('nome', T.nome)}</label>
      <label style="flex:0 1 130px">BL por gol${tIn('blGol', T.blGol, 'type="number"')}</label>
      <label style="flex:0 1 150px">BL por assistência${tIn('blAst', T.blAst, 'type="number"')}</label>
      <label style="flex:0 1 150px">BL por vitória${tIn('blVit', T.blVit, 'type="number"')}</label></div>
    <p class="note">${onde} <span id="tMsg">${esc(tMsg)}</span></p></section>
  <section class="p c12"><h2>Times <small>${T.times.length}</small></h2>
    <div class="tgrid">${T.times.map(vTime).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="sm" data-ta="timeAdd">+ Time</button>${T.times.length ? '' : '<span class="note">Crie os times, escolha a cor e ponha os jogadores. Fichas da campanha aparecem na lista; NPCs você digita.</span>'}</div></section>
  <section class="p c12"><h2>Fases</h2>
    <div class="ftabs" role="tablist">${T.fases.map((x, i) => `<button role="tab" aria-selected="${f && x.id === f.id}" class="${f && x.id === f.id ? 'on' : ''}" data-ta="faseVer" data-id="${esc(x.id)}">${i + 1}ª · ${esc(x.n)}</button>`).join('')}
      <button class="sm ghost" data-ta="faseNova">+ Nova fase</button></div>
    ${f ? vFase(f) : '<p class="note">Nenhuma fase ainda. Crie os times e depois uma fase.</p>'}</section>
  ${vRanking()}</div>`;
}
function vTime(t) {
  const usados = new Set(T.times.flatMap(x => x.jog.map(j => j.ficha)).filter(Boolean));
  const livres = CAMP_FICHAS.filter(f => !usados.has(f.id));
  const i = T.times.indexOf(t);
  return `<article class="tcard" style="--tc:${esc(t.cor)};--tt:${tinta(t.cor)}">
    <div class="tch"><input type="color" data-t="times.${i}.cor" value="${esc(t.cor)}" aria-label="Cor do time" data-tr>${tIn(`times.${i}.n`, t.n, 'aria-label="Nome do time"')}<button class="del" data-ta="timeDel" data-id="${esc(t.id)}" aria-label="Apagar time">×</button></div>
    <ul class="tjog">${t.jog.map(j => `<li>${esc(j.n)}${j.ficha ? ' <small class="note">ficha</small>' : ''}<button class="del" data-ta="jogDel" data-id="${esc(j.id)}" aria-label="Tirar ${esc(j.n)}">×</button></li>`).join('') || '<li class="note">Sem jogadores</li>'}</ul>
    <div class="row" style="gap:6px">${livres.length ? `<select data-tsel="${esc(t.id)}" aria-label="Ficha da campanha"><option value="">+ ficha da campanha</option>${livres.map(f => `<option value="${esc(f.id)}">${esc(f.nome || 'Sem nome')}</option>`).join('')}</select>` : ''}
      <input data-tnpc="${esc(t.id)}" placeholder="+ NPC (Enter)" aria-label="Nome de um jogador NPC"></div></article>`;
}
function vFase(f) {
  const i = T.fases.indexOf(f), cl = classificados(f), tp = FTIPOS[f.tipo];
  const cfg = f.tipo === 'liga' ? `<label style="flex:0 1 150px">Classificam${tIn(`fases.${i}.meta`, f.meta, 'type="number" min="1" data-tr')}</label><label class="chk"><input type="checkbox" data-t="fases.${i}.art" ${f.art ? 'checked' : ''} data-tr> Artilheiro de time eliminado avança</label>`
    : f.tipo === 'rouba' ? `<label style="flex:0 1 150px">Tamanho-alvo${tIn(`fases.${i}.alvo`, f.alvo, 'type="number" min="2" data-tr')}</label><label style="flex:0 1 150px">Mínimo${tIn(`fases.${i}.min`, f.min, 'type="number" min="1" data-tr')}</label>`
    : f.tipo === 'solo' ? `<label style="flex:0 1 150px">Meta de gols${tIn(`fases.${i}.meta`, f.meta, 'type="number" min="1" data-tr')}</label>` : '';
  let corpo = '';
  if (f.tipo === 'liga') {
    const tb = tabela(f), n = num(f.meta) || 2;
    corpo = `<div class="scroll"><table class="liga"><tr><th>Pos</th><th>Time</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th><th>Pts</th></tr>
      ${tb.map((r, k) => `<tr class="${k < n ? 'sobe' : 'cai'}"><td>${k + 1}</td><td>${chipT(r.id)}</td><td>${r.j}</td><td>${r.v}</td><td>${r.e}</td><td>${r.d}</td><td>${r.gp}</td><td>${r.gc}</td><td>${sg(r.gp - r.gc)}</td><td><b>${r.pts}</b></td></tr>`).join('')}</table></div>
      <div class="row" style="margin:10px 0"><button class="sm" data-ta="ligaGerar">Gerar todos contra todos</button></div>`;
  } else if (f.tipo === 'rouba') {
    corpo = `<div class="tgrid">${f.times.map(id => { const t = tTime(id); if (!t) return ''; const st = t.jog.length >= num(f.alvo) ? '<b class="ok">classificado</b>' : t.jog.length < num(f.min) ? '<b class="cai">eliminado</b>' : `faltam ${num(f.alvo) - t.jog.length}`;
      return `<div class="tmini">${chipT(id)} <span>${t.jog.length} jogadores · ${st}</span></div>`; }).join('')}</div>`;
  } else if (f.tipo === 'solo') {
    const jogs = f.times.flatMap(id => (tTime(id) || {jog: []}).jog.map(j => ({j, id})));
    corpo = `<div class="scroll"><table class="ini"><tr><th>Jogador</th><th>Time</th><th>Gols</th><th></th></tr>${jogs.map(({j, id}) => `<tr><td>${esc(j.n)}</td><td>${chipT(id)}</td><td><input type="number" data-t="fases.${i}.solo.${j.id}" value="${esc((f.solo || {})[j.id] ?? '')}" style="width:90px" aria-label="Gols de ${esc(j.n)}" data-tr></td><td>${num((f.solo || {})[j.id]) >= num(f.meta) ? '<b class="ok">passou</b>' : ''}</td></tr>`).join('')}</table></div>`;
  }
  const parts = f.tipo === 'solo' ? '' : `<h3>Partidas</h3><div class="plist">${f.partidas.map((p, k) => vPartidaT(f, i, p, k)).join('') || '<p class="note">Nenhuma partida.</p>'}</div>
    <button class="sm ghost" data-ta="partAdd" style="margin-top:8px">+ Partida</button>`;
  const quem = [...cl.times.map(chipT), ...cl.jog.map(j => `<span class="tchip solo">${esc(nomeJ(j))}</span>`)];
  return `<div class="fase">
    <div class="row" style="align-items:end">
      <label style="flex:1 1 180px">Nome da fase${tIn(`fases.${i}.n`, f.n)}</label>
      <label style="flex:0 1 200px">Tipo<select data-t="fases.${i}.tipo" data-tr>${Object.entries(FTIPOS).map(([k, x]) => `<option value="${k}" ${k === f.tipo ? 'selected' : ''}>${x.n}</option>`).join('')}</select></label>${cfg}
      <button class="sm ghost" data-ta="faseDel" data-id="${esc(f.id)}">Apagar fase</button></div>
    <p class="note">${tp.d}</p>
    <div class="row" style="gap:6px;margin:6px 0 10px"><span class="note">Times nesta fase:</span>${T.times.map(t => `<label class="chk"><input type="checkbox" data-ta="faseTime" data-id="${esc(t.id)}" ${f.times.includes(t.id) ? 'checked' : ''}> ${esc(t.n)}</label>`).join('')}</div>
    ${corpo}${parts}
    <p class="avanca"><b>Avançam:</b> ${quem.join(' ') || '<span class="note">ninguém ainda</span>'}</p></div>`;
}
function vPartidaT(f, i, p, k) {
  const ts = f.times.map(id => tTime(id)).filter(Boolean), A = tTime(p.a), B = tTime(p.b), base = `fases.${i}.partidas.${k}`;
  const opt = sel => `<option value="">— time —</option>${ts.map(t => `<option value="${esc(t.id)}" ${t.id === sel ? 'selected' : ''}>${esc(t.n)}</option>`).join('')}`;
  const gq = (jid, l = 'gols') => ((p[l] || []).find(x => x.j === jid) || {}).q || '';
  const lado = (t, lbl) => t ? `<div class="gl"><b>${lbl} · ${esc(t.n)}</b><span class="glh"><span>Gols</span><span>Assist.</span></span>${t.jog.map(j => `<div class="glr"><span>${esc(j.n)}</span><input type="number" min="0" data-tgol="${esc(j.id)}" data-l="gols" data-pi="${i}.${k}" data-tid="${esc(t.id)}" value="${esc(gq(j.id))}" aria-label="Gols de ${esc(j.n)}"><input type="number" min="0" data-tgol="${esc(j.id)}" data-l="ast" data-pi="${i}.${k}" data-tid="${esc(t.id)}" value="${esc(gq(j.id, 'ast'))}" aria-label="Assistências de ${esc(j.n)}"></div>`).join('')}</div>` : '';
  const soma = (p.gols || []).reduce((s, x) => s + (x.t === p.a ? num(x.q) : 0), 0), somb = (p.gols || []).reduce((s, x) => s + (x.t === p.b ? num(x.q) : 0), 0);
  const aviso = p.feita && (soma !== num(p.ga) || somb !== num(p.gb)) ? `<p class="warn">Os gols por jogador (${soma} × ${somb}) não batem com o placar.</p>` : '';
  const w = venc(p), perd = w && w !== 'empate' ? (w === p.a ? B : A) : null;
  const roubo = f.tipo === 'rouba' && p.feita && perd ? `<label style="flex:1 1 220px">Jogador roubado por ${esc(tTime(w).n)}<select data-troubo="${i}.${k}"><option value="">— escolher —</option>${(p.roubo ? [{id: p.roubo, n: nomeJ(p.roubo)}] : []).concat(perd.jog.filter(j => j.id !== p.roubo)).map(j => `<option value="${esc(j.id)}" ${j.id === p.roubo ? 'selected' : ''}>${esc(j.n)}</option>`).join('')}</select></label>` : '';
  return `<article class="part ${p.feita ? 'feita' : ''}" style="--ca:${esc(A ? A.cor : 'var(--line2)')};--cb:${esc(B ? B.cor : 'var(--line2)')}">
    <div class="ph"><select data-t="${base}.a" data-tr aria-label="Time A">${opt(p.a)}</select>
      <input type="number" min="0" data-t="${base}.ga" value="${esc(p.ga)}" aria-label="Gols do time A" class="g"><span class="x">×</span><input type="number" min="0" data-t="${base}.gb" value="${esc(p.gb)}" aria-label="Gols do time B" class="g">
      <select data-t="${base}.b" data-tr aria-label="Time B">${opt(p.b)}</select>
      <input type="date" data-t="${base}.data" value="${esc(p.data)}" aria-label="Data"></div>
    <details><summary>Gols e assistências${(p.gols || []).length ? ` (${(p.gols || []).map(x => `${esc(nomeJ(x.j))}${num(x.q) > 1 ? ' ×' + num(x.q) : ''}`).join(', ')})` : ''}</summary><div class="gols">${lado(A, 'A')}${lado(B, 'B')}</div></details>
    ${aviso}<div class="row" style="align-items:end;gap:8px">
      <label class="chk"><input type="checkbox" data-t="${base}.feita" ${p.feita ? 'checked' : ''} data-tr data-tfeita="${i}.${k}"> Partida encerrada</label>${roubo}
      ${p.feita && A && B ? `<button class="sm pri" data-ta="cartao" data-pi="${i}.${k}">Ver resultado</button>` : ''}
      <button class="del" data-ta="partDel" data-pi="${i}.${k}" aria-label="Apagar partida">×</button></div></article>`;
}
function vRanking() {
  const R = ranking(); if (!R.length) return '';
  return `<section class="p c12"><h2>Ranking dos jogadores <small>BL acumulado no torneio</small></h2>
    <div class="scroll"><table class="liga"><tr><th>#</th><th>Jogador</th><th>Time</th><th>Jogos</th><th>Vitórias</th><th>Gols</th><th>Assist.</th><th>BL</th></tr>
    ${R.map((r, k) => { const x = tJog(r.id); return `<tr><td>${k + 1}</td><td>${esc(x.j.n)}</td><td>${chipT(x.t.id)}</td><td>${r.j}</td><td>${r.v}</td><td>${r.g}</td><td>${r.a}</td><td><b>${r.bl.toLocaleString('pt-BR')}</b></td></tr>`; }).join('')}</table></div></section>`;
}
/* ---------- cartão de resultado (canvas, baixa como PNG) ---------- */
function cartao(f, p) {
  const A = tTime(p.a), B = tTime(p.b), W = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = W;
  const g = cv.getContext('2d'), cs = getComputedStyle(document.documentElement);
  const fd = cs.getPropertyValue('--fd').trim() || 'sans-serif', fb = cs.getPropertyValue('--fb').trim() || 'sans-serif';
  // fundo: as duas cores em diagonal, escurecidas
  g.fillStyle = A.cor; g.fillRect(0, 0, W, W);
  g.fillStyle = B.cor; g.beginPath(); g.moveTo(W * 0.62, 0); g.lineTo(W, 0); g.lineTo(W, W); g.lineTo(W * 0.38, W); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, W);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let x = -W; x < W * 2; x += 46) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + W * 0.5, W); g.stroke(); }
  const txt = (t, x, y, font, cor = '#fff', al = 'center') => { g.font = font; g.fillStyle = cor; g.textAlign = al; g.fillText(t, x, y); };
  const fit = (t, max, size, fam) => { let s = size; g.font = `${s}px ${fam}`; while (g.measureText(t).width > max && s > 18) { s -= 2; g.font = `${s}px ${fam}`; } return `${s}px ${fam}`; };
  txt(String(T.nome || 'Torneio').toUpperCase(), W / 2, 110, fit(String(T.nome || '').toUpperCase(), W - 120, 64, fd));
  const dt = p.data ? new Date(p.data + 'T12:00').toLocaleDateString('pt-BR', {weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'}) : '';
  txt((f.n + (dt ? ' · ' + dt : '')).toUpperCase(), W / 2, 162, `600 30px ${fb}`, 'rgba(255,255,255,.85)');
  txt(`${num(p.ga)} - ${num(p.gb)}`, W / 2, 430, `260px ${fd}`);
  const w = venc(p), lbl = t => f.tipo === 'liga' ? `+${w === 'empate' ? 1 : w === t.id ? 3 : 0} PONTOS` : w === 'empate' ? 'EMPATE' : w === t.id ? 'VITÓRIA' : 'DERROTA';
  for (const [t, x] of [[A, W * 0.26], [B, W * 0.74]]) {
    g.fillStyle = t.cor; g.fillRect(x - 210, 490, 420, 92); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(x - 210, 490, 420, 92);
    txt(t.n.toUpperCase(), x, 552, fit(t.n.toUpperCase(), 390, 48, fd), tinta(t.cor));
    txt(lbl(t), x, 626, `700 30px ${fb}`, '#fff');
  }
  txt('VS', W / 2, 552, `56px ${fd}`);
  const bl = v => v ? ` (+${v.toLocaleString('pt-BR')} BL)` : '';
  const lista = t => [...(p.gols || []).filter(x => x.t === t.id && num(x.q) > 0).map(x => `⚽ ${nomeJ(x.j).toUpperCase()}${num(x.q) > 1 ? ' ×' + num(x.q) : ''}${bl(num(x.q) * num(T.blGol))}`),
    ...(p.ast || []).filter(x => x.t === t.id && num(x.q) > 0).map(x => `${nomeJ(x.j).toUpperCase()} · ASSIST.${num(x.q) > 1 ? ' ×' + num(x.q) : ''}${bl(num(x.q) * num(T.blAst))}`)];
  for (const [t, x] of [[A, W * 0.26], [B, W * 0.74]]) lista(t).slice(0, 8).forEach((s, k) => { let z = 34; g.font = `700 ${z}px ${fb}`; while (g.measureText(s).width > 440 && z > 18) { z -= 2; g.font = `700 ${z}px ${fb}`; } g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(s, x, 700 + k * 46); });
  if (f.tipo === 'rouba' && p.roubo && w && w !== 'empate') txt(`${tTime(w).n.toUpperCase()} LEVA ${nomeJ(p.roubo).toUpperCase()}`, W / 2, 1040, `700 30px ${fb}`, '#fff');
  return cv;
}
function abreCartao(fi, pi) {
  const f = T.fases[fi], p = f && f.partidas[pi]; if (!p) return;
  const cv = cartao(f, p), url = cv.toDataURL('image/png');
  const nome = `resultado-${(tTime(p.a) || {}).n || 'A'}-x-${(tTime(p.b) || {}).n || 'B'}.png`.replace(/[^\w.-]+/g, '-');
  $('#dlgCartao').innerHTML = `<h2>Resultado da partida</h2><img src="${url}" alt="Cartão do resultado: ${esc((tTime(p.a) || {}).n)} ${num(p.ga)} a ${num(p.gb)} ${esc((tTime(p.b) || {}).n)}" class="cartao">
    <div class="row" style="margin-top:12px;justify-content:flex-end"><a class="btn pri" href="${url}" download="${esc(nome)}">Baixar imagem</a><button class="ghost" id="bCartaoOk">Fechar</button></div>`;
  $('#dlgCartao').showModal(); $('#bCartaoOk').onclick = () => $('#dlgCartao').close();
}
/* ---------- ações ---------- */
function tRe() { tSave(); keepScroll(render); }
function snapshot(p) { p.ra = ((tTime(p.a) || {}).jog || []).map(j => j.id); p.rb = ((tTime(p.b) || {}).jog || []).map(j => j.id); }
function aplicaRoubo(f, p, jid) {
  const w = venc(p); if (!w || w === 'empate') return;
  const perd = tTime(w === p.a ? p.b : p.a), win = tTime(w);
  if (p.roubo) { const r = tJog(p.roubo); if (r && r.t.id === win.id) { win.jog = win.jog.filter(j => j.id !== p.roubo); perd.jog.push(r.j); } }
  p.roubo = jid || '';
  if (jid) { const r = tJog(jid); if (r && r.t.id === perd.id) { perd.jog = perd.jog.filter(j => j.id !== jid); win.jog.push(r.j); } }
}
main.addEventListener('click', e => {
  const b = e.target.closest('[data-ta]'); if (!b || route() !== 'torneio') return;
  const a = b.dataset.ta, id = b.dataset.id, f = tFase();
  const [fi, pi] = String(b.dataset.pi || '').split('.').map(Number);
  if (a === 'timeAdd') { T.times.push({id: uid(), n: 'Time ' + String.fromCharCode(65 + T.times.length), cor: CORES[T.times.length % CORES.length], jog: []}); return tRe(); }
  if (a === 'timeDel') return armDel(b, 'Apagar time?', () => { T.times = T.times.filter(t => t.id !== id); for (const x of T.fases) x.times = x.times.filter(t => t !== id); tRe(); });
  if (a === 'jogDel') { for (const t of T.times) t.jog = t.jog.filter(j => j.id !== id); return tRe(); }
  if (a === 'faseVer') { T.fase = id; return tRe(); }
  if (a === 'faseNova') {
    const ant = tFase(), cl = ant ? classificados(ant) : {times: T.times.map(t => t.id)};
    const nf = {id: uid(), tipo: ant ? 'rouba' : 'liga', n: ant ? 'Nova fase' : '1ª seleção', times: cl.times.length ? cl.times : T.times.map(t => t.id), partidas: [], meta: 2, alvo: 5, min: 2, art: true, solo: {}};
    T.fases.push(nf); T.fase = nf.id; return tRe();
  }
  if (a === 'faseDel') return armDel(b, 'Apagar fase?', () => { T.fases = T.fases.filter(x => x.id !== id); T.fase = ''; tRe(); });
  if (a === 'faseTime' && f) { f.times = b.checked ? [...new Set([...f.times, id])] : f.times.filter(x => x !== id); return tRe(); }
  if (a === 'ligaGerar' && f) {
    const ts = f.times, ja = new Set(f.partidas.map(p => [p.a, p.b].sort().join('|'))); let n = 0;
    for (let x = 0; x < ts.length; x++) for (let y = x + 1; y < ts.length; y++) { const k = [ts[x], ts[y]].sort().join('|'); if (!ja.has(k)) { f.partidas.push({id: uid(), a: ts[x], b: ts[y], ga: 0, gb: 0, gols: [], data: '', feita: false}); n++; } }
    toast(n ? n + ' partidas criadas.' : 'Todas as partidas já existem.'); return tRe();
  }
  if (a === 'partAdd' && f) { f.partidas.push({id: uid(), a: f.times[0] || '', b: f.times[1] || '', ga: 0, gb: 0, gols: [], data: new Date().toISOString().slice(0, 10), feita: false}); return tRe(); }
  if (a === 'partDel') return armDel(b, 'Apagar partida?', () => { const F = T.fases[fi], p = F.partidas[pi]; if (p && p.roubo) aplicaRoubo(F, p, ''); F.partidas.splice(pi, 1); tRe(); });
  if (a === 'cartao') return abreCartao(fi, pi);
});
main.addEventListener('input', e => {
  const t = e.target; if (route() !== 'torneio') return;
  if (t.dataset.t !== undefined) {
    const v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value;
    setP(T, t.dataset.t, v);
    if (t.dataset.tfeita) { const [fi, pi] = t.dataset.tfeita.split('.').map(Number); const F = T.fases[fi], p = F.partidas[pi]; if (v) snapshot(p); else if (p.roubo) aplicaRoubo(F, p, ''); }
    if (t.dataset.tr !== undefined && (t.tagName === 'SELECT' || t.type === 'checkbox' || t.type === 'color')) return tRe();
    tSave(); return;
  }
  if (t.dataset.tgol) {
    const [fi, pi] = t.dataset.pi.split('.').map(Number), p = T.fases[fi].partidas[pi];
    const l = t.dataset.l === 'ast' ? 'ast' : 'gols';
    p[l] = (p[l] || []).filter(x => x.j !== t.dataset.tgol); if (num(t.value) > 0) p[l].push({j: t.dataset.tgol, t: t.dataset.tid, q: num(t.value)});
    tSave();
  }
});
main.addEventListener('change', e => {
  const t = e.target; if (route() !== 'torneio') return;
  if (t.dataset.t !== undefined && t.dataset.tr !== undefined && t.type === 'number') return tRe();
  if (t.dataset.t !== undefined && /\.(ga|gb)$/.test(t.dataset.t)) return tRe();
  if (t.id === 'tCampSel') { ESC.camp = t.value; escSave(); CAMP_FICHAS = []; TKEY = ''; tFichasDe = ''; enterTorneio(); return; }
  if (t.dataset.tsel && t.value) { const f = CAMP_FICHAS.find(x => x.id === t.value), tm = tTime(t.dataset.tsel); if (f && tm) tm.jog.push({id: uid(), n: f.nome || 'Sem nome', ficha: f.id}); return tRe(); }
  if (t.dataset.troubo) { const [fi, pi] = t.dataset.troubo.split('.').map(Number), F = T.fases[fi]; aplicaRoubo(F, F.partidas[pi], t.value); return tRe(); }
});
main.addEventListener('keydown', e => {
  const t = e.target; if (route() !== 'torneio' || !t.dataset.tnpc || e.key !== 'Enter' || !t.value.trim()) return;
  const tm = tTime(t.dataset.tnpc); if (tm) tm.jog.push({id: uid(), n: t.value.trim(), ficha: ''}); tRe();
  const x = document.querySelector(`[data-tnpc="${CSS.escape(tm.id)}"]`); if (x) x.focus();
});
