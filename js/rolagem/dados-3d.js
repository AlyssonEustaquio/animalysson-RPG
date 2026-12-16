(function () {
  if (window.Dados3D) return;
  var PHI = (1 + Math.sqrt(5)) / 2;
  /* Física real (valores medidos/validados em literatura sobre dados):
     - restituição 0,5 e atrito dinâmico 0,29 medidos para plástico impresso em MDF; dados de resina quicam um
       pouco mais, então usamos 0,75 (impactos rápidos; cai a zero nos lentos, como na realidade).
       Atrito do chão 0,05, perto do quase liso (0,01) dos rolers de dados em Cannon.js: o dado ricocheteia na
       bandeja e leva ~2,5 s para parar, como nesses rolers. Paredes (bandeja): quique 0,95 e atrito 0,02;
     - arremesso com giro de dezenas de rad/s e altura de queda de 10 a 40 cm;
     - resistência do ar desprezível. Unidades em pixels, escala pelo tamanho real do dado (~14 mm). */
  var GRAV_MS2 = 9.81, DIE_M = 0.014, REST = 0.75, MU = 0.05, REST_P = 0.95, MU_P = 0.02, RODA = 0, AR = 0, DT = 1 / 960, GRAVA = 8, ESCALA_TEMPO = 1;
  /* Faixas sorteadas a cada arremesso: vel (m/s horizontal), altura (m), sobe (m/s para cima), giro (rad/s). */
  var LANCE = { vel: [1.0, 2.6], altura: [0.15, 0.35], sobe: [0, 1.5], giro: [40, 140] };
  var COPO = { vel: [0.8, 2.2], sobe: [0.8, 2.0], giro: [40, 140] };
  var MAX_DICE = 26;
  var seqDado = 0, cv = null, cx = null, dice = [], posAtivas = [], raf = null, last = 0, W = 0, H = 0, dpr = 1;
  var fila = [], atual = null, lote = [], loteAgendado = false, previstos = [], aguardando = [], origemFn = null, lancadorId = null, flushTimer = null;
  var shapes = {};
  var LIGHT = [-0.35, -0.5, 0.8];
  var COLORS = { 4: [67, 160, 71], 6: [211, 47, 47], 8: [30, 136, 229], 10: [142, 68, 173], 12: [239, 140, 20], 20: [0, 137, 123], tens: [94, 53, 177] };

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function qmul(a, b) {
    return [
      a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
      a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
      a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
    ];
  }
  function qnorm(q) { var l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; }
  function rot(q, v) {
    var x = v[0], y = v[1], z = v[2], qx = q[0], qy = q[1], qz = q[2], qw = q[3];
    var ix = qw * x + qy * z - qz * y, iy = qw * y + qz * x - qx * z, iz = qw * z + qx * y - qy * x, iw = -qx * x - qy * y - qz * z;
    return [ix * qw + iw * -qx + iy * -qz - iz * -qy, iy * qw + iw * -qy + iz * -qx - ix * -qz, iz * qw + iw * -qz + ix * -qy - iy * -qx];
  }
  function qnlerp(a, b, k) {
    if (dot4(a, b) < 0) b = [-b[0], -b[1], -b[2], -b[3]];
    return qnorm([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]);
  }
  function dot4(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; }
  function gauss() {
    var u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  /* Orientação uniforme: componentes gaussianas normalizadas (sortear num cubo favorecia as diagonais). */
  function qrandom() { return qnorm([gauss(), gauss(), gauss(), gauss()]); }

  function buildShape(verts, strings, pairs, fontSize) {
    var maxLen = 0;
    verts.forEach(function (v) { maxLen = Math.max(maxLen, Math.hypot(v[0], v[1], v[2])); });
    verts = verts.map(function (v) { return mul(v, 1 / maxLen); });
    var faces = [], seen = {};
    var n = verts.length;
    for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) for (var k = j + 1; k < n; k++) {
      var nr = cross(sub(verts[j], verts[i]), sub(verts[k], verts[i]));
      if (Math.hypot(nr[0], nr[1], nr[2]) < 1e-9) continue;
      nr = norm(nr);
      var d = dot(nr, verts[i]);
      if (d < 0) { nr = mul(nr, -1); d = -d; }
      var ok = true, on = [];
      for (var m = 0; m < n; m++) {
        var s = dot(nr, verts[m]) - d;
        if (s > 1e-4) { ok = false; break; }
        if (Math.abs(s) <= 1e-4) on.push(m);
      }
      if (!ok || on.length < 3) continue;
      var key = nr.map(function (c) { return Math.round(c * 1000); }).join(",");
      if (seen[key]) continue;
      seen[key] = true;
      var c = [0, 0, 0];
      on.forEach(function (idx) { c = add(c, verts[idx]); });
      c = mul(c, 1 / on.length);
      var u = norm(sub(verts[on[0]], c));
      var v = cross(nr, u);
      on.sort(function (p, q) {
        var pp = sub(verts[p], c), qq = sub(verts[q], c);
        return Math.atan2(dot(pp, v), dot(pp, u)) - Math.atan2(dot(qq, v), dot(qq, u));
      });
      faces.push({ n: nr, idx: on, c: c, u: u, v: v, label: "" });
    }
    var used = {};
    if (pairs) {
      var k2 = 0;
      faces.forEach(function (f, fi) {
        if (used[fi]) return;
        var opp = -1;
        for (var q = 0; q < faces.length; q++) if (!used[q] && q !== fi && dot(faces[q].n, f.n) < -0.98) { opp = q; break; }
        used[fi] = true;
        f.label = strings[k2];
        if (opp >= 0) { used[opp] = true; faces[opp].label = strings[strings.length - 1 - k2]; }
        k2++;
      });
    } else {
      faces.forEach(function (f, fi) { f.label = strings[fi % strings.length]; });
    }
    return { verts: verts, faces: faces, fs: fontSize };
  }

  function numbers(from, to) {
    var out = [];
    for (var i = from; i <= to; i++) out.push(String(i));
    return out;
  }

  function getShape(kind) {
    if (shapes[kind]) return shapes[kind];
    var s;
    if (kind === 4) {
      s = buildShape([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], numbers(1, 4), false, 0.5);
      s.vlabels = numbers(1, 4);
    }
    else if (kind === 6) {
      var cube = [];
      [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { [-1, 1].forEach(function (z) { cube.push([x, y, z]); }); }); });
      s = buildShape(cube, numbers(1, 6).map(function (t) { return t === "6" ? "6." : t; }), true, 0.95);
    } else if (kind === 8) s = buildShape([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], numbers(1, 8), true, 0.62);
    else if (kind === 10 || kind === "tens" || kind === "units") {
      var a = 0.12, ring = [];
      for (var k = 0; k < 10; k++) ring.push([Math.cos(k * Math.PI / 5), Math.sin(k * Math.PI / 5), k % 2 ? -a : a]);
      var nr = cross(sub(ring[1], ring[0]), sub(ring[2], ring[0]));
      var h = dot(nr, ring[0]) / nr[2];
      var vs = ring.concat([[0, 0, h], [0, 0, -h]]);
      var labels = kind === "tens" ? ["10", "20", "30", "40", "50", "60", "70", "80", "90", "00"] : kind === "units" ? numbers(0, 9) : numbers(1, 9).concat(["0"]);
      s = buildShape(vs, labels, true, kind === "tens" ? 0.4 : 0.5);
    } else if (kind === 12) {
      var p = 1 / PHI, dv = [];
      [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { [-1, 1].forEach(function (z) { dv.push([x, y, z]); }); }); });
      [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { dv.push([0, x * p, y * PHI]); dv.push([x * p, y * PHI, 0]); dv.push([x * PHI, 0, y * p]); }); });
      s = buildShape(dv, numbers(1, 12).map(function (t) { return t === "6" || t === "9" ? t + "." : t; }), true, 0.42);
    } else {
      var iv = [];
      [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { iv.push([0, x, y * PHI]); iv.push([x, y * PHI, 0]); iv.push([x * PHI, 0, y]); }); });
      s = buildShape(iv, numbers(1, 20).map(function (t) { return t === "6" || t === "9" ? t + "." : t; }), true, 0.36);
    }
    s.inR = 9;
    s.faces.forEach(function (f) { s.inR = Math.min(s.inR, dot(f.n, f.c)); });
    s.I = inercia(s);
    shapes[kind] = s;
    return s;
  }

  /* Momento de inércia (massa 1, raio circunscrito 1) do sólido, por amostragem determinística do volume. */
  function inercia(s) {
    var seed = 12345, soma = 0, n = 0;
    function r() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 * 2 - 1; }
    for (var i = 0; i < 30000; i++) {
      var x = [r(), r(), r()], dentro = true;
      for (var k = 0; k < s.faces.length; k++) if (dot(s.faces[k].n, x) > dot(s.faces[k].n, s.faces[k].c)) { dentro = false; break; }
      if (dentro) { soma += dot(x, x); n++; }
    }
    return (2 / 3) * soma / Math.max(1, n);
  }

  function ensure() {
    if (cv) return;
    cv = document.createElement("canvas");
    cv.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:100000";
    document.body.appendChild(cv);
    cx = cv.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!cv) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }

  function reduzido() {
    return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function aleatorio3() {
    return norm([gauss(), gauss(), gauss()]);
  }

  function girar(d, dt) {
    var wl = Math.hypot(d.w[0], d.w[1], d.w[2]);
    if (wl > 1e-6) {
      var half = 0.5 * dt;
      var dq = qmul([d.w[0] * half, d.w[1] * half, d.w[2] * half, 0], d.q);
      d.q = qnorm([d.q[0] + dq[0], d.q[1] + dq[1], d.q[2] + dq[2], d.q[3] + dq[3]]);
    }
  }

  function simular(shape, R, s0) {
    var verts = shape.verts.map(function (v) { return mul(v, R); }), nv = verts.length;
    var I = shape.I * R * R, g = GRAV_MS2 * R / DIE_M, vmin = 0.06 * R / DIE_M, vfull = 0.7 * R / DIE_M;
    var TANG = [[[1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, 1]]];
    var planos = [[0, 0, 1, 0], [1, 0, 0, 2], [-1, 0, 0, -(W - 2)], [0, 1, 0, 2], [0, -1, 0, -(H - 2)]];
    var p = [s0.x, s0.y, s0.z], v = [s0.vx, s0.vy, s0.vz], q = s0.q.slice(), w = s0.w.slice();
    var out = [], quieto = 0, calmo = false, rs = new Array(nv), PASSOS = 7680, i, pl, it, memo = {};
    for (var n = 0; n < PASSOS; n++) {
      v[2] -= g * DT;
      p[0] += v[0] * DT; p[1] += v[1] * DT; p[2] += v[2] * DT;
      var hw = 0.5 * DT, dq = qmul([w[0] * hw, w[1] * hw, w[2] * hw, 0], q);
      q = qnorm([q[0] + dq[0], q[1] + dq[1], q[2] + dq[2], q[3] + dq[3]]);
      for (i = 0; i < nv; i++) rs[i] = rot(q, verts[i]);
      /* Contatos vértice x plano. O quique é fixado UMA vez, pela velocidade de impacto (como Bullet/Box2D);
         depois os impulsos acumulados (normal >= 0, atrito limitado por MU x normal) são resolvidos por iteração. */
      var cs = [], contato = false;
      for (i = 0; i < nv; i++) {
        var r = rs[i];
        for (pl = 0; pl < 5; pl++) {
          var P = planos[pl];
          if (P[0] * (p[0] + r[0]) + P[1] * (p[1] + r[1]) + P[2] * (p[2] + r[2]) - P[3] > 0) continue;
          var vn0 = (v[0] + w[1] * r[2] - w[2] * r[1]) * P[0] + (v[1] + w[2] * r[0] - w[0] * r[2]) * P[1] + (v[2] + w[0] * r[1] - w[1] * r[0]) * P[2];
          var a0 = r[1] * P[2] - r[2] * P[1], a1 = r[2] * P[0] - r[0] * P[2], a2 = r[0] * P[1] - r[1] * P[0];
          var T = TANG[pl], T1 = T[0], T2 = T[1];
          var c1 = r[1] * T1[2] - r[2] * T1[1], c2 = r[2] * T1[0] - r[0] * T1[2], c3 = r[0] * T1[1] - r[1] * T1[0];
          var d1 = r[1] * T2[2] - r[2] * T2[1], d2 = r[2] * T2[0] - r[0] * T2[2], d3 = r[0] * T2[1] - r[1] * T2[0];
          var chave = i * 5 + pl, mem = memo[chave] || null;
          var ct = { k: chave, r: r, P: P, T1: T1, T2: T2, pl: pl, bias: vn0 < -vmin ? -(pl === 0 ? REST : REST_P) * Math.min(1, (-vn0 - vmin) / (vfull - vmin)) * vn0 : 0, dn: 1 + (a0 * a0 + a1 * a1 + a2 * a2) / I,
            dt1: 1 + (c1 * c1 + c2 * c2 + c3 * c3) / I, dt2: 1 + (d1 * d1 + d2 * d2 + d3 * d3) / I, jn: 0, j1: 0, j2: 0 };
          if (mem) {
            /* "warm start": reaproveita os impulsos do passo anterior para o contato em repouso não tremer */
            ct.jn = mem.jn; ct.j1 = mem.j1; ct.j2 = mem.j2;
            var Wx = P[0] * ct.jn + T1[0] * ct.j1 + T2[0] * ct.j2, Wy = P[1] * ct.jn + T1[1] * ct.j1 + T2[1] * ct.j2, Wz = P[2] * ct.jn + T1[2] * ct.j1 + T2[2] * ct.j2;
            v[0] += Wx; v[1] += Wy; v[2] += Wz;
            w[0] += (r[1] * Wz - r[2] * Wy) / I; w[1] += (r[2] * Wx - r[0] * Wz) / I; w[2] += (r[0] * Wy - r[1] * Wx) / I;
          }
          cs.push(ct);
          if (pl === 0) contato = true;
        }
      }
      var nc = cs.length;
      if (nc) {
        var ini = Math.floor(Math.random() * nc);
        for (it = 0; it < 12; it++) {
          for (var kc = 0; kc < nc; kc++) {
            var c = cs[(kc + ini) % nc], cr = c.r, N = c.P, U1 = c.T1, U2 = c.T2, lim = (c.pl === 0 ? MU : MU_P) * c.jn;
            var u0 = v[0] + w[1] * cr[2] - w[2] * cr[1], u1 = v[1] + w[2] * cr[0] - w[0] * cr[2], u2 = v[2] + w[0] * cr[1] - w[1] * cr[0];
            var e1 = c.j1 - (u0 * U1[0] + u1 * U1[1] + u2 * U1[2]) / c.dt1, e2 = c.j2 - (u0 * U2[0] + u1 * U2[1] + u2 * U2[2]) / c.dt2;
            var mt = Math.hypot(e1, e2);
            if (mt > lim) { var kf = mt ? lim / mt : 0; e1 *= kf; e2 *= kf; }
            var f1 = e1 - c.j1, f2 = e2 - c.j2;
            c.j1 = e1; c.j2 = e2;
            var Jx = U1[0] * f1 + U2[0] * f2, Jy = U1[1] * f1 + U2[1] * f2, Jz = U1[2] * f1 + U2[2] * f2;
            v[0] += Jx; v[1] += Jy; v[2] += Jz;
            w[0] += (cr[1] * Jz - cr[2] * Jy) / I; w[1] += (cr[2] * Jx - cr[0] * Jz) / I; w[2] += (cr[0] * Jy - cr[1] * Jx) / I;
            u0 = v[0] + w[1] * cr[2] - w[2] * cr[1]; u1 = v[1] + w[2] * cr[0] - w[0] * cr[2]; u2 = v[2] + w[0] * cr[1] - w[1] * cr[0];
            var vn = u0 * N[0] + u1 * N[1] + u2 * N[2];
            var nj = Math.max(0, c.jn - (vn - c.bias) / c.dn), dj = nj - c.jn;
            c.jn = nj;
            Jx = N[0] * dj; Jy = N[1] * dj; Jz = N[2] * dj;
            v[0] += Jx; v[1] += Jy; v[2] += Jz;
            w[0] += (cr[1] * Jz - cr[2] * Jy) / I; w[1] += (cr[2] * Jx - cr[0] * Jz) / I; w[2] += (cr[0] * Jy - cr[1] * Jx) / I;
          }
        }
      }
      memo = {};
      for (var km = 0; km < nc; km++) memo[cs[km].k] = { jn: cs[km].jn, j1: cs[km].j1, j2: cs[km].j2 };
      for (pl = 0; pl < 5; pl++) {
        var Q = planos[pl], menor = 0;
        for (i = 0; i < nv; i++) {
          var dd = Q[0] * (p[0] + rs[i][0]) + Q[1] * (p[1] + rs[i][1]) + Q[2] * (p[2] + rs[i][2]) - Q[3];
          if (dd < menor) menor = dd;
        }
        if (menor < 0) { p[0] -= Q[0] * menor; p[1] -= Q[1] * menor; p[2] -= Q[2] * menor; }
      }
      var dm = Math.exp(-(contato ? RODA : AR) * DT);
      w[0] *= dm; w[1] *= dm; w[2] *= dm;
      if (n % GRAVA === GRAVA - 1) {
        out.push(p[0], p[1], p[2], q[0], q[1], q[2], q[3]);
        /* Repouso: o dado quase não saiu do lugar nem girou nos últimos 0,3 s (tolera o tremor numérico do contato). */
        var mi = out.length / 7;
        if (mi > 37) {
          var o = (mi - 37) * 7;
          if (Math.hypot(p[0] - out[o], p[1] - out[o + 1], p[2] - out[o + 2]) < 0.4 &&
              Math.abs(q[0] * out[o + 3] + q[1] * out[o + 4] + q[2] * out[o + 5] + q[3] * out[o + 6]) > 0.99995) { calmo = true; break; }
        }
      }
      if (Math.hypot(v[0], v[1], v[2]) < 40 && Math.hypot(w[0], w[1], w[2]) < 1.5) {
        quieto += DT;
        if (quieto > 0.25) { calmo = true; break; }
      } else quieto = 0;
    }
    return { data: Float32Array.from(out), n: out.length / 7, dt: GRAVA * DT, rest: calmo, q: q };
  }

  function topo(shape, q) {
    var best = 0, bz = -2, lista = shape.vlabels ? shape.verts : shape.faces.map(function (f) { return f.n; });
    for (var i = 0; i < lista.length; i++) {
      var z = rot(q, lista[i])[2];
      if (z > bz) { bz = z; best = i; }
    }
    return { idx: best, plano: bz > 0.985 };
  }

  function rotuloTopo(shape, q) {
    var tp = topo(shape, q);
    var lab = shape.vlabels ? shape.vlabels[tp.idx] : shape.faces[tp.idx].label;
    return String(lab).replace(".", "");
  }

  function valorDoRotulo(kind, lab) {
    if (kind === "tens") return lab === "00" ? 0 : parseInt(lab, 10);
    if (kind === "units") return parseInt(lab, 10);
    if (kind === 10) return lab === "0" ? 10 : parseInt(lab, 10);
    return parseInt(lab, 10);
  }

  function posicoesOcupadas(d) {
    var agora = Date.now();
    posAtivas = posAtivas.filter(function (e) { return e.ate > agora && e.d !== d; });
    return posAtivas;
  }

  /* Joga o dado de verdade: nada é forçado. O dado cai, quica, rola e para; a face voltada para cima é o resultado.
     A única escolha é a posição de repouso (tenta evitar parar em cima de outro dado, sem olhar a face). */
  function lancarFisico(d, geraInicio) {
    var melhor = null, melhorDist = -1, outros = posicoesOcupadas(d);
    for (var k = 0; k < 14; k++) {
      var r = simular(d.shape, d.R, geraInicio());
      var o = (r.n - 1) * 7, fx = r.data[o], fy = r.data[o + 1], dm = 1e9;
      for (var m = 0; m < outros.length; m++) dm = Math.min(dm, Math.hypot(outros[m].x - fx, outros[m].y - fy));
      if (dm > melhorDist) { melhorDist = dm; melhor = r; }
      if (dm >= d.R * 2.1) break;
    }
    d.traj = melhor;
    var f = (melhor.n - 1) * 7;
    posAtivas.push({ x: melhor.data[f], y: melhor.data[f + 1], ate: Date.now() + 12000, d: d });
    return rotuloTopo(d.shape, melhor.q);
  }

  function raioDoDado() { return Math.max(20, Math.min(40, Math.min(W, H) * 0.055)); }

  function spawn(kind, atraso) {
    var shape = getShape(kind);
    var R = raioDoDado();
    var nd = {
      id: ++seqDado, kind: kind, shape: shape, R: R, x: W / 2, y: H / 2, h: 0, fl: null, vl: null, traj: null, prev: null,
      q: qrandom(), w: [0, 0, 0], alpha: 1, color: COLORS[kind === "units" ? 10 : kind], fase: "voo",
      t0: Date.now() + atraso * 1000, tl: 0, fimEm: 0, fimT: 0, rate: ESCALA_TEMPO, linger: 1, st: 0, swt: 0, ph: rnd(0, Math.PI * 2), dir: 1, etapa: null
    };
    dice.push(nd);
    return nd;
  }

  function inicioLivre(d, orig) {
    var R = d.R, x, y, tx, ty;
    if (orig) {
      x = orig.x + rnd(-8, 8);
      y = orig.y + rnd(-8, 8);
      tx = orig.x + (W / 2 - orig.x) * rnd(0.35, 0.8) + rnd(-1, 1) * W * 0.12;
      ty = orig.y + (H / 2 - orig.y) * rnd(0.35, 0.8) + rnd(-1, 1) * H * 0.12;
    } else {
      x = rnd(W * 0.15, W * 0.85);
      y = H - R * 1.2;
      tx = rnd(W * 0.15, W * 0.85);
      ty = rnd(H * 0.2, H * 0.6);
    }
    var U = R / DIE_M, dx = tx - x, dy = ty - y, dist = Math.hypot(dx, dy) || 1, sp = rnd(LANCE.vel[0], LANCE.vel[1]) * U;
    return { x: x, y: y, z: rnd(LANCE.altura[0], LANCE.altura[1]) * U, vx: dx / dist * sp, vy: dy / dist * sp, vz: rnd(LANCE.sobe[0], LANCE.sobe[1]) * U, q: qrandom(), w: mul(aleatorio3(), rnd(LANCE.giro[0], LANCE.giro[1])) };
  }

  function inicioCopo(d) {
    var tx = Math.min(W * 0.92, Math.max(W * 0.08, d.x + d.dir * rnd(0.3, 0.65) * W)), ty = rnd(H * 0.12, H * 0.5);
    var U = d.R / DIE_M, dx = tx - d.x, dy = ty - d.y, dist = Math.hypot(dx, dy) || 1, sp = rnd(COPO.vel[0], COPO.vel[1]) * U;
    return { x: d.x, y: d.y, z: d.h + d.shape.inR * d.R, vx: dx / dist * sp, vy: dy / dist * sp, vz: rnd(COPO.sobe[0], COPO.sobe[1]) * U, q: d.q.slice(), w: mul(aleatorio3(), rnd(COPO.giro[0], COPO.giro[1])) };
  }

  function ancoraBaixo(d) {
    var par = null;
    for (var i = 0; i < dice.length; i++) if (dice[i] !== d && dice[i].fase === "agitar" && dice[i].ax !== undefined) { par = dice[i]; break; }
    if (par) {
      d.ax = Math.min(W - d.R * 2, Math.max(d.R * 2, par.ax + (Math.random() < 0.5 ? -1 : 1) * d.R * 2.6));
      d.ay = par.ay;
    } else {
      d.ax = rnd(W * 0.12, W * 0.88);
      d.ay = H - d.R * rnd(1.4, 2.8);
    }
    d.dir = d.ax > W / 2 ? -1 : 1;
    d.shakeStart = Date.now();
  }

  function agitar(d, dt) {
    d.st += dt;
    var span = Math.max(300, d.shakeEnd - d.shakeStart);
    var ramp = Math.min(1, Math.max(0, (Date.now() - d.shakeStart) / span));
    ramp = ramp * ramp;
    d.ph += (7 + 5 * ramp) * dt;
    var a = d.R * (0.35 + 1.15 * ramp);
    d.x = d.ax + Math.sin(d.ph) * a;
    d.y = d.ay + Math.sin(d.ph * 0.8 + 0.7) * d.R * 0.12;
    d.h = 26 + (0.5 + 0.5 * Math.sin(d.ph * 1.25)) * d.R * (0.9 + 0.8 * ramp);
    d.swt -= dt;
    if (d.swt <= 0) {
      d.swt = rnd(0.3, 0.6);
      d.wt = mul(aleatorio3(), 5 + 10 * ramp);
    }
    var k = Math.min(1, dt * 4);
    d.w = [d.w[0] + (d.wt[0] - d.w[0]) * k, d.w[1] + (d.wt[1] - d.w[1]) * k, d.w[2] + (d.wt[2] - d.w[2]) * k];
    girar(d, dt);
  }

  function lancarDoCopo(d) {
    var lab = lancarFisico(d, function () { return inicioCopo(d); });
    if (d.prev) d.prev.value = valorDoRotulo(d.kind, lab);
    var agora = Date.now(), dur = (d.traj.n - 1) * d.traj.dt, resta = Math.max(0.4, (d.fimEm - agora) / 1000);
    d.rate = Math.min(1.3, Math.max(0.75, dur / resta));
    d.fase = "voo";
    d.tl = agora;
    d.fimEm = agora + dur * 1000 / d.rate;
    if (d.etapa) d.etapa.fim = d.etapa.objs.reduce(function (m, o) { return Math.max(m, o.fimEm); }, 0);
  }

  function aplicarFrame(d, i, f) {
    var a = i * 7, b = Math.min(d.traj.n - 1, i + 1) * 7, D = d.traj.data;
    d.x = D[a] + (D[b] - D[a]) * f;
    d.y = D[a + 1] + (D[b + 1] - D[a + 1]) * f;
    d.h = Math.max(0, D[a + 2] + (D[b + 2] - D[a + 2]) * f - d.shape.inR * d.R);
    d.q = qnlerp([D[a + 3], D[a + 4], D[a + 5], D[a + 6]], [D[b + 3], D[b + 4], D[b + 5], D[b + 6]], f);
  }

  function finalizar(d) {
    aplicarFrame(d, d.traj.n - 1, 0);
    d.fase = "fim";
    d.fimT = 0;
    d.linger = fila.length ? 1.5 : 2.8;
    lerDadoParado(d);
  }

  /* LEITURA: o número entregue a quem pediu vem da FACE DE CIMA do dado desenhado, lida quando ele para.
     (O dado só some da tela depois de parar, então todo dado com leitura pendente é lido antes de sair.) */
  function lerDadoParado(d) {
    var l = d.leitura;
    if (!l || d.lido) return;
    d.lido = true;
    l.vals[d.parte] = valorDoRotulo(d.kind, rotuloTopo(d.shape, d.q));
    if (--l.falta === 0) concluirLeitura(l);
  }

  function concluirLeitura(l) {
    if (l.feito) return;
    l.feito = true;
    window.clearTimeout(l.timer);
    var v = l.sides === 100 ? ((l.vals[0] + l.vals[1]) || 100) : l.vals[0];
    try { l.cb(v, l.esperado); } catch (e) { if (window.console) window.console.error(e); }
  }

  function novaLeitura(sides, cb) {
    return { sides: Number(sides), cb: cb, vals: [], falta: 0, feito: false, timer: 0, esperado: null };
  }

  function step(d, dt) {
    var now = Date.now();
    if (now < d.t0) return;
    if (d.fase === "fim") {
      d.fimT += dt;
      if (d.fimT > d.linger) d.alpha = Math.max(0, 1 - (d.fimT - d.linger) / 0.4);
      return;
    }
    if (d.fase === "agitar") {
      if (now < d.shakeEnd || (-d.dir * Math.cos(d.ph) < 0.8 && now < d.shakeEnd + 450)) {
        agitar(d, dt);
        return;
      }
      lancarDoCopo(d);
    }
    var pos = (now - d.tl) / 1000 * d.rate / d.traj.dt, i = Math.floor(pos);
    if (i >= d.traj.n - 1) {
      finalizar(d);
      return;
    }
    aplicarFrame(d, i, pos - i);
  }

  /* ================= APARÊNCIA: cor, textura, acabamento e números ================= */
  var CHAVES = ["4", "6", "8", "10", "12", "20", "100"];
  var FONTES = {
    sans: '700 {s}px Roboto, Arial, sans-serif',
    serif: '700 {s}px Georgia, "Times New Roman", serif',
    mono: '700 {s}px "Courier New", monospace',
    cursiva: 'italic 700 {s}px "Brush Script MT", "Segoe Script", cursive',
    impacto: '400 {s}px Impact, "Arial Black", sans-serif',
    gotica: '700 {s}px "Old English Text MT", "UnifrakturCook", Georgia, serif'
  };
  var TEXTURAS = ["nenhuma", "granito", "marmore", "galaxia", "listras", "carbono", "madeira", "lava"];
  var CAMPOS = {
    cor: "hex", corNumero: "hex", contornoNumero: "hex", aresta: "hex", corTextura: "hex",
    espNumero: [0, 5], brilhoNumero: [0, 1], tamNumero: [0.6, 1.6], brilho: [0, 1], metal: [0, 1], contraste: [0.15, 1],
    opacidade: [0.3, 1], intensidadeTextura: [0, 1], escalaTextura: [0.4, 3], espAresta: [0, 4], alphaAresta: [0, 1], semente: [1, 99999],
    sombraNumero: "bool", fonte: FONTES, textura: TEXTURAS.reduce(function (o, t) { o[t] = 1; return o; }, {})
  };
  var SKIN_ARMAZEM = "rpg-dados-aparencia-v1";
  var SKINS = {}, COMP = {}, TEXC = {};

  function hexRgb(h) {
    var m = /^#?([0-9a-f]{6})$/i.exec(h || "");
    var n = m ? parseInt(m[1], 16) : 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbHex(c) {
    return "#" + [0, 1, 2].map(function (i) { return ("0" + Math.max(0, Math.min(255, Math.round(c[i]))).toString(16)).slice(-2); }).join("");
  }
  function misturar(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgba(c, a) { return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + a + ")"; }
  function chaveSkin(kind) { return kind === "tens" || kind === "units" ? "100" : String(kind); }

  function skinPadrao(chave) {
    var c = chave === "100" ? COLORS.tens : COLORS[Number(chave)];
    return {
      cor: rgbHex(c), corNumero: "#ffffff", contornoNumero: "#000000", espNumero: 0, sombraNumero: true, brilhoNumero: 0, tamNumero: 1, fonte: "sans",
      brilho: 0, metal: 0, contraste: 0.58, opacidade: 1,
      textura: "nenhuma", corTextura: "#ffffff", intensidadeTextura: 0.55, escalaTextura: 1, semente: 7,
      aresta: "#000000", espAresta: 1.3, alphaAresta: 0.55
    };
  }

  /* Valida um objeto de aparência (parcial) sobre uma base; campos desconhecidos ou inválidos são ignorados. */
  function limparSkin(entrada, base) {
    var out = JSON.parse(JSON.stringify(base));
    if (!entrada || typeof entrada !== "object") return out;
    Object.keys(CAMPOS).forEach(function (k) {
      if (!(k in entrada)) return;
      var tipo = CAMPOS[k], v = entrada[k];
      if (tipo === "hex") { if (/^#[0-9a-f]{6}$/i.test(v)) out[k] = String(v).toLowerCase(); }
      else if (tipo === "bool") out[k] = !!v;
      else if (Array.isArray(tipo)) { v = Number(v); if (isFinite(v)) out[k] = Math.max(tipo[0], Math.min(tipo[1], v)); }
      else if (typeof tipo === "object" && !Array.isArray(tipo)) { if (Object.prototype.hasOwnProperty.call(tipo, v)) out[k] = v; }
    });
    TEXTURAS.indexOf(out.textura) < 0 && (out.textura = "nenhuma");
    return out;
  }

  function salvarSkins() { try { window.localStorage.setItem(SKIN_ARMAZEM, JSON.stringify(SKINS)); } catch (e) { /* sem armazenamento: vale só nesta sessão */ } }
  function iniciarSkins() {
    CHAVES.forEach(function (k) { SKINS[k] = skinPadrao(k); });
    try {
      var t = window.localStorage.getItem(SKIN_ARMAZEM), o = t ? JSON.parse(t) : null;
      if (o) CHAVES.forEach(function (k) { if (o[k]) SKINS[k] = limparSkin(o[k], skinPadrao(k)); });
    } catch (e) { /* aparência salva inválida: usa o padrão */ }
  }
  iniciarSkins();

  function compilada(kind) {
    var k = chaveSkin(kind), sk = SKINS[k];
    if (COMP[k] && COMP[k].ref === sk) return COMP[k].c;
    var rgb = hexRgb(sk.cor);
    var c = {
      rgb: rgb, claro: misturar(rgb, [255, 255, 255], 0.45), escuro: misturar(rgb, [0, 0, 0], 0.5),
      num: hexRgb(sk.corNumero), cont: hexRgb(sk.contornoNumero), ar: hexRgb(sk.aresta), tx: hexRgb(sk.corTextura),
      opac: sk.opacidade, trans: sk.opacidade < 0.98, brilho: sk.brilho, metal: sk.metal, contraste: sk.contraste,
      tex: sk.textura, intTex: sk.intensidadeTextura, escTex: sk.escalaTextura, semente: sk.semente,
      espNum: sk.espNumero, brNum: sk.brilhoNumero, tamNum: sk.tamNumero, sombra: sk.sombraNumero, fonte: FONTES[sk.fonte] || FONTES.sans,
      espAr: sk.espAresta, alAr: sk.alphaAresta
    };
    c.chaveTex = [sk.textura, sk.cor, sk.corTextura, sk.semente].join("|");
    COMP[k] = { ref: sk, c: c };
    return c;
  }

  /* ---- texturas geradas por código (repetem sem emenda; a semente muda a variação) ---- */
  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gerarTextura(c) {
    var T = 256, cv = document.createElement("canvas");
    cv.width = cv.height = T;
    var g = cv.getContext("2d"), r = mulberry(c.semente), L = c.claro, D = c.escuro, X = c.tx, i, k;
    function envolver(fn) {
      for (var ox = -T; ox <= T; ox += T) for (var oy = -T; oy <= T; oy += T) { g.save(); g.translate(ox, oy); fn(); g.restore(); }
    }
    function veio(passos, ang0, passo, curva) {
      var x = r() * T, y = r() * T, a = ang0, pts = [[x, y]];
      for (var s2 = 0; s2 < passos; s2++) { a += (r() - 0.5) * curva; x += Math.cos(a) * passo; y += Math.sin(a) * passo; pts.push([x, y]); }
      return pts;
    }
    function tracar(pts) { g.beginPath(); pts.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); }
    g.lineCap = "round";
    g.lineJoin = "round";
    if (c.tex === "granito") {
      for (i = 0; i < 1000; i++) {
        var gx = r() * T, gy = r() * T, gr = 0.5 + r() * 1.9, gc = r() < 0.5 ? L : (r() < 0.5 ? D : X), ga = 0.25 + r() * 0.45;
        envolver(function () { g.fillStyle = rgba(gc, ga); g.beginPath(); g.arc(gx, gy, gr, 0, 6.2832); g.fill(); });
      }
    } else if (c.tex === "marmore") {
      for (i = 0; i < 12; i++) {
        var pts = veio(70, r() * 6.28, 7, 0.9), w = 1.2 + r() * 2.4;
        envolver(function () { g.strokeStyle = rgba(X, 0.18); g.lineWidth = w * 4.5; tracar(pts); g.strokeStyle = rgba(X, 0.8); g.lineWidth = w; tracar(pts); });
      }
    } else if (c.tex === "galaxia") {
      for (i = 0; i < 7; i++) {
        var bx = r() * T, by = r() * T, br = 45 + r() * 70, bc = misturar(X, i % 2 ? L : D, r() * 0.7);
        envolver(function () { var gr2 = g.createRadialGradient(bx, by, 0, bx, by, br); gr2.addColorStop(0, rgba(bc, 0.5)); gr2.addColorStop(1, rgba(bc, 0)); g.fillStyle = gr2; g.beginPath(); g.arc(bx, by, br, 0, 6.2832); g.fill(); });
      }
      for (i = 0; i < 240; i++) {
        var sx = r() * T, sy = r() * T, sr = 0.4 + r() * 0.9, sa = 0.4 + r() * 0.6;
        envolver(function () { g.fillStyle = "rgba(255,255,255," + sa + ")"; g.beginPath(); g.arc(sx, sy, sr, 0, 6.2832); g.fill(); });
      }
      for (i = 0; i < 12; i++) {
        var hx = r() * T, hy = r() * T;
        envolver(function () { g.shadowColor = "rgba(255,255,255,0.9)"; g.shadowBlur = 6; g.fillStyle = "#fff"; g.beginPath(); g.arc(hx, hy, 1.6, 0, 6.2832); g.fill(); g.shadowBlur = 0; });
      }
    } else if (c.tex === "listras") {
      g.strokeStyle = rgba(X, 0.55);
      g.lineWidth = 9;
      for (k = -16; k <= 24; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 - T, T); g.stroke(); }
      g.strokeStyle = rgba(D, 0.3);
      g.lineWidth = 2;
      for (k = -16; k <= 24; k++) { g.beginPath(); g.moveTo(k * 32 + 16, 0); g.lineTo(k * 32 + 16 - T, T); g.stroke(); }
    } else if (c.tex === "carbono") {
      for (i = 0; i < 32; i++) for (k = 0; k < 32; k++) {
        var horiz = (i + k) % 2 === 0, gr3 = horiz ? g.createLinearGradient(0, k * 8, 0, k * 8 + 8) : g.createLinearGradient(i * 8, 0, i * 8 + 8, 0);
        gr3.addColorStop(0, "rgba(0,0,0,0.6)"); gr3.addColorStop(0.5, "rgba(255,255,255,0.22)"); gr3.addColorStop(1, "rgba(0,0,0,0.6)");
        g.fillStyle = gr3;
        g.fillRect(i * 8, k * 8, 8, 8);
      }
    } else if (c.tex === "madeira") {
      for (i = 0; i < 46; i++) {
        var y0 = i * 5.6 + r() * 2, k1 = 1 + Math.floor(r() * 3), k2 = 3 + Math.floor(r() * 4), p1 = r() * 6.28, p2 = r() * 6.28, a1 = 2 + r() * 4, a2 = 1 + r() * 3, lw = 0.8 + r() * 2.2, la = 0.12 + r() * 0.3;
        g.strokeStyle = rgba(D, la);
        g.lineWidth = lw;
        g.beginPath();
        for (var xx = 0; xx <= T; xx += 4) {
          var yy = y0 + Math.sin(6.2832 * k1 * xx / T + p1) * a1 + Math.sin(6.2832 * k2 * xx / T + p2) * a2;
          if (xx) g.lineTo(xx, yy); else g.moveTo(xx, yy);
        }
        g.stroke();
      }
      for (i = 0; i < 3; i++) {
        var nx = r() * T, ny = r() * T;
        for (k = 1; k <= 4; k++) { (function (kk) { envolver(function () { g.strokeStyle = rgba(D, 0.28); g.lineWidth = 1.2; g.beginPath(); g.ellipse(nx, ny, 5 * kk, 3 * kk, 0, 0, 6.2832); g.stroke(); }); })(k); }
      }
    } else if (c.tex === "lava") {
      g.fillStyle = rgba(D, 0.6);
      g.fillRect(0, 0, T, T);
      for (i = 0; i < 9; i++) {
        var pv = veio(60, r() * 6.28, 8, 1.1), wl = 1.6 + r() * 2.6;
        envolver(function () { g.shadowColor = rgba(X, 1); g.shadowBlur = 9; g.strokeStyle = rgba(X, 0.95); g.lineWidth = wl; tracar(pv); g.shadowBlur = 0; });
      }
    }
    return cv;
  }

  var PADROES_CTX = typeof WeakMap === "function" ? new WeakMap() : null;
  function padraoDe(c) {
    var k = c.chaveTex;
    if (!TEXC[k]) TEXC[k] = gerarTextura(c);
    var mapa = PADROES_CTX ? PADROES_CTX.get(cx) : null;
    if (!mapa) { mapa = {}; if (PADROES_CTX) PADROES_CTX.set(cx, mapa); }
    if (!mapa[k]) mapa[k] = cx.createPattern(TEXC[k], "repeat");
    return mapa[k];
  }

  var LUZ = norm(LIGHT), MEIO = norm([LUZ[0], LUZ[1], LUZ[2] + 1]);

  function render(d) {
    if (Date.now() < d.t0) return;
    var c = compilada(d.kind);
    var hm = d.h / (d.R / DIE_M), S = d.R / (1 - Math.min(0.6, hm / 1.1)), px = d.x;
    /* a elevação nunca empurra o dado para fora do topo da tela */
    var py = d.y - Math.min(d.h * 0.2, Math.max(0, d.y - S - 4));
    cx.save();
    cx.globalAlpha = d.alpha;
    cx.fillStyle = "rgba(0,0,0," + Math.max(0.1, 0.38 - hm * 0.6) * (c.trans ? 0.6 + 0.4 * c.opac : 1) + ")";
    cx.beginPath();
    cx.ellipse(d.x + 4 + d.h * 0.05, d.y + 7 + d.h * 0.05, d.R * 0.95, d.R * 0.8, 0, 0, Math.PI * 2);
    cx.fill();
    var vs = d.shape.verts.map(function (v) { return rot(d.q, v); });
    var list = [];
    d.shape.faces.forEach(function (f, fi) {
      var n = rot(d.q, f.n);
      if (n[2] > 0 || c.trans) list.push({ f: f, n: n, fi: fi });
    });
    list.sort(function (a, b) { return a.n[2] - b.n[2]; });
    var pat = c.tex !== "nenhuma" && c.intTex > 0 ? padraoDe(c) : null;
    list.forEach(function (it) {
      var f = it.f, n = it.n, frente = n[2] > 0;
      var l = Math.max(0, dot(n, LUZ));
      var br = (1 - c.contraste) + c.contraste * l;
      if (!frente) br *= 0.55;
      var col = [c.rgb[0] * br, c.rgb[1] * br, c.rgb[2] * br];
      if (c.metal > 0) {
        var env = 0.3 + 0.7 * Math.abs(Math.sin(dot(n, [0.32, -0.82, 0.47]) * 3.3));
        col = misturar(col, [c.claro[0] * env * 1.15, c.claro[1] * env * 1.15, c.claro[2] * env * 1.15], c.metal * 0.6);
      }
      var path = function () {
        cx.beginPath();
        f.idx.forEach(function (vi, k) {
          var x = px + vs[vi][0] * S, y = py + vs[vi][1] * S;
          if (k === 0) cx.moveTo(x, y);
          else cx.lineTo(x, y);
        });
        cx.closePath();
      };
      path();
      cx.fillStyle = rgba(col, frente ? c.opac : c.opac * 0.6);
      cx.fill();
      if (frente && pat) {
        var uu = rot(d.q, f.u), vv = rot(d.q, f.v), cc = rot(d.q, f.c), gk = c.escTex / 40, ox = (it.fi * 61) % 256, oy = (it.fi * 97) % 256;
        cx.save();
        cx.transform(uu[0] * S, uu[1] * S, vv[0] * S, vv[1] * S, px + cc[0] * S, py + cc[1] * S);
        cx.scale(gk, gk);
        cx.translate(-ox, -oy);
        cx.beginPath();
        f.idx.forEach(function (vi, k) {
          var pv = sub(d.shape.verts[vi], f.c), lx = dot(pv, f.u) / gk + ox, ly = dot(pv, f.v) / gk + oy;
          if (k === 0) cx.moveTo(lx, ly);
          else cx.lineTo(lx, ly);
        });
        cx.closePath();
        cx.globalAlpha = d.alpha * c.intTex * Math.min(1, 0.4 + c.opac);
        cx.fillStyle = pat;
        cx.fill();
        cx.restore();
      }
      if (frente && c.brilho > 0) {
        var sp = Math.pow(Math.max(0, dot(n, MEIO)), 16 + 100 * c.brilho);
        if (sp > 0.015) {
          var fc = rot(d.q, f.c), hx = px + fc[0] * S + LUZ[0] * S * 0.14, hy = py + fc[1] * S + LUZ[1] * S * 0.14, hr = S * (0.3 + 0.3 * (1 - c.brilho * 0.5));
          var gr = cx.createRadialGradient(hx, hy, 0, hx, hy, hr);
          var tint = c.metal > 0 ? misturar([255, 255, 255], c.claro, c.metal * 0.7) : [255, 255, 255];
          gr.addColorStop(0, rgba(tint, Math.min(0.95, sp * c.brilho * 1.1)));
          gr.addColorStop(1, rgba(tint, 0));
          cx.save();
          path();
          cx.clip();
          cx.fillStyle = gr;
          cx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
          cx.restore();
        }
      }
      path();
      if (c.espAr > 0 && c.alAr > 0) {
        cx.strokeStyle = rgba(c.ar, c.alAr);
        cx.lineWidth = c.espAr;
        cx.lineJoin = "round";
        cx.stroke();
      }
      if (!frente) return;
      var texto = function (rotulo, alfa) {
        cx.font = c.fonte.replace("{s}", d.shape.fs * c.tamNum);
        cx.textAlign = "center";
        cx.textBaseline = "middle";
        if (c.brNum > 0) { cx.shadowColor = rgba(c.num, 0.95); cx.shadowBlur = 3 + 12 * c.brNum; }
        else if (c.sombra) { cx.shadowColor = "rgba(0,0,0,0.6)"; cx.shadowBlur = 2; }
        if (c.espNum > 0) { cx.lineWidth = c.espNum / S; cx.lineJoin = "round"; cx.strokeStyle = rgba(c.cont, alfa); cx.strokeText(rotulo, 0, 0); }
        cx.fillStyle = rgba(c.num, alfa);
        cx.fillText(rotulo, 0, 0);
      };
      if (d.shape.vlabels) {
        if (n[2] > 0.12) {
          var vl = d.vl || d.shape.vlabels;
          f.idx.forEach(function (vi) {
            var vv2 = d.shape.verts[vi], dirv = norm(sub(vv2, f.c));
            var P = rot(d.q, add(f.c, mul(sub(vv2, f.c), 0.5)));
            var V2 = mul(dirv, -1), U = rot(d.q, cross(V2, f.n)), V = rot(d.q, V2);
            cx.save();
            cx.transform(U[0] * S, U[1] * S, V[0] * S, V[1] * S, px + P[0] * S, py + P[1] * S);
            texto(vl[vi], Math.min(1, n[2] * 3));
            cx.restore();
          });
        }
      } else if (n[2] > 0.3) {
        var u = rot(d.q, f.u), v = rot(d.q, f.v), cp = rot(d.q, f.c);
        cx.save();
        cx.transform(u[0] * S, u[1] * S, v[0] * S, v[1] * S, px + cp[0] * S, py + cp[1] * S);
        texto(d.fl ? d.fl[it.fi] : f.label, Math.min(1, n[2] * 1.4));
        cx.restore();
      }
    });
    cx.restore();
  }


  function iniciarEtapa() {
    atual = fila.shift() || null;
    if (!atual) return;
    ensure();
    var now = Date.now(), n = atual.dados.length;
    while (dice.length + n > MAX_DICE) {
      var velho = -1;
      for (var i = 0; i < dice.length; i++) if (dice[i].fase === "fim") { velho = i; break; }
      if (velho < 0) break;
      dice.splice(velho, 1);
    }
    atual.objs = [];
    atual.dados.forEach(function (dd, i) {
      var d = spawn(dd.kind, Math.min(i * 0.03, 0.3));
      d.etapa = atual;
      atual.objs.push(d);
      if (atual.agitar) {
        d.prev = dd.prev || null;
        if (d.prev) { d.prev.obj = d; d.leitura = d.prev.leitura || null; d.parte = 0; }
        d.fase = "agitar";
        d.fimEm = d.t0 + atual.agitar;
        d.shakeStart = now;
        d.wt = [0, 0, 0];
        ancoraBaixo(d);
        d.x = d.ax;
        d.y = d.ay;
        d.h = 40;
        var sondas = [0, 1, 2].map(function () { var r = simular(d.shape, d.R, inicioCopo(d)); return (r.n - 1) * r.dt; }).sort();
        d.shakeEnd = Math.max(now + 150, d.fimEm - sondas[1] * 1000 - 300);
      } else {
        d.traj = dd.traj;
        d.leitura = dd.leitura || null;
        d.parte = dd.parte || 0;
        d.tl = d.t0;
        d.fimEm = d.t0 + (d.traj.n - 1) * d.traj.dt * 1000 / d.rate;
        aplicarFrame(d, 0, 0);
      }
    });
    atual.fim = atual.objs.reduce(function (m, o) { return Math.max(m, o.fimEm); }, 0);
    start();
  }

  function agendarFlush() {
    if (flushTimer) return;
    flushTimer = window.setTimeout(function () {
      flushTimer = null;
      if (ocupado()) return;
      var lista = aguardando;
      aguardando = [];
      lista.forEach(function (fn) {
        try { fn(); } catch (e) { }
      });
    }, 250);
  }

  function ocupado() {
    return !!(atual || fila.length || lote.length);
  }

  function fecharLote() {
    loteAgendado = false;
    var rolls = lote;
    lote = [];
    var etapa = null;
    rolls.forEach(function (r) {
      /* Todos os dados da mesma rolagem são jogados JUNTOS (como na mesa), até o limite que cabe na tela. */
      var chave = (r.lanc == null ? "x" : r.lanc) + "|" + (r.agitar || "");
      var novo = !etapa || etapa.chave !== chave || etapa.dados.length + r.dados.length > MAX_DICE;
      if (novo) {
        etapa = { sides: r.sides, chave: chave, orig: r.orig, agitar: r.agitar || 0, dados: [] };
        fila.push(etapa);
      }
      r.dados.forEach(function (dd) { etapa.dados.push(dd); });
    });
    if (!atual) iniciarEtapa();
    if (!ocupado()) agendarFlush();
    start();
  }

  function frame(now) {
    raf = null;
    var dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    var agora = Date.now();
    if (atual && agora >= atual.fim) {
      if (!fila.length) {
        atual = null;
        agendarFlush();
      } else if (agora >= atual.fim + 350) iniciarEtapa();
    } else if (!atual && fila.length) iniciarEtapa();
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    dice.forEach(function (d) { step(d, dt); });
    dice = dice.filter(function (d) { return d.alpha > 0; });
    dice.forEach(render);
    if (dice.length || atual || fila.length) raf = window.requestAnimationFrame(frame);
    else cx.clearRect(0, 0, W, H);
  }

  function start() {
    if (cv && raf == null) {
      last = performance.now();
      raf = window.requestAnimationFrame(frame);
    }
  }

  var LADOS = [4, 6, 8, 10, 12, 20, 100];

  /* Lança os dados na simulação física AGORA e devolve o valor que ficou para cima. A animação toca depois. */
  function jogar(sides, agitar, prev, leitura) {
    try {
      if (reduzido()) return null;
      sides = Number(sides);
      if (LADOS.indexOf(sides) < 0 || (agitar && sides === 100)) return null;
      ensure();
      if (!(W > 0 && H > 0)) return null;
      var orig = null;
      if (!agitar && origemFn && lancadorId != null) {
        try { orig = origemFn(lancadorId) || null; } catch (e) { orig = null; }
      }
      var dados = [], valor = null;
      if (agitar) dados.push({ kind: sides, prev: prev || null });
      else {
        var partes = (sides === 100 ? ["tens", "units"] : [sides]).map(function (kind) {
          var o = { kind: kind, shape: getShape(kind), R: raioDoDado() };
          var lab = lancarFisico(o, function () { return inicioLivre(o, orig); });
          dados.push({ kind: kind, traj: o.traj, leitura: leitura || null, parte: dados.length });
          return valorDoRotulo(kind, lab);
        });
        valor = sides === 100 ? (partes[0] + partes[1] || 100) : partes[0];
        if (leitura) { leitura.falta = dados.length; leitura.esperado = valor; }
      }
      lote.push({ sides: sides, value: valor, orig: orig, lanc: agitar ? null : lancadorId, agitar: agitar || 0, dados: dados });
      if (!loteAgendado) {
        loteAgendado = true;
        Promise.resolve().then(fecharLote);
      }
      return agitar ? true : valor;
    } catch (e) {
      return null;
    }
  }

  function rolar(sides) {
    var v = jogar(sides, 0);
    return typeof v === "number" ? v : null;
  }

  /* Lança o dado e entrega o número SÓ quando ele para, lido da face de cima: cb(valorLido, valorSimulado).
     Devolve false se os dados 3D não estiverem disponíveis (quem chamou decide o que fazer). */
  function lancarELer(sides, cb) {
    var l = novaLeitura(sides, cb);
    var v = jogar(sides, 0, null, l);
    if (typeof v !== "number") return false;
    l.timer = window.setTimeout(function () { /* rede de segurança: aba oculta por muito tempo */
      if (l.sides === 100) {
        if (l.vals[0] == null) l.vals[0] = v >= 100 ? 0 : Math.floor(v / 10) * 10;
        if (l.vals[1] == null) l.vals[1] = v % 10;
      } else if (l.vals[0] == null) l.vals[0] = v;
      l.falta = 0;
      concluirLeitura(l);
    }, 60000);
    return true;
  }

  function lancar(sides) {
    return rolar(sides);
  }

  function prever(sides, ms, aoLer) {
    sides = Number(sides);
    var entrada = { sides: sides, value: null, t: Date.now(), obj: null, leitura: null };
    if (typeof aoLer === "function") { entrada.leitura = novaLeitura(sides, aoLer); entrada.leitura.falta = 1; }
    previstos = previstos.filter(function (p) { return p.sides !== sides && Date.now() - p.t < 20000; });
    previstos.push(entrada);
    if (!(Number(ms) > 0 && jogar(sides, Number(ms), entrada))) entrada.value = 1 + Math.floor(Math.random() * sides);
    return entrada.value;
  }

  function consumir(sides) {
    for (var i = 0; i < previstos.length; i++) {
      if (previstos[i].sides !== sides) continue;
      var p = previstos[i];
      if (p.value == null && p.obj && p.obj.fase === "agitar") {
        try { lancarDoCopo(p.obj); } catch (e) { }
      }
      previstos.splice(i, 1);
      return p.value;
    }
    return null;
  }

  function aoTerminar(fn) {
    if (!ocupado()) fn();
    else aguardando.push(fn);
  }

  /* ---- Diagnóstico e ajuste ao vivo (usado pela aba "Dados") ---- */
  var PADROES = JSON.stringify({ REST: REST, MU: MU, REST_P: REST_P, MU_P: MU_P, ESCALA_TEMPO: ESCALA_TEMPO, LANCE: LANCE, COPO: COPO });

  function configAtual() {
    return JSON.parse(JSON.stringify({ REST: REST, MU: MU, REST_P: REST_P, MU_P: MU_P, ESCALA_TEMPO: ESCALA_TEMPO, LANCE: LANCE, COPO: COPO }));
  }

  function configurar(c) {
    c = c || {};
    function num(v, atual, min, max) { v = Number(v); return isFinite(v) ? Math.max(min, Math.min(max, v)) : atual; }
    if (c.REST != null) REST = num(c.REST, REST, 0, 1);
    if (c.MU != null) MU = num(c.MU, MU, 0, 2);
    if (c.REST_P != null) REST_P = num(c.REST_P, REST_P, 0, 1);
    if (c.MU_P != null) MU_P = num(c.MU_P, MU_P, 0, 2);
    if (c.ESCALA_TEMPO != null) ESCALA_TEMPO = num(c.ESCALA_TEMPO, ESCALA_TEMPO, 0.05, 3);
    [["LANCE", LANCE], ["COPO", COPO]].forEach(function (par) {
      var novo = c[par[0]];
      if (!novo) return;
      Object.keys(par[1]).forEach(function (k) {
        var f = novo[k];
        if (f && f.length === 2 && isFinite(+f[0]) && isFinite(+f[1])) { par[1][k][0] = Math.min(+f[0], +f[1]); par[1][k][1] = Math.max(+f[0], +f[1]); }
      });
    });
    return configAtual();
  }

  function restaurarPadroes() { return configurar(JSON.parse(PADROES)); }

  /* Lê a face de cima dos dados que estão na tela. Dados ainda em movimento voltam com valor null. */
  function lerMesa() {
    return dice.map(function (d) {
      var parado = d.fase === "fim";
      return { id: d.id, kind: d.kind, parado: parado, t0: d.t0, valor: parado ? valorDoRotulo(d.kind, rotuloTopo(d.shape, d.q)) : null };
    });
  }

  /* Lança n dados SEM animação e acumula a contagem das faces (teste de justiça e de comportamento). */
  function estatisticaLote(sides, n, acc) {
    sides = Number(sides);
    if (LADOS.indexOf(sides) < 0) return null;
    ensure();
    if (!(W > 0 && H > 0)) return null;
    acc = acc || { contagem: {}, duracoes: [], calmos: 0, total: 0, ms: 0 };
    var kinds = sides === 100 ? ["tens", "units"] : [sides], t0 = performance.now();
    for (var i = 0; i < n; i++) {
      var partes = kinds.map(function (k) {
        var sh = getShape(k), R = raioDoDado(), o = { kind: k, shape: sh, R: R };
        var r = simular(sh, R, inicioLivre(o, null));
        if (r.rest) acc.calmos++;
        acc.duracoes.push((r.n - 1) * r.dt);
        return valorDoRotulo(k, rotuloTopo(sh, r.q));
      });
      var v = sides === 100 ? (partes[0] + partes[1] || 100) : partes[0];
      acc.contagem[v] = (acc.contagem[v] || 0) + 1;
      acc.total++;
    }
    acc.ms += performance.now() - t0;
    return acc;
  }

  /* ---- Aparência: API usada pela aba "Dados" ---- */
  var PREDEFINIDOS = [
    { id: "classico", nome: "Clássico" },
    { id: "rubi", nome: "Rubi", skin: { cor: "#b3122a", opacidade: 0.82, brilho: 0.9, contraste: 0.7, corNumero: "#ffe9ec", aresta: "#5a0010", alphaAresta: 0.7, brilhoNumero: 0.15 } },
    { id: "esmeralda", nome: "Esmeralda", skin: { cor: "#0f9d58", opacidade: 0.8, brilho: 0.9, contraste: 0.7, corNumero: "#ffe9a8", aresta: "#064d2a", alphaAresta: 0.7 } },
    { id: "safira", nome: "Safira", skin: { cor: "#1d4ed8", opacidade: 0.8, brilho: 0.9, contraste: 0.7, corNumero: "#e0f0ff", aresta: "#0a2470", alphaAresta: 0.7 } },
    { id: "obsidiana", nome: "Obsidiana", skin: { cor: "#14141c", brilho: 1, contraste: 0.75, corNumero: "#c08cff", brilhoNumero: 0.6, textura: "galaxia", corTextura: "#5b3aa8", intensidadeTextura: 0.4, escalaTextura: 1.3, aresta: "#000000", alphaAresta: 0.9 } },
    { id: "marfim", nome: "Marfim", skin: { cor: "#efe6d2", corNumero: "#2b1d12", sombraNumero: false, textura: "granito", corTextura: "#8a7a60", intensidadeTextura: 0.5, brilho: 0.25, contraste: 0.5 } },
    { id: "ouro", nome: "Ouro", skin: { cor: "#d4a017", metal: 0.9, brilho: 0.9, contraste: 0.75, corNumero: "#3b2600", sombraNumero: false, aresta: "#6b4e00", alphaAresta: 0.8 } },
    { id: "prata", nome: "Prata", skin: { cor: "#b8c0cc", metal: 0.9, brilho: 0.9, contraste: 0.75, corNumero: "#1d2430", sombraNumero: false, aresta: "#4a5260", alphaAresta: 0.8 } },
    { id: "bronze", nome: "Bronze", skin: { cor: "#a0612c", metal: 0.8, brilho: 0.8, contraste: 0.72, corNumero: "#fff1dc", aresta: "#4a2a10", alphaAresta: 0.8 } },
    { id: "marmore", nome: "Mármore", skin: { cor: "#f1f1ee", textura: "marmore", corTextura: "#5f6672", intensidadeTextura: 0.75, escalaTextura: 1.4, brilho: 0.6, contraste: 0.5, corNumero: "#202226", sombraNumero: false } },
    { id: "galaxia", nome: "Galáxia", skin: { cor: "#10143a", textura: "galaxia", corTextura: "#7a4cff", intensidadeTextura: 0.9, escalaTextura: 1.2, brilho: 0.5, corNumero: "#ffffff", brilhoNumero: 0.5 } },
    { id: "madeira", nome: "Madeira", skin: { cor: "#8b5a2b", textura: "madeira", corTextura: "#3b2210", intensidadeTextura: 0.9, brilho: 0.1, contraste: 0.55, corNumero: "#ffe9c4", fonte: "serif" } },
    { id: "neon", nome: "Neon", skin: { cor: "#0b0b12", brilho: 0.3, contraste: 0.4, corNumero: "#39ff88", brilhoNumero: 1, sombraNumero: false, aresta: "#39ff88", alphaAresta: 0.55, espAresta: 1.6 } },
    { id: "lava", nome: "Lava", skin: { cor: "#2a0a05", textura: "lava", corTextura: "#ff6a00", intensidadeTextura: 1, escalaTextura: 1.3, brilho: 0.3, corNumero: "#ffd9a0", brilhoNumero: 0.7 } },
    { id: "gelo", nome: "Gelo", skin: { cor: "#9fe6ff", opacidade: 0.6, brilho: 1, contraste: 0.5, corNumero: "#05314a", sombraNumero: false, aresta: "#e8fbff", alphaAresta: 0.8 } },
    { id: "carbono", nome: "Carbono", skin: { cor: "#16161a", textura: "carbono", intensidadeTextura: 1, escalaTextura: 0.8, brilho: 0.6, corNumero: "#ff3b3b", brilhoNumero: 0.4 } }
  ];

  function alvos(alvo) { return alvo === "todos" ? CHAVES : (CHAVES.indexOf(String(alvo)) >= 0 ? [String(alvo)] : []); }
  function aparenciaAtual() { var o = {}; CHAVES.forEach(function (k) { o[k] = JSON.parse(JSON.stringify(SKINS[k])); }); return o; }
  function definirAparencia(alvo, parcial) {
    alvos(alvo).forEach(function (k) { SKINS[k] = limparSkin(parcial, SKINS[k]); });
    salvarSkins();
    return aparenciaAtual();
  }
  function aplicarPredefinido(id, alvo) {
    var p = null;
    PREDEFINIDOS.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return aparenciaAtual();
    alvos(alvo).forEach(function (k) { SKINS[k] = p.skin ? limparSkin(p.skin, skinPadrao(k)) : skinPadrao(k); });
    salvarSkins();
    return aparenciaAtual();
  }
  function restaurarAparencia() { CHAVES.forEach(function (k) { SKINS[k] = skinPadrao(k); }); salvarSkins(); return aparenciaAtual(); }
  function exportarAparencia() { return JSON.stringify(aparenciaAtual()); }
  function importarAparencia(texto) {
    try {
      var o = JSON.parse(texto);
      if (!o || typeof o !== "object") return false;
      var algum = false;
      CHAVES.forEach(function (k) { if (o[k] && typeof o[k] === "object") { SKINS[k] = limparSkin(o[k], skinPadrao(k)); algum = true; } });
      if (algum) salvarSkins();
      return algum;
    } catch (e) { return false; }
  }

  /* Desenha um dado de amostra (sem lançar) num contexto 2D qualquer, girando conforme o ângulo. */
  function desenharAmostra(ctx, chave, x, y, R, ang) {
    chave = String(chave);
    if (CHAVES.indexOf(chave) < 0 || !ctx) return;
    var kind = chave === "100" ? "tens" : Number(chave), salvo = cx;
    cx = ctx;
    try {
      var eixo = norm([0.35, 1, 0.2]), sn = Math.sin(ang / 2);
      var giro = [eixo[0] * sn, eixo[1] * sn, eixo[2] * sn, Math.cos(ang / 2)], incl = [Math.sin(-0.3), 0, 0, Math.cos(-0.3)];
      render({ kind: kind, shape: getShape(kind), R: R, x: x, y: y, h: 0, q: qnorm(qmul(incl, giro)), alpha: 1, t0: 0, fl: null, vl: null });
    } finally { cx = salvo; }
  }

  window.Dados3D = {
    lancar: lancar,
    rolar: rolar,
    lancarELer: lancarELer,
    prever: prever,
    consumir: consumir,
    ocupado: ocupado,
    aoTerminar: aoTerminar,
    lancador: function (id) { lancadorId = id == null ? null : id; },
    lancadorAtual: function () { return lancadorId; },
    provedorOrigem: function (fn) { origemFn = typeof fn === "function" ? fn : null; },
    configAtual: configAtual,
    configurar: configurar,
    restaurarPadroes: restaurarPadroes,
    lerMesa: lerMesa,
    estatisticaLote: estatisticaLote,
    suportado: function () { return !reduzido(); },
    maxNaTela: MAX_DICE,
    aparencia: {
      atual: aparenciaAtual, definir: definirAparencia, predefinidos: function () { return PREDEFINIDOS.map(function (p) { return { id: p.id, nome: p.nome, skin: p.skin || null }; }); },
      aplicarPredefinido: aplicarPredefinido, restaurar: restaurarAparencia, exportar: exportarAparencia, importar: importarAparencia,
      desenharAmostra: desenharAmostra, fontes: function () { return Object.keys(FONTES); }, texturas: function () { return TEXTURAS.slice(); }, chaves: function () { return CHAVES.slice(); }, padrao: function (k) { return skinPadrao(String(k)); }
    }
  };
})();

/* Segura-visual: enquanto os dados rolam e o golpe é animado, a tela continua mostrando
   o PV / estado de morte de ANTES do dano. O dano real já foi calculado, mas só aparece
   depois que os dados param e a animação do ataque termina (liberar). */
(function () {
  if (window.VisualCombate) return;
  var presos = {}, pendentes = [], timer = null, TEMPO_MAX = 20000;
  function chave(t) { return t && t.id != null ? String(t.id) : t && t.nome; }
  function ativo() { return Object.keys(presos).length > 0; }
  function segurar(t) {
    try {
      if (!t || !window.Dados3D || !window.Dados3D.ocupado()) return;
      var k = chave(t);
      if (k == null || presos[k]) return;
      presos[k] = { hp: t.hp, hpTemp: t.hpTemp, morto: t.morto };
      if (!timer) timer = window.setTimeout(liberar, TEMPO_MAX);
    } catch (e) { }
  }
  function ver(t) {
    var k = chave(t);
    return k != null && presos[k] ? presos[k] : null;
  }
  function depois(fn) {
    if (pendentes.indexOf(fn) < 0) pendentes.push(fn);
  }
  function liberar() {
    if (timer) { window.clearTimeout(timer); timer = null; }
    var tinha = ativo(), fila = pendentes;
    presos = {};
    pendentes = [];
    if (!tinha && !fila.length) return;
    fila.forEach(function (fn) { try { fn(); } catch (e) { } });
  }
  window.VisualCombate = { segurar: segurar, ver: ver, ativo: ativo, depois: depois, liberar: liberar };
})();
