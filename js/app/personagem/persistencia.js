const CHAVE_FICHA = "animalysson-ficha-v1";
const CAMPOS_FICHA = ["name", "cls", "sp", "bg", "mode", "p2", "p1", "method", "std", "pb", "man", "skills", "rolled", "lang", "align", "nivel", "xp", "sub", "hpRolls", "pv", "pvTemp", "dvUsados", "mortes", "morto", "insp", "exaust", "cond", "conc", "asi", "exp", "extraSkills", "esc", "mag", "slotsUsados", "usos", "perfil", "caExtra", "pvExtra", "aba"];
function salvarFicha() {
  try {
    const dados = {};
    CAMPOS_FICHA.forEach((k) => { dados[k] = S[k]; });
    localStorage.setItem(CHAVE_FICHA, JSON.stringify(dados));
  } catch (e) {}
}
function carregarFicha() {
  try {
    const bruto = localStorage.getItem(CHAVE_FICHA);
    if (!bruto) return;
    const dados = JSON.parse(bruto);
    CAMPOS_FICHA.forEach((k) => {
      if (dados[k] === undefined) return;
      const atual = S[k];
      if (atual && typeof atual === "object" && !Array.isArray(atual) && dados[k] && typeof dados[k] === "object") S[k] = Object.assign({}, atual, dados[k]);
      else S[k] = dados[k];
    });
    if (S.sub && window.ALIAS_SUB_ANTIGO && window.ALIAS_SUB_ANTIGO[S.sub]) S.sub = window.ALIAS_SUB_ANTIGO[S.sub];
    if (S.cls !== null && !CL[S.cls]) S.cls = null;
    if (S.sp !== null && !SP[S.sp]) S.sp = null;
    if (S.bg !== null && !BG[S.bg]) S.bg = null;
  } catch (e) {}
}
function reiniciarFicha() {
  if (!window.confirm("Apagar a ficha atual e começar outra?")) return;
  try { localStorage.removeItem(CHAVE_FICHA); } catch (e) {}
  location.reload();
}
function salvarCampoPerfil(chave, valor) {
  S.perfil[chave] = valor;
  salvarFicha();
}
