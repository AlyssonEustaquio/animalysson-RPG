function customEdgeAt(wx, wy, tolerance) {
    var list = state.customEdges || [], best = null, bestD = tolerance == null ? CELL * 0.22 : tolerance;
    list.forEach(function(item) {
      var ax = item.x1, ay = item.y1, bx = item.x2, by = item.y2;
      var dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
      var t = len2 ? Math.max(0, Math.min(1, ((wx - ax) * dx + (wy - ay) * dy) / len2)) : 0;
      var px = ax + t * dx, py = ay + t * dy, d = Math.sqrt((wx - px) * (wx - px) + (wy - py) * (wy - py));
      if (d < bestD) {
        bestD = d;
        best = { dir: "custom", custom: item };
      }
    });
    return best;
  }
function segmentCrosses(a, b, c, d) {
    function orient(p, q, r) {
      return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    }
    var o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
    return (o1 === 0 || o2 === 0 || o1 < 0 !== o2 < 0) && (o3 === 0 || o4 === 0 || o3 < 0 !== o4 < 0);
  }
function createCustomStructure(a, b, kind) {
    if (!a || !b || Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1) {
      appAlertMessage("msg012", "Escolha dois cantos diferentes do grid.");
      return;
    }
    var val = kind === "muro" ? EDGE_MURO : kind === "porta" ? EDGE_DOOR_C : null;
    if (kind !== "muro" && kind !== "porta") {
      var map = { paredeSecreta: "secretWall", portaSecreta: "secretDoor", portaTrancada: "lockedDoor", portaEmperrada: "jammedDoor", paredeIlusoria: "illusionWall", muralhaForca: "forceWall", paredeMagica: "magicWall" };
      var temp = { dir: "custom", custom: { x1: a.x, y1: a.y, x2: b.x, y2: b.y, val: 0, meta: null } };
      createSpecialEdge(temp, map[kind]);
      if (temp.custom.val) {
        state.customEdges.push(temp.custom);
        save();
        draw();
      }
      return;
    }
    var item = { id: "line-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7), x1: a.x, y1: a.y, x2: b.x, y2: b.y, val, meta: null };
    state.customEdges.push(item);
    save();
    draw();
  }
function nearestEdge(wx, wy) {
    var gx = wx / CELL, gy = wy / CELL;
    var cx2 = Math.floor(gx), cy = Math.floor(gy);
    var fx = gx - cx2, fy = gy - cy;
    var distV = Math.min(fx, 1 - fx);
    var distH = Math.min(fy, 1 - fy);
    if (distV <= distH) {
      var xEdge = fx < 0.5 ? cx2 : cx2 + 1;
      var y = Math.max(0, Math.min(ROWS - 1, cy));
      xEdge = Math.max(0, Math.min(COLS, xEdge));
      return { dir: "v", xEdge, y };
    } else {
      var yEdge = fy < 0.5 ? cy : cy + 1;
      var x = Math.max(0, Math.min(COLS - 1, cx2));
      yEdge = Math.max(0, Math.min(ROWS, yEdge));
      return { dir: "h", x, yEdge };
    }
  }
function getEdgeVal(edge) {
    if (edge && edge.custom) return edge.custom.val || 0;
    if (edge.dir === "h") return getH(edge.x, edge.yEdge);
    return getV(edge.xEdge, edge.y);
  }
function setEdgeVal(edge, val) {
    if (edge && edge.custom) {
      edge.custom.val = val;
      if (!val && state.customEdges) {
        var ci = state.customEdges.indexOf(edge.custom);
        if (ci >= 0) state.customEdges.splice(ci, 1);
      }
      return;
    }
    if (edge.dir === "h") setH(edge.x, edge.yEdge, val);
    else setV(edge.xEdge, edge.y, val);
  }
function findEraseEdgeAt(wx, wy) {
    var eraseTolerance = Math.max(5 / zoom, 2);
    var edge = customEdgeAt(wx, wy, eraseTolerance);
    if (!edge) {
      var gx = wx / CELL, gy = wy / CELL;
      var distanceToGridEdge = Math.min(
        Math.abs(gx - Math.round(gx)) * CELL,
        Math.abs(gy - Math.round(gy)) * CELL
      );
      if (distanceToGridEdge <= eraseTolerance) {
        var legacyEdge = nearestEdge(wx, wy);
        if (getEdgeVal(legacyEdge) !== EDGE_NONE) edge = legacyEdge;
      }
    }
    return edge && getEdgeVal(edge) !== EDGE_NONE ? edge : null;
  }
function isDoorEdge(val) {
    return val === EDGE_DOOR_C || val === EDGE_DOOR_O || val === EDGE_SECRET_DOOR_C || val === EDGE_SECRET_DOOR_O || val === EDGE_LOCKED_DOOR || val === EDGE_JAMMED_DOOR;
  }
function getDoorRun(edge) {
    if (!edge || !isDoorEdge(getEdgeVal(edge))) return edge ? [edge] : [];
    var meta = getEdgeMeta(edge);
    var groupId = meta && meta.doorGroupId;
    if (!groupId) return [edge];
    var run = [];
    if (edge.dir === "h") {
      for (var x = 0; x < COLS; x++) {
        var candidate = { dir: "h", x, yEdge: edge.yEdge };
        var cm = getEdgeMeta(candidate);
        if (isDoorEdge(getEdgeVal(candidate)) && cm && cm.doorGroupId === groupId) run.push(candidate);
      }
    } else {
      for (var y = 0; y < ROWS; y++) {
        var candidateV = { dir: "v", xEdge: edge.xEdge, y };
        var vm = getEdgeMeta(candidateV);
        if (isDoorEdge(getEdgeVal(candidateV)) && vm && vm.doorGroupId === groupId) run.push(candidateV);
      }
    }
    return run.length ? run : [edge];
  }
function setDoorRunValue(edge, val) {
    getDoorRun(edge).forEach(function(part) {
      var meta = getEdgeMeta(part);
      setEdgeVal(part, val);
      if (meta) setEdgeMeta(part, meta);
    });
  }
function doorRunIsClosed(edge) {
    var run = getDoorRun(edge);
    return run.every(function(part) {
      return edgeBlocks(getEdgeVal(part), part);
    });
  }

// ---- Porta aberta: só a folha da porta (desenhada perpendicular à linha) é clicável.
// O vão da porta (a passagem sobre a linha) deixa de ser alvo de clique e vira movimento.
function doorEdgeIsOpen(edge) {
    if (!edge) return false;
    var val = getEdgeVal(edge), meta = getEdgeMeta(edge);
    if (!isDoorEdge(val)) return false;
    return val === EDGE_DOOR_O || val === EDGE_SECRET_DOOR_O || !!(meta && meta.open);
  }
function activateDoorEdge(edge) {
    var val = getEdgeVal(edge);
    if (!edge.custom && (val === EDGE_DOOR_C || val === EDGE_DOOR_O)) {
      setDoorRunValue(edge, doorRunIsClosed(edge) ? EDGE_DOOR_O : EDGE_DOOR_C);
      save();
      draw();
    } else interactWithEdge(edge);
  }
function findOpenDoorLeafAt(wx, wy) {
    if (!state || isHexMap()) return null;
    var best = null, bestD = CELL * 0.18;
    var wallThick = CELL * 0.2;
    function consider(edge, a, b) {
      if (!doorEdgeIsOpen(edge)) return;
      var val = getEdgeVal(edge), meta = getEdgeMeta(edge);
      if ((val === EDGE_SECRET_DOOR_C || val === EDGE_SECRET_DOOR_O) && appMode !== "editor" && !(meta && meta.detected)) return;
      var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy);
      if (len < 0.5) return;
      var ux = dx / len, uy = dy / len;
      // Mesma geometria de structDrawDoorNow: dobradiça em a + 0,45 espessura, folha girada +90°.
      var hx = a.x + ux * wallThick * 0.45, hy = a.y + uy * wallThick * 0.45;
      var leaf = len - wallThick * 0.9, sgn = doorSwingSign(meta), nx = -uy * sgn, ny = ux * sgn;
      var ex = hx + nx * leaf, ey = hy + ny * leaf;
      var sx = ex - hx, sy = ey - hy, l2 = sx * sx + sy * sy;
      var t = l2 ? Math.max(0, Math.min(1, ((wx - hx) * sx + (wy - hy) * sy) / l2)) : 0;
      var px = hx + sx * t, py = hy + sy * t;
      var d = Math.sqrt((wx - px) * (wx - px) + (wy - py) * (wy - py));
      if (d < bestD) { bestD = d; best = edge; }
    }
    var cx0 = Math.floor(wx / CELL), cy0 = Math.floor(wy / CELL);
    for (var yy = cy0 - 1; yy <= cy0 + 2; yy++) for (var xx = cx0 - 1; xx <= cx0 + 2; xx++) {
      if (xx >= 0 && xx < COLS && yy >= 0 && yy <= ROWS) consider({ dir: "h", x: xx, yEdge: yy }, { x: xx * CELL, y: yy * CELL }, { x: (xx + 1) * CELL, y: yy * CELL });
      if (xx >= 0 && xx <= COLS && yy >= 0 && yy < ROWS) consider({ dir: "v", xEdge: xx, y: yy }, { x: xx * CELL, y: yy * CELL }, { x: xx * CELL, y: (yy + 1) * CELL });
    }
    (state.customEdges || []).forEach(function(item) {
      consider({ dir: "custom", custom: item }, { x: Number(item.x1), y: Number(item.y1) }, { x: Number(item.x2), y: Number(item.y2) });
    });
    return best;
  }

// ---- Lado em que a porta abre (meta.swing: 1 = padrão, -1 = lado oposto).
function doorSwingSign(meta) {
    return meta && Number(meta.swing) === -1 ? -1 : 1;
  }
function doorSwingNormal(edge) {
    // Direção (para swing = 1) para onde a folha aberta aponta.
    if (edge && edge.custom) {
      var e = edge.custom, dx = Number(e.x2) - Number(e.x1), dy = Number(e.y2) - Number(e.y1), len = Math.sqrt(dx * dx + dy * dy) || 1;
      return { x: -dy / len, y: dx / len };
    }
    if (edge && edge.dir === "v") return { x: -1, y: 0 };
    return { x: 0, y: 1 };
  }
function doorSwingLabels(edge) {
    var n = doorSwingNormal(edge);
    function name(v) {
      if (Math.abs(v.y) >= Math.abs(v.x)) return v.y > 0 ? "para baixo (sul)" : "para cima (norte)";
      return v.x > 0 ? "para a direita (leste)" : "para a esquerda (oeste)";
    }
    return [name(n), name({ x: -n.x, y: -n.y })];
  }

// ---- Pilares: objetos nos vértices dos tiles. Bloqueiam apenas a visão e a passagem em diagonal sobre o vértice.
function pillarRadius() {
    return CELL * 0.2;
  }
function pillarIndex(vx, vy) {
    var list = state && state.pillars;
    if (!Array.isArray(list)) return -1;
    for (var i = 0; i < list.length; i++) if (list[i].x === vx && list[i].y === vy) return i;
    return -1;
  }
function pillarNear(wx, wy, tolerance) {
    var list = state && state.pillars, best = null, bestD = tolerance == null ? Math.max(pillarRadius() * 1.6, 10 / zoom) : tolerance;
    if (!Array.isArray(list)) return null;
    list.forEach(function(p) {
      var d = Math.sqrt(Math.pow(wx - p.x * CELL, 2) + Math.pow(wy - p.y * CELL, 2));
      if (d < bestD) { bestD = d; best = p; }
    });
    return best;
  }
function ensurePillarMeta(p) {
    if (p.material && p.hp != null) return p;
    var base = makeStructureMeta("pedra", "pillar", 2);
    if (!p.material) p.material = base.material;
    if (p.ac == null) p.ac = base.ac;
    if (p.hp == null) p.hp = base.hp;
    if (p.maxHp == null) p.maxHp = p.hp;
    if (p.threshold == null) p.threshold = base.threshold;
    p.kind = "pillar";
    return p;
  }
function togglePillarAt(vx, vy) {
    if (isHexMap() || vx < 0 || vy < 0 || vx > COLS || vy > ROWS) return false;
    if (!Array.isArray(state.pillars)) state.pillars = [];
    var i = pillarIndex(vx, vy);
    if (i >= 0) state.pillars.splice(i, 1);
    else state.pillars.push({ x: vx, y: vy });
    return true;
  }
function pillarBlocksDiagonal(fromX, fromY, toX, toY) {
    if (!state || !state.pillars || !state.pillars.length) return false;
    if (Math.abs(toX - fromX) !== 1 || Math.abs(toY - fromY) !== 1) return false;
    return pillarIndex(Math.max(fromX, toX), Math.max(fromY, toY)) >= 0;
  }
function pillarBlocksSight(x0, y0, x1, y1) {
    var list = state && state.pillars;
    if (!list || !list.length) return false;
    var ax = (x0 + 0.5) * CELL, ay = (y0 + 0.5) * CELL, bx = (x1 + 0.5) * CELL, by = (y1 + 0.5) * CELL;
    var r = pillarRadius(), dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    var minX = Math.min(ax, bx) - r, maxX = Math.max(ax, bx) + r, minY = Math.min(ay, by) - r, maxY = Math.max(ay, by) + r;
    for (var i = 0; i < list.length; i++) {
      var px = list[i].x * CELL, py = list[i].y * CELL;
      if (px < minX || px > maxX || py < minY || py > maxY) continue;
      var t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
      var qx = ax + dx * t - px, qy = ay + dy * t - py;
      if (qx * qx + qy * qy < r * r) return true;
    }
    return false;
  }
function drawPillars(viewW, viewH) {
    if (!state || isHexMap() || !state.pillars || !state.pillars.length) return;
    var b = visibleCellBounds(viewW, viewH), r = pillarRadius();
    state.pillars.forEach(function(p) {
      if (p.x < b.x0 || p.x > b.x1 + 1 || p.y < b.y0 || p.y > b.y1 + 1) return;
      var x = p.x * CELL, y = p.y * CELL;
      cx.save();
      cx.beginPath();
      cx.arc(x, y, r, 0, Math.PI * 2);
      var pat = p.material && typeof structPattern === "function" && typeof structMaterialKey === "function" ? structPattern(structMaterialKey(p.material, "pedra")) : null;
      if (pat) cx.fillStyle = pat;
      else {
        var g0 = cx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
        g0.addColorStop(0, "#b9b4aa");
        g0.addColorStop(1, "#5d5952");
        cx.fillStyle = g0;
      }
      cx.fill();
      var shade = cx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.05, x, y, r);
      shade.addColorStop(0, "rgba(255,255,255,0.28)");
      shade.addColorStop(1, "rgba(0,0,0,0.38)");
      cx.fillStyle = shade;
      cx.fill();
      cx.lineWidth = Math.max(1, 1.6 / zoom);
      cx.strokeStyle = "rgba(15,12,10,0.9)";
      cx.stroke();
      cx.restore();
    });
  }
