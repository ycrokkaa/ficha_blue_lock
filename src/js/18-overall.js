/* ================= OVERALL E GRÁFICO DE ESTATÍSTICAS ================= */
// Cálculo baseado no sistema (#sistema › Atributos e Perícias › Evolução dos Atributos, confirmado pelo mestre):
//  • o atributo só define quantos d20 rolar (1 dado a cada 4 pontos); rola todos e fica com o MAIOR;
//  • soma a perícia do teste. Para o gráfico, usamos a média das perícias daquele atributo.
//  Valor esperado do teste: V = E[maior de N d20] + média das perícias dele.
//  Nota (1–99) = 40 + 3,5 × (V − 10,5). 1 dado sem perícia (V = 10,5) vale 40.
//  Overall = metade média dos 8 atributos + metade média dos 3 melhores (no Blue Lock, a "arma" pesa).
const EMAX = n => { let s = 0; for (let k = 1; k <= 20; k++) s += 1 - Math.pow((k - 1) / 20, n); return s; };
const nDados = (dado, t) => { const m = String(dado || '').match(/(\d+)\s*d/i); return m ? +m[1] : Math.max(1, Math.floor(num(t) / 4) + 1); };
const NOTA = v => Math.max(1, Math.min(99, Math.round(40 + 3.5 * (v - 10.5))));
const GRAU = n => n >= 90 ? 'S' : n >= 80 ? 'A' : n >= 70 ? 'B' : n >= 60 ? 'C' : n >= 50 ? 'D' : 'E';
function overallDe(c) {
  const ax = ATRS.map(a => {
    const A = c.A[a.k], ps = PERS[a.k].map(p => c.P[p.k].t), mp = ps.reduce((x, y) => x + y, 0) / ps.length;
    const n = nDados(A.dado, A.t), v = EMAX(n) + mp, nota = NOTA(v);
    return {k: a.k, n: a.n, e: a.e, nota, g: GRAU(nota), v, dados: n};
  });
  const ord = ax.map(x => x.nota).sort((a, b) => b - a);
  const media = ord.reduce((x, y) => x + y, 0) / ord.length, top = (ord[0] + ord[1] + ord[2]) / 3;
  const ovr = Math.round((media + top) / 2);
  return {ax, ovr, g: GRAU(ovr), media: Math.round(media), top: Math.round(top)};
}
// Radar de 8 pontas em SVG (cores do tema).
function radarSvg(o, opt = {}) {
  const W = opt.w || 360, cx = W / 2, cy = W / 2, R = W * 0.3, N = o.ax.length;
  const pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const poly = r => o.ax.map((_, i) => pt(i, r).map(x => x.toFixed(1)).join(',')).join(' ');
  const grid = [0.25, 0.5, 0.75, 1].map(f => `<polygon points="${poly(R * f)}" class="rg"/>`).join('');
  const spokes = o.ax.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="rg"/>`; }).join('');
  const rr = n => R * Math.max(0, n - 30) / 69;
  const val = o.ax.map((a, i) => pt(i, rr(a.nota)).map(x => x.toFixed(1)).join(',')).join(' ');
  const labels = o.ax.map((a, i) => {
    const [x, y] = pt(i, R + W * 0.105), [nx, ny] = pt(i, rr(a.nota) + 14);
    return `<text x="${x.toFixed(1)}" y="${(y - 7).toFixed(1)}" class="rl">${esc(a.n)}</text><text x="${x.toFixed(1)}" y="${(y + 13).toFixed(1)}" class="rgr g${a.g}">${a.g}</text>`
      + `<text x="${nx.toFixed(1)}" y="${(ny + 4).toFixed(1)}" class="rn">${a.nota}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${W}" class="radar" role="img" aria-label="Gráfico de estatísticas: ${o.ax.map(a => `${a.n} ${a.nota} (${a.g})`).join(', ')}. Overall ${o.ovr}.">
    ${grid}${spokes}<polygon points="${val}" class="rv"/>${labels}</svg>`;
}
function statsHtml(c, s) {
  const o = overallDe(c);
  return `<div class="stats">
    <div class="ovr"><b class="ovn">${esc(s.nome || 'Jogador')}</b>${s.imagem ? `<img src="${esc(s.imagem)}" alt="">` : ''}<small>OVERALL</small><strong>${o.ovr}</strong><span class="big g${o.g}">${o.g}</span></div>
    ${radarSvg(o)}
    <details class="como"><summary>Como o overall é calculado</summary>
      <p class="note">Cada atributo vira uma nota de 1 a 99 pelo valor esperado do teste: maior de N d20 (N = dados do atributo, 1 a cada 4 pontos) + média das perícias dele. Nota = 40 + 3,5 × (valor − 10,5). O overall é a média entre a média dos 8 atributos (${o.media}) e a média dos 3 melhores (${o.top}). Notas: S 90+, A 80+, B 70+, C 60+, D 50+, E abaixo.</p>
      <table class="ini"><tr><th>Atributo</th><th>Dados</th><th>Valor esperado</th><th>Nota</th></tr>${o.ax.map(a => `<tr><td>${a.e} ${esc(a.n)}</td><td>${a.dados}d</td><td>${a.v.toFixed(1)}</td><td>${a.nota} (${a.g})</td></tr>`).join('')}</table>
    </details></div>`;
}
