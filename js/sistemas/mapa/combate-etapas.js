/* Combate em etapas: cada iniciativa, cada passo e cada golpe acontecem um de cada vez,
   esperando os dados 3D pararem antes de mostrar o resultado. */
var combatSeqId = 0;
var combatSeqBusy = false;
var combatTokenAnim = {};
var COMBAT_PAUSE_MS = 800;

function combatSeqCancel() {
    if (window.VisualCombate) window.VisualCombate.liberar();
    fxCancelar();
    fxLimparFila();
    combatSeqId += 1;
    combatSeqBusy = false;
    combatTokenAnim = {};
  }
function combatSeqPost(seq, titulo, linhas, depois, pausa) {
    if (seq !== combatSeqId) return;
    if (!linhas || !linhas.length) {
      depois();
      return;
    }
    postRollChat(titulo, linhas, null, function() {
      combatRefreshUi();
      window.setTimeout(function() {
        if (seq === combatSeqId) depois();
      }, pausa == null ? COMBAT_PAUSE_MS : pausa);
    });
  }
function combatStepMs(t) {
    var C = getCombat();
    var cells = Math.max(1, (C && C.stats(t).veloc) || 6);
    return Math.max(350, Math.min(1500, 6000 / cells));
  }
function combatAnimateMove(seq, t, m, depois) {
    var from = tokenAnchor(t, m.de.x, m.de.y), to = tokenAnchor(t, m.para.x, m.para.y);
    var cells = Math.sqrt(Math.pow(m.para.x - m.de.x, 2) + Math.pow(m.para.y - m.de.y, 2)) || 1;
    var dur = combatStepMs(t) * cells;
    var anim = { x: from.x, y: from.y };
    var t0 = null;
    combatTokenAnim[t.id] = anim;
    function frame(now) {
      if (seq !== combatSeqId) return;
      if (t0 == null) t0 = now;
      var p = Math.min(1, (now - t0) / dur);
      anim.x = from.x + (to.x - from.x) * p;
      anim.y = from.y + (to.y - from.y) * p;
      draw();
      if (p < 1) window.requestAnimationFrame(frame);
      else {
        delete combatTokenAnim[t.id];
        combatRefreshUi();
        depois();
      }
    }
    window.requestAnimationFrame(frame);
  }
function combatRunAutoTurns(seq, onDone) {
    var C = getCombat(), guarda = 0;
    function fim() {
      if (seq !== combatSeqId) return;
      combatSeqBusy = false;
      combatRefreshUi();
      if (C.ativo()) {
        var cur = C.atual();
        if (cur && cur.tipo === "player") combatToast("Sua vez: " + cur.nome + ".");
      }
      if (onDone) onDone();
    }
    function encerrar() {
      var linhas = C.proximoTurno();
      combatRefreshUi();
      combatSeqPost(seq, "Próximo turno", linhas, laco);
    }
    function laco() {
      if (seq !== combatSeqId) return;
      if (!C.ativo() || guarda++ > 80) return fim();
      var cur = C.atual();
      if (!cur || !C.controladoPorIA(cur)) return fim();
      selected = cur;
      combatRefreshUi();
      var passos = C.turnoIAPassos(cur);
      function etapa() {
        if (seq !== combatSeqId) return;
        var st = passos.proximo();
        if (!st) return encerrar();
        if (st.linhas && st.linhas.length) C.registrar(st.linhas);
        if (st.mover) return combatAnimateMove(seq, cur, st.mover, etapa);
        var titulo = C.nomeDe(cur) + (st.total > 1 ? " — golpe " + st.golpe + " de " + st.total : "");
        combatSeqPost(seq, titulo, st.linhas, etapa);
      }
      etapa();
    }
    laco();
  }
function combatRunInitiative(opts, onReady) {
    var C = getCombat();
    var lista = C.listaDoCombate(opts);
    if (!lista.length) return false;
    var seq = ++combatSeqId;
    var rolagens = [];
    combatSeqBusy = true;
    stopKeyMove();
    clickMovePath = [];
    clickMoveExitPending = false;
    function proximo(i) {
      if (seq !== combatSeqId) return;
      if (i >= lista.length) return concluir();
      var t = lista[i];
      selected = t;
      draw();
      var r = C.rolarIniciativa(t);
      rolagens.push(r);
      combatSeqPost(seq, "Iniciativa", [r.texto], function() {
        proximo(i + 1);
      });
    }
    function concluir() {
      var linhas = C.definirOrdem(rolagens, opts);
      combatRefreshUi();
      combatSeqPost(seq, "⚔ Ordem de iniciativa", linhas, function() {
        combatRunAutoTurns(seq, onReady);
      }, 1200);
    }
    var intro = [opts.reason || "⚔ Rolando a iniciativa de cada criatura."];
    combatSeqPost(seq, "⚔ Combate", intro, function() {
      proximo(0);
    }, 600);
    return true;
  }
function combatBeginAutoTurns(onDone) {
    if (combatSeqBusy) return;
    var seq = ++combatSeqId;
    combatSeqBusy = true;
    combatRunAutoTurns(seq, onDone);
  }
