/* Mecanismos e armadilhas configuráveis para mapas quadrados. Inspiração em armadilhas clássicas de masmorras. */
var MECHANISM_TYPES = {
  lethal: { label: "Rosto verde / esfera de aniquilação", icon: "☠", description: "Efeito mágico letal ao ser acionado." },
  trappedDoor: { label: "Porta falsa armadilhada", icon: "🚪", description: "Ao abrir a porta associada, dispara o efeito configurado." },
  pit: { label: "Alçapão / fosso oculto", icon: "⌄", description: "O piso cede, causa dano de queda e deixa o fosso aberto." },
  spikePit: { label: "Fosso com estacas envenenadas", icon: "⚠", description: "Queda, estacas e veneno." },
  ceiling: { label: "Teto desabando", icon: "▼", description: "Desabamento causa dano contundente no local." },
  slidingBlock: { label: "Bloco de pedra deslizante", icon: "▰", description: "Um bloco surge à frente do movimento e bloqueia o corredor." },
  rearWall: { label: "Parede que surge atrás", icon: "▥", description: "Uma parede aparece no tile que o personagem acabou de deixar." },
  poisonNeedle: { label: "Agulha envenenada", icon: "⌁", description: "Agulha oculta injeta veneno ao pisar, abrir ou interagir." },
  projectile: { label: "Dardos / lanças ocultas", icon: "➶", description: "Dispara projéteis contra quem aciona a placa ou porta." },
  poisonGas: { label: "Gás venenoso", icon: "☁", description: "Nuvem de veneno afeta criaturas próximas." },
  fearGas: { label: "Gás do medo", icon: "◉", description: "Nuvem causa a condição amedrontado nas criaturas próximas." },
  mist: { label: "Névoa dourada/prateada", icon: "✧", description: "Névoa desorienta e desloca a vítima para outro ponto livre." },
  teleport: { label: "Falsa porta / portal enganoso", icon: "⤴", description: "Transporta a vítima para uma coordenada escolhida." },
  magicArch: { label: "Arco mágico / passagem ilusória", icon: "⤴", description: "Atravessar o arco teletransporta a vítima para outro ponto." },
  phaseDoor: { label: "Porta de fase / passagem unidirecional", icon: "⇥", description: "Transfere a vítima para outro ponto e funciona em apenas um sentido." },
  oneWay: { label: "Passagem de mão única", icon: "⇥", description: "Fecha a passagem atrás do personagem." },
  movingWall: { label: "Parede móvel (muda de lugar)", icon: "▥", description: "Uma parede se desloca de um tile para outro (e pode voltar). Gatilho: abrir porta, pisar num tile, alavanca na própria parede ou outro mecanismo." },
  remoteWall: { label: "Alavanca / mecanismo remoto", icon: "⚙", description: "Alterna uma parede em outra coordenada do mapa." },
  falseFloor: { label: "Piso instável / sala móvel", icon: "≋", description: "Desloca a vítima para um tile adjacente livre e pode causar dano." },
  heavingFloor: { label: "Piso oscilante / câmara agitada", icon: "∿", description: "O piso se move sob os personagens, causando dano e deslocamento." },
  rollingStone: { label: "Pedra rolante esmagadora", icon: "◉", description: "Uma massa de pedra atinge e empurra a vítima pelo corredor." },
  crusher: { label: "Parede ou bloco esmagador", icon: "▣", description: "O mecanismo fecha o corredor e esmaga quem estiver na passagem." },
  electricDoor: { label: "Porta elétrica / arco azul", icon: "ϟ", description: "A porta descarrega energia ao ser aberta." },
  bloodTrap: { label: "Válvula / armadilha de sangue", icon: "🩸", description: "Uma válvula libera uma descarga mágica que fere quem a aciona." },
  upwardLift: { label: "Piso elevatório / câmara ascendente", icon: "⇧", description: "O piso transporta a vítima para outra coordenada ou nível representado no mapa." },
  cursedTreasure: { label: "Tesouro ou gema amaldiçoada", icon: "◆", description: "Tocar ou recolher o objeto desperta uma maldição e causa dano." }
};
function mechanismEnsureState() {
  if (!state) return [];
  if (!Array.isArray(state.traps)) state.traps = [];
  return state.traps;
}
function mechanismDefaultDamage(type) {
  return ({ pit: "3d6", spikePit: "2d10", ceiling: "5d10", trappedDoor: "5d10", slidingBlock: "4d10", poisonNeedle: "1d4", projectile: "3d6", poisonGas: "4d10", falseFloor: "2d6", heavingFloor: "2d6", rollingStone: "8d10", crusher: "10d10", electricDoor: "4d10", bloodTrap: "4d8", cursedTreasure: "4d8" })[type] || "2d6";
}
function mechanismRoll(expression) {
  if (typeof rollDamageExpression === "function") {
    var result = rollDamageExpression(expression || "1d6", false);
    if (result && Number.isFinite(Number(result.total))) return Number(result.total);
  }
  var m = String(expression || "1d6").trim().match(/^(\d*)d(\d+)([+-]\d+)?$/i);
  if (!m) return Math.max(0, Number(expression) || 0);
  var count = Math.max(1, Math.min(20, Number(m[1] || 1))), sides = Math.max(2, Math.min(100, Number(m[2]))), total = Number(m[3] || 0);
  for (var i = 0; i < count; i++) total += 1 + Math.floor(Math.random() * sides);
  return Math.max(0, total);
}
function mechanismGetMaxHp(token) {
  var max = Number(token && token.hpMax);
  if (max > 0) return max;
  if (token && token.tipo === "player" && typeof getCharacterSheetActionData === "function") {
    var sheet = getCharacterSheetActionData();
    if (sheet && Number(sheet.hp) > 0) return Number(sheet.hp);
  }
  if (token && token.monsterId && Array.isArray(window.MONSTERS)) {
    var mon = window.MONSTERS.find(function(item) { return item.id === token.monsterId; });
    if (mon && Number(mon.pontosVida) > 0) return Number(mon.pontosVida);
  }
  return 10;
}
function mechanismDamageToken(token, expression, damageType, sourceName) {
  if (!token || token.morto) return 0;
  var amount = mechanismRoll(expression);
  var maxHp = mechanismGetMaxHp(token);
  if (token.hpMax == null || Number(token.hpMax) <= 0) token.hpMax = maxHp;
  if (token.hp == null || !Number.isFinite(Number(token.hp))) token.hp = maxHp;
  token.hp = Math.max(0, Number(token.hp) - amount);
  if (token.hp <= 0) {
    token.inconsciente = true;
    mechanismAddCondition(token, "inconsciente", "Inconsciente", sourceName || "armadilha");
    mechanismAddCondition(token, "caido", "Caído", sourceName || "armadilha");
  }
  if (damageType === "venenoso" || damageType === "veneno") mechanismAddCondition(token, "envenenado", "Envenenado", sourceName || "armadilha");
  return amount;
}
function mechanismAddCondition(token, id, label, source) {
  if (!token) return;
  if (!Array.isArray(token.condicoes)) token.condicoes = [];
  if (!token.condicoes.some(function(item) { return item && item.id === id && item.fonte === source; })) {
    token.condicoes.push({ id: id, fonte: source || "armadilha", rodadas: 10, salva: null, nota: label || "" });
  }
}
function mechanismPlaceWall(x, y) {
  x = Math.round(Number(x)); y = Math.round(Number(y));
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return false;
  var player = currentPlayer();
  if (player && player.x === x && player.y === y) return false;
  if (!Array.isArray(state.walls) || state.walls.length !== COLS * ROWS) state.walls = makeGrid(0);
  state.walls[idx(x, y)] = 1;
  if (!Array.isArray(state.wallMeta) || state.wallMeta.length !== COLS * ROWS) state.wallMeta = makeArr(COLS * ROWS, null);
  state.wallMeta[idx(x, y)] = { kind: "trapWall", material: "pedra", ac: 17, hp: 27, maxHp: 27, threshold: 10, trapCreated: true };
  return true;
}
function mechanismFindFreeCell(x, y, radius, token) {
  var candidates = [];
  for (var dy = -radius; dy <= radius; dy++) for (var dx = -radius; dx <= radius; dx++) {
    var tx = x + dx, ty = y + dy;
    if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS || isCellWall(tx, ty)) continue;
    if (state.tokens.some(function(other) { return other !== token && !other.morto && other.x === tx && other.y === ty; })) continue;
    candidates.push({ x: tx, y: ty, score: Math.abs(dx) + Math.abs(dy) });
  }
  if (!candidates.length) return null;
  candidates.sort(function(a, b) { return a.score - b.score; });
  var band = candidates.filter(function(item) { return item.score >= 1 && item.score <= Math.max(1, radius); });
  return band[Math.floor(Math.random() * Math.max(1, band.length))] || candidates[0];
}
function mechanismApplyArea(trap, token, type) {
  var radius = Math.max(1, Math.min(8, Number(trap.radius) || 2));
  var affected = state.tokens.filter(function(target) {
    return target && !target.morto && Math.max(Math.abs(Number(target.x) - trap.x), Math.abs(Number(target.y) - trap.y)) <= radius;
  });
  var total = 0;
  affected.forEach(function(target) {
    if (type === "poisonGas") total += mechanismDamageToken(target, trap.damage || "4d10", "venenoso", trap.name);
    else mechanismAddCondition(target, "amedrontado", "Gás do medo", "armadilha:" + trap.id);
  });
  return { affected: affected.length, damage: total };
}
function mechanismMovingWallCell(trap) {
  if (trap && trap.type === "movingWall") {
    var cfg = mechanismWallConfig(trap), p = trap.wallMoved ? cfg.dest : cfg.origin;
    if (cfg.kind === "muro") {
      var mid = mechanismMuroMid(cfg.dir, p.x, p.y, cfg.len), c = worldToCell(mid.x, mid.y);
      return { x: Math.max(0, Math.min(COLS - 1, c.x)), y: Math.max(0, Math.min(ROWS - 1, c.y)) };
    }
    return { x: p.x, y: p.y };
  }
  return { x: Number(trap.x), y: Number(trap.y) };
}
var mechanismWallFx = null;
function mechanismStartWallFx(from, to) {
  mechanismWallFx = { from: from, to: to, t0: performance.now() };
  (function tick() {
    if (!mechanismWallFx) return;
    if (performance.now() - mechanismWallFx.t0 > 900) { mechanismWallFx = null; draw(); return; }
    draw();
    requestAnimationFrame(tick);
  })();
}
/* ===== Parede móvel: versão parede (tile) e muro (linha), com movimento gradual ===== */
var mechanismAnims = [], mechanismAnimRunning = false;
function mechanismInvalidateVision() { if (typeof creativeInvalidateVisibility === "function") creativeInvalidateVisibility(); }
function mechanismWallConfig(trap) {
  var dur = trap.duration == null || trap.duration === "" ? 3 : Number(trap.duration);
  return {
    kind: trap.wallKind === "muro" ? "muro" : "parede",
    dir: trap.muroDir === "v" ? "v" : "h",
    len: Math.max(1, Math.min(Math.max(COLS, ROWS), Math.round(Number(trap.muroLen) || 1))),
    origin: { x: Number(trap.wallX != null ? trap.wallX : trap.x) || 0, y: Number(trap.wallY != null ? trap.wallY : trap.y) || 0 },
    dest: { x: Number(trap.targetX) || 0, y: Number(trap.targetY) || 0 },
    duration: isFinite(dur) ? Math.max(0, Math.min(120, dur)) : 3
  };
}
function mechanismMuroSegs(dir, x, y, len, ox, oy) {
  var list = [];
  for (var i = 0; i < len; i++) list.push(dir === "h" ? { dir: "h", x: x + ox + i, yEdge: y + oy } : { dir: "v", xEdge: x + ox, y: y + oy + i });
  return list;
}
function mechanismMuroInBounds(e) {
  return e.dir === "h" ? e.x >= 0 && e.x < COLS && e.yEdge >= 0 && e.yEdge <= ROWS : e.xEdge >= 0 && e.xEdge <= COLS && e.y >= 0 && e.y < ROWS;
}
function mechanismMuroClamp(cfg) {
  var len = Math.max(1, Math.min(cfg.dir === "h" ? COLS : ROWS, cfg.len));
  function c(p) {
    return cfg.dir === "h" ? { x: Math.max(0, Math.min(COLS - len, Math.round(p.x))), y: Math.max(0, Math.min(ROWS, Math.round(p.y))) } : { x: Math.max(0, Math.min(COLS, Math.round(p.x))), y: Math.max(0, Math.min(ROWS - len, Math.round(p.y))) };
  }
  return { dir: cfg.dir, len: len, origin: c(cfg.origin), dest: c(cfg.dest) };
}
function mechanismMuroPoints(dir, x, y, len, shiftX, shiftY) {
  var sx = shiftX || 0, sy = shiftY || 0;
  return dir === "h" ? { a: { x: (x + sx) * CELL, y: (y + sy) * CELL }, b: { x: (x + sx + len) * CELL, y: (y + sy) * CELL } } : { a: { x: (x + sx) * CELL, y: (y + sy) * CELL }, b: { x: (x + sx) * CELL, y: (y + sy + len) * CELL } };
}
function mechanismMuroMid(dir, x, y, len) {
  var p = mechanismMuroPoints(dir, x, y, len);
  return { x: (p.a.x + p.b.x) / 2, y: (p.a.y + p.b.y) / 2 };
}
// Trecho contínuo de muro (mesma linha, segmentos vizinhos) sob o ponteiro: seleciona o muro todo.
function mechanismMuroRunAt(world) {
  // Testa a linha horizontal e a vertical mais próximas e usa a mais próxima que tenha muro (ajuda perto das pontas).
  var gx = world.x / CELL, gy = world.y / CELL;
  var cand = [
    { dir: "h", x: Math.floor(gx), yEdge: Math.round(gy), dist: Math.abs(world.y - Math.round(gy) * CELL) },
    { dir: "v", xEdge: Math.round(gx), y: Math.floor(gy), dist: Math.abs(world.x - Math.round(gx) * CELL) }
  ].filter(function(c) { return c.dist <= CELL * .42 && mechanismMuroInBounds(c) && getEdgeVal(c); }).sort(function(a, b) { return a.dist - b.dist; });
  if (!cand.length) return null;
  var e = cand[0];
  if (e.dir === "h") {
    var x0 = e.x, x1 = e.x;
    while (x0 - 1 >= 0 && getEdgeVal({ dir: "h", x: x0 - 1, yEdge: e.yEdge })) x0--;
    while (x1 + 1 < COLS && getEdgeVal({ dir: "h", x: x1 + 1, yEdge: e.yEdge })) x1++;
    return { dir: "h", x: x0, y: e.yEdge, len: x1 - x0 + 1 };
  }
  var y0 = e.y, y1 = e.y;
  while (y0 - 1 >= 0 && getEdgeVal({ dir: "v", xEdge: e.xEdge, y: y0 - 1 })) y0--;
  while (y1 + 1 < ROWS && getEdgeVal({ dir: "v", xEdge: e.xEdge, y: y1 + 1 })) y1++;
  return { dir: "v", x: e.xEdge, y: y0, len: y1 - y0 + 1 };
}
// Destino livre? Cada segmento precisa estar no mapa e sem outro muro (exceto o próprio muro na origem).
function mechanismMuroDestValid(dir, len, origin, dest) {
  var own = {};
  function key(e) { return e.dir === "h" ? "h" + e.x + "," + e.yEdge : "v" + e.xEdge + "," + e.y; }
  mechanismMuroSegs(dir, origin.x, origin.y, len, 0, 0).forEach(function(e) { own[key(e)] = true; });
  return mechanismMuroSegs(dir, dest.x, dest.y, len, 0, 0).every(function(e) { return mechanismMuroInBounds(e) && (!getEdgeVal(e) || own[key(e)]); });
}
// Posição escolhida no mapa -> muro. key "wall": escolhe o muro inteiro sob o ponteiro; "target": centraliza o muro no ponteiro.
function mechanismMuroDragResult(cfg, key, world) {
  var dir = cfg.dir, len = cfg.len, o = { x: cfg.origin.x, y: cfg.origin.y }, d = { x: cfg.dest.x, y: cfg.dest.y };
  if (key === "wall") {
    var run = mechanismMuroRunAt(world);
    if (!run) return mechanismMuroClamp(cfg);
    var delta = { x: d.x - o.x, y: d.y - o.y };
    dir = run.dir; len = run.len; o = { x: run.x, y: run.y };
    d = { x: o.x + delta.x, y: o.y + delta.y };
  } else {
    var along = (dir === "h" ? world.x : world.y) / CELL - len / 2, across = (dir === "h" ? world.y : world.x) / CELL;
    d = dir === "h" ? { x: Math.round(along), y: Math.round(across) } : { x: Math.round(across), y: Math.round(along) };
  }
  return mechanismMuroClamp({ dir: dir, len: len, origin: o, dest: d });
}
function mechanismHiddenCell(x, y) {
  if (!mechanismAnims.length) return false;
  for (var i = 0; i < mechanismAnims.length; i++) { var a = mechanismAnims[i]; if (a.kind === "parede" && a.cell.x === x && a.cell.y === y) return true; }
  return false;
}
function mechanismEdgeHidden(edge) {
  if (!mechanismAnims.length || !edge || edge.custom) return false;
  for (var i = 0; i < mechanismAnims.length; i++) {
    var a = mechanismAnims[i];
    if (a.kind !== "muro" || a.dir !== edge.dir) continue;
    for (var j = 0; j < a.segs.length; j++) {
      var s = a.segs[j];
      if (edge.dir === "h" ? s.x === edge.x && s.yEdge === edge.yEdge : s.xEdge === edge.xEdge && s.y === edge.y) return true;
    }
  }
  return false;
}
function mechanismEase(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function mechanismPushTokensFrom(cell) {
  (state.tokens || []).forEach(function(other) {
    if (!other || other.morto || other.x !== cell.x || other.y !== cell.y) return;
    var free = mechanismFindFreeCell(cell.x, cell.y, 3, other);
    if (free) { other.x = free.x; other.y = free.y; }
  });
}
function mechanismMoveWall(trap, token, instant) {
  if (!trap) return "";
  if (trap.wallMoving && mechanismAnims.some(function(a) { return a.trap === trap; })) return "";
  trap.wallMoving = false;
  var cfg = mechanismWallConfig(trap);
  return cfg.kind === "muro" ? mechanismMoveMuro(trap, cfg, instant) : mechanismMoveTile(trap, cfg, instant);
}
function mechanismMoveTile(trap, cfg, instant) {
  var atOrigin = !trap.wallMoved, from = atOrigin ? cfg.origin : cfg.dest, to = atOrigin ? cfg.dest : cfg.origin;
  if (from.x === to.x && from.y === to.y) return "Nada se move: o destino é o mesmo tile da parede.";
  if (!Array.isArray(state.walls) || state.walls.length !== COLS * ROWS) state.walls = makeGrid(0);
  if (!Array.isArray(state.wallMeta) || state.wallMeta.length !== COLS * ROWS) state.wallMeta = makeArr(COLS * ROWS, null);
  var fi = idx(from.x, from.y);
  if (!state.walls[fi]) return "O mecanismo range, mas a parede que deveria se mover não está mais lá.";
  var steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) * 2, blocked = false;
  for (var s = 1; s <= steps; s++) {
    var cxp = Math.round(from.x + (to.x - from.x) * s / steps), cyp = Math.round(from.y + (to.y - from.y) * s / steps);
    if (!(cxp === from.x && cyp === from.y) && state.walls[idx(cxp, cyp)]) blocked = true;
  }
  if (blocked) return "O mecanismo range, mas o caminho da parede está bloqueado.";
  var meta = state.wallMeta[fi] || { kind: "trapWall", material: "pedra", ac: 17, hp: 27, maxHp: 27, threshold: 10, trapCreated: true };
  if (instant || cfg.duration <= 0) {
    var ti = idx(to.x, to.y);
    state.walls[ti] = state.walls[fi]; state.wallMeta[ti] = meta;
    state.walls[fi] = 0; state.wallMeta[fi] = null;
    trap.wallMoved = !trap.wallMoved;
    mechanismPushTokensFrom(to);
    mechanismInvalidateVision();
    if (!instant) mechanismStartWallFx(from, to);
    return "";
  }
  mechanismStartAnim({ trap: trap, kind: "parede", from: from, to: to, cell: { x: from.x, y: from.y }, meta: meta, dur: cfg.duration * 1000, pos: { x: from.x, y: from.y } });
  return "";
}
function mechanismMoveMuro(trap, cfg, instant) {
  var atOrigin = !trap.wallMoved, from = atOrigin ? cfg.origin : cfg.dest, to = atOrigin ? cfg.dest : cfg.origin;
  var dx = to.x - from.x, dy = to.y - from.y;
  if (!dx && !dy) return "Nada se move: o destino é o mesmo lugar do muro.";
  var segs0 = mechanismMuroSegs(cfg.dir, from.x, from.y, cfg.len, 0, 0);
  if (segs0.some(function(e) { return !mechanismMuroInBounds(e) || !getEdgeVal(e); })) return "O mecanismo range, mas o muro que deveria se mover não está mais lá.";
  var own = {};
  segs0.forEach(function(e) { own[e.dir + ":" + (e.dir === "h" ? e.x + "," + e.yEdge : e.xEdge + "," + e.y)] = true; });
  var steps = Math.max(Math.abs(dx), Math.abs(dy)) * 2;
  for (var s = 1; s <= steps; s++) {
    var ox = Math.round(dx * s / steps), oy = Math.round(dy * s / steps);
    var bad = mechanismMuroSegs(cfg.dir, from.x, from.y, cfg.len, ox, oy).some(function(e) {
      return !mechanismMuroInBounds(e) || getEdgeVal(e) && !own[e.dir + ":" + (e.dir === "h" ? e.x + "," + e.yEdge : e.xEdge + "," + e.y)];
    });
    if (bad) return "O mecanismo range, mas o caminho do muro está bloqueado.";
  }
  var items = segs0.map(function(e) { return { val: getEdgeVal(e), meta: getEdgeMeta(e) }; });
  var anim = { trap: trap, kind: "muro", dir: cfg.dir, len: cfg.len, from: from, to: to, items: items, segs: segs0, ox: 0, oy: 0, shift: { x: 0, y: 0 }, dur: cfg.duration * 1000 };
  if (instant || cfg.duration <= 0) {
    mechanismMuroPlace(anim, dx, dy);
    trap.wallMoved = !trap.wallMoved;
    mechanismInvalidateVision();
    if (!instant) mechanismStartWallFx(from, to);
    return "";
  }
  mechanismStartAnim(anim);
  return "";
}
function mechanismMuroPlace(anim, ox, oy) {
  anim.segs.forEach(function(e) { setEdgeVal(e, 0); setEdgeMeta(e, null); });
  anim.segs = mechanismMuroSegs(anim.dir, anim.from.x, anim.from.y, anim.len, ox, oy);
  anim.segs.forEach(function(e, i) { setEdgeVal(e, anim.items[i].val); setEdgeMeta(e, anim.items[i].meta); });
  anim.ox = ox; anim.oy = oy;
}
function mechanismStartAnim(anim) {
  anim.t0 = performance.now();
  anim.trap.wallMoving = true;
  mechanismAnims.push(anim);
  if (mechanismAnimRunning) return;
  mechanismAnimRunning = true;
  (function tick() {
    mechanismAnimsStep();
    if (mechanismAnims.length) requestAnimationFrame(tick);
    else mechanismAnimRunning = false;
  })();
}
function mechanismAnimsStep() {
  var now = performance.now(), changed = false, finished = [];
  mechanismAnims.slice().forEach(function(a) {
    if (a.kind === "custom" || a.kind === "group") return;
    var t = a.dur > 0 ? Math.min(1, (now - a.t0) / a.dur) : 1, e = t >= 1 ? 1 : mechanismEase(t);
    if (a.kind === "parede") {
      a.pos = { x: a.from.x + (a.to.x - a.from.x) * e, y: a.from.y + (a.to.y - a.from.y) * e };
      var nx = t >= 1 ? a.to.x : Math.round(a.pos.x), ny = t >= 1 ? a.to.y : Math.round(a.pos.y);
      if (nx !== a.cell.x || ny !== a.cell.y) {
        var oi = idx(a.cell.x, a.cell.y), ni = idx(nx, ny);
        state.walls[oi] = 0; state.wallMeta[oi] = null;
        state.walls[ni] = 1; state.wallMeta[ni] = a.meta;
        a.cell = { x: nx, y: ny };
        mechanismPushTokensFrom(a.cell);
        changed = true;
      }
    } else {
      var dx = a.to.x - a.from.x, dy = a.to.y - a.from.y;
      a.shift = { x: dx * e, y: dy * e };
      var ox = t >= 1 ? dx : Math.round(a.shift.x), oy = t >= 1 ? dy : Math.round(a.shift.y);
      if (ox !== a.ox || oy !== a.oy) { mechanismMuroPlace(a, ox, oy); changed = true; }
    }
    if (t >= 1) finished.push(a);
  });
  if (changed) mechanismInvalidateVision();
  if (finished.length) {
    finished.forEach(function(a) {
      mechanismAnims.splice(mechanismAnims.indexOf(a), 1);
      a.trap.wallMoved = !a.trap.wallMoved;
      a.trap.wallMoving = false;
    });
    mechanismInvalidateVision();
    save();
  }
  draw();
}
function mechanismDrawAnims() {
  mechanismAnims.forEach(function(a) {
    if (a.kind === "custom" || a.kind === "group") return;
    cx.save();
    if (a.kind === "parede") {
      var px = a.pos.x * CELL, py = a.pos.y * CELL, material = structMaterialKey(a.meta && a.meta.material, "pedra");
      var pass = typeof structWallPass === "function" ? structWallPass() : 0;
      cx.translate(px - pass, py - pass);
      cx.fillStyle = typeof structPattern === "function" && structPattern(material) || "#777";
      cx.fillRect(0, 0, CELL + pass * 2, CELL + pass * 2);
      cx.fillStyle = "rgba(255,255,255,.22)"; cx.fillRect(0, 0, CELL + pass * 2, Math.max(1.2, CELL * .07));
      cx.fillStyle = "rgba(0,0,0,.35)"; cx.fillRect(0, CELL + pass * 2 - Math.max(1.2, CELL * .07), CELL + pass * 2, Math.max(1.2, CELL * .07));
      cx.strokeStyle = "rgba(10,8,6,.85)"; cx.lineWidth = Math.max(1, 1.6 / zoom); cx.strokeRect(0, 0, CELL + pass * 2, CELL + pass * 2);
    } else {
      var pts = mechanismMuroPoints(a.dir, a.from.x, a.from.y, a.len, a.shift.x, a.shift.y), thick = CELL * .2, outline = Math.max(.9, 1.4 / zoom);
      var first = a.items[0], material2 = typeof structMaterialForEdge === "function" ? structMaterialForEdge(first.val, first.meta || {}) : "pedra";
      var w = a.dir === "h" ? pts.b.x - pts.a.x : thick, h = a.dir === "h" ? thick : pts.b.y - pts.a.y;
      var rx = a.dir === "h" ? pts.a.x : pts.a.x - thick / 2, ry = a.dir === "h" ? pts.a.y - thick / 2 : pts.a.y;
      cx.fillStyle = "rgba(10,8,6,.92)"; cx.fillRect(rx - outline, ry - outline, w + outline * 2, h + outline * 2);
      cx.translate(rx, ry);
      cx.fillStyle = typeof structPattern === "function" && structPattern(material2) || "#777";
      cx.fillRect(0, 0, w, h);
      cx.fillStyle = "rgba(255,255,255,.14)"; cx.fillRect(0, 0, w, Math.max(.7, thick * .1));
    }
    cx.restore();
  });
}
var mechanismChainDepth = 0;
function mechanismRunChain(source, token, fromX, fromY) {
  if (!source || mechanismChainDepth >= 4) return;
  mechanismChainDepth++;
  try {
    mechanismEnsureState().slice().forEach(function(item) {
      if (item && item !== source && item.active && item.trigger === "chain" && item.chainFrom === source.id) mechanismActivate(item, token, fromX, fromY);
    });
  } finally { mechanismChainDepth--; }
}
function mechanismSeesCell(px, py, cell) {
  if (!isCellWall(cell.x, cell.y)) return hasLOS(px, py, cell.x, cell.y);
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function(d) {
    var nx = cell.x + d[0], ny = cell.y + d[1];
    return nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && !isCellWall(nx, ny) && hasLOS(px, py, nx, ny);
  });
}
function mechanismMuroDistanceCells(trap, gx, gy) {
  var cfg = mechanismWallConfig(trap), p = trap.wallMoved ? cfg.dest : cfg.origin, pts = mechanismMuroPoints(cfg.dir, p.x, p.y, cfg.len);
  var ax = pts.a.x / CELL, ay = pts.a.y / CELL, bx = pts.b.x / CELL, by = pts.b.y / CELL, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  var t = l2 ? Math.max(0, Math.min(1, ((gx - ax) * dx + (gy - ay) * dy) / l2)) : 0;
  return Math.sqrt(Math.pow(gx - (ax + dx * t), 2) + Math.pow(gy - (ay + dy * t), 2));
}
// Alavanca no muro: devolve o mecanismo e o segmento clicado (modo jogador)
function mechanismMuroLeverAt(world) {
  var best = null, bestD = CELL * .3;
  mechanismEnsureState().forEach(function(trap) {
    if (!trap || trap.type !== "movingWall" || trap.wallKind !== "muro" || trap.trigger !== "wall" || !trap.active || !(trap.discovered || !trap.hidden)) return;
    var cfg = mechanismWallConfig(trap), p = trap.wallMoved ? cfg.dest : cfg.origin;
    mechanismMuroSegs(cfg.dir, p.x, p.y, cfg.len, 0, 0).forEach(function(e) {
      var ends = mechanismEdgeEndpoints(e), dx = ends.b.x - ends.a.x, dy = ends.b.y - ends.a.y, l2 = dx * dx + dy * dy;
      var t = l2 ? Math.max(0, Math.min(1, ((world.x - ends.a.x) * dx + (world.y - ends.a.y) * dy) / l2)) : 0;
      var d = Math.sqrt(Math.pow(world.x - (ends.a.x + dx * t), 2) + Math.pow(world.y - (ends.a.y + dy * t), 2));
      if (d < bestD) { bestD = d; best = { trap: trap, edge: e }; }
    });
  });
  return best;
}
function mechanismInteractNearby(player, lines) {
  if (!player || player.morto || isHexMap()) return 0;
  var count = 0;
  mechanismEnsureState().slice().forEach(function(trap) {
    if (!trap || !trap.active || !(trap.discovered || !trap.hidden)) return;
    if (trap.trigger !== "interact" && trap.trigger !== "wall") return;
    var cell = mechanismTrapPosition(trap).cell;
    var isMuro = trap.type === "movingWall" && (trap.wallKind === "muro" || !!trap.wallGroup);
    if (isMuro && trap.trigger === "wall") { if (mechanismMuroDistanceCells(trap, player.x + .5, player.y + .5) > 1.6) return; }
    else {
      if (Math.max(Math.abs(cell.x - player.x), Math.abs(cell.y - player.y)) > 1) return;
      if (trap.trigger === "wall" && !isCellWall(cell.x, cell.y)) return;
    }
    if (trap.trigger === "interact") {
      var lp = mechanismTrapPosition(trap);
      fxAmbiente("alavanca", lp.x, lp.y, { seed: 5 }, 0);
    }
    mechanismActivate(trap, player, player.x, player.y);
    count++;
    if (lines) lines.push("Você aciona: " + (trap.name || (MECHANISM_TYPES[trap.type] || MECHANISM_TYPES.pit).label) + ".");
  });
  return count;
}
function mechanismActivate(trap, token, fromX, fromY) {
  if (!trap || !token || !trap.active) return { stop: false };
  if (trap.type === "movingWall" && trap.wallMoving && mechanismAnims.some(function(a) { return a.trap === trap; })) return { stop: false };
  var type = trap.type, message = trap.message || "";
  var dx = Number(token.x) - Number(fromX), dy = Number(token.y) - Number(fromY);
  var damage = 0, stop = false;
  if (trap.once !== false) trap.active = false;
  trap.triggered = true;
  trap.triggerCount = (Number(trap.triggerCount) || 0) + 1;
  trap.lastTriggeredAt = Date.now();
  trap.discovered = true;
  fxArmadilha(trap, token);
  if (type === "lethal") {
    token.hp = 0; token.hpMax = Number(token.hpMax) || mechanismGetMaxHp(token); token.morto = true; token.inconsciente = false;
    message = message || (trap.name || "A armadilha") + " consome a vítima instantaneamente!";
    stop = true;
  } else if (["pit", "spikePit", "ceiling", "trappedDoor", "poisonNeedle", "projectile", "falseFloor", "slidingBlock", "heavingFloor", "rollingStone", "crusher", "electricDoor", "bloodTrap", "cursedTreasure"].indexOf(type) >= 0) {
    var damageTypeDefault = ["spikePit", "poisonNeedle", "projectile"].indexOf(type) >= 0 ? "perfurante" : type === "electricDoor" ? "eletrico" : type === "bloodTrap" || type === "cursedTreasure" ? "necrotico" : "contundente";
    var defaultDamage = mechanismDefaultDamage(type);
    damage += mechanismDamageToken(token, trap.damage || defaultDamage, damageTypeDefault, trap.name);
    if (type === "spikePit" || type === "poisonNeedle" || (type === "projectile" && trap.poisoned)) damage += mechanismDamageToken(token, trap.poisonDamage || "4d10", "venenoso", trap.name);
    if (type === "bloodTrap") mechanismAddCondition(token, "envenenado", "Sangue amaldiçoado", "armadilha:" + trap.id);
    if (type === "electricDoor") mechanismAddCondition(token, "atordoado", "Choque elétrico", "armadilha:" + trap.id);
    if (type === "cursedTreasure") mechanismAddCondition(token, "amedrontado", "Maldição do tesouro", "armadilha:" + trap.id);
    if (type === "pit" || type === "spikePit") {
      trap.opened = true;
      mechanismAddCondition(token, "caido", "Caiu no fosso", "armadilha:" + trap.id);
      stop = true;
    }
    if (type === "slidingBlock") {
      var bx = token.x + (dx || 1), by = token.y + (dy || 0);
      if (!mechanismPlaceWall(bx, by)) mechanismPlaceWall(fromX, fromY);
    }
    if (type === "falseFloor" || type === "heavingFloor") {
      var moved = mechanismFindFreeCell(token.x, token.y, type === "heavingFloor" ? 3 : 2, token);
      if (moved) { token.x = moved.x; token.y = moved.y; stop = true; }
      mechanismAddCondition(token, "caido", "Derrubado pelo piso móvel", "armadilha:" + trap.id);
    }
    if (type === "rollingStone") {
      var pushX = token.x + Math.sign(dx || 1), pushY = token.y + Math.sign(dy || 0);
      var pushed = mechanismFindFreeCell(pushX, pushY, 2, token);
      if (pushed) { token.x = pushed.x; token.y = pushed.y; }
      mechanismAddCondition(token, "caido", "Derrubado pela pedra rolante", "armadilha:" + trap.id);
      stop = true;
    }
    if (type === "crusher") {
      mechanismAddCondition(token, "atordoado", "Esmagado pelo bloco", "armadilha:" + trap.id);
      if (Number.isFinite(Number(fromX)) && Number.isFinite(Number(fromY))) mechanismPlaceWall(fromX, fromY);
      stop = true;
    }
    message = message || (trap.name || "A armadilha") + " foi acionada! " + damage + " de dano.";
  } else if (type === "rearWall" || type === "oneWay") {
    var wallX = Number(fromX), wallY = Number(fromY);
    if (!Number.isFinite(wallX) || !Number.isFinite(wallY) || (wallX === Number(token.x) && wallY === Number(token.y))) {
      if (Number.isFinite(Number(token.lastMoveFromX)) && Number.isFinite(Number(token.lastMoveFromY))) {
        wallX = Number(token.lastMoveFromX); wallY = Number(token.lastMoveFromY);
      } else { wallX = Number(token.x) - 1; wallY = Number(token.y); }
    }
    var placed = mechanismPlaceWall(wallX, wallY);
    message = message || (placed ? "Uma parede de pedra despenca atrás de você, fechando a passagem!" : "O mecanismo foi acionado, mas não havia espaço livre para a parede surgir.");
  } else if (type === "poisonGas" || type === "fearGas") {
    var area = mechanismApplyArea(trap, token, type);
    message = message || (type === "poisonGas" ? "Uma nuvem de gás venenoso se espalha e afeta " : "Uma nuvem de gás do medo se espalha e afeta ") + area.affected + " criatura(s)." + (area.damage ? " Dano total: " + area.damage + "." : "");
  } else if (type === "mist") {
    mechanismAddCondition(token, "amedrontado", "Névoa desorientadora", "armadilha:" + trap.id);
    var mistDestination = mechanismFindFreeCell(token.x, token.y, 5, token);
    if (mistDestination) { token.x = mistDestination.x; token.y = mistDestination.y; }
    message = message || "A névoa dourada e prateada desorienta você e altera sua posição!";
    stop = true;
  } else if (type === "teleport" || type === "magicArch" || type === "phaseDoor" || type === "upwardLift") {
    var tx = Math.max(0, Math.min(COLS - 1, Number(trap.targetX) || 0));
    var ty = Math.max(0, Math.min(ROWS - 1, Number(trap.targetY) || 0));
    if (isCellWall(tx, ty)) {
      var free = mechanismFindFreeCell(tx, ty, 4, token);
      if (free) { tx = free.x; ty = free.y; }
    }
    token.x = tx; token.y = ty;
    message = message || (type === "upwardLift" ? "O piso se eleva e transporta você para outra parte da masmorra!" : type === "magicArch" ? "O arco mágico se fecha em névoa e transporta você para outro ponto!" : type === "phaseDoor" ? "A porta de fase se fecha atrás de você e só permite a passagem em um sentido!" : "A passagem enganosa transporta você para outro ponto da masmorra!");
    stop = true;
  } else if (type === "remoteWall") {
    var rx = Math.max(0, Math.min(COLS - 1, Number(trap.targetX) || 0));
    var ry = Math.max(0, Math.min(ROWS - 1, Number(trap.targetY) || 0));
    if (rx !== token.x || ry !== token.y) {
      if (!Array.isArray(state.walls) || state.walls.length !== COLS * ROWS) state.walls = makeGrid(0);
      state.walls[idx(rx, ry)] = state.walls[idx(rx, ry)] ? 0 : 1;
      if (state.walls[idx(rx, ry)]) {
        if (!Array.isArray(state.wallMeta) || state.wallMeta.length !== COLS * ROWS) state.wallMeta = makeArr(COLS * ROWS, null);
        state.wallMeta[idx(rx, ry)] = { kind: "trapWall", material: "pedra", ac: 17, hp: 27, maxHp: 27, threshold: 10, trapCreated: true };
      } else if (state.wallMeta) state.wallMeta[idx(rx, ry)] = null;
    }
    message = message || "O mecanismo remoto range e altera a parede em outra parte da sala.";
  } else if (type === "movingWall") {
    var wallMessage = mechanismMoveWall(trap, token);
    message = trap.message || wallMessage;
  }
  mechanismRunChain(trap, token, fromX, fromY);
  save(); draw();
  if (message) appAlertMessage("msg-armadilha-" + trap.id, message);
  return { stop: stop || !!token.morto || Number(token.hp) === 0 };
}
function mechanismTriggerAt(x, y, fromX, fromY, token) {
  if (isHexMap()) return { stop: false };
  var player = token || currentPlayer();
  if (!player || player.morto) return { stop: false };
  var traps = mechanismEnsureState(), triggered = false, stop = false;
  traps.slice().forEach(function(trap) {
    if (!trap || !trap.active || trap.trigger !== "step" || Number(trap.x) !== Number(x) || Number(trap.y) !== Number(y)) return;
    var result = mechanismActivate(trap, player, fromX, fromY);
    triggered = true; stop = stop || result.stop;
  });
  return { triggered: triggered, stop: stop };
}
function mechanismFindAt(x, y) {
  return mechanismEnsureState().find(function(trap) {
    if (!trap) return false;
    var p = trap.trigger === "wall" ? mechanismMovingWallCell(trap) : { x: Number(trap.x), y: Number(trap.y) };
    return p.x === Number(x) && p.y === Number(y);
  }) || null;
}
function mechanismEdgeKey(edge) {
  if (!edge) return null;
  if (edge.custom) {
    if (edge.custom.id != null && String(edge.custom.id)) return "custom:" + String(edge.custom.id);
    return "customxy:" + [edge.custom.x1, edge.custom.y1, edge.custom.x2, edge.custom.y2].map(Number).join(",");
  }
  if (edge.dir === "h") return "h:" + Number(edge.x) + ":" + Number(edge.yEdge);
  if (edge.dir === "v") return "v:" + Number(edge.xEdge) + ":" + Number(edge.y);
  return null;
}
function mechanismResolveEdgeKey(key) {
  if (!key) return null;
  var parts = String(key).split(":");
  if (parts[0] === "custom") {
    var item = (state.customEdges || []).find(function(edge) { return String(edge.id || "") === parts.slice(1).join(":"); });
    return item ? { dir: "custom", custom: item } : null;
  }
  if (parts[0] === "customxy") {
    var coords = parts.slice(1).join(":").split(",").map(Number);
    var legacyItem = (state.customEdges || []).find(function(edge) {
      return [edge.x1, edge.y1, edge.x2, edge.y2].every(function(value, index) { return Number(value) === coords[index]; }) ||
        [edge.x2, edge.y2, edge.x1, edge.y1].every(function(value, index) { return Number(value) === coords[index]; });
    });
    return legacyItem ? { dir: "custom", custom: legacyItem } : null;
  }
  if (parts[0] === "h") return { dir: "h", x: Number(parts[1]), yEdge: Number(parts[2]) };
  if (parts[0] === "v") return { dir: "v", xEdge: Number(parts[1]), y: Number(parts[2]) };
  return null;
}
function mechanismEdgeMidpoint(edge) {
  if (!edge) return null;
  if (edge.custom) return { x: (Number(edge.custom.x1) + Number(edge.custom.x2)) / 2, y: (Number(edge.custom.y1) + Number(edge.custom.y2)) / 2 };
  if (edge.dir === "h") return { x: (Number(edge.x) + .5) * CELL, y: Number(edge.yEdge) * CELL };
  return { x: Number(edge.xEdge) * CELL, y: (Number(edge.y) + .5) * CELL };
}
function mechanismTrapPosition(trap) {
  if (trap && trap.trigger === "wall") {
    var wc = mechanismMovingWallCell(trap);
    return { x: (wc.x + .5) * CELL, y: (wc.y + .5) * CELL, cell: { x: wc.x, y: wc.y } };
  }
  var edge = trap && trap.edgeKey ? mechanismResolveEdgeKey(trap.edgeKey) : null;
  if (edge) {
    var mid = mechanismEdgeMidpoint(edge);
    if (mid) return { x: mid.x, y: mid.y, cell: worldToCell(mid.x, mid.y) };
  }
  return { x: (Number(trap.x) + .5) * CELL, y: (Number(trap.y) + .5) * CELL, cell: { x: Number(trap.x), y: Number(trap.y) } };
}
function mechanismEdgeAt(worldX, worldY) {
  var tolerance = Math.max(8 / zoom, CELL * .18);
  var edge = customEdgeAt(worldX, worldY, tolerance);
  if (!edge) {
    var gx = worldX / CELL, gy = worldY / CELL;
    var near = Math.min(Math.abs(gx - Math.round(gx)), Math.abs(gy - Math.round(gy))) * CELL;
    if (near <= tolerance) edge = nearestEdge(worldX, worldY);
  }
  return edge && isDoorEdge(getEdgeVal(edge)) ? edge : null;
}
function mechanismDoorIsOpen(edge) {
  if (!edge) return false;
  var value = getEdgeVal(edge), meta = getEdgeMeta(edge) || {};
  return value === EDGE_DOOR_O || value === EDGE_SECRET_DOOR_O || ((value === EDGE_LOCKED_DOOR || value === EDGE_JAMMED_DOOR) && !!meta.open);
}
function mechanismTriggerDoor(edge) {
  var key = mechanismEdgeKey(edge), player = currentPlayer();
  if (!key || !player || player.morto) return false;
  var triggered = false, stop = false;
  mechanismEnsureState().slice().forEach(function(trap) {
    if (!trap || !trap.active || trap.edgeKey !== key || trap.trigger !== "door") return;
    var result = mechanismActivate(trap, player, Number(player.lastMoveFromX), Number(player.lastMoveFromY));
    triggered = true; stop = stop || result.stop;
  });
  return triggered && stop;
}
function mechanismDisarmAt(trap, token) {
  if (!trap || !trap.active) return "inactive";
  var rawChoice = appPromptMessage("mechanism-action", (trap.name || "Armadilha") + "\n1 = Tentar desarmar\n2 = Acionar mecanismo\n3 = Ignorar", "1");
  if (rawChoice == null) return "cancelled";
  var choice = String(rawChoice).trim();
  if (choice === "1") {
    var dc = Math.max(1, Math.min(40, Number(trap.dcDisarm) || 15));
    var roll = numberPrompt("Teste de Destreza (Prestidigitação/Ferramentas de Ladrão) — CD " + dc + ". Informe o total:", dc, 0, 60);
    if (roll == null) return "cancelled";
    if (roll >= dc) {
      trap.active = false; trap.disarmed = true; trap.discovered = true;
      var dp = mechanismTrapPosition(trap);
      fxAmbiente("desarmar", dp.x, dp.y, { sucesso: true, seed: 9 }, 0);
      save(); draw(); appAlertMessage("mechanism-disarmed", "Sucesso! Você desarmou " + (trap.name || "a armadilha") + ".");
      return "disarmed";
    }
    var fp = mechanismTrapPosition(trap);
    fxAmbiente("desarmar", fp.x, fp.y, { sucesso: false, seed: 9 }, 0);
    fxAtrasoArmadilha = 1100;
    appAlertMessage("mechanism-failed", "Falha! O mecanismo dispara.");
    mechanismActivate(trap, token, token.x, token.y);
    return "triggered";
  }
  if (choice === "2") {
    mechanismActivate(trap, token, token.x, token.y);
    return "triggered";
  }
  return "ignored";
}
function mechanismDiscoverNearby(player, radius) {
  if (!player || player.tipo !== "player" || isHexMap()) return [];
  var passive = Number(player.percepcaoPassiva);
  if (!Number.isFinite(passive) && typeof getCharacterSheetActionData === "function") {
    var sheet = getCharacterSheetActionData(); if (sheet) passive = Number(sheet.passivePerception);
  }
  if (!Number.isFinite(passive)) passive = 10;
  var found = [];
  mechanismEnsureState().forEach(function(trap) {
    if (!trap || !trap.active || !trap.hidden || trap.discovered) return;
    var pos = mechanismTrapPosition(trap), targetCell = pos.cell;
    var distance = Math.max(Math.abs(Number(targetCell.x) - Number(player.x)), Math.abs(Number(targetCell.y) - Number(player.y)));
    if (distance > radius || !mechanismSeesCell(player.x, player.y, targetCell) || passive < Number(trap.dcDetection || 15)) return;
    trap.discovered = true; found.push(trap.name || (MECHANISM_TYPES[trap.type] || MECHANISM_TYPES.pit).label);
    fxAmbiente("busca", pos.x, pos.y, { sucesso: true, seed: 4 }, 0);
  });
  if (found.length) {
    save(); draw();
    appAlertMessage("mechanism-found", "Você percebe sinais de perigo: " + found.join(", ") + ".");
  }
  return found;
}
function mechanismSearchAt(cell) {
  var roll = numberPrompt("Busca ativa — Sabedoria (Percepção) para encontrar armadilhas:", 15, 0, 60);
  if (roll == null) return;
  var found = [];
  mechanismEnsureState().forEach(function(trap) {
    if (!trap || !trap.active || !trap.hidden || trap.discovered) return;
    var targetCell = mechanismTrapPosition(trap).cell;
    var distance = Math.max(Math.abs(Number(targetCell.x) - cell.x), Math.abs(Number(targetCell.y) - cell.y));
    if (distance <= 3 && mechanismSeesCell(cell.x, cell.y, targetCell) && roll >= Number(trap.dcDetection || 15)) { trap.discovered = true; found.push(trap.name || (MECHANISM_TYPES[trap.type] || MECHANISM_TYPES.pit).label); }
  });
  var sp = cellCenter(cell.x, cell.y);
  fxAmbiente("busca", sp.x, sp.y, { sucesso: found.length > 0, seed: 4 }, 0);
  save(); draw();
  appAlertMessage("mechanism-search", found.length ? "Armadilhas encontradas: " + found.join(", ") + "." : "Você não encontrou armadilhas nesta área.");
}
function mechanismInstallStyles() {
  if (!R || R.querySelector("#mp-mechanism-style")) return;
  var style = document.createElement("style"); style.id = "mp-mechanism-style";
  style.textContent = "#mp-root .mp-mechanism-overlay{position:absolute;inset:0;z-index:160;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;background:rgba(0,0,0,.78)}#mp-root .mp-mechanism-dialog{width:min(560px,96vw);max-height:92%;overflow:auto;box-sizing:border-box;padding:16px;border:1px solid #626b79;border-radius:12px;background:#171b22;color:#f3f5f8;box-shadow:0 14px 50px #000}#mp-root .mp-mechanism-dialog h3{margin:0 0 6px;font-size:18px}#mp-root .mp-mechanism-dialog p{margin:0 0 12px;color:#b8c1cf;font-size:12px;line-height:1.45}#mp-root .mp-mechanism-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}#mp-root .mp-mechanism-field{display:flex;flex-direction:column;gap:4px;min-width:0;color:#d8deea;font-size:12px}#mp-root .mp-mechanism-field.full{grid-column:1/-1}#mp-root .mp-mechanism-field input,#mp-root .mp-mechanism-field select,#mp-root .mp-mechanism-field textarea{width:100%;box-sizing:border-box;padding:8px;border:1px solid #596271;border-radius:6px;background:#242a34;color:#fff;font:inherit}#mp-root .mp-mechanism-field textarea{min-height:58px;resize:vertical}#mp-root .mp-mechanism-check{display:flex;align-items:center;gap:7px;padding:7px 8px;border:1px solid #414957;border-radius:7px;color:#d9deea;font-size:12px}#mp-root .mp-mechanism-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid #3b424e}#mp-root .mp-mechanism-actions button{min-height:36px;padding:7px 12px;border:1px solid #525d6b;border-radius:7px;background:#303846;color:#fff;cursor:pointer}#mp-root .mp-mechanism-actions .primary{background:#185b79;border-color:#3484a5}#mp-root .mp-mechanism-actions .danger{background:#702b35;border-color:#9b424b}#mp-root .mp-mechanism-note{margin-top:10px;color:#aab4c3;font-size:11px}#mp-root .mp-mech-pos{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#mp-root .mp-mech-pos input{flex:1 1 70px;min-width:60px}#mp-root .mp-mech-pos select{flex:1 1 140px}#mp-root .mp-mech-pos button{flex:0 0 auto;min-height:34px;padding:6px 10px;border:1px solid #3484a5;border-radius:7px;background:#185b79;color:#fff;cursor:pointer}#mp-root .mp-mech-status{flex:1 1 160px;color:#d8deea;font-size:12px}#mp-root .mp-mechanism-field small{color:#97a3b6;font-size:11px}#mp-root .mp-mech-checks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#mp-root .mp-mech-pick-banner{position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:170;display:flex;gap:10px;align-items:center;max-width:94%;padding:10px 14px;border:1px solid #3484a5;border-radius:10px;background:rgba(10,30,42,.96);color:#fff;font-size:13px;box-shadow:0 6px 24px #000}#mp-root .mp-mech-pick-banner button{padding:6px 10px;border:1px solid #9b424b;border-radius:7px;background:#702b35;color:#fff;cursor:pointer}@media(max-width:520px){#mp-root .mp-mechanism-grid{grid-template-columns:1fr}#mp-root .mp-mech-checks{grid-template-columns:1fr}}";
  R.querySelector("#mp-root").appendChild(style);
}
/* ===== Especificação por tipo: quais campos e quais indicações visuais fazem sentido ===== */
var MECHANISM_SPECS = {
  lethal: { fields: [], help: "Mata a vítima na hora, sem teste." },
  trappedDoor: { fields: ["damage"], help: "Feita para o gatilho “abrir porta”: vincule a porta no mapa." },
  pit: { fields: ["damage"], help: "O piso do tile cede: dano de queda e o fosso fica aberto." },
  spikePit: { fields: ["damage", "poisonDamage"], help: "Queda com estacas: dano principal e dano de veneno." },
  ceiling: { fields: ["damage"], help: "O teto desaba sobre quem aciona." },
  slidingBlock: { fields: ["damage"], help: "Um bloco de pedra surge à frente de quem aciona e fecha o corredor." },
  rearWall: { fields: [], help: "Uma parede surge no tile que o personagem acabou de deixar." },
  poisonNeedle: { fields: ["damage", "poisonDamage"], help: "Agulha: dano pequeno e veneno." },
  projectile: { fields: ["damage", "poisonDamage", "poisoned"], help: "Dardos ou lanças disparados contra quem aciona." },
  poisonGas: { fields: ["damage", "radius"], help: "Nuvem em área: a área quadrada aparece no mapa." },
  fearGas: { fields: ["radius"], help: "Nuvem em área que deixa as criaturas amedrontadas." },
  mist: { fields: [], help: "Desorienta e desloca a vítima para um tile livre próximo." },
  teleport: { fields: ["target"], help: "Leva a vítima ao tile de destino.", targetLabel: "Destino do teletransporte" },
  magicArch: { fields: ["target"], help: "Atravessar o arco leva ao tile de destino.", targetLabel: "Destino do arco" },
  phaseDoor: { fields: ["target"], help: "Passagem de um só sentido até o destino.", targetLabel: "Destino da porta de fase" },
  upwardLift: { fields: ["target"], help: "O piso sobe e leva a vítima ao destino.", targetLabel: "Destino do elevador" },
  oneWay: { fields: [], help: "Fecha a passagem atrás do personagem." },
  remoteWall: { fields: ["target"], help: "Alterna (cria ou remove) a parede do tile indicado.", targetLabel: "Tile da parede alternada" },
  movingWall: { fields: ["wall", "target"], help: "A parede do tile atual vai para o destino (e volta se não for de uso único).", targetLabel: "Destino da parede" },
  falseFloor: { fields: ["damage"], help: "Desloca a vítima para um tile vizinho e a derruba." },
  heavingFloor: { fields: ["damage"], help: "Piso oscilante: dano e deslocamento." },
  rollingStone: { fields: ["damage"], help: "Pedra rolante: dano pesado e empurrão." },
  crusher: { fields: ["damage"], help: "Fecha o corredor atrás e esmaga quem estiver na passagem." },
  electricDoor: { fields: ["damage"], help: "Feita para o gatilho “abrir porta”: descarga elétrica." },
  bloodTrap: { fields: ["damage"], help: "Válvula que fere e envenena quem a aciona." },
  cursedTreasure: { fields: ["damage"], help: "Tocar no objeto causa dano e medo." }
};
function mechanismSpec(type) { return MECHANISM_SPECS[type] || MECHANISM_SPECS.pit; }
function mechanismHasField(type, field) { return mechanismSpec(type).fields.indexOf(field) >= 0; }
function mechanismToast(text) {
  if (typeof combatToast === "function") combatToast(text);
  else appAlertMessage("mechanism-toast", text);
}
function mechanismClampCell(c) {
  return { x: Math.max(0, Math.min(COLS - 1, Math.round(Number(c.x) || 0))), y: Math.max(0, Math.min(ROWS - 1, Math.round(Number(c.y) || 0))) };
}
function mechanismDescribeEdge(key) {
  var edge = mechanismResolveEdgeKey(key), mid = edge && mechanismEdgeMidpoint(edge);
  if (!mid) return "porta não encontrada";
  var c = worldToCell(mid.x, mid.y);
  return "porta perto de coluna " + (c.x + 1) + ", linha " + (c.y + 1);
}
function mechanismEdgeEndpoints(edge) {
  if (!edge) return null;
  if (edge.custom) return { a: { x: Number(edge.custom.x1), y: Number(edge.custom.y1) }, b: { x: Number(edge.custom.x2), y: Number(edge.custom.y2) } };
  if (edge.dir === "h") return { a: { x: edge.x * CELL, y: edge.yEdge * CELL }, b: { x: (edge.x + 1) * CELL, y: edge.yEdge * CELL } };
  return { a: { x: edge.xEdge * CELL, y: edge.y * CELL }, b: { x: edge.xEdge * CELL, y: (edge.y + 1) * CELL } };
}
function mechanismOpenNeighbors(cell, includeSelf) {
  var list = [];
  if (includeSelf && !isCellWall(cell.x, cell.y)) list.push({ x: cell.x, y: cell.y });
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d) {
    var x = cell.x + d[0], y = cell.y + d[1];
    if (x >= 0 && y >= 0 && x < COLS && y < ROWS && !isCellWall(x, y)) list.push({ x: x, y: y });
  });
  return list;
}

/* ===== Escolher posições no mapa (para o diálogo) ===== */
var mechanismPick = null, mechanismPickHover = null, mechanismSelectedId = null, mechanismDragState = null, mechanismPickKeyBound = false;
function mechanismCancelPick(closeDialog) {
  var pick = mechanismPick;
  mechanismEndPick();
  if (closeDialog && pick && pick.layer) pick.layer.remove();
}
function mechanismEndPick() {
  var pick = mechanismPick;
  mechanismPick = null;
  mechanismPickHover = null;
  var banner = R && R.querySelector("#mp-mech-pick-banner");
  if (banner) banner.remove();
  if (pick && pick.layer) pick.layer.style.display = "";
  if (cv) cv.style.cursor = "crosshair";
}
function mechanismStartPick(kind, layer, onDone, cfgFn) {
  mechanismInstallStyles();
  mechanismEndPick();
  mechanismPick = { kind: kind, layer: layer, onDone: onDone, cfgFn: cfgFn || null };
  layer.style.display = "none";
  var texts = { cell: "Clique no mapa no tile desejado.", wall: "Clique no mapa no tile da parede que vai se mover.", door: "Clique sobre a linha de uma porta.", trap: "Clique no marcador do mecanismo que vai disparar este.", edgeFrom: "Passe o mouse sobre um muro: ele é selecionado inteiro. Clique para escolher.", edgeTo: "Mova o mouse: a prévia mostra onde o muro vai ficar. Clique para confirmar." };
  var banner = document.createElement("div");
  banner.id = "mp-mech-pick-banner";
  banner.className = "mp-mech-pick-banner";
  banner.innerHTML = "<span>📍 " + (texts[kind] || texts.cell) + "</span><button type=\"button\">Cancelar</button>";
  banner.style.cssText = "position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483000;display:flex;gap:10px;align-items:center;max-width:94vw;padding:10px 14px;border:1px solid #3484a5;border-radius:10px;background:rgba(10,30,42,.97);color:#fff;font:13px sans-serif;box-shadow:0 6px 24px #000";
  banner.querySelector("button").style.cssText = "padding:7px 12px;border:1px solid #9b424b;border-radius:7px;background:#702b35;color:#fff;cursor:pointer";
  banner.querySelector("button").onclick = function() { mechanismEndPick(); };
  banner.querySelector("button").textContent = "Cancelar (Esc)";
  R.querySelector("#mp-root").appendChild(banner);
  if (cv) cv.style.cursor = "crosshair";
  if (!mechanismPickKeyBound) {
    mechanismPickKeyBound = true;
    window.addEventListener("keydown", function(ev) { if (ev.key === "Escape" && mechanismPick) { ev.preventDefault(); ev.stopPropagation(); mechanismEndPick(); } }, true);
    // Clicar em qualquer botão de ferramenta/menu enquanto escolhe cancela a escolha e fecha o diálogo.
    R.addEventListener("click", function(ev) {
      if (!mechanismPick) return;
      var btn = ev.target && ev.target.closest ? ev.target.closest("button, [data-t]") : null;
      if (!btn || btn.closest("#mp-mech-pick-banner")) return;
      mechanismCancelPick(true);
    }, true);
  }
}
function mechanismHandlePick(world, cell) {
  var pick = mechanismPick;
  if (!pick) return;
  var result = null;
  if (pick.kind === "door") {
    result = mechanismEdgeAt(world.x, world.y);
    if (!result) { mechanismToast("Clique exatamente sobre a linha de uma porta."); return; }
  } else if (pick.kind === "edgeFrom" || pick.kind === "edgeTo") {
    if (pick.kind === "edgeFrom" && !mechanismMuroRunAt(world)) { mechanismToast("Clique sobre um muro existente."); return; }
    result = { world: world };
  } else if (pick.kind === "trap") {
    result = mechanismNearestHandle(world, true);
    if (!result) { mechanismToast("Clique sobre o marcador de um mecanismo."); return; }
    result = result.trap;
  } else {
    if (cell.x < 0 || cell.y < 0 || cell.x >= COLS || cell.y >= ROWS) return;
    result = { x: cell.x, y: cell.y };
  }
  mechanismEndPick();
  pick.onDone(result);
}

/* ===== Marcadores arrastáveis (anchor = gatilho, target = destino, wall = parede móvel) ===== */
function mechanismHandles(trap) {
  var list = [];
  if (!trap) return list;
  var spec = mechanismSpec(trap.type);
  var doorEdge = trap.trigger === "door" && trap.edgeKey ? mechanismResolveEdgeKey(trap.edgeKey) : null;
  var doorMid = doorEdge ? mechanismEdgeMidpoint(doorEdge) : null;
  if (doorMid) list.push({ key: "anchor", x: doorMid.x, y: doorMid.y, door: true });
  else if (!(trap.type === "movingWall" && trap.trigger === "wall")) list.push({ key: "anchor", x: (Number(trap.x) + .5) * CELL, y: (Number(trap.y) + .5) * CELL });
  var cfgH = trap.type === "movingWall" ? mechanismWallConfig(trap) : null;
  if (cfgH && cfgH.kind === "muro" && !cfgH.custom) {
    var mc = mechanismMuroClamp(cfgH), mo = mechanismMuroMid(mc.dir, mc.origin.x, mc.origin.y, mc.len), md = mechanismMuroMid(mc.dir, mc.dest.x, mc.dest.y, mc.len);
    list.push({ key: "target", x: md.x, y: md.y });
    list.push({ key: "wall", x: mo.x, y: mo.y });
    return list;
  }
  if (spec.fields.indexOf("target") >= 0) list.push({ key: "target", x: ((Number(trap.targetX) || 0) + .5) * CELL, y: ((Number(trap.targetY) || 0) + .5) * CELL });
  if (trap.type === "movingWall") {
    var w = { x: Number(trap.wallX != null ? trap.wallX : trap.x) || 0, y: Number(trap.wallY != null ? trap.wallY : trap.y) || 0 };
    list.push({ key: "wall", x: (w.x + .5) * CELL, y: (w.y + .5) * CELL });
  }
  return list;
}
function mechanismHandlePos(trap, handle) {
  var st = mechanismDragState;
  if (st && st.trap === trap && st.key === handle.key && st.moved && st.preview) {
    if (handle.door) return { x: st.preview.x, y: st.preview.y };
    var c = mechanismClampCell(worldToCell(st.preview.x, st.preview.y));
    return { x: (c.x + .5) * CELL, y: (c.y + .5) * CELL };
  }
  return { x: handle.x, y: handle.y };
}
function mechanismNearestHandle(world, anchorOnly) {
  var best = null, bestD = Math.max(CELL * .34, 14 / zoom);
  mechanismEnsureState().forEach(function(trap) {
    mechanismHandles(trap).forEach(function(h) {
      if (anchorOnly && h.key !== "anchor") return;
      var d = Math.sqrt(Math.pow(world.x - h.x, 2) + Math.pow(world.y - h.y, 2));
      // Em empate (marcadores sobrepostos), destino e parede têm preferência sobre o gatilho.
      var weight = h.key === "anchor" ? d + 0.5 : d;
      if (weight < bestD) { bestD = weight; best = { trap: trap, handle: h }; }
    });
  });
  return best;
}
function mechanismCommitDrag(st, world) {
  var trap = st.trap;
  var cell = mechanismClampCell(worldToCell(world.x, world.y));
  if (trap.type === "movingWall" && trap.wallMoved && st.key !== "anchor") mechanismMoveWall(trap, null, true);
  if (trap.type === "movingWall" && trap.wallKind === "muro" && (st.key === "target" || st.key === "wall")) {
    var mr = mechanismMuroDragResult(mechanismWallConfig(trap), st.key, world);
    trap.muroDir = mr.dir; trap.muroLen = mr.len; trap.wallX = mr.origin.x; trap.wallY = mr.origin.y; trap.targetX = mr.dest.x; trap.targetY = mr.dest.y;
    if (trap.trigger === "wall") { var mcell = mechanismMovingWallCell(trap); trap.x = mcell.x; trap.y = mcell.y; }
    save(); draw();
    return;
  }
  if (st.key === "target") { trap.targetX = cell.x; trap.targetY = cell.y; }
  else if (st.key === "wall") {
    trap.wallX = cell.x; trap.wallY = cell.y;
    if (trap.trigger === "wall") { trap.x = cell.x; trap.y = cell.y; }
  } else if (trap.trigger === "door" && trap.edgeKey) {
    var edge = mechanismEdgeAt(world.x, world.y);
    if (edge) {
      var mid = mechanismEdgeMidpoint(edge), anchor = worldToCell(mid.x, mid.y);
      trap.edgeKey = mechanismEdgeKey(edge);
      trap.x = Math.max(0, Math.min(COLS - 1, anchor.x)); trap.y = Math.max(0, Math.min(ROWS - 1, anchor.y));
    } else mechanismToast("Para mover um gatilho de porta, solte-o sobre outra porta.");
  } else { trap.x = cell.x; trap.y = cell.y; }
  save(); draw();
}

/* ===== Diálogo de edição ===== */
function mechanismOpenEditor(cell, existing, attachedEdge) {
  mechanismInstallStyles();
  var old = existing || null;
  var escFn = typeof esc === "function" ? esc : function(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function(c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]; }); };
  var type = old && MECHANISM_TYPES[old.type] ? old.type : attachedEdge ? "trappedDoor" : "pit";
  var edgeKey = attachedEdge ? mechanismEdgeKey(attachedEdge) : old && old.edgeKey || null;
  var trigger = old ? old.trigger : attachedEdge ? "door" : "step";
  var anchorV = old ? { x: old.x, y: old.y } : { x: cell.x, y: cell.y };
  var wallV = old && old.wallX != null ? { x: old.wallX, y: old.wallY } : { x: cell.x, y: cell.y };
  var targetV = old && old.targetX != null ? { x: old.targetX, y: old.targetY } : { x: Math.min(COLS - 1, cell.x + 4), y: cell.y };
  var kindV = old && old.wallKind === "muro" ? "muro" : "parede", durV = old && old.duration != null ? old.duration : 3, lenV = old && old.muroLen ? old.muroLen : 1, dirV = old && old.muroDir === "v" ? "v" : "h";
  var groupV = mechanismLegacyToGroup(old);
  var typeOptions = Object.keys(MECHANISM_TYPES).map(function(key) { return '<option value="' + key + '"' + (type === key ? " selected" : "") + ">" + escFn(MECHANISM_TYPES[key].label) + "</option>"; }).join("");
  var triggers = [["step", "Ao pisar no tile"], ["interact", "Ao interagir com o tile (clique/Interagir)"], ["door", "Ao abrir uma porta"], ["wall", "Ao interagir com a própria parede (alavanca)"], ["chain", "Quando outro mecanismo disparar"]];
  var triggerOptions = triggers.map(function(t) { return '<option value="' + t[0] + '"' + (trigger === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join("");
  var chainOptions = mechanismEnsureState().filter(function(item) { return item && (!old || item.id !== old.id); }).map(function(item) {
    return '<option value="' + escFn(item.id) + '"' + (old && old.chainFrom === item.id ? " selected" : "") + ">" + escFn((item.name || (MECHANISM_TYPES[item.type] || MECHANISM_TYPES.pit).label) + " (" + (Number(item.x) + 1) + "," + (Number(item.y) + 1) + ")") + "</option>";
  }).join("") || '<option value="">(crie outro mecanismo antes)</option>';
  function posRow(f, label, v, pick, hint) {
    return '<div class="mp-mechanism-field full" data-f="' + f + '"><span data-role="' + f + 'Label">' + label + '</span><div class="mp-mech-pos"><input name="' + f + 'X" type="number" min="1" max="' + COLS + '" value="' + (Number(v.x) + 1) + '"><input name="' + f + 'Y" type="number" min="1" max="' + ROWS + '" value="' + (Number(v.y) + 1) + '"><button type="button" data-pick="' + pick + '" data-for="' + f + '">📍 Escolher no mapa</button></div>' + (hint ? "<small>" + hint + "</small>" : "") + "</div>";
  }
  var layer = document.createElement("div");
  layer.className = "mp-mechanism-overlay";
  layer.innerHTML = '<section class="mp-mechanism-dialog" role="dialog" aria-modal="true" aria-label="Configurar armadilha ou mecanismo">' +
    "<h3>" + (old ? "Editar mecanismo" : "Criar armadilha ou mecanismo") + "</h3>" +
    '<p data-role="help"></p><form id="mp-mechanism-form"><div class="mp-mechanism-grid">' +
    '<label class="mp-mechanism-field full">Nome<input name="name" maxlength="60" value="' + escFn(old && old.name || MECHANISM_TYPES[type].label) + '"></label>' +
    '<label class="mp-mechanism-field full">Tipo de mecanismo<select name="type">' + typeOptions + "</select></label>" +
    '<label class="mp-mechanism-field full">Gatilho (o que faz disparar)<select name="trigger">' + triggerOptions + "</select></label>" +
    '<div class="mp-mechanism-field full" data-f="door"><span>Porta vinculada</span><div class="mp-mech-pos"><span class="mp-mech-status" data-role="doorStatus"></span><button type="button" data-pick="door">📍 Escolher porta no mapa</button></div></div>' +
    '<div class="mp-mechanism-field full" data-f="chain"><span>Disparado pelo mecanismo</span><div class="mp-mech-pos"><select name="chainFrom">' + chainOptions + '</select><button type="button" data-pick="trap">📍 Escolher no mapa</button></div></div>' +
    posRow("anchor", "Posição do mecanismo", anchorV, "cell", "Onde o marcador fica. Também dá para arrastá-lo no mapa.") +
    '<label class="mp-mechanism-field" data-f="wallKind">Tipo de parede<select name="wallKind"><option value="parede"' + (kindV === "parede" ? " selected" : "") + '>Parede (tile inteiro)</option><option value="muro"' + (kindV === "muro" ? " selected" : "") + '>Muro (linha entre tiles)</option></select></label>' +
    '<label class="mp-mechanism-field" data-f="duration">Tempo do movimento (segundos)<input name="duration" type="number" min="0" max="120" step="0.1" value="' + escFn(durV) + '"><small>0 = instantâneo</small></label>' +
    '<input type="hidden" name="muroLen" value="' + escFn(lenV) + '">' +
    '<input type="hidden" name="wallGroup" value="' + escFn(groupV.group ? JSON.stringify(groupV.group) : "") + '">' +
    '<input type="hidden" name="wallDX" value="' + escFn(groupV.gdx) + '">' +
    '<input type="hidden" name="wallDY" value="' + escFn(groupV.gdy) + '">' +
    '<div class="mp-mechanism-field full" data-f="groupFrom"><span>Paredes e muros que se movem</span><div class="mp-mech-pos"><span class="mp-mech-status" data-role="groupFromStatus"></span><button type="button" data-pick="group">📍 Selecionar no mapa</button></div></div>' +
    '<div class="mp-mechanism-field full" data-f="groupTo"><span>Destino do conjunto</span><div class="mp-mech-pos"><span class="mp-mech-status" data-role="groupToStatus"></span><button type="button" data-pick="dest">📍 Escolher destino e ângulo</button></div></div>' +
    '<label class="mp-mechanism-field" data-f="groupAngle">Ângulo do destino (graus)<input name="wallAngle" type="number" step="1" min="-360" max="360" value="' + escFn(Math.round(groupV.gangle)) + '"><small>Gira o conjunto em torno do centro. Paredes de tile só giram de 90 em 90°.</small></label>' +
    '<input type="hidden" name="muroId" value="' + escFn(old && old.muroId || "") + '">' +
    '<input type="hidden" name="muroBase" value="' + escFn(old && old.muroBase ? JSON.stringify(old.muroBase) : "") + '">' +
    '<input type="hidden" name="muroDX" value="' + escFn(old && old.muroDX || 0) + '">' +
    '<input type="hidden" name="muroDY" value="' + escFn(old && old.muroDY || 0) + '">' +
    '<input type="hidden" name="muroDir" value="' + dirV + '">' +
    posRow("wall", "Parede que se move (tile atual)", wallV, "wall", "Precisa ser um tile de parede. Vira o marcador azul no mapa.") +
    '<div class="mp-mechanism-field full" data-f="muroFrom"><span>Muro que se move</span><div class="mp-mech-pos"><span class="mp-mech-status" data-role="muroFromStatus"></span><button type="button" data-pick="edgeFrom">📍 Escolher muro no mapa</button></div></div>' +
    '<div class="mp-mechanism-field full" data-f="muroTo"><span>Destino do muro</span><div class="mp-mech-pos"><span class="mp-mech-status" data-role="muroToStatus"></span><button type="button" data-pick="edgeTo">📍 Escolher destino no mapa</button></div></div>' +
    posRow("target", "Destino", targetV, "cell", "") +
    '<label class="mp-mechanism-field" data-f="damage">Dano principal<input name="damage" value="' + escFn(old && old.damage || mechanismDefaultDamage(type)) + '" placeholder="Ex.: 5d10"></label>' +
    '<label class="mp-mechanism-field" data-f="poisonDamage">Dano de veneno<input name="poisonDamage" value="' + escFn(old && old.poisonDamage || "4d10") + '"></label>' +
    '<label class="mp-mechanism-field" data-f="radius">Raio de efeito (tiles)<input name="radius" type="number" min="1" max="8" value="' + escFn(old && old.radius || 2) + '"></label>' +
    '<label class="mp-mechanism-field" data-f="dcDetection">CD para detectar<input name="dcDetection" type="number" min="1" max="40" value="' + escFn(old && old.dcDetection || 15) + '"></label>' +
    '<label class="mp-mechanism-field" data-f="dcDisarm">CD para desarmar<input name="dcDisarm" type="number" min="1" max="40" value="' + escFn(old && old.dcDisarm || 15) + '"></label>' +
    '<label class="mp-mechanism-field full">Texto mostrado quando dispara<textarea name="message" maxlength="240">' + escFn(old && old.message || "") + "</textarea></label>" +
    '<div class="mp-mechanism-field full mp-mech-checks"><label class="mp-mechanism-check"><input type="checkbox" name="hidden"' + (!old || old.hidden !== false ? " checked" : "") + '> Oculto para jogadores</label><label class="mp-mechanism-check"><input type="checkbox" name="once"' + (!old || old.once !== false ? " checked" : "") + '> Dispara uma única vez</label><label class="mp-mechanism-check"><input type="checkbox" name="armed"' + (!old || old.active !== false ? " checked" : "") + '> Mecanismo armado</label><label class="mp-mechanism-check" data-f="poisoned"><input type="checkbox" name="poisoned"' + (old && old.poisoned ? " checked" : "") + '> Dardos também envenenados</label></div>' +
    '</div><div class="mp-mechanism-note" data-role="note"></div>' +
    '<div class="mp-mechanism-actions">' + (old ? '<button type="button" class="danger" data-action="delete">Excluir</button>' : "") + '<button type="button" data-action="resetWall" style="display:none">↺ Restaurar parede</button><button type="button" data-action="cancel">Cancelar</button><button type="submit" class="primary">Salvar mecanismo</button></div></form></section>';
  R.querySelector("#mp-root").appendChild(layer);
  var form = layer.querySelector("#mp-mechanism-form"), hiddenTouched = !!old, damageTouched = !!old;
  var typeSelect = form.elements.type, triggerSelect = form.elements.trigger, previousType = type;
  function show(f, on) { layer.querySelectorAll('[data-f="' + f + '"]').forEach(function(el) { el.style.display = on ? "" : "none"; }); }
  function refresh() {
    var t = typeSelect.value, trg = triggerSelect.value, spec = mechanismSpec(t);
    show("damage", mechanismHasField(t, "damage"));
    show("poisonDamage", mechanismHasField(t, "poisonDamage"));
    show("radius", mechanismHasField(t, "radius"));
    show("poisoned", mechanismHasField(t, "poisoned"));
    var isMW = t === "movingWall", isMuroKind = false;
    show("target", mechanismHasField(t, "target") && !isMW);
    show("wall", false);
    show("wallKind", false);
    show("duration", isMW);
    show("groupFrom", isMW);
    show("groupTo", isMW);
    show("groupAngle", isMW);
    if (isMW) {
      var gcfg = formCfg(), nL = gcfg.group ? gcfg.group.lines.length : 0, nC = gcfg.group ? gcfg.group.cells.length : 0;
      layer.querySelector('[data-role="groupFromStatus"]').textContent = gcfg.group ? "✔ " + nL + " muro(s) e " + nC + " parede(s) selecionados" : "⚠ Nada selecionado. Use o botão e marque muros/paredes no mapa.";
      var gs = !gcfg.group ? "—" : !gcfg.gdx && !gcfg.gdy && !gcfg.gangle ? "⚠ Escolha o destino no mapa." : (function() { var ck = mechanismGroupValidate(gcfg.group, gcfg.gdx, gcfg.gdy, gcfg.gangle); return ck.error ? "⚠ " + ck.error : "✔ Desloca " + gcfg.gdx + " coluna(s) e " + gcfg.gdy + " linha(s) e gira " + Math.round(gcfg.gangle) + "°"; })();
      layer.querySelector('[data-role="groupToStatus"]').textContent = gs;
    }
    show("muroFrom", isMuroKind);
    show("muroTo", isMuroKind);
    if (isMuroKind && formCfg().custom) {
      var fcc = formCfg(), citem = mechanismCustomItem(fcc.id), cc = mechanismCustomCfg(fcc);
      function r1(v) { return Math.round(v / CELL * 10) / 10; }
      layer.querySelector('[data-role="muroFromStatus"]').textContent = citem ? "✔ Muro selecionado inteiro: de (" + r1(cc.base.x1) + ", " + r1(cc.base.y1) + ") até (" + r1(cc.base.x2) + ", " + r1(cc.base.y2) + ")" : "⚠ Esse muro não existe mais. Escolha outro no mapa.";
      layer.querySelector('[data-role="muroToStatus"]').textContent = !fcc.dx && !fcc.dy ? "⚠ Escolha o destino no mapa." : mechanismLineInBounds(cc.dest) ? "✔ Desloca " + fcc.dx + " coluna(s) e " + fcc.dy + " linha(s)" : "⚠ Destino fora do mapa";
    } else if (isMuroKind) {
      var mcfg = mechanismMuroClamp(formCfg());
      function muroText(p) { return (mcfg.dir === "h" ? "linha horizontal" : "linha vertical") + ", coluna " + (p.x + 1) + ", linha " + (p.y + 1); }
      var originOk = mechanismMuroSegs(mcfg.dir, mcfg.origin.x, mcfg.origin.y, mcfg.len, 0, 0).every(function(e) { return mechanismMuroInBounds(e) && getEdgeVal(e); });
      var destOk = mechanismMuroDestValid(mcfg.dir, mcfg.len, mcfg.origin, mcfg.dest);
      layer.querySelector('[data-role="muroFromStatus"]').textContent = originOk ? "✔ Muro selecionado inteiro: " + mcfg.len + " segmento(s), " + muroText(mcfg.origin) : "⚠ Nenhum muro aqui. Use o botão e clique sobre um muro.";
      layer.querySelector('[data-role="muroToStatus"]').textContent = (destOk ? "✔ " : "⚠ Ocupado ou fora do mapa: ") + muroText(mcfg.dest);
    }
    show("door", trg === "door");
    show("chain", trg === "chain");
    show("anchor", trg !== "door" && !(t === "movingWall" && trg === "wall"));
    layer.querySelector('[data-role="help"]').textContent = MECHANISM_TYPES[t].description + " " + (spec.help || "");
    var targetLabel = layer.querySelector('[data-role="targetLabel"]');
    if (targetLabel) targetLabel.textContent = (spec.targetLabel || "Destino") + " (coluna e linha)";
    layer.querySelector('[data-role="doorStatus"]').textContent = edgeKey ? "✔ " + mechanismDescribeEdge(edgeKey) : "Nenhuma porta vinculada. Use o botão ao lado e clique na porta.";
    var note = "";
    if (trg === "wall") note = "O jogador clica na parede (ou usa Interagir ao lado dela) para acionar. Deixe “Oculto” desmarcado para que ele veja o marcador da alavanca.";
    else if (trg === "interact") note = "O jogador clica no tile (ou usa Interagir ao lado) para acionar.";
    else if (trg === "door") note = "Dispara depois que a porta vinculada for aberta.";
    else if (trg === "chain") note = "Dispara junto com o mecanismo escolhido acima. Aparece uma seta roxa no mapa.";
    else if (t === "trappedDoor" || t === "electricDoor") note = "Dica: este tipo foi feito para o gatilho “Ao abrir uma porta”.";
    layer.querySelector('[data-role="note"]').textContent = note;
    if (!old && !hiddenTouched) form.elements.hidden.checked = !(t === "movingWall" || t === "remoteWall" || trg === "wall" || trg === "interact");
    layer.querySelector('[data-action="resetWall"]').style.display = old && old.wallMoved && t === "movingWall" ? "" : "none";
  }
  form.elements.hidden.addEventListener("change", function() { hiddenTouched = true; });
  form.elements.damage.addEventListener("input", function() { damageTouched = true; });
  typeSelect.addEventListener("change", function() {
    if (!old && form.elements.name.value === MECHANISM_TYPES[previousType].label) form.elements.name.value = MECHANISM_TYPES[typeSelect.value].label;
    if (!damageTouched || form.elements.damage.value === mechanismDefaultDamage(previousType)) form.elements.damage.value = mechanismDefaultDamage(typeSelect.value);
    if (!old && (typeSelect.value === "trappedDoor" || typeSelect.value === "electricDoor") && triggerSelect.value === "step") triggerSelect.value = "door";
    previousType = typeSelect.value;
    refresh();
  });
  function formCfg() {
    var base = null;
    try { base = form.elements.muroBase.value ? JSON.parse(form.elements.muroBase.value) : null; } catch (err) { base = null; }
    var id = form.elements.muroId.value || null;
    return {
      dir: form.elements.muroDir.value === "v" ? "v" : "h",
      len: Math.max(1, Math.min(Math.max(COLS, ROWS), Math.round(Number(form.elements.muroLen.value) || 1))),
      origin: { x: (Number(form.elements.wallX.value) || 1) - 1, y: (Number(form.elements.wallY.value) || 1) - 1 },
      dest: { x: (Number(form.elements.targetX.value) || 1) - 1, y: (Number(form.elements.targetY.value) || 1) - 1 },
      custom: !!(id && base), id: id, base: base,
      dx: Math.round(Number(form.elements.muroDX.value) || 0), dy: Math.round(Number(form.elements.muroDY.value) || 0),
      group: (function() { try { var gg = form.elements.wallGroup.value ? JSON.parse(form.elements.wallGroup.value) : null; return gg && mechanismGroupCount(gg) ? gg : null; } catch (err) { return null; } })(),
      gdx: Math.round(Number(form.elements.wallDX.value) || 0), gdy: Math.round(Number(form.elements.wallDY.value) || 0), gangle: Number(form.elements.wallAngle.value) || 0
    };
  }
  function writeCustom(r) {
    form.elements.muroId.value = r.id || "";
    form.elements.muroBase.value = r.base ? JSON.stringify(r.base) : "";
    form.elements.muroDX.value = r.dx || 0;
    form.elements.muroDY.value = r.dy || 0;
  }
  function writeMuro(r) {
    writeCustom({ id: "", base: null, dx: 0, dy: 0 });
    form.elements.muroDir.value = r.dir;
    form.elements.muroLen.value = r.len;
    form.elements.wallX.value = r.origin.x + 1; form.elements.wallY.value = r.origin.y + 1;
    form.elements.targetX.value = r.dest.x + 1; form.elements.targetY.value = r.dest.y + 1;
  }
  form.elements.wallKind.addEventListener("change", function() {
    if (form.elements.wallKind.value === "muro") {
      writeCustom({ id: "", base: null, dx: 0, dy: 0 });
      var c = mechanismClampCell({ x: (Number(form.elements.anchorX.value) || 1) - 1, y: (Number(form.elements.anchorY.value) || 1) - 1 });
      writeMuro(mechanismMuroClamp({ dir: "h", len: 1, origin: { x: c.x, y: c.y }, dest: { x: c.x, y: Math.min(ROWS, c.y + 3) } }));
    } else {
      form.elements.wallX.value = wallV.x + 1; form.elements.wallY.value = wallV.y + 1;
      form.elements.targetX.value = targetV.x + 1; form.elements.targetY.value = targetV.y + 1;
    }
    refresh();
  });
  form.elements.wallAngle.addEventListener("input", refresh);
  triggerSelect.addEventListener("change", refresh);
  refresh();
  layer.addEventListener("click", function(event) {
    var pickButton = event.target.closest("[data-pick]");
    if (pickButton) {
      var kind = pickButton.getAttribute("data-pick"), field = pickButton.getAttribute("data-for");
      if (kind === "group" || kind === "dest") {
        var cfgNow = formCfg();
        if (kind === "dest" && !cfgNow.group) { mechanismToast("Selecione primeiro as paredes e muros que vão se mover."); return; }
        mechanismStartGroupPick(kind, layer, cfgNow, function(res) {
          if (kind === "group") form.elements.wallGroup.value = JSON.stringify(res);
          else { form.elements.wallDX.value = res.gdx; form.elements.wallDY.value = res.gdy; form.elements.wallAngle.value = Math.round(res.gangle); }
          refresh();
        });
        return;
      }
      mechanismStartPick(kind, layer, function(result) {
        if (kind === "door") { edgeKey = mechanismEdgeKey(result); var mid = mechanismEdgeMidpoint(result), c = mechanismClampCell(worldToCell(mid.x, mid.y)); form.elements.anchorX.value = c.x + 1; form.elements.anchorY.value = c.y + 1; }
        else if (kind === "trap") { form.elements.chainFrom.value = result.id; }
        else if (kind === "edgeFrom" || kind === "edgeTo") {
          var now = formCfg();
          if (kind === "edgeFrom") {
            if (mechanismCustomLineAt(result.world)) writeCustom(mechanismCustomDragResult(now, "wall", result.world));
            else writeMuro(mechanismMuroDragResult(now, "wall", result.world));
          } else if (now.custom) writeCustom(mechanismCustomDragResult(now, "target", result.world));
          else writeMuro(mechanismMuroDragResult(now, "target", result.world));
        }
        else { form.elements[field + "X"].value = result.x + 1; form.elements[field + "Y"].value = result.y + 1; }
        refresh();
      }, formCfg);
      return;
    }
    if (event.target === layer || event.target.closest('[data-action="cancel"]')) layer.remove();
    if (event.target.closest('[data-action="delete"]')) {
      if (appConfirmMessage("mechanism-delete", "Excluir este mecanismo do mapa?")) {
        state.traps = mechanismEnsureState().filter(function(item) { return item.id !== old.id; }); save(); draw();
      }
      layer.remove();
    }
    if (event.target.closest('[data-action="resetWall"]') && old) {
      mechanismMoveWall(old, null, true);
      save(); draw(); refresh();
    }
  });
  form.addEventListener("submit", function(event) {
    event.preventDefault();
    var data = new FormData(form), selectedType = String(data.get("type") || "pit");
    var chosenTrigger = String(data.get("trigger") || "step");
    if (["step", "interact", "door", "wall", "chain"].indexOf(chosenTrigger) < 0) chosenTrigger = "step";
    if (chosenTrigger === "door" && !edgeKey) { appAlertMessage("mechanism-need-door", "Escolha a porta que dispara este mecanismo (botão “Escolher porta no mapa”)."); return; }
    if (chosenTrigger === "chain" && !data.get("chainFrom")) { appAlertMessage("mechanism-need-chain", "Escolha qual mecanismo dispara este. Crie o outro mecanismo antes."); return; }
    var record = old || { id: "trap-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7), active: true, triggered: false, triggerCount: 0 };
    function cellOf(f) { return mechanismClampCell({ x: (Number(data.get(f + "X")) || 1) - 1, y: (Number(data.get(f + "Y")) || 1) - 1 }); }
    var anchor = cellOf("anchor"), wall = cellOf("wall"), target = cellOf("target");
    var wallKindSel = String(data.get("wallKind") || "parede") === "muro" ? "muro" : "parede", muroRes = null;
    var customCfg = formCfg();
    var groupCfg = selectedType === "movingWall" ? customCfg : null, groupMode = false;
    if (selectedType === "movingWall") {
      if (!groupCfg.group) { appAlertMessage("mechanism-need-group", "Selecione as paredes e muros que vão se mover (botão “Selecionar no mapa”)."); return; }
      if (!groupCfg.gdx && !groupCfg.gdy && !groupCfg.gangle) { appAlertMessage("mechanism-need-dest", "Escolha o destino (e o ângulo) do conjunto no mapa."); return; }
      var gcheck = mechanismGroupValidate(groupCfg.group, groupCfg.gdx, groupCfg.gdy, groupCfg.gangle);
      if (gcheck.error && !(old && old.wallMoved)) { appAlertMessage("mechanism-bad-group", gcheck.error); return; }
      if (old && old.wallMoved) mechanismMoveWall(old, null, true);
      groupMode = true; wallKindSel = "group";
      var gp = groupCfg.group.pivot;
      wall = mechanismClampCell({ x: Math.floor(gp.x / CELL), y: Math.floor(gp.y / CELL) });
      target = mechanismClampCell({ x: Math.floor((gp.x + groupCfg.gdx * CELL) / CELL), y: Math.floor((gp.y + groupCfg.gdy * CELL) / CELL) });
    }
    if (selectedType === "movingWall" && wallKindSel === "muro" && customCfg.custom) {
      var cItem = mechanismCustomItem(customCfg.id), cView = mechanismCustomCfg(customCfg);
      if (!cItem && !(old && old.wallMoved)) { appAlertMessage("mechanism-need-muro", "Esse muro não existe mais. Escolha outro no botão “Escolher muro no mapa”."); return; }
      if (!customCfg.dx && !customCfg.dy) { appAlertMessage("mechanism-need-dest", "Escolha o destino do muro no mapa."); return; }
      if (!mechanismLineInBounds(cView.dest)) { appAlertMessage("mechanism-bad-dest", "O destino deixaria o muro fora do mapa."); return; }
      var cmo = mechanismLineMid(cView.base), cmd = mechanismLineMid(cView.dest), cco = worldToCell(cmo.x, cmo.y), ccd = worldToCell(cmd.x, cmd.y);
      wall = mechanismClampCell(cco); target = mechanismClampCell(ccd);
    } else if (selectedType === "movingWall" && wallKindSel === "muro") {
      muroRes = mechanismMuroClamp(formCfg());
      var originGood = mechanismMuroSegs(muroRes.dir, muroRes.origin.x, muroRes.origin.y, muroRes.len, 0, 0).every(function(e) { return mechanismMuroInBounds(e) && getEdgeVal(e); });
      if (!originGood && !(old && old.wallMoved)) { appAlertMessage("mechanism-need-muro", "Escolha um muro existente no botão “Escolher muro no mapa”."); return; }
      wall = { x: muroRes.origin.x, y: muroRes.origin.y }; target = { x: muroRes.dest.x, y: muroRes.dest.y };
    }
    if (selectedType === "movingWall" && old && old.wallMoved && (old.wallX !== wall.x || old.wallY !== wall.y || old.targetX !== target.x || old.targetY !== target.y)) mechanismMoveWall(old, null, true);
    record.name = String(data.get("name") || MECHANISM_TYPES[selectedType].label).trim().slice(0, 60);
    record.type = selectedType;
    record.trigger = chosenTrigger;
    record.chainFrom = chosenTrigger === "chain" ? String(data.get("chainFrom") || "") : null;
    record.edgeKey = chosenTrigger === "door" ? edgeKey : null;
    if (chosenTrigger === "door") { var doorEdge = mechanismResolveEdgeKey(edgeKey), doorMid = doorEdge && mechanismEdgeMidpoint(doorEdge); if (doorMid) anchor = mechanismClampCell(worldToCell(doorMid.x, doorMid.y)); }
    if (selectedType === "movingWall" && chosenTrigger === "wall") {
      if (muroRes) { var mm = mechanismMuroMid(muroRes.dir, wall.x, wall.y, muroRes.len), mcc = worldToCell(mm.x, mm.y); anchor = mechanismClampCell(mcc); }
      else anchor = { x: wall.x, y: wall.y };
    }
    record.wallKind = wallKindSel;
    var useCustom = selectedType === "movingWall" && wallKindSel === "muro" && customCfg.custom;
    record.muroId = useCustom ? customCfg.id : null;
    record.muroBase = useCustom ? customCfg.base : null;
    record.muroDX = useCustom ? customCfg.dx : 0;
    record.muroDY = useCustom ? customCfg.dy : 0;
    record.wallGroup = groupMode ? groupCfg.group : null;
    record.wallDX = groupMode ? groupCfg.gdx : 0;
    record.wallDY = groupMode ? groupCfg.gdy : 0;
    record.wallAngle = groupMode ? groupCfg.gangle : 0;
    record.muroDir = muroRes ? muroRes.dir : "h";
    record.muroLen = muroRes ? muroRes.len : Math.max(1, Math.min(Math.max(COLS, ROWS), Math.round(Number(data.get("muroLen")) || 1)));
    var durationValue = Number(data.get("duration"));
    record.duration = isFinite(durationValue) && String(data.get("duration")) !== "" ? Math.max(0, Math.min(120, durationValue)) : 3;
    record.x = anchor.x; record.y = anchor.y;
    record.wallX = wall.x; record.wallY = wall.y;
    record.targetX = target.x; record.targetY = target.y;
    record.damage = String(data.get("damage") || mechanismDefaultDamage(selectedType)).trim().slice(0, 20);
    record.poisonDamage = String(data.get("poisonDamage") || "4d10").trim().slice(0, 20);
    record.radius = Math.max(1, Math.min(8, Number(data.get("radius")) || 2));
    record.dcDetection = Math.max(1, Math.min(40, Number(data.get("dcDetection")) || 15));
    record.dcDisarm = Math.max(1, Math.min(40, Number(data.get("dcDisarm")) || 15));
    record.message = String(data.get("message") || "").trim().slice(0, 240);
    record.hidden = form.elements.hidden.checked;
    record.discovered = !record.hidden;
    record.once = form.elements.once.checked;
    record.poisoned = form.elements.poisoned.checked;
    record.active = form.elements.armed.checked;
    record.disarmed = false;
    if (!old || selectedType !== "movingWall") record.wallMoved = false;
    if (!old) mechanismEnsureState().push(record);
    mechanismSelectedId = record.id;
    save(); draw(); layer.remove();
  });
}
function mechanismDrawArrow(x1, y1, x2, y2, color) {
  var ang = Math.atan2(y2 - y1, x2 - x1), head = Math.max(8, 10 / zoom) ;
  cx.save();
  cx.strokeStyle = color; cx.fillStyle = color; cx.lineWidth = Math.max(1.5, 2.2 / zoom);
  cx.setLineDash([7 / zoom, 5 / zoom]);
  cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke();
  cx.setLineDash([]);
  cx.beginPath(); cx.moveTo(x2, y2); cx.lineTo(x2 - head * Math.cos(ang - .45), y2 - head * Math.sin(ang - .45)); cx.lineTo(x2 - head * Math.cos(ang + .45), y2 - head * Math.sin(ang + .45)); cx.closePath(); cx.fill();
  cx.restore();
}
function mechanismDrawLabel(text, x, y, color) {
  cx.save();
  cx.font = "bold " + (11 / zoom) + "px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "top";
  var w = cx.measureText(text).width + 6 / zoom;
  cx.fillStyle = "rgba(0,0,0,.72)"; cx.fillRect(x - w / 2, y, w, 15 / zoom);
  cx.fillStyle = color || "#fff"; cx.fillText(text, x, y + 2 / zoom);
  cx.restore();
}
function mechanismDrawPickPreview() {
  var pick = mechanismPick, w = mechanismPickHover;
  if (!pick || !w || (pick.kind !== "edgeFrom" && pick.kind !== "edgeTo")) return;
  if (pick.kind === "edgeFrom") {
    var run = mechanismMuroRunAt(w);
    if (!run) { mechanismDrawLabel("Nenhum muro aqui", w.x, w.y + 12 / zoom, "#ff8a80"); return; }
    var pts = mechanismMuroPoints(run.dir, run.x, run.y, run.len);
    cx.save(); cx.lineCap = "round"; cx.lineWidth = Math.max(7, 11 / zoom);
    cx.strokeStyle = "rgba(77,208,225,.35)"; cx.beginPath(); cx.moveTo(pts.a.x, pts.a.y); cx.lineTo(pts.b.x, pts.b.y); cx.stroke();
    cx.lineWidth = Math.max(3, 5 / zoom); cx.strokeStyle = "#4dd0e1"; cx.beginPath(); cx.moveTo(pts.a.x, pts.a.y); cx.lineTo(pts.b.x, pts.b.y); cx.stroke();
    cx.restore();
    mechanismDrawLabel("Muro inteiro · " + run.len + " segmento(s) — clique para escolher", (pts.a.x + pts.b.x) / 2, (pts.a.y + pts.b.y) / 2 + 12 / zoom, "#b2ebf2");
    return;
  }
  if (!pick.cfgFn) return;
  var cfg = pick.cfgFn(), r = mechanismMuroDragResult(cfg, "target", w);
  var valid = mechanismMuroDestValid(r.dir, r.len, r.origin, r.dest);
  var oPts = mechanismMuroPoints(r.dir, r.origin.x, r.origin.y, r.len), dPts = mechanismMuroPoints(r.dir, r.dest.x, r.dest.y, r.len);
  var color = valid ? "#69f0ae" : "#ff5252", thick = CELL * .2;
  cx.save();
  cx.strokeStyle = "rgba(77,208,225,.8)"; cx.lineWidth = Math.max(3, 5 / zoom); cx.lineCap = "round";
  cx.beginPath(); cx.moveTo(oPts.a.x, oPts.a.y); cx.lineTo(oPts.b.x, oPts.b.y); cx.stroke();
  cx.restore();
  mechanismDrawArrow((oPts.a.x + oPts.b.x) / 2, (oPts.a.y + oPts.b.y) / 2, (dPts.a.x + dPts.b.x) / 2, (dPts.a.y + dPts.b.y) / 2, color);
  cx.save();
  var rx = r.dir === "h" ? dPts.a.x : dPts.a.x - thick / 2, ry = r.dir === "h" ? dPts.a.y - thick / 2 : dPts.a.y;
  var rw = r.dir === "h" ? dPts.b.x - dPts.a.x : thick, rh = r.dir === "h" ? thick : dPts.b.y - dPts.a.y;
  cx.globalAlpha = .75; cx.fillStyle = valid ? "rgba(120,112,100,.9)" : "rgba(255,82,82,.55)"; cx.fillRect(rx, ry, rw, rh);
  cx.globalAlpha = 1; cx.setLineDash([8 / zoom, 5 / zoom]); cx.lineWidth = Math.max(2, 3 / zoom); cx.strokeStyle = color; cx.strokeRect(rx - 2, ry - 2, rw + 4, rh + 4);
  cx.restore();
  mechanismDrawLabel(valid ? "Destino do muro — clique para confirmar" : "⚠ Destino ocupado ou fora do mapa", (dPts.a.x + dPts.b.x) / 2, (dPts.a.y + dPts.b.y) / 2 + 12 / zoom, color);
}
function mechanismDrawEditorOverlay() {
  var traps = mechanismEnsureState();
  var anchors = {};
  traps.forEach(function(trap) {
    if (!trap) return;
    var spec = mechanismSpec(trap.type), type = MECHANISM_TYPES[trap.type] || MECHANISM_TYPES.pit;
    var handles = mechanismHandles(trap), pos = {};
    handles.forEach(function(h) { pos[h.key] = mechanismHandlePos(trap, h); });
    var cfgM = trap.type === "movingWall" ? mechanismWallConfig(trap) : null, isCustomMuro = !!cfgM && (cfgM.kind === "muro" && !!cfgM.custom || !!cfgM.group), isMuro = !!cfgM && cfgM.kind === "muro" && !cfgM.custom, muroView = null;
    if (isMuro) {
      var dst = mechanismDragState;
      muroView = dst && dst.trap === trap && dst.moved && dst.preview && (dst.key === "wall" || dst.key === "target") ? mechanismMuroDragResult(cfgM, dst.key, dst.preview) : mechanismMuroClamp(cfgM);
      pos.wall = mechanismMuroMid(muroView.dir, muroView.origin.x, muroView.origin.y, muroView.len);
      pos.target = mechanismMuroMid(muroView.dir, muroView.dest.x, muroView.dest.y, muroView.len);
    }
    var anchorPos = pos.anchor || (pos.wall ? pos.wall : { x: (Number(trap.x) + .5) * CELL, y: (Number(trap.y) + .5) * CELL });
    anchors[trap.id] = anchorPos;
    var selected = trap.id === mechanismSelectedId;
    // Área de efeito (gases)
    if (mechanismHasField(trap.type, "radius")) {
      var rc = worldToCell(anchorPos.x, anchorPos.y), r = Math.max(1, Math.min(8, Number(trap.radius) || 2));
      cx.save();
      cx.fillStyle = trap.type === "poisonGas" ? "rgba(120,200,70,.16)" : "rgba(170,120,220,.16)";
      cx.strokeStyle = trap.type === "poisonGas" ? "rgba(120,200,70,.8)" : "rgba(170,120,220,.8)";
      cx.setLineDash([6 / zoom, 4 / zoom]); cx.lineWidth = Math.max(1.5, 2 / zoom);
      cx.fillRect((rc.x - r) * CELL, (rc.y - r) * CELL, (r * 2 + 1) * CELL, (r * 2 + 1) * CELL);
      cx.strokeRect((rc.x - r) * CELL, (rc.y - r) * CELL, (r * 2 + 1) * CELL, (r * 2 + 1) * CELL);
      cx.restore();
    }
    // Porta vinculada
    if (trap.trigger === "door" && trap.edgeKey) {
      var edge = mechanismResolveEdgeKey(trap.edgeKey), ends = mechanismEdgeEndpoints(edge);
      if (ends) {
        cx.save(); cx.strokeStyle = "#ffd36a"; cx.lineWidth = Math.max(3, 5 / zoom); cx.globalAlpha = .85; cx.lineCap = "round";
        cx.beginPath(); cx.moveTo(ends.a.x, ends.a.y); cx.lineTo(ends.b.x, ends.b.y); cx.stroke(); cx.restore();
      }
    }
    // Destino (teleporte, parede remota, parede móvel)
    if (isMuro && muroView) {
      var oPts = mechanismMuroPoints(muroView.dir, muroView.origin.x, muroView.origin.y, muroView.len), dPts = mechanismMuroPoints(muroView.dir, muroView.dest.x, muroView.dest.y, muroView.len);
      var muroOk = trap.wallMoved || mechanismMuroSegs(muroView.dir, muroView.origin.x, muroView.origin.y, muroView.len, 0, 0).every(function(e) { return mechanismMuroInBounds(e) && getEdgeVal(e); });
      mechanismDrawArrow(pos.wall.x, pos.wall.y, pos.target.x, pos.target.y, "#ffb74d");
      cx.save(); cx.lineCap = "round"; cx.lineWidth = Math.max(5, 8 / zoom);
      cx.strokeStyle = muroOk ? "rgba(77,208,225,.9)" : "rgba(255,82,82,.9)"; cx.beginPath(); cx.moveTo(oPts.a.x, oPts.a.y); cx.lineTo(oPts.b.x, oPts.b.y); cx.stroke();
      cx.strokeStyle = trap.wallMoved || mechanismMuroDestValid(muroView.dir, muroView.len, muroView.origin, muroView.dest) ? "rgba(255,183,77,.85)" : "rgba(255,82,82,.95)"; cx.setLineDash([10 / zoom, 6 / zoom]); cx.beginPath(); cx.moveTo(dPts.a.x, dPts.a.y); cx.lineTo(dPts.b.x, dPts.b.y); cx.stroke();
      cx.restore();
      mechanismDrawLabel(muroOk ? "Muro" : "⚠ sem muro aqui", pos.wall.x, pos.wall.y + CELL * .2, muroOk ? "#4dd0e1" : "#ff8a80");
      mechanismDrawLabel("Destino do muro", pos.target.x, pos.target.y + CELL * .2, "#ffb74d");
    }
    if (pos.target && !isMuro && !isCustomMuro) {
      var isWallType = trap.type === "movingWall" || trap.type === "remoteWall";
      var tc = worldToCell(pos.target.x, pos.target.y), color = isWallType ? "#ffb74d" : "#ba68c8";
      var from = trap.type === "movingWall" && pos.wall ? pos.wall : anchorPos;
      mechanismDrawArrow(from.x, from.y, pos.target.x, pos.target.y, color);
      cx.save(); cx.strokeStyle = color; cx.lineWidth = Math.max(2, 3 / zoom); cx.setLineDash([]);
      if (isWallType) { cx.fillStyle = "rgba(255,183,77,.22)"; cx.fillRect(tc.x * CELL + 2, tc.y * CELL + 2, CELL - 4, CELL - 4); cx.strokeRect(tc.x * CELL + 2, tc.y * CELL + 2, CELL - 4, CELL - 4); }
      else { cx.beginPath(); cx.moveTo(pos.target.x, pos.target.y - CELL * .3); cx.lineTo(pos.target.x + CELL * .3, pos.target.y); cx.lineTo(pos.target.x, pos.target.y + CELL * .3); cx.lineTo(pos.target.x - CELL * .3, pos.target.y); cx.closePath(); cx.fillStyle = "rgba(186,104,200,.3)"; cx.fill(); cx.stroke(); }
      cx.restore();
      mechanismDrawLabel(trap.type === "movingWall" ? "Destino" : trap.type === "remoteWall" ? "Parede alternada" : "Destino", pos.target.x, pos.target.y + CELL * .34, color);
    }
    // Parede que se move
    if (pos.wall && !isMuro && !isCustomMuro) {
      var wc = worldToCell(pos.wall.x, pos.wall.y), valid = isCellWall(wc.x, wc.y) || trap.wallMoved;
      cx.save(); cx.strokeStyle = valid ? "#4dd0e1" : "#ff5252"; cx.lineWidth = Math.max(2, 3 / zoom); cx.fillStyle = valid ? "rgba(77,208,225,.2)" : "rgba(255,82,82,.25)";
      cx.fillRect(wc.x * CELL + 2, wc.y * CELL + 2, CELL - 4, CELL - 4); cx.strokeRect(wc.x * CELL + 2, wc.y * CELL + 2, CELL - 4, CELL - 4); cx.restore();
      mechanismDrawLabel(valid ? "Parede" : "⚠ sem parede aqui", pos.wall.x, pos.wall.y + CELL * .34, valid ? "#4dd0e1" : "#ff8a80");
    }
    // Marcador do gatilho
    if (pos.anchor) {
      cx.save();
      cx.globalAlpha = trap.active ? 1 : .5;
      cx.fillStyle = trap.hidden ? "rgba(150,105,35,.92)" : "rgba(105,35,37,.92)";
      cx.strokeStyle = selected ? "#ffffff" : trap.active ? "#ffd36a" : "#9299a5"; cx.lineWidth = Math.max(2, (selected ? 4 : 2.5) / zoom);
      cx.beginPath(); cx.arc(pos.anchor.x, pos.anchor.y, Math.max(10, CELL * .24), 0, Math.PI * 2); cx.fill(); cx.stroke();
      cx.fillStyle = "#fff"; cx.font = "bold " + Math.max(11, CELL * .3) + "px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
      cx.fillText(type.icon, pos.anchor.x, pos.anchor.y + 1 / zoom);
      cx.restore();
      var trigIcon = ({ step: "👣", interact: "✋", door: "🚪", wall: "🔘", chain: "⛓" })[trap.trigger] || "";
      mechanismDrawLabel(trigIcon + " " + (trap.name || type.label) + (trap.active ? "" : " (desarmado)"), pos.anchor.x, pos.anchor.y + CELL * .3, "#fff1c7");
    }
  });
  // Cadeias: seta do mecanismo de origem até o disparado
  traps.forEach(function(trap) {
    if (!trap || trap.trigger !== "chain" || !trap.chainFrom || !anchors[trap.chainFrom] || !anchors[trap.id]) return;
    var a = anchors[trap.chainFrom], b = anchors[trap.id];
    mechanismDrawArrow(a.x, a.y, b.x, b.y, "#b388ff");
    mechanismDrawLabel("⛓ aciona", (a.x + b.x) / 2, (a.y + b.y) / 2, "#d1c4e9");
  });
}
function drawMapMechanisms() {
  if (!state || isHexMap()) return;
  if (mechanismWallFx) {
    var fxT = Math.min(1, (performance.now() - mechanismWallFx.t0) / 900), f = mechanismWallFx;
    var gx = f.from.x + (f.to.x - f.from.x) * fxT, gy = f.from.y + (f.to.y - f.from.y) * fxT;
    cx.save();
    cx.fillStyle = "rgba(210,200,185," + (0.55 * (1 - fxT)).toFixed(3) + ")";
    cx.fillRect(f.from.x * CELL, f.from.y * CELL, CELL, CELL);
    cx.fillStyle = "rgba(255,230,160," + (0.5 * (1 - fxT)).toFixed(3) + ")";
    cx.fillRect(f.to.x * CELL, f.to.y * CELL, CELL, CELL);
    cx.fillStyle = "rgba(120,112,100," + (0.8 * (1 - fxT)).toFixed(3) + ")";
    cx.fillRect(gx * CELL, gy * CELL, CELL, CELL);
    cx.restore();
  }
  mechanismDrawAnims();
  if (!Array.isArray(state.traps)) return;
  if (appMode === "editor") { mechanismDrawEditorOverlay(); mechanismDrawPickPreview(); return; }
  mechanismEnsureState().forEach(function(trap) {
    if (!trap || (!trap.active && !trap.opened)) return;
    if (trap.hidden && !trap.discovered) return;
    var trapPosition = mechanismTrapPosition(trap);
    var point = trap.edgeKey ? { x: trapPosition.x, y: trapPosition.y } : cellCenter(trapPosition.cell.x, trapPosition.cell.y);
    var type = MECHANISM_TYPES[trap.type] || MECHANISM_TYPES.pit;
    cx.save();
    cx.globalAlpha = trap.active ? 0.96 : 0.45;
    cx.fillStyle = trap.opened ? "rgba(8,8,10,.94)" : "rgba(105,35,37,.88)";
    cx.strokeStyle = trap.active ? "#ffd36a" : "#9299a5"; cx.lineWidth = 2 / zoom;
    cx.beginPath(); cx.arc(point.x, point.y, Math.max(9, CELL * .22), 0, Math.PI * 2); cx.fill(); cx.stroke();
    cx.fillStyle = "#fff"; cx.font = "bold " + Math.max(11, CELL * .28) + "px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
    cx.fillText(trap.opened ? "⬛" : (trap.trigger === "wall" ? "🔘" : type.icon), point.x, point.y + 1 / zoom);
    cx.restore();
  });
}
function mechanismPreDoorAction(edge) {
  if (appMode === "editor") return false;
  var key = mechanismEdgeKey(edge), player = currentPlayer();
  if (!key || !player || player.morto) return false;
  var trap = mechanismEnsureState().find(function(item) {
    return item && item.active && item.type !== "movingWall" && item.trigger === "door" && item.edgeKey === key && (item.discovered || !item.hidden);
  });
  if (!trap) return false;
  var result = mechanismDisarmAt(trap, player);
  return result === "triggered" || result === "cancelled";
}
var mechanismBaseSetDoorRunValue = setDoorRunValue;
setDoorRunValue = function(edge, value) {
  if ((value === EDGE_DOOR_O || value === EDGE_SECRET_DOOR_O) && mechanismPreDoorAction(edge)) return;
  mechanismBaseSetDoorRunValue(edge, value);
  if (value === EDGE_DOOR_O || value === EDGE_SECRET_DOOR_O) mechanismTriggerDoor(edge);
};
var mechanismBaseInteractWithEdge = interactWithEdge;
interactWithEdge = function(edge) {
  var wasOpen = mechanismDoorIsOpen(edge);
  if (!wasOpen && mechanismPreDoorAction(edge)) return;
  mechanismBaseInteractWithEdge(edge);
  if (!wasOpen && mechanismDoorIsOpen(edge)) mechanismTriggerDoor(edge);
};
var mechanismBasePointerDown = onPointerDown;
onPointerDown = function(event) {
  if (!isHexMap() && cv) {
    var rectM = cv.getBoundingClientRect(), worldM = screenToWorld(event.clientX - rectM.left, event.clientY - rectM.top), cellM = worldToCell(worldM.x, worldM.y);
    if (mechanismPick && event.button === 2) { event.preventDefault(); mechanismEndPick(); return; }
    // 1) Escolhendo uma posição pelo mapa a partir do diálogo
    if (mechanismPick && event.button === 0 && !space && !(appMode === "editor" && tool === "pan")) {
      event.preventDefault();
      if (mechanismPick.kind === "group") {
        mechanismPick.drag = { x0: worldM.x, y0: worldM.y, x1: worldM.x, y1: worldM.y, moved: false };
        if (cv.setPointerCapture) cv.setPointerCapture(event.pointerId);
        return;
      }
      mechanismHandlePick(worldM, cellM);
      return;
    }
    // 2) Editor: arrastar marcadores ou criar/editar
    if (appMode === "editor" && tool === "mechanism" && event.button === 0 && !space) {
      event.preventDefault();
      if (cv.setPointerCapture) cv.setPointerCapture(event.pointerId);
      var hit = mechanismNearestHandle(worldM, false);
      if (hit) {
        mechanismSelectedId = hit.trap.id;
        mechanismDragState = { trap: hit.trap, key: hit.handle.key, moved: false, sx: event.clientX, sy: event.clientY, preview: null };
        draw();
        return;
      }
      if (cellM.x < 0 || cellM.y < 0 || cellM.x >= COLS || cellM.y >= ROWS) return;
      var attachedEdge = mechanismEdgeAt(worldM.x, worldM.y);
      if (attachedEdge) {
        var key = mechanismEdgeKey(attachedEdge), midpoint = mechanismEdgeMidpoint(attachedEdge), anchor = worldToCell(midpoint.x, midpoint.y);
        if (anchor.x < 0 || anchor.y < 0 || anchor.x >= COLS || anchor.y >= ROWS) anchor = cellM;
        var edgeTrap = mechanismEnsureState().find(function(item) { return item && item.edgeKey === key; }) || null;
        mechanismOpenEditor(anchor, edgeTrap, attachedEdge);
      } else mechanismOpenEditor(cellM, null);
      return;
    }
    // 3) Modo jogador: alavancas na parede, interação com o tile e desarmar
    if (appMode !== "editor") {
      tool = "select";
      var player = currentPlayer();
      var muroLever = player ? mechanismMuroLeverAt(worldM) : null;
      if (muroLever) {
        event.preventDefault();
        runOrDeferMove(event, function() {
          approachCellsThen(edgeApproachCells(muroLever.edge, worldM), function() {
            var actor = currentPlayer();
            if (actor && !actor.morto && muroLever.trap.active) mechanismActivate(muroLever.trap, actor, actor.x, actor.y);
          });
        });
        return;
      }
      if (player && cellM.x >= 0 && cellM.y >= 0 && cellM.x < COLS && cellM.y < ROWS) {
        var trapM = mechanismFindAt(cellM.x, cellM.y);
        var usable = trapM && trapM.active && (trapM.discovered || !trapM.hidden);
        if (usable && trapM.trigger === "wall" && isCellWall(cellM.x, cellM.y)) {
          event.preventDefault();
          runOrDeferMove(event, function() {
            var neighbors = mechanismOpenNeighbors(cellM, false);
            if (!neighbors.length) { mechanismToast("Não há como chegar perto desta parede."); return; }
            approachCellsThen(neighbors, function() {
              var actor = currentPlayer();
              if (actor && !actor.morto && trapM.active) mechanismActivate(trapM, actor, actor.x, actor.y);
            });
          });
          return;
        }
        if (usable && trapM.trigger === "interact") {
          event.preventDefault();
          runOrDeferMove(event, function() {
            approachCellsThen(mechanismOpenNeighbors(cellM, true), function() {
              var actor = currentPlayer();
              if (actor && !actor.morto && trapM.active) mechanismDisarmAt(trapM, actor);
            });
          });
          return;
        }
        if (usable && trapM.trigger !== "chain" && player.x === cellM.x && player.y === cellM.y) {
          mechanismDisarmAt(trapM, player);
          return;
        }
      }
    }
  }
  return mechanismBasePointerDown(event);
};
var mechanismBasePointerMove = onPointerMove;
onPointerMove = function(e) {
  if (mechanismPick && cv && !isHexMap() && !drag) {
    var rectP = cv.getBoundingClientRect();
    mechanismPickHover = screenToWorld(e.clientX - rectP.left, e.clientY - rectP.top);
    if (mechanismPick.drag) {
      mechanismPick.drag.x1 = mechanismPickHover.x; mechanismPick.drag.y1 = mechanismPickHover.y;
      if ((Math.abs(mechanismPick.drag.x1 - mechanismPick.drag.x0) + Math.abs(mechanismPick.drag.y1 - mechanismPick.drag.y0)) * zoom > 6) mechanismPick.drag.moved = true;
    }
    draw();
    return;
  }
  var st = mechanismDragState;
  if (st && cv && !isHexMap()) {
    var rect = cv.getBoundingClientRect(), world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    if (!st.moved && Math.abs(e.clientX - st.sx) + Math.abs(e.clientY - st.sy) > 5) st.moved = true;
    if (st.moved) { st.preview = world; previewPointer = world; draw(); }
    return;
  }
  return mechanismBasePointerMove(e);
};
var mechanismBasePointerUp = onPointerUp;
onPointerUp = function() {
  if (mechanismPick && mechanismPick.kind === "group" && mechanismPick.drag) {
    var dg = mechanismPick.drag;
    mechanismPick.drag = null;
    if (dg.moved) mechanismGroupSelectRect(mechanismPick, dg);
    else mechanismGroupToggleAt(mechanismPick, { x: dg.x0, y: dg.y0 });
    mechanismUpdatePickBanner();
    draw();
    return;
  }
  var st = mechanismDragState;
  if (st) {
    mechanismDragState = null;
    if (st.moved && st.preview) mechanismCommitDrag(st, st.preview);
    else {
      var trap = st.trap, edge = trap.edgeKey ? mechanismResolveEdgeKey(trap.edgeKey) : null;
      mechanismOpenEditor({ x: Number(trap.x), y: Number(trap.y) }, trap, edge && trap.trigger === "door" ? edge : null);
    }
    draw();
  }
  return mechanismBasePointerUp.apply(this, arguments);
};
var mechanismBaseCheckPassive = checkPassiveSecretDetection;
checkPassiveSecretDetection = function(player) {
  if (typeof mechanismBaseCheckPassive === "function") mechanismBaseCheckPassive(player);
  mechanismDiscoverNearby(player, Math.max(2, typeof playerVisionRadius === "function" ? playerVisionRadius(player) : 3));
};
var mechanismBaseSearch = performActiveSecretSearch;
performActiveSecretSearch = function(cell) {
  var roll = numberPrompt("Busca ativa — total de Sabedoria (Percepção):", 15, 0, 60);
  if (roll == null) return;
  var found = [];
  nearbyEdgesForCell(cell, 2).forEach(function(item) {
    if (item.val !== EDGE_SECRET_WALL && item.val !== EDGE_SECRET_DOOR_C && item.val !== EDGE_SECRET_DOOR_O) return;
    var meta = getEdgeMeta(item.edge);
    if (!meta || meta.detected || roll < Number(meta.dcDetection || 15)) return;
    meta.detected = true;
    found.push(meta.kind === "secretDoor" ? "porta secreta" : "parede secreta");
  });
  mechanismEnsureState().forEach(function(trap) {
    if (!trap || !trap.active || !trap.hidden || trap.discovered) return;
    var targetCell = mechanismTrapPosition(trap).cell;
    var distance = Math.max(Math.abs(Number(targetCell.x) - cell.x), Math.abs(Number(targetCell.y) - cell.y));
    if (distance <= 3 && mechanismSeesCell(cell.x, cell.y, targetCell) && roll >= Number(trap.dcDetection || 15)) {
      trap.discovered = true;
      found.push(trap.name || (MECHANISM_TYPES[trap.type] || MECHANISM_TYPES.pit).label);
    }
  });
  save(); draw();
  appAlertMessage("mechanism-search", found.length ? "Você encontrou: " + found.join(", ") + "." : "Você não encontrou passagens secretas ou armadilhas nesta área.");
};

/* ===== Muro de linha livre (a linha criada pela ferramenta Muro): seleciona o muro inteiro e o move suavemente ===== */
function mechanismCustomItem(id) {
  if (!id) return null;
  var list = state && state.customEdges || [];
  for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
  return null;
}
function mechanismCustomLineAt(world) {
  var hit = customEdgeAt(world.x, world.y, Math.max(CELL * .3, 12 / zoom));
  if (!hit || !hit.custom) return null;
  if (!hit.custom.id) hit.custom.id = "line-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  return hit.custom;
}
function mechanismLineCoords(it) { return { x1: Number(it.x1), y1: Number(it.y1), x2: Number(it.x2), y2: Number(it.y2) }; }
function mechanismLineShift(l, dx, dy) { return { x1: l.x1 + dx, y1: l.y1 + dy, x2: l.x2 + dx, y2: l.y2 + dy }; }
function mechanismLineMid(l) { return { x: (l.x1 + l.x2) / 2, y: (l.y1 + l.y2) / 2 }; }
function mechanismLineInBounds(l) {
  var W = COLS * CELL, H = ROWS * CELL, eps = 0.5;
  return [[l.x1, l.y1], [l.x2, l.y2]].every(function(p) { return p[0] >= -eps && p[1] >= -eps && p[0] <= W + eps && p[1] <= H + eps; });
}
function mechanismCustomCfg(cfg) {
  var base = cfg.base;
  return { base: base, dx: cfg.dx, dy: cfg.dy, dest: base ? mechanismLineShift(base, cfg.dx * CELL, cfg.dy * CELL) : null };
}
// Resultado de apontar no mapa: "wall" escolhe o muro sob o ponteiro; "target" leva o centro do muro até o ponteiro (em tiles inteiros).
function mechanismCustomDragResult(cfg, key, world) {
  var id = cfg.id, base = cfg.base, dx = cfg.dx, dy = cfg.dy;
  if (key === "wall") {
    var line = mechanismCustomLineAt(world);
    if (line) { id = line.id; base = mechanismLineCoords(line); }
  } else if (base) {
    var mid = mechanismLineMid(base);
    dx = Math.round((world.x - mid.x) / CELL); dy = Math.round((world.y - mid.y) / CELL);
  }
  return { id: id, base: base, dx: dx, dy: dy };
}
function mechanismDrawLineBar(l, color, width, dashed) {
  cx.save(); cx.lineCap = "round"; cx.lineWidth = width; cx.strokeStyle = color;
  if (dashed) cx.setLineDash([10 / zoom, 6 / zoom]);
  cx.beginPath(); cx.moveTo(l.x1, l.y1); cx.lineTo(l.x2, l.y2); cx.stroke(); cx.restore();
}
function mechanismMoveMuroCustom(trap, cfg, instant) {
  var item = mechanismCustomItem(cfg.id);
  if (!item) return "O mecanismo range, mas o muro que deveria se mover não está mais lá.";
  if (!cfg.dx && !cfg.dy) return "Nada se move: o destino é o mesmo lugar do muro.";
  var c = mechanismCustomCfg(cfg), from = mechanismLineCoords(item), to = trap.wallMoved ? c.base : c.dest;
  if (!mechanismLineInBounds(to)) return "O mecanismo range, mas o muro não tem como ir para fora do mapa.";
  if (instant || cfg.duration <= 0) {
    item.x1 = to.x1; item.y1 = to.y1; item.x2 = to.x2; item.y2 = to.y2;
    trap.wallMoved = !trap.wallMoved;
    mechanismInvalidateVision();
    return "";
  }
  mechanismStartAnim({ trap: trap, kind: "custom", item: item, from: from, to: to, dur: cfg.duration * 1000, lastVis: 0 });
  return "";
}

var mechanismBaseWallConfig = mechanismWallConfig;
mechanismWallConfig = function(trap) {
  var cfg = mechanismBaseWallConfig(trap);
  cfg.custom = cfg.kind === "muro" && !!trap.muroId && !!trap.muroBase;
  cfg.id = trap.muroId || null;
  cfg.base = trap.muroBase || null;
  cfg.dx = Math.round(Number(trap.muroDX) || 0);
  cfg.dy = Math.round(Number(trap.muroDY) || 0);
  return cfg;
};
var mechanismBaseMoveWall = mechanismMoveWall;
mechanismMoveWall = function(trap, token, instant) {
  if (trap && !(trap.wallMoving && mechanismAnims.some(function(a) { return a.trap === trap; }))) {
    var cfg = mechanismWallConfig(trap);
    if (cfg.custom) { trap.wallMoving = false; return mechanismMoveMuroCustom(trap, cfg, instant); }
  }
  return mechanismBaseMoveWall(trap, token, instant);
};
var mechanismBaseAnimsStep = mechanismAnimsStep;
mechanismAnimsStep = function() {
  var now = performance.now();
  mechanismAnims.slice().forEach(function(a) {
    if (a.kind !== "custom") return;
    var t = a.dur > 0 ? Math.min(1, (now - a.t0) / a.dur) : 1, e = t >= 1 ? 1 : mechanismEase(t);
    a.item.x1 = a.from.x1 + (a.to.x1 - a.from.x1) * e; a.item.y1 = a.from.y1 + (a.to.y1 - a.from.y1) * e;
    a.item.x2 = a.from.x2 + (a.to.x2 - a.from.x2) * e; a.item.y2 = a.from.y2 + (a.to.y2 - a.from.y2) * e;
    if (now - a.lastVis > 90 || t >= 1) { a.lastVis = now; mechanismInvalidateVision(); }
    if (t >= 1) {
      mechanismAnims.splice(mechanismAnims.indexOf(a), 1);
      a.trap.wallMoved = !a.trap.wallMoved;
      a.trap.wallMoving = false;
      save();
    }
  });
  mechanismBaseAnimsStep();
};
var mechanismBaseDrawAnims = mechanismDrawAnims;
mechanismDrawAnims = function() { mechanismBaseDrawAnims(); };
var mechanismBaseMovingWallCell = mechanismMovingWallCell;
mechanismMovingWallCell = function(trap) {
  if (trap && trap.type === "movingWall") {
    var cfg = mechanismWallConfig(trap);
    if (cfg.custom) {
      var item = mechanismCustomItem(cfg.id), line = item ? mechanismLineCoords(item) : cfg.base, mid = mechanismLineMid(line), c = worldToCell(mid.x, mid.y);
      return { x: Math.max(0, Math.min(COLS - 1, c.x)), y: Math.max(0, Math.min(ROWS - 1, c.y)) };
    }
  }
  return mechanismBaseMovingWallCell(trap);
};
var mechanismBaseMuroDistanceCells = mechanismMuroDistanceCells;
mechanismMuroDistanceCells = function(trap, gx, gy) {
  var cfg = mechanismWallConfig(trap);
  if (!cfg.custom) return mechanismBaseMuroDistanceCells(trap, gx, gy);
  var item = mechanismCustomItem(cfg.id);
  if (!item) return 999;
  var ax = item.x1 / CELL, ay = item.y1 / CELL, bx = item.x2 / CELL, by = item.y2 / CELL, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  var t = l2 ? Math.max(0, Math.min(1, ((gx - ax) * dx + (gy - ay) * dy) / l2)) : 0;
  return Math.sqrt(Math.pow(gx - (ax + dx * t), 2) + Math.pow(gy - (ay + dy * t), 2));
};
var mechanismBaseMuroLeverAt = mechanismMuroLeverAt;
mechanismMuroLeverAt = function(world) {
  var best = null, bestD = Math.max(CELL * .3, 12 / zoom);
  mechanismEnsureState().forEach(function(trap) {
    if (!trap || trap.type !== "movingWall" || trap.trigger !== "wall" || !trap.active || !(trap.discovered || !trap.hidden)) return;
    var cfg = mechanismWallConfig(trap), item = cfg.custom ? mechanismCustomItem(cfg.id) : null;
    if (!item) return;
    var dx = item.x2 - item.x1, dy = item.y2 - item.y1, l2 = dx * dx + dy * dy;
    var t = l2 ? Math.max(0, Math.min(1, ((world.x - item.x1) * dx + (world.y - item.y1) * dy) / l2)) : 0;
    var d = Math.sqrt(Math.pow(world.x - (item.x1 + dx * t), 2) + Math.pow(world.y - (item.y1 + dy * t), 2));
    if (d < bestD) { bestD = d; best = { trap: trap, edge: { dir: "custom", custom: item } }; }
  });
  return best || mechanismBaseMuroLeverAt(world);
};
var mechanismBaseHandles = mechanismHandles;
mechanismHandles = function(trap) {
  var list = mechanismBaseHandles(trap);
  if (!trap || trap.type !== "movingWall") return list;
  var cfg = mechanismWallConfig(trap);
  if (!cfg.custom) return list;
  var c = mechanismCustomCfg(cfg), mo = mechanismLineMid(c.base), md = mechanismLineMid(c.dest);
  list = list.filter(function(h) { return h.key !== "wall" && h.key !== "target"; });
  list.push({ key: "target", x: md.x, y: md.y });
  list.push({ key: "wall", x: mo.x, y: mo.y });
  return list;
};
var mechanismBaseCommitDrag = mechanismCommitDrag;
mechanismCommitDrag = function(st, world) {
  var trap = st.trap, cfg = trap.type === "movingWall" ? mechanismWallConfig(trap) : null;
  if (cfg && cfg.kind === "muro" && (st.key === "wall" || st.key === "target") && (cfg.custom || mechanismCustomLineAt(world))) {
    if (trap.wallMoved) mechanismMoveWall(trap, null, true);
    cfg = mechanismWallConfig(trap);
    var r = mechanismCustomDragResult(cfg, st.key, world);
    if (!r.id || !r.base) { mechanismToast("Solte sobre um muro."); draw(); return; }
    trap.muroId = r.id; trap.muroBase = r.base; trap.muroDX = r.dx; trap.muroDY = r.dy;
    var mo = mechanismLineMid(r.base), md = mechanismLineMid(mechanismLineShift(r.base, r.dx * CELL, r.dy * CELL)), co = worldToCell(mo.x, mo.y), cd = worldToCell(md.x, md.y);
    trap.wallX = co.x; trap.wallY = co.y; trap.targetX = Math.max(0, Math.min(COLS - 1, cd.x)); trap.targetY = Math.max(0, Math.min(ROWS - 1, cd.y));
    if (trap.trigger === "wall") { var cell = mechanismMovingWallCell(trap); trap.x = cell.x; trap.y = cell.y; }
    save(); draw();
    return;
  }
  return mechanismBaseCommitDrag(st, world);
};
var mechanismBaseDrawEditorOverlay = mechanismDrawEditorOverlay;
mechanismDrawEditorOverlay = function() {
  mechanismBaseDrawEditorOverlay();
  mechanismEnsureState().forEach(function(trap) {
    if (!trap || trap.type !== "movingWall") return;
    var cfg = mechanismWallConfig(trap);
    if (!cfg.custom) return;
    var item = mechanismCustomItem(cfg.id), dst = mechanismDragState, view = cfg;
    if (dst && dst.trap === trap && dst.moved && dst.preview && (dst.key === "wall" || dst.key === "target")) { var r = mechanismCustomDragResult(cfg, dst.key, dst.preview); view = { base: r.base, dx: r.dx, dy: r.dy }; }
    if (!view.base) return;
    var c = mechanismCustomCfg(view), ok = trap.wallMoved || !!item && mechanismLineInBounds(c.dest);
    var mo = mechanismLineMid(c.base), md = mechanismLineMid(c.dest);
    mechanismDrawArrow(mo.x, mo.y, md.x, md.y, "#ffb74d");
    mechanismDrawLineBar(c.base, item || trap.wallMoved ? "rgba(77,208,225,.9)" : "rgba(255,82,82,.9)", Math.max(5, 8 / zoom));
    mechanismDrawLineBar(c.dest, ok ? "rgba(255,183,77,.9)" : "rgba(255,82,82,.95)", Math.max(5, 8 / zoom), true);
    mechanismDrawLabel(item || trap.wallMoved ? "Muro" : "⚠ muro não existe mais", mo.x, mo.y + CELL * .2, item || trap.wallMoved ? "#4dd0e1" : "#ff8a80");
    mechanismDrawLabel(ok ? "Destino do muro" : "⚠ fora do mapa", md.x, md.y + CELL * .2, ok ? "#ffb74d" : "#ff8a80");
  });
};
var mechanismBaseHandlePick = mechanismHandlePick;
mechanismHandlePick = function(world, cell) {
  var pick = mechanismPick;
  if (pick && pick.kind === "edgeFrom" && mechanismCustomLineAt(world)) {
    mechanismEndPick();
    pick.onDone({ world: world });
    return;
  }
  return mechanismBaseHandlePick(world, cell);
};
var mechanismBaseDrawPickPreview = mechanismDrawPickPreview;
mechanismDrawPickPreview = function() {
  var pick = mechanismPick, w = mechanismPickHover;
  if (!pick || !w) return;
  if (pick.kind === "edgeFrom") {
    var line = mechanismCustomLineAt(w);
    if (line) {
      var l = mechanismLineCoords(line), mid = mechanismLineMid(l);
      mechanismDrawLineBar(l, "rgba(77,208,225,.35)", Math.max(11, 16 / zoom));
      mechanismDrawLineBar(l, "#4dd0e1", Math.max(4, 6 / zoom));
      mechanismDrawLabel("Muro inteiro — clique para escolher", mid.x, mid.y + 14 / zoom, "#b2ebf2");
      return;
    }
  } else if (pick.kind === "edgeTo" && pick.cfgFn) {
    var cfg = pick.cfgFn();
    if (cfg.custom && cfg.base) {
      var r = mechanismCustomDragResult(cfg, "target", w), c = mechanismCustomCfg({ base: r.base, dx: r.dx, dy: r.dy }), ok = mechanismLineInBounds(c.dest);
      var mo = mechanismLineMid(c.base), md = mechanismLineMid(c.dest), color = ok ? "#69f0ae" : "#ff5252";
      mechanismDrawLineBar(c.base, "rgba(77,208,225,.8)", Math.max(4, 6 / zoom));
      mechanismDrawArrow(mo.x, mo.y, md.x, md.y, color);
      mechanismDrawLineBar(c.dest, ok ? "rgba(105,240,174,.35)" : "rgba(255,82,82,.4)", Math.max(12, 18 / zoom));
      mechanismDrawLineBar(c.dest, color, Math.max(4, 6 / zoom), true);
      mechanismDrawLabel(ok ? "Destino do muro — clique para confirmar" : "⚠ Fora do mapa", md.x, md.y + 14 / zoom, color);
      return;
    }
  }
  mechanismBaseDrawPickPreview();
};

/* ===== Grupo de paredes e muros: vários elementos que se movem juntos, com deslocamento e ROTAÇÃO ===== */
function mechanismGroupCount(g) { return g ? (g.lines ? g.lines.length : 0) + (g.cells ? g.cells.length : 0) : 0; }
function mechanismGroupMake(lines, cells) {
  var xs = [], ys = [];
  lines.forEach(function(l) { xs.push(l.x1, l.x2); ys.push(l.y1, l.y2); });
  cells.forEach(function(c) { xs.push(c.x * CELL, (c.x + 1) * CELL); ys.push(c.y * CELL, (c.y + 1) * CELL); });
  var h = CELL / 2, mx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, my = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
  return { lines: lines.map(function(l) { return { id: l.id, x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2 }; }), cells: cells.map(function(c) { return { x: c.x, y: c.y }; }), pivot: { x: Math.round(mx / h) * h, y: Math.round(my / h) * h } };
}
function mechanismGroupExtent(g) {
  var m = CELL;
  g.lines.forEach(function(l) { m = Math.max(m, Math.hypot(l.x1 - g.pivot.x, l.y1 - g.pivot.y), Math.hypot(l.x2 - g.pivot.x, l.y2 - g.pivot.y)); });
  g.cells.forEach(function(c) { m = Math.max(m, Math.hypot((c.x + .5) * CELL - g.pivot.x, (c.y + .5) * CELL - g.pivot.y)); });
  return m;
}
function mechanismTileAngle(angle) { return Math.round((Number(angle) || 0) / 90) * 90; }
// Ponto transformado no parâmetro s (0 = posição original, 1 = destino): gira em torno do pivô e desloca.
function mechanismXf(g, gdx, gdy, angle, s, x, y) {
  var a = angle * s * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), px = g.pivot.x, py = g.pivot.y;
  return { x: px + (x - px) * c - (y - py) * sn + gdx * CELL * s, y: py + (x - px) * sn + (y - py) * c + gdy * CELL * s };
}
function mechanismXfCell(g, gdx, gdy, tileAngle, s, cell) {
  var p = mechanismXf(g, gdx, gdy, tileAngle, s, (cell.x + .5) * CELL, (cell.y + .5) * CELL);
  return { x: Math.floor(p.x / CELL + 1e-6), y: Math.floor(p.y / CELL + 1e-6) };
}
function mechanismGroupConfigFrom(trap) {
  return { group: trap.wallGroup && mechanismGroupCount(trap.wallGroup) ? trap.wallGroup : null, gdx: Math.round(Number(trap.wallDX) || 0), gdy: Math.round(Number(trap.wallDY) || 0), gangle: Number(trap.wallAngle) || 0 };
}
function mechanismLegacyToGroup(old) {
  if (!old) return { group: null, gdx: 0, gdy: 0, gangle: 0 };
  if (old.wallGroup) return mechanismGroupConfigFrom(old);
  if (old.type !== "movingWall") return { group: null, gdx: 0, gdy: 0, gangle: 0 };
  if (old.wallKind === "muro" && old.muroId && old.muroBase) return { group: mechanismGroupMake([{ id: old.muroId, x1: old.muroBase.x1, y1: old.muroBase.y1, x2: old.muroBase.x2, y2: old.muroBase.y2 }], []), gdx: Math.round(Number(old.muroDX) || 0), gdy: Math.round(Number(old.muroDY) || 0), gangle: 0 };
  if (old.wallKind !== "muro" && old.wallX != null) return { group: mechanismGroupMake([], [{ x: Number(old.wallX), y: Number(old.wallY) }]), gdx: Math.round((Number(old.targetX) || 0) - Number(old.wallX)), gdy: Math.round((Number(old.targetY) || 0) - Number(old.wallY)), gangle: 0 };
  return { group: null, gdx: 0, gdy: 0, gangle: 0 };
}
// Validação do destino (limites do mapa e sobreposição com outras paredes)
function mechanismGroupValidate(g, gdx, gdy, angle, startS) {
  if (!g || !mechanismGroupCount(g)) return { error: "Nada selecionado." };
  var W = COLS * CELL, H = ROWS * CELL, tAngle = mechanismTileAngle(angle), own = {};
  g.cells.forEach(function(c) { own[c.x + "," + c.y] = true; });
  var s = startS === 0 ? 1 : 1;
  for (var i = 0; i < g.lines.length; i++) {
    var l = g.lines[i], a = mechanismXf(g, gdx, gdy, angle, s, l.x1, l.y1), b = mechanismXf(g, gdx, gdy, angle, s, l.x2, l.y2);
    if ([a, b].some(function(p) { return p.x < -.5 || p.y < -.5 || p.x > W + .5 || p.y > H + .5; })) return { error: "O destino deixaria um muro fora do mapa." };
  }
  for (var j = 0; j < g.cells.length; j++) {
    var cell = mechanismXfCell(g, gdx, gdy, tAngle, 1, g.cells[j]);
    if (cell.x < 0 || cell.y < 0 || cell.x >= COLS || cell.y >= ROWS) return { error: "O destino deixaria uma parede fora do mapa." };
    if (state.walls[idx(cell.x, cell.y)] && !own[cell.x + "," + cell.y]) return { error: "O destino se sobrepõe a outra parede." };
  }
  return { error: null };
}
function mechanismGroupDestFromPointer(cfg, world) {
  return { gdx: Math.round((world.x - cfg.group.pivot.x) / CELL), gdy: Math.round((world.y - cfg.group.pivot.y) / CELL) };
}
function mechanismGroupAngleFromPointer(cfg, world) {
  var cxp = cfg.group.pivot.x + cfg.gdx * CELL, cyp = cfg.group.pivot.y + cfg.gdy * CELL;
  var deg = Math.atan2(world.x - cxp, -(world.y - cyp)) * 180 / Math.PI;
  deg = Math.round(deg / 5) * 5;
  return deg > 180 ? deg - 360 : deg <= -180 ? deg + 360 : deg;
}
function mechanismGroupDraw(g, gdx, gdy, angle, s, color, dashed, width) {
  var tAngle = mechanismTileAngle(angle), w = width || Math.max(4, 6 / zoom);
  g.lines.forEach(function(l) {
    var a = mechanismXf(g, gdx, gdy, angle, s, l.x1, l.y1), b = mechanismXf(g, gdx, gdy, angle, s, l.x2, l.y2);
    mechanismDrawLineBar({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }, color, w, dashed);
  });
  g.cells.forEach(function(c) {
    var p = mechanismXf(g, gdx, gdy, tAngle, s, (c.x + .5) * CELL, (c.y + .5) * CELL);
    cx.save(); cx.translate(p.x, p.y); cx.rotate(tAngle * s * Math.PI / 180);
    cx.lineWidth = Math.max(2, 3 / zoom); cx.strokeStyle = color; cx.fillStyle = color.replace(/[\d.]+\)$/, ".18)");
    if (dashed) cx.setLineDash([8 / zoom, 5 / zoom]);
    cx.fillRect(-CELL / 2 + 2, -CELL / 2 + 2, CELL - 4, CELL - 4); cx.strokeRect(-CELL / 2 + 2, -CELL / 2 + 2, CELL - 4, CELL - 4);
    cx.restore();
  });
}
function mechanismGroupCellsAt(cfg, s) {
  var seen = {}, list = [], tA = mechanismTileAngle(cfg.gangle);
  cfg.group.cells.forEach(function(c) {
    var cell = mechanismXfCell(cfg.group, cfg.gdx, cfg.gdy, tA, s, c), k = cell.x + "," + cell.y;
    if (!seen[k]) { seen[k] = true; list.push(cell); }
  });
  return list;
}

// ---- Movimento do grupo
function mechanismMoveGroup(trap, cfg, instant) {
  var g = cfg.group, fromS = trap.wallMoved ? 1 : 0, toS = 1 - fromS, tA = mechanismTileAngle(cfg.gangle);
  if (!cfg.gdx && !cfg.gdy && !cfg.gangle) return "Nada se move: o destino é igual à posição original.";
  if (!Array.isArray(state.walls) || state.walls.length !== COLS * ROWS) state.walls = makeGrid(0);
  if (!Array.isArray(state.wallMeta) || state.wallMeta.length !== COLS * ROWS) state.wallMeta = makeArr(COLS * ROWS, null);
  var lines = g.lines.map(function(l) { return { base: l, item: mechanismCustomItem(l.id) }; }).filter(function(x) { return x.item; });
  var tiles = g.cells.map(function(c) { return { base: c, cell: mechanismXfCell(g, cfg.gdx, cfg.gdy, tA, fromS, c) }; }).filter(function(t) { return state.walls[idx(t.cell.x, t.cell.y)]; });
  if (!lines.length && !tiles.length) return "O mecanismo range, mas o que deveria se mover não está mais lá.";
  var W = COLS * CELL, H = ROWS * CELL;
  var outOfMap = lines.some(function(L) {
    return [[L.base.x1, L.base.y1], [L.base.x2, L.base.y2]].some(function(pt) { var p = mechanismXf(g, cfg.gdx, cfg.gdy, cfg.gangle, toS, pt[0], pt[1]); return p.x < -.5 || p.y < -.5 || p.x > W + .5 || p.y > H + .5; });
  });
  if (outOfMap) return "O mecanismo range, mas o muro não tem como sair do mapa.";
  var own = {};
  tiles.forEach(function(t) { own[t.cell.x + "," + t.cell.y] = true; });
  var travel = Math.abs(cfg.gdx) + Math.abs(cfg.gdy) + Math.abs(cfg.gangle) / 45 + 2, samples = Math.max(8, Math.ceil(travel * 3)), blocked = false;
  for (var k = 1; k <= samples && !blocked; k++) {
    var sv = fromS + (toS - fromS) * k / samples;
    tiles.forEach(function(t) {
      var c = mechanismXfCell(g, cfg.gdx, cfg.gdy, tA, sv, t.base);
      if (c.x < 0 || c.y < 0 || c.x >= COLS || c.y >= ROWS || state.walls[idx(c.x, c.y)] && !own[c.x + "," + c.y]) blocked = true;
    });
  }
  if (blocked) return "O mecanismo range, mas o caminho está bloqueado por outra parede.";
  tiles.forEach(function(t) { t.meta = state.wallMeta[idx(t.cell.x, t.cell.y)] || { kind: "trapWall", material: "pedra", ac: 17, hp: 27, maxHp: 27, threshold: 10, trapCreated: true }; });
  var anim = { trap: trap, kind: "group", cfg: cfg, lines: lines, tiles: tiles, fromS: fromS, toS: toS, tA: tA, dur: cfg.duration * 1000, lastVis: 0, cellKeys: {}, s: fromS };
  if (instant || cfg.duration <= 0) {
    mechanismGroupApply(anim, toS);
    trap.wallMoved = !trap.wallMoved;
    mechanismInvalidateVision();
    return "";
  }
  tiles.forEach(function(t) { anim.cellKeys[t.cell.x + "," + t.cell.y] = true; });
  mechanismStartAnim(anim);
  return "";
}
function mechanismGroupApply(a, s) {
  var g = a.cfg.group, c = a.cfg;
  a.s = s;
  a.lines.forEach(function(L) {
    var p1 = mechanismXf(g, c.gdx, c.gdy, c.gangle, s, L.base.x1, L.base.y1), p2 = mechanismXf(g, c.gdx, c.gdy, c.gangle, s, L.base.x2, L.base.y2);
    L.item.x1 = p1.x; L.item.y1 = p1.y; L.item.x2 = p2.x; L.item.y2 = p2.y;
  });
  var next = a.tiles.map(function(t) { return mechanismXfCell(g, c.gdx, c.gdy, a.tA, s, t.base); });
  var changed = next.some(function(n, i) { return n.x !== a.tiles[i].cell.x || n.y !== a.tiles[i].cell.y; });
  if (changed) {
    a.tiles.forEach(function(t) { var i = idx(t.cell.x, t.cell.y); state.walls[i] = 0; state.wallMeta[i] = null; });
    a.cellKeys = {};
    a.tiles.forEach(function(t, i) {
      t.cell = next[i];
      var j = idx(t.cell.x, t.cell.y);
      state.walls[j] = 1; state.wallMeta[j] = t.meta;
      a.cellKeys[t.cell.x + "," + t.cell.y] = true;
    });
    a.tiles.forEach(function(t) { mechanismPushTokensFrom(t.cell); });
  }
  return changed;
}
function mechanismGroupOutline(trap) {
  // Posição atual do grupo para alavanca/marcador: usa o estado (original ou destino)
  var cfg = mechanismWallConfig(trap);
  return { cfg: cfg, s: trap.wallMoved ? 1 : 0 };
}

var mechanismGroupBaseWallConfig = mechanismWallConfig;
mechanismWallConfig = function(trap) {
  var cfg = mechanismGroupBaseWallConfig(trap), gc = mechanismGroupConfigFrom(trap);
  cfg.group = gc.group; cfg.gdx = gc.gdx; cfg.gdy = gc.gdy; cfg.gangle = gc.gangle;
  if (cfg.group) { cfg.kind = "group"; cfg.custom = false; }
  return cfg;
};
var mechanismGroupBaseMoveWall = mechanismMoveWall;
mechanismMoveWall = function(trap, token, instant) {
  if (trap && trap.type === "movingWall" && trap.wallGroup && !(trap.wallMoving && mechanismAnims.some(function(a) { return a.trap === trap; }))) {
    var cfg = mechanismWallConfig(trap);
    if (cfg.group) { trap.wallMoving = false; return mechanismMoveGroup(trap, cfg, instant); }
  }
  return mechanismGroupBaseMoveWall(trap, token, instant);
};
var mechanismGroupBaseAnimsStep = mechanismAnimsStep;
mechanismAnimsStep = function() {
  var now = performance.now();
  mechanismAnims.slice().forEach(function(a) {
    if (a.kind !== "group") return;
    var t = a.dur > 0 ? Math.min(1, (now - a.t0) / a.dur) : 1, e = t >= 1 ? 1 : mechanismEase(t);
    var s = a.fromS + (a.toS - a.fromS) * e;
    var changed = mechanismGroupApply(a, s);
    if (changed || a.lines.length && now - a.lastVis > 90) { a.lastVis = now; mechanismInvalidateVision(); }
    if (t >= 1) {
      mechanismAnims.splice(mechanismAnims.indexOf(a), 1);
      a.trap.wallMoved = !a.trap.wallMoved;
      a.trap.wallMoving = false;
      mechanismInvalidateVision();
      save();
    }
  });
  mechanismGroupBaseAnimsStep();
};
var mechanismGroupBaseDrawAnims = mechanismDrawAnims;
mechanismDrawAnims = function() {
  mechanismGroupBaseDrawAnims();
  mechanismAnims.forEach(function(a) {
    if (a.kind !== "group") return;
    var g = a.cfg.group, c = a.cfg;
    a.tiles.forEach(function(t) {
      var p = mechanismXf(g, c.gdx, c.gdy, a.tA, a.s, (t.base.x + .5) * CELL, (t.base.y + .5) * CELL), material = structMaterialKey(t.meta && t.meta.material, "pedra");
      cx.save(); cx.translate(p.x, p.y); cx.rotate(a.tA * a.s * Math.PI / 180);
      cx.fillStyle = typeof structPattern === "function" && structPattern(material) || "#777";
      var gp = typeof structWallPass === "function" ? structWallPass() : 0, half = CELL / 2 + gp;
      cx.fillRect(-half, -half, half * 2, half * 2);
      cx.strokeStyle = "rgba(10,8,6,.85)"; cx.lineWidth = Math.max(1, 1.6 / zoom); cx.strokeRect(-half, -half, half * 2, half * 2);
      cx.restore();
    });
  });
};
var mechanismGroupBaseHiddenCell = mechanismHiddenCell;
mechanismHiddenCell = function(x, y) {
  if (!mechanismAnims.length) return false;
  for (var i = 0; i < mechanismAnims.length; i++) { var a = mechanismAnims[i]; if (a.kind === "group" && a.cellKeys[x + "," + y]) return true; }
  return mechanismGroupBaseHiddenCell(x, y);
};
var mechanismGroupBaseMovingWallCell = mechanismMovingWallCell;
mechanismMovingWallCell = function(trap) {
  if (trap && trap.type === "movingWall" && trap.wallGroup) {
    var cfg = mechanismWallConfig(trap);
    if (cfg.group) {
      var g = cfg.group, p = mechanismXf(g, cfg.gdx, cfg.gdy, cfg.gangle, trap.wallMoved ? 1 : 0, g.pivot.x, g.pivot.y);
      return { x: Math.max(0, Math.min(COLS - 1, Math.floor(p.x / CELL))), y: Math.max(0, Math.min(ROWS - 1, Math.floor(p.y / CELL))) };
    }
  }
  return mechanismGroupBaseMovingWallCell(trap);
};
// Clique numa parede (tile) do grupo conta como clique na alavanca
var mechanismGroupBaseFindAt = mechanismFindAt;
mechanismFindAt = function(x, y) {
  var found = mechanismGroupBaseFindAt(x, y);
  if (found) return found;
  var traps = mechanismEnsureState();
  for (var i = 0; i < traps.length; i++) {
    var t = traps[i];
    if (!t || t.type !== "movingWall" || !t.wallGroup || t.trigger !== "wall") continue;
    var cfg = mechanismWallConfig(t);
    if (cfg.group && mechanismGroupCellsAt(cfg, t.wallMoved ? 1 : 0).some(function(c) { return c.x === Number(x) && c.y === Number(y); })) return t;
  }
  return null;
};
var mechanismGroupBaseDistance = mechanismMuroDistanceCells;
mechanismMuroDistanceCells = function(trap, gx, gy) {
  var cfg = mechanismWallConfig(trap);
  if (!cfg.group) return mechanismGroupBaseDistance(trap, gx, gy);
  var best = 999, g = cfg.group, s = trap.wallMoved ? 1 : 0;
  g.lines.forEach(function(l) {
    var item = mechanismCustomItem(l.id);
    if (!item) return;
    var ax = item.x1 / CELL, ay = item.y1 / CELL, bx = item.x2 / CELL, by = item.y2 / CELL, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    var t = l2 ? Math.max(0, Math.min(1, ((gx - ax) * dx + (gy - ay) * dy) / l2)) : 0;
    best = Math.min(best, Math.hypot(gx - (ax + dx * t), gy - (ay + dy * t)));
  });
  mechanismGroupCellsAt(cfg, s).forEach(function(c) { best = Math.min(best, Math.max(0, Math.hypot(gx - (c.x + .5), gy - (c.y + .5)) - .5)); });
  return best;
};
var mechanismGroupBaseLeverAt = mechanismMuroLeverAt;
mechanismMuroLeverAt = function(world) {
  var best = null, bestD = Math.max(CELL * .3, 12 / zoom);
  mechanismEnsureState().forEach(function(trap) {
    if (!trap || trap.type !== "movingWall" || !trap.wallGroup || trap.trigger !== "wall" || !trap.active || !(trap.discovered || !trap.hidden)) return;
    var cfg = mechanismWallConfig(trap);
    if (!cfg.group) return;
    cfg.group.lines.forEach(function(l) {
      var item = mechanismCustomItem(l.id);
      if (!item) return;
      var dx = item.x2 - item.x1, dy = item.y2 - item.y1, l2 = dx * dx + dy * dy;
      var t = l2 ? Math.max(0, Math.min(1, ((world.x - item.x1) * dx + (world.y - item.y1) * dy) / l2)) : 0;
      var d = Math.hypot(world.x - (item.x1 + dx * t), world.y - (item.y1 + dy * t));
      if (d < bestD) { bestD = d; best = { trap: trap, edge: { dir: "custom", custom: item } }; }
    });
  });
  return best || mechanismGroupBaseLeverAt(world);
};

// ---- Marcadores arrastáveis do grupo: destino (deslocar) e giro (girar)
function mechanismGroupHandlePositions(cfg) {
  var g = cfg.group, dest = { x: g.pivot.x + cfg.gdx * CELL, y: g.pivot.y + cfg.gdy * CELL };
  var R = mechanismGroupExtent(g) + CELL * .8, a = cfg.gangle * Math.PI / 180;
  return { origin: { x: g.pivot.x, y: g.pivot.y }, dest: dest, rot: { x: dest.x + R * Math.sin(a), y: dest.y - R * Math.cos(a) } };
}
var mechanismGroupBaseHandles = mechanismHandles;
mechanismHandles = function(trap) {
  var list = mechanismGroupBaseHandles(trap);
  if (!trap || trap.type !== "movingWall" || !trap.wallGroup) return list;
  var cfg = mechanismWallConfig(trap);
  if (!cfg.group) return list;
  var hp = mechanismGroupHandlePositions(cfg);
  list = list.filter(function(h) { return h.key !== "wall" && h.key !== "target"; });
  list.push({ key: "rot", x: hp.rot.x, y: hp.rot.y });
  list.push({ key: "target", x: hp.dest.x, y: hp.dest.y });
  list.push({ key: "wall", x: hp.origin.x, y: hp.origin.y });
  return list;
};
function mechanismGroupDragCfg(trap, key, world) {
  var cfg = mechanismWallConfig(trap), view = { group: cfg.group, gdx: cfg.gdx, gdy: cfg.gdy, gangle: cfg.gangle };
  if (key === "target") { var d = mechanismGroupDestFromPointer(cfg, world); view.gdx = d.gdx; view.gdy = d.gdy; }
  else if (key === "rot") view.gangle = mechanismGroupAngleFromPointer(cfg, world);
  return view;
}
var mechanismGroupBaseCommit = mechanismCommitDrag;
mechanismCommitDrag = function(st, world) {
  var trap = st.trap;
  if (trap.type === "movingWall" && trap.wallGroup && (st.key === "target" || st.key === "rot" || st.key === "wall")) {
    if (st.key === "wall") { mechanismToast("Para trocar o que se move, abra a edição e use “Selecionar paredes e muros”."); draw(); return; }
    if (trap.wallMoved) mechanismMoveWall(trap, null, true);
    var view = mechanismGroupDragCfg(trap, st.key, world), check = mechanismGroupValidate(view.group, view.gdx, view.gdy, view.gangle);
    if (check.error) { mechanismToast(check.error); draw(); return; }
    trap.wallDX = view.gdx; trap.wallDY = view.gdy; trap.wallAngle = view.gangle;
    save(); draw();
    return;
  }
  return mechanismGroupBaseCommit(st, world);
};
var mechanismGroupBaseOverlay = mechanismDrawEditorOverlay;
mechanismDrawEditorOverlay = function() {
  mechanismGroupBaseOverlay();
  mechanismEnsureState().forEach(function(trap) {
    if (!trap || trap.type !== "movingWall" || !trap.wallGroup) return;
    var cfg = mechanismWallConfig(trap);
    if (!cfg.group) return;
    var dst = mechanismDragState, view = cfg;
    if (dst && dst.trap === trap && dst.moved && dst.preview && (dst.key === "target" || dst.key === "rot")) view = mechanismGroupDragCfg(trap, dst.key, dst.preview);
    var g = cfg.group, check = mechanismGroupValidate(g, view.gdx, view.gdy, view.gangle), ok = !check.error || trap.wallMoved;
    mechanismGroupDraw(g, 0, 0, 0, 0, "rgba(77,208,225,.95)", false);
    mechanismGroupDraw(g, view.gdx, view.gdy, view.gangle, 1, ok ? "rgba(255,183,77,.95)" : "rgba(255,82,82,.95)", true);
    var d = { x: g.pivot.x + view.gdx * CELL, y: g.pivot.y + view.gdy * CELL }, R = mechanismGroupExtent(g) + CELL * .8, a = view.gangle * Math.PI / 180;
    var rot = { x: d.x + R * Math.sin(a), y: d.y - R * Math.cos(a) };
    mechanismDrawArrow(g.pivot.x, g.pivot.y, d.x, d.y, ok ? "#ffb74d" : "#ff5252");
    cx.save();
    cx.strokeStyle = "rgba(255,255,255,.55)"; cx.lineWidth = Math.max(1.5, 2 / zoom); cx.setLineDash([4 / zoom, 4 / zoom]);
    cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(rot.x, rot.y); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = "#ffb74d"; cx.strokeStyle = "#fff"; cx.lineWidth = Math.max(1.5, 2 / zoom);
    cx.beginPath(); cx.arc(d.x, d.y, Math.max(6, 8 / zoom), 0, Math.PI * 2); cx.fill(); cx.stroke();
    cx.fillStyle = "#4dd0e1"; cx.beginPath(); cx.arc(rot.x, rot.y, Math.max(8, 11 / zoom), 0, Math.PI * 2); cx.fill(); cx.stroke();
    cx.restore();
    mechanismDrawLabel("↻ " + Math.round(view.gangle) + "°", rot.x, rot.y + 12 / zoom, "#b2ebf2");
    mechanismDrawLabel(ok ? "Destino · " + mechanismGroupCount(g) + " elemento(s)" : "⚠ " + check.error, d.x, d.y + 12 / zoom, ok ? "#ffcc80" : "#ff8a80");
    mechanismDrawLabel("Origem", g.pivot.x, g.pivot.y + 12 / zoom, "#4dd0e1");
  });
};

// ---- Seleção múltipla no mapa (clique alterna; arrastar desenha uma caixa)
function mechanismGroupSelKey(sel) { return sel; }
function mechanismGroupToggleAt(pick, world) {
  var line = mechanismCustomLineAt(world), cell = worldToCell(world.x, world.y);
  if (line) {
    var i = pick.sel.lines.findIndex(function(l) { return l.id === line.id; });
    if (i >= 0) pick.sel.lines.splice(i, 1); else pick.sel.lines.push({ id: line.id, x1: line.x1, y1: line.y1, x2: line.x2, y2: line.y2 });
    return;
  }
  if (cell.x >= 0 && cell.y >= 0 && cell.x < COLS && cell.y < ROWS && isCellWall(cell.x, cell.y)) {
    var j = pick.sel.cells.findIndex(function(c) { return c.x === cell.x && c.y === cell.y; });
    if (j >= 0) pick.sel.cells.splice(j, 1); else pick.sel.cells.push({ x: cell.x, y: cell.y });
  } else mechanismToast("Clique sobre um muro ou uma parede (ou arraste uma caixa).");
}
function mechanismSegHitsRect(l, r) {
  var x0 = l.x1, y0 = l.y1, dx = l.x2 - l.x1, dy = l.y2 - l.y1, t0 = 0, t1 = 1;
  function clip(p, q) { if (p === 0) return q >= 0; var t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } return true; }
  return clip(-dx, x0 - r.x0) && clip(dx, r.x1 - x0) && clip(-dy, y0 - r.y0) && clip(dy, r.y1 - y0);
}
function mechanismGroupSelectRect(pick, d) {
  var r = { x0: Math.min(d.x0, d.x1), y0: Math.min(d.y0, d.y1), x1: Math.max(d.x0, d.x1), y1: Math.max(d.y0, d.y1) };
  (state.customEdges || []).forEach(function(it) {
    if (!it || !mechanismSegHitsRect({ x1: it.x1, y1: it.y1, x2: it.x2, y2: it.y2 }, r)) return;
    if (!it.id) it.id = "line-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
    if (!pick.sel.lines.some(function(l) { return l.id === it.id; })) pick.sel.lines.push({ id: it.id, x1: it.x1, y1: it.y1, x2: it.x2, y2: it.y2 });
  });
  for (var y = Math.max(0, Math.floor(r.y0 / CELL)); y <= Math.min(ROWS - 1, Math.floor(r.y1 / CELL)); y++) for (var x = Math.max(0, Math.floor(r.x0 / CELL)); x <= Math.min(COLS - 1, Math.floor(r.x1 / CELL)); x++) {
    var cxp = (x + .5) * CELL, cyp = (y + .5) * CELL;
    if (cxp >= r.x0 && cxp <= r.x1 && cyp >= r.y0 && cyp <= r.y1 && isCellWall(x, y) && !pick.sel.cells.some(function(c) { return c.x === x && c.y === y; })) pick.sel.cells.push({ x: x, y: y });
  }
}
function mechanismUpdatePickBanner() {
  var banner = R && R.querySelector("#mp-mech-pick-banner"), pick = mechanismPick;
  if (!banner || !pick) return;
  var info = banner.querySelector("[data-role=info]");
  if (!info) return;
  if (pick.kind === "group") info.textContent = "📍 Clique em muros/paredes para marcar (clique de novo desmarca) ou arraste uma caixa. Marcados: " + pick.sel.lines.length + " muro(s) e " + pick.sel.cells.length + " parede(s).";
  else if (pick.kind === "dest") info.textContent = "📍 Mova o mouse para posicionar. Gire com ⟲ ⟳ (ou Q/E). Ângulo: " + Math.round(pick.cfg.gangle) + "°. Clique para confirmar.";
}
function mechanismStartGroupPick(kind, layer, cfg, onDone) {
  mechanismInstallStyles();
  mechanismStartPick("cell", layer, function() {});
  var pick = mechanismPick;
  pick.kind = kind; pick.onDone = onDone;
  pick.sel = { lines: cfg.group ? cfg.group.lines.map(function(l) { return Object.assign({}, l); }) : [], cells: cfg.group ? cfg.group.cells.map(function(c) { return { x: c.x, y: c.y }; }) : [] };
  pick.cfg = { group: cfg.group, gdx: cfg.gdx, gdy: cfg.gdy, gangle: cfg.gangle };
  var banner = R.querySelector("#mp-mech-pick-banner");
  banner.innerHTML = "<span data-role=\"info\"></span>";
  function btn(label, fn, danger) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = label;
    b.style.cssText = "padding:7px 12px;border:1px solid " + (danger ? "#9b424b" : "#3484a5") + ";border-radius:7px;background:" + (danger ? "#702b35" : "#185b79") + ";color:#fff;cursor:pointer";
    b.onclick = fn; banner.appendChild(b); return b;
  }
  if (kind === "group") {
    btn("Concluir (Enter)", function() { mechanismFinishGroupPick(); });
    btn("Limpar", function() { pick.sel.lines.length = 0; pick.sel.cells.length = 0; mechanismUpdatePickBanner(); draw(); });
  } else {
    btn("⟲ 15°", function() { mechanismRotatePick(-15); });
    btn("⟳ 15°", function() { mechanismRotatePick(15); });
    btn("⟲ 1°", function() { mechanismRotatePick(-1); });
    btn("⟳ 1°", function() { mechanismRotatePick(1); });
  }
  btn("Cancelar (Esc)", function() { mechanismEndPick(); }, true);
  mechanismUpdatePickBanner();
}
function mechanismRotatePick(delta) {
  var pick = mechanismPick;
  if (!pick || pick.kind !== "dest") return;
  var a = pick.cfg.gangle + delta;
  pick.cfg.gangle = a > 180 ? a - 360 : a <= -180 ? a + 360 : a;
  mechanismUpdatePickBanner();
  draw();
}
function mechanismFinishGroupPick() {
  var pick = mechanismPick;
  if (!pick || pick.kind !== "group") return;
  if (!pick.sel.lines.length && !pick.sel.cells.length) { mechanismToast("Marque ao menos um muro ou parede."); return; }
  var group = mechanismGroupMake(pick.sel.lines, pick.sel.cells);
  mechanismEndPick();
  pick.onDone(group);
}
var mechanismGroupKeysBound = false;
function mechanismGroupBindKeys() {
  if (mechanismGroupKeysBound) return;
  mechanismGroupKeysBound = true;
  window.addEventListener("keydown", function(ev) {
    if (!mechanismPick) return;
    if (ev.key === "Enter" && mechanismPick.kind === "group") { ev.preventDefault(); mechanismFinishGroupPick(); }
    else if (mechanismPick.kind === "dest" && (ev.key === "q" || ev.key === "Q")) { ev.preventDefault(); mechanismRotatePick(ev.shiftKey ? -1 : -15); }
    else if (mechanismPick.kind === "dest" && (ev.key === "e" || ev.key === "E")) { ev.preventDefault(); mechanismRotatePick(ev.shiftKey ? 1 : 15); }
  }, true);
}
var mechanismGroupBaseHandlePick = mechanismHandlePick;
mechanismHandlePick = function(world, cell) {
  var pick = mechanismPick;
  if (pick && pick.kind === "dest") {
    var d = mechanismGroupDestFromPointer(pick.cfg, world), res = { gdx: d.gdx, gdy: d.gdy, gangle: pick.cfg.gangle };
    var check = mechanismGroupValidate(pick.cfg.group, res.gdx, res.gdy, res.gangle);
    if (check.error) { mechanismToast(check.error); return; }
    mechanismEndPick();
    pick.onDone(res);
    return;
  }
  return mechanismGroupBaseHandlePick(world, cell);
};
var mechanismGroupBasePreview = mechanismDrawPickPreview;
mechanismDrawPickPreview = function() {
  var pick = mechanismPick, w = mechanismPickHover;
  if (pick && pick.kind === "group") {
    pick.sel.lines.forEach(function(l) { mechanismDrawLineBar(l, "rgba(77,208,225,.35)", Math.max(11, 16 / zoom)); mechanismDrawLineBar(l, "#4dd0e1", Math.max(4, 6 / zoom)); });
    pick.sel.cells.forEach(function(c) { cx.save(); cx.fillStyle = "rgba(77,208,225,.28)"; cx.strokeStyle = "#4dd0e1"; cx.lineWidth = Math.max(2, 3 / zoom); cx.fillRect(c.x * CELL, c.y * CELL, CELL, CELL); cx.strokeRect(c.x * CELL + 1, c.y * CELL + 1, CELL - 2, CELL - 2); cx.restore(); });
    if (pick.drag && pick.drag.moved) {
      var d = pick.drag; cx.save(); cx.fillStyle = "rgba(77,208,225,.12)"; cx.strokeStyle = "#4dd0e1"; cx.setLineDash([6 / zoom, 4 / zoom]); cx.lineWidth = Math.max(1.5, 2 / zoom);
      cx.fillRect(Math.min(d.x0, d.x1), Math.min(d.y0, d.y1), Math.abs(d.x1 - d.x0), Math.abs(d.y1 - d.y0)); cx.strokeRect(Math.min(d.x0, d.x1), Math.min(d.y0, d.y1), Math.abs(d.x1 - d.x0), Math.abs(d.y1 - d.y0)); cx.restore();
    } else if (w) {
      var line = mechanismCustomLineAt(w), cell = worldToCell(w.x, w.y);
      if (line) mechanismDrawLineBar({ x1: line.x1, y1: line.y1, x2: line.x2, y2: line.y2 }, "rgba(255,255,255,.75)", Math.max(3, 5 / zoom), true);
      else if (cell.x >= 0 && cell.y >= 0 && cell.x < COLS && cell.y < ROWS && isCellWall(cell.x, cell.y)) { cx.save(); cx.strokeStyle = "rgba(255,255,255,.85)"; cx.setLineDash([6 / zoom, 4 / zoom]); cx.lineWidth = Math.max(2, 3 / zoom); cx.strokeRect(cell.x * CELL + 2, cell.y * CELL + 2, CELL - 4, CELL - 4); cx.restore(); }
    }
    return;
  }
  if (pick && pick.kind === "dest" && w) {
    var cfg = pick.cfg, g = cfg.group, dd = mechanismGroupDestFromPointer(cfg, w);
    cfg.gdx = dd.gdx; cfg.gdy = dd.gdy;
    var check = mechanismGroupValidate(g, cfg.gdx, cfg.gdy, cfg.gangle), ok = !check.error, color = ok ? "rgba(105,240,174,.95)" : "rgba(255,82,82,.95)";
    mechanismGroupDraw(g, 0, 0, 0, 0, "rgba(77,208,225,.85)", false);
    mechanismDrawArrow(g.pivot.x, g.pivot.y, g.pivot.x + cfg.gdx * CELL, g.pivot.y + cfg.gdy * CELL, ok ? "#69f0ae" : "#ff5252");
    mechanismGroupDraw(g, cfg.gdx, cfg.gdy, cfg.gangle, 1, color, true, Math.max(5, 8 / zoom));
    mechanismDrawLabel(ok ? "↻ " + Math.round(cfg.gangle) + "° — clique para confirmar" : "⚠ " + check.error, g.pivot.x + cfg.gdx * CELL, g.pivot.y + cfg.gdy * CELL + 14 / zoom, ok ? "#69f0ae" : "#ff8a80");
    mechanismUpdatePickBanner();
    return;
  }
  return mechanismGroupBasePreview();
};
mechanismGroupBindKeys();
