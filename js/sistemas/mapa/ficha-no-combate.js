/* Ponte ficha <-> combate: PV, exaustão, condições, recursos de classe, estilos de luta,
   resistências e conjuração de magias pelas listas e espaços da ficha. */
var fichaSyncPronto = false;
var FICHA_RECURSOS_DO_MENU = { retomar: 1, surto: 1, furia: 1, imposicao: 1 };

function fichaAtiva() {
    return typeof S !== "undefined" && !!S && typeof Ficha !== "undefined" && typeof clsAtual === "function" && !!clsAtual();
  }
function fmtSinal(n) {
    return (n >= 0 ? "+" : "") + n;
  }

/* ---------- Recursos de classe (usos vivem na ficha) ---------- */
function fichaRecurso(token, id) {
    if (!fichaAtiva() || typeof recursosAtivos !== "function") return null;
    var r = recursosAtivos().find(function(x) {
      return x.id === id;
    });
    if (!r) return null;
    return { max: r.max, restante: Math.max(0, r.max - usosGastos(id)), nome: r.n, nota: r.nota };
  }
function fichaGastar(token, id, qtd) {
    if (!fichaAtiva()) return false;
    qtd = qtd == null ? 1 : qtd;
    if (!S.usos) S.usos = {};
    S.usos[id] = usosGastos(id) + qtd;
    salvarFicha();
    return true;
  }

/* ---------- Defesas, estilos e iniciativa vindos da ficha ---------- */
function fichaDefesas() {
    var resist = {}, util = typeof RPGCombate !== "undefined" ? RPGCombate.util : null;
    if (!fichaAtiva() || !util) return { resist: resist, imune: {}, vuln: {} };
    resistencias().forEach(function(nome) {
      var tipo = util.canonicoDano(nome);
      if (tipo) resist[tipo] = true;
    });
    return { resist: resist, imune: {}, vuln: {} };
  }
function fichaTemEstilo(nome) {
    return fichaAtiva() && typeof temTalento === "function" && !!temTalento(nome);
  }
function fichaArmaPermiteMaestria(weapon) {
    var lista = fichaAtiva() && S.esc && Array.isArray(S.esc.maestria) ? S.esc.maestria : [];
    if (!lista.length) return true;
    var n = normalizeRpgText(weapon && weapon.n);
    return lista.some(function(x) {
      return normalizeRpgText(x) === n;
    });
  }
function fichaDadoArtesMarciais(nivel) {
    return nivel >= 17 ? "1d12" : nivel >= 11 ? "1d10" : nivel >= 5 ? "1d8" : "1d6";
  }

/* ---------- Sincronia de PV, exaustão e condições ---------- */
function fichaMapaCondicoes() {
    var util = typeof RPGCombate !== "undefined" ? RPGCombate.util : null, conds = util && util.CONDICOES ? util.CONDICOES : {};
    return { porNome: function(nome) {
      var n = normalizeRpgText(nome), achado = null;
      Object.keys(conds).forEach(function(id) {
        if (normalizeRpgText(id) === n || normalizeRpgText(conds[id]) === n) achado = id;
      });
      return achado;
    }, nomeDe: function(id) {
      var ficha = (RG.CONDICOES || []).find(function(c) {
        return normalizeRpgText(c.n) === normalizeRpgText(id) || normalizeRpgText(c.n) === normalizeRpgText(conds[id]);
      });
      return ficha ? ficha.n : null;
    } };
  }
function fichaParaToken(tk) {
    if (!tk || tk.tipo !== "player" || !fichaAtiva()) return;
    var mp = fichaMapaCondicoes();
    tk.hpMax = Ficha.pvMax();
    tk.hp = Ficha.pvAtual();
    tk.hpTemp = Number(S.pvTemp) || 0;
    tk.exaustao = Ficha.exaustao();
    tk.mortes = { s: Number(S.mortes && S.mortes.s) || 0, f: Number(S.mortes && S.mortes.f) || 0 };
    tk.condicoes = (S.cond || []).map(function(nome) {
      var id = mp.porNome(nome);
      return id ? { id: id, fonte: "ficha", rodadas: null } : null;
    }).filter(Boolean);
  }
function tokenParaFicha(tk) {
    if (!fichaSyncPronto || !tk || tk.tipo !== "player" || !fichaAtiva()) return;
    var mp = fichaMapaCondicoes(), mudou = false;
    function set(chave, valor) {
      if (JSON.stringify(S[chave]) !== JSON.stringify(valor)) {
        S[chave] = valor;
        mudou = true;
      }
    }
    var max = Ficha.pvMax();
    set("pv", Math.max(0, Math.min(max, Number(tk.hp) || 0)));
    set("pvTemp", Math.max(0, Number(tk.hpTemp) || 0));
    set("exaust", Math.max(0, Math.min(6, Number(tk.exaustao) || 0)));
    if (tk.mortes) set("mortes", { s: tk.mortes.s || 0, f: tk.mortes.f || 0 });
    var nomes = [];
    (tk.condicoes || []).forEach(function(c) {
      var n = mp.nomeDe(c.id);
      if (n && nomes.indexOf(n) < 0) nomes.push(n);
    });
    set("cond", nomes);
    if (mudou) salvarFicha();
  }
function fichaSyncMount() {
    var pl = typeof currentPlayer === "function" ? currentPlayer() : null;
    fichaParaToken(pl);
    fichaSyncPronto = true;
  }

/* ---------- Magias da ficha ---------- */
function fichaPodeConjurar() {
    if (!fichaAtiva()) return true;
    return fichaMagiasDisponiveis().length > 0;
  }
function fichaMagiasDisponiveis() {
    var res = [];
    if (!fichaAtiva() || !window.SPELLS) return res;
    function porNome(n) {
      return window.SPELLS.find(function(m) {
        return m.n === n;
      });
    }
    function add(sp, origem, gratis) {
      if (!sp || res.some(function(r) {
        return r.spell === sp;
      })) return;
      res.push({ spell: sp, origem: origem, gratis: !!gratis });
    }
    if (conjAtivo()) {
      (S.mag.cant || []).forEach(function(n) {
        add(porNome(n), "truque");
      });
      (S.mag.prep || []).forEach(function(n) {
        add(porNome(n), "preparada");
      });
    }
    magiasEspecie().forEach(function(x) {
      add(x.spell, x.spell && x.spell.lvl === 0 ? "truque" : "espécie", x.gratis);
    });
    magiasSubclasse().forEach(function(x) {
      add(x.spell, "subclasse");
    });
    var ini = S.mag && S.mag.iniciado;
    if (ini) {
      (ini.cant || []).forEach(function(n) {
        add(porNome(n), "truque");
      });
      if (ini.mag) add(porNome(ini.mag), "iniciado", true);
    }
    return res.sort(function(a, b) {
      return a.spell.lvl - b.spell.lvl || a.spell.n.localeCompare(b.spell.n);
    });
  }
function fichaNiveisDisponiveis(sp, gratis) {
    if (sp.lvl === 0 || gratis) return [];
    var max = slotsMaximos(), out = [];
    for (var l = sp.lvl; l <= 9; l++) if ((max[l - 1] || 0) > 0 && slotsRestantes(l - 1) > 0) out.push(l);
    return out;
  }
function fichaResumoSlots() {
    var max = typeof slotsMaximos === "function" ? slotsMaximos() : [], t = [];
    max.forEach(function(m, i) {
      if (m > 0) t.push((i + 1) + "º " + slotsRestantes(i) + "/" + m);
    });
    return t.length ? t.join(" · ") : "sem espaços";
  }

/* Lê a descrição da magia e devolve os parâmetros de combate. */
function fichaParseMagia(sp, slotLvl) {
    var desc = sp.desc || "", d = normalizeRpgText(desc), aprim = normalizeRpgText(sp.aprim || "");
    var nivelPers = fichaAtiva() ? Ficha.nivel() : 1;
    var out = { efeito: "nenhum", dados: "", tipoDano: "", atributo: "DES", metade: false, raios: 1, alcance: 6, area: 0, tipoAcao: "acao", concentracao: !!sp.concentracao, descricao: desc };
    var tempo = normalizeRpgText(sp.tempo || "");
    out.tipoAcao = /bonus/.test(tempo) ? "bonus" : /reacao/.test(tempo) ? "reacao" : "acao";
    var alc = normalizeRpgText(sp.alcance || "");
    var mm = alc.match(/(\d+(?:,\d+)?)\s*m/);
    out.alcance = /toque/.test(alc) ? 1 : /pessoal/.test(alc) ? 0 : mm ? Math.max(1, Math.round(parseFloat(mm[1].replace(",", ".")) / 1.5)) : 6;
    var area = d.match(/(esfera|cone|linha|cubo|cilindro)[^.]{0,40}?(\d+(?:,\d+)?)\s*m/);
    if (area) out.area = Math.max(1, Math.round(parseFloat(area[2].replace(",", ".")) / 1.5));
    if (out.alcance === 0 && out.area) out.alcanceArea = out.area;
    var tm = d.match(/dano (?:de |do tipo )?(fogo|frio|gelo|eletric\w*|acid\w*|necrotic\w*|radiant\w*|energia|trovej\w*|venen\w*|psiquic\w*|cortante|perfurante|contundente)/);
    if (tm) out.tipoDano = RPGCombate.util.canonicoDano(tm[1]) || tm[1];
    var dm = desc.match(/(\d+)d(\d+)(?:\s*\+\s*(\d+))?/);
    var qtd = dm ? parseInt(dm[1], 10) : 0, faces = dm ? parseInt(dm[2], 10) : 0, fixo = dm && dm[3] ? parseInt(dm[3], 10) : 0;
    var palavras = { um: 1, dois: 2, tres: 3, quatro: 4, cinco: 5, seis: 6 };
    var multi = d.match(/\b(dois|tres|quatro|cinco|seis)\s+(dardos|raios|projeteis|feixes)/);
    var modConj = fichaAtiva() && typeof conjAtaque === "function" ? conjAtaque() - Ficha.pb() : 0;
    if (/recuper\w*\s+(pv|pontos de vida)|restaur\w*\s+\d+d\d+/.test(d) && dm) {
      out.efeito = "cura";
      if (/modificador/.test(d)) fixo += modConj;
    } else if (/ataque de magia/.test(d) && dm) {
      out.efeito = "ataque";
      if (multi) out.raios = palavras[multi[1]];
    } else if (/acert\w+ automatic/.test(d) && dm) {
      out.efeito = "auto";
      if (multi) {
        qtd *= palavras[multi[1]];
        fixo *= palavras[multi[1]];
      }
    } else if (/salvaguarda de (\w+)/.test(d)) {
      var attr = d.match(/salvaguarda de (\w+)/)[1], mapa = { forca: "FOR", destreza: "DES", constituicao: "CON", inteligencia: "INT", sabedoria: "SAB", carisma: "CAR" };
      out.atributo = mapa[attr] || "DES";
      out.efeito = "salva";
      out.metade = /metade/.test(d);
      if (!dm) qtd = 0;
    }
    if (out.efeito !== "nenhum" && qtd) {
      var tier = 1;
      if (sp.lvl === 0 && /niveis 5, 11 e 17/.test(aprim)) tier = 1 + (nivelPers >= 5) + (nivelPers >= 11) + (nivelPers >= 17);
      if (sp.lvl === 0 && /raios/.test(aprim) && out.efeito === "ataque") {
        out.raios = tier;
        tier = 1;
      }
      qtd *= tier;
      var extra = slotLvl && sp.lvl > 0 ? slotLvl - sp.lvl : 0;
      if (extra > 0) {
        var up = (sp.aprim || "").match(/(?:mais|\+)\s*(\d+)d(\d+)\s*por c[ií]rculo/i);
        if (up && parseInt(up[2], 10) === faces) qtd += parseInt(up[1], 10) * extra;
        if (/(raio|dardo|projetil|feixe)\w*\s+(adicional|extra)\s+por circulo/.test(aprim)) {
          if (out.efeito === "ataque") out.raios += extra;
          else if (out.efeito === "auto") {
            var porDardo = parseInt(dm[1], 10);
            qtd += porDardo * extra;
            fixo += (dm[3] ? parseInt(dm[3], 10) : 0) * extra;
          }
        }
      }
      out.dados = qtd + "d" + faces + (fixo > 0 ? "+" + fixo : "");
    }
    if (out.alcance === 0 && out.area && out.efeito !== "nenhum" && out.efeito !== "cura") out.alcance = out.area;
    return out;
  }

function fichaTextoEfeito(sp, p) {
    if (p.efeito === "nenhum") return "Sem dano automático: o efeito é descrito no registro.";
    var partes = [];
    partes.push({ ataque: "Ataque de magia", salva: "Salvaguarda de " + p.atributo, cura: "Cura", auto: "Acerta automaticamente" }[p.efeito]);
    if (p.dados) partes.push(p.dados + (p.tipoDano ? " de " + p.tipoDano : ""));
    if (p.raios > 1) partes.push(p.raios + " raios");
    if (p.efeito === "salva" && p.dados) partes.push(p.metade ? "metade se passar" : "nada se passar");
    partes.push("alcance " + (p.alcance === 0 ? "pessoal" : p.alcance === 1 ? "toque" : (Math.round(p.alcance * 15) / 10).toString().replace(".", ",") + " m"));
    return partes.join(" · ");
  }

function combatSheetSpellDialog(actor) {
    if (actor && actor.tipo === "player" && actionLocked()) {
      combatToast("Aguarde: o personagem ainda está concluindo a ação.");
      return;
    }
    var C = getCombat(), lista = fichaMagiasDisponiveis();
    if (!lista.length) {
      combatToast("A ficha não tem truques nem magias preparadas.");
      return;
    }
    var dc = conjCD(), atk = conjAtaque();
    var dlg = combatDialog("Conjurar magia", "CD " + dc + " · ataque " + fmtSinal(atk) + " · espaços: " + fichaResumoSlots(), 560);
    if (!dlg) return;
    var opcoes = lista.map(function(m, i) {
      return [String(i), m.spell.n + " (" + (m.spell.lvl === 0 ? "truque" : m.spell.lvl + "º") + ") · " + m.origem + (m.gratis ? " · gratuita" : "")];
    });
    var selMagia = combatField(dlg.panel, "Magia", combatSelect(opcoes, "0"));
    var selSlot = combatField(dlg.panel, "Espaço de magia", combatSelect([["0", "—"]], "0"));
    var info = document.createElement("p");
    info.style.cssText = "margin:6px 0;color:#aeb5c0;font-size:12px;line-height:1.45;";
    dlg.panel.appendChild(info);
    function atual() {
      return lista[Number(selMagia.value)];
    }
    function atualizar() {
      var m = atual(), sp = m.spell, niveis = fichaNiveisDisponiveis(sp, m.gratis);
      selSlot.innerHTML = "";
      var ops = sp.lvl === 0 ? [["0", "Truque (sem espaço)"]] : m.gratis ? [["0", "Sem espaço (gratuita)"]] : niveis.map(function(l) {
        return [String(l), l + "º círculo (" + slotsRestantes(l - 1) + " restantes)"];
      });
      if (!ops.length) ops = [["", "Sem espaço disponível"]];
      ops.forEach(function(o) {
        var op = document.createElement("option");
        op.value = o[0];
        op.textContent = o[1];
        selSlot.appendChild(op);
      });
      selSlot.disabled = sp.lvl === 0 || m.gratis;
      var p = fichaParseMagia(sp, Number(selSlot.value) || sp.lvl);
      info.textContent = fichaTextoEfeito(sp, p) + (p.concentracao ? " · Concentração" : "") + " · " + sp.tempo;
    }
    selMagia.addEventListener("change", atualizar);
    selSlot.addEventListener("change", atualizar);
    atualizar();
    var list = document.createElement("div");
    list.className = "mp-cb-list";
    var alvoChecks = [];
    state.tokens.forEach(function(t) {
      if (t.morto) return;
      var row = document.createElement("label");
      row.className = "mp-cb-check";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = t !== actor && C.hostis(actor, t) && combatLineOfSight(actor, t);
      row.appendChild(cb);
      row.appendChild(document.createTextNode(" " + combatTokenLabel(t) + " · " + (Math.round(C.dist(actor, t) * 15) / 10).toString().replace(".", ",") + " m"));
      list.appendChild(row);
      alvoChecks.push({ cb: cb, token: t });
    });
    var cap = document.createElement("p");
    cap.textContent = "Alvos:";
    dlg.panel.appendChild(cap);
    dlg.panel.appendChild(list);
    var actions = document.createElement("div");
    actions.className = "mp-portal-dialog-actions";
    actions.appendChild(combatButton("Cancelar", function() {
      combatClose(dlg);
    }));
    actions.appendChild(combatButton("Conjurar", function() {
      var m = atual(), sp = m.spell, slotLvl = Number(selSlot.value) || 0;
      if (sp.lvl > 0 && !m.gratis && !slotLvl) {
        combatToast("Sem espaço de magia disponível para " + sp.n + ".");
        return;
      }
      var p = fichaParseMagia(sp, slotLvl || sp.lvl);
      var alvos = alvoChecks.filter(function(x) {
        return x.cb.checked;
      }).map(function(x) {
        return x.token;
      });
      if (p.alcance === 0 && p.efeito === "nenhum") alvos = [actor];
      else if (p.efeito !== "nenhum" && p.efeito !== "cura") {
        alvos = alvos.filter(function(t) {
          return C.dist(actor, t) <= p.alcance;
        });
      }
      var conjurar = function() {
        combatSkipWait = true;
        var res;
        try {
          res = C.magia(actor, { nome: sp.n, efeito: p.efeito, dados: p.dados, tipoDano: p.tipoDano, atributo: p.atributo, cd: dc, bonus: atk, metade: p.metade, alcance: p.alcance, alvos: alvos, concentracao: p.concentracao, tipoAcao: p.tipoAcao, raios: p.raios, area: p.area, descricao: p.efeito === "nenhum" ? sp.desc : "" });
        } finally {
          combatSkipWait = false;
        }
        if (res && res.ok !== false) {
          if (sp.lvl > 0 && !m.gratis) gastarSlot(slotLvl - 1);
          if (p.concentracao) S.conc = sp.n;
          salvarFicha();
          if (actor.tipo === "player") beginActionWait(spellCastMs(sp.n, p.tipoAcao));
        }
        combatClose(dlg);
        combatFinishAction(res);
      };
      if (!C.ativo() && actor.tipo === "player" && (p.efeito === "ataque" || p.efeito === "salva" || p.efeito === "auto") && alvos.length) {
        var iniciou = autoCombatBegin({ player: actor, victims: alvos.filter(function(t) {
          return t !== actor;
        }), first: actor, reason: "⚔ O personagem atacou com " + sp.n + "! O combate começou." }, conjurar);
        if (iniciou) {
          combatClose(dlg);
          return;
        }
      }
      conjurar();
    }, { primary: true }));
    dlg.panel.appendChild(actions);
  }

/* ---------- Recursos da ficha sem mecânica própria no combate ---------- */
function combatResourcesDialog(actor) {
    var lista = recursosAtivos().filter(function(r) {
      return !FICHA_RECURSOS_DO_MENU[r.id];
    });
    if (!lista.length) {
      combatToast("A ficha não tem outros recursos de classe neste nível.");
      return;
    }
    var dlg = combatDialog("Recursos da ficha", "Cada uso é descontado da ficha. O efeito está descrito no registro.", 520);
    if (!dlg) return;
    lista.forEach(function(r) {
      var restante = Math.max(0, r.max - usosGastos(r.id)), row = document.createElement("div");
      row.style.cssText = "display:flex;gap:8px;align-items:center;justify-content:space-between;margin:6px 0;";
      var txt = document.createElement("span");
      txt.textContent = r.n + " (" + restante + "/" + r.max + ")" + (r.rec === "C" ? " · descanso curto" : r.rec === "C1" ? " · +1 no descanso curto" : " · descanso longo");
      row.appendChild(txt);
      row.appendChild(combatButton("Usar", function() {
        if (restante <= 0) {
          combatToast(r.n + " não tem usos restantes.");
          return;
        }
        fichaGastar(actor, r.id, 1);
        combatClose(dlg);
        var linhas = [actor.nome + " usa " + r.n + " (restam " + (restante - 1) + "/" + r.max + ")."];
        if (r.nota) linhas.push(r.nota);
        getCombat().registrar(linhas);
        combatFinishAction({ ok: true, linhas: linhas });
      }));
      dlg.panel.appendChild(row);
    });
    var actions = document.createElement("div");
    actions.className = "mp-portal-dialog-actions";
    actions.appendChild(combatButton("Fechar", function() {
      combatClose(dlg);
    }));
    dlg.panel.appendChild(actions);
  }
