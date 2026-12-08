/* Efeitos de exploração (trancas, portas, ferramentas, mecanismos, armadilhas) e a API pública. */
(function (global) {
  "use strict";
  var B = global.__EfeitosBase, E = B.E, TAU = B.TAU, eo = B.eo, ease = B.ease, cl = B.cl, rgba = B.rgba, rng = B.rng, norm = B.norm, tipoCor = B.tipoCor;
  var glow = B.glow, anel = B.anel, faiscas = B.faiscas, estrela = B.estrela, raio = B.raio, tracar = B.tracar, nuvem = B.nuvem, trilha = B.trilha;

  function cadeado(g, u, aberto, k, cor) {
    g.fillStyle = cor || "#b8892b";
    g.strokeStyle = "#e9c46a";
    g.lineWidth = u * 0.06;
    g.beginPath();
    g.moveTo(-u * 0.14, -u * 0.06 + k * -u * 0.0);
    g.arc(0, -u * 0.12 - k * u * 0.1, u * 0.14, Math.PI, aberto ? Math.PI * 1.9 : TAU);
    g.stroke();
    g.fillStyle = cor || "#a77a24";
    g.fillRect(-u * 0.2, -u * 0.06, u * 0.4, u * 0.3);
    g.fillStyle = "#2a1c08";
    g.beginPath();
    g.arc(0, u * 0.06, u * 0.045, 0, TAU);
    g.fill();
    g.fillRect(-u * 0.015, u * 0.06, u * 0.03, u * 0.1);
  }
  function placaFechadura(g, u, a) {
    g.fillStyle = rgba([48, 44, 40], a);
    g.strokeStyle = rgba([150, 140, 120], a);
    g.lineWidth = 2;
    g.beginPath();
    g.rect(-u * 0.3, -u * 0.42, u * 0.6, u * 0.84);
    g.fill();
    g.stroke();
    g.fillStyle = rgba([10, 8, 6], a);
    g.beginPath();
    g.arc(0, -u * 0.05, u * 0.08, 0, TAU);
    g.fill();
    g.fillRect(-u * 0.03, -u * 0.05, u * 0.06, u * 0.24);
  }

  E.gazua = function (g, p, o) {
    var u = o.u, fade = 1 - cl(p, 0.82, 1), ok = o.sucesso !== false, wig = Math.sin(p * 46) * u * 0.018 * (1 - cl(p, 0.6, 0.7));
    placaFechadura(g, u, fade);
    g.save();
    g.globalAlpha = fade;
    g.strokeStyle = "#cfd6de";
    g.lineWidth = u * 0.035;
    g.lineCap = "round";
    var m = eo(cl(p, 0, 0.2));
    g.beginPath();
    g.moveTo(-u * 0.75 + u * 0.55 * m, u * 0.18);
    g.lineTo(-u * 0.04, u * 0.18);
    g.lineTo(-u * 0.04, -u * 0.02);
    g.stroke();
    g.beginPath();
    g.moveTo(-u * 0.8 + u * 0.8 * m, -u * 0.2 + wig * 4);
    g.lineTo(-u * 0.1, -u * 0.08 + wig * 4);
    g.lineTo(u * 0.0, -u * 0.05 + wig * 2);
    g.stroke();
    g.fillStyle = "#7a5230";
    g.fillRect(-u * 0.95 + u * 0.8 * m, -u * 0.25 + wig * 4, u * 0.2, u * 0.07);
    g.restore();
    if (p > 0.64) {
      var q = cl(p, 0.64, 1);
      if (ok) {
        g.save();
        g.translate(u * 0.6, 0);
        g.globalAlpha = fade;
        cadeado(g, u, true, eo(q));
        g.restore();
        estrela(g, 0, -u * 0.05, u * 0.4 * eo(q), 6, [255, 230, 120], (1 - q) * 0.95, q * 2);
        anel(g, 0, -u * 0.05, u * 0.5 * q, [255, 235, 150], 1 - q, 2);
      } else {
        g.fillStyle = rgba([220, 225, 235], (1 - q) * 0.95);
        g.fillRect(-u * 0.04 - q * u * 0.25, u * 0.0 + q * q * u * 0.5, u * 0.15, u * 0.03);
        g.fillRect(u * 0.0 + q * u * 0.25, u * 0.02 + q * q * u * 0.55, u * 0.15, u * 0.03);
        faiscas(g, o.seed, 0, -u * 0.05, q, [255, 90, 70], 8, u * 0.5);
      }
    }
  };
  E.chave = function (g, p, o) {
    var u = o.u, fade = 1 - cl(p, 0.85, 1), ins = eo(cl(p, 0, 0.3)), rot = eo(cl(p, 0.35, 0.65)) * Math.PI / 2, ok = o.sucesso !== false;
    placaFechadura(g, u, fade);
    g.save();
    g.globalAlpha = fade;
    g.translate(-u * 0.7 * (1 - ins), -u * 0.05);
    g.rotate(rot);
    g.strokeStyle = "#e9c46a";
    g.fillStyle = "#e9c46a";
    g.lineWidth = u * 0.06;
    g.beginPath();
    g.arc(-u * 0.38, 0, u * 0.12, 0, TAU);
    g.stroke();
    g.fillRect(-u * 0.26, -u * 0.03, u * 0.3, u * 0.06);
    g.fillRect(-u * 0.04, 0, u * 0.05, u * 0.11);
    g.fillRect(-u * 0.14, 0, u * 0.05, u * 0.08);
    g.restore();
    if (p > 0.62) {
      var q = cl(p, 0.62, 1);
      if (ok) {
        g.save();
        g.translate(u * 0.6, 0);
        g.globalAlpha = fade;
        cadeado(g, u, true, eo(q));
        g.restore();
        glow(g, 0, -u * 0.05, u * 0.7 * eo(q), [255, 225, 120], (1 - q) * 0.8);
        faiscas(g, o.seed, 0, -u * 0.05, q, [255, 235, 160], 8, u * 0.6);
      } else {
        faiscas(g, o.seed, 0, -u * 0.05, q, [255, 90, 70], 8, u * 0.5);
        anel(g, 0, -u * 0.05, u * 0.4 * q, [255, 90, 70], 1 - q, 2);
      }
    }
  };
  E.forcar = function (g, p, o) {
    var u = o.u, R = rng(o.seed), ok = o.sucesso !== false, hit = Math.floor(p * 5), off = (p % 0.2 < 0.05 ? 1 : 0) * u * 0.06 * (hit % 2 ? 1 : -1) * (1 - cl(p, 0.7, 1));
    g.save();
    g.translate(off, 0);
    g.fillStyle = "#6b4a2a";
    g.strokeStyle = "#2a1a0c";
    g.lineWidth = 2;
    g.fillRect(-u * 0.45, -u * 0.55, u * 0.9, u * 1.1);
    g.strokeRect(-u * 0.45, -u * 0.55, u * 0.9, u * 1.1);
    for (var i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(-u * 0.45 + i * u * 0.225, -u * 0.55);
      g.lineTo(-u * 0.45 + i * u * 0.225, u * 0.55);
      g.stroke();
    }
    g.fillStyle = "#3b3b3b";
    g.fillRect(-u * 0.45, -u * 0.25, u * 0.9, u * 0.06);
    g.fillRect(-u * 0.45, u * 0.2, u * 0.9, u * 0.06);
    g.restore();
    var k = (p * 5) % 1;
    anel(g, -u * 0.5, 0, u * 0.5 * k, [255, 235, 200], (1 - k) * 0.7, 3);
    for (var s = 0; s < 6; s++) {
      var an = -Math.PI * 0.8 + R() * Math.PI * 0.6, d = u * (0.2 + R() * 0.7) * eo(k);
      g.fillStyle = rgba([150, 110, 70], (1 - k) * 0.9);
      g.fillRect(-u * 0.5 + Math.cos(an) * d, Math.sin(an) * d, u * 0.04, u * 0.1);
    }
    if (p > 0.82) {
      var q = cl(p, 0.82, 1);
      if (ok) anel(g, 0, 0, u * 0.9 * q, [120, 255, 150], 1 - q, 3);
      else faiscas(g, o.seed, 0, 0, q, [255, 90, 70], 8, u * 0.5);
    }
  };
  E.arrombar = function (g, p, o) {
    var u = o.u, q = cl(p, 0, 1);
    glow(g, 0, 0, u * 1.0 * eo(Math.min(1, q * 1.5)), [130, 170, 255], (1 - q) * 0.85);
    anel(g, 0, 0, u * 0.9 * eo(q), [200, 220, 255], (1 - q) * 0.9, 3);
    for (var i = 0; i < 8; i++) {
      var an = i / 8 * TAU + q;
      g.strokeStyle = rgba([220, 235, 255], (1 - q) * 0.9);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(Math.cos(an) * u * 0.2, Math.sin(an) * u * 0.2);
      g.lineTo(Math.cos(an) * u * 0.8 * eo(q), Math.sin(an) * u * 0.8 * eo(q));
      g.stroke();
    }
    g.save();
    g.globalAlpha = 1 - cl(p, 0.8, 1);
    cadeado(g, u, true, eo(cl(p, 0.2, 0.7)));
    g.restore();
  };
  E.portaAbrir = function (g, p, o) {
    var u = o.u, k = eo(cl(p, 0, 0.7)), fade = 1 - cl(p, 0.85, 1), ang = (o.abrir === false ? 1 - k : k) * -1.45;
    g.save();
    if (o.orient === "v") g.rotate(Math.PI / 2);
    g.globalAlpha = fade;
    g.translate(-u * 0.5, 0);
    g.rotate(ang);
    g.fillStyle = "#7a5230";
    g.strokeStyle = "#2a1a0c";
    g.lineWidth = 2;
    g.fillRect(0, -u * 0.07, u, u * 0.14);
    g.strokeRect(0, -u * 0.07, u, u * 0.14);
    g.fillStyle = "#3b3b3b";
    g.fillRect(u * 0.12, -u * 0.07, u * 0.06, u * 0.14);
    g.fillRect(u * 0.5, -u * 0.07, u * 0.05, u * 0.14);
    g.fillStyle = "#e9c46a";
    g.beginPath();
    g.arc(u * 0.88, 0, u * 0.03, 0, TAU);
    g.fill();
    g.restore();
    nuvem(g, o.seed, 0, 0, cl(p, 0, 0.8), [190, 170, 140], 5, u * 0.5, 0.3);
  };
  E.secreta = function (g, p, o) {
    var u = o.u, k = eo(cl(p, 0, 0.8)), fade = 1 - cl(p, 0.85, 1), R = rng(o.seed);
    g.save();
    if (o.orient === "v") g.rotate(Math.PI / 2);
    g.globalAlpha = fade;
    g.translate(u * 0.95 * k * (o.abrir === false ? -1 : 1), 0);
    g.fillStyle = "#6f6a62";
    g.strokeStyle = "#2c2925";
    g.lineWidth = 2;
    g.fillRect(-u * 0.5, -u * 0.13, u, u * 0.26);
    g.strokeRect(-u * 0.5, -u * 0.13, u, u * 0.26);
    g.beginPath();
    g.moveTo(-u * 0.2, -u * 0.13);
    g.lineTo(-u * 0.1, 0);
    g.lineTo(-u * 0.22, u * 0.13);
    g.stroke();
    g.restore();
    nuvem(g, o.seed, 0, 0, cl(p, 0, 0.9), [170, 160, 145], 9, u * 0.7, 0.4);
    for (var i = 0; i < 8; i++) {
      g.fillStyle = rgba([150, 140, 125], (1 - p) * 0.9);
      g.fillRect((R() - 0.5) * u * 1.2, u * 0.1 + p * u * (0.3 + R() * 0.5), u * 0.03, u * 0.03);
    }
  };
  E.barra = function (g, p, o) {
    var u = o.u, k = eo(cl(p, 0, 0.6)), fade = 1 - cl(p, 0.8, 1);
    g.save();
    g.globalAlpha = fade;
    g.fillStyle = "#6b4a2a";
    g.fillRect(-u * 0.55, u * 0.1, u * 0.1, u * 0.2);
    g.fillRect(u * 0.45, u * 0.1, u * 0.1, u * 0.2);
    g.translate(0, -k * u * 0.45);
    g.rotate(-k * 0.5);
    g.fillStyle = "#8a6238";
    g.strokeStyle = "#2a1a0c";
    g.lineWidth = 2;
    g.fillRect(-u * 0.6, -u * 0.06, u * 1.2, u * 0.12);
    g.strokeRect(-u * 0.6, -u * 0.06, u * 1.2, u * 0.12);
    g.restore();
    nuvem(g, o.seed, 0, 0, cl(p, 0.1, 0.9), [190, 170, 140], 4, u * 0.5, 0.3);
  };
  E.alavanca = function (g, p, o) {
    var u = o.u, k = eo(cl(p, 0.05, 0.55)), fade = 1 - cl(p, 0.85, 1), ang = -1.0 + 2.0 * k;
    g.save();
    g.globalAlpha = fade;
    g.fillStyle = "#4a4640";
    g.strokeStyle = "#1c1a17";
    g.lineWidth = 2;
    g.fillRect(-u * 0.3, u * 0.0, u * 0.6, u * 0.3);
    g.strokeRect(-u * 0.3, u * 0.0, u * 0.6, u * 0.3);
    g.translate(0, u * 0.02);
    g.rotate(ang);
    g.strokeStyle = "#9aa3ad";
    g.lineWidth = u * 0.07;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -u * 0.62);
    g.stroke();
    g.fillStyle = "#c0392b";
    g.beginPath();
    g.arc(0, -u * 0.64, u * 0.1, 0, TAU);
    g.fill();
    g.restore();
    if (p > 0.5) {
      var q = cl(p, 0.5, 1);
      anel(g, 0, 0, u * 0.6 * q, [255, 240, 180], (1 - q) * 0.85, 2);
      faiscas(g, o.seed, 0, 0, q, [255, 230, 150], 7, u * 0.5);
    }
  };
  E.busca = function (g, p, o) {
    var u = o.u, an = -0.9 + 1.8 * eo(cl(p, 0, 0.7)), fade = 1 - cl(p, 0.85, 1), x = Math.cos(an) * u * 0.55, y = Math.sin(an) * u * 0.25;
    g.save();
    g.globalAlpha = fade;
    g.strokeStyle = "#d9c9a0";
    g.lineWidth = u * 0.06;
    g.lineCap = "round";
    g.beginPath();
    g.arc(x, y, u * 0.2, 0, TAU);
    g.stroke();
    g.beginPath();
    g.moveTo(x + u * 0.14, y + u * 0.14);
    g.lineTo(x + u * 0.36, y + u * 0.36);
    g.stroke();
    g.fillStyle = "rgba(200,230,255,.25)";
    g.beginPath();
    g.arc(x, y, u * 0.2, 0, TAU);
    g.fill();
    g.restore();
    if (o.sucesso && p > 0.65) {
      var q = cl(p, 0.65, 1);
      glow(g, 0, 0, u * 0.7 * q, [255, 240, 160], (1 - q) * 0.8);
      estrela(g, 0, 0, u * 0.35 * eo(q), 4, [255, 245, 190], (1 - q) * 0.95, 0);
    }
  };
  E.desarmar = function (g, p, o) {
    var u = o.u, fade = 1 - cl(p, 0.85, 1), ok = o.sucesso !== false;
    g.save();
    g.globalAlpha = fade;
    for (var s = -1; s <= 1; s += 2) {
      g.save();
      g.translate(s * u * 0.25, 0);
      g.rotate(p * 5 * -s);
      g.strokeStyle = "#9aa3ad";
      g.fillStyle = "#6c7480";
      g.lineWidth = 2;
      g.beginPath();
      for (var i = 0; i < 16; i++) {
        var r = i % 2 ? u * 0.17 : u * 0.24, an = i / 16 * TAU;
        g.lineTo(Math.cos(an) * r, Math.sin(an) * r);
      }
      g.closePath();
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(0, 0, u * 0.06, 0, TAU);
      g.stroke();
      g.restore();
    }
    g.strokeStyle = "#cfd6de";
    g.lineWidth = u * 0.05;
    g.lineCap = "round";
    var m = Math.sin(p * 20) * 0.12;
    g.beginPath();
    g.moveTo(-u * 0.7, -u * 0.5 + m * u);
    g.lineTo(-u * 0.05, -u * 0.08);
    g.stroke();
    g.restore();
    if (p > 0.7) {
      var q = cl(p, 0.7, 1);
      if (ok) {
        glow(g, 0, 0, u * 0.7 * q, [140, 255, 170], (1 - q) * 0.8);
        g.strokeStyle = rgba([170, 255, 190], (1 - q) * 0.95);
        g.lineWidth = u * 0.07;
        g.beginPath();
        g.moveTo(-u * 0.2, -u * 0.55);
        g.lineTo(-u * 0.05, -u * 0.4);
        g.lineTo(u * 0.22, -u * 0.72);
        g.stroke();
      } else {
        faiscas(g, o.seed, 0, 0, q, [255, 90, 70], 9, u * 0.7);
        anel(g, 0, 0, u * 0.5 * q, [255, 90, 70], 1 - q, 3);
      }
    }
  };

  /* ---------- Armadilhas e mecanismos ---------- */
  E.fosso = function (g, p, o) {
    var u = o.u, R = rng(o.seed), k = eo(cl(p, 0.1, 0.6)), fade = 1 - cl(p, 0.8, 1);
    for (var i = 0; i < 8; i++) {
      var an = i / 8 * TAU + R() * 0.3, len = u * (0.4 + R() * 0.5) * k;
      tracar(g, raio(g, R, 0, 0, Math.cos(an) * len, Math.sin(an) * len, u * 0.05, 4), [20, 15, 10], 0.9 * fade, 2.5);
    }
    g.fillStyle = rgba([8, 6, 5], 0.95 * fade);
    g.beginPath();
    g.ellipse(0, 0, u * 0.55 * k, u * 0.5 * k, 0, 0, TAU);
    g.fill();
    nuvem(g, o.seed, 0, 0, cl(p, 0.1, 1), [160, 145, 120], 8, u * 0.8, 0.4);
    for (var s = 0; s < 8; s++) {
      g.fillStyle = rgba([140, 130, 115], fade);
      g.fillRect((R() - 0.5) * u * 0.8, (R() - 0.5) * u * 0.6 + p * u * 0.5, u * 0.05, u * 0.05);
    }
  };
  E.estacas = function (g, p, o) {
    var u = o.u, k = eo(cl(p, 0.05, 0.4)), fade = 1 - cl(p, 0.85, 1);
    for (var i = -2; i <= 2; i++) {
      for (var j = -1; j <= 1; j++) {
        var x = i * u * 0.2, y = j * u * 0.22 + 0.06 * u, h = u * 0.5 * k * (0.8 + ((i * 7 + j * 3) & 3) * 0.1);
        g.fillStyle = rgba([205, 210, 220], fade);
        g.strokeStyle = rgba([60, 60, 70], fade);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x - u * 0.045, y);
        g.lineTo(x, y - h);
        g.lineTo(x + u * 0.045, y);
        g.closePath();
        g.fill();
        g.stroke();
        if (p > 0.4) {
          g.fillStyle = rgba([130, 220, 70], fade * (1 - cl(p, 0.4, 0.8) * 0.2));
          g.beginPath();
          g.arc(x, y - h + u * 0.08 + cl(p, 0.4, 1) * u * 0.12, u * 0.02, 0, TAU);
          g.fill();
        }
      }
    }
    nuvem(g, o.seed, 0, u * 0.1, cl(p, 0, 1), [150, 130, 100], 4, u * 0.6, 0.25);
  };
  E.teto = function (g, p, o) {
    var u = o.u, R = rng(o.seed), fade = 1 - cl(p, 0.85, 1);
    g.fillStyle = rgba([0, 0, 0], 0.35 * cl(p, 0, 0.4) * fade);
    g.beginPath();
    g.ellipse(0, u * 0.1, u * 0.7, u * 0.5, 0, 0, TAU);
    g.fill();
    for (var i = 0; i < 9; i++) {
      var t = cl((p - R() * 0.25) / 0.45, 0, 1), x = (R() - 0.5) * u * 1.1, sz = u * (0.08 + R() * 0.14), y = -u * 1.3 * (1 - t * t) + (R() - 0.5) * u * 0.3;
      g.save();
      g.translate(x, y);
      g.rotate(t * 5 + i);
      g.fillStyle = rgba([112, 106, 98], fade);
      g.strokeStyle = rgba([40, 38, 34], fade);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(-sz, -sz * 0.4);
      g.lineTo(sz * 0.3, -sz);
      g.lineTo(sz, sz * 0.2);
      g.lineTo(-sz * 0.2, sz);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }
    if (p > 0.5) nuvem(g, o.seed + 1, 0, 0, cl(p, 0.5, 1), [170, 158, 138], 10, u * 0.9, 0.5);
  };
  E.dardos = function (g, p, o) {
    var u = o.u, R = rng(o.seed);
    for (var i = 0; i < 6; i++) {
      var y = (i - 2.5) * u * 0.12, t = ease(cl(p - i * 0.05, 0, 0.35)), x = -u * 1.6 + u * 1.5 * t;
      if (t > 0 && t < 1) {
        trilha(g, x, y, [230, 230, 220], u * 0.5, 1.5, 0.55);
        g.fillStyle = "#cfd6de";
        g.beginPath();
        g.moveTo(x + u * 0.1, y);
        g.lineTo(x, y - u * 0.025);
        g.lineTo(x, y + u * 0.025);
        g.fill();
        g.strokeStyle = "#c0392b";
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x - u * 0.12, y);
        g.lineTo(x, y);
        g.stroke();
      }
      if (t >= 1) faiscas(g, o.seed + i, -u * 0.1, y, cl(p - i * 0.05 - 0.35, 0, 0.4), [240, 240, 230], 4, u * 0.25);
    }
  };
  E.agulha = function (g, p, o) {
    var u = o.u * 1.7, k = eo(cl(p, 0, 0.25)), fade = 1 - cl(p, 0.75, 1);
    g.strokeStyle = rgba([225, 230, 235], fade);
    g.lineWidth = u * 0.035;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(u * 0.5 * (1 - k), u * 0.5 * (1 - k));
    g.lineTo(u * 0.04, u * 0.04);
    g.stroke();
    if (p > 0.22) {
      var q = cl(p, 0.22, 1);
      g.fillStyle = rgba([120, 220, 70], (1 - q) * 0.95);
      g.beginPath();
      g.moveTo(0, -u * 0.1 + q * u * 0.4);
      g.quadraticCurveTo(u * 0.07, q * u * 0.4, 0, u * 0.06 + q * u * 0.4);
      g.quadraticCurveTo(-u * 0.07, q * u * 0.4, 0, -u * 0.1 + q * u * 0.4);
      g.fill();
      anel(g, 0, 0, u * 0.35 * q, [120, 220, 70], 1 - q, 2);
    }
  };
  E.portal = function (g, p, o) {
    var u = o.u, c = o.c || [150, 110, 255], c2 = o.c2 || [220, 200, 255], R = rng(o.seed), k = Math.sin(Math.PI * cl(p, 0, 1));
    glow(g, 0, 0, u * 0.9 * k, c, 0.5);
    for (var i = 0; i < 3; i++) {
      g.strokeStyle = rgba(i % 2 ? c2 : c, 0.85 * k);
      g.lineWidth = 2.5;
      g.beginPath();
      for (var s = 0; s <= 40; s++) {
        var t = s / 40, an = t * TAU * 2 + p * 9 * (i % 2 ? -1 : 1) + i, r = u * (0.12 + t * (0.5 - i * 0.08)) * k;
        g.lineTo(Math.cos(an) * r, Math.sin(an) * r);
      }
      g.stroke();
    }
    for (var m = 0; m < 10; m++) {
      var an2 = R() * TAU, d = u * 0.7 * (1 - eo(cl(p + R() * 0.2, 0, 1)));
      estrela(g, Math.cos(an2) * d, Math.sin(an2) * d, u * 0.04, 4, c2, k, 0);
    }
  };
  E.eletrico = function (g, p, o) {
    var u = o.u, R = rng(o.seed + Math.floor(p * 10)), fade = 1 - cl(p, 0.7, 1), flick = Math.floor(p * 16) % 2 ? 1 : 0.6;
    for (var i = 0; i < 6; i++) {
      var an = i / 6 * TAU + p;
      var pts = raio(g, R, Math.cos(an) * u * 0.1, Math.sin(an) * u * 0.1, Math.cos(an) * u * 0.75, Math.sin(an) * u * 0.75, u * 0.1, 6);
      tracar(g, pts, [120, 170, 255], 0.5 * fade * flick, u * 0.1);
      tracar(g, pts, [255, 255, 200], 0.95 * fade * flick, u * 0.035);
    }
    glow(g, 0, 0, u * 0.6, [200, 220, 255], 0.5 * fade * flick);
  };
  E.sangue = function (g, p, o) {
    var u = o.u, R = rng(o.seed), q = cl(p, 0, 1);
    for (var i = 0; i < 18; i++) {
      var an = R() * TAU, d = u * (0.2 + R() * 0.75) * eo(q), r = u * (0.025 + R() * 0.05) * (1 - q * 0.3);
      g.fillStyle = rgba(i % 3 ? [170, 20, 30] : [225, 60, 60], (1 - q * 0.6) * 0.95);
      g.beginPath();
      g.arc(Math.cos(an) * d, Math.sin(an) * d + q * q * u * 0.25, r, 0, TAU);
      g.fill();
    }
    anel(g, 0, 0, u * 0.5 * eo(q), [200, 30, 40], (1 - q) * 0.8, 3);
    glow(g, 0, 0, u * 0.5, [180, 20, 30], (1 - q) * 0.5);
  };
  E.pedraRolante = function (g, p, o) {
    var u = o.u, t = ease(cl(p, 0, 0.8)), x = -u * 2.2 + u * 4.4 * t, r = u * 0.55, fade = 1 - cl(p, 0.85, 1);
    g.save();
    g.globalAlpha = fade;
    nuvem(g, o.seed, x - u * 0.5, u * 0.3, 0.5, [170, 155, 130], 6, u * 0.8, 0.45);
    g.translate(x, 0);
    g.rotate(t * 14);
    g.fillStyle = "#7d776c";
    g.strokeStyle = "#2c2925";
    g.lineWidth = 3;
    g.beginPath();
    for (var i = 0; i < 14; i++) {
      var an = i / 14 * TAU, rr = r * (0.9 + ((i * 5) % 3) * 0.06);
      g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = "#4a463f";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-r * 0.4, -r * 0.2);
    g.lineTo(r * 0.1, r * 0.1);
    g.lineTo(r * 0.45, -r * 0.1);
    g.stroke();
    g.restore();
  };
  E.esmagador = function (g, p, o) {
    var u = o.u, k = eo(cl(p, 0.05, 0.45)), fade = 1 - cl(p, 0.85, 1);
    for (var s = -1; s <= 1; s += 2) {
      g.fillStyle = rgba([105, 100, 92], fade);
      g.strokeStyle = rgba([36, 34, 30], fade);
      g.lineWidth = 2.5;
      var x = s * (u * 1.1 * (1 - k) + u * 0.12);
      g.fillRect(s > 0 ? x : x - u * 0.7, -u * 0.55, u * 0.7, u * 1.1);
      g.strokeRect(s > 0 ? x : x - u * 0.7, -u * 0.55, u * 0.7, u * 1.1);
    }
    if (p > 0.4) {
      var q = cl(p, 0.4, 1);
      nuvem(g, o.seed, 0, 0, q, [175, 160, 135], 10, u * 0.9, 0.5);
      faiscas(g, o.seed, 0, 0, q, [255, 220, 160], 9, u * 0.7);
    }
  };
  E.maldicao = function (g, p, o) {
    var u = o.u, R = rng(o.seed), k = Math.sin(Math.PI * cl(p, 0, 1));
    glow(g, 0, 0, u * 0.9 * k, [140, 60, 190], 0.6);
    for (var i = 0; i < 6; i++) {
      var ph = i / 6 * TAU, t = cl(p, 0, 1);
      var pts = [];
      for (var s = 0; s <= 12; s++) {
        var q = s / 12, an = ph + q * 5 + p * 4, r = u * 0.12 + q * u * 0.65;
        pts.push([Math.cos(an) * r, Math.sin(an) * r - q * u * 0.3 * t]);
      }
      tracar(g, pts, i % 2 ? [95, 255, 150] : [170, 80, 220], 0.85 * k, 2.2);
    }
    g.fillStyle = rgba([200, 255, 220], 0.9 * k);
    g.beginPath();
    g.moveTo(0, -u * 0.12);
    g.lineTo(u * 0.09, 0);
    g.lineTo(0, u * 0.12);
    g.lineTo(-u * 0.09, 0);
    g.fill();
  };
  E.piso = function (g, p, o) {
    var u = o.u, fade = 1 - cl(p, 0.8, 1);
    for (var i = 0; i < 5; i++) {
      var q = cl(p * 1.2 - i * 0.12, 0, 1);
      if (q <= 0) continue;
      g.strokeStyle = rgba([205, 190, 150], (1 - q) * 0.8 * fade);
      g.lineWidth = 3;
      g.beginPath();
      for (var a = 0; a <= 36; a++) {
        var an = a / 36 * TAU, r = u * (0.2 + 0.85 * eo(q)) * (1 + Math.sin(an * 4 + p * 14) * 0.1);
        g.lineTo(Math.cos(an) * r, Math.sin(an) * r * 0.7);
      }
      g.closePath();
      g.stroke();
    }
    nuvem(g, o.seed, 0, 0, cl(p, 0.1, 1), [170, 155, 130], 6, u * 0.7, 0.3);
  };
  E.elevador = function (g, p, o) {
    var u = o.u, fade = Math.sin(Math.PI * cl(p, 0, 1));
    for (var i = 0; i < 4; i++) {
      var t = (p * 1.3 + i * 0.25) % 1, y = u * 0.5 - t * u * 1.2;
      g.strokeStyle = rgba([160, 215, 255], fade * (1 - t) * 0.95);
      g.lineWidth = 4;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(-u * 0.28, y + u * 0.14);
      g.lineTo(0, y - u * 0.04);
      g.lineTo(u * 0.28, y + u * 0.14);
      g.stroke();
    }
    anel(g, 0, u * 0.35, u * 0.5, [160, 215, 255], fade * 0.6, 3);
  };
  E.rostoVerde = function (g, p, o) {
    var u = o.u, R = rng(o.seed), k = Math.sin(Math.PI * cl(p, 0, 1));
    glow(g, 0, 0, u * 1.2 * k, [70, 255, 130], 0.55);
    g.fillStyle = rgba([60, 220, 110], 0.85 * k);
    g.beginPath();
    g.ellipse(0, 0, u * 0.36, u * 0.42, 0, 0, TAU);
    g.fill();
    g.fillStyle = rgba([5, 40, 15], 0.95 * k);
    g.beginPath();
    g.ellipse(-u * 0.14, -u * 0.08, u * 0.08, u * 0.1, 0, 0, TAU);
    g.ellipse(u * 0.14, -u * 0.08, u * 0.08, u * 0.1, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(0, u * 0.18, u * 0.14, u * 0.09 * (0.6 + Math.sin(p * 20) * 0.4), 0, 0, TAU);
    g.fill();
    for (var i = 0; i < 8; i++) {
      var an = R() * TAU, d = u * (0.4 + R() * 0.7) * eo(cl(p, 0, 1));
      tracar(g, raio(g, R, 0, 0, Math.cos(an) * d, Math.sin(an) * d, u * 0.08, 4), [140, 255, 170], 0.7 * k, 1.8);
    }
  };
  E.morte = function (g, p, o) {
    var u = o.u, fade = 1 - cl(p, 0.5, 1), y = -eo(p) * u * 0.9;
    glow(g, 0, y, u * 0.5, [220, 235, 255], 0.35 * fade);
    g.fillStyle = rgba([235, 240, 250], 0.85 * fade);
    g.beginPath();
    g.arc(0, y - u * 0.05, u * 0.2, 0, TAU);
    g.fill();
    g.fillRect(-u * 0.11, y + u * 0.05, u * 0.22, u * 0.12);
    g.fillStyle = rgba([20, 20, 35], 0.95 * fade);
    g.beginPath();
    g.arc(-u * 0.07, y - u * 0.06, u * 0.05, 0, TAU);
    g.arc(u * 0.07, y - u * 0.06, u * 0.05, 0, TAU);
    g.fill();
    g.fillRect(-u * 0.015, y + u * 0.0, u * 0.03, u * 0.05);
    for (var i = -2; i <= 2; i++) g.fillRect(i * u * 0.045 - u * 0.012, y + u * 0.1, u * 0.024, u * 0.07);
    anel(g, 0, 0, u * 0.6 * eo(p), [200, 210, 235], (1 - p) * 0.6, 2);
  };

  var DUR = { espada: 700, machado: 800, estocada: 600, esmagar: 800, soco: 600, flecha: 900, virote: 800, pedra: 850, arremesso: 850, mordida: 800, garras: 750, ferrao: 700, chifrada: 750, cauda: 800, pancada: 850, chute: 800, tentaculo: 850, toque: 850, cuspe: 900, raioFogo: 950, bolaFogo: 1700, gelo: 1000, relampago: 800, acido: 950, necrotico: 1200, radiante: 1100, misseis: 1100, nuvem: 1300, trovao: 1000, psiquico: 1100, cura: 1300, runas: 1300, sopro: 1300, orbe: 950, gazua: 1700, chave: 1500, forcar: 1500, arrombar: 1200, portaAbrir: 900, secreta: 1300, barra: 1000, alavanca: 1000, busca: 1200, desarmar: 1500, fosso: 1300, estacas: 1200, teto: 1400, dardos: 1000, agulha: 900, portal: 1300, eletrico: 1000, sangue: 900, pedraRolante: 1500, esmagador: 1200, maldicao: 1400, piso: 1200, elevador: 1200, rostoVerde: 1400, morte: 1200 };

  /* ---------- Classificação: ação -> arte ---------- */
  function classificarGolpe(ev) {
    var n = norm(ev.nome), t = norm(ev.tipoDano);
    if (/arco|zarabatana|dardo/.test(n)) return "flecha";
    if (/besta|virote/.test(n)) return "virote";
    if (/funda|pedra|rocha/.test(n)) return "pedra";
    if (/mord|dentad|presa|devor/.test(n)) return "mordida";
    if (/garra|arranh|unha/.test(n)) return "garras";
    if (/ferr|picad|ferroada/.test(n)) return "ferrao";
    if (/chifr|cornad|investida|empal/.test(n)) return "chifrada";
    if (/cauda|rabo/.test(n)) return "cauda";
    if (/tentac/.test(n)) return "tentaculo";
    if (/cuspe|cuspir|jato/.test(n)) return "cuspe";
    if (/toque|dren/.test(n)) return "toque";
    if (/casco|chute|pisot|pisao/.test(n)) return "chute";
    if (/soco|punho|desarmad/.test(n)) return "soco";
    if (/pancada|cabecad|esmag|golpe/.test(n) && !/espada|machad/.test(n)) return "pancada";
    if (ev.distancia && ev.arma) return "arremesso";
    if (/machad|alabard|glaive|picareta|cutelo/.test(n)) return "machado";
    if (/maca|clava|martelo|cajado|bastao|flagelo|porrete|marreta|malho/.test(n)) return "esmagar";
    if (/adaga|rapieira|lanca|florete|tridente|pique|estoque|azagaia|espeto/.test(n)) return "estocada";
    if (/espada|cimitarra|sabre|katana|foice|lamina|corte|machad/.test(n)) return "espada";
    if (/cort/.test(t)) return ev.arma ? "espada" : "garras";
    if (/perfur/.test(t)) return ev.arma ? "estocada" : "mordida";
    if (/contund/.test(t)) return ev.arma ? "esmagar" : "pancada";
    return null;
  }
  function classificarMagia(ev) {
    var n = norm(ev.nome), t = norm(ev.tipoDano);
    if (ev.efeito === "cura" || /cura|curar|restaur|sagrad.*toque|palavra curativa|mao.*consagr/.test(n)) return "cura";
    if (/bola de fogo|fireball|esfera flamej/.test(n)) return "bolaFogo";
    if (/raio de fogo|fire bolt|chama|labareda|flecha.*fogo|queimante/.test(n)) return "raioFogo";
    if (/misse?il|missel|magic missile|dardos? ?(do|de) ?mago/.test(n)) return "misseis";
    if (/sopro|baforada|bafo|maos flamejantes|cone de/.test(n)) return "sopro";
    if (/relampago|lightning|toque chocante|choque|raio\b/.test(n) && !/gelo|enfraquec|solar|ardente/.test(n)) return "relampago";
    if (/gelo|geada|frio|congel|glac|neve/.test(n)) return "gelo";
    if (/acid|corros/.test(n)) return "acido";
    if (/trovao|estrondo|thunder|onda trovej|sino/.test(n)) return "trovao";
    if (/palavra radiante|chama sagrada|punicao|smite|raio solar|luz do dia|radiante/.test(n)) return "radiante";
    if (/necrot|macabr|enfraquec|dren|vampir|inflig|sombra|morte/.test(n)) return "necrotico";
    if (/psiqu|mente|dissonante|zombaria|vicious/.test(n)) return "psiquico";
    if (/veneno|fedorent|borrifada/.test(n)) return "nuvem";
    if (/fogo/.test(t)) return ev.area ? "bolaFogo" : "raioFogo";
    if (/gelo|frio/.test(t)) return "gelo";
    if (/eletric|relamp/.test(t)) return "relampago";
    if (/acid/.test(t)) return "acido";
    if (/necrot/.test(t)) return "necrotico";
    if (/radiant/.test(t)) return "radiante";
    if (/forca|energia/.test(t)) return "misseis";
    if (/trovej/.test(t)) return "trovao";
    if (/venen/.test(t)) return "nuvem";
    if (/psiq/.test(t)) return "psiquico";
    return t ? "orbe" : "runas";
  }
  /* Converte um evento do jogo em um plano de animação (coordenadas em células). */
  function planejar(ev) {
    var plano = { plays: [], lunge: false, shake: 0, flash: null, textos: [], morte: false };
    if (ev.k === "golpe") {
      var arte = ev.magia ? classificarMagia({ nome: ev.nome, tipoDano: ev.tipoDano, efeito: "ataque" }) : classificarGolpe(ev) || "orbe";
      var cor = tipoCor(ev.tipoDano || (ev.magia ? "" : "cortante"));
      plano.plays.push({ tipo: arte, de: ev.de, para: ev.para, o: { hit: !!ev.acertou, c: cor.c, c2: cor.c2, seed: ev.seed || 7 } });
      plano.lunge = !ev.distancia && !ev.magia && /espada|machado|estocada|esmagar|soco|mordida|garras|ferrao|chifrada|cauda|pancada|chute|tentaculo|toque/.test(arte);
      if (ev.acertou) {
        plano.flash = ev.critico ? [255, 215, 90] : cor.c;
        plano.shake = ev.critico ? 1 : /machado|esmagar|pancada|chute|chifrada/.test(arte) ? 0.6 : 0.25;
        plano.textos.push({ txt: String(ev.dano != null ? ev.dano : ""), cor: ev.critico ? "#ffd54a" : "#ff6b5b", grande: !!ev.critico, alvo: true, prefixo: ev.critico ? "CRÍTICO " : "" });
        plano.morte = !!ev.matou;
      } else plano.textos.push({ txt: "Errou", cor: "#cfd6de", alvo: true });
    } else if (ev.k === "magia") {
      var tipo = classificarMagia(ev), cm = tipoCor(ev.efeito === "cura" ? "cura" : ev.tipoDano);
      var alvos = ev.alvos && ev.alvos.length ? ev.alvos : [];
      var agrupa = alvos.length > 1 && /bolaFogo|nuvem|trovao|sopro|runas|psiquico/.test(tipo);
      var lista = agrupa ? [centroide(alvos)] : alvos.length ? alvos : [ev.de];
      var area = agrupa ? Math.max(ev.area || 0, alvos.reduce(function (m, a) { return Math.max(m, Math.hypot(a.x - lista[0].x, a.y - lista[0].y)); }, 0) + 1.2) : ev.area || 2;
      lista.forEach(function (a, i) {
        plano.plays.push({ tipo: tipo, de: ev.de, para: a, atraso: agrupa ? 0 : i * 140, o: { hit: true, c: cm.c, c2: cm.c2, seed: (ev.seed || 11) + i, area: area, n: 3 } });
      });
      plano.shake = /bolaFogo|trovao/.test(tipo) ? 0.8 : 0;
      plano.flash = tipo === "cura" ? null : cm.c;
    } else if (ev.k === "salva") {
      var cs = tipoCor(ev.tipoDano), ts = /sopro|baf|cone/.test(norm(ev.nome)) ? "sopro" : classificarMagia({ nome: ev.nome, tipoDano: ev.tipoDano, area: ev.area });
      plano.plays.push({ tipo: ts, de: ev.de, para: ev.para, o: { hit: true, c: cs.c, c2: cs.c2, seed: ev.seed || 5, area: ev.area || 2 } });
      plano.flash = cs.c;
    }
    return plano;
  }
  function centroide(l) {
    var s = l.reduce(function (a, p) { return { x: a.x + p.x, y: a.y + p.y }; }, { x: 0, y: 0 });
    return { x: s.x / l.length, y: s.y / l.length };
  }

  global.EfeitosVisuais = {
    efeitos: E,
    nomes: function () { return Object.keys(E); },
    duracao: function (tipo) { return DUR[tipo] || 900; },
    desenhar: function (g, tipo, p, o) {
      var fn = E[tipo];
      if (fn) fn(g, Math.max(0, Math.min(1, p)), o);
    },
    classificarGolpe: classificarGolpe,
    classificarMagia: classificarMagia,
    planejar: planejar,
    tipoCor: tipoCor
  };
})(window);
