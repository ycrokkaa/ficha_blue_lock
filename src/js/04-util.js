/* ================= UTIL ================= */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const $ = q => document.querySelector(q);
const getP = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
function setP(o, p, v) { const k = p.split('.'); let x = o; for (let i = 0; i < k.length - 1; i++) { if (x[k[i]] == null) x[k[i]] = /^\d+$/.test(k[i + 1]) ? [] : {}; x = x[k[i]]; } x[k[k.length - 1]] = v; }
const inp = (p, type = 'text', extra = '') => {
  const v = getP(S, p);
  if (type === 'checkbox') return `<input type="checkbox" data-p="${esc(p)}" ${v ? 'checked' : ''} ${extra}>`;
  return `<input type="${type}" data-p="${esc(p)}" value="${esc(v ?? '')}" ${type === 'number' ? 'inputmode="numeric"' : ''} ${extra}>`;
};
const sel = (p, opts, extra = '') => {
  const v = getP(S, p);
  return `<select data-p="${esc(p)}" ${extra}>${opts.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(v ?? '') === String(val) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
};
const ta = (p, ph = '', extra = '') => `<textarea data-p="${esc(p)}" placeholder="${esc(ph)}" ${extra}>${esc(getP(S, p) || '')}</textarea>`;
// valor calculado que se atualiza sem redesenhar a página
const cv = (k, v) => `<span data-k="${esc(k)}">${esc(v)}</span>`;
const partsTxt = ps => ps.filter((x, i) => i === 0 || x.v).map(x => `${sg(x.v)} ${x.l}`).join(' · ');
let toastT = 0;
function toast(t) { const e = $('#toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3800); }
const status = t => { const e = $('#status'); if (e) e.textContent = t; };
const lsGet = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
// excluir com dois toques, sem alert/confirm
function armDel(b, label, go) {
  const old = b.dataset.old || b.textContent;
  if (b.dataset.armed) { delete b.dataset.armed; b.textContent = old; b.classList.remove('danger'); delete b.dataset.old; go(); return; }
  b.dataset.armed = '1'; b.dataset.old = old; b.textContent = label; b.classList.add('danger');
  setTimeout(() => { if (b.isConnected && b.dataset.armed) { delete b.dataset.armed; delete b.dataset.old; b.textContent = old; b.classList.remove('danger'); } }, 4000);
}
const keepScroll = fn => { const sc = scrollY; fn(); scrollTo(0, sc); };
const txt = t => esc(t || '').replace(/\n/g, '<br>');
// reduz e comprime imagem antes de salvar (dataURL)
function comprimeImg(file, max) {
  return new Promise((ok, no) => {
    if (!file || !/^image\//.test(file.type)) return no(new Error('isso não é uma imagem'));
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const r = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .84));
    };
    img.onerror = () => no(new Error('imagem inválida')); img.src = url;
  });
}
// "10/12 FOL" → [10, 12]; "10" → [10]. Cada número vira um botão de gastar (o site não decide qual vale).
// "10/12 FOL" → [10, 12]. "X+2" (custo que depende do oponente) não vira botão: use o campo Gastar.
const custos = t => [...new Set([...String(t || '').matchAll(/(?:^|[^+\d])(\d+)/g)].map(m => +m[1]).filter(n => n > 0))].slice(0, 4);
function bar(a, b) { const p = b ? Math.max(0, Math.min(100, a / b * 100)) : 0; return `<div class="bar"><i style="width:${p}%"></i></div>`; }
const tempo = t => { const s = Math.round((Date.now() - t) / 1000); return s < 60 ? 'agora' : s < 3600 ? Math.floor(s / 60) + ' min' : new Date(t).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'}); };
async function copia(t, okMsg) {
  try { await navigator.clipboard.writeText(t); toast(okMsg); return true; } catch (e) { return false; }
}
