/* Efeitos visuais de combate e exploração, desenhados em canvas (arte original, sem imagens).
   Cada efeito recebe: g (contexto já posicionado), p (progresso 0..1) e o (opções).
   Convenção: a origem é o atacante A, o eixo +x aponta para o alvo B e B = (o.L, 0). */
(function (global) {
  "use strict";
  var TAU = Math.PI * 2;
  function eo(p) { return 1 - Math.pow(1 - p, 3); }
  function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function cl(p, a, b) { return Math.max(0, Math.min(1, (p - a) / (b - a))); }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0, Math.min(1, a)) + ")"; }
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  var PALETA = {
    fogo: [[255, 130, 35], [255, 225, 95]], gelo: [[120, 210, 255], [235, 250, 255]],
    eletrico: [[255, 238, 110], [255, 255, 255]], acido: [[150, 230, 55], [225, 255, 140]],
    necrotico: [[150, 70, 205], [95, 255, 150]], radiante: [[255, 215, 85], [255, 255, 230]],
    forca: [[230, 85, 255], [255, 205, 255]], trovejante: [[115, 165, 255], [235, 242, 255]],
    veneno: [[105, 200, 65], [195, 255, 120]], psiquico: [[255, 105, 200], [255, 205, 240]],
    cortante: [[225, 232, 245], [255, 255, 255]], perfurante: [[215, 225, 240], [255, 255, 255]],
    contundente: [[255, 205, 150], [255, 245, 215]], sangue: [[200, 30, 40], [255, 95, 85]],
    arcano: [[105, 150, 255], [205, 225, 255]], cura: [[150, 255, 170], [255, 245, 170]]
  };
  function tipoCor(t) {
    var n = norm(t);
    var chave = /fogo|queim/.test(n) ? "fogo" : /gelo|frio|cold/.test(n) ? "gelo" : /eletric|relamp/.test(n) ? "eletrico" : /acid/.test(n) ? "acido" : /necrot/.test(n) ? "necrotico" : /radiant/.test(n) ? "radiante" : /forca|energia/.test(n) ? "forca" : /trovej/.test(n) ? "trovejante" : /venen/.test(n) ? "veneno" : /psiq/.test(n) ? "psiquico" : /cort/.test(n) ? "cortante" : /perfur/.test(n) ? "perfurante" : /contund/.test(n) ? "contundente" : /cura/.test(n) ? "cura" : "arcano";
    return { chave: chave, c: PALETA[chave][0], c2: PALETA[chave][1] };
  }
  function glow(g, x, y, r, c, a) {
    var gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(c, a));
    gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  function anel(g, x, y, r, c, a, w) {
    g.strokeStyle = rgba(c, a);
    g.lineWidth = w;
    g.beginPath();
    g.arc(x, y, Math.max(0.1, r), 0, TAU);
    g.stroke();
  }
  function faiscas(g, seed, x, y, p, c, n, alc) {
    var R = rng(seed);
    for (var i = 0; i < n; i++) {
      var ang = R() * TAU, v = (0.4 + R() * 0.6) * alc, d = eo(p) * v;
      var x0 = x + Math.cos(ang) * d * 0.55, y0 = y + Math.sin(ang) * d * 0.55;
      g.strokeStyle = rgba(c, (1 - p) * 0.95);
      g.lineWidth = Math.max(1, alc * 0.035 * (1 - p));
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x + Math.cos(ang) * d, y + Math.sin(ang) * d);
      g.stroke();
    }
  }
  function estrela(g, x, y, r, pontas, c, a, rot) {
    g.fillStyle = rgba(c, a);
    g.beginPath();
    for (var i = 0; i < pontas * 2; i++) {
      var rr = i % 2 ? r * 0.38 : r, an = rot + i * Math.PI / pontas;
      g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    }
    g.closePath();
    g.fill();
  }
  function raio(g, R, x0, y0, x1, y1, desv, n) {
    var pts = [[x0, y0]];
    var dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len;
    for (var i = 1; i < n; i++) {
      var t = i / n, d = (R() - 0.5) * desv * 2;
      pts.push([x0 + dx * t + nx * d, y0 + dy * t + ny * d]);
    }
    pts.push([x1, y1]);
    return pts;
  }
  function tracar(g, pts, c, a, w) {
    g.lineJoin = "round";
    g.lineCap = "round";
    g.strokeStyle = rgba(c, a);
    g.lineWidth = w;
    g.beginPath();
    pts.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); });
    g.stroke();
  }
  function nuvem(g, seed, x, y, p, c, n, r, a) {
    var R = rng(seed);
    for (var i = 0; i < n; i++) {
      var ang = R() * TAU, d = R() * r * eo(p), rr = r * (0.28 + R() * 0.3) * (0.5 + p * 0.7);
      glow(g, x + Math.cos(ang) * d, y + Math.sin(ang) * d - p * r * 0.15, rr, c, a * (1 - p * 0.7));
    }
  }
  function projetil(g, o, p, ate, fn) {
    var t = ease(cl(p, 0, ate)), x = o.L * t, arco = Math.sin(Math.PI * t) * -o.u * 0.18;
    fn(x, arco, t);
    return t;
  }
  function trilha(g, x, y, c, comp, w, a) {
    var gr = g.createLinearGradient(x - comp, y, x, y);
    gr.addColorStop(0, rgba(c, 0));
    gr.addColorStop(1, rgba(c, a));
    g.strokeStyle = gr;
    g.lineWidth = w;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x - comp, y);
    g.lineTo(x, y);
    g.stroke();
  }

  var E = {};
  var D = {};

  /* ---------- Armas corpo a corpo ---------- */
  E.espada = function (g, p, o) {
    var u = o.u, bx = o.L, c = o.c2, k = eo(cl(p, 0, 0.5)), fade = 1 - cl(p, 0.6, 1), a0 = -1.15, end = a0 + 2.3 * k;
    g.save();
    g.translate(bx, 0);
    g.rotate(Math.PI);
    for (var i = 0; i < 26; i++) {
      var t1 = (i + 1) / 26, an0 = a0 + (end - a0) * i / 26, an1 = a0 + (end - a0) * t1, R = u * 0.85;
      g.strokeStyle = rgba(c, (0.1 + 0.9 * t1) * fade);
      g.lineWidth = u * 0.3 * Math.sin(Math.PI * (0.12 + 0.88 * t1)) + 1;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(Math.cos(an0) * R, Math.sin(an0) * R);
      g.lineTo(Math.cos(an1) * R, Math.sin(an1) * R);
      g.stroke();
    }
    glow(g, Math.cos(end) * u * 0.85, Math.sin(end) * u * 0.85, u * 0.3, c, 0.9 * fade);
    g.restore();
    if (o.hit && p > 0.35) faiscas(g, o.seed, bx, 0, cl(p, 0.35, 1), o.c, 12, u * 0.8);
  };
  E.machado = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.4)), fade = 1 - cl(p, 0.55, 1);
    g.save();
    g.translate(bx, 0);
    g.rotate(Math.PI);
    var an = -1.45 + 1.45 * k;
    g.fillStyle = rgba(o.c2, 0.85 * fade);
    g.beginPath();
    g.moveTo(Math.cos(-1.45) * u * 0.95, Math.sin(-1.45) * u * 0.95);
    g.arc(0, 0, u * 0.95, -1.45, an);
    g.arc(0, 0, u * 0.45, an, -1.45, true);
    g.closePath();
    g.fill();
    g.restore();
    if (o.hit && p > 0.35) {
      var q = cl(p, 0.35, 1);
      for (var i = -3; i <= 3; i++) {
        g.strokeStyle = rgba([210, 190, 150], (1 - q) * 0.8);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(bx, i * u * 0.09);
        g.lineTo(bx + Math.cos(i * 0.5) * u * 0.5 * q, i * u * 0.09 + Math.sin(i * 0.5) * u * 0.5 * q);
        g.stroke();
      }
      anel(g, bx, 0, u * 0.7 * q, o.c2, 1 - q, 3);
      faiscas(g, o.seed, bx, 0, q, [255, 120, 70], 10, u * 0.8);
    }
  };
  E.estocada = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.35)), fade = 1 - cl(p, 0.5, 1), x1 = bx - u * 0.08, x0 = x1 - u * 1.1 * k;
    var gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, rgba(o.c2, 0));
    gr.addColorStop(1, rgba(o.c2, 0.95 * fade));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x0, 0);
    g.lineTo(x1 - u * 0.15, -u * 0.07);
    g.lineTo(x1 + u * 0.12, 0);
    g.lineTo(x1 - u * 0.15, u * 0.07);
    g.closePath();
    g.fill();
    if (o.hit && p > 0.3) {
      var q = cl(p, 0.3, 1);
      anel(g, bx, 0, u * 0.5 * q, o.c2, 1 - q, 2);
      faiscas(g, o.seed, bx, 0, q, o.c2, 7, u * 0.55);
    }
  };
  E.esmagar = function (g, p, o) {
    var u = o.u, bx = o.L, q = cl(p, 0.1, 1);
    if (p < 0.2) {
      g.fillStyle = rgba([170, 170, 180], 0.9);
      g.save();
      g.translate(bx - u * 0.5 * (1 - p / 0.2), -u * 0.5 * (1 - p / 0.2));
      g.rotate(-0.9 + p * 4);
      g.fillRect(-u * 0.07, -u * 0.4, u * 0.14, u * 0.5);
      g.fillRect(-u * 0.2, -u * 0.52, u * 0.4, u * 0.2);
      g.restore();
      return;
    }
    if (o.hit) estrela(g, bx, 0, u * 0.65 * eo(q), 8, o.c2, (1 - q) * 0.95, q);
    anel(g, bx, 0, u * 0.9 * eo(q), o.c, 1 - q, 4 * (1 - q) + 1);
    anel(g, bx, 0, u * 0.55 * eo(q), o.c2, 1 - q, 2);
    nuvem(g, o.seed, bx, u * 0.2, q, [190, 175, 150], 6, u * 0.7, 0.45);
  };
  E.soco = function (g, p, o) {
    var u = o.u, bx = o.L, q = cl(p, 0.1, 1);
    g.fillStyle = rgba(o.c2, (1 - q) * 0.9);
    g.beginPath();
    for (var i = 0; i < 12; i++) {
      var r = i % 2 ? u * 0.17 : u * 0.42 * eo(q), an = i * Math.PI / 6;
      g.lineTo(bx + Math.cos(an) * r, Math.sin(an) * r);
    }
    g.closePath();
    g.fill();
    anel(g, bx, 0, u * 0.6 * eo(q), o.c, 1 - q, 3);
  };

  /* ---------- Armas à distância ---------- */
  E.flecha = function (g, p, o) {
    var u = o.u, t = projetil(g, o, p, 0.55, function (x, ar) {
      g.save();
      g.translate(x, ar);
      g.rotate(-ar / (u * 3));
      trilha(g, 0, 0, [235, 235, 220], u * 0.9, 2, 0.6);
      g.strokeStyle = "#d9c9a0";
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-u * 0.38, 0);
      g.lineTo(u * 0.1, 0);
      g.stroke();
      g.fillStyle = "#e8eef5";
      g.beginPath();
      g.moveTo(u * 0.2, 0);
      g.lineTo(u * 0.08, -u * 0.06);
      g.lineTo(u * 0.08, u * 0.06);
      g.fill();
      g.strokeStyle = "#c0392b";
      g.lineWidth = 2;
      for (var s = -1; s <= 1; s += 2) {
        g.beginPath();
        g.moveTo(-u * 0.38, 0);
        g.lineTo(-u * 0.5, s * u * 0.07);
        g.stroke();
      }
      g.restore();
    });
    if (o.hit && p > 0.55) {
      var q = cl(p, 0.55, 1);
      anel(g, o.L, 0, u * 0.4 * q, [235, 235, 220], 1 - q, 2);
      faiscas(g, o.seed, o.L, 0, q, [240, 240, 230], 6, u * 0.45);
    }
  };
  E.virote = function (g, p, o) {
    var u = o.u;
    projetil(g, o, p, 0.45, function (x, ar) {
      trilha(g, x, ar, [200, 200, 210], u * 0.8, 3, 0.55);
      g.fillStyle = "#9aa3ad";
      g.fillRect(x - u * 0.2, ar - 2.5, u * 0.3, 5);
      g.fillStyle = "#e8eef5";
      g.beginPath();
      g.moveTo(x + u * 0.18, ar);
      g.lineTo(x + u * 0.08, ar - 5);
      g.lineTo(x + u * 0.08, ar + 5);
      g.fill();
    });
    if (o.hit && p > 0.45) {
      var q = cl(p, 0.45, 1);
      anel(g, o.L, 0, u * 0.45 * q, [210, 215, 225], 1 - q, 3);
      faiscas(g, o.seed, o.L, 0, q, [250, 250, 250], 8, u * 0.5);
    }
  };
  E.pedra = function (g, p, o) {
    var u = o.u;
    projetil(g, o, p, 0.5, function (x, ar) {
      trilha(g, x, ar, [190, 175, 150], u * 0.7, 6, 0.4);
      g.fillStyle = "#8d8577";
      g.beginPath();
      g.arc(x, ar, u * 0.1, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.35)";
      g.beginPath();
      g.arc(x - 2, ar - 2, u * 0.04, 0, TAU);
      g.fill();
    });
    if (o.hit && p > 0.5) {
      var q = cl(p, 0.5, 1);
      nuvem(g, o.seed, o.L, 0, q, [190, 175, 150], 5, u * 0.5, 0.5);
      faiscas(g, o.seed, o.L, 0, q, [235, 225, 200], 6, u * 0.4);
    }
  };
  E.arremesso = function (g, p, o) {
    var u = o.u;
    projetil(g, o, p, 0.5, function (x, ar, t) {
      g.save();
      g.translate(x, ar);
      g.rotate(t * 14);
      g.fillStyle = "#cfd6de";
      g.beginPath();
      g.moveTo(u * 0.22, 0);
      g.lineTo(0, -u * 0.07);
      g.lineTo(-u * 0.14, 0);
      g.lineTo(0, u * 0.07);
      g.fill();
      g.fillStyle = "#7a5230";
      g.fillRect(-u * 0.3, -u * 0.025, u * 0.17, u * 0.05);
      g.restore();
      trilha(g, x - u * 0.2, ar, [230, 235, 245], u * 0.6, 2, 0.45);
    });
    if (o.hit && p > 0.5) {
      var q = cl(p, 0.5, 1);
      anel(g, o.L, 0, u * 0.45 * q, o.c2, 1 - q, 2);
      faiscas(g, o.seed, o.L, 0, q, o.c2, 8, u * 0.5);
    }
  };

  /* ---------- Ataques naturais ---------- */
  E.mordida = function (g, p, o) {
    var u = o.u, bx = o.L, k = p < 0.4 ? eo(p / 0.4) : 1, ab = (1 - k) * u * 0.55 + u * 0.04, fade = 1 - cl(p, 0.65, 1), w = u * 0.62;
    g.save();
    g.translate(bx, 0);
    g.rotate(Math.PI);
    g.globalAlpha = fade;
    for (var s = -1; s <= 1; s += 2) {
      g.fillStyle = "#f4ecd8";
      for (var i = 0; i < 6; i++) {
        var px = -w / 2 + (i + 0.5) * w / 6;
        g.beginPath();
        g.moveTo(px - w / 13, s * (ab + u * 0.28));
        g.lineTo(px + w / 13, s * (ab + u * 0.28));
        g.lineTo(px, s * ab);
        g.fill();
      }
      g.fillStyle = "rgba(120,20,30,.85)";
      g.fillRect(-w / 2, s * (ab + u * 0.28) - (s > 0 ? 0 : u * 0.06), w, u * 0.06);
    }
    g.restore();
    if (o.hit && p > 0.38) {
      var q = cl(p, 0.38, 1);
      faiscas(g, o.seed, bx, 0, q, [215, 40, 50], 9, u * 0.6);
      anel(g, bx, 0, u * 0.5 * q, [255, 255, 255], (1 - q) * 0.7, 2);
    }
  };
  E.garras = function (g, p, o) {
    var u = o.u, bx = o.L, fade = 1 - cl(p, 0.65, 1);
    for (var i = -1; i <= 1; i++) {
      var q = eo(cl(p, i * 0.06 + 0.06, i * 0.06 + 0.4));
      g.strokeStyle = rgba(i === 0 ? o.c2 : [255, 255, 255], 0.95 * fade);
      g.lineWidth = u * 0.07 * (1.1 - Math.abs(i) * 0.3);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(bx - u * 0.35 + i * u * 0.2, -u * 0.5);
      g.lineTo(bx - u * 0.35 + i * u * 0.2 + u * 0.7 * q, -u * 0.5 + u * 1.0 * q);
      g.stroke();
    }
    if (o.hit && p > 0.3) faiscas(g, o.seed, bx, 0, cl(p, 0.3, 1), [215, 40, 50], 10, u * 0.6);
  };
  E.ferrao = function (g, p, o) {
    var u = o.u * 1.7, bx = o.L, k = eo(cl(p, 0, 0.3)), fade = 1 - cl(p, 0.55, 1);
    g.strokeStyle = rgba([235, 235, 215], fade);
    g.lineWidth = u * 0.06;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(bx, -u * 0.8 * (1 - k));
    g.lineTo(bx, -u * 0.05);
    g.stroke();
    if (p > 0.28) {
      var q = cl(p, 0.28, 1);
      g.fillStyle = rgba([120, 220, 70], (1 - q) * 0.95);
      g.beginPath();
      g.moveTo(bx + u * 0.05, u * 0.03 + q * u * 0.4 - u * 0.12);
      g.quadraticCurveTo(bx + u * 0.12, u * 0.03 + q * u * 0.4, bx + u * 0.05, u * 0.03 + q * u * 0.4 + u * 0.06);
      g.quadraticCurveTo(bx - u * 0.02, u * 0.03 + q * u * 0.4, bx + u * 0.05, u * 0.03 + q * u * 0.4 - u * 0.12);
      g.fill();
      anel(g, bx, 0, u * 0.35 * q, [120, 220, 70], 1 - q, 2);
    }
  };
  E.chifrada = function (g, p, o) {
    var u = o.u, bx = o.L, q = cl(p, 0.15, 1);
    for (var i = -2; i <= 2; i++) {
      g.strokeStyle = rgba([255, 255, 255], (1 - cl(p, 0, 0.35)) * 0.7);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(bx - u * 1.3, i * u * 0.13);
      g.lineTo(bx - u * 0.4 + p * u * 0.6, i * u * 0.13);
      g.stroke();
    }
    g.strokeStyle = rgba(o.c2, (1 - q) * 0.95);
    g.lineWidth = u * 0.1 * (1 - q * 0.5);
    g.lineCap = "round";
    g.beginPath();
    g.arc(bx + u * 0.12, 0, u * 0.42 * eo(q), Math.PI * 0.62, Math.PI * 1.38);
    g.stroke();
    anel(g, bx, 0, u * 0.75 * eo(q), o.c, 1 - q, 3);
    if (o.hit) faiscas(g, o.seed, bx, 0, q, [255, 240, 200], 9, u * 0.6);
  };
  E.cauda = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.5)), fade = 1 - cl(p, 0.6, 1);
    g.save();
    g.translate(bx, 0);
    g.rotate(Math.PI);
    for (var i = 0; i < 24; i++) {
      var t = i / 24, an = -1.3 + 2.6 * k * t, r = u * (0.5 + 0.4 * t) + Math.sin(t * 9 - p * 12) * u * 0.06;
      g.fillStyle = rgba(o.c2, t * 0.9 * fade);
      g.beginPath();
      g.arc(Math.cos(an) * r, Math.sin(an) * r, u * 0.12 * t + 1, 0, TAU);
      g.fill();
    }
    g.restore();
    if (o.hit && p > 0.4) {
      var q = cl(p, 0.4, 1);
      anel(g, bx, 0, u * 0.7 * q, o.c2, 1 - q, 3);
      faiscas(g, o.seed, bx, 0, q, o.c2, 8, u * 0.6);
    }
  };
  E.pancada = function (g, p, o) {
    var u = o.u, bx = o.L, q = cl(p, 0.1, 1), R = rng(o.seed);
    for (var i = 0; i < 9; i++) {
      var an = i / 9 * TAU + R() * 0.4, len = u * (0.5 + R() * 0.7) * eo(q);
      g.strokeStyle = rgba([40, 30, 25], (1 - q) * 0.85);
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(bx, 0);
      g.lineTo(bx + Math.cos(an) * len * 0.5 + (R() - 0.5) * 6, Math.sin(an) * len * 0.5);
      g.lineTo(bx + Math.cos(an) * len, Math.sin(an) * len);
      g.stroke();
    }
    anel(g, bx, 0, u * 1.0 * eo(q), o.c2, (1 - q) * 0.8, 5 * (1 - q) + 1);
    anel(g, bx, 0, u * 0.6 * eo(q), o.c, (1 - q) * 0.8, 3);
    nuvem(g, o.seed, bx, 0, q, [175, 160, 135], 7, u * 0.9, 0.4);
  };
  E.chute = function (g, p, o) {
    var u = o.u, bx = o.L, q = cl(p, 0.12, 1);
    if (p < 0.2) {
      g.fillStyle = rgba([95, 70, 50], 0.9);
      g.beginPath();
      g.ellipse(bx - u * 0.1, -u * 0.55 * (1 - p / 0.2), u * 0.2, u * 0.14, 0, 0, TAU);
      g.fill();
      return;
    }
    nuvem(g, o.seed, bx, u * 0.1, q, [185, 165, 130], 8, u * 0.9, 0.5);
    anel(g, bx, 0, u * 0.8 * eo(q), [60, 45, 35], (1 - q) * 0.8, 4);
    if (o.hit) faiscas(g, o.seed, bx, 0, q, [255, 220, 170], 7, u * 0.5);
  };
  E.tentaculo = function (g, p, o) {
    var u = o.u, bx = o.L, k = eo(cl(p, 0, 0.45)), fade = 1 - cl(p, 0.65, 1);
    for (var s = -1; s <= 1; s += 2) {
      g.strokeStyle = rgba([95, 140, 120], 0.9 * fade);
      g.lineWidth = u * 0.1;
      g.lineCap = "round";
      g.beginPath();
      for (var i = 0; i <= 20; i++) {
        var t = i / 20 * k, x = bx - u * 0.9 * (1 - t) + u * 0.0, y = s * (u * 0.6 * (1 - t)) + Math.sin(t * 14 + p * 10) * u * 0.1 * (1 - t);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
      g.fillStyle = rgba([210, 170, 190], 0.8 * fade);
      for (var j = 0; j < 4; j++) {
        g.beginPath();
        g.arc(bx - u * 0.5 * (1 - k) - j * u * 0.07, s * (u * 0.3 * (1 - k) + j * u * 0.04), u * 0.025, 0, TAU);
        g.fill();
      }
    }
    if (o.hit && p > 0.4) anel(g, bx, 0, u * 0.5 * cl(p, 0.4, 1), [95, 140, 120], 1 - cl(p, 0.4, 1), 3);
  };
  E.toque = function (g, p, o) {
    var u = o.u, bx = o.L, R = rng(o.seed), k = eo(cl(p, 0, 0.5)), fade = 1 - cl(p, 0.6, 1);
    for (var i = 0; i < 5; i++) {
      var off = (i - 2) * u * 0.14;
      g.strokeStyle = rgba(i % 2 ? o.c : o.c2, 0.8 * fade);
      g.lineWidth = u * 0.045;
      g.lineCap = "round";
      g.beginPath();
      for (var s = 0; s <= 14; s++) {
        var t = s / 14 * k;
        g.lineTo(bx - u * 1.0 * (1 - t) + 0, off * (0.6 + t) + Math.sin(t * 8 + i + p * 9) * u * 0.07);
      }
      g.stroke();
    }
    glow(g, bx, 0, u * 0.6 * k, o.c, 0.55 * fade);
    if (o.hit && p > 0.4) faiscas(g, o.seed, bx, 0, cl(p, 0.4, 1), o.c2, 6, u * 0.5);
  };
  E.cuspe = function (g, p, o) {
    var u = o.u;
    projetil(g, o, p, 0.5, function (x, ar) {
      glow(g, x, ar, u * 0.22, o.c, 0.8);
      g.fillStyle = rgba(o.c2, 0.95);
      g.beginPath();
      g.arc(x, ar, u * 0.09, 0, TAU);
      g.fill();
      for (var i = 1; i < 4; i++) {
        g.fillStyle = rgba(o.c, 0.6 / i);
        g.beginPath();
        g.arc(x - i * u * 0.12, ar + i * 2, u * 0.05, 0, TAU);
        g.fill();
      }
    });
    if (p > 0.5) {
      var q = cl(p, 0.5, 1), R = rng(o.seed);
      for (var i = 0; i < 8; i++) {
        var an = R() * TAU, d = u * (0.2 + R() * 0.4) * eo(q);
        g.fillStyle = rgba(o.c, (1 - q) * 0.9);
        g.beginPath();
        g.arc(o.L + Math.cos(an) * d, Math.sin(an) * d + q * u * 0.15, u * 0.05, 0, TAU);
        g.fill();
      }
      anel(g, o.L, 0, u * 0.45 * q, o.c2, 1 - q, 2);
    }
  };

  global.__EfeitosBase = { E: E, D: D, TAU: TAU, eo: eo, ease: ease, cl: cl, rgba: rgba, rng: rng, norm: norm, tipoCor: tipoCor, PALETA: PALETA, glow: glow, anel: anel, faiscas: faiscas, estrela: estrela, raio: raio, tracar: tracar, nuvem: nuvem, projetil: projetil, trilha: trilha };
})(window);
