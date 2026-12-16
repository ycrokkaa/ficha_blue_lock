/* ================= EVENTOS ================= */
const main = $('#main');
main.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'clq') { CF.q = t.value; keepScroll(render); return; }
  if (t.dataset.esc !== undefined) { setP(ESC, t.dataset.esc, t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value); escSave(); return; }
  const p = t.dataset.p; if (!p) return;
  const v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value;
  setP(S, p, v); queueSave();
  if (t.dataset.rn !== undefined) { const d = t.closest('details'); const b = d && d.querySelector('summary b'); if (b) b.textContent = v || 'Nova habilidade'; }
  if (t.dataset.r === 'names') { refreshChars(); upd(); return; }
  if (t.dataset.r !== undefined && (t.tagName === 'SELECT' || t.type === 'checkbox')) { keepScroll(render); return; }
  upd();
});
main.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.tipo) { const cat = t.dataset.tipo, x = tiposDe(cat).find(y => y.n === t.value); S.tipos = S.tipos || {}; if (x) S.tipos[cat] = {n: x.n, d: x.d}; else if (!t.value) delete S.tipos[cat]; queueSave(); keepScroll(render); return; }
  if (t.id === 'selClasse') { usarClasse(t.value); queueSave(); keepScroll(render); toast(S.classe ? 'Classe ' + S.classe.nome + ' na ficha.' : 'Ficha sem classe.'); return; }
  if (t.id === 'campSel') { ESC.camp = t.value; escSave(); CAMP_FICHAS = []; render(); loadCampFichas(); return; }
  if (t.dataset.img === 'ficha' && t.files[0]) imgFicha(t.files[0]);
});
function imgFicha(file) { comprimeImg(file, 360).then(u => { S.imagem = u; queueSave(); keepScroll(render); toast('Retrato salvo.'); }).catch(er => toast(er.message)); }
document.addEventListener('paste', e => {
  const z = document.activeElement && document.activeElement.closest && document.activeElement.closest('#main [data-pastei="ficha"]'); if (!z) return;
  const it = [...((e.clipboardData || {}).items || [])].find(x => x.type.startsWith('image/'));
  if (!it) { toast('A área de transferência não tem imagem.'); return; }
  e.preventDefault(); imgFicha(it.getAsFile());
});
main.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.closest('summary')) e.preventDefault();
  const a = b.dataset.act, i = +b.dataset.i;
  // ações que não mexem na ficha aberta
  if (a === 'hNova') { await saveNow(); S = blank(); await saveNow(); location.hash = '#ficha'; render(); refreshChars(); return; }
  if (a === 'hImp') { $('#bIO').click(); return; }
  if (a === 'tipoNovo') { const dest = $('#tnDest').value, cat = $('#tnCat').value, n = $('#tnNome').value.trim(), d = $('#tnDesc').value.trim(); if (!n) { toast('Dê um nome ao tipo.'); return; } if (tiposDe(cat).some(x => norm(x.n) === norm(n))) { toast('Já existe um tipo com esse nome.'); return; } if (await tipoNovo(dest, cat, n, d)) { keepScroll(render); toast('Tipo “' + n + '” criado' + (dest === 'local' ? ' neste navegador.' : ' na campanha.')); } return; }
  if (a === 'tipoDel') { armDel(b, 'Apagar?', async () => { if (await tipoApaga(b.dataset.dest, b.dataset.cat, i)) keepScroll(render); }); return; }
  if (a === 'tipoAtual') { const cat = b.dataset.cat, x = tiposDe(cat).find(t => t.n === S.tipos[cat].n); if (x) { S.tipos[cat] = {n: x.n, d: x.d}; queueSave(); keepScroll(render); } return; }
  if (a === 'hClasses') { location.hash = '#classes'; return; }
  if (a === 'hCamp') { location.hash = '#campanhas'; return; }
  if (a === 'hAbrir') { await saveNow(); const f = loadLocal().fichas[b.dataset.id]; if (f) { S = migrate(f); location.hash = '#ficha'; render(); refreshChars(); } return; }
  if (a === 'hDup') { const f = loadLocal().fichas[b.dataset.id]; if (!f) return; await saveNow(); const c = JSON.parse(JSON.stringify(f)); c.id = uid(); c.nome = (f.nome || 'Ficha') + ' (cópia)'; c.campId = ''; c.updated = Date.now(); S = migrate(c); await saveNow(); render(); return; }
  if (a === 'hDel') { armDel(b, 'Toque de novo', () => delFicha(b.dataset.id)); return; }
  if (a === 'clNova') { abreEditor(null, classeBlank()); return; }
  if (a === 'clDiscord') { abreEditor(null, classeBlank()); const d = $('#edCola'); if (d) d.focus(); return; }
  if (a === 'clEditar') { const x = classesDisp().find(y => y.key === b.dataset.k); if (x) abreEditor(x.key, x.c, x.origem === 'minha' ? 'm' : 'c:' + x.cid); return; }
  if (a === 'clCopiar') { const x = classesDisp().find(y => y.key === b.dataset.k); if (x) abreEditor(null, {...x.c, id: uid()}); return; }
  if (a === 'clDel') { armDel(b, 'Toque de novo para excluir', () => delClasse(b.dataset.k)); return; }
  if (a === 'clTodas') { copiaTodasOficiais(); return; }
  if (a.startsWith('camp')) { campAct(a, b); return; }
  if (S._vazia) return;
  const A = {
    clUsar() { usarClasse(b.dataset.k); toast('Classe ' + S.classe.nome + ' na ficha aberta (' + (S.nome || 'sem nome') + ').'); },
    atualizaClasse() { usarClasse(S.classe.ref); toast('Classe atualizada.'); },
    rmImg() { if (b.dataset.k === 'ficha') S.imagem = ''; },
    fol() { const mx = S.folego.max === '' ? Infinity : num(S.folego.max); S.folego.atual = Math.min(mx, num(S.folego.atual) + num(b.dataset.d)); },
    usar() { if (!gastaFolego(num(b.dataset.c), b.dataset.n)) return 'skip'; },
    folGasta() { const n = Math.abs(num(($('#folQ') || {}).value)); if (n && !gastaFolego(n, 'gasto manual')) return 'skip'; },
    folRecupera() { const n = Math.abs(num(($('#folQ') || {}).value)); const mx = S.folego.max === '' ? Infinity : num(S.folego.max); S.folego.atual = Math.min(mx, num(S.folego.atual) + n); toast(`+${n} Fôlego.`); },
    folGol() { const mx = S.folego.max === '' ? Infinity : num(S.folego.max); S.folego.atual = Math.min(mx, num(S.folego.atual) + 5); toast('Gol: +5 Fôlego.'); },
    folCheio() { S.folego.atual = S.folego.max === '' ? S.folego.atual : num(S.folego.max); },
    addHab() { S.habs.forEach(h => h.aberta = false); S.habs.push({id: uid(), n: '', custo: '10', d: '', bonus: '', aberta: true}); },
    rmHab() { armDel(b, 'Toque de novo', () => { S.habs.splice(i, 1); queueSave(); keepScroll(render); }); return 'skip'; }
  };
  if (!A[a]) return; if (A[a]() === 'skip') return; queueSave(); keepScroll(render);
});
async function campAct(a, b) {
  if (a === 'campNova') {
    const nome = ($('#campNome').value || '').trim() || 'Minha campanha';
    const {data, error} = await SB.from('campanhas').insert({nome}).select('id,nome,classes').single();
    if (error) { campMsg = faltaTabela(String(error.message || error.code)) ? 'O banco não tem a tabela de campanhas: rode o arquivo supabase.sql no SQL Editor do Supabase.' : 'Não consegui criar: ' + error.message; render(); return; }
    (CAMPS = CAMPS || []).push(data); CINFO[data.id] = {nome: data.nome, sou_mestre: true, classes: []}; CLS_CAMP[data.id] = []; TIPOS_CAMP[data.id] = {};
    ESC.camp = data.id; CAMP_FICHAS = []; campMsg = 'Campanha criada. Copie o link e mande para os jogadores.';
  }
  else if (a === 'campCopy') { const l = $('#campLink').textContent; if (!await copia(l, 'Link copiado.')) { const r = document.createRange(); r.selectNodeContents($('#campLink')); getSelection().removeAllRanges(); getSelection().addRange(r); toast('Link selecionado: copie com Ctrl+C.'); } return; }
  else if (a === 'campRef') { loadCampFichas(); return; }
  else if (a === 'campGol') { ESC[b.dataset.l] = Math.max(0, num(ESC[b.dataset.l]) + num(b.dataset.d)); }
  else if (a === 'campProx') ESC.rodada = num(ESC.rodada) + 1;
  else if (a === 'campNovaPartida') { armDel(b, 'Zerar placar e rodada?', () => { Object.assign(ESC, {rodada: 1, gc: 0, gf: 0}); ESC.lista.forEach(x => { x.fol = x.max; x.o = ''; }); escSave(); keepScroll(render); }); return; }
  else if (a === 'campNpcAdd') ESC.lista.push({n: 'Adversário ' + (ESC.lista.length + 1), fol: '', max: '', o: ''});
  else if (a === 'campNpcDel') ESC.lista.splice(+b.dataset.i, 1);
  else if (a === 'campNpcCheio') { const x = ESC.lista[+b.dataset.i]; x.fol = x.max; }
  else if (a === 'campNpcFol') { const x = ESC.lista[+b.dataset.i], n = num(b.dataset.c); x.fol = num(x.fol) - n; if (x.fol <= 0) toast(`${x.n || 'Adversário'} em ${x.fol} de Fôlego. ${exaustao(x.fol)}`); }
  else if (a === 'campPoeMinha') { const v = ($('#campPoeMinha') || {}).value; if (v) await campPoeMinha(v); return; }
  else if (a === 'campTirar') { armDel(b, 'Toque de novo para tirar', () => campTirar(b.dataset.dono, b.dataset.id, b.dataset.n)); return; }
  else if (a === 'campSair') { const id = b.dataset.id; const all = loadLocal(); const f = all.fichas && all.fichas[id]; if (!f) return; f.campId = ''; f.updated = Date.now(); if (S.id === id) S = migrate(f); saveLocal(all); if (RB) await RB.save(f).catch(() => {}); }
  escSave(); keepScroll(render);
}
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
$('#charSel').addEventListener('change', async e => { const f = (loadLocal().fichas || {})[e.target.value]; if (f) { await saveNow(); S = migrate(f); const all = loadLocal(); all.atual = S.id; saveLocal(all); render(); refreshChars(); } });
$('#bNew').addEventListener('click', async () => { await saveNow(); S = blank(); await saveNow(); if (route() !== 'ficha') location.hash = '#ficha'; else render(); refreshChars(); });
$('#bDup').addEventListener('click', async () => { if (S._vazia) return; await saveNow(); const c = JSON.parse(JSON.stringify(S)); c.id = uid(); c.nome = (S.nome || 'Ficha') + ' (cópia)'; c.campId = ''; c.updated = Date.now(); S = migrate(c); queueSave(); render(); refreshChars(); });
const dlg = $('#dlgIO');
$('#bIO').addEventListener('click', () => { $('#ioMsg').textContent = ''; $('#tImp').value = ''; dlg.showModal(); });
$('#bClose').addEventListener('click', () => dlg.close());
$('#bCopy').addEventListener('click', async () => { if (!await copia(JSON.stringify(S), 'Ficha copiada.')) { $('#tImp').value = JSON.stringify(S); $('#tImp').select(); $('#ioMsg').textContent = 'Não deu para copiar direto: o texto está na caixa, selecionado.'; } });
$('#bCopyTxt').addEventListener('click', async () => { const t = fichaTexto(S); if (await copia(t, 'Ficha copiada no formato do Discord.')) $('#ioMsg').textContent = 'Copiado. Cole no Discord.'; else { $('#tImp').value = t; $('#tImp').select(); $('#ioMsg').textContent = 'O texto está na caixa, selecionado: copie com Ctrl+C.'; } });
function importText(t) {
  try {
    const f = JSON.parse(t); if (!f || !f.atr || !f.per) throw 0;
    f.id = uid(); f.updated = Date.now(); f.campId = ''; S = migrate(f); saveNow(); render(); dlg.close(); toast('Ficha importada.');
  } catch (e) { $('#ioMsg').textContent = 'Esse texto não parece uma ficha deste site.'; }
}
$('#bImp').addEventListener('click', () => importText($('#tImp').value));
$('#fImp').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => importText(r.result); r.readAsText(f); e.target.value = ''; });
$('#bDown').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], {type: 'application/json'})); a.download = (S.nome || 'ficha').replace(/[^\wÀ-ÿ -]/g, '') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); $('#ioMsg').textContent = 'Arquivo baixado.'; });
$('#bDel').addEventListener('click', e => S._vazia ? null : armDel(e.currentTarget, 'Toque de novo para excluir “' + (S.nome || 'ficha') + '”', () => { dlg.close(); delFicha(S.id); }));
$('#bDelTop').addEventListener('click', e => S._vazia ? null : armDel(e.currentTarget, 'Confirmar exclusão', () => delFicha(S.id)));
document.addEventListener('click', e => {
  const id = e.target.id;
  if (id === 'bIn' || id === 'bIn2') loginGoogle();
  else if (id === 'bOut') logout();
  else if (id === 'bSem') { try { localStorage.setItem('bl-semconta', '1'); } catch (er) {} $('#dlgLogin').close(); }
});
