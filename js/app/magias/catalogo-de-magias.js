let SPELL_QUERY = "";
let SPELL_LEVEL = "Todos";
let SPELL_SCHOOL = "Todas";
let SPELL_CLASS = "Todas";
let SELECTED_SPELL = null;
function spellSchoolList() {
  return ["Todas"].concat(Array.from(new Set((window.SPELLS || []).map((m) => m.escola))).sort((a, b) => a.localeCompare(b, "pt-BR")));
}
function spellClassList() {
  return ["Todas"].concat(Array.from(new Set((window.SPELLS || []).reduce((t, m) => t.concat(m.classes), []))).sort((a, b) => a.localeCompare(b, "pt-BR")));
}
function spellLevelLabel(l) {
  return l === 0 ? "Truque" : l + "º círculo";
}
function filteredSpells() {
  const q = norm(SPELL_QUERY);
  return (window.SPELLS || []).map((m, index) => ({ spell: m, index })).filter((row) => {
    const m = row.spell;
    if (SPELL_LEVEL !== "Todos" && m.lvl !== +SPELL_LEVEL) return false;
    if (SPELL_SCHOOL !== "Todas" && m.escola !== SPELL_SCHOOL) return false;
    if (SPELL_CLASS !== "Todas" && m.classes.indexOf(SPELL_CLASS) < 0) return false;
    if (!q) return true;
    return norm([m.n, m.en, m.escola, m.classes.join(" "), m.tempo].join(" ")).indexOf(q) >= 0;
  }).sort((a, b) => a.spell.lvl - b.spell.lvl || a.spell.n.localeCompare(b.spell.n, "pt-BR"));
}
function renderSpellCard(row) {
  const m = row.spell;
  return `<button class="catalog-card${m.n === SELECTED_SPELL ? " sel" : ""}" onclick="selectSpell(${row.index})"><div class="card-topline"><span class="card-icon">✦</span><span class="card-tag">${spellLevelLabel(m.lvl)}</span></div><strong>${escHtml(m.n)}</strong><small>${escHtml(m.en || "")}</small><div class="card-stats"><span>${escHtml(m.escola)}</span><span>${escHtml(m.tempo)}${m.concentracao ? " · conc." : ""}</span></div></button>`;
}
function spellNaFicha(m) {
  return S.mag.cant.indexOf(m.n) >= 0 || S.mag.prep.indexOf(m.n) >= 0 || S.mag.livro.indexOf(m.n) >= 0;
}
function renderSpellDetail(index) {
  const m = (window.SPELLS || [])[index];
  if (!m) return '<div class="empty-state">Selecione uma magia para ver seus dados.</div>';
  const botao = clsAtual() && conjAtivo() ? `<button class="btn alt" style="margin:6px 0 10px" onclick="spellToggleSheet(${index})">${spellNaFicha(m) ? "Remover da ficha" : "Adicionar à ficha"}</button><div id="spell-msg" class="detail-note" style="display:none"></div>` : "";
  let h = `<div class="card-topline"><span class="card-icon">✦</span><span class="card-tag">${spellLevelLabel(m.lvl)}</span></div><h2 style="margin-top:10px">${escHtml(m.n)}</h2><p class="detail-sub">${escHtml(m.en || "")}</p>${botao}`;
  h += `<div class="detail-grid"><div class="detail-stat"><b>${escHtml(m.tempo)}</b><small>Tempo de conjuração</small></div><div class="detail-stat"><b>${escHtml(m.alcance)}</b><small>Alcance</small></div><div class="detail-stat"><b>${escHtml(m.dur || "—")}</b><small>Duração</small></div></div>`;
  h += `<div class="detail-line"><b>Escola:</b> ${escHtml(m.escola)}</div>`;
  h += `<div class="detail-line"><b>Componentes:</b> ${escHtml(m.comp || "—")}${m.mat ? " (" + escHtml(m.mat) + ")" : ""}</div>`;
  h += `<div class="detail-line"><b>Classes:</b> ${escHtml(m.classes.join(", "))}</div>`;
  if (m.concentracao) h += '<div class="detail-line"><b>Concentração:</b> sim</div>';
  if (m.ritual) h += '<div class="detail-line"><b>Ritual:</b> sim</div>';
  h += `<section class="item-description"><h3>Descrição</h3><p>${escHtml(m.desc || "")}</p>`;
  if (m.aprim) h += `<p><b>${m.lvl === 0 ? "Por nível de personagem" : "Em círculos superiores"}:</b> ${escHtml(m.aprim)}</p>`;
  return h + "</section>";
}
function updateSpellResults() {
  const rows = filteredSpells();
  const count = document.getElementById("spells-count");
  const grid = document.getElementById("spells-grid");
  const detail = document.getElementById("spell-detail");
  if (count) count.textContent = rows.length + " de " + (window.SPELLS || []).length + " magias";
  if (grid) grid.innerHTML = rows.length ? rows.map(renderSpellCard).join("") : '<div class="empty-state">Nenhuma magia encontrada.</div>';
  if (rows.length && !rows.some((r) => r.spell.n === SELECTED_SPELL)) SELECTED_SPELL = rows[0].spell.n;
  const sel = rows.find((r) => r.spell.n === SELECTED_SPELL);
  if (detail) detail.innerHTML = renderSpellDetail(sel ? sel.index : -1);
}
function selectSpell(index) {
  SELECTED_SPELL = window.SPELLS[index].n;
  updateSpellResults();
}
function spellSearch(value) {
  SPELL_QUERY = value;
  updateSpellResults();
}
function spellLevel(value) {
  SPELL_LEVEL = value;
  updateSpellResults();
}
function spellSchool(value) {
  SPELL_SCHOOL = value;
  updateSpellResults();
}
function spellClass(value) {
  SPELL_CLASS = value;
  updateSpellResults();
}
function spellMensagem(texto) {
  const el = document.getElementById("spell-msg");
  if (!el) return;
  el.textContent = texto;
  el.style.display = "block";
}
function spellToggleSheet(index) {
  const m = window.SPELLS[index];
  if (!m || !clsAtual() || !conjAtivo()) return;
  const d = classeConj();
  const alvo = m.lvl === 0 ? "cant" : d.grimorio ? "livro" : "prep";
  const lista = S.mag[alvo];
  const pos = lista.indexOf(m.n);
  if (pos >= 0) {
    lista.splice(pos, 1);
    if (alvo === "livro") S.mag.prep = S.mag.prep.filter((n) => n !== m.n);
    salvarFicha();
    updateSpellResults();
    spellMensagem("Removida da ficha.");
    return;
  }
  if (listaMagiasClasse().indexOf(m) < 0) {
    spellMensagem("Esta magia não está na lista de " + clsNome() + ".");
    return;
  }
  if (m.lvl > maxCirculo()) {
    spellMensagem("Você ainda não tem espaços de " + m.lvl + "º círculo.");
    return;
  }
  const limite = alvo === "cant" ? qtdTruques() : alvo === "livro" ? qtdGrimorio() : qtdPreparadas();
  if (lista.length >= limite) {
    spellMensagem("Limite atingido (" + lista.length + "/" + limite + "). Remova uma magia antes.");
    return;
  }
  lista.push(m.n);
  salvarFicha();
  updateSpellResults();
  spellMensagem(alvo === "livro" ? "Adicionada ao grimório." : "Adicionada à ficha.");
}
function renderSpellsPage() {
  const options = (lista, atual) => lista.map((t) => `<option value="${escHtml(t)}"${t === atual ? " selected" : ""}>${escHtml(t)}</option>`).join("");
  const niveis = ["Todos", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].map((v) => `<option value="${v}"${v === SPELL_LEVEL ? " selected" : ""}>${v === "Todos" ? "Todos os níveis" : v === "0" ? "Truques" : v + "º círculo"}</option>`).join("");
  const h = `<div class="catalog-head"><div><h2>Magias</h2><p>Consulte truques e magias com descrição, componentes e duração.</p></div><span class="card-tag">${(window.SPELLS || []).length} magias</span></div><div class="catalog-tools"><input type="search" placeholder="Buscar por nome, escola ou classe…" value="${escHtml(SPELL_QUERY)}" oninput="spellSearch(this.value)"><select onchange="spellLevel(this.value)">${niveis}</select><select onchange="spellSchool(this.value)">${options(spellSchoolList(), SPELL_SCHOOL)}</select><select onchange="spellClass(this.value)">${options(spellClassList(), SPELL_CLASS)}</select></div><div id="spells-count" class="catalog-count"></div><div class="catalog-layout"><section><div class="catalog-grid" id="spells-grid"></div></section><aside class="catalog-detail" id="spell-detail"></aside></div>`;
  document.getElementById("app").innerHTML = h;
  updateSpellResults();
  renderModal();
}
