/* ================= POSIÇÕES E TIPOS DE CHUTE / PASSE =================
   Textos do Discord (#sistema › Posições, Finalizações, Passes). A ficha NÃO soma esses bônus:
   o jogador escolhe, o texto fica destacado e ele lança os bônus à mão.
   O mestre pode criar tipos novos (ficam neste navegador; a ficha guarda uma cópia do texto escolhido). */
const TIPO_CATS = {
  posicao: {n: 'Posição', e: '👕'},
  chute: {n: 'Tipo de chute / cabeceio', e: '🎯'},
  passe: {n: 'Tipo de passe', e: '⚽'}
};
const TIPOS_OF = {
  posicao: [
    {g: 'Atacantes', n: 'Centro-Avante', d: 'Finalizador principal, joga dentro da área e busca gols constantemente.\nAtributos: Parte 1 +3 em Finalização · Parte 2 +3 em Físico\nPerícias: Parte 1 +2 em Chute ou Cabeceio · Parte 2 +2 em Força\nAtacantes: acesso à mecânica de área de gol e a um tipo de Chute ou Cabeceio.'},
    {g: 'Atacantes', n: 'Centro-Avante [Acrobático]', d: 'Especialista em finalizações difíceis no ar, como voleios, bicicletas e cabeceios.\nAtributos: Parte 1 +3 em Finalização · Parte 2 +3 em Físico ou Agilidade\nPerícias: Parte 1 +2 em Chute ou Cabeceio · Parte 2 +2 em Salto\nAtacantes: acesso à mecânica de área de gol e a um tipo de Chute ou Cabeceio.'},
    {g: 'Atacantes', n: 'Segundo-Atacante', d: 'Atua atrás do centroavante, cria jogadas e infiltra para marcar.\nAtributos: Parte 1 +3 em Finalização · Parte 2 +3 em Técnica\nPerícias: Parte 1 +2 em Chute · Parte 2 +2 em Passe\nAtacantes: acesso à mecânica de área de gol e a um tipo de Chute ou Cabeceio.'},
    {g: 'Atacantes', n: 'Ponta [Extremo]', d: 'Joga aberto nas linhas de ataque, usando velocidade e drible para quebrar defesas.\nAtributos: Parte 1 +3 em Velocidade · Parte 2 +3 em Técnica\nPerícias: Parte 1 +2 em Corrida · Parte 2 +2 em Drible\nAtacantes: acesso à mecânica de área de gol e a um tipo de Chute ou Cabeceio.'},
    {g: 'Meio-campistas', n: 'Meia-Atacante', d: 'Cria chances no último terço do campo, distribui assistências e chega ao gol.\nAtributos: Parte 1 +3 em Técnica · Parte 2 +3 em Presença ou Conhecimento\nPerícias: Parte 1 +2 em Drible · Parte 2 +2 em Passe\nMeio-campistas: acesso à área de gol ou à área defensiva e a um tipo de Passe.'},
    {g: 'Meio-campistas', n: 'Meio-Central', d: 'Comanda o ritmo do jogo, liga defesa e ataque com passes.\nAtributos: Parte 1 +3 em Técnica · Parte 2 +3 em Velocidade ou Agilidade\nPerícias: Parte 1 +2 em Passe · Parte 2 +2 em Corrida ou Reflexos\nMeio-campistas: acesso à área de gol ou à área defensiva e a um tipo de Passe.'},
    {g: 'Meio-campistas', n: 'Volante Construtor', d: 'Protege a defesa, recupera bolas e dá suporte à saída de jogo.\nAtributos: Parte 1 +3 em Agilidade · Parte 2 +3 em Técnica\nPerícias: Parte 1 +2 em Roubo de Bola · Parte 2 +2 em Interceptação ou Passe\nMeio-campistas: acesso à área de gol ou à área defensiva e a um tipo de Passe.'},
    {g: 'Meio-campistas', n: 'Volante Destruidor', d: 'Protege a defesa, sendo essa sua maior especialidade; não é o melhor em saída de bola.\nAtributos: Parte 1 +3 em Físico · Parte 2 +3 em Agilidade\nPerícias: Parte 1 +2 em Investida · Parte 2 +2 em Interceptação ou Reflexos\nMeio-campistas: acesso à área de gol ou à área defensiva e a um tipo de Passe.'},
    {g: 'Defensores', n: 'Zagueiro [Forte]', d: 'Forte na marcação e no jogo aéreo, organiza a linha defensiva.\nAtributos: Parte 1 +3 em Físico · Parte 2 +3 em Velocidade ou Agilidade\nPerícias: Parte 1 +2 em Investida · Parte 2 +2 em Corrida ou Reflexos\nDefensores: acesso a uma área defensiva e a um tipo de Passe.'},
    {g: 'Defensores', n: 'Zagueiro [Ágil]', d: 'Excelente em antecipações, dribles curtos e desarmes precisos.\nAtributos: Parte 1 +3 em Agilidade · Parte 2 +3 em Técnica\nPerícias: Parte 1 +2 em Roubo de Bola · Parte 2 +2 em Interceptação ou Reflexos\nDefensores: acesso a uma área defensiva e a um tipo de Passe.'},
    {g: 'Defensores', n: 'Zagueiro de Área', d: 'Focado em defender a área, muito bom e especializado em bolas aéreas.\nAtributos: Parte 1 +3 em Agilidade ou Físico · Parte 2 +3 em Velocidade\nPerícias: Parte 1 +2 em Salto · Parte 2 +2 em Interceptação\nDefensores: acesso a uma área defensiva e a um tipo de Passe.'},
    {g: 'Defensores', n: 'Lateral Ofensivo', d: 'Atua pelas laterais, ajuda na defesa ou sobe para o ataque.\nAtributos: Parte 1 +3 em Velocidade · Parte 2 +3 em Técnica\nPerícias: Parte 1 +2 em Corrida · Parte 2 +2 em Passe\nDefensores: acesso a uma área defensiva e a um tipo de Passe.'},
    {g: 'Defensores', n: 'Lateral Defensivo', d: 'Atua pelas laterais, focado em ajudar na defesa.\nAtributos: Parte 1 +3 em Velocidade · Parte 2 +3 em Agilidade\nPerícias: Parte 1 +2 em Corrida · Parte 2 +2 em Carrinho, Roubo de Bola ou Investida\nDefensores: acesso a uma área defensiva e a um tipo de Passe.'}
  ],
  chute: [
    {g: 'Base (todos têm)', n: 'Chute', d: 'A forma mais básica de finalizar: um chute seco e forte, sem efeito. Não conta como especialidade.'},
    {g: 'Especialidades', n: 'Voleio', d: 'Chute de primeira, após a bola quicar ou vir pelo alto.\nPasse no teste de Salto e de Equilíbrio para executar. Se não passar no Equilíbrio, recebe −3.'},
    {g: 'Especialidades', n: 'Chute Curvo', d: 'Chute técnico com efeito de curva; os goleiros se esforçam mais para defender.\n+3 em Chute e, se empatar com o goleiro/defensor, você vence. Condição: passar em um teste de Precisão.'},
    {g: 'Especialidades', n: 'Chute Forte', d: 'Muita força e pouca técnica; difícil é acertar o gol.\nTodos recebem −3 em Interceptação. O goleiro só encaixa se a Interceptação dele for 5 a mais que o seu chute (este efeito só dentro da grande área). Teste de Precisão.'},
    {g: 'Especialidades', n: 'Cobertura', d: 'Toque por baixo da bola para encobrir o goleiro.\nSe o goleiro falhar no Salto/Reflexo, recebe −3 em Interceptação. Goleiro adiantado 10 m ou mais não recebe o bônus de Posicionamento e sofre −3 em Interceptação a cada faixa de 10 m. Antes, faça um teste de Precisão.'},
    {g: 'Especialidades', n: 'Voleio Especializado', d: 'Voleio de quem domina o fundamento.\nPasse em Salto e Precisão: +3 no chute. Se passar só no Salto, pode chutar sem bônus.'},
    {g: 'Especialidades', n: 'Bicicleta', d: 'Salto de costas para o gol e chute acrobático no ar.\n+1d e +3 em Chute. Para receber: critar ou tirar 30+ no Salto e passar no teste de Precisão (DT menor).'}
  ],
  passe: [
    {g: 'Base (todos têm)', n: 'Passe', d: 'Toque direcionando a bola. Não conta como especialidade.\nDá bônus ao aliado se você critar (+5) ou tirar 30+ (+3) no teste de Passe; não se somam.'},
    {g: 'Base (todos têm)', n: 'Passe de Cabeça', d: 'Recurso, não especialidade. Feito com Físico ou Técnica, até 40 m. Precisa passar em um teste de Salto.'},
    {g: 'Especialidades', n: 'Passe Curvo', d: 'Efeito de curva para tirar da linha de reação dos oponentes.\n+3 em Passe e, se empatar, você vence o duelo. Teste de Precisão.'},
    {g: 'Especialidades', n: 'Passe Forte', d: 'Sem curva, só força: mais difícil de dominar, porém eficiente.\nOponentes recebem −3 para interceptar; o aliado recebe +1d na próxima ação se dominar (a DT para dominar fica mais alta). Anda 10 m a mais se adiantado ou espalmado. Teste de Precisão.'},
    {g: 'Especialidades', n: 'Passe Longo', d: 'Passe longo e forte (70–100 m) para conectar jogadas ou puxar contra-ataque.\nNão fica mais difícil de dominar e demora para perder velocidade. Teste de Precisão.'},
    {g: 'Regra', n: 'Carta na Manga', d: 'Use outro tipo de passe que não é sua especialidade gastando +5 de Fôlego. Assim não precisa do teste de Precisão e recebe os bônus direto.'}
  ]
};
const TKEY_TIPOS = 'bl-tipos-v1';
const tiposMeus = () => { try { return Object.assign({posicao: [], chute: [], passe: []}, JSON.parse(localStorage.getItem(TKEY_TIPOS) || '{}')); } catch (e) { return {posicao: [], chute: [], passe: []}; } };
const tiposSave = m => { try { localStorage.setItem(TKEY_TIPOS, JSON.stringify(m)); } catch (e) {} };
let TIPOS_CAMP = {};  // campId → {posicao: [{n, d}], chute: [...], passe: [...]} (coluna campanhas.tipos)
const tiposCampsVis = () => [...new Set([S && S.campId, ...(CAMPS || []).map(x => x.id)].filter(Boolean))];
const tiposDe = cat => [...TIPOS_OF[cat],
  ...tiposCampsVis().flatMap(cid => ((TIPOS_CAMP[cid] || {})[cat] || []).map((x, i) => ({...x, g: 'Da campanha ' + ((CINFO[cid] || {}).nome || ''), cid, i}))),
  ...tiposMeus()[cat].map((x, i) => ({...x, g: 'Criados neste navegador', meu: 1, i}))];
async function salvaTiposCamp(cid, T) {
  const {error} = await SB.from('campanhas').update({tipos: T}).eq('id', cid);
  if (error) { toast(/tipos/.test(error.message || '') ? 'Rode o supabase.sql de novo no Supabase (falta a coluna de tipos).' : 'Não consegui salvar o tipo: ' + error.message); return false; }
  TIPOS_CAMP[cid] = T; const cp = (CAMPS || []).find(c => c.id === cid); if (cp) cp.tipos = T; if (CINFO[cid]) CINFO[cid].tipos = T; return true;
}
async function tipoNovo(dest, cat, n, d) {
  if (dest === 'local') { const m = tiposMeus(); m[cat].push({n, d}); tiposSave(m); return true; }
  const T = JSON.parse(JSON.stringify(TIPOS_CAMP[dest] || {})); (T[cat] = T[cat] || []).push({n, d}); return salvaTiposCamp(dest, T);
}
async function tipoApaga(dest, cat, i) {
  if (dest === 'local') { const m = tiposMeus(); m[cat].splice(i, 1); tiposSave(m); return true; }
  const T = JSON.parse(JSON.stringify(TIPOS_CAMP[dest] || {})); (T[cat] || []).splice(i, 1); return salvaTiposCamp(dest, T);
}
function tiposHtml() {
  const sel = S.tipos || {};
  return `<div class="tipos">${Object.entries(TIPO_CATS).map(([cat, C0]) => {
    const L = tiposDe(cat), cur = sel[cat] || null, gs = [...new Set(L.map(x => x.g))];
    const fonte = cur && L.find(x => x.n === cur.n);
    const mudou = cur && fonte && fonte.d !== cur.d;
    return `<div class="tipo"><label>${C0.e} ${C0.n}<select data-tipo="${cat}"><option value="">— escolher —</option>
      ${gs.map(g => `<optgroup label="${esc(g)}">${L.filter(x => x.g === g).map(x => `<option value="${esc(x.n)}" ${cur && cur.n === x.n ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</optgroup>`).join('')}
      ${cur && !fonte ? `<option value="${esc(cur.n)}" selected>${esc(cur.n)} (salvo na ficha)</option>` : ''}</select></label>
      ${cur ? `<div class="tdest"><b>${esc(cur.n)}</b><p>${txt(cur.d)}</p>${mudou ? `<p class="note">O texto deste tipo mudou. <button class="sm ghost" data-act="tipoAtual" data-cat="${cat}">Usar o texto novo</button></p>` : ''}</div>` : '<p class="note">Escolha para ver o que dá. Os bônus não entram sozinhos: lance na ficha.</p>'}</div>`;
  }).join('')}</div>
  <details class="tnovo"><summary>Criar ou apagar um tipo</summary>
    <div class="row" style="align-items:end;margin-top:8px">
      <label style="flex:0 1 220px">Salvar em<select id="tnDest">${(CAMPS || []).map(c => `<option value="${esc(c.id)}" ${c.id === ESC.camp ? 'selected' : ''}>Campanha ${esc(c.nome)}</option>`).join('')}<option value="local">Só neste navegador</option></select></label>
      <label style="flex:0 1 220px">Categoria<select id="tnCat">${Object.entries(TIPO_CATS).map(([k, x]) => `<option value="${k}">${x.n}</option>`).join('')}</select></label>
      <label style="flex:1 1 200px">Nome<input id="tnNome" placeholder="ex.: Chute de Trivela"></label></div>
    <label style="margin-top:8px">O que dá (efeitos e condições)<textarea id="tnDesc" rows="3"></textarea></label>
    <div class="row" style="margin-top:8px"><button class="sm" data-act="tipoNovo">Criar tipo</button></div>
    ${Object.keys(TIPO_CATS).flatMap(cat => tiposDe(cat).filter(x => x.meu || (x.cid && souMestre(x.cid))).map(x => `<p class="note">${TIPO_CATS[cat].e} ${esc(x.n)} <small>(${esc(x.g)})</small> <button class="sm ghost" data-act="tipoDel" data-cat="${cat}" data-i="${x.i}" data-dest="${esc(x.meu ? 'local' : x.cid)}">Apagar</button></p>`)).join('')}
    <p class="note">Tipos salvos na campanha aparecem para todos os jogadores dela (só o mestre cria e apaga). A ficha guarda uma cópia do texto escolhido.</p></details>`;
}
