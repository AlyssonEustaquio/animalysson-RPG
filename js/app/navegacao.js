let ACTIVE_VIEW = "character";
function switchView(view) {
  if (view === "inventory") {
    view = "character";
    S.aba = "inventario";
  }
  ACTIVE_VIEW = view;
  S.modal = null;
  ITEM_QUERY = "";
  MONSTER_QUERY = "";
  SPELL_QUERY = "";
  ITEM_CATEGORY = "Todas";
  MONSTER_TYPE = "Todos";
  SPELL_LEVEL = "Todos";
  SPELL_SCHOOL = "Todas";
  SPELL_CLASS = "Todas";
  render();
}
function updateTabs() {
  const antiga = document.getElementById("tab-inventory");
  if (antiga) antiga.remove();
  ["character", "items", "inventory", "monsters", "spells", "maps", "dice"].forEach(function(v) {
    const el = document.getElementById("tab-" + v);
    if (el) el.classList.toggle("on", ACTIVE_VIEW === v);
  });
}
function render() {
  salvarFicha();
  const appEl = document.getElementById("app");
  if (appEl) appEl.className = "view-" + ACTIVE_VIEW;
  updateTabs();
  if (ACTIVE_VIEW !== "maps" && window.MapEditor) window.MapEditor.unmount();
  if (ACTIVE_VIEW === "maps") {
    renderMapsPage();
    return;
  }
  if (ACTIVE_VIEW === "character") renderCharacterPage();
  else if (ACTIVE_VIEW === "items") renderItemsPage();
  else if (ACTIVE_VIEW === "spells") renderSpellsPage();
  else if (ACTIVE_VIEW === "dice") {
    if (typeof renderDicePage === "function") renderDicePage();
    else document.getElementById("app").innerHTML = '<div class="catalog-head"><div><h2>Dados</h2><p>Esta aba precisa de arquivos novos que ainda estão em cache no navegador. Recarregue a página com Ctrl+F5 (ou limpe o cache no celular).</p></div></div>';
  }
  else renderMonstersPage();
}
