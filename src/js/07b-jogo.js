/* ================= ABA JOGO (escudo do jogador) ================= */
// Só o que se consulta durante a partida: Fôlego, habilidades da classe e o que rolar em cada perícia. Nada aqui edita a ficha além do Fôlego.
// "3d" → "3d20". O campo Dado da ficha é livre, então também aceita "3" e "3d20".
const d20De = dado => { const m = String(dado).trim().match(/^(\d+)\s*(?:d(?:20)?)?$/i); return m ? m[1] + 'd20' : /d$/i.test(dado) ? dado + '20' : String(dado); };
// Habilidades da classe: um botão por custo. Tocar no nome abre o efeito. Custo com X ou ?? não vira botão: vai pelo campo Gastar.
function jogoHabs() {
  const L = S.classe ? S.classe.habs.filter(h => h.n || h.d) : [];
  if (!L.length) return '';
  return `<div class="jhs">${L.map(h => `<details class="jh"><summary><span>${esc(h.n || 'Sem nome')}</span>${custos(/x\s*\+/i.test(h.custo) ? '' : h.custo).map(n => `<button data-act="usar" data-c="${n}" data-n="${esc(h.n || 'habilidade')}" aria-label="Usar ${esc(h.n || 'habilidade')}: gasta ${n} de Fôlego">−${n}</button>`).join('')}${/x|\?/i.test(h.custo) ? `<small>${(h.custo.match(/x\s*\+\s*\d+/i) || h.custo.match(/x|\?+/i))[0]}: use Gastar</small>` : ''}</summary><p>${txt(h.d)}</p></details>`).join('')}</div>`;
}
function jogoFolego() {
  const {atual, max} = S.folego, a = num(atual);
  if (atual === '') return `<section class="p c12 jfol"><h2>Fôlego</h2>${max === ''
    ? '<p>Preencha o Fôlego máximo na <a href="#ficha">Ficha</a> para controlar o gasto por aqui.</p>'
    : `<p>O Fôlego atual está vazio na ficha.</p><button class="pri" data-act="folCheio">Começar com ${num(max)}</button>`}</section>`;
  return `<section class="p c12 jfol ${a <= 0 ? 'baixo' : ''}"><h2>Fôlego</h2>
    <div class="jfl"><p class="jnum"><b>${a}</b>${max === '' ? '' : `<span> / ${num(max)}</span>`}</p>
      <div class="jbt"><button class="ghost" data-act="fol" data-d="-1" aria-label="Fôlego −1">−1</button><button class="ghost" data-act="fol" data-d="1" aria-label="Fôlego +1">+1</button></div>
      <div class="jbt"><input type="number" id="folQ" value="1" min="1" aria-label="Quanto gastar ou recuperar"><button class="ghost" data-act="folGasta">Gastar</button><button class="ghost" data-act="folRecupera">Recuperar</button></div>
      <div class="jbt"><button class="ghost" data-act="folGol">Gol +5</button>${max === '' ? '' : '<button class="ghost" data-act="folCheio">Intervalo (encher)</button>'}</div></div>
    ${max === '' ? '' : bar(a, num(max))}
    ${exaustao(a) ? `<p class="warn">${exaustao(a)}</p>` : ''}
    ${jogoHabs()}</section>`;
}
function vJogo() {
  const linha = (n, dado, t) => `<li class="${t ? '' : 'zero'}"><span>${esc(n)}</span><b>${dado ? esc(dado) : ''}<i>${sg(t)}</i></b></li>`;
  const grupo = (e, n, L) => `<section class="jg"><h3><span aria-hidden="true">${esc(e)}</span> ${n}</h3><ul>${L}</ul></section>`;
  const xs = Object.values(C.X || {});
  const falta = escolhasDe(S.classe).some(e => !e.ops.includes((S.escolhas || {})[e.key]));
  return `<div class="grid jogo">${jogoFolego()}
  <section class="p c12"><h2>Perícias <small>role os d20, fique com o maior e some o bônus</small></h2>
    ${falta ? '<p class="warn">Falta escolher um bônus da classe na <a href="#ficha">Ficha</a>. Até lá ele não entra na soma.</p>' : ''}
    <div class="jgs">${ATRS.map(a => grupo(a.e, a.n, PERS[a.k].map(p => linha(p.n, d20De(C.A[a.k].dado), C.P[p.k].t)).join(''))).join('')}
    ${xs.length ? grupo(S.classe.emoji || '🏆', 'Da classe <small>só o bônus</small>', xs.map(x => linha(x.n, '', x.t)).join('')) : ''}</div></section></div>`;
}
