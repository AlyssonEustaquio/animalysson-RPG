/* Efeitos de magia: cada escola/tipo de dano tem sua própria arte. */
(function (global) {
  "use strict";
  var B = global.__EfeitosBase, E = B.E, TAU = B.TAU, eo = B.eo, ease = B.ease, cl = B.cl, rgba = B.rgba, rng = B.rng;
  var glow = B.glow, anel = B.anel, faiscas = B.faiscas, estrela = B.estrela, raio = B.raio, tracar = B.tracar, nuvem = B.nuvem, trilha = B.trilha;

  /* Orbe genérico que voa até o alvo (usado por vários tipos). */
  function orbe(g, p, o, ate, cor, cor2, raioU) {
    var t = ease(cl(p, 0, ate)), x = o.L * t, y = Math.sin(Math.PI * t) * -o.u * 0.12, r = o.u * raioU;
    if (t < 1) {
      trilha(g, x, y, cor, o.u * 1.1, r * 1.3, 0.55);
      glow(g, x, y, r * 2.4, cor, 0.7);
      g.fillStyle = rgba(cor2, 1);
      g.beginPath();
      g.arc(x, y, r * 0.75, 0, TAU);
      g.fill();
    }
  }
  function chamas(g, seed, x, y, p, r, n) {
    var R = rng(seed);
    for (var i = 0; i < n; i++) {
      var an = R() * TAU, d = R() * r * eo(p), sz = r * (0.16 + R() * 0.2) * (1 - p * 0.7);
      var cor = R() > 0.5 ? [255, 120, 30] : [255, 205, 70];
      g.fillStyle = rgba(cor, (1 - p) * 0.9);
      g.beginPath();
      g.moveTo(x + Math.cos(an) * d, y + Math.sin(an) * d - sz * 2.2 * p);
      g.quadraticCurveTo(x + Math.cos(an) * d + sz, y + Math.sin(an) * d, x + Math.cos(an) * d, y + Math.sin(an) * d + sz);
      g.quadraticCurveTo(x + Math.cos(an) * d - sz, y + Math.sin(an) * d, x + Math.cos(an) * d, y + Math.sin(an) * d - sz * 2.2 * p);
      g.fill();
    }
  }

  E.raioFogo = function (g, p, o) {
    var u = o.u;
    orbe(g, p, o, 0.5, [255, 130, 35], [255, 235, 140], 0.13);
    if (p > 0.45) {
      var q = cl(p, 0.45, 1);
      glow(g, o.L, 0, u * 0.7 * eo(q), [255, 150, 40], (1 - q) * 0.9);
      chamas(g, o.seed, o.L, 0, q, u * 0.55, 10);
    }
  };
  E.bolaFogo = function (g, p, o) {
    var u = o.u, R = (o.area || 3) * u;
    orbe(g, p, o, 0.38, [255, 120, 30], [255, 240, 150], 0.22);
    chamas(g, o.seed + 3, o.L * ease(cl(p, 0, 0.38)), 0, 0.3, u * 0.4, 6);
    if (p > 0.36) {
      var q = cl(p, 0.36, 1), e = eo(q), cx = o.L, cy = 0;
      glow(g, cx, cy, R * 1.15 * e, [255, 90, 20], (1 - q) * 0.75);
      g.fillStyle = rgba([255, 130, 35], (1 - q * 0.9) * 0.55);
      g.beginPath();
      g.arc(cx, cy, R * e, 0, TAU);
      g.fill();
      g.fillStyle = rgba([255, 215, 90], (1 - q) * 0.8);
      g.beginPath();
      g.arc(cx, cy, R * 0.6 * e, 0, TAU);
      g.fill();
      g.fillStyle = rgba([255, 255, 235], (1 - q * 1.4) * 0.95);
      g.beginPath();
      g.arc(cx, cy, R * 0.3 * e, 0, TAU);
      g.fill();
      anel(g, cx, cy, R * 1.05 * e, [255, 200, 120], (1 - q) * 0.8, 4);
      chamas(g, o.seed, cx, cy, q, R * 0.9, 26);
      nuvem(g, o.seed + 9, cx, cy, q, [70, 60, 55], 8, R * 0.9, 0.35 * q);
    }
  };
  E.gelo = function (g, p, o) {
    var u = o.u, t = ease(cl(p, 0, 0.42)), x = o.L * t;
    if (p < 0.42) {
      for (var i = 0; i < 3; i++) {
        var oy = (i - 1) * u * 0.12 * Math.sin(Math.PI * t), ox = x - i * u * 0.12;
        g.save();
        g.translate(ox, oy);
        g.fillStyle = rgba([205, 242, 255], 0.95);
        g.strokeStyle = rgba([120, 210, 255], 1);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(u * 0.22, 0);
        g.lineTo(0, -u * 0.07);
        g.lineTo(-u * 0.16, 0);
        g.lineTo(0, u * 0.07);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      glow(g, x, 0, u * 0.35, [130, 215, 255], 0.5);
    } else {
      var q = cl(p, 0.42, 1), cx = o.L;
      glow(g, cx, 0, u * 0.9 * eo(q), [140, 220, 255], (1 - q) * 0.7);
      for (var k = 0; k < 6; k++) {
        var an = k * Math.PI / 3, len = u * 0.75 * eo(q);
        g.strokeStyle = rgba([225, 250, 255], (1 - q) * 0.95);
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(cx, 0);
        g.lineTo(cx + Math.cos(an) * len, Math.sin(an) * len);
        g.stroke();
        for (var s = -1; s <= 1; s += 2) {
          g.beginPath();
          g.moveTo(cx + Math.cos(an) * len * 0.6, Math.sin(an) * len * 0.6);
          g.lineTo(cx + Math.cos(an + s * 0.6) * len * 0.85, Math.sin(an + s * 0.6) * len * 0.85);
          g.stroke();
        }
      }
      faiscas(g, o.seed, cx, 0, q, [235, 250, 255], 12, u * 0.8);
    }
  };
  E.relampago = function (g, p, o) {
    var u = o.u, flick = Math.floor(p * 14) % 2 ? 1 : 0.55, R = rng(o.seed + Math.floor(p * 9)), fade = 1 - cl(p, 0.6, 1);
    if (p > 0.05) {
      var pts = raio(g, R, 0, 0, o.L, 0, u * 0.25, 10);
      tracar(g, pts, [120, 150, 255], 0.5 * fade * flick, u * 0.2);
      tracar(g, pts, [255, 250, 160], 0.95 * fade * flick, u * 0.075);
      for (var b = 0; b < 3; b++) {
        var i = 2 + Math.floor(R() * 6), q0 = pts[i];
        tracar(g, raio(g, R, q0[0], q0[1], q0[0] + u * 0.6, q0[1] + (R() - 0.5) * u * 1.2, u * 0.12, 4), [255, 250, 190], 0.7 * fade * flick, u * 0.04);
      }
      glow(g, o.L, 0, u * 0.8, [255, 245, 150], 0.7 * fade * flick);
      faiscas(g, o.seed, o.L, 0, cl(p, 0.1, 1), [255, 255, 200], 10, u * 0.6);
    }
  };
  E.acido = function (g, p, o) {
    var u = o.u;
    orbe(g, p, o, 0.45, [150, 230, 55], [225, 255, 140], 0.12);
    if (p > 0.43) {
      var q = cl(p, 0.43, 1), R = rng(o.seed);
      glow(g, o.L, 0, u * 0.6 * eo(q), [150, 230, 55], (1 - q) * 0.7);
      for (var i = 0; i < 12; i++) {
        var an = R() * TAU, d = u * (0.15 + R() * 0.5) * eo(q);
        g.fillStyle = rgba(i % 3 ? [150, 230, 55] : [225, 255, 140], (1 - q) * 0.95);
        g.beginPath();
        g.arc(o.L + Math.cos(an) * d, Math.sin(an) * d + q * u * 0.2, u * (0.03 + R() * 0.05) * (1 - q * 0.4), 0, TAU);
        g.fill();
      }
      for (var b = 0; b < 4; b++) {
        g.strokeStyle = rgba([225, 255, 140], (1 - q) * 0.8);
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(o.L + (R() - 0.5) * u * 0.6, (R() - 0.5) * u * 0.6 - q * u * 0.3, u * 0.05 + q * u * 0.04, 0, TAU);
        g.stroke();
      }
    }
  };
  E.necrotico = function (g, p, o) {
    var u = o.u, R = rng(o.seed), fade = 1 - cl(p, 0.7, 1);
    for (var i = 0; i < 4; i++) {
      var t = ease(cl(p - i * 0.05, 0, 0.5)), ph = i * 1.57, x = o.L * t, y = Math.sin(t * 9 + ph) * u * 0.25 * (1 - t);
      if (t > 0 && t < 1) {
        glow(g, x, y, u * 0.26, [150, 70, 205], 0.7);
        g.fillStyle = rgba([225, 255, 235], 0.9);
        g.beginPath();
        g.arc(x, y - u * 0.02, u * 0.07, 0, TAU);
        g.fill();
        g.fillStyle = rgba([40, 15, 60], 0.95);
        g.fillRect(x - u * 0.035, y - u * 0.04, u * 0.025, u * 0.03);
        g.fillRect(x + u * 0.012, y - u * 0.04, u * 0.025, u * 0.03);
      }
    }
    if (p > 0.45) {
      var q = cl(p, 0.45, 1);
      glow(g, o.L, 0, u * 0.9 * eo(q), [120, 40, 170], (1 - q) * 0.75);
      for (var k = 0; k < 7; k++) {
        var an = R() * TAU, len = u * (0.5 + R() * 0.5) * eo(q);
        tracar(g, raio(g, R, o.L, 0, o.L + Math.cos(an) * len, Math.sin(an) * len, u * 0.1, 5), [95, 255, 150], (1 - q) * 0.9, 2);
      }
      anel(g, o.L, 0, u * 0.6 * q, [150, 70, 205], (1 - q) * 0.9, 3);
    }
  };
  E.radiante = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0.05, 0.4)), fade = 1 - cl(p, 0.65, 1), R = rng(o.seed);
    var gr = g.createLinearGradient(bx, -u * 2.2, bx, 0);
    gr.addColorStop(0, rgba([255, 240, 170], 0));
    gr.addColorStop(1, rgba([255, 225, 110], 0.95 * fade));
    g.fillStyle = gr;
    g.fillRect(bx - u * 0.3 * k, -u * 2.2, u * 0.6 * k, u * 2.2);
    g.fillStyle = rgba([255, 255, 235], 0.9 * fade * k);
    g.fillRect(bx - u * 0.1 * k, -u * 2.2, u * 0.2 * k, u * 2.2);
    if (p > 0.3) {
      var q = cl(p, 0.3, 1);
      glow(g, bx, 0, u * 1.0 * eo(q), [255, 215, 85], (1 - q) * 0.85);
      anel(g, bx, 0, u * 0.7 * eo(q), [255, 235, 150], (1 - q) * 0.9, 3);
      for (var i = 0; i < 8; i++) {
        var an = i / 8 * TAU + q, len = u * 0.9 * eo(q);
        g.strokeStyle = rgba([255, 240, 170], (1 - q) * 0.8);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(bx + Math.cos(an) * u * 0.2, Math.sin(an) * u * 0.2);
        g.lineTo(bx + Math.cos(an) * len, Math.sin(an) * len);
        g.stroke();
      }
      for (var s = 0; s < 8; s++) estrela(g, bx + (R() - 0.5) * u * 1.2, -q * u * 0.9 * R() + u * 0.2, u * 0.06, 4, [255, 250, 200], (1 - q) * 0.9, 0);
    }
  };
  E.misseis = function (g, p, o) {
    var u = o.u, n = o.n || 3, R = rng(o.seed);
    for (var i = 0; i < n; i++) {
      var t = ease(cl(p - i * 0.1, 0, 0.45)), bend = (i - (n - 1) / 2) * u * 0.9, x = o.L * t, y = Math.sin(Math.PI * t) * bend;
      if (t > 0 && t < 1) {
        trilha(g, x, y, [230, 85, 255], u * 0.6, u * 0.09, 0.7);
        glow(g, x, y, u * 0.2, [230, 85, 255], 0.8);
        g.fillStyle = rgba([255, 235, 255], 1);
        g.beginPath();
        g.arc(x, y, u * 0.05, 0, TAU);
        g.fill();
      }
      var q = cl(p - i * 0.1, 0.45, 0.9);
      if (q > 0) {
        estrela(g, o.L + (R() - 0.5) * u * 0.3, (R() - 0.5) * u * 0.3, u * 0.28 * eo(q), 4, [255, 200, 255], (1 - q) * 0.95, q);
        anel(g, o.L, 0, u * 0.45 * q, [230, 85, 255], (1 - q) * 0.8, 2);
      }
    }
  };
  E.nuvem = function (g, p, o) {
    var u = o.u, c = o.c, q = cl(p, 0, 1);
    nuvem(g, o.seed, o.L, 0, q, c, 12, (o.area || 2) * u * 0.8, 0.45);
    nuvem(g, o.seed + 5, o.L, 0, q, o.c2, 5, (o.area || 2) * u * 0.6, 0.25);
    var R = rng(o.seed);
    for (var i = 0; i < 8; i++) {
      g.strokeStyle = rgba(o.c2, (1 - q) * 0.8);
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(o.L + (R() - 0.5) * u * 1.4, (R() - 0.5) * u * 1.0 - q * u * 0.7, u * 0.04 + R() * u * 0.04, 0, TAU);
      g.stroke();
    }
  };
  E.trovao = function (g, p, o) {
    var u = o.u, q = cl(p, 0.05, 1), R = rng(o.seed);
    for (var i = 0; i < 4; i++) {
      var qq = cl(q - i * 0.12, 0, 1);
      if (qq <= 0) continue;
      g.strokeStyle = rgba(i % 2 ? [235, 242, 255] : [115, 165, 255], (1 - qq) * 0.9);
      g.lineWidth = 4 * (1 - qq) + 1;
      g.beginPath();
      for (var a = 0; a <= 40; a++) {
        var an = a / 40 * TAU, r = u * (0.4 + (o.area || 1.5) * 0.45) * eo(qq) + (a % 2 ? 1 : -1) * u * 0.03;
        g.lineTo(o.L + Math.cos(an) * r, Math.sin(an) * r);
      }
      g.closePath();
      g.stroke();
    }
    glow(g, o.L, 0, u * 0.7, [235, 242, 255], (1 - q) * 0.8);
  };
  E.psiquico = function (g, p, o) {
    var u = o.u, q = cl(p, 0, 1);
    for (var i = 0; i < 5; i++) {
      var qq = cl(q - i * 0.1, 0, 1);
      if (qq <= 0) continue;
      g.strokeStyle = rgba(i % 2 ? [255, 105, 200] : [200, 150, 255], (1 - qq) * 0.85);
      g.lineWidth = 3 * (1 - qq) + 1;
      g.beginPath();
      for (var a = 0; a <= 48; a++) {
        var an = a / 48 * TAU, r = u * (0.25 + 0.9 * eo(qq)) * (1 + Math.sin(an * 6 + p * 12) * 0.06);
        g.lineTo(o.L + Math.cos(an) * r, Math.sin(an) * r);
      }
      g.closePath();
      g.stroke();
    }
    g.fillStyle = rgba([255, 205, 240], 0.7 * (1 - q));
    g.beginPath();
    g.ellipse(o.L, -u * 0.55, u * 0.3, u * 0.13, 0, 0, TAU);
    g.fill();
    g.fillStyle = rgba([120, 30, 110], 0.9 * (1 - q));
    g.beginPath();
    g.arc(o.L, -u * 0.55, u * 0.08, 0, TAU);
    g.fill();
  };
  E.cura = function (g, p, o) {
    var u = o.u, q = cl(p, 0, 1), R = rng(o.seed), fade = 1 - cl(p, 0.7, 1);
    glow(g, o.L, 0, u * 0.9, [150, 255, 170], 0.45 * fade * Math.sin(Math.PI * Math.min(1, q * 1.2)));
    anel(g, o.L, 0, u * 0.55 * eo(cl(q, 0, 0.6)), [190, 255, 200], (1 - cl(q, 0, 0.8)) * 0.9, 3);
    for (var i = 0; i < 14; i++) {
      var x = o.L + (R() - 0.5) * u * 0.9, y0 = u * 0.35 - R() * u * 0.2, sp = 0.5 + R() * 0.8, y = y0 - q * sp * u * 1.2;
      if (i % 3 === 0) {
        g.fillStyle = rgba([255, 245, 170], fade);
        g.fillRect(x - u * 0.015, y - u * 0.05, u * 0.03, u * 0.1);
        g.fillRect(x - u * 0.05, y - u * 0.015, u * 0.1, u * 0.03);
      } else estrela(g, x, y, u * 0.045, 4, [255, 250, 190], fade * 0.9, q * 3);
    }
  };
  E.runas = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.35)), fade = 1 - cl(p, 0.7, 1), c = o.c, r = u * 0.75 * k, rot = p * 2.2;
    anel(g, bx, 0, r, c, 0.95 * fade, 3);
    anel(g, bx, 0, r * 0.82, o.c2, 0.8 * fade, 1.5);
    for (var i = 0; i < 16; i++) {
      var an = rot + i / 16 * TAU;
      g.strokeStyle = rgba(c, 0.9 * fade);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(bx + Math.cos(an) * r * 0.86, Math.sin(an) * r * 0.86);
      g.lineTo(bx + Math.cos(an + (i % 3) * 0.04) * r * 0.98, Math.sin(an) * r * 0.98 + (i % 2 ? 2 : -2));
      g.stroke();
    }
    g.strokeStyle = rgba(o.c2, 0.85 * fade);
    g.lineWidth = 1.8;
    g.beginPath();
    for (var s = 0; s <= 6; s++) {
      var a2 = -rot + s * TAU / 3 * 1;
      g.lineTo(bx + Math.cos(a2) * r * 0.78, Math.sin(a2) * r * 0.78);
    }
    g.stroke();
    glow(g, bx, 0, r * 1.1, c, 0.28 * fade);
    if (p > 0.5) {
      var q = cl(p, 0.5, 1);
      for (var m = 0; m < 6; m++) estrela(g, bx + Math.cos(m * 1.05 + rot) * r * 0.4, -q * u * 0.8 + Math.sin(m * 1.05) * r * 0.2, u * 0.05, 4, o.c2, (1 - q), 0);
    }
  };
  E.sopro = function (g, p, o) {
    var u = o.u, R = rng(o.seed), q = cl(p, 0, 1), len = Math.max(o.L, u * 2.5), spread = 0.45;
    for (var i = 0; i < 70; i++) {
      var t = (i / 70 + p * 0.9) % 1, d = len * t, ang = (R() - 0.5) * spread * 2 * (0.3 + t), sz = u * (0.1 + t * 0.35);
      var ex = d * Math.cos(ang), ey = d * Math.sin(ang), a = Math.sin(Math.PI * t) * 0.55 * (1 - cl(p, 0.8, 1));
      glow(g, ex, ey, sz, i % 3 ? o.c : o.c2, a);
    }
    glow(g, u * 0.3, 0, u * 0.5 * (1 - q), o.c2, 0.7);
  };
  E.orbe = function (g, p, o) {
    var u = o.u;
    orbe(g, p, o, 0.45, o.c, o.c2, 0.14);
    if (p > 0.43) {
      var q = cl(p, 0.43, 1);
      glow(g, o.L, 0, u * 0.8 * eo(q), o.c, (1 - q) * 0.85);
      anel(g, o.L, 0, u * 0.6 * q, o.c2, 1 - q, 3);
      faiscas(g, o.seed, o.L, 0, q, o.c2, 12, u * 0.7);
    }
  };
})(window);
