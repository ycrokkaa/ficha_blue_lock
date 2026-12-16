/* ================= ABA FICHA ================= */
function avisosHtml() { return C.avisos.length ? `<section class="p c12 avisos">${[...new Set(C.avisos)].map(a => `<p class="warn">${esc(a)}</p>`).join('')}</section>` : ''; }
function retrato(src, act, alt) {
  return `<div class="ret" tabindex="0" data-pastei="${act}" title="Clique em Enviar ou cole uma imagem (Ctrl+V) aqui">
    ${src ? `<img src="${esc(src)}" alt="${esc(alt)}">` : '<span>sem imagem</span>'}
    <div class="row"><label class="btn sm ghost">Enviar<input type="file" accept="image/*" data-img="${act}" hidden></label>${src ? `<button class="sm ghost" data-act="rmImg" data-k="${act}">Tirar</button>` : ''}</div></div>`;
}
function vFicha() {
  const cl = S.classe, disp = classesDisp(), ref = cl && cl.ref;
  const fonte = ref && disp.find(x => x.key === ref);
  const desatualizada = fonte && JSON.stringify(semMeta(fonte.c)) !== JSON.stringify(semMeta(cl));
  const camp = S.campId ? (CINFO[S.campId] || {}).nome || 'campanha' : '';
  const atrs = ATRS.map(a => `<tr>
      <th scope="row"><span class="emo" aria-hidden="true">${a.e}</span>${a.n}</th>
      <td><input type="number" data-p="atr.${a.k}.base" value="${esc(S.atr[a.k].base)}" aria-label="${a.n}: bônus base"></td>
      <td class="tot">${cv('a' + a.k, sg(C.A[a.k].t))}</td>
      <td><input data-p="atr.${a.k}.dado" value="${esc(S.atr[a.k].dado)}" placeholder="${C.A[a.k].auto}" title="Vazio = automático (1 dado a cada 4 pontos). Escreva para trocar, ex.: 3d por uma passiva." aria-label="${a.n}: dado (vazio = ${C.A[a.k].auto})" class="dado" data-k="ad${a.k}" data-ph></td>
      <td class="src"><small data-k="as${a.k}">${esc(partsTxt(C.A[a.k].parts))}</small></td></tr>`).join('');
  const pers = ATRS.map(a => `<div class="pgrp"><h3><span aria-hidden="true">${a.e}</span> ${a.n} <small>rola ${cv('dd' + a.k, C.A[a.k].dado)}20, fica com o maior + perícia</small></h3>
      ${PERS[a.k].map(p => `<div class="per"><span>${p.n}</span>
        <input type="number" data-p="per.${p.k}" value="${esc(S.per[p.k])}" aria-label="${p.n} (${a.n}): base">
        <b>${cv('p' + p.k, sg(C.P[p.k].t))}</b>
        <small class="src" data-k="ps${p.k}">${esc(partsTxt(C.P[p.k].parts))}</small></div>
        ${p.star ? `<label class="star"><span aria-hidden="true">⭐</span>${inp('esp.' + p.k, 'text', `placeholder="${p.n} especial?" aria-label="${p.n} especial"`)}</label>` : ''}`).join('')}</div>`).join('');
  const esc1 = escolhasDe(cl);
  const escolhas = esc1.length ? `<section class="p c12"><h2>Escolhas da classe <small>a classe deixa você escolher onde vai o bônus</small></h2><div class="row">${esc1.map(e => `<label>${sg(e.v)} em ${e.tipo === 'atr' ? 'atributo' : 'perícia'}${sel('escolhas.' + e.key, [['', '— escolha —'], ...e.ops.map(o => [o, o])], 'data-r')}</label>`).join('')}</div></section>` : '';
  const xs = Object.entries(C.X || {});
  const extras = xs.length ? `<div class="pgrp"><h3><span aria-hidden="true">${esc(cl.emoji || '🏆')}</span> Da classe</h3>${xs.map(([k, x]) => `<div class="per"><span>${esc(x.n)}</span>
        <input type="number" data-p="perX.${k}" value="${esc((S.perX || {})[k] ?? '')}" aria-label="${esc(x.n)} (da classe): base">
        <b>${cv('px' + k, sg(x.t))}</b><small class="src" data-k="pxs${k}">${esc(partsTxt(x.parts))}</small></div>`).join('')}</div>` : '';
  return `<div class="grid">${avisosHtml()}
  <section class="p c8"><h2>Personagem</h2>
    <div class="pers">${retrato(S.imagem, 'ficha', 'Retrato de ' + (S.nome || 'jogador'))}
    <div class="fields">
      <div class="row"><label style="flex:2 1 220px">Nome e sobrenome${inp('nome', 'text', 'data-r="names"')}</label><label>Jogador (quem joga)${inp('jogador')}</label></div>
      <div class="row"><label>Idade <small>16–18</small>${inp('idade', 'number', 'min="16" max="18"')}</label><label>Altura <small>1,60–2,05 m</small>${inp('altura', 'text', 'placeholder="1,78 m"')}</label><label>Perna dominante${sel('perna', PERNA)}</label></div>
      <div class="row"><label style="flex:2 1 220px">Classe
        <select id="selClasse"><option value="">— sem classe —</option>${['Oficiais', 'Da campanha', 'Minhas'].map(g => { const L = disp.filter(x => x.grupo === g); return L.length ? `<optgroup label="${g}">${L.map(x => `<option value="${esc(x.key)}" ${x.key === ref ? 'selected' : ''}>${esc(x.c.nome)}</option>`).join('')}</optgroup>` : ''; }).join('')}
        ${cl && !fonte ? `<option value="" selected>${esc(cl.nome)} (cópia guardada na ficha)</option>` : ''}</select></label>
        ${camp ? `<p class="note" style="align-self:end">Campanha: <b>${esc(camp)}</b></p>` : ''}</div>
      ${desatualizada ? `<p class="warn">A classe ${esc(cl.nome)} foi editada depois que você a escolheu. <button class="sm" data-act="atualizaClasse">Usar a versão nova</button></p>` : ''}
    </div></div>
  </section>
  <section class="p c4"><h2>Informações</h2>
    <div class="row"><label>Despertar${inp('despertar', 'number')}</label><label>Nível de Ego${sel('nivelEgo', EGOS, 'data-r')}</label></div>
    <div class="row"><label>🔥 Ego · rolagem${inp('egoDado', 'text', `placeholder="${EGO_ROLL[S.nivelEgo] || 'pela tabela'}"`)}</label><label>🔥 Ego · bônus extra${inp('egoBonus', 'number')}</label></div>
    <div class="row"><label>Nível de Ambição${inp('nivelAmbicao')}</label><label>Posição${inp('posicao', 'text', 'placeholder="ex.: Atacante"')}</label></div>
    <div class="fol"><span>🫁 Fôlego</span>
      <button class="sm ghost" data-act="fol" data-d="-1" aria-label="Fôlego −1">−</button>
      <input type="number" data-p="folego.atual" value="${esc(S.folego.atual)}" aria-label="Fôlego atual"><span>/</span>
      <input type="number" data-p="folego.max" value="${esc(S.folego.max)}" aria-label="Fôlego máximo">
      <button class="sm ghost" data-act="fol" data-d="1" aria-label="Fôlego +1">+</button>
      <button class="sm ghost" data-act="folCheio">Encher</button></div>
    ${S.folego.max !== '' ? bar(num(S.folego.atual), num(S.folego.max)) : ''}<p class="note">Fôlego inicial: role 1d20, mínimo 12. Gaste pelos botões “Usar” na aba Habilidades.</p>${exaustao(num(S.folego.atual)) && S.folego.atual !== '' ? `<p class="warn">${exaustao(num(S.folego.atual))}</p>` : ''}
  </section>
  <section class="p c12"><h2>Atributos <small>base + classe = total · 1 dado a cada 4 pontos</small></h2>
    <p class="note">Criação: todo atributo começa em +1 e você distribui <b>${C.pc.total}</b> pontos${C.pc.extra ? ` (3 + ${C.pc.extra} da passiva)` : ''} onde quiser. Usados: <b data-k="pc">${C.pc.usados} de ${C.pc.total}</b>.</p>
    <div class="scroll"><table class="atr"><thead><tr><th>Atributo</th><th>Base</th><th>Total</th><th>Dado</th><th>De onde veio</th></tr></thead><tbody>${atrs}</tbody></table></div>
    ${cl ? `<label class="chk">${inp('togs.passiva', 'checkbox', 'data-r')} Somar nos totais os “+N em X” da passiva (${esc(cl.passiva.n || 'sem nome')})</label>` : ''}
  </section>
  <section class="p c12"><h2>Estatísticas <small>overall e gráfico calculados pela ficha</small></h2><div id="statsBox">${statsHtml(C, S)}</div></section>
  <section class="p c12"><h2>Perícias <small>teste = maior dos d20 do atributo + perícia (o bônus do atributo só conta os dados)</small></h2><div class="pgrid">${pers}${extras}</div></section>
  ${escolhas}
  <section class="p c12"><h2>Posição e especialidades <small>escolha e o texto fica em destaque; os bônus você lança na ficha</small></h2>${tiposHtml()}</section>
  <section class="p c6"><h2>👕 Notas da posição</h2>${ta('posicaoTxt', 'Como joga, onde fica em campo…')}</section>
  <section class="p c6"><h2>⭐ Notas das especialidades</h2>${ta('especialidades', 'Chute, passe ou cabeceio especial…')}</section>
  </div>`;
}
const semMeta = c => { if (!c) return null; const {ref, id, ...r} = c; return r; };
