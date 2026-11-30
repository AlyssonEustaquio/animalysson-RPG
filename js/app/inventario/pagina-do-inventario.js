function invMov() {
  if (S.sp === null) return null;
  return velocidadeBase();
}
function invCtx() {
  return { FOR: score("FOR"), DES: score("DES"), CON: score("CON"), SAB: score("SAB"), pb: pbN(), classe: S.cls !== null ? CL[S.cls].n : "", tamanho: S.sp !== null ? SP[S.sp].sz : "Médio", deslocamento: invMov() };
}
const INV_OPTS = {
  chaveLocal: "animalysson-inventario",
  getCtx: invCtx,
  catalogo: null,
  estadoTocha: function(item) { return window.AnimalyssonTorch ? window.AnimalyssonTorch.estado(item) : { lit: !!item.tochaAcesa, burned: !!item.tochaQueimada, remainingMs: Number(item.tochaRestanteMs) || 0 }; },
  formatarTempoTocha: function(ms) { return window.AnimalyssonTorch ? window.AnimalyssonTorch.formatarTempo(ms) : ""; },
  aoAlternarTocha: function(item, acender) { return !!(window.AnimalyssonTorch && window.AnimalyssonTorch.alternar(item, acender)); },
  aoMudar: function() { if (window.AnimalyssonTorch) window.AnimalyssonTorch.aoMudarInventario(); }
};
function invStats() {
  if (!window.Inventario) return null;
  Inventario.carregar(S, INV_OPTS);
  return Inventario.estatisticas(S, invCtx());
}
function equippedAttacksHtml() {
  const st = invStats();
  if (!st || !st.ataques.length) return "";
  return st.ataques.map(function(a) {
    return "<p><b>" + escHtml(a.nome) + "</b>: " + (a.acerto >= 0 ? "+" : "") + a.acerto + " para acertar" + (a.dano ? " · " + escHtml(a.dano) : "") + (a.maestria ? " · Maestria: " + escHtml(a.maestria) : "") + "</p>";
  }).join("");
}
function movFicha(sp) {
  if (!sp) return "—";
  const st = invStats();
  const metros = (n) => String(Math.round(n * 10) / 10).replace(".", ",") + " m";
  const suf = /\(.*\)/.test(sp.mov || "") ? " " + sp.mov.match(/\(.*\)/)[0] : "";
  if (st && st.montaria && st.montaria.deslocamento) return metros(Number(st.montaria.deslocamento)) + " (montado)";
  const v = velocidadeAtual();
  if (st && st.penalidadeDeslocamento) return metros(Math.max(0, v - st.penalidadeDeslocamento)) + " (−" + st.penalidadeDeslocamento + ")";
  return metros(v) + suf;
}
function addToInventory(index, btn) {
  const x = ITEMS[index];
  if (!x || !window.Inventario) return;
  Inventario.adicionarDireto(S, Inventario.deCatalogo(x), INV_OPTS);
  if (btn) {
    const old = btn.textContent;
    btn.textContent = "Adicionado ✓";
    btn.disabled = true;
    setTimeout(function() {
      btn.textContent = old;
      btn.disabled = false;
    }, 1400);
  }
}
function prepararCatalogoInventario() {
  if (INV_OPTS.catalogo) return;
  const vistos = new Set(), todos = [];
  ITEMS.concat(Array.isArray(MAGIC_ITEMS) ? MAGIC_ITEMS.map(function(m) {
    return Object.assign({ magico: true }, m);
  }) : []).forEach(function(x) {
    const k = norm((x.n || "") + "|" + (x.en || ""));
    if (vistos.has(k)) return;
    vistos.add(k);
    todos.push(Inventario.deCatalogo(x));
  });
  INV_OPTS.catalogo = todos;
}
function montarInventarioNaFicha() {
  const host = document.getElementById("inv-host");
  if (!host) return;
  if (!window.Inventario) {
    host.innerHTML = '<div class="empty-state">inventario.js não encontrado.</div>';
    return;
  }
  prepararCatalogoInventario();
  Inventario.montar(host, S, INV_OPTS);
}
function renderInventoryPage() {
  S.aba = "inventario";
  ACTIVE_VIEW = "character";
  render();
}
