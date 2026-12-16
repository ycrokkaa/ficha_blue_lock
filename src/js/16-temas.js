// ================= TEMAS (seletor) =================
// O tema já foi aplicado no <head> (blTema) antes de pintar. Aqui só fica o seletor.
function desenhaTemas() {
  const atual = document.documentElement.getAttribute('data-tema') || 'arena';
  $('#temas').innerHTML = Object.entries(BL_TEMAS).map(([id, T]) => `
    <button type="button" class="tema" data-tema-id="${id}" aria-pressed="${id === atual}">
      <span class="prev" data-tema="${id}"><b>${T.n}</b><span>${T.clima}</span>
        <span class="sw" aria-hidden="true">${['--bg', '--p', '--acc', '--acc2', '--ink'].map(v => `<i style="background:var(${v})"></i>`).join('')}</span>
      </span>
      <span class="cap">${id === atual ? '<strong>Em uso</strong>' : 'Usar este tema'}</span>
    </button>`).join('');
}
$('#bTema').addEventListener('click', () => {
  Object.keys(BL_TEMAS).forEach(blFonte); // carrega as fontes para a prévia
  desenhaTemas(); $('#dlgTema').showModal();
});
$('#bTemaOk').addEventListener('click', () => $('#dlgTema').close());
$('#temas').addEventListener('click', e => {
  const b = e.target.closest('[data-tema-id]'); if (!b) return;
  const t = blTema(b.dataset.temaId);
  try { localStorage.setItem('bl-tema', t); } catch (err) {}
  desenhaTemas(); toast('Tema ' + BL_TEMAS[t].n + ' aplicado');
  const nb = $(`[data-tema-id="${t}"]`); if (nb) nb.focus();
});
