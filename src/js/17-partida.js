/* ================= PARTIDA ================= */
async function start() {
  const all = loadLocal(), fs = Object.values(all.fichas || {});
  if (window.BL_DATA) DATA = window.BL_DATA;
  else { try { const r = await fetch('data.json'); if (r.ok) DATA = await r.json(); } catch (e) {} }
  DATA.classes = (DATA.classes || []).map(migraClasse);
  S = all.fichas && all.fichas[all.atual] ? migrate(all.fichas[all.atual]) : fs[0] ? migrate(fs[0]) : semFicha();
  render(); refreshChars(); status(fs.length ? 'salvo neste navegador' : 'nenhuma ficha');
  if (supaOn()) initSupabase();
}
start();
// para testes automáticos e depuração no console
window.BL_DEBUG = () => ({S, C, calc, parseDiscord, classesDisp, fichaTexto, fichas, usarClasse, vPartida, campGrid});
