function postarRolagem(titulo, linhas, botoes) {
  if (window.ChatRolagens) window.ChatRolagens.postar(titulo, linhas, botoes);
}
/* O resultado só existe depois que o dado 3D para: o número é a face de cima lida do dado. */
function rolarTeste(titulo, bonusTeste) {
  const pen = 2 * exaustao(), modo = S.modo;
  lancarDados(modo ? [20, 20] : [20], (v) => {
    const a = v[0], b = modo ? v[1] : null;
    const die = modo > 0 ? Math.max(a, b) : modo < 0 ? Math.min(a, b) : a;
    const total = die + bonusTeste - pen;
    const linhas = [(b !== null ? "d20: " + a + " e " + b + " → " + die + (modo > 0 ? " (vantagem)" : " (desvantagem)") : "d20: " + die) + " " + fmt(bonusTeste) + (pen ? " −" + pen + " (exaustão)" : ""), "Total: " + total];
    if (die === 20) linhas.push("— Acerto crítico / 20 natural");
    if (die === 1) linhas.push("— 1 natural");
    postarRolagem((S.name || "Personagem") + " — " + titulo, linhas);
  });
}
function rolarPericia(k) {
  rolarTeste(k, periciaBonus(k));
}
function rolarSalva(a) {
  rolarTeste("Salvaguarda de " + ABN[a], salvaBonus(a));
}
function rolarAtributo(a) {
  rolarTeste("Teste de " + ABN[a], mod(score(a)));
}
function rolarIniciativa() {
  rolarTeste("Iniciativa", iniciativaBonus());
}
function alternarModo(v) {
  S.modo = S.modo === v ? 0 : v;
  render();
}
function lerNumeroCampo(id) {
  const el = document.getElementById(id);
  const v = el ? parseInt(el.value, 10) : NaN;
  return isNaN(v) ? 0 : Math.max(0, v);
}
function definirPv(v) {
  S.pv = clamp(Math.round(v), 0, pvMax());
}
function aplicarDano(n) {
  n = Math.max(0, Math.round(n));
  if (!n || !clsAtual() || S.morto) return;
  const antes = pvAtual();
  let resto = n;
  if (S.pvTemp > 0) {
    const abs = Math.min(S.pvTemp, resto);
    S.pvTemp -= abs;
    resto -= abs;
  }
  if (resto <= 0) {
    render();
    return;
  }
  if (antes === 0) {
    S.mortes.f = Math.min(3, S.mortes.f + 1);
    if (resto >= pvMax() || S.mortes.f >= 3) S.morto = true;
  } else {
    const novo = antes - resto;
    if (novo <= 0) {
      definirPv(0);
      if (-novo >= pvMax()) S.morto = true;
      else if (S.cond.indexOf("Inconsciente") < 0) S.cond.push("Inconsciente");
      S.conc = "";
    } else definirPv(novo);
    if (S.conc) postarRolagem("Concentração", ["Teste de Constituição CD " + Math.max(10, Math.floor(n / 2)) + " para manter " + S.conc]);
  }
  render();
}
function aplicarCura(n) {
  n = Math.max(0, Math.round(n));
  if (!n || !clsAtual() || S.morto) return;
  const antes = pvAtual();
  definirPv(antes + n);
  if (antes === 0 && pvAtual() > 0) {
    S.mortes = { s: 0, f: 0 };
    S.cond = S.cond.filter((c) => c !== "Inconsciente");
  }
  render();
}
function aplicarTemp(n) {
  n = Math.max(0, Math.round(n));
  if (n > S.pvTemp) S.pvTemp = n;
  render();
}
function acaoPv(tipo) {
  const n = lerNumeroCampo("in-pv");
  if (tipo === "dano") aplicarDano(n);
  else if (tipo === "cura") aplicarCura(n);
  else aplicarTemp(n);
}
let _rolandoMorte = false;
function rolarMorte() {
  if (S.morto || pvAtual() > 0 || _rolandoMorte) return;
  _rolandoMorte = true;
  lancarDados([20], ([v]) => {
    _rolandoMorte = false;
    if (S.morto || pvAtual() > 0) return;
    let msg;
    if (v === 20) {
      definirPv(1);
      S.mortes = { s: 0, f: 0 };
      S.cond = S.cond.filter((c) => c !== "Inconsciente");
      msg = "20 natural: você volta com 1 PV.";
    } else if (v === 1) {
      S.mortes.f = Math.min(3, S.mortes.f + 2);
      msg = "1 natural: duas falhas.";
    } else if (v >= 10) {
      S.mortes.s = Math.min(3, S.mortes.s + 1);
      msg = "Sucesso.";
    } else {
      S.mortes.f = Math.min(3, S.mortes.f + 1);
      msg = "Falha.";
    }
    if (S.mortes.f >= 3) {
      S.morto = true;
      msg += " Você morreu.";
    } else if (S.mortes.s >= 3) {
      S.mortes = { s: 0, f: 0 };
      msg += " Você está estável.";
    }
    postarRolagem((S.name || "Personagem") + " — Salvaguarda contra a morte", ["d20: " + v, msg]);
    render();
  });
}
function marcarMorte(tipo, i) {
  const atual = S.mortes[tipo];
  S.mortes[tipo] = atual === i + 1 ? i : i + 1;
  if (S.mortes.f >= 3) S.morto = true;
  render();
}
function reviver() {
  S.morto = false;
  S.mortes = { s: 0, f: 0 };
  definirPv(1);
  S.cond = S.cond.filter((c) => c !== "Inconsciente");
  render();
}
function alternarInsp() {
  S.insp = !S.insp;
  render();
}
function alternarCond(n) {
  const i = S.cond.indexOf(n);
  if (i >= 0) S.cond.splice(i, 1);
  else S.cond.push(n);
  render();
}
function ajustarExaust(d) {
  S.exaust = clamp(exaustao() + d, 0, 6);
  if (S.exaust >= 6) S.morto = true;
  render();
}
function definirConc(nome) {
  S.conc = nome || "";
  render();
}
function ajustarUso(id, d, max) {
  S.usos[id] = clamp(usosGastos(id) + d, 0, max);
  render();
}
function alternarBolha(id, i, max) {
  const gastos = usosGastos(id);
  S.usos[id] = gastos > i ? i : Math.min(max, i + 1);
  render();
}
function alternarSlot(i, max) {
  const usados = (S.slotsUsados || [])[i] || 0;
  const alvo = usados >= max ? 0 : usados + 1;
  S.slotsUsados[i] = alvo;
  for (let k = 0; k < S.slotsUsados.length; k++) if (S.slotsUsados[k] === undefined) S.slotsUsados[k] = 0;
  render();
}
function gastarSlot(i) {
  if (slotsRestantes(i) <= 0) return false;
  S.slotsUsados[i] = ((S.slotsUsados[i]) || 0) + 1;
  for (let k = 0; k < S.slotsUsados.length; k++) if (S.slotsUsados[k] === undefined) S.slotsUsados[k] = 0;
  return true;
}
function addXp() {
  const n = lerNumeroCampo("in-xp");
  S.xp = (+S.xp || 0) + n;
  render();
}
function definirXp() {
  S.xp = lerNumeroCampo("in-xp");
  render();
}
function podeSubir() {
  return nivel() < 20 && (+S.xp || 0) >= RG.XP[nivel()];
}
function abrirSubida() {
  if (!clsAtual() || nivel() >= 20) return;
  openModal("nivelup");
}
let _subindo = false;
function confirmarSubida(modoHp) {
  const c = clsAtual();
  if (!c || nivel() >= 20 || _subindo) return;
  const concluir = (rolado) => {
    if (nivel() >= 20) return;
    const antesMax = pvMax(), antesAtual = pvAtual();
    const novo = nivel() + 1;
    if (rolado != null) S.hpRolls[novo] = rolado;
    S.nivel = novo;
    if ((+S.xp || 0) < RG.XP[novo - 1]) S.xp = RG.XP[novo - 1];
    S.pv = clamp(antesAtual + (pvMax() - antesMax), 0, pvMax());
    S.modal = null;
    render();
  };
  if (modoHp === "rolar") {
    _subindo = true;
    lancarDados([c.d], ([v]) => { _subindo = false; concluir(v); });
  } else concluir(null);
}
function descerNivel() {
  if (nivel() <= 1) return;
  if (!window.confirm("Reduzir o nível do personagem?")) return;
  const n = nivel();
  delete S.hpRolls[n];
  Object.keys(S.asi).forEach((l) => { if (+l >= n) delete S.asi[l]; });
  S.nivel = n - 1;
  if (S.nivel < RG.PRIMEIRO_SUB) S.sub = null;
  S.exp = S.exp.slice(0, qtdEspecialista());
  S.pv = Math.min(pvAtual(), pvMax());
  render();
}
function recuperacaoDe(r, longo) {
  if (longo) return r.max;
  if (r.rec === "C" || (r.rec === "L" && r.recCurto)) return r.max;
  if (r.rec === "C1") return 1;
  return 0;
}
let _rolandoDV = false;
function gastarDadoVida() {
  if (dvRestantes() <= 0 || !clsAtual() || S.morto || _rolandoDV) return;
  _rolandoDV = true;
  const faces = dadoVida();
  lancarDados([faces], ([v]) => {
    _rolandoDV = false;
    if (dvRestantes() <= 0 || !clsAtual() || S.morto) return;
    const cura = Math.max(1, v + mod(score("CON")));
    S.dvUsados = (+S.dvUsados || 0) + 1;
    postarRolagem((S.name || "Personagem") + " — Dado de Vida", ["d" + faces + ": " + v + " " + fmt(mod(score("CON"))), "Recupera " + cura + " PV"]);
    aplicarCura(cura);
  });
}
function recuperarSlotArcano(i) {
  const limite = Math.ceil(nivel() / 2);
  const usadoNaRec = +(S.usos._arcanoSoma || 0);
  if (i + 1 > 5 || usadoNaRec + (i + 1) > limite) return;
  if (!(S.slotsUsados[i] > 0)) return;
  S.slotsUsados[i] -= 1;
  S.usos._arcanoSoma = usadoNaRec + (i + 1);
  render();
}
function concluirDescansoCurto() {
  recursosAtivos().forEach((r) => {
    const rec = recuperacaoDe(r, false);
    if (rec) S.usos[r.id] = Math.max(0, usosGastos(r.id) - rec);
  });
  const d = classeConj();
  if (d && d.tipo === "pacto") S.slotsUsados = [];
  if (S.usos._arcanoSoma) {
    S.usos.recuperacao = (S.usos.recuperacao || 0) + 1;
    S.usos._arcanoSoma = 0;
  }
  S.modal = null;
  render();
}
function descansoLongo() {
  if (S.morto) return;
  S.pv = pvMax();
  S.pvTemp = 0;
  const rec = Math.max(1, Math.floor(nivel() / 2));
  S.dvUsados = Math.max(0, (+S.dvUsados || 0) - rec);
  S.usos = {};
  S.slotsUsados = [];
  S.mortes = { s: 0, f: 0 };
  S.cond = S.cond.filter((c) => c !== "Inconsciente");
  S.conc = "";
  S.exaust = Math.max(0, exaustao() - 1);
  if (espNome() === "Humano") S.insp = true;
  S.modal = null;
  render();
}
function conjurarMagia(idx) {
  const m = window.SPELLS[idx];
  if (!m) return;
  if (m.lvl === 0) {
    postarRolagem((S.name || "Personagem") + " conjura " + m.n, ["Truque — sem custo", "Ataque " + fmt(conjAtaque()) + " · CD " + conjCD()]);
    return;
  }
  S.castIdx = idx;
  openModal("cast");
}
function confirmarConjuracao(i) {
  const m = window.SPELLS[S.castIdx];
  if (!m) return;
  if (!gastarSlot(i)) return;
  if (m.concentracao) S.conc = m.n;
  postarRolagem((S.name || "Personagem") + " conjura " + m.n, ["Espaço de " + (i + 1) + "º círculo", "Ataque " + fmt(conjAtaque()) + " · CD " + conjCD()]);
  S.castIdx = null;
  S.modal = null;
  render();
}
function conjurarGratis(idx) {
  const m = window.SPELLS[idx];
  if (!m) return;
  if (m.concentracao) S.conc = m.n;
  postarRolagem((S.name || "Personagem") + " conjura " + m.n, ["Sem espaço de magia", "Ataque " + fmt(conjAtaque()) + " · CD " + conjCD()]);
  render();
}
function bolhaSlot(i, j, max) {
  const u = (S.slotsUsados || [])[i] || 0;
  S.slotsUsados[i] = u > j ? j : Math.min(max, j + 1);
  for (let k = 0; k < S.slotsUsados.length; k++) if (S.slotsUsados[k] === undefined) S.slotsUsados[k] = 0;
  render();
}
function togLista(caminho, valor, limite) {
  const partes = caminho.split(".");
  let o = S;
  for (let i = 0; i < partes.length - 1; i++) o = o[partes[i]];
  const k = partes[partes.length - 1];
  if (!Array.isArray(o[k])) o[k] = [];
  const idx = o[k].indexOf(valor);
  if (idx >= 0) o[k].splice(idx, 1);
  else if (!limite || o[k].length < limite) o[k].push(valor);
  render();
}
function escolher(chave, valor) {
  S.esc[chave] = valor;
  S.modal = null;
  render();
}
function escolherSub(nome) {
  S.sub = nome;
  S.modal = null;
  render();
}
const CHAVES_ESPECIE = ["linhagem", "ancestral", "legado", "gigante", "revelacao", "atrmag", "versatil"];
function limparEscolhasClasse() {
  const mantidas = {};
  CHAVES_ESPECIE.forEach((k) => { if (S.esc && S.esc[k] !== undefined) mantidas[k] = S.esc[k]; });
  S.sub = null;
  S.exp = [];
  S.esc = mantidas;
  S.mag = { cant: [], prep: [], livro: [], iniciado: S.mag && S.mag.iniciado ? S.mag.iniciado : { cant: [], mag: "" } };
  S.usos = {};
  S.slotsUsados = [];
}
function limparEscolhasEspecie() {
  CHAVES_ESPECIE.forEach((k) => { if (k !== "versatil") delete S.esc[k]; });
  Object.keys(S.usos || {}).forEach((k) => { if (k.indexOf("esm_") === 0) delete S.usos[k]; });
}
function aplicarAsi(l) {
  const modo = (document.getElementById("asi-modo") || {}).value;
  const a1 = (document.getElementById("asi-a1") || {}).value;
  const a2 = (document.getElementById("asi-a2") || {}).value;
  const e = { t: "asi", a: {} };
  if (modo === "2") {
    if (!a1) return;
    e.a[a1] = 2;
  } else {
    if (!a1 || !a2 || a1 === a2) return;
    e.a[a1] = 1;
    e.a[a2] = 1;
  }
  const antes = Object.assign({}, S.asi);
  S.asi[l] = e;
  const estouro = AB.some((a) => (e.a[a] || 0) > 0 && base(a) + bonus(a) + asiBonus(a) + campeaoPrimal(a) > limiteAtr(a));
  if (estouro) {
    S.asi = antes;
    window.alert("O valor do atributo não pode passar do limite.");
    return;
  }
  S.modal = null;
  render();
}
function aplicarTalentoAsi(l, indice) {
  const t = TAL.filter((x) => x.cat === (l === 19 && clsNome() !== "Artífice" ? "dadiva" : "geral") && x.n !== "Aumento de Atributo")[indice];
  if (!t) return;
  const sel = document.getElementById("ta-" + indice);
  const atr = Array.isArray(t.ef.atr) ? (sel ? sel.value : t.ef.atr[0]) : t.ef.atr === undefined ? null : t.ef.atr;
  const entrada = { t: "feat", f: t.n, atr };
  const antes = Object.assign({}, S.asi);
  S.asi[l] = entrada;
  if (atr && base(atr) + bonus(atr) + asiBonus(atr) + campeaoPrimal(atr) > limiteAtr(atr)) {
    S.asi = antes;
    window.alert("O valor do atributo não pode passar do limite.");
    return;
  }
  S.modal = null;
  render();
}
function alternarDetalhe(nome) {
  S.detalhe = S.detalhe === nome ? "" : nome;
  render();
}
function conjurarEspecie(en) {
  const m = spellPorEn(en);
  if (!m) return;
  const atr = atrMagEspecie();
  const cd = 8 + pbN() + mod(score(atr)), atq = pbN() + mod(score(atr));
  if (m.lvl === 0) {
    postarRolagem((S.name || "Personagem") + " conjura " + m.n, ["Truque de espécie — sem custo", "Ataque " + fmt(atq) + " · CD " + cd]);
    return;
  }
  const entrada = magiasEspecie().find((x) => x.en === en);
  if (entrada && entrada.gratis && usosGastos("esm_" + en) < 1) {
    S.usos["esm_" + en] = 1;
    if (m.concentracao) S.conc = m.n;
    postarRolagem((S.name || "Personagem") + " conjura " + m.n, ["Uso gratuito da espécie", "Ataque " + fmt(atq) + " · CD " + cd]);
    render();
    return;
  }
  const i = window.SPELLS.indexOf(m);
  if (conjAtivo()) conjurarMagia(i);
}
