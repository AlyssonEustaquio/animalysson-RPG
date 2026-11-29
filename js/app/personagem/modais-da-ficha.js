const BTN_OK = '<div class="modal-actions"><button class="btn" onclick="closeModal()">Concluir</button></div>';
function opcaoLista(caminho, valor, titulo, desc, marcado, limite, cheio) {
  const bloqueado = !marcado && cheio;
  return `<label class="${bloqueado ? "lock" : ""}" title="${escHtml(desc || "")}"><input type="checkbox" ${marcado ? "checked" : ""} ${bloqueado ? "disabled" : ""} data-v="${escHtml(valor)}" onchange="togLista('${caminho}',this.dataset.v,${limite})"><span>${escHtml(titulo)}${desc ? '<small class="sub"> — ' + escHtml(desc) + "</small>" : ""}</span></label>`;
}
function modalMultiplo(titulo, caminho, opcoes, limite, atuais) {
  const cheio = atuais.length >= limite;
  return `<h2>${escHtml(titulo)}</h2><p>Selecionados: ${atuais.length}/${limite}</p><div class="sk sk-lista">${opcoes.map((o) => opcaoLista(caminho, o.id, o.n, o.d, atuais.indexOf(o.id) >= 0, limite, cheio)).join("")}</div>${BTN_OK}`;
}
function modalNivelUp() {
  const c = clsAtual();
  if (!c) return "<p>Escolha uma classe primeiro.</p>" + BTN_OK;
  const novo = nivel() + 1;
  const media = Math.floor(c.d / 2) + 1 + mod(score("CON")) + pvPorNivel();
  const d = clsDados();
  const novas = d ? d.f.filter((x) => x.l === novo).map((x) => `<li><b>${escHtml(x.n)}</b> — ${escHtml(x.d)}</li>`).join("") : "";
  return `<h2>Subir para o nível ${novo}</h2>
  <p>Bônus de proficiência: ${fmt(RG.pb(novo))}</p>
  <div class="info"><p><b>Novas características de classe</b></p><ul class="lista-simples">${novas || "<li>Nenhuma nova característica de classe.</li>"}</ul></div>
  <p>Pontos de vida: escolha o valor fixo (+${media}) ou role 1d${c.d} (+${mod(score("CON")) + pvPorNivel()}).</p>
  <div class="modal-actions"><button class="btn alt" onclick="confirmarSubida('media')">Valor fixo (+${media})</button><button class="btn" onclick="confirmarSubida('rolar')">Rolar 1d${c.d}</button></div>`;
}
function modalSubc() {
  const d = clsDados();
  if (!d) return "<p>Escolha uma classe primeiro.</p>" + BTN_OK;
  let h = `<h2>Subclasse de ${clsNome()}</h2><div class="side" style="max-height:55vh">`;
  d.sub.forEach((s, i) => {
    h += `<button class="item${S.sub === s.n ? " sel" : ""}" onclick="escolherSub(CF[clsNome()].sub[${i}].n)"><span><b>${escHtml(s.n)}</b>${s.oficial ? " <small>(SRD 5.2)</small>" : ""}<br>${s.foco ? "<small>" + escHtml(s.foco) + "</small><br>" : ""}<small>${s.f.map((f) => "Nv " + f.l + ": " + escHtml(f.n)).join(" · ")}</small></span></button>`;
  });
  return h + "</div>" + BTN_OK;
}
function modalAsi(l) {
  l = +l;
  const dadiva = l === 19 && clsNome() !== "Artífice";
  const cat = dadiva ? "dadiva" : "geral";
  const lista = TAL.filter((t) => t.cat === cat && t.n !== "Aumento de Atributo");
  let h = `<h2>Nível ${l}: ${dadiva ? "Dádiva Épica ou atributos" : "aumento de atributo ou talento"}</h2>`;
  h += '<div class="info"><p><b>Aumentar atributos</b></p><div class="row"><label>Tipo<select id="asi-modo"><option value="2">+2 em um atributo</option><option value="11">+1 em dois atributos</option></select></label>';
  h += `<label>Atributo 1<select id="asi-a1">${AB.map((a) => `<option value="${a}">${ABN[a]} (${score(a)})</option>`).join("")}</select></label>`;
  h += `<label>Atributo 2<select id="asi-a2">${AB.map((a, i) => `<option value="${a}"${i === 1 ? " selected" : ""}>${ABN[a]} (${score(a)})</option>`).join("")}</select></label></div>`;
  h += `<button class="btn" onclick="aplicarAsi(${l})">Aplicar aumento</button></div>`;
  h += `<p><b>Ou escolher um talento</b></p><div class="lista-talentos">`;
  lista.forEach((t, i) => {
    const sel = Array.isArray(t.ef.atr) && t.ef.atr.length > 1 ? `<select id="ta-${i}">${t.ef.atr.map((a) => `<option value="${a}">+1 ${ABN[a]}</option>`).join("")}</select>` : "";
    const ja = talentosAtivos().some((x) => x.n === t.n);
    h += `<div class="talento-linha"><div><b>${escHtml(t.n)}</b><br><small>${escHtml(t.d)}</small></div>${sel}<button class="btn alt" ${ja ? "disabled" : ""} onclick="aplicarTalentoAsi(${l},${i})">Escolher</button></div>`;
  });
  return h + "</div>" + BTN_OK;
}
function modalEscEspecie(id) {
  const e = espDados();
  const ch = e && (e.escolhas || []).find((x) => x.id === id);
  if (!ch) return "<p>Sem escolha.</p>" + BTN_OK;
  return `<h2>${escHtml(ch.n)}</h2><div class="side" style="max-height:55vh">${ch.op.map((o) => `<button class="item${S.esc[id] === o.n ? " sel" : ""}" data-v="${escHtml(o.n)}" onclick="escolher('${id}',this.dataset.v)"><span><b>${escHtml(o.n)}</b>${o.d ? "<br><small>" + escHtml(o.d) + "</small>" : ""}</span></button>`).join("")}</div>${BTN_OK}`;
}
function modalEscTerreno() {
  const sub = subAtual();
  if (!sub || !sub.terrenos) return "<p>Sem escolha.</p>" + BTN_OK;
  const nomes = { Arido: "Árido", Polar: "Polar", Temperado: "Temperado", Tropical: "Tropical" };
  return `<h2>Terreno do Círculo da Terra</h2><p>Define as magias sempre preparadas. Pode ser trocado após um descanso longo.</p><div class="side">${Object.keys(sub.terrenos).map((t) => `<button class="item${S.esc.terreno === t ? " sel" : ""}" onclick="escolher('terreno','${t}')"><span><b>${nomes[t] || t}</b></span></button>`).join("")}</div>${BTN_OK}`;
}
function modalEsc(chave) {
  if (chave.indexOf("sp_") === 0) return modalEscEspecie(chave.slice(3));
  if (chave === "terreno") return modalEscTerreno();
  if (chave === "ordem") {
    const o = RG.ORDEM[clsNome()];
    if (!o) return "<p>Sem escolha.</p>" + BTN_OK;
    return `<h2>${o.n}</h2><div class="side">${o.op.map((x) => `<button class="item${S.esc.ordem === x[0] ? " sel" : ""}" onclick="escolher('ordem','${x[0]}')"><span><b>${x[0]}</b><br><small>${escHtml(x[1])}</small></span></button>`).join("")}</div>${BTN_OK}`;
  }
  if (chave === "estilo" || chave === "estilo2") {
    return `<h2>Estilo de luta</h2><div class="side" style="max-height:55vh">${TAL.filter((t) => t.cat === "estilo").map((t) => `<button class="item${S.esc[chave] === t.n ? " sel" : ""}" data-v="${escHtml(t.n)}" onclick="escolher('${chave}',this.dataset.v)"><span><b>${escHtml(t.n)}</b><br><small>${escHtml(t.d)}</small></span></button>`).join("")}</div>${BTN_OK}`;
  }
  if (chave === "versatil") {
    return `<h2>Talento de origem</h2><div class="side" style="max-height:55vh">${TAL.filter((t) => t.cat === "origem").map((t) => `<button class="item${S.esc.versatil === t.n ? " sel" : ""}" data-v="${escHtml(t.n)}" onclick="escolher('versatil',this.dataset.v)"><span><b>${escHtml(t.n)}</b><br><small>${escHtml(t.d)}</small></span></button>`).join("")}</div>${BTN_OK}`;
  }
  if (chave === "maestria") {
    if (!S.esc.maestria) S.esc.maestria = [];
    return modalMultiplo("Maestria com armas", "esc.maestria", RG.ARMAS_MAESTRIA, qtdMaestria(), S.esc.maestria);
  }
  if (chave === "invocacoes") {
    if (!S.esc.invocacoes) S.esc.invocacoes = [];
    return modalMultiplo("Invocações Místicas", "esc.invocacoes", RG.INVOCACOES, qtdInvocacoes(), S.esc.invocacoes);
  }
  if (chave === "metamagia") {
    if (!S.esc.metamagia) S.esc.metamagia = [];
    return modalMultiplo("Metamagia", "esc.metamagia", RG.METAMAGIA, qtdMetamagia(), S.esc.metamagia);
  }
  if (chave === "manobras") {
    if (!S.esc.manobras) S.esc.manobras = [];
    return modalMultiplo("Manobras", "esc.manobras", RG.MANOBRAS, qtdManobras(), S.esc.manobras);
  }
  return "<p>…</p>" + BTN_OK;
}
function modalEsp() {
  const q = qtdEspecialista();
  const base = Array.from(profSet()).filter((k) => clsNome() !== "Mago" || CONHECIMENTO.indexOf(k) >= 0);
  return modalMultiplo("Especialização (dobra a proficiência)", "exp", base.map((k) => ({ id: k, n: k, d: ABN[SK[k]] })), q, S.exp);
}
function modalPex() {
  return modalMultiplo("Perícias extras", "extraSkills", periciasExtraOpcoes().map((k) => ({ id: k, n: k, d: ABN[SK[k]] })), slotsPericiaExtra(), S.extraSkills);
}
function listaMagiasModal(circulo) {
  const todas = listaMagiasClasse();
  if (circulo === "prep") {
    const d = classeConj();
    if (d && d.grimorio) return todas.filter((m) => S.mag.livro.indexOf(m.n) >= 0);
    return todas.filter((m) => m.lvl >= 1 && m.lvl <= maxCirculo());
  }
  if (circulo === "livro") return todas.filter((m) => m.lvl >= 1 && m.lvl <= maxCirculo());
  return todas.filter((m) => m.lvl === 0);
}
function modalMag(arg) {
  if (!conjAtivo()) return "<p>Este personagem não conjura magias.</p>" + BTN_OK;
  const caminho = arg === "0" ? "mag.cant" : arg === "livro" ? "mag.livro" : "mag.prep";
  const limite = arg === "0" ? qtdTruques() : arg === "livro" ? qtdGrimorio() : qtdPreparadas();
  const titulo = arg === "0" ? "Truques" : arg === "livro" ? "Grimório" : "Magias preparadas";
  const atuais = S.mag[caminho.split(".")[1]];
  const filtro = norm(S.filtroMagia || "");
  const lista = listaMagiasModal(arg).filter((m) => !filtro || norm(m.n).indexOf(filtro) >= 0 || norm(m.en).indexOf(filtro) >= 0);
  const cheio = atuais.length >= limite;
  const itens = lista.map((m) => opcaoLista(caminho, m.n, m.n, (m.lvl ? m.lvl + "º · " : "") + m.escola + (m.concentracao ? " · conc." : ""), atuais.indexOf(m.n) >= 0, limite, cheio)).join("");
  return `<h2>${titulo}</h2><p>Selecionados: ${atuais.length}/${limite}. Catálogo: magias do SRD.</p><input class="busca-magia" placeholder="Buscar magia" value="${escHtml(S.filtroMagia || "")}" oninput="S.filtroMagia=this.value;buscarMagia()"><div class="sk sk-lista" id="lista-magias">${itens}</div>${BTN_OK}`;
}
function buscarMagia() {
  const pos = document.querySelector(".busca-magia");
  const cur = pos ? pos.selectionStart : 0;
  renderModal();
  const novo = document.querySelector(".busca-magia");
  if (novo) {
    novo.focus();
    novo.setSelectionRange(cur, cur);
  }
}
function modalIniciado() {
  const t = ["Clérigo", "Druida", "Mago"].find((x) => temTalento("Iniciado em Magia (" + x + ")"));
  if (!t) return "<p>Sem o talento Iniciado em Magia.</p>" + BTN_OK;
  const todas = (window.SPELLS || []).filter((m) => m.classes.includes(t));
  const ini = S.mag.iniciado;
  const cantr = todas.filter((m) => m.lvl === 0).map((m) => opcaoLista("mag.iniciado.cant", m.n, m.n, m.escola, ini.cant.indexOf(m.n) >= 0, 2, ini.cant.length >= 2)).join("");
  const l1 = todas.filter((m) => m.lvl === 1).map((m) => `<label><input type="radio" name="ini1" ${ini.mag === m.n ? "checked" : ""} data-v="${escHtml(m.n)}" onchange="S.mag.iniciado.mag=this.dataset.v;render()"><span>${escHtml(m.n)}</span></label>`).join("");
  return `<h2>Iniciado em Magia (${t})</h2><p>Dois truques e uma magia de 1º círculo (grátis uma vez por descanso longo).</p><p><b>Truques</b></p><div class="sk sk-lista">${cantr}</div><p><b>Magia de 1º círculo</b></p><div class="sk sk-lista">${l1}</div>${BTN_OK}`;
}
function modalCurto() {
  let h = `<h2>Descanso curto</h2><p>Dados de Vida disponíveis: <b>${dvRestantes()}</b> (d${dadoVida()}). PV: ${pvAtual()}/${pvMax()}</p><div class="modal-actions"><button class="btn alt" ${dvRestantes() <= 0 || S.morto ? "disabled" : ""} onclick="gastarDadoVida()">Gastar um Dado de Vida</button></div>`;
  const r = recursosAtivos().filter((x) => x.rec !== "L" || x.recCurto);
  if (r.length) h += `<p>Recuperam no descanso curto: ${r.map((x) => escHtml(x.n)).join(", ")}${S.cls !== null && classeConj() && classeConj().tipo === "pacto" ? ", espaços de pacto" : ""}.</p>`;
  const rec = recursosAtivos().find((x) => x.id === "recuperacao");
  if (rec && usosRestantes(rec) > 0) {
    const limite = Math.ceil(nivel() / 2), usado = +(S.usos._arcanoSoma || 0);
    const max = slotsMaximos();
    h += `<div class="info"><p><b>Recuperação Arcana</b> (soma até ${limite} círculos; usados ${usado}). Recuperar espaço de:</p><div class="modal-actions">${max.slice(0, 5).map((m, i) => m > 0 && (S.slotsUsados[i] || 0) > 0 ? `<button class="btn alt" onclick="recuperarSlotArcano(${i})">${i + 1}º círculo</button>` : "").join("") || "<span>Nenhum espaço gasto.</span>"}</div></div>`;
  }
  return h + `<div class="modal-actions"><button class="btn" onclick="concluirDescansoCurto()">Concluir descanso curto</button></div>`;
}
function modalCast() {
  const m = window.SPELLS[S.castIdx];
  if (!m) return "<p>…</p>" + BTN_OK;
  const max = slotsMaximos();
  const botoes = max.map((q, i) => i + 1 >= m.lvl && q > 0 ? `<button class="btn alt" ${slotsRestantes(i) <= 0 ? "disabled" : ""} onclick="confirmarConjuracao(${i})">${i + 1}º círculo (${slotsRestantes(i)}/${q})</button>` : "").join("");
  return `<h2>Conjurar ${escHtml(m.n)}</h2>${detalheMagiaHtml(m)}<p>Escolha o espaço de magia:</p><div class="modal-actions">${botoes || "<span>Sem espaços disponíveis.</span>"}</div>`;
}
function modalXp() {
  return `<h2>Experiência</h2><p>XP atual: <b>${S.xp}</b>${nivel() < 20 ? " · próximo nível: " + RG.XP[nivel()] : ""}</p><div class="row"><label>Quantidade<input id="in-xp" type="number" min="0" value="0"></label></div><div class="modal-actions"><button class="btn alt" onclick="definirXp()">Definir total</button><button class="btn" onclick="addXp()">Adicionar</button></div>`;
}
function modalExtra(m) {
  const p = m.split(":");
  const map = { nivelup: modalNivelUp, subc: modalSubc, asi: () => modalAsi(p[1]), esc: () => modalEsc(p[1]), esp: modalEsp, pex: modalPex, mag: () => modalMag(p[1]), iniciado: modalIniciado, curto: modalCurto, cast: modalCast, xp: modalXp };
  return map[p[0]] ? map[p[0]]() : null;
}
