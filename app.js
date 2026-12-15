/* =========================================================
   Fichas — Sistema de Futebol
   Site estático: tudo fica salvo no navegador (localStorage).
   Use "Backup" para baixar um JSON e "Restaurar" para carregar.
   ========================================================= */

const STORAGE_KEY = "fichas_futebol_v1";

/* ---------- Estrutura do sistema ---------- */
const ATTRS = [
  { key: "finalizacao",  label: "Finalização",  emoji: "🎯" },
  { key: "fisico",       label: "Físico",       emoji: "💪" },
  { key: "tecnica",      label: "Técnica",      emoji: "⚽" },
  { key: "velocidade",   label: "Velocidade",   emoji: "💨" },
  { key: "agilidade",    label: "Agilidade",    emoji: "⚡" },
  { key: "conhecimento", label: "Conhecimento", emoji: "🧠" },
  { key: "presenca",     label: "Presença",     emoji: "🔥" },
  { key: "controle",     label: "Controle",     emoji: "🧬" },
];

// star: true => tem campo "⭐ X Especial"
const SKILLS = {
  finalizacao:  [{ key: "chute", label: "Chute", star: true }, { key: "cabeceio", label: "Cabeceio", star: true }],
  fisico:       [{ key: "forca", label: "Força" }, { key: "investida", label: "Investida" }, { key: "salto_fis", label: "Salto" }],
  tecnica:      [{ key: "dominio", label: "Domínio" }, { key: "passe", label: "Passe", star: true }, { key: "drible", label: "Drible" }],
  velocidade:   [{ key: "corrida", label: "Corrida" }, { key: "carrinho", label: "Carrinho" }, { key: "furtividade", label: "Furtividade" }],
  agilidade:    [{ key: "reflexo", label: "Reflexo" }, { key: "interceptacao", label: "Interceptação" }, { key: "roubo", label: "Roubo de Bola" }, { key: "salto_agi", label: "Salto" }],
  conhecimento: [{ key: "visao", label: "Visão de Jogo" }, { key: "enganacao", label: "Enganação" }, { key: "diplomacia", label: "Diplomacia" }],
  presenca:     [{ key: "percepcao", label: "Percepção" }, { key: "intuicao", label: "Intuição" }, { key: "intimidacao", label: "Intimidação" }],
  controle:     [{ key: "precisao", label: "Precisão" }, { key: "posicionamento", label: "Posicionamento" }, { key: "equilibrio", label: "Equilíbrio" }],
};
const ALL_SKILLS = Object.entries(SKILLS).flatMap(([attr, list]) => list.map(s => ({ ...s, attr })));

/* ---------- Utilidades ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const num = (v) => { const n = parseInt(String(v).replace(/[^\d-]/g, ""), 10); return isNaN(n) ? 0 : n; };
const sign = (n) => (n >= 0 ? "+" : "") + n;

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Estado ---------- */
let state = load();
let ui = { sheetId: null, campaignId: null, classId: null, filterCampaign: "" };

function defaultState() {
  return {
    version: 1,
    campaigns: [],
    sheets: [],
    classes: [seedGladiador()],
  };
}

function seedGladiador() {
  return {
    id: uid(),
    name: "Gladiador",
    number: "56",
    emoji: "🏆",
    image: "",
    attrBonuses: [
      { value: 3, target: "Físico" },
      { value: 2, target: "Finalização" },
      { value: 2, target: "Velocidade" },
      { value: 2, target: "Presença" },
    ],
    skillBonuses: [
      { value: 3, target: "Cabeceio" },
      { value: 3, target: "Corrida" },
      { value: 3, target: "Força" },
      { value: 3, target: "Investida" },
      { value: 3, target: "Salto" },
      { value: 3, target: "Percepção" },
      { value: 3, target: "Precisão" },
    ],
    passive: { name: "Campeão da Arena", cost: "", description: "+3 em Cabeceio\nSeus oponentes -3 em disputas aéreas contra você" },
    abilities: [
      { name: "Golpe de Misericórdia", cost: "10/12 FOL", description: "+5 em Cabeceio\nNão precisa usar Salto se não tiver em disputa, e o passe for 13+" },
      { name: "Rei do Coliseu", cost: "10/12 FOL", description: "+5 em Corrida\n+5 em Força ou Investida\nSe você gastar Fôlego, recebe +5 em Cabeceio" },
      { name: "", cost: "", description: "" },
      { name: "", cost: "", description: "" },
    ],
  };
}

function newSheet() {
  const attrs = {};
  ATTRS.forEach(a => attrs[a.key] = { bonus: 1, dice: "1d" });
  const skills = {};
  ALL_SKILLS.forEach(s => skills[s.key] = 0);
  return {
    id: uid(),
    campaignId: ui.filterCampaign || "",
    classId: "",
    image: "",
    nome: "", idade: "", altura: "", perna: "",
    despertar: 0, nivelEgo: "", egoDado: "+1d", egoBonus: 0, nivelAmbicao: "", posicao: "", folego: "",
    attrs, skills,
    specials: { chute: "", cabeceio: "", passe: "" },
    posicaoTexto: "",
    especialidades: "",
    treinos: ["", "", "", "", "", ""],
    habilidades: [],
    notas: "",
    updatedAt: Date.now(),
  };
}

function newCampaign() {
  return { id: uid(), name: "Nova campanha", description: "", notes: "", createdAt: Date.now() };
}

function newClass() {
  return {
    id: uid(), name: "Nova classe", number: "", emoji: "🏆", image: "",
    attrBonuses: [], skillBonuses: [],
    passive: { name: "", cost: "", description: "" },
    abilities: [0, 1, 2, 3].map(() => ({ name: "", cost: "", description: "" })),
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    return { ...defaultState(), ...s };
  } catch (e) {
    console.error(e);
    return defaultState();
  }
}

let saveTimer;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      toast("⚠ Não deu pra salvar: armazenamento cheio (imagens grandes?)");
    }
  }, 250);
}

const getSheet = (id) => state.sheets.find(s => s.id === id);
const getCampaign = (id) => state.campaigns.find(c => c.id === id);
const getClass = (id) => state.classes.find(c => c.id === id);

/* ---------- Bônus de classe ---------- */
function classAttrBonus(cls, attrKey) {
  if (!cls) return 0;
  const label = norm(ATTRS.find(a => a.key === attrKey).label);
  return cls.attrBonuses.filter(b => norm(b.target) === label).reduce((t, b) => t + num(b.value), 0);
}
// Observação: "Salto" existe em Físico e em Agilidade. Um bônus em "Salto" vale para os dois.
function classSkillBonus(cls, skillKey) {
  if (!cls) return 0;
  const label = norm(ALL_SKILLS.find(s => s.key === skillKey).label);
  return cls.skillBonuses.filter(b => norm(b.target) === label).reduce((t, b) => t + num(b.value), 0);
}

/* ---------- Navegação ---------- */
$$(".tab").forEach(btn => btn.addEventListener("click", () => {
  $$(".tab").forEach(b => b.classList.toggle("active", b === btn));
  $$(".view").forEach(v => v.classList.toggle("active", v.id === "view-" + btn.dataset.view));
  renderAll();
}));

function renderAll() {
  renderCampaignFilter();
  renderSheetList(); renderSheetEditor();
  renderCampaignList(); renderCampaignEditor();
  renderClassList(); renderClassEditor();
}

/* =========================================================
   FICHAS
   ========================================================= */
function renderCampaignFilter() {
  const sel = $("#filterCampaign");
  sel.innerHTML = `<option value="">Todas as campanhas</option>` +
    state.campaigns.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("") +
    `<option value="__none">Sem campanha</option>`;
  sel.value = ui.filterCampaign;
}
$("#filterCampaign").addEventListener("change", e => { ui.filterCampaign = e.target.value; renderSheetList(); });

function renderSheetList() {
  const ul = $("#sheetList");
  let list = state.sheets;
  if (ui.filterCampaign === "__none") list = list.filter(s => !s.campaignId);
  else if (ui.filterCampaign) list = list.filter(s => s.campaignId === ui.filterCampaign);
  list = [...list].sort((a, b) => (a.nome || "").localeCompare(b.nome || ""));
  if (!list.length) { ul.innerHTML = `<li class="empty">Nenhuma ficha aqui ainda.</li>`; return; }
  ul.innerHTML = list.map(s => {
    const cls = getClass(s.classId);
    const camp = getCampaign(s.campaignId);
    return `<li data-id="${s.id}" class="${s.id === ui.sheetId ? "active" : ""}">
      ${s.image ? `<img class="thumb" src="${esc(s.image)}" alt="">` : `<span class="thumb">👤</span>`}
      <span class="meta"><b>${esc(s.nome || "Sem nome")}</b>
      <small>${esc([cls?.name, s.posicao, camp?.name].filter(Boolean).join(" · ") || "—")}</small></span>
    </li>`;
  }).join("");
  $$("li[data-id]", ul).forEach(li => li.addEventListener("click", () => { ui.sheetId = li.dataset.id; renderSheetList(); renderSheetEditor(); }));
}

$("#btnNewSheet").addEventListener("click", () => {
  const s = newSheet();
  if (s.campaignId === "__none") s.campaignId = "";
  state.sheets.push(s); ui.sheetId = s.id; save(); renderSheetList(); renderSheetEditor();
});

function renderSheetEditor() {
  const box = $("#sheetEditor");
  const s = getSheet(ui.sheetId);
  if (!s) { box.innerHTML = `<div class="empty-state"><p>Escolha uma ficha na lista ou crie uma nova.</p></div>`; return; }
  const cls = getClass(s.classId);

  const attrRows = ATTRS.map(a => {
    const cb = classAttrBonus(cls, a.key);
    const total = num(s.attrs[a.key].bonus) + cb;
    return `<tr>
      <td class="name">${a.emoji} ${a.label}</td>
      <td><input class="num" type="number" data-attr="${a.key}" data-field="bonus" value="${esc(s.attrs[a.key].bonus)}"></td>
      <td class="cls">${cb ? sign(cb) : "—"}</td>
      <td class="total">${sign(total)}</td>
      <td><input class="dice" data-attr="${a.key}" data-field="dice" value="${esc(s.attrs[a.key].dice)}"></td>
    </tr>`;
  }).join("");

  const skillGroups = ATTRS.map(a => `<div class="skill-group">
      <h4>${a.emoji} ${a.label.toUpperCase()}</h4>
      ${SKILLS[a.key].map(sk => {
        const cb = classSkillBonus(cls, sk.key);
        const total = num(s.skills[sk.key]) + cb;
        return `<div class="skill-row">
          <span>${sk.label}</span>
          <input type="number" data-skill="${sk.key}" value="${esc(s.skills[sk.key])}" title="Valor base">
          <span class="cls" title="Bônus da classe">${cb ? sign(cb) : ""}</span>
          <span class="total" title="Total">${sign(total)}</span>
        </div>${sk.star ? `<div class="special-row"><span>⭐</span><input data-special="${sk.key}" placeholder="${sk.label} especial?" value="${esc(s.specials[sk.key])}"></div>` : ""}`;
      }).join("")}
    </div>`).join("");

  const treinos = s.treinos.map((t, i) => `${i === 3 ? `<div class="hint" style="grid-column:1/-1;margin:0">— — —</div>` : ""}
      <label>${(i % 3) + 1}:<input data-treino="${i}" value="${esc(t)}"></label>`).join("");

  const habs = s.habilidades.map((h, i) => `<div class="ability">
      <div class="ability-head">
        <input class="name" data-hab="${i}" data-field="name" placeholder="Nome da habilidade" value="${esc(h.name)}">
        <input class="cost" data-hab="${i}" data-field="cost" placeholder="Custo" value="${esc(h.cost)}">
        <button class="danger small" data-delhab="${i}" title="Remover">✕</button>
      </div>
      <div class="grid g2">
        <label>Descrição<textarea data-hab="${i}" data-field="description">${esc(h.description)}</textarea></label>
        <label>Bônus<textarea data-hab="${i}" data-field="bonus">${esc(h.bonus)}</textarea></label>
      </div>
    </div>`).join("");

  const classBlock = cls ? `
    <div class="card">
      <h3>${esc(cls.emoji || "🏆")} Classe: ${esc(cls.name)} <button class="ghost small" data-goto-class="${cls.id}">abrir classe ↗</button></h3>
      ${renderClassAbilitiesReadonly(cls)}
    </div>` : "";

  box.innerHTML = `
    <div class="editor-head">
      <h2>${esc(s.nome || "Sem nome")}</h2>
      <div class="actions">
        <button id="btnCopyDiscord" class="ghost" title="Copia a ficha no formato de texto do Discord">📋 Copiar p/ Discord</button>
        <button id="btnDupSheet" class="ghost">⧉ Duplicar</button>
        <button id="btnDelSheet" class="danger">🗑 Excluir</button>
      </div>
    </div>

    <div class="card">
      <h3>👤 Personagem</h3>
      <div class="portrait-wrap">
        <div>
          ${s.image ? `<img class="portrait" src="${esc(s.image)}" alt="Retrato">` : `<div class="portrait">sem imagem</div>`}
          <div style="margin-top:6px;display:flex;gap:4px">
            <label class="btn-like ghost small" style="font-size:12px;padding:2px 8px;color:var(--text)">📷 Enviar<input type="file" accept="image/*" data-img="sheet" hidden></label>
            ${s.image ? `<button class="ghost small" data-clearimg="sheet">✕</button>` : ""}
          </div>
        </div>
        <div class="fields grid g2">
          <label>Nome e Sobrenome<input data-f="nome" value="${esc(s.nome)}"></label>
          <label>Campanha<select data-f="campaignId">
            <option value="">— nenhuma —</option>
            ${state.campaigns.map(c => `<option value="${c.id}" ${c.id === s.campaignId ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
          </select></label>
          <label>Idade (16-18)<input data-f="idade" type="number" min="16" max="18" value="${esc(s.idade)}"></label>
          <label>Altura (1,60m-2,05m)<input data-f="altura" placeholder="1,75m" value="${esc(s.altura)}"></label>
          <label>Perna Dominante<select data-f="perna">
            ${["", "E", "D", "A"].map(p => `<option value="${p}" ${p === s.perna ? "selected" : ""}>${{ "": "—", E: "E (Esquerda)", D: "D (Direita)", A: "A (Ambidestro)" }[p]}</option>`).join("")}
          </select></label>
          <label>Classe<select data-f="classId">
            <option value="">— nenhuma —</option>
            ${state.classes.map(c => `<option value="${c.id}" ${c.id === s.classId ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
          </select></label>
        </div>
      </div>
    </div>

    <div class="card">
      <h3>📚 Informações</h3>
      <div class="grid g4">
        <label>Despertar<input data-f="despertar" type="number" value="${esc(s.despertar)}"></label>
        <label>Nível de Ego<input data-f="nivelEgo" value="${esc(s.nivelEgo)}"></label>
        <label>🔥 Ego (dado)<input data-f="egoDado" value="${esc(s.egoDado)}"></label>
        <label>🔥 Ego (bônus)<input data-f="egoBonus" type="number" value="${esc(s.egoBonus)}"></label>
        <label>Nível de Ambição<input data-f="nivelAmbicao" value="${esc(s.nivelAmbicao)}"></label>
        <label>Posição<input data-f="posicao" value="${esc(s.posicao)}"></label>
        <label>🫁 Fôlego<input data-f="folego" value="${esc(s.folego)}"></label>
      </div>
    </div>

    <div class="card">
      <h3>📊 Atributos</h3>
      <table class="attr-table">
        <thead><tr><th>Atributo</th><th>Base</th><th>Classe</th><th>Total</th><th>Dado</th></tr></thead>
        <tbody>${attrRows}</tbody>
      </table>
    </div>

    <div class="card">
      <h3>🎯 Perícias</h3>
      <p class="hint">Base editável · <span style="color:var(--gold)">bônus da classe</span> · total. Bônus de classe em "Salto" conta para os dois Saltos (Físico e Agilidade).</p>
      <div class="skills-grid">${skillGroups}</div>
    </div>

    ${classBlock}

    <div class="card">
      <h3>👕 Posição</h3>
      <textarea data-f="posicaoTexto" rows="3">${esc(s.posicaoTexto)}</textarea>
    </div>

    <div class="card">
      <h3>⭐ Especialidades</h3>
      <label>Chute, Passe ou Cabeceio Especial<textarea data-f="especialidades" rows="3">${esc(s.especialidades)}</textarea></label>
    </div>

    <div class="card">
      <h3>🎯 Treinos / Ganhos</h3>
      <div class="grid g3">${treinos}</div>
    </div>

    <div class="card">
      <h3>🧠 Habilidades <button id="btnAddHab" class="ghost small">+ adicionar</button></h3>
      ${habs || `<p class="hint">Nenhuma habilidade própria. As da classe aparecem no card da classe acima.</p>`}
    </div>

    <div class="card">
      <h3>📝 Anotações</h3>
      <textarea data-f="notas" rows="4">${esc(s.notas)}</textarea>
    </div>
  `;
  bindSheetEditor(s);
}

function renderClassAbilitiesReadonly(cls) {
  const chips = (arr) => arr.length ? `<div class="bonus-list">${arr.map(b => `<span class="bonus-chip"><b>${sign(num(b.value))}</b> ${esc(b.target)}</span>`).join("")}</div>` : `<span class="hint">—</span>`;
  const pass = cls.passive?.name || cls.passive?.description ? `<div class="class-ability"><span class="tag">PASSIVA</span><b>${esc(cls.passive.name)}</b>${cls.passive.cost ? `<span class="cost">[${esc(cls.passive.cost)}]</span>` : ""}<p>${esc(cls.passive.description)}</p></div>` : "";
  const abs = cls.abilities.filter(a => a.name || a.description).map(a => `<div class="class-ability"><b>${esc(a.name)}</b>${a.cost ? `<span class="cost">[${esc(a.cost)}]</span>` : ""}<p>${esc(a.description)}</p></div>`).join("");
  return `<div class="grid g2" style="margin-bottom:10px">
      <div><div class="hint">Atributos</div>${chips(cls.attrBonuses)}</div>
      <div><div class="hint">Perícias</div>${chips(cls.skillBonuses)}</div>
    </div>${pass}${abs}`;
}

function bindSheetEditor(s) {
  const box = $("#sheetEditor");
  const touch = (rerender) => { s.updatedAt = Date.now(); save(); if (rerender) { renderSheetEditor(); } renderSheetList(); };

  $$("[data-f]", box).forEach(el => el.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => {
    s[el.dataset.f] = el.value;
    const structural = ["classId"].includes(el.dataset.f);
    if (el.dataset.f === "nome") $(".editor-head h2", box).textContent = el.value || "Sem nome";
    touch(structural);
  }));
  $$("[data-attr]", box).forEach(el => el.addEventListener("change", () => {
    s.attrs[el.dataset.attr][el.dataset.field] = el.dataset.field === "bonus" ? num(el.value) : el.value;
    touch(true);
  }));
  $$("[data-skill]", box).forEach(el => el.addEventListener("change", () => { s.skills[el.dataset.skill] = num(el.value); touch(true); }));
  $$("[data-special]", box).forEach(el => el.addEventListener("input", () => { s.specials[el.dataset.special] = el.value; touch(); }));
  $$("[data-treino]", box).forEach(el => el.addEventListener("input", () => { s.treinos[+el.dataset.treino] = el.value; touch(); }));
  $$("[data-hab]", box).forEach(el => el.addEventListener("input", () => { s.habilidades[+el.dataset.hab][el.dataset.field] = el.value; touch(); }));
  $$("[data-delhab]", box).forEach(el => el.addEventListener("click", () => { s.habilidades.splice(+el.dataset.delhab, 1); touch(true); }));
  $("#btnAddHab").addEventListener("click", () => { s.habilidades.push({ name: "", cost: "10", description: "", bonus: "" }); touch(true); });
  $$("[data-goto-class]", box).forEach(el => el.addEventListener("click", () => { ui.classId = el.dataset.gotoClass; $('.tab[data-view="classes"]').click(); }));

  bindImage(box, "sheet", s, () => touch(true));

  $("#btnDelSheet").addEventListener("click", () => {
    if (!confirm(`Excluir a ficha "${s.nome || "Sem nome"}"? Não dá pra desfazer (a não ser por um backup).`)) return;
    state.sheets = state.sheets.filter(x => x.id !== s.id); ui.sheetId = null; save(); renderSheetList(); renderSheetEditor();
  });
  $("#btnDupSheet").addEventListener("click", () => {
    const c = JSON.parse(JSON.stringify(s)); c.id = uid(); c.nome = (s.nome || "Sem nome") + " (cópia)";
    state.sheets.push(c); ui.sheetId = c.id; save(); renderSheetList(); renderSheetEditor();
  });
  $("#btnCopyDiscord").addEventListener("click", async () => {
    const txt = sheetToDiscord(s);
    try { await navigator.clipboard.writeText(txt); toast("Ficha copiada! Cole no Discord."); }
    catch { prompt("Copie o texto abaixo:", txt); }
  });
}

function bindImage(root, kind, obj, after) {
  const input = $(`[data-img="${kind}"]`, root);
  if (input) input.addEventListener("change", async () => {
    const f = input.files[0]; if (!f) return;
    obj.image = await resizeImage(f, 320);
    after();
  });
  const clr = $(`[data-clearimg="${kind}"]`, root);
  if (clr) clr.addEventListener("click", () => { obj.image = ""; after(); });
}

// Reduz a imagem para não estourar o limite do localStorage (~5 MB).
function resizeImage(file, max) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = r.result;
    };
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

/* ---------- Exportar ficha no formato do Discord ---------- */
function sheetToDiscord(s) {
  const cls = getClass(s.classId);
  const L = "==============================================================================";
  const out = [];
  out.push("👤 PERSONAGEM");
  out.push(`> Nome: ${s.nome}`);
  out.push(`> Idade: ${s.idade}`);
  out.push(`> Altura: ${s.altura}`);
  out.push(`> Perna Dominante: ${s.perna}`);
  if (cls) out.push(`> Classe: ${cls.name}`);
  out.push("");
  out.push("📚 INFORMAÇÕES");
  out.push(`> Despertar: [ ${sign(num(s.despertar))} ]`);
  out.push(`> Nível de Ego: ${s.nivelEgo}`);
  out.push(`> 🔥 Ego: [${s.egoDado} ] - [${sign(num(s.egoBonus))} ]`);
  out.push(`> Nível de Ambição: ${s.nivelAmbicao}`);
  out.push(`> Posição: ${s.posicao}`);
  out.push(`> 🫁 Fôlego: ${s.folego}`);
  out.push(L, "", "**📊 ATRIBUTOS**");
  ATTRS.forEach(a => {
    const t = num(s.attrs[a.key].bonus) + classAttrBonus(cls, a.key);
    out.push(`> ${a.emoji} ${a.label}: [${sign(t)} ]//[ ${s.attrs[a.key].dice} ]`);
  });
  out.push(L);
  ATTRS.forEach(a => {
    out.push(`${a.emoji} ${a.label.toUpperCase()}`);
    SKILLS[a.key].forEach(sk => {
      const t = num(s.skills[sk.key]) + classSkillBonus(cls, sk.key);
      out.push(`> ${sk.label}: [${sign(t)} ]`);
      if (sk.star) out.push(`> ⭐ ${sk.label} ${s.specials[sk.key] || "?"}`);
    });
    out.push("");
  });
  out.push(L, "", "👕 POSIÇÃO:", s.posicaoTexto || "", "", L, "", "⭐ ESPECIALIDADES:", "Chute, Passe ou Cabeceio Especial:", s.especialidades || "", "", L, "", "🎯 TREINOS/GANHOS:");
  s.treinos.forEach((t, i) => { if (i === 3) out.push("--"); out.push(`${(i % 3) + 1}: ${t}`); });
  out.push("", L, "", "🧠 HABILIDADES:");
  s.habilidades.forEach(h => {
    out.push(`${h.name} [Custo: ${h.cost}]`, "Descrição da Habilidade:", h.description || "...", "Bônus da Habilidade:", h.bonus || "...", "");
  });
  out.push(L);
  return out.join("\n");
}

/* =========================================================
   CAMPANHAS
   ========================================================= */
function renderCampaignList() {
  const ul = $("#campaignList");
  if (!state.campaigns.length) { ul.innerHTML = `<li class="empty">Nenhuma campanha ainda.</li>`; return; }
  ul.innerHTML = state.campaigns.map(c => {
    const n = state.sheets.filter(s => s.campaignId === c.id).length;
    return `<li data-id="${c.id}" class="${c.id === ui.campaignId ? "active" : ""}">
      <span class="thumb">🏟️</span><span class="meta"><b>${esc(c.name)}</b><small>${n} ficha(s)</small></span></li>`;
  }).join("");
  $$("li[data-id]", ul).forEach(li => li.addEventListener("click", () => { ui.campaignId = li.dataset.id; renderCampaignList(); renderCampaignEditor(); }));
}

$("#btnNewCampaign").addEventListener("click", () => {
  const c = newCampaign(); state.campaigns.push(c); ui.campaignId = c.id; save(); renderAll();
});

function renderCampaignEditor() {
  const box = $("#campaignEditor");
  const c = getCampaign(ui.campaignId);
  if (!c) { box.innerHTML = `<div class="empty-state"><p>Escolha uma campanha ou crie uma nova.</p></div>`; return; }
  const members = state.sheets.filter(s => s.campaignId === c.id);
  const others = state.sheets.filter(s => s.campaignId !== c.id);
  box.innerHTML = `
    <div class="editor-head">
      <h2>${esc(c.name)}</h2>
      <div class="actions"><button id="btnDelCampaign" class="danger">🗑 Excluir</button></div>
    </div>
    <div class="card">
      <h3>🏟️ Campanha</h3>
      <div class="grid">
        <label>Nome<input data-c="name" value="${esc(c.name)}"></label>
        <label>Descrição<textarea data-c="description" rows="3">${esc(c.description)}</textarea></label>
      </div>
    </div>
    <div class="card">
      <h3>👥 Jogadores (${members.length})
        <span style="display:flex;gap:6px">
          <select id="selAddMember" style="width:auto">
            <option value="">+ adicionar ficha existente…</option>
            ${others.map(s => `<option value="${s.id}">${esc(s.nome || "Sem nome")}</option>`).join("")}
          </select>
          <button id="btnNewMember" class="ghost small">+ nova ficha</button>
        </span>
      </h3>
      ${members.length ? `<div class="campaign-members">${members.map(s => {
        const cls = getClass(s.classId);
        return `<div class="member" data-open="${s.id}">
          ${s.image ? `<img class="thumb" style="width:40px;height:40px;border-radius:6px;object-fit:cover" src="${esc(s.image)}" alt="">` : `<span>👤</span>`}
          <span class="meta" style="display:flex;flex-direction:column"><b>${esc(s.nome || "Sem nome")}</b>
          <small style="color:var(--muted)">${esc([cls?.name, s.posicao].filter(Boolean).join(" · ") || "—")}</small></span>
        </div>`;
      }).join("")}</div>` : `<p class="hint">Nenhuma ficha nesta campanha.</p>`}
    </div>
    <div class="card">
      <h3>📝 Anotações do mestre</h3>
      <textarea data-c="notes" rows="8" placeholder="Partidas, placares, eventos, NPCs…">${esc(c.notes)}</textarea>
    </div>
  `;
  $$("[data-c]", box).forEach(el => el.addEventListener("input", () => {
    c[el.dataset.c] = el.value; save();
    if (el.dataset.c === "name") { $(".editor-head h2", box).textContent = el.value; renderCampaignList(); renderCampaignFilter(); }
  }));
  $("#selAddMember").addEventListener("change", e => {
    const s = getSheet(e.target.value); if (!s) return;
    s.campaignId = c.id; save(); renderAll();
  });
  $("#btnNewMember").addEventListener("click", () => {
    const s = newSheet(); s.campaignId = c.id; state.sheets.push(s); ui.sheetId = s.id; save();
    $('.tab[data-view="fichas"]').click();
  });
  $$("[data-open]", box).forEach(el => el.addEventListener("click", () => { ui.sheetId = el.dataset.open; $('.tab[data-view="fichas"]').click(); }));
  $("#btnDelCampaign").addEventListener("click", () => {
    if (!confirm(`Excluir a campanha "${c.name}"? As fichas NÃO são apagadas, só ficam sem campanha.`)) return;
    state.sheets.forEach(s => { if (s.campaignId === c.id) s.campaignId = ""; });
    state.campaigns = state.campaigns.filter(x => x.id !== c.id);
    if (ui.filterCampaign === c.id) ui.filterCampaign = "";
    ui.campaignId = null; save(); renderAll();
  });
}

/* =========================================================
   CLASSES
   ========================================================= */
function renderClassList() {
  const ul = $("#classList");
  if (!state.classes.length) { ul.innerHTML = `<li class="empty">Nenhuma classe ainda.</li>`; return; }
  ul.innerHTML = [...state.classes].sort((a, b) => a.name.localeCompare(b.name)).map(c => `
    <li data-id="${c.id}" class="${c.id === ui.classId ? "active" : ""}">
      ${c.image ? `<img class="thumb" src="${esc(c.image)}" alt="">` : `<span class="thumb">${esc(c.emoji || "🏆")}</span>`}
      <span class="meta"><b>${esc(c.name)}</b><small>${c.number ? "Classe " + esc(c.number) + " · " : ""}${state.sheets.filter(s => s.classId === c.id).length} jogador(es)</small></span>
    </li>`).join("");
  $$("li[data-id]", ul).forEach(li => li.addEventListener("click", () => { ui.classId = li.dataset.id; renderClassList(); renderClassEditor(); }));
}

$("#btnNewClass").addEventListener("click", () => {
  const c = newClass(); state.classes.push(c); ui.classId = c.id; save(); renderClassList(); renderClassEditor();
});

function bonusEditor(list, kind, options) {
  return `<div class="bonus-editor">
    ${list.map((b, i) => `<div class="row">
      <input type="number" data-b="${kind}" data-i="${i}" data-k="value" value="${esc(b.value)}">
      <select data-b="${kind}" data-i="${i}" data-k="target">
        ${[...new Set([...options, b.target])].filter(Boolean).map(o => `<option ${norm(o) === norm(b.target) ? "selected" : ""}>${esc(o)}</option>`).join("")}
      </select>
      <button class="danger small" data-delb="${kind}" data-i="${i}">✕</button>
    </div>`).join("")}
    <button class="ghost small" data-addb="${kind}">+ bônus</button>
  </div>`;
}

function abilityEditor(a, key, label, passive) {
  return `<div class="ability ${passive ? "passive" : ""}">
    <div class="ability-head">
      ${passive ? `<span class="tag">PASSIVA</span>` : `<span class="hint" style="margin:0">${label}</span>`}
      <input class="name" data-ab="${key}" data-k="name" placeholder="Nome" value="${esc(a.name)}">
      <input class="cost" data-ab="${key}" data-k="cost" placeholder="${passive ? "—" : "Custo (ex: 10/12 FOL)"}" value="${esc(a.cost)}">
    </div>
    <textarea data-ab="${key}" data-k="description" placeholder="Efeitos (uma linha por efeito)">${esc(a.description)}</textarea>
  </div>`;
}

function renderClassEditor() {
  const box = $("#classEditor");
  const c = getClass(ui.classId);
  if (!c) { box.innerHTML = `<div class="empty-state"><p>Escolha uma classe, crie uma nova ou use <b>📋 Importar do Discord</b>.</p></div>`; return; }
  const users = state.sheets.filter(s => s.classId === c.id);
  box.innerHTML = `
    <div class="editor-head">
      <h2>${esc(c.emoji || "🏆")} ${esc(c.name)}</h2>
      <div class="actions"><button id="btnDelClass" class="danger">🗑 Excluir</button></div>
    </div>
    <div class="card">
      <h3>🏆 Classe</h3>
      <div class="portrait-wrap">
        <div>
          ${c.image ? `<img class="portrait" src="${esc(c.image)}" alt="Imagem da classe">` : `<div class="portrait">sem imagem</div>`}
          <div style="margin-top:6px;display:flex;gap:4px">
            <label class="btn-like ghost" style="font-size:12px;padding:2px 8px;color:var(--text)">📷 Enviar<input type="file" accept="image/*" data-img="class" hidden></label>
            ${c.image ? `<button class="ghost small" data-clearimg="class">✕</button>` : ""}
          </div>
        </div>
        <div class="fields grid g3">
          <label>Nome<input data-cl="name" value="${esc(c.name)}"></label>
          <label>Nº da classe<input data-cl="number" value="${esc(c.number)}"></label>
          <label>Emoji<input data-cl="emoji" value="${esc(c.emoji)}"></label>
        </div>
      </div>
      ${users.length ? `<p class="hint">Usada por: ${users.map(s => esc(s.nome || "Sem nome")).join(", ")}</p>` : ""}
    </div>
    <div class="grid g2">
      <div class="card"><h3>📊 Bônus em atributos</h3>${bonusEditor(c.attrBonuses, "attr", ATTRS.map(a => a.label))}</div>
      <div class="card"><h3>🎯 Bônus em perícias</h3>${bonusEditor(c.skillBonuses, "skill", [...new Set(ALL_SKILLS.map(s => s.label))])}</div>
    </div>
    <div class="card">
      <h3>🧠 Passiva e habilidades</h3>
      ${abilityEditor(c.passive, "p", "", true)}
      ${c.abilities.map((a, i) => abilityEditor(a, i, `#${i + 1}`, false)).join("")}
    </div>
  `;
  const touch = (re) => { save(); renderClassList(); if (re) renderClassEditor(); };
  $$("[data-cl]", box).forEach(el => el.addEventListener("input", () => {
    c[el.dataset.cl] = el.value; $(".editor-head h2", box).textContent = `${c.emoji || "🏆"} ${c.name}`; touch();
  }));
  $$("[data-b]", box).forEach(el => el.addEventListener("change", () => {
    const list = el.dataset.b === "attr" ? c.attrBonuses : c.skillBonuses;
    list[+el.dataset.i][el.dataset.k] = el.dataset.k === "value" ? num(el.value) : el.value; touch();
  }));
  $$("[data-delb]", box).forEach(el => el.addEventListener("click", () => {
    (el.dataset.delb === "attr" ? c.attrBonuses : c.skillBonuses).splice(+el.dataset.i, 1); touch(true);
  }));
  $$("[data-addb]", box).forEach(el => el.addEventListener("click", () => {
    if (el.dataset.addb === "attr") c.attrBonuses.push({ value: 1, target: ATTRS[0].label });
    else c.skillBonuses.push({ value: 1, target: ALL_SKILLS[0].label });
    touch(true);
  }));
  $$("[data-ab]", box).forEach(el => el.addEventListener("input", () => {
    const a = el.dataset.ab === "p" ? c.passive : c.abilities[+el.dataset.ab];
    a[el.dataset.k] = el.value; touch();
  }));
  bindImage(box, "class", c, () => touch(true));
  $("#btnDelClass").addEventListener("click", () => {
    if (!confirm(`Excluir a classe "${c.name}"?${users.length ? ` ${users.length} ficha(s) vão ficar sem classe.` : ""}`)) return;
    state.sheets.forEach(s => { if (s.classId === c.id) s.classId = ""; });
    state.classes = state.classes.filter(x => x.id !== c.id); ui.classId = null; save(); renderAll();
  });
}

/* ---------- Importar do Discord (colar texto) ---------- */
const stripMd = (l) => l.replace(/^\s*>\s?/, "").replace(/[*_`]/g, "").trim();
const isRule = (l) => /^[=\-—_]{5,}$/.test(l.trim());

function parseDiscordClass(postText, skillsText) {
  const cls = newClass();
  cls.abilities = [];
  const lines = (postText + "\n" + (skillsText || "")).split(/\r?\n/);
  let section = null;
  let current = null;
  const knownAttr = ATTRS.map(a => norm(a.label));

  for (let raw of lines) {
    if (isRule(raw)) { current = null; continue; }
    const line = stripMd(raw);
    if (!line) { current = null; continue; }

    // Cabeçalho de habilidade: "v1- PASSIVA [CAMPEÃO DA ARENA]:" ou "v1- GOLPE DE MISERICÓRDIA [10/12 FOL]:"
    const ab = line.match(/^(?:v\d+\s*[-–—]\s*)?(.+?)\s*\[([^\]]+)\]\s*:?$/i);
    if (ab && !/^\+?\-?\d/.test(line)) {
      const title = ab[1].trim(), bracket = ab[2].trim();
      if (/^passiva$/i.test(norm(title))) {
        cls.passive = { name: titleCase(bracket), cost: "", description: "" };
        current = cls.passive;
      } else {
        current = { name: titleCase(title), cost: bracket, description: "" };
        cls.abilities.push(current);
      }
      section = "ability";
      continue;
    }

    if (/^classe\s*:/i.test(line)) { cls.number = line.split(":")[1].trim(); continue; }
    if (/^atributos\s*:?$/i.test(line)) { section = "attr"; current = null; continue; }
    if (/^per[ií]cias\s*:?$/i.test(line)) { section = "skill"; current = null; continue; }

    const bonus = line.match(/^([+-]\s*\d+)\s*(?:em|de|no|na)?\s+(.+?)\s*$/i);
    if (bonus && (section === "attr" || section === "skill") && !current) {
      const value = num(bonus[1].replace(/\s/g, ""));
      const target = bonus[2].trim();
      const isAttr = section === "attr" || knownAttr.includes(norm(target));
      (isAttr ? cls.attrBonuses : cls.skillBonuses).push({ value, target: canonicalLabel(target) });
      continue;
    }

    if (current) { current.description += (current.description ? "\n" : "") + line; continue; }

    // Primeira linha "solta" com cara de título = nome da classe
    if (cls.name === "Nova classe" && /[A-Za-zÀ-ú]/.test(line)) {
      const emoji = line.match(/\p{Extended_Pictographic}/u);
      if (emoji) cls.emoji = emoji[0];
      cls.name = titleCase(line.replace(/\p{Extended_Pictographic}|️/gu, "").replace(/:$/, "").trim());
    }
  }
  while (cls.abilities.length < 4) cls.abilities.push({ name: "", cost: "", description: "" });
  return cls;
}

function canonicalLabel(t) {
  const n = norm(t);
  const a = ATTRS.find(x => norm(x.label) === n); if (a) return a.label;
  const s = ALL_SKILLS.find(x => norm(x.label) === n); if (s) return s.label;
  return t;
}
function titleCase(s) {
  const small = ["de", "da", "do", "das", "dos", "e", "em", "a", "o"];
  return s.toLowerCase().split(/\s+/).map((w, i) => (i && small.includes(w)) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function previewHtml(cls) {
  const unknown = [...cls.attrBonuses, ...cls.skillBonuses].filter(b => b.target === canonicalLabel(b.target) && !ATTRS.some(a => a.label === b.target) && !ALL_SKILLS.some(s => s.label === b.target));
  return `<b>${esc(cls.emoji)} ${esc(cls.name)}</b> ${cls.number ? `(classe ${esc(cls.number)})` : ""}
    ${renderClassAbilitiesReadonly(cls)}
    ${unknown.length ? `<p class="warn">⚠ Não reconheci: ${unknown.map(u => esc(u.target)).join(", ")}. Confira depois de importar.</p>` : ""}
    ${cls.abilities.filter(a => a.name).length < 4 ? `<p class="warn">⚠ Achei ${cls.abilities.filter(a => a.name).length} de 4 habilidades.</p>` : ""}
    ${!cls.passive.name ? `<p class="warn">⚠ Não achei a passiva.</p>` : ""}`;
}

const dlg = $("#dlgDiscord");
$("#btnImportDiscord").addEventListener("click", () => { $("#discordPreview").innerHTML = ""; dlg.showModal(); });
$("#btnPreviewDiscord").addEventListener("click", () => {
  const cls = parseDiscordClass($("#txtClassPost").value, $("#txtClassSkills").value);
  $("#discordPreview").innerHTML = previewHtml(cls);
});
$("#btnConfirmDiscord").addEventListener("click", () => {
  const post = $("#txtClassPost").value.trim();
  if (!post) { toast("Cole o texto da classe primeiro."); return; }
  const cls = parseDiscordClass(post, $("#txtClassSkills").value);
  const existing = state.classes.find(c => norm(c.name) === norm(cls.name));
  if (existing) {
    if (!confirm(`Já existe a classe "${existing.name}". Substituir os dados dela pelos importados?`)) return;
    cls.id = existing.id; cls.image = existing.image || cls.image;
    state.classes[state.classes.indexOf(existing)] = cls;
  } else state.classes.push(cls);
  ui.classId = cls.id; save(); dlg.close();
  $("#txtClassPost").value = ""; $("#txtClassSkills").value = "";
  renderAll(); toast(`Classe "${cls.name}" importada.`);
});

/* ---------- Backup ---------- */
$("#btnExport").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `fichas-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});
$("#fileImport").addEventListener("change", async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!Array.isArray(data.sheets) || !Array.isArray(data.classes)) throw new Error("formato inválido");
    if (!confirm("Isso substitui TUDO que está salvo neste navegador pelo backup. Continuar?")) return;
    state = { ...defaultState(), ...data };
    ui = { sheetId: null, campaignId: null, classId: null, filterCampaign: "" };
    save(); renderAll(); toast("Backup restaurado.");
  } catch (err) {
    toast("Arquivo inválido: " + err.message);
  } finally { e.target.value = ""; }
});

renderAll();
