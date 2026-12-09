/* Efeitos extras: ataques naturais e estados que antes caíam em arte genérica,
   mais os glifos das escolas de magia. */
(function (global) {
  "use strict";
  var B = global.__EfeitosBase, E = B.E, TAU = B.TAU, eo = B.eo, ease = B.ease, cl = B.cl, rgba = B.rgba, rng = B.rng;
  var glow = B.glow, anel = B.anel, faiscas = B.faiscas, estrela = B.estrela, tracar = B.tracar, nuvem = B.nuvem, trilha = B.trilha;

  function onda(g, x0, y0, x1, y1, amp, fase, n, cor, a, w) {
    var pts = [], dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len;
    for (var i = 0; i <= n; i++) {
      var t = i / n, d = Math.sin(t * 9 + fase) * amp * Math.sin(Math.PI * t);
      pts.push([x0 + dx * t + nx * d, y0 + dy * t + ny * d]);
    }
    tracar(g, pts, cor, a, w);
    return pts;
  }
  function coracao(g, x, y, s, cor, a) {
    g.fillStyle = rgba(cor, a);
    g.beginPath();
    g.moveTo(x, y + s * 0.9);
    g.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.1, x, y - s * 0.35);
    g.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
    g.fill();
  }

  /* ---------- Ataques naturais novos ---------- */
  E.bicada = function (g, p, o) {
    var u = o.u, bx = o.L, k = p < 0.3 ? eo(p / 0.3) : 1, fade = 1 - cl(p, 0.6, 1), r = u * 0.55 * (1 - k) + u * 0.08;
    for (var s = -1; s <= 1; s += 2) {
      g.fillStyle = rgba(s < 0 ? [235, 170, 60] : [210, 140, 45], fade);
      g.beginPath();
      g.moveTo(bx - r - u * 0.5, s * u * 0.12);
      g.lineTo(bx - r - u * 0.5, s * u * 0.01);
      g.lineTo(bx - r, 0);
      g.closePath();
      g.fill();
    }
    if (o.hit && p > 0.28) {
      var q = cl(p, 0.28, 1);
      faiscas(g, o.seed, bx, 0, q, [215, 40, 50], 6, u * 0.45);
      for (var i = 0; i < 5; i++) {
        g.strokeStyle = rgba([60, 55, 55], (1 - q) * 0.8);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(bx - u * 0.1, -u * 0.1 + i * u * 0.05);
        g.lineTo(bx - u * 0.45 * q, -u * 0.35 - i * u * 0.05 + q * u * 0.4);
        g.stroke();
      }
    }
  };
  E.chicote = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.4)), fade = 1 - cl(p, 0.6, 1), pts;
    var xe = bx * k, fase = p * 22;
    if (o.corrente) {
      for (var i = 0; i <= 14; i++) {
        var t = i / 14, x = xe * t, y = Math.sin(t * 7 + fase) * u * 0.22 * Math.sin(Math.PI * t);
        g.strokeStyle = rgba([190, 195, 205], 0.95 * fade);
        g.lineWidth = u * 0.045;
        g.beginPath();
        g.ellipse(x, y, u * 0.06, u * 0.035, i % 2 ? 0.8 : -0.8, 0, TAU);
        g.stroke();
      }
    } else onda(g, 0, 0, xe, 0, u * 0.3, fase, 22, [150, 105, 60], 0.95 * fade, u * 0.05);
    if (p > 0.34) {
      var q = cl(p, 0.34, 1);
      estrela(g, bx, 0, u * 0.45 * eo(q), 6, [255, 255, 240], (1 - q) * 0.95, q);
      anel(g, bx, 0, u * 0.6 * q, [255, 240, 200], 1 - q, 2);
      if (o.hit) faiscas(g, o.seed, bx, 0, q, [255, 120, 80], 7, u * 0.5);
    }
  };
  E.constricao = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.6)), fade = 1 - cl(p, 0.8, 1), c = o.corCorpo || [105, 140, 70];
    for (var i = 0; i < 4; i++) {
      var r = u * (0.75 - 0.4 * k) + i * u * 0.03, y = (i - 1.5) * u * 0.1;
      g.strokeStyle = rgba(i % 2 ? c : [150, 185, 100], 0.9 * fade);
      g.lineWidth = u * 0.1;
      g.beginPath();
      g.ellipse(bx, y, r, r * 0.55, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = rgba([35, 55, 25], 0.5 * fade);
      g.lineWidth = 1.5;
      for (var s = 0; s < 14; s++) {
        var an = s / 14 * TAU;
        g.beginPath();
        g.moveTo(bx + Math.cos(an) * r * 0.97, y + Math.sin(an) * r * 0.55 * 0.97);
        g.lineTo(bx + Math.cos(an) * r * 1.03, y + Math.sin(an) * r * 0.55 * 1.03);
        g.stroke();
      }
    }
    if (p > 0.55 && o.hit) anel(g, bx, 0, u * 0.5 * cl(p, 0.55, 1), [255, 255, 255], (1 - cl(p, 0.55, 1)) * 0.6, 2);
  };
  E.pinca = function (g, p, o) {
    var u = o.u, bx = o.L, k = p < 0.35 ? eo(p / 0.35) : 1, fade = 1 - cl(p, 0.65, 1), open = (1 - k) * 0.9 + 0.1;
    for (var s = -1; s <= 1; s += 2) {
      g.strokeStyle = rgba(o.c2 || [220, 120, 90], fade);
      g.lineWidth = u * 0.14;
      g.lineCap = "round";
      g.beginPath();
      g.arc(bx - u * 0.45, s * u * 0.62 * open, u * 0.62, s > 0 ? -0.2 : 0.2, s > 0 ? -1.55 : 1.55, s > 0);
      g.stroke();
    }
    if (p > 0.33) {
      var q = cl(p, 0.33, 1);
      anel(g, bx, 0, u * 0.5 * q, [255, 255, 255], (1 - q) * 0.8, 3);
      if (o.hit) faiscas(g, o.seed, bx, 0, q, [215, 40, 50], 7, u * 0.5);
    }
  };
  E.cobras = function (g, p, o) {
    var u = o.u, bx = o.L, fade = 1 - cl(p, 0.7, 1);
    for (var i = -1; i <= 1; i++) {
      var k = eo(cl(p - (i + 1) * 0.06, 0, 0.4)), x1 = bx - u * 0.1, y1 = i * u * 0.16, x0 = bx - u * 0.9 * (1 - k * 0.8), y0 = i * u * 0.5;
      var pts = onda(g, x0, y0, x1 * k + x0 * (1 - k), y1 * k + y0 * (1 - k), u * 0.12, p * 20 + i, 14, [95, 140, 70], 0.95 * fade, u * 0.07);
      var h = pts[pts.length - 1];
      g.fillStyle = rgba([130, 175, 90], fade);
      g.beginPath();
      g.moveTo(h[0] + u * 0.1, h[1]);
      g.lineTo(h[0] - u * 0.04, h[1] - u * 0.06);
      g.lineTo(h[0] - u * 0.04, h[1] + u * 0.06);
      g.fill();
      if (p > 0.3) {
        g.fillStyle = rgba([255, 255, 255], fade);
        g.fillRect(h[0] + u * 0.07, h[1] - u * 0.045, u * 0.03, u * 0.03);
        g.fillRect(h[0] + u * 0.07, h[1] + u * 0.015, u * 0.03, u * 0.03);
      }
    }
    if (o.hit && p > 0.3) faiscas(g, o.seed, bx, 0, cl(p, 0.3, 1), [120, 220, 70], 8, u * 0.5);
  };
  E.engolir = function (g, p, o) {
    var u = o.u, bx = o.L, k = Math.sin(Math.PI * cl(p, 0, 1)), R = u * 0.7 * k, fade = 1 - cl(p, 0.85, 1);
    glow(g, bx, 0, R * 1.6, o.c || [120, 200, 80], 0.35 * fade);
    g.fillStyle = rgba([25, 8, 14], 0.95 * fade);
    g.beginPath();
    g.ellipse(bx, 0, R, R * 0.85, 0, 0, TAU);
    g.fill();
    g.fillStyle = rgba([245, 238, 220], fade);
    for (var i = 0; i < 14; i++) {
      var an = i / 14 * TAU;
      g.beginPath();
      g.moveTo(bx + Math.cos(an - 0.1) * R, Math.sin(an - 0.1) * R * 0.85);
      g.lineTo(bx + Math.cos(an + 0.1) * R, Math.sin(an + 0.1) * R * 0.85);
      g.lineTo(bx + Math.cos(an) * R * 0.72, Math.sin(an) * R * 0.85 * 0.72);
      g.fill();
    }
    if (p > 0.5) nuvem(g, o.seed, bx, 0, cl(p, 0.5, 1), o.c || [120, 200, 80], 5, u * 0.6, 0.3);
  };
  E.pseudopode = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.4)), fade = 1 - cl(p, 0.65, 1), c = o.c || [120, 200, 90], x = bx * k;
    g.strokeStyle = rgba(c, 0.85 * fade);
    g.lineCap = "round";
    g.lineWidth = u * (0.2 - 0.06 * k);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(x * 0.5, Math.sin(p * 12) * u * 0.15, x, 0);
    g.stroke();
    glow(g, x, 0, u * 0.28, c, 0.7 * fade);
    if (p > 0.36) {
      var q = cl(p, 0.36, 1), R = rng(o.seed);
      for (var i = 0; i < 9; i++) {
        var an = R() * TAU, d = u * (0.15 + R() * 0.45) * eo(q);
        g.fillStyle = rgba(c, (1 - q) * 0.9);
        g.beginPath();
        g.arc(bx + Math.cos(an) * d, Math.sin(an) * d, u * (0.04 + R() * 0.05), 0, TAU);
        g.fill();
      }
      anel(g, bx, 0, u * 0.5 * q, c, 1 - q, 3);
    }
  };
  E.espinho = function (g, p, o) {
    var u = o.u, t = ease(cl(p, 0, 0.42)), x = o.L * t, fade = 1 - cl(p, 0.7, 1);
    if (t < 1) {
      trilha(g, x, 0, [230, 225, 205], u * 0.8, 2, 0.5);
      g.fillStyle = rgba([232, 226, 200], 1);
      g.beginPath();
      g.moveTo(x + u * 0.28, 0);
      g.lineTo(x - u * 0.05, -u * 0.05);
      g.lineTo(x - u * 0.2, 0);
      g.lineTo(x - u * 0.05, u * 0.05);
      g.fill();
    }
    if (p > 0.4) {
      var q = cl(p, 0.4, 1);
      g.strokeStyle = rgba([232, 226, 200], fade);
      g.lineWidth = u * 0.05;
      g.beginPath();
      g.moveTo(o.L - u * 0.3, -u * 0.04);
      g.lineTo(o.L, 0);
      g.stroke();
      anel(g, o.L, 0, u * 0.45 * q, o.c2, 1 - q, 2);
      if (o.hit) faiscas(g, o.seed, o.L, 0, q, [215, 40, 50], 6, u * 0.45);
    }
  };
  E.dreno = function (g, p, o) {
    var u = o.u, bx = o.L, R = rng(o.seed), c = o.c, fade = 1 - cl(p, 0.8, 1);
    glow(g, bx, 0, u * 0.7 * Math.sin(Math.PI * cl(p, 0, 0.6)), c, 0.5);
    for (var i = 0; i < 16; i++) {
      var t = (p * 1.2 + i / 16) % 1, ph = R() * TAU, x = bx * (1 - ease(t)), y = Math.sin(t * 8 + ph) * u * 0.25 * Math.sin(Math.PI * t);
      glow(g, x, y, u * 0.07 + u * 0.04 * (1 - t), i % 2 ? c : o.c2, 0.85 * fade);
    }
    glow(g, 0, 0, u * 0.5 * cl(p, 0.3, 1) * (1 - cl(p, 0.8, 1)), o.c2, 0.6);
  };
  E.teia = function (g, p, o) {
    var u = o.u, bx = o.L, ph = cl(p, 0, 0.35), x = bx * ease(ph), fade = 1 - cl(p, 0.8, 1);
    function web(cx, r, a, rot) {
      g.strokeStyle = rgba([240, 240, 235], a);
      g.lineWidth = 1.6;
      for (var i = 0; i < 8; i++) {
        g.beginPath();
        g.moveTo(cx, 0);
        g.lineTo(cx + Math.cos(rot + i * Math.PI / 4) * r, Math.sin(rot + i * Math.PI / 4) * r);
        g.stroke();
      }
      for (var j = 1; j <= 3; j++) {
        g.beginPath();
        for (var s = 0; s <= 8; s++) {
          var an = rot + s * Math.PI / 4, rr = r * j / 3 * (s % 2 ? 0.88 : 1);
          g.lineTo(cx + Math.cos(an) * rr, Math.sin(an) * rr);
        }
        g.stroke();
      }
    }
    if (ph < 1) web(x, u * 0.22, 0.95, p * 14);
    else web(bx, u * (0.2 + 0.6 * eo(cl(p, 0.35, 0.6))), 0.9 * fade, 0.2);
    if (p > 0.35) nuvem(g, o.seed, bx, 0, cl(p, 0.35, 1), [235, 235, 230], 4, u * 0.5, 0.18);
  };
  E.tiro = function (g, p, o) {
    var u = o.u, t = ease(cl(p, 0.05, 0.3)), x = o.L * t;
    if (p < 0.2) estrela(g, u * 0.3, 0, u * 0.35 * (1 - p / 0.2), 8, [255, 230, 140], 0.95, p * 6);
    if (t > 0 && t < 1) trilha(g, x, 0, [255, 245, 200], u * 1.4, 2.5, 0.8);
    nuvem(g, o.seed, u * 0.35, 0, cl(p, 0.05, 1), [200, 200, 205], 4, u * 0.4, 0.35);
    if (p > 0.28) {
      var q = cl(p, 0.28, 1);
      faiscas(g, o.seed, o.L, 0, q, [255, 220, 150], 8, u * 0.5);
      anel(g, o.L, 0, u * 0.4 * q, [255, 255, 255], (1 - q) * 0.8, 2);
    }
  };

  /* ---------- Estados e efeitos de área ---------- */
  E.medo = function (g, p, o) {
    var u = o.u, bx = o.L, R = rng(o.seed), k = Math.sin(Math.PI * cl(p, 0, 1));
    glow(g, bx, 0, u * 1.2 * k, [20, 5, 35], 0.8);
    glow(g, bx, 0, u * 0.9 * k, [90, 20, 120], 0.35);
    for (var i = 0; i < 7; i++) {
      var an = i / 7 * TAU + p * 0.8, d = u * (0.95 - 0.5 * eo(cl(p, 0, 0.6))), x = bx + Math.cos(an) * d, y = Math.sin(an) * d * 0.8;
      var blink = Math.sin(p * 18 + i * 2) > -0.7 ? 1 : 0.1;
      g.fillStyle = rgba([255, 235, 235], 0.95 * k * blink);
      g.beginPath();
      g.ellipse(x - u * 0.05, y, u * 0.035, u * 0.02, 0, 0, TAU);
      g.ellipse(x + u * 0.05, y, u * 0.035, u * 0.02, 0, 0, TAU);
      g.fill();
      g.fillStyle = rgba([220, 20, 40], k * blink);
      g.fillRect(x - u * 0.055, y - u * 0.008, u * 0.02, u * 0.016);
      g.fillRect(x + u * 0.04, y - u * 0.008, u * 0.02, u * 0.016);
    }
    for (var s = 0; s < 6; s++) {
      var a2 = R() * TAU;
      tracar(g, [[bx + Math.cos(a2) * u * 0.9, Math.sin(a2) * u * 0.9], [bx + Math.cos(a2) * u * 0.4, Math.sin(a2) * u * 0.4]], [140, 60, 190], 0.5 * k, 2);
    }
  };
  E.encanto = function (g, p, o) {
    var u = o.u, bx = o.L, R = rng(o.seed), k = Math.sin(Math.PI * cl(p, 0, 1));
    glow(g, bx, 0, u * 0.9 * k, [255, 120, 190], 0.4);
    anel(g, bx, 0, u * 0.5 * eo(cl(p, 0, 0.6)), [255, 170, 215], (1 - cl(p, 0, 0.9)) * 0.85, 3);
    for (var i = 0; i < 9; i++) {
      var ph = R(), t = (p * 0.9 + ph) % 1, x = bx + (R() - 0.5) * u * 0.9 + Math.sin(t * 8 + i) * u * 0.1, y = u * 0.35 - t * u * 1.3;
      coracao(g, x, y, u * (0.07 + R() * 0.07), i % 2 ? [255, 110, 170] : [255, 175, 215], Math.sin(Math.PI * t) * 0.95);
    }
  };
  E.cegueira = function (g, p, o) {
    var u = o.u, bx = o.L, q = cl(p, 0, 1), k = Math.sin(Math.PI * Math.min(1, q * 1.4));
    glow(g, bx, 0, u * 1.3 * eo(Math.min(1, q * 1.6)), [255, 252, 225], 0.95 * (1 - cl(p, 0.35, 0.9)));
    for (var i = 0; i < 12; i++) {
      var an = i / 12 * TAU + q * 0.5, len = u * (0.4 + (i % 3) * 0.25) * eo(q);
      g.strokeStyle = rgba([255, 255, 235], (1 - q) * 0.9);
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(bx + Math.cos(an) * u * 0.1, Math.sin(an) * u * 0.1);
      g.lineTo(bx + Math.cos(an) * len, Math.sin(an) * len);
      g.stroke();
    }
    nuvem(g, o.seed, bx, 0, cl(p, 0.2, 1), [215, 195, 140], 8, u * 0.8, 0.45);
  };
  E.petrificar = function (g, p, o) {
    var u = o.u, bx = o.L, R = rng(o.seed), k = eo(cl(p, 0, 0.7)), fade = 1 - cl(p, 0.85, 1);
    g.save();
    g.beginPath();
    g.arc(bx, 0, u * 0.6 * k, 0, TAU);
    g.clip();
    g.fillStyle = rgba([150, 150, 156], 0.75 * fade);
    g.fillRect(bx - u, -u, u * 2, u * 2);
    for (var i = 0; i < 14; i++) {
      var x = bx + (R() - 0.5) * u * 1.2, y = (R() - 0.5) * u * 1.2, w = u * (0.1 + R() * 0.2);
      g.fillStyle = rgba(i % 2 ? [190, 190, 196] : [105, 105, 112], 0.6 * fade);
      g.beginPath();
      g.moveTo(x, y - w);
      g.lineTo(x + w, y);
      g.lineTo(x, y + w);
      g.lineTo(x - w, y);
      g.fill();
    }
    g.restore();
    anel(g, bx, 0, u * 0.62 * k, [215, 215, 220], 0.9 * fade, 3);
    if (p > 0.4) {
      var cr = cl(p, 0.4, 1);
      tracar(g, [[bx - u * 0.3, -u * 0.35], [bx - u * 0.05, -u * 0.05 * cr], [bx + u * 0.1, u * 0.1], [bx + u * 0.3, u * 0.4]], [40, 40, 46], 0.8 * fade, 2);
    }
  };
  E.possessao = function (g, p, o) {
    var u = o.u, bx = o.L, k = ease(cl(p, 0, 0.55)), x = bx * k, fade = 1 - cl(p, 0.7, 1);
    g.save();
    g.globalAlpha = 0.85 * fade * (1 - cl(p, 0.45, 0.6));
    g.fillStyle = "rgba(225,235,255,.85)";
    g.beginPath();
    g.arc(x, -u * 0.12, u * 0.17, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(x - u * 0.17, -u * 0.05);
    for (var i = 0; i <= 6; i++) g.lineTo(x - u * 0.17 + i * u * 0.057, u * 0.3 + (i % 2 ? u * 0.08 : 0) - (1 - k) * 0);
    g.lineTo(x + u * 0.17, -u * 0.05);
    g.fill();
    g.fillStyle = "rgba(20,25,50,.9)";
    g.beginPath();
    g.arc(x - u * 0.06, -u * 0.14, u * 0.035, 0, TAU);
    g.arc(x + u * 0.06, -u * 0.14, u * 0.035, 0, TAU);
    g.fill();
    g.restore();
    if (p > 0.5) {
      var q = cl(p, 0.5, 1);
      for (var s = 0; s < 3; s++) {
        g.strokeStyle = rgba([200, 220, 255], (1 - q) * 0.8);
        g.lineWidth = 2;
        g.beginPath();
        for (var a = 0; a <= 30; a++) {
          var t = a / 30, an = t * TAU * 1.5 + q * 6 + s * 2.1, r = u * 0.55 * (1 - t) * (0.5 + q);
          g.lineTo(bx + Math.cos(an) * r, Math.sin(an) * r);
        }
        g.stroke();
      }
      glow(g, bx, 0, u * 0.6, [190, 210, 255], (1 - q) * 0.5);
    }
  };
  E.lentidao = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.35)), fade = 1 - cl(p, 0.8, 1), r = u * 0.55 * k;
    glow(g, bx, 0, r * 1.4, [150, 120, 230], 0.35 * fade);
    anel(g, bx, 0, r, [190, 170, 255], 0.95 * fade, 3);
    for (var i = 0; i < 12; i++) {
      var an = i / 12 * TAU;
      g.strokeStyle = rgba([220, 210, 255], 0.9 * fade);
      g.lineWidth = i % 3 ? 1.5 : 3;
      g.beginPath();
      g.moveTo(bx + Math.cos(an) * r * 0.86, Math.sin(an) * r * 0.86);
      g.lineTo(bx + Math.cos(an) * r * 0.97, Math.sin(an) * r * 0.97);
      g.stroke();
    }
    g.strokeStyle = rgba([255, 255, 255], fade);
    g.lineWidth = 3;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(bx, 0);
    g.lineTo(bx + Math.cos(p * 3 - 1.2) * r * 0.7, Math.sin(p * 3 - 1.2) * r * 0.7);
    g.moveTo(bx, 0);
    g.lineTo(bx + Math.cos(p * 0.6 - 2.5) * r * 0.45, Math.sin(p * 0.6 - 2.5) * r * 0.45);
    g.stroke();
    if (p > 0.5) anel(g, bx, 0, r * (1.7 - 0.7 * eo(cl(p, 0.5, 1))), [150, 120, 230], (1 - cl(p, 0.5, 1)) * 0.8, 3);
  };
  E.prisao = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.5)), fade = 1 - cl(p, 0.8, 1);
    for (var i = 0; i < 3; i++) {
      var r = u * (0.85 - 0.4 * k) , y = (i - 1) * u * 0.18;
      g.strokeStyle = rgba(i % 2 ? [255, 225, 120] : [255, 245, 190], 0.95 * fade);
      g.lineWidth = u * 0.07;
      g.beginPath();
      g.ellipse(bx, y, r, r * 0.4, 0, 0, TAU);
      g.stroke();
      for (var s = 0; s < 8; s++) {
        var an = s / 8 * TAU + i;
        g.strokeStyle = rgba([255, 255, 230], 0.9 * fade);
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(bx + Math.cos(an) * r, y + Math.sin(an) * r * 0.4, u * 0.045, u * 0.025, an, 0, TAU);
        g.stroke();
      }
    }
    glow(g, bx, 0, u * 0.7, [255, 225, 130], 0.3 * fade);
    if (p > 0.45) faiscas(g, o.seed, bx, 0, cl(p, 0.45, 1), [255, 240, 170], 8, u * 0.5);
  };
  E.redemoinho = function (g, p, o) {
    var u = o.u, bx = o.L, R = rng(o.seed), c = o.c, k = Math.sin(Math.PI * cl(p, 0, 1));
    for (var s = 0; s < 4; s++) {
      g.strokeStyle = rgba(s % 2 ? o.c2 : c, 0.85 * k);
      g.lineWidth = 3 - s * 0.4;
      g.beginPath();
      for (var a = 0; a <= 40; a++) {
        var t = a / 40, an = t * TAU * 2 + p * 10 + s * 1.57, r = u * (0.15 + t * 0.7);
        g.lineTo(bx + Math.cos(an) * r, Math.sin(an) * r * 0.9 - (1 - t) * u * 0.1);
      }
      g.stroke();
    }
    for (var i = 0; i < 10; i++) {
      var an2 = R() * TAU + p * 7, d = u * (0.2 + R() * 0.6);
      g.fillStyle = rgba(o.c2, 0.8 * k);
      g.fillRect(bx + Math.cos(an2) * d, Math.sin(an2) * d * 0.9, u * 0.04, u * 0.04);
    }
    glow(g, bx, 0, u * 0.7 * k, c, 0.3);
  };
  E.grito = function (g, p, o) {
    var u = o.u, R = rng(o.seed), k = cl(p, 0, 1);
    for (var i = 0; i < 5; i++) {
      var q = cl(k * 1.3 - i * 0.14, 0, 1);
      if (q <= 0) continue;
      var d = o.L * 0.9 * eo(q) + u * 0.4;
      g.strokeStyle = rgba(i % 2 ? [235, 235, 245] : [190, 205, 255], (1 - q) * 0.9);
      g.lineWidth = 3 * (1 - q) + 1;
      g.beginPath();
      for (var a = -10; a <= 10; a++) {
        var an = a / 10 * 0.55, rr = d + Math.sin(a * 1.7 + p * 20) * u * 0.04;
        g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
      }
      g.stroke();
    }
    if (p > 0.4) anel(g, o.L, 0, u * 0.6 * cl(p, 0.4, 1), [235, 235, 250], (1 - cl(p, 0.4, 1)) * 0.7, 3);
  };

  /* ---------- Magias sem dano com arte própria ---------- */
  E.sono = function (g, p, o) {
    var u = o.u, bx = o.L, k = Math.sin(Math.PI * cl(p, 0, 1));
    glow(g, bx, 0, u * 0.9 * k, [90, 110, 220], 0.4);
    g.fillStyle = rgba([235, 235, 255], 0.95 * k);
    g.beginPath();
    g.arc(bx - u * 0.35, -u * 0.35, u * 0.2, 0, TAU);
    g.fill();
    g.fillStyle = rgba([40, 50, 120], 1);
    g.beginPath();
    g.arc(bx - u * 0.28, -u * 0.4, u * 0.18, 0, TAU);
    g.fill();
    for (var i = 0; i < 3; i++) {
      var t = (p * 1.1 + i / 3) % 1, s = u * (0.12 + i * 0.05);
      g.font = "800 " + s + "px sans-serif";
      g.fillStyle = rgba([225, 230, 255], Math.sin(Math.PI * t) * 0.95);
      g.fillText("Z", bx + i * u * 0.2 - u * 0.1, -u * 0.1 - t * u * 0.8);
    }
  };
  E.luz = function (g, p, o) {
    var u = o.u, bx = o.L, k = Math.sin(Math.PI * cl(p, 0, 1));
    glow(g, bx, 0, u * 1.1 * k, [255, 235, 160], 0.7);
    for (var i = 0; i < 12; i++) {
      var an = i / 12 * TAU + p * 0.6, len = u * (i % 2 ? 0.5 : 0.85) * k;
      g.strokeStyle = rgba([255, 245, 190], 0.9 * k);
      g.lineWidth = i % 2 ? 2 : 3;
      g.beginPath();
      g.moveTo(bx + Math.cos(an) * u * 0.1, Math.sin(an) * u * 0.1);
      g.lineTo(bx + Math.cos(an) * len, Math.sin(an) * len);
      g.stroke();
    }
    g.fillStyle = rgba([255, 255, 240], 0.95 * k);
    g.beginPath();
    g.arc(bx, 0, u * 0.12 * k, 0, TAU);
    g.fill();
  };
  E.escuridao = function (g, p, o) {
    var u = o.u, bx = o.L, R = rng(o.seed), k = eo(cl(p, 0, 0.5)), fade = 1 - cl(p, 0.75, 1);
    for (var i = 0; i < 9; i++) {
      var an = R() * TAU, d = u * R() * 0.7 * k;
      glow(g, bx + Math.cos(an) * d, Math.sin(an) * d, u * (0.35 + R() * 0.3) * k, [8, 4, 18], 0.8 * fade);
    }
    for (var s = 0; s < 6; s++) {
      var a2 = s / 6 * TAU + p * 2, pts = [];
      for (var t = 0; t <= 10; t++) pts.push([bx + Math.cos(a2 + t * 0.15) * u * 0.9 * k * t / 10, Math.sin(a2 + t * 0.15) * u * 0.9 * k * t / 10]);
      tracar(g, pts, [110, 60, 170], 0.55 * fade, 2);
    }
  };
  E.vento = function (g, p, o) {
    var u = o.u, R = rng(o.seed), fade = 1 - cl(p, 0.75, 1);
    for (var i = 0; i < 8; i++) {
      var y0 = (i - 3.5) * u * 0.18, t = cl(p * 1.2 - i * 0.04, 0, 1), x = o.L * t;
      var pts = [];
      for (var a = 0; a <= 14; a++) {
        var tt = a / 14;
        pts.push([x - u * 0.9 * tt, y0 + Math.sin(tt * 6 + i) * u * 0.07]);
      }
      tracar(g, pts, i % 2 ? [235, 240, 250] : [190, 205, 225], 0.8 * fade * Math.sin(Math.PI * t), 2.2);
    }
    for (var l = 0; l < 6; l++) {
      var t2 = cl(p * 1.1 - l * 0.05, 0, 1), lx = o.L * t2, ly = (R() - 0.5) * u * 1.2 + Math.sin(t2 * 9 + l) * u * 0.15;
      g.fillStyle = rgba([120, 170, 80], 0.85 * fade * Math.sin(Math.PI * t2));
      g.beginPath();
      g.ellipse(lx, ly, u * 0.05, u * 0.025, t2 * 8, 0, TAU);
      g.fill();
    }
  };
  E.maosMortas = function (g, p, o) {
    var u = o.u, bx = o.L, R = rng(o.seed), k = eo(cl(p, 0.05, 0.5)), fade = 1 - cl(p, 0.8, 1);
    glow(g, bx, u * 0.1, u * 0.9, [90, 255, 140], 0.25 * fade * k);
    for (var i = 0; i < 4; i++) {
      var x = bx + (i - 1.5) * u * 0.28, h = u * (0.5 + R() * 0.2) * k, y = u * 0.25;
      g.strokeStyle = rgba([232, 226, 205], fade);
      g.lineCap = "round";
      g.lineWidth = u * 0.06;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y - h * 0.6);
      g.stroke();
      g.fillStyle = rgba([232, 226, 205], fade);
      g.beginPath();
      g.arc(x, y - h * 0.65, u * 0.08, 0, TAU);
      g.fill();
      for (var f = -2; f <= 2; f++) {
        g.lineWidth = u * 0.03;
        g.beginPath();
        g.moveTo(x + f * u * 0.03, y - h * 0.68);
        g.lineTo(x + f * u * 0.06 + Math.sin(p * 8 + i) * u * 0.02, y - h * 0.68 - u * 0.14);
        g.stroke();
      }
    }
    nuvem(g, o.seed, bx, u * 0.25, cl(p, 0, 1), [90, 70, 50], 6, u * 0.7, 0.4);
  };

  /* ---------- Glifos das escolas (centro do círculo de runas) ---------- */
  B.glifo = function (g, escola, x, r, o, a, rot) {
    var e = String(escola || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), c = o.c2, u = r;
    g.save();
    g.translate(x, 0);
    g.strokeStyle = rgba(c, a);
    g.fillStyle = rgba(c, a * 0.85);
    g.lineWidth = 2.2;
    g.lineJoin = "round";
    if (/abjur/.test(e)) {
      g.beginPath();
      for (var i = 0; i < 6; i++) g.lineTo(Math.cos(i * Math.PI / 3 - Math.PI / 2) * u * 0.45, Math.sin(i * Math.PI / 3 - Math.PI / 2) * u * 0.45);
      g.closePath();
      g.stroke();
      g.beginPath();
      g.moveTo(0, -u * 0.3);
      g.lineTo(0, u * 0.3);
      g.moveTo(-u * 0.25, -u * 0.05);
      g.lineTo(u * 0.25, -u * 0.05);
      g.stroke();
    } else if (/adivinh/.test(e)) {
      g.beginPath();
      g.moveTo(-u * 0.5, 0);
      g.quadraticCurveTo(0, -u * 0.45, u * 0.5, 0);
      g.quadraticCurveTo(0, u * 0.45, -u * 0.5, 0);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, u * 0.14, 0, TAU);
      g.fill();
    } else if (/conjur/.test(e)) {
      g.beginPath();
      for (var s = 0; s <= 30; s++) {
        var t = s / 30, an = t * TAU * 2 + rot * 2, rr = u * 0.08 + t * u * 0.4;
        g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
      }
      g.stroke();
    } else if (/encant/.test(e)) {
      coracao(g, 0, 0, u * 0.3, c, a);
    } else if (/evoca/.test(e)) {
      estrela(g, 0, 0, u * 0.5, 8, c, a * 0.9, rot);
    } else if (/ilus/.test(e)) {
      for (var w = 0; w < 3; w++) {
        g.beginPath();
        for (var q = 0; q <= 36; q++) {
          var an2 = q / 36 * TAU, r2 = u * (0.18 + w * 0.12) * (1 + Math.sin(an2 * 5 + rot * 3 + w) * 0.12);
          g.lineTo(Math.cos(an2) * r2, Math.sin(an2) * r2);
        }
        g.closePath();
        g.stroke();
      }
    } else if (/necrom/.test(e)) {
      g.beginPath();
      g.arc(0, -u * 0.06, u * 0.28, 0, TAU);
      g.fill();
      g.fillRect(-u * 0.14, u * 0.12, u * 0.28, u * 0.2);
      g.fillStyle = rgba([10, 20, 15], a);
      g.beginPath();
      g.arc(-u * 0.1, -u * 0.08, u * 0.07, 0, TAU);
      g.arc(u * 0.1, -u * 0.08, u * 0.07, 0, TAU);
      g.fill();
    } else if (/transm/.test(e)) {
      g.beginPath();
      g.moveTo(-u * 0.3, -u * 0.4);
      g.lineTo(u * 0.3, -u * 0.4);
      g.lineTo(-u * 0.3, u * 0.4);
      g.lineTo(u * 0.3, u * 0.4);
      g.closePath();
      g.stroke();
      g.beginPath();
      g.arc(0, 0, u * 0.1, 0, TAU);
      g.fill();
    } else {
      estrela(g, 0, 0, u * 0.4, 6, c, a * 0.8, rot);
    }
    g.restore();
  };
  var rodarRunas = E.runas;
  E.runas = function (g, p, o) {
    rodarRunas(g, p, o);
    var k = eo(cl(p, 0, 0.35)), fade = 1 - cl(p, 0.7, 1);
    B.glifo(g, o.escola, o.L, o.u * 0.75 * k, o, 0.95 * fade, p * 2.2);
  };

  /* Artes de ambiente reaproveitadas como magia: desenhadas no alvo, não no conjurador. */
  ["portal", "elevador", "estacas"].forEach(function (nome) {
    var base = E[nome];
    E[nome + "Magia"] = function (g, p, o) {
      g.save();
      g.translate(o.L, 0);
      base(g, p, o);
      g.restore();
    };
  });

  var D = global.EfeitosVisuais;
  var DUR = D.DUR;
  DUR.portalMagia = 1300; DUR.elevadorMagia = 1200; DUR.estacasMagia = 1200;
  DUR.bicada = 700; DUR.chicote = 900; DUR.constricao = 1200; DUR.pinca = 800; DUR.cobras = 900; DUR.engolir = 1200; DUR.pseudopode = 850; DUR.espinho = 900; DUR.dreno = 1300; DUR.teia = 1400; DUR.tiro = 800;
  DUR.medo = 1400; DUR.encanto = 1400; DUR.cegueira = 1000; DUR.petrificar = 1500; DUR.possessao = 1400; DUR.lentidao = 1400; DUR.prisao = 1400; DUR.redemoinho = 1400; DUR.grito = 1100;
  DUR.sono = 1400; DUR.luz = 1000; DUR.escuridao = 1400; DUR.vento = 1100; DUR.maosMortas = 1500;
})(window);
