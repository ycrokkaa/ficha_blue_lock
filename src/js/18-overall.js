/* ================= CARTA DO JOGADOR: OVERALL E 6 STATS =================
   Regra do teste (#sistema › Atributos e Perícias, confirmada pelo mestre): rola os d20 do atributo
   (1 a cada 4 pontos), fica com o MAIOR e soma a perícia.
   Cada stat da carta (VEL, CHU, PAS, DRI, DEF, FIS) é a média ponderada do valor esperado dos testes das perícias dele:
     valor do teste = E[maior de N d20] + perícia + apoio esperado + habilidades esperadas
   • apoio: o melhor teste de apoio que dá +3 antes da ação (ex.: Visão de Jogo antes de Roubo de Bola),
     vezes a chance de passar nele (DT 15; Visão de Jogo para Corrida é DT 20). Bônus da mesma categoria não somam.
   • habilidades: numa partida (~3 h) cada habilidade é usada pelo menos 1 vez; com o Fôlego que sobra
     (máximo × 2, porque o intervalo enche) ela é usada de novo. O bônus "+N em X" conta na fração dos testes
     de X da partida em que ela estava ativa (usos ÷ TESTES_POR_PARTIDA, até 1). Linhas "Se passar…" valem metade.
   Nota (1–99) = 40 + 3,5 × (valor − 10,5). OVR = média entre a média dos 6 stats e a média dos 3 melhores. */
const EMAX = n => { let s = 0; for (let k = 1; k <= 20; k++) s += 1 - Math.pow((k - 1) / 20, n); return s; };
const PPASS = (n, b, dt) => { const need = dt - b; if (need <= 1) return 1; if (need > 20) return 0; return 1 - Math.pow((need - 1) / 20, n); };
const nDados = (dado, t) => { const m = String(dado || '').match(/(\d+)\s*d/i); return m ? +m[1] : Math.max(1, Math.floor(num(t) / 4) + 1); };
const NOTA = v => Math.max(1, Math.min(99, Math.round(40 + 3.5 * (v - 10.5))));
const GRAU = n => n >= 90 ? 'S' : n >= 80 ? 'A' : n >= 70 ? 'B' : n >= 60 ? 'C' : n >= 50 ? 'D' : 'E';
const TESTES_POR_PARTIDA = 5;   // testes de uma mesma perícia numa partida de ~3 h (suposição)
const APOIO = 3, DT_APOIO = 15;
// stat → perícias [chave, peso, apoios [[perícia, DT?]]]
const STATS = [
  {k: 'vel', n: 'VEL', nome: 'Velocidade', ps: [['corrida', .6, [['visao', 20], ['percepcao', 20]]], ['reflexo', .25, []], ['furtividade', .15, []]]},
  {k: 'chu', n: 'CHU', nome: 'Chute', ps: [['chute', .6, [['precisao'], ['visao'], ['percepcao']]], ['cabeceio', .2, [['precisao'], ['visao']]], ['precisao', .2, []]]},
  {k: 'pas', n: 'PAS', nome: 'Passe', ps: [['passe', .6, [['precisao'], ['visao'], ['percepcao']]], ['visao', .2, []], ['precisao', .2, []]]},
  {k: 'dri', n: 'DRI', nome: 'Drible', ps: [['drible', .6, [['enganacao'], ['intuicao'], ['visao']]], ['dominio', .25, []], ['equilibrio', .15, []]]},
  {k: 'def', n: 'DEF', nome: 'Defesa', ps: [['roubo', .3, [['visao'], ['enganacao'], ['intuicao']]], ['interceptacao', .3, [['posicionamento'], ['visao']]], ['carrinho', .15, [['enganacao'], ['intuicao']]], ['reflexo', .15, []], ['posicionamento', .1, []]]},
  {k: 'fis', n: 'FIS', nome: 'Físico', ps: [['forca', .35, [['enganacao'], ['intuicao'], ['visao']]], ['investida', .35, [['enganacao'], ['intuicao'], ['visao']]], ['saltoFis', .15, []], ['equilibrio', .15, []]]}
];
const ATR_DE = Object.fromEntries(ALLPER.map(p => [p.k, p.a]));
// "+7 em Chute ou Visão de Jogo" → [{ks:['chute'], v:3.5}, {ks:['visao'], v:3.5}]
function bonusHab(texto) {
  const out = [];
  for (const linha of String(texto || '').split(/\r?\n|\s\/\s/)) {
    const meio = /^\s*(se |caso |após |apos )/i.test(linha) || /\bse passar\b/i.test(linha) ? 0.5 : 1;
    for (const m of linha.matchAll(/([+-]\d+)(d)?\s*(?:em|no|na|de)?\s+([^,;+]+?)(?=\s+e\s+[+-]|,|;|$)/gi)) {
      const ops = m[3].split(/\s+ou\s+/i), achados = [];
      for (const o of ops) { const n = norm(o); const p = ALLPER.filter(x => n.includes(norm(x.n))); if (p.length) achados.push(p.map(x => x.k)); }
      for (const ks of achados) out.push({ks, v: num(m[1]) * meio / achados.length, dado: !!m[2]});
    }
  }
  return out;
}
function habsAtivas(s) {
  const L = [...((s.classe && s.classe.habs) || []), ...(s.habs || [])].filter(h => h && (h.n || h.d));
  return L.map(h => ({n: h.n || 'Habilidade', c: (custos(h.custo)[0]) || 10, b: bonusHab([h.d, h.bonus].filter(Boolean).join('\n'))})).filter(h => h.b.length);
}
function statsDe(c, s) {
  const per = k => (c.P[k] || {t: 0}).t;
  const dados = k => { const A = c.A[ATR_DE[k]]; return nDados(A.dado, A.t); };
  const hs = habsAtivas(s), F = (num(s.folego.max) || 12) * 2, soma = hs.reduce((x, h) => x + h.c, 0);
  const extra = soma && F > soma ? Math.floor((F - soma) / soma) : 0;
  const habB = {}, habD = {}, habQuem = {};
  for (const h of hs) { const f = Math.min(1, (1 + extra) / TESTES_POR_PARTIDA);
    for (const b of h.b) for (const k of b.ks) { if (b.dado) habD[k] = (habD[k] || 0) + b.v * f; else habB[k] = (habB[k] || 0) + b.v * f; (habQuem[k] = habQuem[k] || new Set()).add(h.n); } }
  const ax = STATS.map(st => {
    let tot = 0; const linhas = [];
    for (const [k, w, apoios] of st.ps) {
      const n = dados(k), base = EMAX(n), p = per(k), hd = habD[k] || 0;
      const hb = (habB[k] || 0) + (hd ? EMAX(n + hd) - base : 0);
      let ap = 0, apN = '';
      for (const [ak, dt] of apoios) { const pr = PPASS(dados(ak), per(ak), dt || DT_APOIO) * APOIO; if (pr > ap) { ap = pr; apN = PERN[ak]; } }
      const v = base + p + ap + hb; tot += w * v;
      linhas.push({k, n: PERN[k], w, dados: n, base, p, ap, apN, hb, hq: [...(habQuem[k] || [])], v});
    }
    const nota = NOTA(tot);
    return {k: st.k, n: st.n, nome: st.nome, v: tot, nota, g: GRAU(nota), linhas};
  });
  const ord = ax.map(x => x.nota).sort((a, b) => b - a);
  const media = ord.reduce((x, y) => x + y, 0) / ord.length, top = (ord[0] + ord[1] + ord[2]) / 3;
  const ovr = Math.round((media + top) / 2);
  return {ax, ovr, g: GRAU(ovr), media: Math.round(media), top: Math.round(top), hs, usos: 1 + extra, F};
}
const overallDe = (c, s) => statsDe(c, s || S);
// Radar de 6 pontas em SVG (cores do tema). Escala radial de 30 a 99.
function radarSvg(o, opt = {}) {
  const W = opt.w || 360, cx = W / 2, cy = W / 2, R = W * 0.3, N = o.ax.length;
  const pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const poly = r => o.ax.map((_, i) => pt(i, r).map(x => x.toFixed(1)).join(',')).join(' ');
  const rr = n => R * Math.max(0, n - 30) / 69;
  const grid = [0.25, 0.5, 0.75, 1].map(f => `<polygon points="${poly(R * f)}" class="rg"/>`).join('');
  const spokes = o.ax.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="rg"/>`; }).join('');
  const val = o.ax.map((a, i) => pt(i, rr(a.nota)).map(x => x.toFixed(1)).join(',')).join(' ');
  const labels = o.ax.map((a, i) => {
    const [x, y] = pt(i, R + W * 0.12), [nx, ny] = pt(i, rr(a.nota) + 14);
    return `<text x="${x.toFixed(1)}" y="${(y - 8).toFixed(1)}" class="rl">${esc(a.nome)}</text><text x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}" class="rgr g${a.g}">${a.g}</text>`
      + `<text x="${nx.toFixed(1)}" y="${(ny + 4).toFixed(1)}" class="rn">${a.nota}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${W}" class="radar" role="img" aria-label="Gráfico: ${o.ax.map(a => `${a.nome} ${a.nota} (${a.g})`).join(', ')}. Overall ${o.ovr}.">
    ${grid}${spokes}<polygon points="${val}" class="rv"/>${labels}</svg>`;
}
const pernaTxt = p => ({E: 'PE', D: 'PD', A: 'PE/PD'})[p] || '';
// Carta no modelo pedido: OVR, perna, retrato em tratamento de mangá, nome numa faixa e os 6 stats.
function cartaHtml(o, s) {
  const pe = pernaTxt(s.perna);
  return `<figure class="carta" aria-label="Carta de ${esc(s.nome || 'Jogador')}: overall ${o.ovr}"><div class="cin">
    <div class="cimg">${s.imagem ? `<img src="${esc(s.imagem)}" alt="">` : '<span class="csem" aria-hidden="true">?</span>'}</div>
    <div class="covr"><b>${o.ovr}</b><small>OVR</small>${pe ? `<span class="cpe">${pe}</span>` : ''}</div>
    <figcaption class="cnome"><span>${esc((s.nome || 'Jogador').toUpperCase())}</span><i aria-hidden="true"></i></figcaption>
    <ul class="cst">${o.ax.map(a => `<li><small>${a.n}</small><b>${a.nota}</b></li>`).join('')}</ul></div></figure>`;
}
function statsHtml(c, s) {
  const o = statsDe(c, s), f1 = x => (Math.round(x * 10) / 10).toLocaleString('pt-BR');
  return `<div class="stats">
    ${cartaHtml(o, s)}
    ${radarSvg(o)}
    <details class="como"><summary>Como cada número é calculado</summary>
      <p class="note">Teste = maior de N d20 do atributo + perícia + apoio + habilidades. Apoio: o melhor teste que dá +3 antes da ação (ex.: Visão de Jogo antes de Roubo de Bola), vezes a chance de passar (DT 15; Visão de Jogo para Corrida, DT 20). Habilidades: cada uma é usada pelo menos 1 vez por partida de ~3 h; com ${o.F} de Fôlego na partida (máximo × 2 pelo intervalo) dá ${o.usos} uso${o.usos > 1 ? 's' : ''} de cada${o.hs.length ? '' : ' (nenhuma habilidade com “+N em perícia” na ficha)'}. O bônus conta na parte dos ${TESTES_POR_PARTIDA} testes daquela perícia em que ela estava ativa. Nota = 40 + 3,5 × (valor − 10,5). OVR = média entre a média dos 6 stats (${o.media}) e a dos 3 melhores (${o.top}).</p>
      <div class="scroll"><table class="ini"><tr><th>Stat</th><th>Perícia (peso)</th><th>Dados</th><th>Maior d20</th><th>Perícia</th><th>Apoio</th><th>Habilidades</th><th>Teste</th></tr>
      ${o.ax.map(a => a.linhas.map((l, i) => `<tr>${i === 0 ? `<th rowspan="${a.linhas.length}" scope="rowgroup">${a.n} ${a.nota}</th>` : ''}<td>${esc(l.n)} (${Math.round(l.w * 100)}%)</td><td>${l.dados}d</td><td>${f1(l.base)}</td><td>${sg(l.p)}</td><td>${l.ap ? `+${f1(l.ap)} <small>${esc(l.apN)}</small>` : '—'}</td><td>${l.hb ? `+${f1(l.hb)} <small>${esc(l.hq.join(', '))}</small>` : '—'}</td><td>${f1(l.v)}</td></tr>`).join('')).join('')}</table></div>
    </details></div>`;
}
