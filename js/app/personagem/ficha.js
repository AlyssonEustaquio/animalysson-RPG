const ABAS = [["pericias", "Perícias"], ["combate", "Combate"], ["magias", "Magias"], ["caracteristicas", "Características"], ["inventario", "Inventário"], ["perfil", "Perfil"]];
function colunas(tipo, ...cols) {
  return `<div class="f-cols ${tipo}">${cols.map((c) => `<div class="f-col">${c.join("")}</div>`).join("")}</div>`;
}
function bolhasUso(id, max, gastos) {
  if (max > 12) {
    return `<span class="contador"><button class="pm" onclick="ajustarUso('${id}',1,${max})">−</button><b>${max - gastos}/${max}</b><button class="pm" onclick="ajustarUso('${id}',-1,${max})">+</button></span>`;
  }
  let h = '<span class="bolhas">';
  for (let i = 0; i < max; i++) h += `<button class="bolha${i < gastos ? " gasta" : ""}" onclick="alternarBolha('${id}',${i},${max})" aria-label="uso ${i + 1}"></button>`;
  return h + "</span>";
}
function bolhasSlot(i, max) {
  const u = (S.slotsUsados || [])[i] || 0;
  let h = '<span class="bolhas">';
  for (let j = 0; j < max; j++) h += `<button class="bolha${j < u ? " gasta" : ""}" onclick="bolhaSlot(${i},${j},${max})" aria-label="espaço ${j + 1}"></button>`;
  return h + "</span>";
}
function ataquesPorAcao() {
  const n = nivel(), c = clsNome();
  if (c === "Guerreiro") return n >= 20 ? 4 : n >= 11 ? 3 : n >= 5 ? 2 : 1;
  if (["Bárbaro", "Monge", "Paladino", "Guardião"].indexOf(c) >= 0) return n >= 5 ? 2 : 1;
  if (c === "Bardo" && S.sub === "Colégio da Bravura" && n >= 6) return 2;
  if (c === "Artífice" && (S.sub === "Armeiro" || S.sub === "Ferreiro de Batalha") && n >= 5) return 2;
  return 1;
}
function destaquesClasse() {
  const n = nivel(), c = clsNome(), l = [];
  if (c === "Bárbaro") l.push("Dano de fúria: +" + (n < 9 ? 2 : n < 16 ? 3 : 4));
  if (c === "Ladino") l.push("Ataque Furtivo: " + Math.ceil(n / 2) + "d6");
  if (c === "Monge") {
    l.push("Dado de Artes Marciais: d" + (n < 5 ? 6 : n < 11 ? 8 : n < 17 ? 10 : 12));
    if (n >= 2) l.push("CD de Foco: " + (8 + pbN() + mod(score("SAB"))));
  }
  if (c === "Paladino" && n >= 6) l.push("Aura de Proteção: +" + Math.max(1, mod(score("CAR"))) + " nas salvaguardas (" + (n >= 18 ? "9" : "3") + " m)");
  if ((c === "Clérigo" && n >= 2) || (c === "Paladino" && n >= 3)) l.push("CD de Canalizar Divindade: " + (8 + pbN() + mod(score(c === "Clérigo" ? "SAB" : "CAR"))));
  if (c === "Guerreiro") l.push("Retomar o Fôlego: 1d10 + " + n);
  if (c === "Bardo") l.push("Dado de Inspiração: d" + (n < 5 ? 6 : n < 10 ? 8 : n < 15 ? 10 : 12) + " · CD " + conjCD());
  if (c === "Druida" && n >= 2) l.push("Forma Selvagem: duração " + Math.floor(n / 2) + " h");
  if (c === "Mago" && n >= 1) l.push("Recuperação Arcana: soma até " + Math.ceil(n / 2) + " círculos");
  if (c === "Feiticeiro" && n >= 2) l.push("Pontos de Feitiçaria: " + n);
  if (c === "Guerreiro" && S.sub === "Mestre de Batalha" && n >= 3) l.push("CD de manobras: " + (8 + pbN() + Math.max(mod(score("FOR")), mod(score("DES")))));
  if (c === "Guerreiro" && S.sub === "Campeão") l.push("Crítico em " + (n >= 15 ? "18–20" : n >= 3 ? "19–20" : "20"));
  return l;
}
function vFicha() {
  const c = clsAtual();
  const sp = S.sp !== null ? SP[S.sp] : null;
  const b = S.bg !== null ? BG[S.bg] : null;
  const pb = c ? pbN() : 0;
  const hp = pvAtual(), hpm = pvMax();
  const ac = c ? (window.Inventario ? Inventario.calcularCA(Inventario.carregar(S, INV_OPTS).itens, invCtx()) : 10 + mod(score("DES"))) + caExtraTotal() : 0;
  const per = 10 + periciaBonus("Percepção");
  const pend = pendencias();
  const prox = nivel() < 20 ? RG.XP[nivel()] : null;
  const sube = c && podeSubir();
  let h = '<div class="ficha">';
  if (S.morto) h += '<div class="f-aviso morte"><b>Personagem morto.</b> <button class="btn alt" onclick="reviver()">Reviver com 1 PV</button></div>';
  if (c && pend.length) h += `<div class="f-aviso"><b>Pendências:</b> ${pend.map((p) => `<button class="chip" onclick="openModal('${p.m}')">${escHtml(p.t)}</button>`).join("")}</div>`;
  if (sube) h += '<div class="f-aviso sobe"><b>XP suficiente para subir de nível.</b> <button class="btn" onclick="abrirSubida()">Subir de nível</button></div>';
  if (exaustao()) h += `<div class="f-aviso">Exaustão ${exaustao()}: ${RG.EXAUSTAO[exaustao()]}</div>`;
  if (S.conc) h += `<div class="f-aviso conc">Concentrando em <b>${escHtml(S.conc)}</b> <button class="chip" onclick="definirConc('')">Encerrar</button></div>`;
  if (S.aba !== "pericias") {
    h += `<div class="box f-resumo"><b>${escHtml(S.name || "Sem nome")}</b><span>${c ? escHtml(c.n) + " " + nivel() : "Sem classe"}</span><span>CA <b>${ac}</b></span><span>PV <b>${c ? hp + "/" + hpm : "0"}</b></span><span>Bônus prof. <b>${fmt(pb)}</b></span><span>Iniciativa <b>${fmt(iniciativaBonus())}</b></span></div>`;
    if (S.aba === "inventario") return h + '<div id="inv-host" class="inv-na-ficha"></div></div>';
    return h + `<div class="f-aba-cheia">${vAba(S.aba, pb)}</div></div>`;
  }
  h += `<div class="f-top">
   <div class="box f-fields">
    <div class="f-field clickable" onclick="openModal('ident')"><span class="edit">editar</span><span class="lbl">Nome do personagem</span><span class="val">${escHtml(S.name || "—")}</span></div>
    <div class="row2">
     <div class="f-field clickable" onclick="openModal('bg')"><span class="edit">editar</span><span class="lbl">Origem</span><span class="val">${b ? escHtml(b.n) : "—"}</span></div>
     <div class="f-field clickable" onclick="openModal('cls')"><span class="edit">editar</span><span class="lbl">Classe</span><span class="val">${c ? escHtml(c.n) : "—"}</span></div>
    </div>
    <div class="row2">
     <div class="f-field clickable" onclick="openModal('sp')"><span class="edit">editar</span><span class="lbl">Espécie</span><span class="val">${sp ? escHtml(sp.n) : "—"}</span></div>
     <div class="f-field ${c && nivel() >= RG.PRIMEIRO_SUB ? "clickable" : ""}" ${c && nivel() >= RG.PRIMEIRO_SUB ? 'onclick="openModal(\'subc\')"' : ""}><span class="lbl">Subclasse</span><span class="val">${S.sub ? escHtml(S.sub) : c && nivel() >= RG.PRIMEIRO_SUB ? "escolher" : "nível 3"}</span></div>
    </div>
    <div class="f-nivel">
     <div class="f-field"><span class="lbl">Nível</span><span class="val">${c ? nivel() : 0}</span></div>
     <div class="nivel-btns"><button class="pm" onclick="descerNivel()" ${!c || nivel() <= 1 ? "disabled" : ""} title="Reduzir nível">−</button><button class="pm" onclick="abrirSubida()" ${!c || nivel() >= 20 ? "disabled" : ""} title="Subir de nível">+</button></div>
     <div class="f-field clickable" onclick="openModal('xp')"><span class="edit">editar</span><span class="lbl">Experiência</span><span class="val">${S.xp}${prox ? " / " + prox : ""}</span></div>
    </div>
   </div>
   <div class="box f-combat">
    <div class="f-ac"><span class="lbl">CA</span><div class="big">${ac}</div></div>
    <div class="f-hp">
     <div class="cell"><span class="lbl">PV atuais</span><div class="big${hp === 0 && c ? " zero" : ""}">${c ? hp : 0}</div></div>
     <div class="cell"><span class="lbl">PV máx.</span><div class="big">${hpm}</div></div>
     <div class="cell"><span class="lbl">PV temp.</span><div class="big">${S.pvTemp || 0}</div></div>
     <div class="cell"><span class="lbl">Dados de vida</span><div class="big">${c ? dvRestantes() + "/" + nivel() + " d" + c.d : "0"}</div></div>
    </div>
    <div class="f-ac"><span class="lbl">Bônus prof.</span><div class="big">${fmt(pb)}</div><button class="insp${S.insp ? " on" : ""}" onclick="alternarInsp()" title="Inspiração Heroica">★ Inspiração</button></div>
   </div>
   <div class="box" style="display:flex;flex-direction:column;gap:6px">
    <div class="f-field clickable" onclick="openModal('align')"><span class="edit">editar</span><span class="lbl">Alinhamento</span><span class="val">${escHtml(S.align || "—")}</span></div>
    <div class="f-field clickable" onclick="openModal('lang')"><span class="edit">editar</span><span class="lbl">Idiomas</span><span class="val">${escHtml(idiomasFicha().join(", "))}</span></div>
    <div class="descansos"><button class="btn alt" onclick="openModal('curto')" ${!c ? "disabled" : ""}>Descanso curto</button><button class="btn alt" onclick="descansoLongo()" ${!c ? "disabled" : ""}>Descanso longo</button></div>
   </div>
  </div>
  <div class="f-mid">
   <div class="f-abilities">
    ${AB.map((a) => {
    const sc = score(a), m = mod(sc), ps = salvaProfs().has(a) && !!c;
    return `<div class="box ability"><button class="edit-atr" onclick="openModal('atr')" title="Editar atributos">✎</button>
        <div class="clickable-roll" onclick="rolarAtributo('${a}')" title="Rolar teste"><div class="name">${ABN[a].toUpperCase()}</div><div class="score">${sc}</div><div class="mod">${fmt(m)}</div></div>
        <div class="sv clickable-roll" onclick="rolarSalva('${a}')" title="Rolar salvaguarda"><span class="dot${ps ? " p" : ""}"></span>salv. ${fmt(salvaBonus(a))}</div>
      </div>`;
  }).join("")}
   </div>
   <div class="f-center">
    <div class="f-stats-row">
     <div class="box clickable" onclick="rolarIniciativa()"><span class="lbl">Iniciativa</span><div class="big">${fmt(iniciativaBonus())}</div></div>
     <div class="box"><span class="lbl">Deslocamento</span><div class="big">${movFicha(sp)}</div></div>
     <div class="box"><span class="lbl">Tamanho</span><div class="big">${sp ? escHtml(sp.sz) : "—"}</div></div>
     <div class="box"><span class="lbl">Percepção passiva</span><div class="big">${per}</div></div>
    </div>
    <div class="f-aba-corpo">${abaPericias(pb)}</div>
   </div>
  </div>
 </div>`;
  return h;
}
function vAba(aba, pb) {
  const mapa = { pericias: abaPericias, combate: abaCombate, magias: abaMagias, caracteristicas: abaCaracteristicas, perfil: abaPerfil };
  return (mapa[aba] || abaPericias)(pb);
}
function linhaPericia(k) {
  const prof = profSet().has(k), ex = expSet().has(k) && prof;
  return `<div class="skill-row roll" onclick="rolarPericia('${k}')"><span class="dot${ex ? " p ex" : prof ? " p" : ""}"></span><span class="nm">${k} <small>${SK[k]}</small></span><span class="bon">${fmt(periciaBonus(k))}</span></div>`;
}
function abaPericias(pb) {
  const nomes = Object.keys(SK);
  const metade = Math.ceil(nomes.length / 2);
  const p = proeficiencias();
  return `<div class="box f-skills"><div class="skill-col">${nomes.slice(0, metade).map(linhaPericia).join("")}</div><div class="skill-col">${nomes.slice(metade).map(linhaPericia).join("")}</div></div>
  <div class="box"><span class="lbl">Passivas</span><p>Percepção ${10 + periciaBonus("Percepção")} · Investigação ${10 + periciaBonus("Investigação")} · Intuição ${10 + periciaBonus("Intuição")}</p><p><small>● proficiente · ◉ especialista. Clique para rolar.</small></p>
  <button class="btn alt" onclick="openModal('per')">Perícias de classe</button> ${slotsPericiaExtra() ? '<button class="btn alt" onclick="openModal(\'pex\')">Perícias extras</button>' : ""} ${qtdEspecialista() ? '<button class="btn alt" onclick="openModal(\'esp\')">Especialização</button>' : ""}</div>
  <div class="box"><span class="lbl">Proficiências</span><p><b>Armaduras:</b> ${escHtml(proeficiencias().arm)}</p><p><b>Armas:</b> ${escHtml(p.arms)}</p><p><b>Ferramentas:</b> ${escHtml(p.fer)}</p></div>`;
}
function abaCombate(pb) {
  const f = mod(score("FOR")), d = mod(score("DES"));
  const desarmado = clsNome() === "Monge" ? "1d" + (nivel() < 5 ? 6 : nivel() < 11 ? 8 : nivel() < 17 ? 10 : 12) + fmt(Math.max(f, d)) : String(Math.max(1, 1 + f));
  const dest = destaquesClasse();
  const maes = (S.esc.maestria || []).map((n) => { const a = RG.ARMAS_MAESTRIA.find((x) => x.id === n); return escHtml(n) + (a ? " (" + escHtml(a.d.replace("Maestria: ", "")) + ")" : ""); });
  const pAtq = `<div class="box"><span class="lbl">Ataques</span><p>Ataques por ação: <b>${ataquesPorAcao()}</b></p><p>Corpo a corpo: ${fmt(f + pb)} · À distância: ${fmt(d + pb)}</p><p>Ataque desarmado: ${fmt((clsNome() === "Monge" ? Math.max(f, d) : f) + pb)} · dano ${desarmado}</p>${equippedAttacksHtml(pb)}${maes.length ? "<p>Maestrias: " + maes.join(", ") + "</p>" : ""}${qtdMaestria() ? '<button class="btn alt" onclick="openModal(\'esc:maestria\')">Escolher maestrias</button>' : ""}</div>`;
  const pDest = dest.length ? `<div class="box"><span class="lbl">Destaques da classe</span>${dest.map((x) => "<p>" + escHtml(x) + "</p>").join("")}</div>` : "";
  const pMorte = `<div class="box"><span class="lbl">Salvaguardas contra a morte</span>${morteHtml()}</div>`;
  const pCond = `<div class="box"><span class="lbl">Condições</span><div class="conds">${RG.CONDICOES.map((c) => `<button class="cond${S.cond.indexOf(c.n) >= 0 ? " on" : ""}" title="${escHtml(c.d)}" onclick="alternarCond('${c.n}')">${c.n}</button>`).join("")}</div>
  <div class="exaust"><span>Exaustão</span><button class="pm" onclick="ajustarExaust(-1)">−</button><b>${exaustao()}</b><button class="pm" onclick="ajustarExaust(1)">+</button><small>${escHtml(RG.EXAUSTAO[exaustao()])}</small></div>${S.cond.length ? "<p>" + S.cond.map((n) => { const c = RG.CONDICOES.find((x) => x.n === n); return "<small><b>" + n + ":</b> " + escHtml(c ? c.d : "") + "</small>"; }).join("<br>") + "</p>" : ""}</div>`;
  const res = resistencias();
  const pRes = res.length ? `<div class="box"><span class="lbl">Resistências</span><p>${res.join(", ")}</p></div>` : "";
  const pAj = `<div class="box"><span class="lbl">Ajustes manuais</span><div class="row"><label>Bônus de CA<input type="number" value="${+S.caExtra || 0}" onchange="S.caExtra=+this.value||0;render()"></label><label>PV máx. extra<input type="number" value="${+S.pvExtra || 0}" onchange="S.pvExtra=+this.value||0;render()"></label></div></div>`;
  return pAtq + pDest + pMorte + pRes + pAj + pCond.replace('<div class="box">', '<div class="box largo">');
}
function morteHtml() {
  const c = clsAtual();
  if (!c) return "<p>—</p>";
  const caixas = (tipo) => [0, 1, 2].map((i) => `<button class="bolha${S.mortes[tipo] > i ? " gasta" : ""}" onclick="marcarMorte('${tipo}',${i})" aria-label="${tipo}"></button>`).join("");
  return `<div class="morte"><span>Sucessos</span><span class="bolhas">${caixas("s")}</span><span>Falhas</span><span class="bolhas">${caixas("f")}</span><button class="btn alt" onclick="rolarMorte()" ${pvAtual() > 0 || S.morto ? "disabled" : ""}>Rolar</button></div>`;
}
function detalheMagiaHtml(m) {
  if (!m.detalhado) return `<div class="detalhe-magia"><p>${escHtml(m.tempo)} · ${escHtml(m.alcance)}${m.concentracao ? " · concentração" : ""}</p></div>`;
  return `<div class="detalhe-magia"><p>${escHtml(m.tempo)} · ${escHtml(m.alcance)} · Componentes: ${escHtml(m.comp)}${m.mat ? " (" + escHtml(m.mat) + ")" : ""} · Duração: ${escHtml(m.dur)}${m.concentracao ? " · concentração" : ""}${m.ritual ? " · ritual" : ""}</p><p>${escHtml(m.desc)}</p>${m.aprim ? "<p><b>Com espaço de círculo maior:</b> " + escHtml(m.aprim) + "</p>" : ""}</div>`;
}
function linhaMagia(m, botoes) {
  const aberto = S.detalhe === m.n;
  return `<div class="magia-bloco"><div class="magia-linha"><div><b>${escHtml(m.n)}</b> <small>${m.lvl ? m.lvl + "º · " : ""}${escHtml(m.escola)} · ${escHtml(m.tempo)} · ${escHtml(m.alcance)}${m.concentracao ? " · conc." : ""}${m.ritual ? " · ritual" : ""}</small></div><span><button class="btn alt" onclick="alternarDetalhe(this.dataset.v)" data-v="${escHtml(m.n)}">${aberto ? "Fechar" : "Detalhes"}</button>${botoes}</span></div>${aberto ? detalheMagiaHtml(m) : ""}</div>`;
}
function secaoMagiasExtras() {
  const esp = magiasEspecie(), sub = magiasSubclasse();
  if (!esp.length && !sub.length) return "";
  const idx = (m) => window.SPELLS.indexOf(m);
  let h = '<div class="box"><span class="lbl">Magias de espécie e subclasse</span>';
  esp.forEach((x) => {
    if (!x.spell) {
      h += `<div class="magia-linha"><div><b>${escHtml(x.en)}</b> <small>espécie · nível ${x.l}${x.gratis ? " · 1× por descanso longo" : ""}</small></div></div>`;
      return;
    }
    const gasto = x.gratis && x.spell.lvl > 0 ? usosGastos("esm_" + x.en) >= 1 : false;
    h += linhaMagia(x.spell, `<button class="btn alt" ${gasto ? "disabled" : ""} onclick="conjurarEspecie(this.dataset.v)" data-v="${escHtml(x.en)}">${gasto ? "Usada" : "Conjurar"}</button>`);
  });
  sub.forEach((x) => {
    if (!x.spell) {
      h += `<div class="magia-linha"><div><b>${escHtml(x.en)}</b> <small>sempre preparada (subclasse)</small></div></div>`;
      return;
    }
    h += linhaMagia(x.spell, conjAtivo() ? `<button class="btn alt" onclick="conjurarMagia(${idx(x.spell)})">Conjurar</button>` : "");
  });
  return h + `<small>Magias de espécie usam ${ABN[atrMagEspecie()]}: CD ${8 + pbN() + mod(score(atrMagEspecie()))}, ataque ${fmt(pbN() + mod(score(atrMagEspecie())))}. Magias sempre preparadas da subclasse não contam no limite de preparadas.</small></div>`;
}
function abaMagias() {
  const d = classeConj();
  if (!d || !conjAtivo()) return `<div class="box"><p>${clsAtual() ? "Esta classe não conjura magias neste nível." : "Escolha uma classe."}</p></div>${boxRecursos()}${secaoMagiasExtras()}`;
  const max = slotsMaximos();
  const idx = (n) => window.SPELLS.findIndex((m) => m.n === n);
  const porNome = (n) => window.SPELLS.find((m) => m.n === n);
  const cant = S.mag.cant.map(porNome).filter(Boolean);
  const prep = S.mag.prep.map(porNome).filter(Boolean);
  const titulo = d.tipo === "pacto" ? "Magia de Pacto" : "Espaços de magia";
  const pStats = `<div class="box conj-stats largo"><div><span class="lbl">Atributo</span><b>${ABN[d.atr]}</b></div><div><span class="lbl">CD</span><b>${conjCD()}</b></div><div><span class="lbl">Ataque</span><b>${fmt(conjAtaque())}</b></div><div><span class="lbl">Truques</span><b>${S.mag.cant.length}/${qtdTruques()}</b></div><div><span class="lbl">Preparadas</span><b>${S.mag.prep.length}/${qtdPreparadas()}</b></div></div>`;
  const pSlots = `<div class="box"><span class="lbl">${titulo}</span>${max.map((q, i) => q > 0 ? `<div class="slot-linha"><span>${i + 1}º círculo</span>${bolhasSlot(i, q)}<small>${slotsRestantes(i)}/${q}</small></div>` : "").join("")}</div>`;
  const pCant = `<div class="box"><span class="lbl">Truques</span>${cant.map((m) => linhaMagia(m, `<button class="btn alt" onclick="conjurarMagia(${idx(m.n)})">Conjurar</button>`)).join("") || "<p>Nenhum truque escolhido.</p>"}<button class="btn alt" onclick="openModal('mag:0')">Escolher truques</button></div>`;
  const pPrep = `<div class="box"><span class="lbl">Magias preparadas</span>${prep.sort((a, b) => a.lvl - b.lvl).map((m) => linhaMagia(m, `<button class="btn alt" onclick="conjurarMagia(${idx(m.n)})">Conjurar</button>${m.ritual && d.ritual ? `<button class="btn alt" onclick="conjurarGratis(${idx(m.n)})">Ritual</button>` : ""}`)).join("") || "<p>Nenhuma magia preparada.</p>"}<button class="btn alt" onclick="openModal('mag:prep')">Escolher magias preparadas</button>${d.grimorio ? `<button class="btn alt" onclick="openModal('mag:livro')">Grimório (${S.mag.livro.length}/${qtdGrimorio()})</button>` : ""}</div>`;
  const pExtra = secaoMagiasExtras();
  return pStats + boxRecursos() + pSlots + pCant + pPrep + pExtra;
}
function boxRecursos() {
  const res = recursosAtivos();
  return `<div class="box"><span class="lbl">Recursos</span>${res.map((r) => `<div class="recurso"><div><b>${escHtml(r.n)}</b> <small>${r.origem} · ${r.rec === "L" && !r.recCurto ? "descanso longo" : r.rec === "C1" ? "1 por descanso curto, todos no longo" : r.rec === "C" || r.recCurto ? "descanso curto" : "descanso longo"}${r.nota ? " · " + escHtml(r.nota) : ""}</small></div>${r.max >= 99 ? "<b>Ilimitado</b>" : bolhasUso(r.id, r.max, usosGastos(r.id))}</div>`).join("") || "<p>Sem recursos controlados.</p>"}</div>`;
}
function abaCaracteristicas() {
  const esc = [];
  if (S.esc.ordem) esc.push("<p><b>" + RG.ORDEM[clsNome()].n + ":</b> " + S.esc.ordem + "</p>");
  if (S.esc.estilo) esc.push("<p><b>Estilo de luta:</b> " + escHtml(S.esc.estilo) + "</p>");
  if (S.esc.estilo2) esc.push("<p><b>Estilo adicional:</b> " + escHtml(S.esc.estilo2) + "</p>");
  [["invocacoes", "Invocações", qtdInvocacoes()], ["metamagia", "Metamagia", qtdMetamagia()], ["manobras", "Manobras", qtdManobras()]].forEach((x) => {
    if (x[2]) esc.push(`<p><b>${x[1]} (${(S.esc[x[0]] || []).length}/${x[2]}):</b> ${(S.esc[x[0]] || []).map(escHtml).join(", ") || "—"} <button class="chip" onclick="openModal('esc:${x[0]}')">editar</button></p>`);
  });
  const pEsc = esc.length ? `<div class="box"><span class="lbl">Escolhas de classe</span>${esc.join("")}</div>` : "";
  const e = espDados();
  let pEsp = "";
  if (e) pEsp = `<div class="box f-features"><span class="lbl">Espécie: ${espNome()}</span>${e.v ? "<p>" + escHtml(e.v) + "</p>" : ""}${(e.escolhas || []).map((ch) => `<p><b>${escHtml(ch.n)}:</b> ${S.esc[ch.id] ? escHtml(S.esc[ch.id]) + (opcaoEspecie(ch.id) && opcaoEspecie(ch.id).d ? " — " + escHtml(opcaoEspecie(ch.id).d) : "") : "—"} <button class="chip" onclick="openModal('esc:sp_${ch.id}')">editar</button></p>`).join("")}${e.t.map((t) => `<p><b>${escHtml(t[0])}.</b> ${escHtml(t[1])}</p>`).join("")}</div>`;
  else if (espNome()) pEsp = `<div class="box f-features"><span class="lbl">Espécie: ${espNome()}</span><p>Características de espécies de outras fontes: consulte o livro correspondente.</p></div>`;
  const f = featuresAteNivel();
  const pFeat = `<div class="box f-features f-multi largo"><span class="lbl">Características de classe${S.sub ? " e subclasse" : ""}</span>${f.length ? f.map((x) => `<p><b>Nv ${x.l} · ${escHtml(x.n)}</b>${x.fonte !== clsNome() ? " <small>(" + escHtml(x.fonte) + ")</small>" : ""} — ${escHtml(x.d)}${x.m ? ' <small class="meta">(' + escHtml(x.m) + ")</small>" : ""}</p>`).join("") : "<p>—</p>"}</div>`;
  return pEsc + pEsp + abaTalentos() + pFeat;
}
function abaTalentos() {
  const lista = talentosAtivos();
  const pTal = `<div class="box f-features"><span class="lbl">Talentos</span>${lista.map((t) => `<p><b>${escHtml(t.n)}</b> <small>(${escHtml(t.fonte)})</small> — ${escHtml(t.d)}</p>`).join("") || "<p>—</p>"}</div>`;
  let pIni = "";
  if (["Clérigo", "Druida", "Mago"].some((x) => temTalento("Iniciado em Magia (" + x + ")"))) {
    const ini = S.mag.iniciado, i = window.SPELLS.findIndex((m) => m.n === ini.mag);
    const usos = recursosAtivos().find((r) => r.id === "iniciado");
    pIni = `<div class="box"><span class="lbl">Iniciado em Magia</span><p>Truques: ${ini.cant.join(", ") || "—"}</p><p>Magia: ${escHtml(ini.mag || "—")} ${i >= 0 && usos && usosRestantes(usos) > 0 ? `<button class="btn alt" onclick="ajustarUso('iniciado',1,1);conjurarGratis(${i})">Conjurar (grátis)</button>` : ""}</p><button class="btn alt" onclick="openModal('iniciado')">Escolher magias</button></div>`;
  }
  const h2 = Object.keys(S.asi).filter((l) => +l <= nivel()).sort((a, b) => a - b).map((l) => {
    const e = S.asi[l];
    return `<p><b>Nível ${l}:</b> ${e.t === "asi" ? Object.keys(e.a).map((a) => "+" + e.a[a] + " " + ABN[a]).join(", ") : escHtml(e.f) + (e.atr ? " (+1 " + ABN[e.atr] + ")" : "")}</p>`;
  }).join("");
  const pAsi = `<div class="box"><span class="lbl">Aumentos de atributo</span>${h2 || "<p>Nenhum ainda.</p>"}</div>`;
  return pTal + pIni + pAsi;
}
function campoPerfil(chave, rotulo, linhas, larga) {
  return `<label class="campo-perfil${larga ? " larga" : ""}"><span class="lbl">${rotulo}</span><textarea rows="${linhas}" oninput="salvarCampoPerfil('${chave}',this.value)">${escHtml(S.perfil[chave] || "")}</textarea></label>`;
}
function abaPerfil() {
  return `<div class="box perfil">${campoPerfil("aparencia", "Aparência", 3, true)}${campoPerfil("tracos", "Traços de personalidade", 3)}${campoPerfil("ideais", "Ideais", 2)}${campoPerfil("vinculos", "Vínculos", 2)}${campoPerfil("defeitos", "Defeitos", 2)}${campoPerfil("historia", "História", 6, true)}${campoPerfil("notas", "Notas", 5, true)}<button class="btn alt" onclick="reiniciarFicha()">Apagar ficha</button></div>`;
}
function barraAbas() {
  return `<div class="f-abas">${ABAS.map((x) => `<button class="${S.aba === x[0] ? "on" : ""}" onclick="S.aba='${x[0]}';render()">${x[1]}</button>`).join("")}</div>`;
}
function renderCharacterPage() {
  if (S.aba === "talentos") S.aba = "caracteristicas";
  const dado = '<button class="sortear-dado" onclick="rand()" title="Sortear personagem" aria-label="Sortear personagem">🎲</button>';
  document.getElementById("app").innerHTML = `<div class="ficha-acoes">${barraAbas()}${dado}</div>` + vFicha();
  if (S.aba === "inventario") montarInventarioNaFicha();
  renderModal();
}
