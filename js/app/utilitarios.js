const mod = (s) => Math.floor((s - 10) / 2), fmt = (n) => (n >= 0 ? "+" : "") + n;
function norm(s) {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuf = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/* Lança dados 3D e entrega os números só quando TODOS pararem, lidos da face de cima de cada dado.
   Se os dados 3D não estiverem disponíveis (movimento reduzido), sorteia sem animação. */
function lancarDados(faces, cb) {
  const D = window.Dados3D, lista = faces.map((f) => Math.max(2, +f || 20));
  const fora = lista.map((f) => 1 + Math.floor(Math.random() * f));
  if (!D || !D.lancarELer) return cb(fora);
  const out = new Array(lista.length);
  let falta = lista.length;
  lista.forEach((f, i) => {
    const ok = D.lancarELer(f, (v) => { out[i] = v; if (--falta === 0) cb(out); });
    if (!ok) { out[i] = fora[i]; if (--falta === 0) cb(out); }
  });
}
/* qtd valores de "4d6 descartando o menor", cada um lido dos dados 3D. */
function sortear4d6(qtd, cb) {
  lancarDados(new Array(qtd * 4).fill(6), (v) => {
    const r = [];
    for (let i = 0; i < qtd; i++) {
      const d = v.slice(i * 4, i * 4 + 4).sort((x, y) => x - y);
      r.push(d[1] + d[2] + d[3]);
    }
    cb(r);
  });
}
function escHtml(value) {
  return String(value === void 0 || value === null ? "" : value).replace(/[&<>"']/g, function(ch) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
  });
}
