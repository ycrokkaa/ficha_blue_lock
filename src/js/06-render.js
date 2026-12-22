/* ================= RENDER ================= */
let C = {A: {}, P: {}, avisos: []};
const route = () => (location.hash || '#inicio').slice(1).split('?')[0];
const VIEWS = () => ({inicio: vHome, ficha: vFicha, jogo: vJogo, habilidades: vHabs, classes: vClasses, campanhas: vCamp, torneio: vTorneio});
let rendering = false;
function render() {
  if (rendering) return; rendering = true;
  const a = document.activeElement, fp = a && a.dataset && a.dataset.p, fid = a && a.id, pos = a && a.selectionStart;
  try { render_(); } finally { rendering = false; }
  const x = fp ? document.querySelector(`[data-p="${CSS.escape(fp)}"]`) : fid ? document.getElementById(fid) : null;
  if (x && x !== document.activeElement) { x.focus({preventScroll: true}); try { if (pos != null) x.setSelectionRange(pos, pos); } catch (_) {} }
}
function vSemFicha() {
  return `<div class="grid"><section class="p c12"><h2>Nenhuma ficha aberta</h2><p>Você está sem fichas. Esta parte do site mostra a ficha de um jogador, então só aparece quando existir uma.</p>
    <div class="row" style="margin-top:10px"><button class="pri" data-act="hNova">Criar ficha</button><button class="ghost" data-act="hImp">Importar ficha</button></div></section></div>`;
}
function render_() {
  C = calc(S); const r = route(); document.body.dataset.aba = r;
  document.querySelectorAll('#nav a').forEach(a => { const on = a.getAttribute('href') === '#' + r; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const daFicha = ['ficha', 'jogo', 'habilidades'].includes(r);
  $('#main').innerHTML = S._vazia && daFicha ? vSemFicha() : (VIEWS()[r] || vHome)();
  if (r === 'campanhas') enterCamp(); else campTimer(false);
  if (r === 'torneio') enterTorneio();
  upd();
}
function flat() {
  const m = {};
  for (const a of ATRS) { m['a' + a.k] = sg(C.A[a.k].t); m['as' + a.k] = partsTxt(C.A[a.k].parts); }
  for (const p of ALLPER) { m['p' + p.k] = sg(C.P[p.k].t); m['ps' + p.k] = partsTxt(C.P[p.k].parts); }
  for (const [k, x] of Object.entries(C.X || {})) { m['px' + k] = sg(x.t); m['pxs' + k] = partsTxt(x.parts); }
  for (const a of ATRS) { m['ad' + a.k] = C.A[a.k].auto; m['dd' + a.k] = C.A[a.k].dado; }
  m.pc = `${C.pc.usados} de ${C.pc.total}`;
  m.folego = `${S.folego.atual === '' ? '—' : S.folego.atual} / ${S.folego.max === '' ? '—' : S.folego.max}`;
  return m;
}
function upd() {
  C = calc(S); const m = flat();
  const sb = $('#statsBox'); if (sb) { const op = sb.querySelector('details[open]'); sb.innerHTML = statsHtml(C, S); if (op) sb.querySelector('details').open = true; }
  document.querySelectorAll('[data-k]').forEach(el => { const k = el.dataset.k; if (!(k in m)) return; if (el.dataset.ph !== undefined) el.placeholder = m[k]; else el.textContent = m[k]; });
}
