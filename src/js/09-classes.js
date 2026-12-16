/* ================= CLASSES ================= */
// Três origens:
//  · Oficiais   → data.js (gerado por tools/classes.js a partir de classes/*.txt). Só mudam por commit.
//  · Da campanha → coluna "classes" da campanha no Supabase. Quem edita é o mestre; os jogadores leem pelo convite.
//  · Minhas     → só neste navegador (para testar ou jogar sem conta).
// A ficha guarda uma CÓPIA da classe escolhida; se a origem mudar, a ficha avisa e oferece atualizar.
const CKEY = 'bl-classes-v1';
let CLS_CAMP = {}; // campId → [classes]
const libLoad = () => { try { return JSON.parse(localStorage.getItem(CKEY) || '[]').map(migraClasse); } catch (e) { return []; } };
const libSave = L => { try { localStorage.setItem(CKEY, JSON.stringify(L)); return true; } catch (e) { toast('Não deu para salvar: o navegador está sem espaço (imagens grandes?).'); return false; } };
const souMestre = cid => !!(CAMPS || []).find(c => c.id === cid);
const numClasse = c => { const n = parseInt(String(c.numero || '').replace(/\D/g, ''), 10); return isNaN(n) ? 1e9 : n; };
const ordem = (a, b) => numClasse(a) - numClasse(b) || a.nome.localeCompare(b.nome);
function classesDisp() {
  const out = [];
  for (const c of (DATA.classes || []).slice().sort(ordem)) out.push({key: 'o:' + c.id, c, grupo: 'Oficiais', origem: 'oficial'});
  const camps = new Set([S && S.campId, ...(CAMPS || []).map(x => x.id)].filter(Boolean));
  for (const cid of camps) for (const c of (CLS_CAMP[cid] || []).slice().sort(ordem)) out.push({key: 'c:' + cid + ':' + c.id, c, grupo: 'Da campanha', origem: 'campanha', cid});
  for (const c of libLoad().sort(ordem)) out.push({key: 'm:' + c.id, c, grupo: 'Minhas', origem: 'minha'});
  return out;
}
const podeEditar = x => x.origem === 'minha' || (x.origem === 'campanha' && souMestre(x.cid));
// lê as classes de cada campanha que interessa (as que eu narro vêm junto com a lista de campanhas)
async function loadClassesCamp() {
  if (!SB || !RB) return;
  for (const c of CAMPS || []) CLS_CAMP[c.id] = (c.classes || []).map(migraClasse);
  for (const f of fichas()) if (f.campId && !CLS_CAMP[f.campId]) { const i = await campInfo(f.campId); if (i) { CLS_CAMP[f.campId] = (i.classes || []).map(migraClasse); TIPOS_CAMP[f.campId] = i.tipos || {}; } }
}
async function salvaClassesCamp(cid, L) {
  const {error} = await SB.from('campanhas').update({classes: L}).eq('id', cid);
  if (error) { toast(faltaTabela(String(error.message || error.code)) || /classes/.test(error.message) ? 'Rode o supabase.sql de novo no Supabase (falta a coluna de classes).' : 'Não consegui salvar a classe: ' + error.message); return false; }
  CLS_CAMP[cid] = L.map(migraClasse); const cp = (CAMPS || []).find(c => c.id === cid); if (cp) cp.classes = L; return true;
}
function usarClasse(key) {
  const x = classesDisp().find(y => y.key === key);
  if (!x) { S.classe = null; return; }
  S.classe = migraClasse(JSON.parse(JSON.stringify(x.c))); S.classe.ref = key;
}

/* ---------- aba Classes ---------- */
let CF = {q: '', aberta: ''};
function vClasses() {
  const L = classesDisp(), q = norm(CF.q);
  const vis = q ? L.filter(x => norm(x.c.nome + ' ' + x.c.numero + ' ' + x.c.passiva.n + ' ' + x.c.habs.map(h => h.n).join(' ')).includes(q)) : L;
  const destinos = destinosEdicao();
  const grupos = ['Oficiais', 'Da campanha', 'Minhas'].map(g => {
    const G = vis.filter(x => x.grupo === g); if (!G.length) return '';
    return `<h3 class="gtit">${g} <small>${G.length}</small></h3><div class="cgrid">${G.map(x => {
      const usando = S.classe && S.classe.ref === x.key;
      return `<article class="ccard ${usando ? 'on' : ''}">
        ${blocoClasse(x.c, {semAviso: false})}
        <div class="row ca">
          ${S._vazia ? '' : `<button class="sm ${usando ? '' : 'pri'}" data-act="clUsar" data-k="${esc(x.key)}" ${usando ? 'disabled' : ''}>${usando ? 'Na ficha aberta' : 'Usar na ficha aberta'}</button>`}
          ${podeEditar(x) ? `<button class="sm ghost" data-act="clEditar" data-k="${esc(x.key)}">Editar</button><button class="sm ghost" data-act="clDel" data-k="${esc(x.key)}">Excluir</button>` : ''}
          ${x.origem === 'oficial' && destinos.length ? `<button class="sm ghost" data-act="clCopiar" data-k="${esc(x.key)}">Copiar para editar</button>` : ''}
        </div></article>`; }).join('')}</div>`;
  }).join('');
  const total = L.length;
  return `<div class="grid"><section class="p c12"><h2>Classes <small>${total} no total</small></h2>
    <p class="note">Cada classe tem número, bônus de atributo e perícia, uma passiva e as habilidades. A ficha guarda uma cópia da classe: se ela mudar aqui, a ficha avisa e pergunta se quer atualizar.</p>
    <div class="row" style="align-items:end">
      <label style="flex:2 1 220px">Buscar<input id="clq" value="${esc(CF.q)}" placeholder="nome, número, habilidade…"></label>
      <button class="pri" data-act="clNova">+ Criar classe</button>
      <button data-act="clDiscord">Colar do Discord</button>
      ${(CAMPS || []).length && (DATA.classes || []).length ? `<button class="ghost" data-act="clTodas">Copiar todas as oficiais para a campanha</button>` : ''}
    </div>
    ${!RB && supaOn() ? '<p class="note">Entre com o Google para guardar classes numa campanha e os jogadores verem.</p>' : ''}
  </section>
  <section class="p c12">${grupos || '<p class="note">Nenhuma classe encontrada.</p>'}</section></div>`;
}
function destinosEdicao() {
  return [['m', 'Minhas classes (só neste navegador)'], ...(CAMPS || []).map(c => ['c:' + c.id, 'Campanha: ' + c.nome])];
}

/* ---------- editor de classe (diálogo) ---------- */
let ED = null; // {key, dest, c, avisos}
function abreEditor(key, c, dest) {
  const ds = destinosEdicao();
  ED = {key, dest: dest || (ds[1] ? ds[1][0] : 'm'), c: migraClasse(JSON.parse(JSON.stringify(c))), avisos: [], cola: ''};
  if (!key && !ED.c.numero) ED.c.numero = String(proxNumero());
  desenhaEditor(); $('#dlgDiscord').showModal();
}
function proxNumero() { const ns = classesDisp().map(x => numClasse(x.c)).filter(n => n < 1e9); return ns.length ? Math.max(...ns) + 1 : 1; }
function desenhaEditor() {
  const c = ED.c, d = $('#dlgDiscord');
  const bon = k => `${c[k].map((b, i) => `<div class="brow"><input type="number" data-ed="${k}.${i}.v" value="${esc(b.v)}" aria-label="Valor">
      <select data-ed="${k}.${i}.alvo" aria-label="Alvo">${[...new Set([...(k === 'atr' ? ATRS.map(a => a.n) : PERNOMES), b.alvo])].filter(Boolean).map(o => `<option ${o === b.alvo ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
      <button class="del" data-ea="rmBon" data-k="${k}" data-i="${i}" aria-label="Remover">×</button></div>`).join('')}
      <button class="sm ghost" data-ea="addBon" data-k="${k}">+ bônus</button>`;
  const hab = (h, p, pas) => `<div class="ehab ${pas ? 'pas' : ''}"><div class="row">
      ${pas ? '<span class="tag">PASSIVA</span>' : ''}
      <label style="flex:3 1 180px">Nome<input data-ed="${p}.n" value="${esc(h.n)}"></label>
      <label style="flex:1 1 110px">Custo<input data-ed="${p}.custo" value="${esc(h.custo)}" placeholder="${pas ? '—' : '10/12 FOL'}"></label>
      ${pas ? '' : `<span class="row" style="gap:2px;align-self:end"><button class="sm ghost" data-ea="sobe" data-i="${p.split('.')[1]}" aria-label="Subir">↑</button><button class="del" data-ea="rmHab" data-i="${p.split('.')[1]}" aria-label="Remover habilidade">×</button></span>`}</div>
      <label>Efeito (uma linha por efeito; “+3 em Cabeceio” na passiva soma sozinho)<textarea data-ed="${p}.d">${esc(h.d)}</textarea></label></div>`;
  d.innerHTML = `<h2>${ED.key ? 'Editar classe' : 'Nova classe'}</h2>
  <details ${ED.key ? '' : 'open'} class="cola"><summary>Colar o texto do Discord (post da classe + tópico de habilidades)</summary>
    <textarea id="edCola" rows="7" placeholder="🏆 GLADIADOR:&#10;> CLASSE: 56&#10;> ATRIBUTOS:&#10;> +3 em Físico&#10;…&#10;v1- PASSIVA [CAMPEÃO DA ARENA]:&#10;> +3 em Cabeceio">${esc(ED.cola)}</textarea>
    <div class="row"><button class="sm" data-ea="ler">Ler texto e preencher</button><span class="note">Substitui nome, número, bônus, passiva e habilidades. A imagem fica.</span></div>
    ${ED.avisos.length ? `<div class="list">${ED.avisos.map(a => `<p class="warn">${esc(a)}</p>`).join('')}</div>` : ''}</details>
  <div class="pers" style="margin-top:12px">
    <div class="ret" tabindex="0" data-pastei="classe">${c.imagem ? `<img src="${esc(c.imagem)}" alt="">` : '<span>sem imagem</span>'}
      <div class="row"><label class="btn sm ghost">Enviar<input type="file" accept="image/*" data-img="classe" hidden></label>${c.imagem ? '<button class="sm ghost" data-ea="rmImg">Tirar</button>' : ''}</div></div>
    <div class="fields"><div class="row">
      <label style="flex:2 1 180px">Nome<input data-ed="nome" value="${esc(c.nome)}"></label>
      <label style="flex:0 1 110px">Nº da classe<input data-ed="numero" value="${esc(c.numero)}"></label>
      <label style="flex:0 1 80px">Emoji<input data-ed="emoji" value="${esc(c.emoji)}"></label></div>
      <label>Salvar em<select id="edDest">${destinosEdicao().map(([v, l]) => `<option value="${esc(v)}" ${v === ED.dest ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
    </div></div>
  <div class="row" style="align-items:start;margin-top:10px"><div style="flex:1 1 240px"><h3>Bônus em atributos</h3>${bon('atr')}</div><div style="flex:1 1 240px"><h3>Bônus em perícias</h3>${bon('per')}</div></div>
  <h3>Passiva e habilidades</h3>${hab(c.passiva, 'passiva', true)}${c.habs.map((h, i) => hab(h, 'habs.' + i)).join('')}
  <button class="sm ghost" data-ea="addHab">+ Habilidade</button>
  <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="ghost" data-ea="fechar">Cancelar</button><button class="pri" data-ea="salvar">Salvar classe</button></div>`;
}
async function salvaEditor() {
  const c = ED.c; c.nome = (c.nome || '').trim() || 'Sem nome';
  c.habs = c.habs.filter(h => h.n || h.d || h.custo);
  const dest = ED.dest, velho = ED.key;
  // tira da origem antiga, se mudou de lugar
  const tira = async k => {
    if (!k) return true;
    if (k.startsWith('m:')) { libSave(libLoad().filter(x => x.id !== k.slice(2))); return true; }
    if (k.startsWith('c:')) { const [, cid, id] = k.split(':'); return salvaClassesCamp(cid, (CLS_CAMP[cid] || []).filter(x => x.id !== id)); }
    return true;
  };
  let novaKey;
  if (dest === 'm') {
    const L = libLoad(); const i = L.findIndex(x => x.id === c.id); if (i >= 0) L[i] = c; else L.push(c);
    if (!libSave(L)) return; novaKey = 'm:' + c.id;
  } else {
    const cid = dest.slice(2); const L = (CLS_CAMP[cid] || []).slice(); const i = L.findIndex(x => x.id === c.id); if (i >= 0) L[i] = c; else L.push(c);
    if (!await salvaClassesCamp(cid, L)) return; novaKey = 'c:' + cid + ':' + c.id;
  }
  if (velho && velho !== novaKey) await tira(velho);
  if (S.classe && S.classe.ref === velho && velho !== novaKey) { S.classe.ref = novaKey; queueSave(); }
  $('#dlgDiscord').close(); ED = null; toast('Classe “' + c.nome + '” salva.'); keepScroll(render);
}
async function delClasse(key) {
  const x = classesDisp().find(y => y.key === key); if (!x) return;
  if (x.origem === 'minha') libSave(libLoad().filter(c => c.id !== x.c.id));
  else if (x.origem === 'campanha') { if (!await salvaClassesCamp(x.cid, (CLS_CAMP[x.cid] || []).filter(c => c.id !== x.c.id))) return; }
  toast('Classe “' + x.c.nome + '” excluída. As fichas que usavam continuam com a cópia.'); keepScroll(render);
}
async function copiaTodasOficiais() {
  const cid = souMestre(ESC.camp) ? ESC.camp : ((CAMPS || [])[0] || {}).id; if (!cid) return;
  const L = (CLS_CAMP[cid] || []).slice(); let n = 0;
  for (const c of DATA.classes || []) if (!L.some(x => norm(x.nome) === norm(c.nome))) { L.push(migraClasse({...JSON.parse(JSON.stringify(c)), id: uid()})); n++; }
  if (!n) { toast('A campanha já tem todas as classes oficiais.'); return; }
  if (await salvaClassesCamp(cid, L)) { toast(n + ' classe(s) copiada(s) para a campanha.'); keepScroll(render); }
}
// eventos do diálogo do editor
$('#dlgDiscord').addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'edCola') { ED.cola = t.value; return; }
  if (t.dataset.ed) setP(ED.c, t.dataset.ed, t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value);
});
$('#dlgDiscord').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'edDest') ED.dest = t.value;
  else if (t.dataset.img === 'classe' && t.files[0]) comprimeImg(t.files[0], 420).then(u => { ED.c.imagem = u; desenhaEditor(); }).catch(er => toast(er.message));
});
$('#dlgDiscord').addEventListener('click', e => {
  const b = e.target.closest('[data-ea]'); if (!b) return; e.preventDefault();
  const a = b.dataset.ea, i = +b.dataset.i, c = ED.c;
  if (a === 'fechar') { $('#dlgDiscord').close(); ED = null; return; }
  if (a === 'salvar') { salvaEditor(); return; }
  if (a === 'ler') {
    const r = parseDiscord(ED.cola); if (!ED.cola.trim()) { toast('Cole o texto primeiro.'); return; }
    const keep = {id: c.id, imagem: c.imagem}; ED.c = migraClasse({...r.c, ...keep, emoji: r.c.emoji || c.emoji}); ED.avisos = r.avisos;
    for (const b2 of [...ED.c.atr, ...ED.c.per]) if (!alvoDe(b2.alvo)) ED.avisos.push(`“${b2.alvo}” não é atributo nem perícia da ficha: confira.`);
  }
  else if (a === 'addBon') c[b.dataset.k].push({v: 1, alvo: b.dataset.k === 'atr' ? ATRS[0].n : PERNOMES[0]});
  else if (a === 'rmBon') c[b.dataset.k].splice(i, 1);
  else if (a === 'addHab') c.habs.push({n: '', custo: '', d: ''});
  else if (a === 'rmHab') { armDel(b, 'Remover?', () => { c.habs.splice(i, 1); desenhaEditor(); }); return; }
  else if (a === 'sobe') { if (i > 0) c.habs.splice(i - 1, 0, c.habs.splice(i, 1)[0]); }
  else if (a === 'rmImg') c.imagem = '';
  desenhaEditor();
});
$('#dlgDiscord').addEventListener('paste', e => {
  if (!e.target.closest('[data-pastei]')) return;
  const it = [...((e.clipboardData || {}).items || [])].find(x => x.type.startsWith('image/')); if (!it) return;
  e.preventDefault(); comprimeImg(it.getAsFile(), 420).then(u => { ED.c.imagem = u; desenhaEditor(); });
});
