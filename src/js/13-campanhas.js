/* ================= CAMPANHAS E PAINEL DO MESTRE ================= */
const MKEY = 'bl-mestre-v1';
const ESC0 = () => ({camp: '', rodada: 1, casa: 'Casa', fora: 'Visitante', gc: 0, gf: 0, lista: []});
const ESC = (() => { try { return Object.assign(ESC0(), JSON.parse(localStorage.getItem(MKEY) || '{}')); } catch (e) { return ESC0(); } })();
const escSave = () => { try { localStorage.setItem(MKEY, JSON.stringify(ESC)); } catch (e) {} };
let CAMPS = null, CAMP_FICHAS = [], campT = null, campMsg = ''; const CINFO = {};
const linkDe = id => location.origin + location.pathname + '?campanha=' + id;
async function campInfo(id) {
  if (CINFO[id]) return CINFO[id];
  const {data, error} = await SB.rpc('campanha_info', {cid: id}); if (error || !data || !data[0]) return null;
  return CINFO[id] = data[0];
}
async function loadCamps() {
  if (!SB || !RB) return;
  let {data, error} = await SB.from('campanhas').select('id,nome,classes,tipos').order('criada_em');
  if (error && /tipos/.test(error.message || '')) ({data, error} = await SB.from('campanhas').select('id,nome,classes').order('criada_em'));
  if (error) { campMsg = faltaTabela(String(error.message || error.code)) ? 'O banco não tem a tabela de campanhas: rode o arquivo supabase.sql no SQL Editor do Supabase.' : 'Não consegui ler suas campanhas: ' + error.message; CAMPS = []; return; }
  CAMPS = data || []; for (const c of CAMPS) { CINFO[c.id] = {nome: c.nome, sou_mestre: true, classes: c.classes || [], tipos: c.tipos || {}}; TIPOS_CAMP[c.id] = c.tipos || {}; }
  if (!CAMPS.find(c => c.id === ESC.camp)) { ESC.camp = CAMPS[0] ? CAMPS[0].id : ''; escSave(); }
  for (const f of fichas()) if (f.campId && !CINFO[f.campId]) await campInfo(f.campId);
}
async function loadCampFichas() {
  if (!SB || !RB || !ESC.camp) return;
  const {data, error} = await SB.from('fichas').select('user_id,id,dados,updated').eq('campanha_id', ESC.camp).eq('apagada', false);
  if (error) { campMsg = 'Erro ao ler as fichas da campanha.'; return; }
  CAMP_FICHAS = (data || []).map(r => ({...r.dados, id: r.id, updated: +r.updated, _dono: r.user_id}));
  campMsg = 'Atualizado às ' + new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit', second: '2-digit'});
  const g = $('#campGrid'); if (g && !g.querySelector('[data-armed]')) { g.innerHTML = campGrid(); const m = $('#campMsg'); if (m) m.textContent = campMsg; }
}
function campGrid() {
  if (!CAMP_FICHAS.length) return '<p class="note">Ninguém entrou ainda. Mande o link de convite acima.</p>';
  return CAMP_FICHAS.map(f => { const r = calcOf(f); if (!r) return ''; const {s, c} = r; const minha = f._dono === RB.uid;
    return `<article class="pj"><div class="pjh">${s.imagem ? `<img src="${esc(s.imagem)}" alt="">` : ''}<div><b>${esc(s.nome || 'Sem nome')}</b>
      <small class="note">${esc([s.classe && s.classe.nome, s.posicao, s.jogador && 'jogador: ' + s.jogador].filter(Boolean).join(' · '))}${minha ? ' · ficha sua' : ''}</small></div></div>
      <div class="pjv"><span>🫁 Fôlego</span><b>${esc(s.folego.atual === '' ? '—' : s.folego.atual)} / ${esc(s.folego.max === '' ? '—' : s.folego.max)}</b></div>${s.folego.max !== '' ? bar(num(s.folego.atual), num(s.folego.max)) : ''}
      ${s.folego.atual !== '' && exaustao(num(s.folego.atual)) ? `<p class="warn">${exaustao(num(s.folego.atual))}</p>` : ''}
      ${s.usos.length ? `<p class="note usos">${s.usos.slice(0, 3).map(u => `${esc(u.n)} <b>−${u.c}</b> <small>${tempo(u.t)}</small>`).join('<br>')}</p>` : ''}
      <div class="pjv"><span>🔥 Ego</span><b>${esc(s.egoDado || EGO_ROLL[s.nivelEgo] || '—')}${num(s.egoBonus) ? ' ' + sg(num(s.egoBonus)) : ''}</b><span>Despertar</span><b>${sg(num(s.despertar))}</b></div>
      <div class="pja">${ATRS.map(a => `<span title="${a.n}">${a.e}<b>${sg(c.A[a.k].t)}</b><small>${esc(c.A[a.k].dado)}</small></span>`).join('')}</div>
      <details><summary>Perícias</summary><div class="pjp">${ALLPER.map(p => `<span>${p.n}${p.k === 'saltoAgi' ? ' (Agi)' : p.k === 'saltoFis' ? ' (Fís)' : ''} <b>${sg(c.P[p.k].t)}</b></span>`).join('')}</div></details>
      <button class="sm ghost" data-act="campTirar" data-dono="${esc(f._dono || '')}" data-id="${esc(f.id)}" data-n="${esc(s.nome || 'Sem nome')}">Tirar da campanha</button></article>`; }).join('');
}
function vCamp() {
  if (!supaOn()) return `<div class="grid"><section class="p c12"><h2>Campanhas</h2><p class="note">As campanhas precisam do login Google (config.js com o Supabase). Sem isso, use Exportar / importar para mandar a ficha ao mestre.</p></section></div>`;
  if (!RB) return `<div class="grid"><section class="p c12"><h2>Campanhas</h2><p>Entre com o Google para criar uma campanha ou entrar numa.</p><button class="pri" id="bIn">Entrar com Google</button></section></div>`;
  const ms = CAMPS || []; const cur = ms.find(m => m.id === ESC.camp);
  const minhas = fichas().filter(f => !CAMP_FICHAS.some(x => x.id === f.id));
  const joga = fichas().filter(f => f.campId && !souMestre(f.campId));
  const top = `<section class="p c12"><h2>Campanhas <small>quem cria é o mestre</small></h2>
    <div class="row" style="align-items:end">
      ${ms.length ? `<label style="flex:1 1 220px">Campanha que eu mestro<select id="campSel">${ms.map(m => `<option value="${esc(m.id)}" ${m.id === ESC.camp ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label>` : ''}
      <label style="flex:1 1 200px">Nova campanha<input id="campNome" placeholder="ex.: Seleção Sub-20"></label><button class="sm" data-act="campNova">Criar campanha</button></div>
    ${cur ? `<div class="code"><span>Link de convite</span><code id="campLink">${esc(linkDe(cur.id))}</code><button class="sm ghost" data-act="campCopy">Copiar link</button></div>
      <p class="note">Quem abrir o link entra com o Google e escolhe qual ficha vai para a campanha. Você lê as fichas, mas não edita. Os jogadores passam a ver as classes desta campanha.</p>` : ''}
    ${joga.length ? `<h3>Campanhas em que eu jogo</h3><ul class="joga">${joga.map(f => `<li><b>${esc(f.nome || 'Sem nome')}</b> está em <b>${esc((CINFO[f.campId] || {}).nome || 'campanha')}</b> <button class="sm ghost" data-act="campSair" data-id="${esc(f.id)}">Sair da campanha</button></li>`).join('')}</ul>` : ''}
    ${campMsg && !cur ? `<p class="note">${esc(campMsg)}</p>` : ''}</section>`;
  if (!cur) return `<div class="grid">${top}</div>`;
  const ncl = (CLS_CAMP[cur.id] || []).length;
  return `<div class="grid">${top}
  <section class="p c12 shield"><h2>Escudo do mestre: ${esc(cur.nome)} <small>Fôlego e habilidades dos jogadores ao vivo</small></h2>
    <p class="note"><span id="campMsg">${esc(campMsg)}</span> · atualiza sozinho a cada 10 segundos <button class="sm ghost" data-act="campRef">Atualizar agora</button></p>
    ${minhas.length ? `<div class="row" style="gap:6px;align-items:end;margin:6px 0 12px"><label style="flex:0 1 260px">Pôr uma ficha minha<select id="campPoeMinha">${minhas.map(f => `<option value="${esc(f.id)}">${esc(f.nome || 'Sem nome')}</option>`).join('')}</select></label><button class="sm ghost" data-act="campPoeMinha">Pôr na campanha</button></div>` : ''}
    <div id="campGrid" class="pjgrid">${campGrid()}</div></section>
  ${vPartida()}
  <section class="p c12"><h2>Classes desta campanha <small>${ncl}</small></h2>
    <p class="note">São as classes que os jogadores da campanha podem escolher, além das oficiais. Crie e edite na aba Classes.</p>
    <div class="row"><a class="btn sm" href="#classes">Abrir Classes</a>${(DATA.classes || []).length ? '<button class="sm ghost" data-act="clTodas">Copiar todas as oficiais para cá</button>' : ''}</div></section></div>`;
}
// partida: placar, rodada e adversários do mestre (só neste navegador)
function vPartida() {
  const L = ESC.lista;
  return `<section class="p c12"><h2>Partida</h2>
    <div class="placar">
      <input data-esc="casa" value="${esc(ESC.casa)}" aria-label="Time da casa"><button class="sm ghost" data-act="campGol" data-l="gc" data-d="-1" aria-label="Gol a menos">−</button><b>${num(ESC.gc)}</b><button class="sm ghost" data-act="campGol" data-l="gc" data-d="1" aria-label="Gol">+</button>
      <span class="x">×</span>
      <button class="sm ghost" data-act="campGol" data-l="gf" data-d="-1" aria-label="Gol a menos">−</button><b>${num(ESC.gf)}</b><button class="sm ghost" data-act="campGol" data-l="gf" data-d="1" aria-label="Gol">+</button><input data-esc="fora" value="${esc(ESC.fora)}" aria-label="Time visitante">
    </div>
    <div class="row" style="align-items:end;margin-top:10px"><label style="flex:0 1 110px">Rodada<input type="number" data-esc="rodada" value="${esc(ESC.rodada)}"></label>
      <button class="sm" data-act="campProx">Próxima rodada</button><button class="sm ghost" data-act="campNovaPartida">Nova partida</button></div>
    <h3>Adversários e NPCs</h3>
    <div class="scroll"><table class="ini"><tr><th>Nome</th><th>Fôlego</th><th>Gastar</th><th>Notas</th><th></th></tr>
    ${L.map((x, i) => `<tr><td><input data-esc="lista.${i}.n" value="${esc(x.n)}" aria-label="Nome"></td>
      <td style="white-space:nowrap"><input type="number" data-esc="lista.${i}.fol" value="${esc(x.fol)}" aria-label="Fôlego atual" style="width:70px"> / <input type="number" data-esc="lista.${i}.max" value="${esc(x.max)}" aria-label="Fôlego máximo" style="width:70px"></td>
      <td style="white-space:nowrap">${[10, 12].map(n => `<button class="sm ghost" data-act="campNpcFol" data-i="${i}" data-c="${n}">−${n}</button>`).join('')}<button class="sm ghost" data-act="campNpcCheio" data-i="${i}">Encher</button></td>
      <td><input data-esc="lista.${i}.o" value="${esc(x.o || '')}" placeholder="marcação, condição…" aria-label="Notas"></td>
      <td><button class="del" data-act="campNpcDel" data-i="${i}" aria-label="Remover">×</button></td></tr>`).join('')}</table></div>
    <button class="sm ghost" data-act="campNpcAdd" style="margin-top:8px">+ Adversário</button>
    <p class="note">O placar e os adversários ficam só neste navegador. As fichas dos jogadores vêm do banco e você só lê.</p></section>`;
}
async function campTirar(dono, id, nome) {
  if (!SB || !RB || !ESC.camp) return;
  if (dono === RB.uid) {
    const all = loadLocal(); const f = all.fichas && all.fichas[id];
    if (f) { f.campId = ''; f.updated = Date.now(); if (S.id === id) S = migrate(f); saveLocal(all); try { await RB.save(f); } catch (e) { toast('Não consegui salvar: ' + (e.message || e)); return; } }
  } else {
    const {error} = await SB.rpc('campanha_tirar_ficha', {cid: ESC.camp, dono, fid: id});
    if (error) { toast('Não consegui tirar: ' + error.message); return; }
  }
  toast('“' + nome + '” saiu da campanha.'); await loadCampFichas(); render();
}
async function campPoeMinha(id) {
  const all = loadLocal(); const f = all.fichas && all.fichas[id]; if (!f || !ESC.camp) return;
  f.campId = ESC.camp; f.updated = Date.now(); if (S.id === id) S = migrate(f); saveLocal(all);
  try { await RB.save(f); } catch (e) { toast('Não consegui salvar: ' + (e.message || e)); return; }
  toast('“' + (f.nome || 'Sem nome') + '” entrou na campanha.'); await loadCampFichas(); render();
}
function campTimer(on) { clearInterval(campT); campT = null; if (on && SB && RB) campT = setInterval(() => { if (route() === 'campanhas' && !document.hidden && ESC.camp) loadCampFichas(); }, 10000); }
let campBusy = false;
async function enterCamp() { if (!(SB && RB) || campBusy) return; campBusy = true; try { if (CAMPS === null) { await loadCamps(); await loadClassesCamp(); if (route() === 'campanhas') render(); } await loadCampFichas(); } finally { campBusy = false; } campTimer(true); }
/* convite por link: ?campanha=<uuid> */
async function handleInvite() {
  const id = lsGet('bl-convite'); if (!id || !SB || !RB) return;
  const info = await campInfo(id);
  if (!info) { localStorage.removeItem('bl-convite'); toast('Convite inválido ou campanha apagada.'); return; }
  CLS_CAMP[id] = (info.classes || []).map(migraClasse); TIPOS_CAMP[id] = info.tipos || {};
  if (info.sou_mestre) { localStorage.removeItem('bl-convite'); ESC.camp = id; escSave(); location.hash = '#campanhas'; return; }
  const fs = fichas();
  $('#dlgConv').innerHTML = `<h2>Convite para a campanha</h2><p>Você foi chamado para <b>${esc(info.nome)}</b>. Qual ficha entra nela?</p>
    <label>Ficha<select id="convFicha">${fs.map(f => `<option value="${esc(f.id)}" ${f.id === S.id ? 'selected' : ''}>${esc(f.nome || 'Sem nome')}</option>`).join('')}<option value="__nova">Criar uma ficha nova</option></select></label>
    <p class="note">O mestre vai ver a ficha, mas não consegue editar nada.</p>
    <div class="row" style="margin-top:12px"><button class="pri" id="bConvOk">Entrar na campanha</button><button class="ghost" id="bConvNo">Agora não</button></div>`;
  $('#dlgConv').showModal();
  $('#bConvNo').onclick = () => { localStorage.removeItem('bl-convite'); $('#dlgConv').close(); };
  $('#bConvOk').onclick = async () => {
    const v = $('#convFicha').value;
    if (v === '__nova') { await saveNow(); S = blank(); } else if (v !== S.id) { await saveNow(); const f = loadLocal().fichas[v]; if (f) S = migrate(f); }
    S.campId = id; S.updated = Date.now(); await saveNow();
    localStorage.removeItem('bl-convite'); $('#dlgConv').close(); render(); refreshChars(); toast('A ficha entrou em ' + info.nome + '.');
  };
}
(() => { const p = new URLSearchParams(location.search); const c = p.get('campanha'); if (c && isUuid(c)) { try { localStorage.setItem('bl-convite', c); } catch (e) {} p.delete('campanha'); const q = p.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); } })();
