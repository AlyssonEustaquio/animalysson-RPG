const RG = window.REGRAS;
const CF = window.CLASSES_FICHA;
const TAL = window.TALENTOS;
const ESPF = window.ESPECIES_FICHA;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CONHECIMENTO = ["Arcanismo", "História", "Investigação", "Medicina", "Natureza", "Religião"];
const TERCO = {
  "Mestre de Cavaleiro": null,
  tab: [[], [], [2], [3], [3], [3], [4, 2], [4, 2], [4, 2], [4, 3], [4, 3], [4, 3], [4, 3, 2], [4, 3, 2], [4, 3, 2], [4, 3, 3], [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1]],
  prep: [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13],
  cant: [0, 0, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]
};
const CODIGO_LISTA = { "Cavaleiro Místico": "Mago", "Trapaceiro Arcano": "Mago" };
function nivel() {
  return clamp(parseInt(S.nivel, 10) || 1, 1, 20);
}
function pbN() {
  return RG.pb(nivel());
}
function clsAtual() {
  return S.cls !== null && CL[S.cls] ? CL[S.cls] : null;
}
function clsNome() {
  return clsAtual() ? clsAtual().n : "";
}
function clsDados() {
  return CF[clsNome()] || null;
}
function espNome() {
  return S.sp !== null && SP[S.sp] ? SP[S.sp].n : "";
}
function espDados() {
  return ESPF[espNome()] || null;
}
function subAtual() {
  const d = clsDados();
  if (!d || !S.sub || nivel() < RG.PRIMEIRO_SUB) return null;
  return d.sub.find((x) => x.n === S.sub) || null;
}
function talentoPorNome(n) {
  return TAL.find((t) => t.n === n) || null;
}
function talentoOuGenerico(n) {
  return talentoPorNome(n) || { n, cat: "origem", req: "", d: "Talento de outra fonte. Consulte o livro correspondente para os detalhes.", ef: {} };
}
function featOrigemNome() {
  if (S.bg === null) return null;
  const f = BG[S.bg].f;
  if (f === "Versátil" || !f) return S.esc.versatil || null;
  return f;
}
function talentosAtivos() {
  const lista = [];
  const add = (nome, fonte, extra) => {
    if (!nome) return;
    const t = talentoOuGenerico(nome);
    lista.push({ n: t.n, d: t.d, cat: t.cat, ef: t.ef, fonte, extra: extra || {} });
  };
  add(featOrigemNome(), "Origem");
  if (espNome() === "Humano") add(S.esc.versatil, "Espécie (Versátil)");
  Object.keys(S.asi || {}).forEach((lv) => {
    const e = S.asi[lv];
    if (+lv <= nivel() && e && e.t === "feat") add(e.f, "Nível " + lv, e);
  });
  [["estilo", "Estilo de luta"], ["estilo2", "Estilo adicional"]].forEach((k) => {
    if (S.esc[k[0]]) add(S.esc[k[0]], k[1]);
  });
  return lista;
}
function temTalento(nome) {
  return talentosAtivos().some((t) => t.n === nome);
}
function somaEfeito(chave) {
  return talentosAtivos().reduce((t, f) => t + (typeof f.ef[chave] === "number" ? f.ef[chave] : 0), 0);
}
function asiBonus(a) {
  let t = 0;
  Object.keys(S.asi || {}).forEach((lv) => {
    const e = S.asi[lv];
    if (+lv > nivel() || !e) return;
    if (e.t === "asi" && e.a) t += +e.a[a] || 0;
    if (e.t === "feat" && e.atr === a) t += 1;
  });
  return t;
}
function origemAtrBonus(a) {
  return bonus(a);
}
function limiteAtr(a) {
  let m = 20;
  if (talentosAtivos().some((t) => t.cat === "dadiva")) m = 30;
  if (nivel() >= 20 && ((clsNome() === "Bárbaro" && (a === "FOR" || a === "CON")) || (clsNome() === "Monge" && (a === "DES" || a === "SAB")))) m = Math.max(m, 25);
  return m;
}
function campeaoPrimal(a) {
  if (nivel() < 20) return 0;
  if (clsNome() === "Bárbaro" && (a === "FOR" || a === "CON")) return 4;
  if (clsNome() === "Monge" && (a === "DES" || a === "SAB")) return 4;
  return 0;
}
function pontosEstiloVida() {
  return 0;
}
function pvPorNivel() {
  let t = somaEfeito("pv");
  const e = espDados();
  if (e && e.pv) t += e.pv;
  if (clsNome() === "Feiticeiro" && S.sub === "Feitiçaria Dracônica" && nivel() >= 3) t += 1;
  return t;
}
function pvMax() {
  const c = clsAtual();
  if (!c) return 0;
  const n = nivel(), cm = mod(score("CON"));
  let total = c.d + cm;
  for (let l = 2; l <= n; l++) total += (S.hpRolls && S.hpRolls[l] ? S.hpRolls[l] : Math.floor(c.d / 2) + 1) + cm;
  total += n * pvPorNivel() + somaEfeito("pvfixo") + (+S.pvExtra || 0);
  if (clsNome() === "Feiticeiro" && S.sub === "Feitiçaria Dracônica" && n >= 3) total += 2;
  return Math.max(n, total);
}
function pvAtual() {
  const max = pvMax();
  if (S.pv === null || S.pv === undefined) return max;
  return clamp(+S.pv, 0, max);
}
function dadoVida() {
  return clsAtual() ? clsAtual().d : 0;
}
function dvRestantes() {
  return Math.max(0, nivel() - (+S.dvUsados || 0));
}
function exaustao() {
  return clamp(+S.exaust || 0, 0, 6);
}
function profSet() {
  const s = new Set([...S.skills, ...bgSk(), ...(S.extraSkills || [])]);
  if (talentosAtivos().some((t) => t.ef.todasPericias)) ALL.forEach((k) => s.add(k));
  return s;
}
function expSet() {
  return new Set(S.exp || []);
}
function jackOfAll() {
  return clsNome() === "Bardo" && nivel() >= 2;
}
function bonusPericiaOrdem(k) {
  const o = S.esc.ordem;
  if (clsNome() === "Clérigo" && o === "Taumaturgo" && (k === "Arcanismo" || k === "Religião")) return Math.max(1, mod(score("SAB")));
  if (clsNome() === "Druida" && o === "Mago" && (k === "Arcanismo" || k === "Natureza")) return Math.max(1, mod(score("SAB")));
  return 0;
}
function periciaBonus(k) {
  const pb = pbN(), m = mod(score(SK[k]));
  if (expSet().has(k) && profSet().has(k)) return m + 2 * pb + bonusPericiaOrdem(k);
  if (profSet().has(k)) return m + pb + bonusPericiaOrdem(k);
  return m + (jackOfAll() ? Math.floor(pb / 2) : 0) + bonusPericiaOrdem(k);
}
function salvaProfs() {
  const c = clsAtual();
  const s = new Set(c ? c.s : []);
  if (clsNome() === "Monge" && nivel() >= 14) AB.forEach((a) => s.add(a));
  if (clsNome() === "Ladino" && nivel() >= 15) {
    s.add("SAB");
    s.add("CAR");
  }
  Object.keys(S.asi || {}).forEach((lv) => {
    const e = S.asi[lv];
    if (+lv <= nivel() && e && e.t === "feat" && e.f === "Resiliente" && e.atr) s.add(e.atr);
  });
  return s;
}
function salvaBonus(a) {
  let b = mod(score(a)) + (salvaProfs().has(a) ? pbN() : 0);
  if (clsNome() === "Paladino" && nivel() >= 6) b += Math.max(1, mod(score("CAR")));
  return b;
}
function iniciativaBonus() {
  let b = mod(score("DES"));
  if (temTalento("Alerta")) b += pbN();
  if (jackOfAll()) b += Math.floor(pbN() / 2);
  return b;
}
function velocidadeBase() {
  const m = String(S.sp !== null && SP[S.sp] ? SP[S.sp].mov || "9 m" : "9 m").match(/\d+(?:[.,]\d+)?/);
  let v = m ? parseFloat(m[0].replace(",", ".")) : 9;
  const n = nivel(), c = clsNome();
  if (c === "Bárbaro" && n >= 5) v += 3;
  if (c === "Guardião" && n >= 6) v += 3;
  if (c === "Monge" && n >= 2) v += n < 6 ? 3 : n < 10 ? 4.5 : n < 14 ? 6 : n < 18 ? 7.5 : 9;
  v += somaEfeito("vel");
  const lin = opcaoEspecie("linhagem");
  if (lin && lin.vel) v += lin.vel;
  return v;
}
function velocidadeAtual() {
  return Math.max(0, velocidadeBase() - exaustao() * 1.5);
}
function temArmadura() {
  const it = S.inventario && S.inventario.itens ? S.inventario.itens : [];
  return it.some((i) => i.equipado === "corpo" && i.tipo === "armadura" && i.caBase != null && i.caBase !== "");
}
function caExtraTotal() {
  let b = +S.caExtra || 0;
  if (temArmadura() && temTalento("Defesa")) b += 1;
  if (!temArmadura() && clsNome() === "Feiticeiro" && S.sub === "Feitiçaria Dracônica" && nivel() >= 3) b += mod(score("CAR"));
  return b;
}
function classeConj() {
  const c = clsNome(), n = nivel();
  if (RG.CONJ[c]) return RG.CONJ[c];
  if (c === "Guerreiro" && S.sub === "Cavaleiro Místico" && n >= 3) return { tipo: "terco", atr: "INT", cant: TERCO.cant, prep: TERCO.prep, lista: "Mago" };
  if (c === "Ladino" && S.sub === "Trapaceiro Arcano" && n >= 3) return { tipo: "terco", atr: "INT", cant: TERCO.cant, prep: TERCO.prep, lista: "Mago" };
  return null;
}
function conjAtivo() {
  const d = classeConj();
  if (!d) return false;
  if (d.tipo === "terco") return nivel() >= 3;
  return true;
}
function slotsMaximos() {
  const d = classeConj();
  if (!d || !conjAtivo()) return [];
  const n = nivel();
  if (d.tipo === "terco") return TERCO.tab[n - 1].slice();
  if (d.tipo === "pacto") {
    const p = RG.SLOTS.pacto[n - 1];
    const r = [];
    r[p[1] - 1] = p[0];
    for (let i = 0; i < r.length; i++) if (r[i] === undefined) r[i] = 0;
    return r;
  }
  return RG.SLOTS[d.tipo][n - 1].slice();
}
function slotsRestantes(i) {
  const max = slotsMaximos();
  return Math.max(0, (max[i] || 0) - ((S.slotsUsados || [])[i] || 0));
}
function conjAtributo() {
  const d = classeConj();
  return d ? d.atr : null;
}
function conjCD() {
  const a = conjAtributo();
  return a ? 8 + pbN() + mod(score(a)) : 0;
}
function conjAtaque() {
  const a = conjAtributo();
  return a ? pbN() + mod(score(a)) : 0;
}
function maxCirculo() {
  const m = slotsMaximos();
  let r = 0;
  m.forEach((v, i) => { if (v > 0) r = i + 1; });
  return r;
}
function qtdTruques() {
  const d = classeConj();
  if (!d || !conjAtivo()) return 0;
  let q = d.cant[nivel() - 1] || 0;
  const o = S.esc.ordem;
  if ((clsNome() === "Clérigo" && o === "Taumaturgo") || (clsNome() === "Druida" && o === "Mago")) q += 1;
  return q;
}
function qtdPreparadas() {
  const d = classeConj();
  if (!d || !conjAtivo()) return 0;
  let q = d.prep[nivel() - 1] || 0;
  if (d.tipo === "meio" && nivel() < 1) q = 0;
  return q;
}
function qtdGrimorio() {
  const d = classeConj();
  return d && d.grimorio ? 6 + 2 * (nivel() - 1) : 0;
}
function listaMagiasClasse() {
  const d = classeConj();
  if (!d) return [];
  const nome = d.lista || clsNome();
  const sp = window.SPELLS || [];
  if (nome === "Artífice") return sp.filter((x) => x.classes.some((c) => ["Bardo", "Clérigo", "Druida", "Mago"].includes(c)));
  return sp.filter((x) => x.classes.includes(nome));
}
function recursosAtivos() {
  const n = nivel(), pb = pbN();
  const m = {};
  AB.forEach((a) => m[a] = mod(score(a)));
  const lista = [];
  const add = (r, origem) => {
    if (r.de && n < r.de) return;
    if (r.se && !r.se(S)) return;
    lista.push({ id: r.id, n: r.n, max: r.max(n, m, pb), rec: r.rec, recCurto: r.recCurto ? r.recCurto(n) : false, nota: r.nota ? r.nota(n, m, pb) : "", origem });
  };
  (RG.RECURSOS[clsNome()] || []).forEach((r) => add(r, "Classe"));
  (RG.RECURSOS_ESPECIE[espNome()] || []).forEach((r) => add(r, "Espécie"));
  if (S.sub && nivel() >= RG.PRIMEIRO_SUB) (RG.RECURSOS_SUB[S.sub] || []).forEach((r) => add(r, "Subclasse"));
  magiasEspecie().filter((x) => x.gratis && x.spell && x.spell.lvl > 0).forEach((x) => add({ id: "esm_" + x.en, n: "Magia de espécie: " + x.spell.n, max: () => 1, rec: "L" }, "Espécie"));
  if (temTalento("Sortudo")) add({ id: "sortudo", n: "Pontos de Sorte", max: (a, b, p) => p, rec: "L" }, "Talento");
  if (S.sub === "Mestre de Batalha" && n >= 3) add({ id: "superioridade", n: "Dados de Superioridade", max: (a) => a < 7 ? 4 : a < 15 ? 5 : 6, rec: "C", nota: (a) => "d" + (a < 10 ? 8 : a < 18 ? 10 : 12) }, "Subclasse");
  if (clsNome() === "Guerreiro" && S.sub === "Campeão" && n >= 10) add({ id: "heroico", n: "Guerreiro Heroico", max: () => 1, rec: "L" }, "Subclasse");
  if (temTalento("Iniciado em Magia (Clérigo)") || temTalento("Iniciado em Magia (Druida)") || temTalento("Iniciado em Magia (Mago)")) add({ id: "iniciado", n: "Magia de Iniciado (grátis)", max: () => 1, rec: "L" }, "Talento");
  return lista;
}
function usosGastos(id) {
  return Math.max(0, +((S.usos || {})[id]) || 0);
}
function usosRestantes(r) {
  return Math.max(0, r.max - usosGastos(r.id));
}
function qtdMaestria() {
  return RG.tab(nivel(), RG.MAESTRIA[clsNome()] || []);
}
function qtdEspecialista() {
  return RG.tab(nivel(), RG.ESPECIALISTA[clsNome()] || []);
}
function qtdInvocacoes() {
  return clsNome() === "Bruxo" ? RG.tab(nivel(), RG.INVOC_QTD) : 0;
}
function qtdMetamagia() {
  return clsNome() === "Feiticeiro" ? RG.tab(nivel(), RG.METAMAGIA_QTD) : 0;
}
function qtdManobras() {
  return clsNome() === "Guerreiro" && S.sub === "Mestre de Batalha" ? RG.tab(nivel(), RG.MANOBRA_QTD) : 0;
}
function slotsPericiaExtra() {
  let q = 0;
  const e = espDados();
  if (e && e.pericia) q += 1;
  if (temTalento("Habilidoso")) q += 3;
  return q;
}
function periciasExtraOpcoes() {
  const e = espDados();
  const base = e && e.pericia ? e.pericia[0] === "*" ? ALL : e.pericia : [];
  return ALL.filter((k) => !S.skills.includes(k) && !bgSk().includes(k));
}
function niveisAsi() {
  return (RG.ASI[clsNome()] || RG.ASI.padrao).filter((l) => l <= nivel());
}
function nivelAsiDadiva() {
  return clsNome() === "Artífice" ? 99 : 19;
}
function estiloNivel() {
  return RG.ESTILO[clsNome()] || 0;
}
function pendencias() {
  const p = [];
  const c = clsAtual();
  if (!c) return [{ t: "Escolha uma classe", m: "cls" }];
  if (S.sp === null) p.push({ t: "Escolha a espécie", m: "sp" });
  if (S.bg === null) p.push({ t: "Escolha o antecedente", m: "bg" });
  if (S.skills.length < c.k) p.push({ t: "Escolha " + (c.k - S.skills.length) + " perícia(s) de classe", m: "per" });
  if (nivel() >= RG.PRIMEIRO_SUB && !S.sub) p.push({ t: "Escolha a subclasse", m: "subc" });
  niveisAsi().forEach((l) => {
    if (!S.asi[l]) p.push({ t: "Aumento de atributo ou talento (nível " + l + ")", m: "asi:" + l });
  });
  const o = RG.ORDEM[clsNome()];
  if (o && !S.esc.ordem) p.push({ t: "Escolha a " + o.n, m: "esc:ordem" });
  if (estiloNivel() && nivel() >= estiloNivel() && !S.esc.estilo) p.push({ t: "Escolha o estilo de luta", m: "esc:estilo" });
  if (S.sub === "Campeão" && nivel() >= RG.CAMPEAO_ESTILO_EXTRA && !S.esc.estilo2) p.push({ t: "Escolha o estilo de luta adicional", m: "esc:estilo2" });
  if (S.cls !== null && S.bg !== null && BG[S.bg].f === "Versátil" && !S.esc.versatil) p.push({ t: "Escolha o talento de origem", m: "esc:versatil" });
  if (espNome() === "Humano" && !S.esc.versatil && !(S.bg !== null && BG[S.bg].f === "Versátil")) p.push({ t: "Escolha o talento Versátil", m: "esc:versatil" });
  const e = espDados();
  if (e && e.escolhas) e.escolhas.forEach((ch) => {
    if (ch.de && nivel() < ch.de) return;
    if (!S.esc[ch.id]) p.push({ t: "Escolha: " + ch.n, m: "esc:sp_" + ch.id });
  });
  const subTerra = subAtual();
  if (subTerra && subTerra.terrenos && !S.esc.terreno) p.push({ t: "Escolha o terreno do Círculo da Terra", m: "esc:terreno" });
  const falta = (arr, q) => Math.max(0, q - (arr || []).length);
  if (falta(S.esc.maestria, qtdMaestria())) p.push({ t: "Maestria com armas: faltam " + falta(S.esc.maestria, qtdMaestria()), m: "esc:maestria" });
  if (falta(S.exp, qtdEspecialista())) p.push({ t: "Especialização: faltam " + falta(S.exp, qtdEspecialista()), m: "esp" });
  if (falta(S.esc.invocacoes, qtdInvocacoes())) p.push({ t: "Invocações: faltam " + falta(S.esc.invocacoes, qtdInvocacoes()), m: "esc:invocacoes" });
  if (falta(S.esc.metamagia, qtdMetamagia())) p.push({ t: "Metamagia: faltam " + falta(S.esc.metamagia, qtdMetamagia()), m: "esc:metamagia" });
  if (falta(S.esc.manobras, qtdManobras())) p.push({ t: "Manobras: faltam " + falta(S.esc.manobras, qtdManobras()), m: "esc:manobras" });
  if (falta(S.extraSkills, slotsPericiaExtra())) p.push({ t: "Perícias extras: faltam " + falta(S.extraSkills, slotsPericiaExtra()), m: "pex" });
  if (conjAtivo()) {
    if (falta(S.mag.cant, qtdTruques())) p.push({ t: "Truques: faltam " + falta(S.mag.cant, qtdTruques()), m: "mag:0" });
    const d = classeConj();
    if (d.grimorio && falta(S.mag.livro, qtdGrimorio())) p.push({ t: "Grimório: faltam " + falta(S.mag.livro, qtdGrimorio()), m: "mag:livro" });
    if (falta(S.mag.prep, qtdPreparadas())) p.push({ t: "Magias preparadas: faltam " + falta(S.mag.prep, qtdPreparadas()), m: "mag:prep" });
  }
  return p;
}
function featuresAteNivel() {
  const d = clsDados();
  if (!d) return [];
  const n = nivel();
  const lista = d.f.filter((x) => x.l <= n && x.n !== "Subclasse").map((x) => Object.assign({ fonte: clsNome() }, x));
  const sub = subAtual();
  if (sub) sub.f.filter((x) => x.l <= n).forEach((x) => lista.push(Object.assign({ fonte: sub.n }, x)));
  return lista.sort((a, b) => a.l - b.l);
}
function opcaoEspecie(idEscolha) {
  const e = espDados();
  if (!e || !e.escolhas) return null;
  const ch = e.escolhas.find((x) => x.id === idEscolha);
  if (!ch) return null;
  return ch.op.find((o) => o.n === S.esc[idEscolha]) || null;
}
function resistencias() {
  const e = espDados();
  const r = e && e.res ? e.res.slice() : [];
  if (e && e.escolhas) e.escolhas.forEach((ch) => {
    const o = ch.op.find((x) => x.n === S.esc[ch.id]);
    if (o && o.res) o.res.forEach((x) => { if (r.indexOf(x) < 0) r.push(x); });
  });
  return r;
}
function spellPorEn(en) {
  return window.SPELL_POR_EN ? window.SPELL_POR_EN(en) : null;
}
function atrMagEspecie() {
  if (espNome() === "Aasimar") return "CAR";
  return S.esc.atrmag || "CAR";
}
function magiasEspecie() {
  const e = espDados();
  if (!e) return [];
  const lista = (e.magiasFixas || []).slice();
  (e.escolhas || []).forEach((ch) => {
    const o = ch.op.find((x) => x.n === S.esc[ch.id]);
    if (o && o.magias) o.magias.forEach((m) => lista.push(m));
  });
  return lista.filter((m) => m.l <= nivel()).map((m) => ({ en: m.en, l: m.l, gratis: !!m.gratis, spell: spellPorEn(m.en) }));
}
function magiasSubclasse() {
  const sub = subAtual();
  if (!sub) return [];
  const saida = [];
  (sub.magias || []).forEach((g) => {
    if (g.l <= nivel()) g.nomes.forEach((en) => saida.push({ en, spell: spellPorEn(en) }));
  });
  if (sub.terrenos && S.esc.terreno) {
    const t = sub.terrenos[S.esc.terreno];
    if (t) Object.keys(t).forEach((lv) => { if (+lv <= nivel()) t[lv].forEach((en) => saida.push({ en, spell: spellPorEn(en) })); });
  }
  return saida;
}
function idiomasFicha() {
  const l = ["Comum"].concat(S.lang);
  (RG.IDIOMAS_CLASSE[clsNome()] || []).forEach((x) => { if (l.indexOf(x) < 0 && nivel() >= 1) l.push(x); });
  return l;
}
function proeficiencias() {
  const p = RG.PROF_CLASSE[clsNome()] || { arm: "—", arms: "—", fer: "—" };
  let arm = p.arm, arms = p.arms;
  const o = S.esc.ordem;
  if (o === "Protetor") {
    arms = "Armas simples e marciais";
    arm = clsNome() === "Clérigo" ? "Todas as armaduras e escudos" : "Armaduras leves e médias, escudos";
  }
  return { arm, arms, fer: p.fer + (S.bg !== null ? (p.fer === "—" ? "" : "; ") + BG[S.bg].i : "") };
}
window.Ficha = {
  nivel: nivel,
  pb: pbN,
  pvMax: pvMax,
  pvAtual: pvAtual,
  velocidadeBase: velocidadeBase,
  velocidade: velocidadeAtual,
  exaustao: exaustao,
  periciaBonus: periciaBonus,
  salvaBonus: salvaBonus,
  salvaProfs: function() { return Array.from(salvaProfs()); },
  proficiencias: function() { return Array.from(profSet()); },
  iniciativa: iniciativaBonus,
  caExtra: caExtraTotal,
  conjCD: conjCD,
  resistencias: resistencias,
  conjAtaque: conjAtaque
};
