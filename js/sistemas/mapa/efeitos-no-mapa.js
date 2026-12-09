/* Executor dos efeitos: fila, reprodução, avanço do atacante, flash no alvo, números flutuantes e tremor.
   Os eventos vêm do motor de combate (window.CombateEventos) ou das interações do mapa (portas, mecanismos). */
var fxPlays = [];
var fxFloat = [];
var fxFlash = {};
var fxTokFx = {};
var fxTremor = null;
var fxRaf = 0;
var fxAtual = null;
var fxAtrasoArmadilha = 0;

function fxReduzido() {
    return !window.EfeitosVisuais || !cv || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
function fxTokenPorId(id) {
    for (var i = 0; i < state.tokens.length; i++) if (state.tokens[i].id === id) return state.tokens[i];
    return null;
  }
function fxPx(c) {
    return cellCenter(c.x, c.y);
  }
function fxCancelar() {
    fxPlays = [];
    fxFloat = [];
    fxFlash = {};
    fxTremor = null;
    Object.keys(fxTokFx).forEach(function(id) {
      delete combatTokenAnim[id];
    });
    fxTokFx = {};
    if (fxAtual) {
      window.clearTimeout(fxAtual.timer);
      fxAtual = null;
    }
  }
function fxPular() {
    if (!fxAtual) return;
    var d = fxAtual.done;
    window.clearTimeout(fxAtual.timer);
    fxAtual = null;
    fxPlays = [];
    Object.keys(fxTokFx).forEach(function(id) {
      delete combatTokenAnim[id];
    });
    fxTokFx = {};
    draw();
    d();
  }
function fxKick() {
    if (cv && !cv.__fxPular) {
      cv.addEventListener("pointerdown", fxPular);
      cv.__fxPular = true;
    }
    if (!fxRaf) fxRaf = window.requestAnimationFrame(fxTick);
  }
function fxTick(now) {
    fxRaf = 0;
    var agora = performance.now();
    fxPlays = fxPlays.filter(function(pl) {
      return agora < pl.t0 + pl.dur;
    });
    fxFloat = fxFloat.filter(function(f) {
      return agora < f.t0 + f.dur;
    });
    Object.keys(fxFlash).forEach(function(id) {
      if (agora > fxFlash[id].t0 + fxFlash[id].dur) delete fxFlash[id];
    });
    if (fxTremor && agora > fxTremor.t0 + fxTremor.dur) fxTremor = null;
    Object.keys(fxTokFx).forEach(function(id) {
      var f = fxTokFx[id], tk = fxTokenPorId(id), p = (agora - f.t0) / f.dur;
      if (p < 0) return;
      if (!tk || p >= 1) {
        delete combatTokenAnim[id];
        delete fxTokFx[id];
        return;
      }
      var b = tokenAnchor(tk, tk.x, tk.y), off = 0, perp = 0;
      if (f.tipo === "lunge") off = Math.sin(Math.PI * Math.min(1, p * 1.15)) * CELL * 0.42;
      else if (f.tipo === "hit") off = Math.sin(p * 38) * (1 - p) * CELL * 0.16;
      else if (f.tipo === "esquiva") perp = Math.sin(Math.PI * p) * CELL * 0.26;
      combatTokenAnim[id] = { x: b.x + f.dx * off - f.dy * perp, y: b.y + f.dy * off + f.dx * perp };
    });
    draw();
    if (fxPlays.length || fxFloat.length || Object.keys(fxFlash).length || Object.keys(fxTokFx).length || fxTremor) fxRaf = window.requestAnimationFrame(fxTick);
  }
function fxTremorOffset() {
    if (!fxTremor) return { x: 0, y: 0 };
    var p = (performance.now() - fxTremor.t0) / fxTremor.dur;
    if (p < 0 || p > 1) return { x: 0, y: 0 };
    var a = fxTremor.amp * (1 - p);
    return { x: Math.sin(p * 60) * a, y: Math.cos(p * 53) * a };
  }
function fxDraw() {
    if (!fxPlays.length && !fxFloat.length && !Object.keys(fxFlash).length) return;
    var agora = performance.now();
    Object.keys(fxFlash).forEach(function(id) {
      var f = fxFlash[id], tk = fxTokenPorId(id), p = (agora - f.t0) / f.dur;
      if (!tk || p < 0 || p > 1) return;
      var c = combatTokenAnim[id] || tokenAnchor(tk, tk.x, tk.y), r = CELL * (0.5 + 0.35 * p);
      var gr = cx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
      gr.addColorStop(0, "rgba(" + f.c[0] + "," + f.c[1] + "," + f.c[2] + "," + (0.85 * (1 - p)) + ")");
      gr.addColorStop(1, "rgba(" + f.c[0] + "," + f.c[1] + "," + f.c[2] + ",0)");
      cx.fillStyle = gr;
      cx.beginPath();
      cx.arc(c.x, c.y, r, 0, Math.PI * 2);
      cx.fill();
    });
    fxPlays.forEach(function(pl) {
      var p = (agora - pl.t0) / pl.dur;
      if (p < 0 || p > 1) return;
      var dx = pl.b.x - pl.a.x, dy = pl.b.y - pl.a.y;
      cx.save();
      cx.translate(pl.a.x, pl.a.y);
      cx.rotate(Math.atan2(dy, dx));
      var o = { u: CELL, L: Math.sqrt(dx * dx + dy * dy) };
      for (var k in pl.o) o[k] = pl.o[k];
      window.EfeitosVisuais.desenhar(cx, pl.tipo, p, o);
      cx.restore();
    });
    fxFloat.forEach(function(f) {
      var p = (agora - f.t0) / f.dur;
      if (p < 0 || p > 1) return;
      var y = f.y - eoOut(p) * CELL * 0.95, tam = CELL * (f.grande ? 0.5 : 0.36) * (p < 0.12 ? 0.6 + p / 0.12 * 0.4 : 1);
      cx.save();
      cx.globalAlpha = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
      cx.font = "800 " + tam + "px 'Roboto', sans-serif";
      cx.textAlign = "center";
      cx.lineWidth = Math.max(3, tam * 0.16);
      cx.strokeStyle = "rgba(0,0,0,.85)";
      cx.lineJoin = "round";
      cx.strokeText(f.txt, f.x, y);
      cx.fillStyle = f.cor;
      cx.fillText(f.txt, f.x, y);
      cx.restore();
    });
  }
function eoOut(p) {
    return 1 - Math.pow(1 - p, 3);
  }

/* Roda um item (vários efeitos em paralelo) e chama done quando termina. */
function fxRodar(item, done) {
    var t0 = performance.now(), dur = 0, plano = item.plano || {}, ev = item.ev || null;
    item.plays.forEach(function(pl) {
      pl.t0 = t0 + (pl.atraso || 0);
      pl.dur = window.EfeitosVisuais.duracao(pl.tipo);
      dur = Math.max(dur, (pl.atraso || 0) + pl.dur);
      fxPlays.push(pl);
    });
    var primeiro = item.plays[0], dir = { x: 1, y: 0 };
    if (primeiro) {
      var vx = primeiro.b.x - primeiro.a.x, vy = primeiro.b.y - primeiro.a.y, n = Math.sqrt(vx * vx + vy * vy) || 1;
      dir = { x: vx / n, y: vy / n };
    }
    if (ev && ev.de && ev.de.id && plano.lunge) fxTokFx[ev.de.id] = { tipo: "lunge", t0: t0, dur: 360, dx: dir.x, dy: dir.y };
    if (ev && ev.para && ev.para.id) {
      if (plano.flash) fxFlash[ev.para.id] = { c: plano.flash, t0: t0 + 170, dur: 460 };
      if (ev.k === "golpe") fxTokFx[ev.para.id] = { tipo: ev.acertou ? "hit" : "esquiva", t0: t0 + (plano.lunge ? 170 : 330), dur: ev.acertou ? 380 : 420, dx: dir.x, dy: dir.y };
    }
    if (plano.shake) fxTremor = { t0: t0 + 180, dur: 420, amp: plano.shake * 7 };
    (plano.textos || []).forEach(function(tx) {
      if (!primeiro || !tx.txt) return;
      fxFloat.push({ x: primeiro.b.x, y: primeiro.b.y - CELL * 0.45, txt: (tx.prefixo || "") + tx.txt, cor: tx.cor, grande: tx.grande, t0: t0 + 330, dur: 1300 });
    });
    if (plano.morte && primeiro) {
      var pm = { tipo: "morte", a: primeiro.b, b: primeiro.b, atraso: Math.max(500, dur * 0.7), o: { seed: 3 } };
      pm.t0 = t0 + pm.atraso;
      pm.dur = window.EfeitosVisuais.duracao("morte");
      dur = Math.max(dur, pm.atraso + pm.dur);
      fxPlays.push(pm);
    }
    fxKick();
    var terminou = false;
    function fim() {
      if (terminou) return;
      terminou = true;
      if (done) done();
    }
    fxAtual = { done: fim, timer: window.setTimeout(function() {
      if (fxAtual && fxAtual.done === fim) fxAtual = null;
      fim();
    }, dur + 60) };
    if (!done) fxAtual = null;
  }
function fxEscola(nome) {
    if (!nome || !window.SPELLS || typeof normalizeRpgText !== "function") return "";
    var k = normalizeRpgText(nome).trim();
    var s = window.SPELLS.find(function(sp) {
      return normalizeRpgText(sp.n) === k || normalizeRpgText(sp.en) === k;
    });
    return s ? s.escola || "" : "";
  }
function fxItemDeEvento(ev) {
    if ((ev.k === "magia" || ev.magia) && !ev.escola) ev.escola = fxEscola(ev.nome);
    var plano = window.EfeitosVisuais.planejar(ev);
    var tD = ev.de && ev.de.id ? fxTokenPorId(ev.de.id) : null, tP = ev.para && ev.para.id ? fxTokenPorId(ev.para.id) : null;
    if (appMode === "player" && (tD || tP) && !((tD && isTokenVisible(tD)) || (tP && isTokenVisible(tP)))) return null;
    var plays = plano.plays.map(function(pl) {
      var a = fxPx(pl.de || ev.de), b = fxPx(pl.para || ev.para || ev.de);
      return { tipo: pl.tipo, a: a, b: b, atraso: pl.atraso || 0, o: pl.o };
    });
    return plays.length ? { plano: plano, ev: ev, plays: plays } : null;
  }
/* Toca, em sequência, tudo o que o motor emitiu desde a última vez; depois chama cb. */
function fxDrenar(cb) {
    var fila = window.CombateEventos ? window.CombateEventos.splice(0) : [];
    if (!fila.length || fxReduzido()) {
      cb();
      return;
    }
    var itens = fila.map(fxItemDeEvento).filter(Boolean);
    function proximo() {
      if (!itens.length) return cb();
      fxRodar(itens.shift(), proximo);
    }
    proximo();
  }
function fxLimparFila() {
    if (window.CombateEventos) window.CombateEventos.length = 0;
  }

/* ---- Interações do mapa (sem dados): tocam na hora, sem bloquear ---- */
function fxAmbiente(tipo, wx, wy, o, atraso) {
    if (fxReduzido()) return;
    var p = { x: wx, y: wy };
    fxRodar({ plays: [{ tipo: tipo, a: p, b: p, atraso: atraso || 0, o: o || { seed: Math.floor(Math.random() * 1e6) } }] }, null);
  }
function fxBordaInfo(edge) {
    var m = mechanismEdgeMidpoint(edge);
    if (!m) return null;
    var orient = edge.custom ? Math.abs(Number(edge.custom.x2) - Number(edge.custom.x1)) >= Math.abs(Number(edge.custom.y2) - Number(edge.custom.y1)) ? "h" : "v" : edge.dir === "h" ? "h" : "v";
    return { x: m.x, y: m.y, orient: orient };
  }
/* tipo: gazua | chave | forcar | arrombar | secreta | barra | portaAbrir */
function fxPorta(edge, tipo, opcoes) {
    var b = fxBordaInfo(edge);
    if (!b) return;
    opcoes = opcoes || {};
    var o = { orient: b.orient, abrir: opcoes.abrir !== false, sucesso: opcoes.sucesso !== false, seed: Math.floor(Math.random() * 1e6) };
    fxAmbiente(tipo, b.x, b.y, o, 0);
    if (opcoes.depois) fxAmbiente(opcoes.depois, b.x, b.y, o, window.EfeitosVisuais.duracao(tipo) - 150);
  }
function fxArmadilha(trap, token) {
    if (!trap || fxReduzido()) return;
    var mapa = { lethal: "rostoVerde", pit: "fosso", spikePit: "estacas", ceiling: "teto", slidingBlock: "esmagador", rearWall: "esmagador", crusher: "esmagador", movingWall: "esmagador", remoteWall: "alavanca", poisonNeedle: "agulha", projectile: "dardos", poisonGas: "nuvem", fearGas: "nuvem", mist: "nuvem", teleport: "portal", magicArch: "portal", phaseDoor: "portal", falseFloor: "piso", heavingFloor: "piso", rollingStone: "pedraRolante", electricDoor: "eletrico", bloodTrap: "sangue", cursedTreasure: "maldicao", upwardLift: "elevador", trappedDoor: "dardos" };
    var tipo = mapa[trap.type] || "estacas", corpo = !/Wall|Block|crusher/.test(String(trap.type));
    var pos = token && corpo && trap.type !== "remoteWall" ? tokenAnchor(token, token.x, token.y) : mechanismTrapPosition(trap);
    if (!pos) return;
    var cor = trap.type === "fearGas" ? window.EfeitosVisuais.tipoCor("psiquico") : trap.type === "mist" ? window.EfeitosVisuais.tipoCor("radiante") : window.EfeitosVisuais.tipoCor(trap.type === "poisonGas" ? "veneno" : "arcano");
    var atraso = fxAtrasoArmadilha || (trap.trigger === "interact" ? 750 : 0);
    fxAtrasoArmadilha = 0;
    fxAmbiente(tipo, pos.x, pos.y, { seed: Math.floor(Math.random() * 1e6), c: cor.c, c2: cor.c2, area: 2 }, atraso);
  }
