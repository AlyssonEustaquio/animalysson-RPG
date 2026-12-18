function expandirMultiataque(multi, atkAcoes) {
      var seq = [];
      if (!atkAcoes.length) return seq;
      var texto = multi.texto || "";
      atkAcoes.forEach(function(a) {
        var tronco = norm(a.nome).slice(0, 4);
        var pos = tronco.length >= 3 ? texto.indexOf(tronco) : -1;
        if (pos < 0) return;
        var antes = texto.slice(Math.max(0, pos - 22), pos);
        var mm = antes.match(/(um|uma|dois|duas|tres|quatro|cinco|seis)\s+(?:ataques?\s+)?(?:com\s+)?(?:a|as|o|os|sua|suas|seu|seus)?\s*$/);
        var n = mm ? PALAVRAS_NUM[mm[1]] : 1;
        for (var i = 0; i < n; i++) seq.push(a);
      });
      var total = multi.qtd && multi.qtd.dados ? (rolar(multi.qtd.dados, false) || { total: 2 }).total : multi.qtd && multi.qtd.n || 2;
      if (!seq.length) {
        var ordenados = atkAcoes.slice().sort(function(a, b) {
          return somaMedia(b) - somaMedia(a);
        });
        for (var j = 0; j < total; j++) seq.push(ordenados[j % ordenados.length]);
      } else if (seq.length < total) {
        while (seq.length < total) seq.push(seq[seq.length - 1]);
      }
      return seq.slice(0, 8);
    }
function somaMedia(a) {
      return (a.dano || []).reduce(function(acc, p) {
        return acc + mediaDano(p.dados);
      }, 0);
    }
function escolherAlvoIA(t) {
      var cand = toks().filter(function(o) {
        return o !== t && viva(o) && hostis(t, o) && o.hp > 0 && !o.escondido;
      });
      if (!cand.length) cand = toks().filter(function(o) {
        return o !== t && viva(o) && hostis(t, o) && ehJogador(o) && o.hp <= 0 && !o.estavel;
      });
      if (!cand.length) return null;
      cand.sort(function(a, b) {
        return dist(t, a) - dist(t, b) || a.hp - b.hp;
      });
      return cand[0];
    }
function* passoIAEtapa(t, cel) {
      var de = { x: t.x, y: t.y }, custo = tem(t, "caido") ? 2 : 1;
      if (movimentoRestante(t) < custo) return false;
      env.mover(t, cel.x, cel.y);
      t.eco.mov += custo;
      yield { mover: { de: de, para: { x: cel.x, y: cel.y }, custo: custo }, linhas: [] };
      var oa = ataquesDeOportunidade(t, de, { x: cel.x, y: cel.y });
      if (oa.length) yield { linhas: oa };
      return !t.morto;
    }
function* turnoIAEtapas(t) {
      var s = preparar(t);
      if (incapacitado(t) || t.hp <= 0) {
        yield { linhas: [nomeDe(t) + " está incapacitado e perde o turno."] };
        return;
      }
      if (tem(t, "caido")) {
        var lev = C.levantar(t);
        if (lev.length) yield { linhas: lev };
      }
      var alvo = escolherAlvoIA(t);
      if (!alvo) return;
      var acoes = s.ataques || [];
      var atkAcoes = acoes.filter(function(a) {
        return a.tipo === "ataque";
      });
      var curaAcao = acoes.find(function(a) {
        return a.tipo === "cura" && (!a.recarga || t.recargas[a.nome] !== false);
      });
      if (curaAcao && t.eco.acao) {
        var ferido = alvoDeCura(t, curaAcao);
        if (ferido && ferido.hp / ferido.hpMax <= 0.5) {
          var rc = C.usarAcaoEspecial(t, curaAcao, { alvo: ferido, semGastar: true, semRegistrar: true });
          if (rc.ok) {
            t.eco.acao = false;
            yield { linhas: rc.linhas };
            return;
          }
        }
      }
      var teleAcao = acoes.find(function(a) {
        return a.tipo === "teleporte" && (!a.recarga || t.recargas[a.nome] !== false);
      });
      if (teleAcao && atkAcoes.length && (teleAcao.bonus ? t.eco.bonus : t.eco.acao)) {
        var alcMelhor = Math.max.apply(null, atkAcoes.map(function(a) {
          return a.modo === "distancia" ? a.alcanceNormal : a.alcanceCorpo;
        }));
        if (dist(t, alvo) > alcMelhor + movimentoRestante(t)) {
          var rt = C.usarAcaoEspecial(t, teleAcao, { alvo: alvo, alcanceAtaque: alcMelhor, semGastar: true, semRegistrar: true });
          if (rt.ok) {
            if (teleAcao.bonus) t.eco.bonus = false;
            else t.eco.acao = false;
            yield { linhas: rt.linhas };
          }
        }
      }
      var salvaAcoes = acoes.filter(function(a) {
        return a.tipo === "salva" && a.recarga && t.recargas[a.nome] !== false;
      });
      for (var si = 0; si < salvaAcoes.length; si++) {
        var sa = salvaAcoes[si];
        var raioAcao = sa.area || 6;
        var alvosArea = toks().filter(function(o) {
          return o !== t && viva(o) && hostis(t, o) && o.hp > 0 && dist(t, o) <= raioAcao && env.linhaVisao(t, o);
        });
        if (!alvosArea.length) continue;
        t.recargas[sa.nome] = false;
        t.eco.acao = false;
        yield { linhas: [nomeDe(t) + " usa " + sa.nome + "."] };
        for (var ai = 0; ai < alvosArea.length; ai++) {
          yield { linhas: aplicarAcaoSalva(t, alvosArea[ai], sa) };
        }
        return;
      }
      var seq = [], multi = acoes.find(function(a) {
        return a.tipo === "multi";
      });
      if (atkAcoes.length) {
        if (multi) seq = expandirMultiataque(multi, atkAcoes);
        if (!seq.length) {
          var melhor = atkAcoes.slice().sort(function(a, b) {
            return somaMedia(b) - somaMedia(a);
          })[0];
          seq = [melhor];
        }
      }
      if (!seq.length) {
        var salvaLivre = acoes.find(function(a) {
          return a.tipo === "salva" && !a.recarga && a.area;
        });
        var fez0 = false;
        if (salvaLivre) {
          var area = toks().filter(function(o) {
            return o !== t && viva(o) && hostis(t, o) && o.hp > 0 && dist(t, o) <= salvaLivre.area && env.linhaVisao(t, o);
          });
          if (area.length) {
            fez0 = true;
            yield { linhas: [nomeDe(t) + " usa " + salvaLivre.nome + "."] };
            for (var gi = 0; gi < area.length; gi++) {
              yield { linhas: aplicarAcaoSalva(t, area[gi], salvaLivre) };
            }
          }
        }
        if (!fez0) yield { linhas: [nomeDe(t) + " não tem ataques utilizáveis e aguarda."] };
        return;
      }
      var primeira = seq[0];
      var distancia = dist(t, alvo);
      var modoPrim = primeira.modo === "ambos" ? distancia <= primeira.alcanceCorpo ? "corpo" : "distancia" : primeira.modo === "distancia" ? "distancia" : "corpo";
      var alcNec = modoPrim === "corpo" ? primeira.alcanceCorpo : primeira.alcanceNormal;
      if (distancia > alcNec) {
        var rota = env.caminho ? env.caminho(t, alvo, alcNec, 200) : null;
        if (rota && rota.length) {
          var passos = 0;
          yield { linhas: [nomeDe(t) + " avança em direção a " + nomeDe(alvo) + "."] };
          for (var i = 0; i < rota.length; i++) {
            if (movimentoRestante(t) < (tem(t, "caido") ? 2 : 1)) {
              if (t.eco.acao && !t.eco.dash && i < rota.length && veloc(t) > 0) {
                t.eco.dash = true;
                t.eco.movExtra += veloc(t);
                t.eco.acao = false;
                yield { linhas: [nomeDe(t) + " usa Disparada."] };
              } else break;
            }
            var andou = yield* passoIAEtapa(t, rota[i]);
            if (!andou) break;
            passos++;
            if (pegadaDist(t.x, t.y, raio(t), alvo.x, alvo.y, raio(alvo)) <= alcNec) break;
          }
          if (passos) yield { linhas: [nomeDe(t) + " percorreu " + mts(passos) + " m."] };
        }
        distancia = dist(t, alvo);
      }
      if (t.morto) return;
      if (!t.eco.acao) return;
      t.eco.acao = false;
      var alvoAtual = alvo;
      var fez = false;
      for (var k = 0; k < seq.length; k++) {
        var a = seq[k];
        if (t.morto || incapacitado(t)) break;
        if (alvoAtual.morto || alvoAtual.hp <= 0 && !ehJogador(alvoAtual)) {
          var novo = escolherAlvoIA(t);
          if (!novo) break;
          alvoAtual = novo;
        }
        var d0 = dist(t, alvoAtual);
        var modo = a.modo === "ambos" ? d0 <= a.alcanceCorpo ? "corpo" : "distancia" : a.modo === "distancia" ? "distancia" : "corpo";
        var atq = atqDeMonstro(a, modo);
        var r = atacar(t, alvoAtual, atq, {});
        if (!r.ok && /fora do alcance|linha de visão/.test(r.linhas[0])) {
          if (!fez) yield { linhas: [r.linhas[0]] };
          continue;
        }
        fez = true;
        yield { linhas: r.linhas, golpe: k + 1, total: seq.length };
      }
    }
C.turnoIA = function(t) {
      var L = [], g = turnoIAEtapas(t), r;
      while (!(r = g.next()).done) {
        if (r.value && r.value.linhas) L.push.apply(L, r.value.linhas);
      }
      registrar(L);
      return L;
    };
C.turnoIAPassos = function(t) {
      var g = turnoIAEtapas(t);
      return {
        proximo: function() {
          var anterior = window.Dados3D ? window.Dados3D.lancadorAtual() : null;
          if (window.Dados3D) window.Dados3D.lancador(t.id);
          try {
            var r = g.next();
            return r.done ? null : r.value;
          } finally {
            if (window.Dados3D) window.Dados3D.lancador(anterior);
          }
        }
      };
    };
function aplicarAcaoSalva(t, alvo, a) {
      var L = [];
      fxEmitir({ k: "salva", de: fxSnap(t), para: fxSnap(alvo), nome: a.nome || "", tipoDano: a.dano && a.dano[0] ? a.dano[0].tipo : "", area: a.area || 0, seed: Math.floor(Math.random() * 1e6) });
      var rs = salvar(alvo, a.atributo, a.cd, { magico: false });
      L.push(rs.texto);
      var parts = [];
      (a.dano || []).forEach(function(p) {
        var r = rolar(p.dados, false);
        if (!r) return;
        var val = rs.sucesso ? a.metade ? Math.floor(r.total / 2) : 0 : r.total;
        if (val > 0) parts.push({ valor: val, tipo: p.tipo });
      });
      if (parts.length) L.push.apply(L, aplicarDano(alvo, parts, { fonte: t, magico: false }).linhas);
      if (!rs.sucesso && a.condicao && !alvo.morto) {
        var m = aplicarCondicao(alvo, a.condicao, { fonte: t.id, rodadas: a.rodadas == null ? 10 : a.rodadas, salva: a.repete ? { atributo: a.atributo, cd: a.cd, desvDeVisao: true } : null });
        if (m) L.push(m);
      }
      return L;
    }
C.aplicarAcaoSalva = aplicarAcaoSalva;
C.controladoPorIA = function(t) {
      if (!t || ehJogador(t)) return false;
      return est().autoIA !== false;
    };
C.executarTurnosAutomaticos = function() {
      var s = est(), L = [], guarda = 0;
      while (s.ativo && guarda++ < s.ordem.length * 2 + 2) {
        var cur = C.atual();
        if (!cur || !C.controladoPorIA(cur)) break;
        L.push.apply(L, C.turnoIA(cur));
        if (est().ativo) L.push.apply(L, C.proximoTurno());
      }
      return L;
    };
C.encerrarTurnoAtual = function() {
      var L = C.proximoTurno();
      if (est().ativo) L.push.apply(L, C.executarTurnosAutomaticos());
      return L;
    };
C.iniciarCombate = function(opts) {
      var L = C.iniciar(opts);
      if (est().ativo) L.push.apply(L, C.executarTurnosAutomaticos());
      return L;
    };
C.resumoOrdem = function() {
      var s = est();
      return s.ordem.map(function(x, i) {
        var t = porId(x.id);
        var seg = t && global.VisualCombate ? global.VisualCombate.ver(t) : null;
        var morto = seg ? !!seg.morto : !!t && !!t.morto, hpVis = seg ? seg.hp : t && t.hp;
        return { id: x.id, nome: t ? nomeDe(t) : "?", valor: x.valor, atual: i === s.turno && s.ativo, morto: !t || morto, caido: !!t && hpVis <= 0 && !morto, token: t };
      });
    };
return C;
