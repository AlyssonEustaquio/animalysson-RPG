function usar(t, tipo, fn) {
      preparar(t);
      var g = C.gastar(t, tipo);
      if (!g.ok) return { ok: false, linhas: [g.motivo] };
      var L = fn() || [];
      registrar(L);
      return { ok: true, linhas: L };
    }
C.disparada = function(t, custo) {
      return usar(t, custo || "acao", function() {
        if (est().ativo) t.eco.movExtra += Math.max(0, veloc(t));
        return [nomeDe(t) + " usa Disparada: deslocamento adicional de " + mts(Math.max(0, veloc(t))) + " m neste turno."];
      });
    };
C.desengajar = function(t, custo) {
      return usar(t, custo || "acao", function() {
        t.eco.desengajou = true;
        return [nomeDe(t) + " usa Desengajar: seu movimento não provoca ataques de oportunidade neste turno."];
      });
    };
C.esquivar = function(t) {
      return usar(t, "acao", function() {
        t.eco.esquiva = true;
        return [nomeDe(t) + " usa Esquivar: ataques contra ele têm desvantagem e ele tem vantagem em salvaguardas de Destreza até o início do próximo turno."];
      });
    };
C.ajudar = function(t, alvo, tipo) {
      return usar(t, "acao", function() {
        if (!alvo.efeitos) alvo.efeitos = {};
        if (tipo === "distrair") {
          alvo.efeitos.distraido = t.id;
          return [nomeDe(t) + " usa Ajudar: o próximo ataque de um aliado contra " + nomeDe(alvo) + " tem vantagem."];
        }
        alvo.efeitos.ajudadoPor = t.id;
        return [nomeDe(t) + " usa Ajudar: " + nomeDe(alvo) + " terá vantagem no próximo ataque ou teste de habilidade."];
      });
    };
C.esconder = function(t, custo) {
      return usar(t, custo || "acao", function() {
        var b = bonusPericia(t, "Furtividade", "DES") - 2 * (t.exaustao || 0);
        var armaduraPesada = env.armaduraDesvantagem ? env.armaduraDesvantagem(t) : false;
        var r = d20(armaduraPesada ? -1 : 0);
        var total = r.dado + b;
        if (total >= 15) {
          t.escondido = true;
          t.escondidoCD = total;
          return [nomeDe(t) + " usa Esconder: Furtividade " + textoD20(r, b, total) + " contra CD 15 — sucesso; está escondido."];
        }
        return [nomeDe(t) + " usa Esconder: Furtividade " + textoD20(r, b, total) + " contra CD 15 — falha."];
      });
    };
C.procurar = function(t) {
      return usar(t, "acao", function() {
        var b = bonusPericia(t, "Percepção", "SAB") - 2 * (t.exaustao || 0);
        var r = d20(0), total = r.dado + b, L = [nomeDe(t) + " usa Procurar: Percepção " + textoD20(r, b, total) + "."];
        var achou = false;
        toks().forEach(function(o) {
          if (o.escondido && hostis(t, o) && env.linhaVisao(t, o)) {
            if (total >= (o.escondidoCD || 15)) {
              o.escondido = false;
              achou = true;
              L.push(nomeDe(o) + " foi encontrado.");
            }
          }
        });
        if (!achou) L.push("Nenhuma criatura escondida foi encontrada.");
        return L;
      });
    };
C.preparar_acao = function(t, descricao) {
      return usar(t, "acao", function() {
        t.preparada = descricao || "ação preparada";
        return [nomeDe(t) + " prepara uma ação: " + t.preparada + ". Usa a reação quando o gatilho ocorrer."];
      });
    };
C.usarPreparada = function(t) {
      if (!t.preparada) return { ok: false, linhas: ["Não há ação preparada."] };
      var g = C.gastar(t, "reacao");
      if (!g.ok) return { ok: false, linhas: [g.motivo] };
      var texto = t.preparada;
      t.preparada = null;
      var L = [nomeDe(t) + " executa a ação preparada: " + texto + "."];
      registrar(L);
      return { ok: true, linhas: L };
    };
C.utilizar = function(t, descricao) {
      return usar(t, "acao", function() {
        return [nomeDe(t) + " usa Utilizar: " + (descricao || "interage com um objeto") + "."];
      });
    };
C.interagirObjeto = function(t, descricao) {
      preparar(t);
      if (est().ativo && t.eco.interacao) return { ok: false, linhas: ["A interação gratuita com objeto deste turno já foi usada. Use a ação Utilizar."] };
      if (est().ativo) t.eco.interacao = true;
      var L = [nomeDe(t) + " interage com um objeto: " + (descricao || "saca ou guarda um item") + "."];
      registrar(L);
      return { ok: true, linhas: L };
    };
C.testePericia = function(t, pericia, attr, cd, tipoAcao, rotulo) {
      return usar(t, tipoAcao || "acao", function() {
        var v = [], ds = [];
        if (t.efeitos && t.efeitos.ajudadoPor) {
          v.push("ajudado");
          delete t.efeitos.ajudadoPor;
        }
        if (tem(t, "envenenado")) ds.push("envenenado");
        if (tem(t, "amedrontado")) ds.push("amedrontado");
        var b = bonusPericia(t, pericia, attr) - 2 * (t.exaustao || 0);
        var r = d20(modoFinal(v, ds)), total = r.dado + b;
        var txt = nomeDe(t) + " usa " + (rotulo || pericia) + ": " + pericia + " " + textoD20(r, b, total);
        if (cd) txt += " contra CD " + cd + " — " + (total >= cd ? "sucesso" : "falha");
        return [txt + "."];
      });
    };
C.agarrar = function(att, alvo, gastarAtaque) {
      var L = [];
      var sa = preparar(att), sd = preparar(alvo);
      if (dist(att, alvo) > 1) return { ok: false, linhas: [nomeDe(alvo) + " não está ao alcance para ser agarrado."] };
      if (sd.tam > sa.tam + 1) return { ok: false, linhas: [nomeDe(alvo) + " é grande demais para ser agarrado."] };
      var cd = 8 + sa.mods.FOR + sa.prof;
      var rF = salvar(alvo, "FOR", cd, {}), rD = salvar(alvo, "DES", cd, {});
      var melhor = rF.sucesso || rD.sucesso;
      L.push(nomeDe(att) + " tenta agarrar " + nomeDe(alvo) + " (CD " + cd + "). " + (rF.sucesso ? rF.texto : rD.texto));
      if (!melhor) {
        var m = aplicarCondicao(alvo, "agarrado", { fonte: att.id, rodadas: null });
        var c = (alvo.condicoes || []).find(function(x) {
          return x.id === "agarrado" && x.fonte === att.id;
        });
        if (c) c.escape = cd;
        if (m) L.push(m + " CD de escape " + cd + ".");
      } else L.push(nomeDe(alvo) + " resiste ao agarrão.");
      consumirEfeitosDeAtaque(att, alvo);
      return { ok: true, linhas: L };
    };
C.empurrar = function(att, alvo, modo) {
      var L = [];
      var sa = preparar(att), sd = preparar(alvo);
      if (dist(att, alvo) > 1) return { ok: false, linhas: [nomeDe(alvo) + " não está ao alcance."] };
      if (sd.tam > sa.tam + 1) return { ok: false, linhas: [nomeDe(alvo) + " é grande demais para ser empurrado."] };
      var cd = 8 + sa.mods.FOR + sa.prof;
      var rF = salvar(alvo, "FOR", cd, {}), rD = salvar(alvo, "DES", cd, {});
      var resistiu = rF.sucesso || rD.sucesso;
      L.push(nomeDe(att) + " tenta empurrar " + nomeDe(alvo) + " (CD " + cd + "). " + (rF.sucesso ? rF.texto : rD.texto));
      if (resistiu) L.push(nomeDe(alvo) + " resiste ao empurrão.");
      else if (modo === "derrubar") {
        var m = aplicarCondicao(alvo, "caido", {});
        if (m) L.push(m);
      } else if (env.empurrar) {
        var n = env.empurrar(alvo, att, 1);
        L.push(nomeDe(alvo) + (n ? " é empurrado 1,5 m." : " não pode ser empurrado (obstáculo)."));
      }
      consumirEfeitosDeAtaque(att, alvo);
      return { ok: true, linhas: L };
    };
C.escapar = function(t) {
      return usar(t, "acao", function() {
        var c = (t.condicoes || []).find(function(x) {
          return x.id === "agarrado";
        });
        if (!c) return [nomeDe(t) + " não está agarrado."];
        var cd = c.escape || 10;
        var s = stats(t), ba = bonusPericia(t, "Atletismo", "FOR"), bc = bonusPericia(t, "Acrobacia", "DES");
        var b = Math.max(ba, bc) - 2 * (t.exaustao || 0);
        var r = d20(0), total = r.dado + b;
        if (total >= cd) {
          t.condicoes = t.condicoes.filter(function(x) {
            return x !== c;
          });
          return [nomeDe(t) + " tenta escapar: " + textoD20(r, b, total) + " contra CD " + cd + " — escapa do agarrão."];
        }
        return [nomeDe(t) + " tenta escapar: " + textoD20(r, b, total) + " contra CD " + cd + " — falha."];
      });
    };
C.estabilizar = function(t, alvo) {
      return usar(t, "acao", function() {
        if (alvo.hp > 0 || alvo.morto) return [nomeDe(alvo) + " não precisa ser estabilizado."];
        if (dist(t, alvo) > 1) return [nomeDe(alvo) + " está fora do alcance."];
        var b = bonusPericia(t, "Medicina", "SAB") - 2 * (t.exaustao || 0);
        var r = d20(0), total = r.dado + b;
        if (total >= 10) {
          alvo.estavel = true;
          alvo.mortes = { s: 0, f: 0 };
          return [nomeDe(t) + " estabiliza " + nomeDe(alvo) + ": Medicina " + textoD20(r, b, total) + " contra CD 10 — sucesso."];
        }
        return [nomeDe(t) + " tenta estabilizar " + nomeDe(alvo) + ": Medicina " + textoD20(r, b, total) + " contra CD 10 — falha."];
      });
    };
C.magia = function(t, p) {
      return usar(t, p.tipoAcao || "acao", function() {
        var L = [nomeDe(t) + " conjura " + (p.nome || "uma magia") + "."];
        if (p.concentracao) {
          if (t.concentracao) L.push("Concentração em " + t.concentracao + " foi encerrada.");
          t.concentracao = p.nome || "magia";
        }
        if (p.descricao) L.push(p.descricao);
        if (p.efeito !== "ataque") fxEmitir({ k: "magia", de: fxSnap(t), alvos: (p.alvos || []).filter(function(a) {
          return !a.morto;
        }).map(fxSnap), nome: p.nome || "", tipoDano: p.tipoDano || "", efeito: p.efeito || "", area: p.area || 0, seed: Math.floor(Math.random() * 1e6) });
        (p.alvos || []).forEach(function(alvo) {
          if (alvo.morto) return;
          if (p.efeito === "cura") {
            var rc = rolar(p.dados, false);
            if (rc) L.push.apply(L, curar(alvo, rc.total));
          } else if (p.efeito === "ataque") {
            var atq = { nome: p.nome || "Magia", magia: true, bonus: p.bonus, distancia: true, alcanceNormal: p.alcance || 99, alcanceMax: p.alcance || 99, dano: [{ dados: p.dados, tipo: p.tipoDano }], magico: true, arma: false };
            for (var rr = 0; rr < (p.raios || 1); rr++) {
              if (alvo.morto) break;
              L.push.apply(L, atacar(t, alvo, atq, {}).linhas);
            }
          } else if (p.efeito === "auto") {
            var ra = rolar(p.dados, false);
            if (ra) L.push.apply(L, aplicarDano(alvo, [{ valor: ra.total, tipo: p.tipoDano }], { magico: true, fonte: t }).linhas);
          } else if (p.efeito === "salva") {
            var rs = salvar(alvo, p.atributo, p.cd, { magico: true });
            L.push(rs.texto);
            var rd = p.dados ? rolar(p.dados, false) : null;
            var val = rd ? rs.sucesso ? p.metade ? Math.floor(rd.total / 2) : 0 : rd.total : 0;
            if (val > 0) L.push.apply(L, aplicarDano(alvo, [{ valor: val, tipo: p.tipoDano }], { magico: true, fonte: t }).linhas);
            if (!rs.sucesso && p.condicao) {
              var m = aplicarCondicao(alvo, p.condicao, { fonte: t.id, rodadas: p.rodadas == null ? 10 : p.rodadas });
              if (m) L.push(m);
            }
          }
        });
        return L;
      });
    };
function furiaBonus(n) {
      return n >= 16 ? 4 : n >= 9 ? 3 : 2;
    }
function recursoRestante(t, idFicha, padrao) {
      if (env.fichaRecurso) {
        var r = env.fichaRecurso(t, idFicha);
        if (r) return r.restante;
      }
      if (t.usos[idFicha] == null) t.usos[idFicha] = padrao;
      return t.usos[idFicha];
    }
function gastarRecurso(t, idFicha, qtd) {
      qtd = qtd == null ? 1 : qtd;
      if (env.fichaGastar && env.fichaRecurso && env.fichaRecurso(t, idFicha)) {
        env.fichaGastar(t, idFicha, qtd);
        return;
      }
      t.usos[idFicha] = (t.usos[idFicha] == null ? 0 : t.usos[idFicha]) - qtd;
    }
C.caracteristicas = function(t) {
      var s = stats(t), out = [];
      if (s.tipo !== "pc") return out;
      preparar(t);
      var n = s.nivel || 1, cl = s.classe;
      if (cl === "Guerreiro") {
        out.push({ id: "retomar", nome: "Retomar o Fôlego", custo: "bonus", restante: recursoRestante(t, "retomar", 2), desc: "Cura 1d10 + nível de Guerreiro." });
        if (n >= 2) out.push({ id: "surto", nome: "Surto de Ação", custo: null, restante: recursoRestante(t, "surto", 1), desc: "Uma ação adicional neste turno (não serve para Usar Magia)." });
      }
      if (cl === "Bárbaro") out.push({ id: "furia", nome: t.efeitos && t.efeitos.furia ? "Encerrar Fúria" : "Fúria", custo: "bonus", restante: recursoRestante(t, "furia", 2), desc: "+" + furiaBonus(n) + " de dano corpo a corpo com FOR e resistência a dano físico." });
      if (cl === "Paladino") out.push({ id: "maos", nome: "Mãos Consagradas", custo: "bonus", restante: recursoRestante(t, "imposicao", 5 * n), desc: "Cura gastando pontos da reserva." });
      if (cl === "Ladino" && n >= 2) {
        out.push({ id: "astucia_correr", nome: "Astúcia Ardilosa: Correr", custo: "bonus", restante: "∞", desc: "Disparada como ação bônus." });
        out.push({ id: "astucia_desengajar", nome: "Astúcia Ardilosa: Desengajar", custo: "bonus", restante: "∞", desc: "Desengajar como ação bônus." });
        out.push({ id: "astucia_esconder", nome: "Astúcia Ardilosa: Esconder", custo: "bonus", restante: "∞", desc: "Esconder como ação bônus." });
      }
      if (cl === "Monge" && n >= 2) {
        var foco = recursoRestante(t, "foco", n);
        out.push({ id: "rajada", nome: "Rajada de Golpes", custo: "bonus", restante: foco, desc: "1 ponto de foco: dois golpes desarmados." });
        out.push({ id: "defesa_paciente", nome: "Defesa Paciente", custo: "bonus", restante: foco, desc: "1 ponto de foco: Esquivar como ação bônus." });
        out.push({ id: "passo_vento", nome: "Passo do Vento", custo: "bonus", restante: foco, desc: "1 ponto de foco: Desengajar e Disparada como ação bônus." });
      }
      return out;
    };
C.usarCaracteristica = function(t, id, param) {
      var s = stats(t), n = s.nivel || 1, car = C.caracteristicas(t).find(function(c) {
        return c.id === id;
      });
      if (!car) return { ok: false, linhas: ["Característica indisponível."] };
      if (id === "furia" && t.efeitos && t.efeitos.furia) {
        t.efeitos.furia = false;
        var Lf = [nomeDe(t) + " encerra a Fúria."];
        registrar(Lf);
        return { ok: true, linhas: Lf };
      }
      if (typeof car.restante === "number" && car.restante <= 0) return { ok: false, linhas: [car.nome + " não tem usos restantes."] };
      if (id === "astucia_correr") return C.disparada(t, "bonus");
      if (id === "astucia_desengajar") return C.desengajar(t, "bonus");
      if (id === "astucia_esconder") return C.esconder(t, "bonus");
      var exec = function() {
        if (id === "retomar") {
          gastarRecurso(t, "retomar");
          var rr = rolar("1d10+" + n, false);
          return [nomeDe(t) + " usa Retomar o Fôlego."].concat(curar(t, rr ? rr.total : 0));
        }
        if (id === "surto") {
          gastarRecurso(t, "surto");
          t.eco.acao = true;
          return [nomeDe(t) + " usa Surto de Ação e ganha uma ação adicional neste turno."];
        }
        if (id === "furia") {
          gastarRecurso(t, "furia");
          t.efeitos.furia = true;
          return [nomeDe(t) + " entra em Fúria: +" + furiaBonus(n) + " de dano corpo a corpo e resistência a dano contundente, cortante e perfurante."];
        }
        if (id === "maos") {
          var q = Math.max(1, Math.min(car.restante, Math.floor(Number(param && param.quantidade) || 1)));
          gastarRecurso(t, "imposicao", q);
          return [nomeDe(t) + " usa Mãos Consagradas (" + q + " pontos)."].concat(curar(param && param.alvo ? param.alvo : t, q));
        }
        if (id === "rajada") {
          gastarRecurso(t, "foco");
          t.eco.rajada = 2;
          return [nomeDe(t) + " usa Rajada de Golpes: dois golpes desarmados."];
        }
        if (id === "defesa_paciente") {
          gastarRecurso(t, "foco");
          t.eco.esquiva = true;
          return [nomeDe(t) + " usa Defesa Paciente: ataques contra ele têm desvantagem até o início do próximo turno."];
        }
        if (id === "passo_vento") {
          gastarRecurso(t, "foco");
          t.eco.desengajou = true;
          if (est().ativo) t.eco.movExtra += Math.max(0, veloc(t));
          return [nomeDe(t) + " usa Passo do Vento: não provoca ataques de oportunidade e dobra o deslocamento."];
        }
        return [];
      };
      if (car.custo == null) {
        var Lx = exec();
        registrar(Lx);
        return { ok: true, linhas: Lx };
      }
      return usar(t, car.custo, exec);
    };
C.descansarCurto = function(t, dadoVida) {
      var s = stats(t), L = [];
      if (s.tipo !== "pc") return L;
      preparar(t);
      if (t.usos.dadosVida == null) t.usos.dadosVida = s.nivel || 1;
      if (t.usos.dadosVida > 0 && t.hp < t.hpMax && dadoVida) {
        t.usos.dadosVida -= 1;
        var r = d(dadoVida) + s.mods.CON;
        L.push(nomeDe(t) + " gasta 1 Dado de Vida (d" + dadoVida + (s.mods.CON ? sinal(s.mods.CON) : "") + " = " + Math.max(1, r) + ").");
        L.push.apply(L, curar(t, Math.max(1, r)));
      }
      if (!env.fichaRecurso && s.classe === "Guerreiro") t.usos.retomar = Math.min(2, (t.usos.retomar == null ? 0 : t.usos.retomar) + 1);
      L.push(nomeDe(t) + " termina um descanso curto.");
      registrar(L);
      return L;
    };
function celulaLivreEspecial(t, x, y) {
      if (env.celulaLivre) return env.celulaLivre(t, x, y);
      var sq = raio(t);
      return !toks().some(function(o) {
        return o !== t && !o.morto && x < o.x + raio(o) && x + sq > o.x && y < o.y + raio(o) && y + sq > o.y;
      });
    }
function alvoDeCura(t, a) {
      var alc = a.alcanceCorpo || 1;
      var cand = toks().filter(function(o) {
        return o !== t && viva(o) && !hostis(t, o) && o.hp > 0 && o.hp < o.hpMax && dist(t, o) <= alc;
      });
      cand.sort(function(x, y) {
        return x.hp / x.hpMax - y.hp / y.hpMax;
      });
      return cand[0] || null;
    }
function destinoTeleporte(t, a, alvo, alcanceAtaque) {
      var R = a.alcance || 6, reach = Math.max(1, alcanceAtaque || 1), sq = raio(t), melhor = null, melhorChave = Infinity;
      function considerar(x, y) {
        if (Math.max(Math.abs(x - t.x), Math.abs(y - t.y)) > R) return;
        if (x === t.x && y === t.y) return;
        if (!celulaLivreEspecial(t, x, y)) return;
        var fantasma = { x: x, y: y, raio: sq };
        if (env.linhaVisao && !env.linhaVisao(t, fantasma)) return;
        var d = alvo ? dist(fantasma, alvo) : 0;
        var chave = Math.max(0, d - reach) * 1000 + Math.max(Math.abs(x - t.x), Math.abs(y - t.y));
        if (chave < melhorChave) {
          melhorChave = chave;
          melhor = { x: x, y: y };
        }
      }
      if (alvo) {
        var ar = raio(alvo), lim = reach + 1;
        for (var dx = -lim - sq; dx <= ar + lim; dx++) for (var dy = -lim - sq; dy <= ar + lim; dy++) considerar(alvo.x + dx, alvo.y + dy);
      }
      if (!melhor) for (var ex = -R; ex <= R; ex++) for (var ey = -R; ey <= R; ey++) considerar(t.x + ex, t.y + ey);
      return melhor;
    }
C.usarAcaoEspecial = function(t, a, opcoes) {
      opcoes = opcoes || {};
      preparar(t);
      if (!a || ["cura", "teleporte", "invisivel"].indexOf(a.tipo) < 0) return { ok: false, linhas: ["Ação não suportada."] };
      if (a.recarga && t.recargas && t.recargas[a.nome] === false) return { ok: false, linhas: [nomeDe(t) + ": " + a.nome + " aguarda recarga."] };
      var usoChave = "acao:" + a.nome;
      if (a.usosDia) {
        t.usos = t.usos || {};
        if ((t.usos[usoChave] || 0) >= a.usosDia) return { ok: false, linhas: [nomeDe(t) + " não tem mais usos de " + a.nome + " hoje."] };
      }
      var L = [], alvo = opcoes.alvo || null, destino = null, curado = null;
      if (a.tipo === "cura") {
        curado = alvo || alvoDeCura(t, a);
        if (!curado || hostis(t, curado) || dist(t, curado) > (a.alcanceCorpo || 1)) return { ok: false, linhas: ["Nenhuma criatura aliada ferida ao alcance do toque."] };
      } else if (a.tipo === "teleporte") {
        destino = destinoTeleporte(t, a, alvo, opcoes.alcanceAtaque);
        if (!destino) return { ok: false, linhas: ["Nenhum espaço livre visível ao alcance do teleporte."] };
      }
      if (!opcoes.semGastar) {
        var g = C.gastar(t, a.bonus ? "bonus" : "acao");
        if (!g.ok) return { ok: false, linhas: [g.motivo] };
      }
      if (a.usosDia) t.usos[usoChave] = (t.usos[usoChave] || 0) + 1;
      if (a.recarga) {
        if (!t.recargas) t.recargas = {};
        t.recargas[a.nome] = false;
      }
      if (a.tipo === "cura") {
        var r = rolar(a.dados, false);
        L.push(nomeDe(t) + " usa " + a.nome + " em " + nomeDe(curado) + " (" + a.dados + ": " + r.total + ").");
        L = L.concat(curar(curado, r.total));
        if (a.curaVeneno && removerCondicao(curado, "envenenado")) L.push(nomeDe(curado) + " deixa de estar envenenado.");
      } else if (a.tipo === "teleporte") {
        var de = { x: t.x, y: t.y };
        env.mover(t, destino.x, destino.y);
        L.push(nomeDe(t) + " usa " + a.nome + " e reaparece a " + mts(Math.max(Math.abs(destino.x - de.x), Math.abs(destino.y - de.y))) + " m de distância.");
      } else {
        var msg = aplicarCondicao(t, "invisivel", { fonte: "invisibilidade" });
        t.invisDeAcao = true;
        L.push(nomeDe(t) + " usa " + a.nome + ". " + (msg || "") + " A invisibilidade termina quando atacar.");
      }
      if (!opcoes.semRegistrar) registrar(L);
      return { ok: true, linhas: L };
    };
C.descansarLongo = function(t) {
      var s = stats(t), L = [];
      preparar(t);
      t.hp = t.hpMax;
      t.hpTemp = 0;
      t.mortes = { s: 0, f: 0 };
      t.estavel = false;
      t.morto = false;
      t.condicoes = [];
      t.efeitos = {};
      t.concentracao = null;
      t.escondido = false;
      if (t.exaustao > 0) t.exaustao -= 1;
      t.usos = {};
      L.push(nomeDe(t) + " termina um descanso longo: PV restaurados e usos de características recuperados.");
      registrar(L);
      return L;
    };
