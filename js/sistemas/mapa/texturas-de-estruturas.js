var STRUCT_TILE = 64;
var STRUCT_DOOR_MS = 420;
var structTileCache = {};
var structPatternCache = { ctx: null, items: {} };
var structAnim = { owner: null, items: {} };
var structAnimPending = false;
var structAnimRaf = 0;
var structBlendCache = {};
var STRUCT_BASE_COLOR = { pedra: "140,137,127", madeira: "134,88,58", ferro: "98,105,114", mithral: "188,214,230", adamantina: "46,43,59", pedraMagica: "110,106,138" };
function structRandom(seed) {
  var a = seed >>> 0;
  return function() {
    a = a + 0x6D2B79F5 >>> 0;
    var t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function structShade(hex, amount) {
  var n = parseInt(hex.slice(1), 16);
  var r = Math.max(0, Math.min(255, (n >> 16) + amount));
  var g = Math.max(0, Math.min(255, (n >> 8 & 255) + amount));
  var b = Math.max(0, Math.min(255, (n & 255) + amount));
  return "rgb(" + r + "," + g + "," + b + ")";
}
function structMaterialKey(material, fallback) {
  var known = typeof OBJECT_MATERIALS === "object" ? OBJECT_MATERIALS : { madeira: 1, pedra: 1, ferro: 1, mithral: 1, adamantina: 1, pedraMagica: 1 };
  return known[material] ? material : fallback;
}
function structSpeckle(c, rnd, size, count, maxSize, palette) {
  for (var i = 0; i < count; i++) {
    c.fillStyle = palette[Math.floor(rnd() * palette.length)];
    c.fillRect(rnd() * size, rnd() * size, 1 + rnd() * maxSize, 1 + rnd() * maxSize);
  }
}
function structBlob(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}
function structMakeTileExtra(material, c, rnd, size) {
  var i, x, y;
  if (material === "terra" || material === "lama") {
    var mud = material === "lama";
    c.fillStyle = mud ? "#4b3a29" : "#6e5236";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 18; i++) structBlob(c, rnd() * size, rnd() * size, 5 + rnd() * 9, 3 + rnd() * 6, mud ? "rgba(30,22,14,0.35)" : "rgba(60,38,22,0.32)");
    structSpeckle(c, rnd, size, 220, 2, mud ? ["#5a4733", "#3a2c1d", "#2c2116"] : ["#8a6a47", "#5a4128", "#7c5d3d", "#4a3420"]);
    if (mud) {
      for (i = 0; i < 9; i++) structBlob(c, rnd() * size, rnd() * size, 3 + rnd() * 5, 1.5 + rnd() * 2.5, "rgba(190,170,140,0.35)");
    } else {
      for (i = 0; i < 12; i++) structBlob(c, rnd() * size, rnd() * size, 1.5 + rnd() * 2.5, 1 + rnd() * 1.8, "rgba(150,140,125,0.85)");
    }
    return true;
  }
  if (material === "areia") {
    c.fillStyle = "#d8c18c";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 9; i++) {
      c.strokeStyle = "rgba(160,125,70," + (0.18 + rnd() * 0.15) + ")";
      c.lineWidth = 1;
      y = i * 7 + rnd() * 4;
      c.beginPath();
      c.moveTo(0, y);
      for (x = 0; x <= size; x += 8) c.lineTo(x, y + Math.sin(x / 10 + i) * 2);
      c.stroke();
    }
    structSpeckle(c, rnd, size, 320, 1, ["#e8d6a6", "#bfa56c", "#f2e4bd", "#a98f58"]);
    return true;
  }
  if (material === "agua") {
    var wg = c.createLinearGradient(0, 0, size, size);
    wg.addColorStop(0, "#2b78b8");
    wg.addColorStop(1, "#1d5f9c");
    c.fillStyle = wg;
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 8; i++) {
      c.strokeStyle = "rgba(190,230,255," + (0.28 + rnd() * 0.25) + ")";
      c.lineWidth = 1.4;
      y = i * 8 + 3;
      c.beginPath();
      for (x = 0; x <= size; x += 4) c.lineTo(x, y + Math.sin(x / 7 + i * 1.7) * 2.2);
      c.stroke();
    }
    for (i = 0; i < 10; i++) structBlob(c, rnd() * size, rnd() * size, 1 + rnd() * 2, 0.7, "rgba(255,255,255,0.7)");
    return true;
  }
  if (material === "gelo" || material === "neve") {
    var snow = material === "neve";
    c.fillStyle = snow ? "#e8f0f6" : "#b8dcee";
    c.fillRect(0, 0, size, size);
    if (snow) {
      for (i = 0; i < 14; i++) structBlob(c, rnd() * size, rnd() * size, 6 + rnd() * 9, 3 + rnd() * 4, "rgba(170,195,215,0.35)");
      structSpeckle(c, rnd, size, 260, 2, ["#ffffff", "#f4f9fd", "#cfe0ee"]);
    } else {
      for (i = 0; i < 6; i++) {
        c.strokeStyle = "rgba(255,255,255," + (0.35 + rnd() * 0.3) + ")";
        c.lineWidth = 1 + rnd();
        c.beginPath();
        x = rnd() * size;
        y = rnd() * size;
        c.moveTo(x, y);
        c.lineTo(x + (rnd() - 0.5) * 40, y + (rnd() - 0.5) * 40);
        c.lineTo(x + (rnd() - 0.5) * 50, y + (rnd() - 0.5) * 50);
        c.stroke();
      }
      for (i = 0; i < 5; i++) {
        c.fillStyle = "rgba(255,255,255,0.18)";
        c.beginPath();
        c.moveTo(i * 16, 0);
        c.lineTo(i * 16 + 8, 0);
        c.lineTo(i * 16 - 14, size);
        c.lineTo(i * 16 - 22, size);
        c.fill();
      }
      structSpeckle(c, rnd, size, 40, 1, ["#ffffff", "#8fc3dd"]);
    }
    return true;
  }
  if (material === "vidro" || material === "cristal") {
    var crystal = material === "cristal";
    var vg = c.createLinearGradient(0, 0, size, size);
    vg.addColorStop(0, crystal ? "#6f5ad0" : "#a9d9d3");
    vg.addColorStop(1, crystal ? "#43c0e0" : "#7fbfd0");
    c.fillStyle = vg;
    c.fillRect(0, 0, size, size);
    if (crystal) {
      for (i = 0; i < 11; i++) {
        x = rnd() * size;
        y = rnd() * size;
        var w = 10 + rnd() * 16;
        c.fillStyle = "hsla(" + (200 + rnd() * 100 | 0) + ",70%," + (50 + rnd() * 25 | 0) + "%,0.45)";
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w, y + w * 0.4);
        c.lineTo(x + w * 0.7, y + w);
        c.lineTo(x - w * 0.3, y + w * 0.6);
        c.closePath();
        c.fill();
        c.strokeStyle = "rgba(255,255,255,0.45)";
        c.stroke();
      }
    } else {
      for (i = -2; i < 6; i++) {
        c.fillStyle = "rgba(255,255,255," + (i % 2 ? 0.28 : 0.14) + ")";
        c.beginPath();
        c.moveTo(i * 16, 0);
        c.lineTo(i * 16 + 6, 0);
        c.lineTo(i * 16 - 22, size);
        c.lineTo(i * 16 - 28, size);
        c.fill();
      }
      c.strokeStyle = "rgba(60,110,120,0.5)";
      c.strokeRect(1, 1, size - 2, size - 2);
    }
    structSpeckle(c, rnd, size, 18, 1, ["#ffffff"]);
    return true;
  }
  if (material === "tijolo") {
    c.fillStyle = "#4d3a32";
    c.fillRect(0, 0, size, size);
    for (var r = 0; r < 4; r++) {
      var off = r % 2 ? 16 : 0;
      for (var bx = -16 + off; bx < size; bx += 32) {
        var tone = 140 + (rnd() * 40 | 0);
        c.fillStyle = "rgb(" + tone + "," + (tone * 0.42 | 0) + "," + (tone * 0.32 | 0) + ")";
        c.fillRect(bx + 1.5, r * 16 + 1.5, 29, 13);
        c.fillStyle = "rgba(255,255,255,0.12)";
        c.fillRect(bx + 1.5, r * 16 + 1.5, 29, 2);
        c.fillStyle = "rgba(0,0,0,0.18)";
        c.fillRect(bx + 1.5, r * 16 + 11, 29, 3);
      }
    }
    structSpeckle(c, rnd, size, 80, 1.5, ["rgba(0,0,0,0.18)", "rgba(255,255,255,0.1)"]);
    return true;
  }
  if (material === "marmore") {
    c.fillStyle = "#e9e6e1";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 6; i++) {
      c.strokeStyle = "rgba(110,110,125," + (0.2 + rnd() * 0.3) + ")";
      c.lineWidth = 0.8 + rnd() * 1.2;
      c.beginPath();
      x = rnd() * size;
      y = rnd() * size;
      c.moveTo(x, y);
      c.bezierCurveTo(x + 14, y + 20 * rnd(), x + 30, y - 12 * rnd(), x + 46, y + 18 * rnd());
      c.stroke();
    }
    c.strokeStyle = "rgba(90,90,100,0.4)";
    c.lineWidth = 1;
    c.strokeRect(0.5, 0.5, 31, 31);
    c.strokeRect(32.5, 32.5, 31, 31);
    c.strokeRect(32.5, 0.5, 31, 31);
    c.strokeRect(0.5, 32.5, 31, 31);
    structSpeckle(c, rnd, size, 60, 1, ["rgba(255,255,255,0.7)", "rgba(150,150,160,0.3)"]);
    return true;
  }
  if (material === "obsidiana") {
    var og = c.createLinearGradient(0, 0, size, size);
    og.addColorStop(0, "#15121c");
    og.addColorStop(0.5, "#2b2338");
    og.addColorStop(1, "#0f0d14");
    c.fillStyle = og;
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 8; i++) {
      c.fillStyle = "rgba(150,120,210," + (0.1 + rnd() * 0.12) + ")";
      c.beginPath();
      x = rnd() * size;
      c.moveTo(x, 0);
      c.lineTo(x + 8, 0);
      c.lineTo(x - 18, size);
      c.lineTo(x - 28, size);
      c.fill();
    }
    structSpeckle(c, rnd, size, 24, 1, ["rgba(255,255,255,0.7)", "rgba(190,160,255,0.7)"]);
    return true;
  }
  if (material === "rocha") {
    c.fillStyle = "#555058";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 12; i++) {
      x = rnd() * size;
      y = rnd() * size;
      var rr = 8 + rnd() * 12, tone2 = 70 + (rnd() * 50 | 0);
      c.fillStyle = "rgb(" + tone2 + "," + (tone2 - 4) + "," + (tone2 + 4) + ")";
      c.beginPath();
      for (var k = 0; k < 7; k++) {
        var ang = k / 7 * Math.PI * 2, rad = rr * (0.7 + rnd() * 0.5);
        c.lineTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad);
      }
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(15,13,18,0.7)";
      c.lineWidth = 1.2;
      c.stroke();
    }
    structSpeckle(c, rnd, size, 140, 1.5, ["rgba(255,255,255,0.1)", "rgba(0,0,0,0.2)"]);
    return true;
  }
  if (material === "bronze" || material === "ouro" || material === "prata") {
    var cols = material === "ouro" ? ["#8a6a14", "#f2cf4a", "#b8931f"] : material === "prata" ? ["#7e848d", "#e1e6ec", "#a9afb8"] : ["#6e4624", "#c98945", "#8f5a2c"];
    for (i = 0; i < 4; i++) {
      var plateX = i % 2 * 32, plateY = Math.floor(i / 2) * 32;
      var pg = c.createLinearGradient(plateX, plateY, plateX + 32, plateY + 32);
      pg.addColorStop(0, cols[0]);
      pg.addColorStop(0.45, cols[1]);
      pg.addColorStop(1, cols[2]);
      c.fillStyle = pg;
      c.fillRect(plateX + 1, plateY + 1, 30, 30);
      c.strokeStyle = "rgba(25,15,5,0.8)";
      c.lineWidth = 1.4;
      c.strokeRect(plateX + 0.75, plateY + 0.75, 30.5, 30.5);
      [[5, 5], [27, 5], [5, 27], [27, 27]].forEach(function(rv) {
        c.fillStyle = "rgba(20,12,4,0.6)";
        c.beginPath();
        c.arc(plateX + rv[0], plateY + rv[1], 1.8, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255,255,255,0.55)";
        c.beginPath();
        c.arc(plateX + rv[0] - 0.5, plateY + rv[1] - 0.5, 0.7, 0, Math.PI * 2);
        c.fill();
      });
    }
    return true;
  }
  if (material === "ferrugem") {
    c.fillStyle = "#5c5f66";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 4; i++) {
      c.strokeStyle = "rgba(15,15,20,0.8)";
      c.lineWidth = 1.4;
      c.strokeRect(i % 2 * 32 + 0.75, Math.floor(i / 2) * 32 + 0.75, 30.5, 30.5);
    }
    for (i = 0; i < 26; i++) structBlob(c, rnd() * size, rnd() * size, 3 + rnd() * 8, 2 + rnd() * 6, "rgba(" + (150 + rnd() * 50 | 0) + "," + (70 + rnd() * 30 | 0) + ",20," + (0.35 + rnd() * 0.4) + ")");
    structSpeckle(c, rnd, size, 160, 1.5, ["#8c4a1c", "#b5652a", "#5b2e12"]);
    return true;
  }
  if (material === "osso") {
    c.fillStyle = "#d9cfb3";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 4; i++) {
      y = i * 16 + 8;
      c.fillStyle = "#efe6cb";
      c.fillRect(6, y - 4, size - 12, 8);
      structBlob(c, 6, y - 4, 5, 4, "#efe6cb");
      structBlob(c, 6, y + 4, 5, 4, "#efe6cb");
      structBlob(c, size - 6, y - 4, 5, 4, "#efe6cb");
      structBlob(c, size - 6, y + 4, 5, 4, "#efe6cb");
      c.fillStyle = "rgba(120,100,70,0.35)";
      c.fillRect(6, y + 2, size - 12, 2);
    }
    structSpeckle(c, rnd, size, 60, 1.5, ["rgba(110,90,60,0.35)", "rgba(255,255,255,0.35)"]);
    return true;
  }
  if (material === "couro") {
    c.fillStyle = "#8a5a35";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 70; i++) structBlob(c, rnd() * size, rnd() * size, 2 + rnd() * 3, 1.5 + rnd() * 2, "rgba(60,32,14," + (0.16 + rnd() * 0.18) + ")");
    c.strokeStyle = "rgba(235,215,170,0.85)";
    c.lineWidth = 1.2;
    c.setLineDash([3, 2]);
    c.strokeRect(4, 4, size - 8, size - 8);
    c.setLineDash([]);
    structSpeckle(c, rnd, size, 80, 1, ["rgba(255,225,170,0.12)", "rgba(40,20,8,0.2)"]);
    return true;
  }
  if (material === "tecido") {
    c.fillStyle = "#b5a07e";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < size; i += 4) {
      c.fillStyle = "rgba(255,255,255,0.18)";
      c.fillRect(i, 0, 2, size);
      c.fillStyle = "rgba(60,40,20,0.2)";
      c.fillRect(0, i, size, 2);
    }
    for (i = 0; i < 8; i++) {
      c.fillStyle = "rgba(150,40,40,0.55)";
      c.fillRect(0, i * 8 + 3, size, 2);
    }
    return true;
  }
  if (material === "palha") {
    c.fillStyle = "#c9a54b";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 160; i++) {
      c.strokeStyle = "rgba(" + (rnd() > 0.5 ? "240,210,120" : "120,90,30") + "," + (0.35 + rnd() * 0.4) + ")";
      c.lineWidth = 1;
      x = rnd() * size;
      y = rnd() * size;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 8 + rnd() * 18, y + (rnd() - 0.5) * 4);
      c.stroke();
    }
    return true;
  }
  if (material === "vegetacao") {
    c.fillStyle = "#2c5a2a";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 130; i++) {
      var hue = 95 + rnd() * 40, lit = 22 + rnd() * 30;
      c.fillStyle = "hsl(" + hue + ",55%," + lit + "%)";
      c.beginPath();
      c.ellipse(rnd() * size, rnd() * size, 2 + rnd() * 3.5, 1.2 + rnd() * 2, rnd() * Math.PI, 0, Math.PI * 2);
      c.fill();
    }
    structSpeckle(c, rnd, size, 24, 1, ["rgba(255,255,170,0.6)", "rgba(255,255,255,0.3)"]);
    return true;
  }
  if (material === "carne") {
    c.fillStyle = "#a24a4a";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 16; i++) structBlob(c, rnd() * size, rnd() * size, 5 + rnd() * 9, 3 + rnd() * 6, "rgba(" + (110 + rnd() * 60 | 0) + ",30,40,0.4)");
    for (i = 0; i < 7; i++) {
      c.strokeStyle = "rgba(90,20,40,0.7)";
      c.lineWidth = 1.2;
      c.beginPath();
      x = rnd() * size;
      y = rnd() * size;
      c.moveTo(x, y);
      c.bezierCurveTo(x + 12, y + 14, x - 10, y + 26, x + 8, y + 42);
      c.stroke();
    }
    for (i = 0; i < 14; i++) structBlob(c, rnd() * size, rnd() * size, 1.5, 1, "rgba(255,200,200,0.7)");
    return true;
  }
  if (material === "lava") {
    c.fillStyle = "#2a1410";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 12; i++) structBlob(c, rnd() * size, rnd() * size, 6 + rnd() * 10, 4 + rnd() * 7, "rgba(60,32,24,0.8)");
    c.shadowColor = "rgba(255,120,20,0.95)";
    c.shadowBlur = 6;
    for (i = 0; i < 9; i++) {
      c.strokeStyle = "rgba(255," + (110 + rnd() * 90 | 0) + ",20,0.95)";
      c.lineWidth = 1.5 + rnd() * 1.5;
      c.beginPath();
      x = rnd() * size;
      y = rnd() * size;
      c.moveTo(x, y);
      c.lineTo(x + (rnd() - 0.5) * 30, y + (rnd() - 0.5) * 30);
      c.lineTo(x + (rnd() - 0.5) * 40, y + (rnd() - 0.5) * 40);
      c.stroke();
    }
    c.shadowBlur = 0;
    structSpeckle(c, rnd, size, 18, 1.5, ["#ffd36a", "#ff9a2a"]);
    return true;
  }
  return false;
}
function structMakeTile(material) {
  var size = STRUCT_TILE;
  var canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  var c = canvas.getContext("2d");
  var rnd = structRandom(material.split("").reduce(function(n, ch) { return n * 31 + ch.charCodeAt(0); }, 7));
  var i, x, y;
  if (structMakeTileExtra(material, c, rnd, size)) return canvas;
  if (material === "madeira") {
    var tones = ["#8a5a36", "#7d4f2e", "#946239", "#84552f"];
    for (i = 0; i < 4; i++) {
      y = i * 16;
      c.fillStyle = tones[i];
      c.fillRect(0, y, size, 16);
      for (x = 0; x < 9; x++) {
        c.strokeStyle = "rgba(55,30,12," + (0.14 + rnd() * 0.2) + ")";
        c.lineWidth = 1;
        c.beginPath();
        var gy = y + 2 + rnd() * 12;
        c.moveTo(0, gy);
        c.bezierCurveTo(size * 0.3, gy + (rnd() - 0.5) * 4, size * 0.7, gy + (rnd() - 0.5) * 4, size, gy + (rnd() - 0.5) * 2);
        c.stroke();
      }
      c.fillStyle = "rgba(255,225,170,0.12)";
      c.fillRect(0, y + 1, size, 2);
      c.fillStyle = "rgba(25,12,4,0.65)";
      c.fillRect(0, y + 15, size, 1.5);
      c.fillStyle = "rgba(30,20,12,0.7)";
      c.beginPath();
      c.arc(4, y + 8, 1.2, 0, Math.PI * 2);
      c.arc(size - 4, y + 8, 1.2, 0, Math.PI * 2);
      c.fill();
    }
  } else if (material === "ferro") {
    c.fillStyle = "#5f666f";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 4; i++) {
      var px = i % 2 * 32, py = Math.floor(i / 2) * 32;
      var g = c.createLinearGradient(px, py, px + 32, py + 32);
      g.addColorStop(0, "#7d848e");
      g.addColorStop(1, "#4d535b");
      c.fillStyle = g;
      c.fillRect(px + 1, py + 1, 30, 30);
      c.strokeStyle = "rgba(15,18,22,0.85)";
      c.lineWidth = 1.5;
      c.strokeRect(px + 0.75, py + 0.75, 30.5, 30.5);
      c.fillStyle = "rgba(255,255,255,0.18)";
      c.fillRect(px + 2, py + 2, 28, 1.5);
      [[5, 5], [27, 5], [5, 27], [27, 27]].forEach(function(r) {
        c.fillStyle = "#2f343a";
        c.beginPath();
        c.arc(px + r[0], py + r[1], 2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255,255,255,0.45)";
        c.beginPath();
        c.arc(px + r[0] - 0.6, py + r[1] - 0.6, 0.8, 0, Math.PI * 2);
        c.fill();
      });
    }
    for (i = 0; i < 70; i++) {
      c.strokeStyle = "rgba(" + (rnd() > 0.5 ? "255,255,255" : "0,0,0") + "," + (0.04 + rnd() * 0.07) + ")";
      c.lineWidth = 1;
      y = rnd() * size;
      c.beginPath();
      c.moveTo(rnd() * 20, y);
      c.lineTo(size - rnd() * 20, y);
      c.stroke();
    }
  } else if (material === "mithral") {
    var mg = c.createLinearGradient(0, 0, size, size);
    mg.addColorStop(0, "#7f98a8");
    mg.addColorStop(0.5, "#cfdde6");
    mg.addColorStop(1, "#6f8a9c");
    c.fillStyle = mg;
    c.fillRect(0, 0, size, size);
    for (i = -2; i < 6; i++) {
      c.fillStyle = "rgba(255,255,255," + (0.12 + (i % 2 ? 0.08 : 0)) + ")";
      c.beginPath();
      c.moveTo(i * 16, 0);
      c.lineTo(i * 16 + 10, 0);
      c.lineTo(i * 16 - 20, size);
      c.lineTo(i * 16 - 30, size);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = "rgba(60,100,130,0.55)";
    c.lineWidth = 1.2;
    for (i = 0; i < 4; i++) {
      c.strokeRect(2 + i * 0.001, 2 + i * 16, size - 4, 14);
    }
    c.fillStyle = "rgba(255,255,255,0.8)";
    for (i = 0; i < 14; i++) {
      c.beginPath();
      c.arc(rnd() * size, rnd() * size, 0.7 + rnd() * 0.9, 0, Math.PI * 2);
      c.fill();
    }
  } else if (material === "adamantina") {
    c.fillStyle = "#2b2838";
    c.fillRect(0, 0, size, size);
    for (i = 0; i < 9; i++) {
      var ax = rnd() * size, ay = rnd() * size, aw = 12 + rnd() * 18;
      c.fillStyle = "rgba(" + (80 + rnd() * 40 | 0) + "," + (70 + rnd() * 30 | 0) + "," + (120 + rnd() * 60 | 0) + ",0.38)";
      c.beginPath();
      c.moveTo(ax, ay);
      c.lineTo(ax + aw, ay + aw * 0.3);
      c.lineTo(ax + aw * 0.6, ay + aw);
      c.lineTo(ax - aw * 0.2, ay + aw * 0.7);
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(210,190,255,0.32)";
      c.lineWidth = 1;
      c.stroke();
    }
    c.fillStyle = "rgba(255,235,160,0.9)";
    for (i = 0; i < 16; i++) {
      c.beginPath();
      c.arc(rnd() * size, rnd() * size, 0.6 + rnd() * 0.9, 0, Math.PI * 2);
      c.fill();
    }
  } else {
    var magic = material === "pedraMagica";
    var rows = [0, 16, 32, 48];
    rows.forEach(function(ry, r) {
      var offset = r % 2 ? 0 : -12, bx = offset;
      while (bx < size) {
        var bw = 22 + rnd() * 12;
        var tone = 118 + (rnd() * 34 | 0);
        c.fillStyle = "rgb(" + (tone - (magic ? 8 : 0)) + "," + (tone - 2 - (magic ? 6 : 0)) + "," + (tone - 10 + (magic ? 22 : 0)) + ")";
        c.fillRect(bx, ry, bw, 16);
        c.fillStyle = "rgba(255,255,255,0.10)";
        c.fillRect(bx + 1, ry + 1, bw - 2, 2);
        c.fillStyle = "rgba(0,0,0,0.12)";
        c.fillRect(bx + 1, ry + 12, bw - 2, 3);
        c.strokeStyle = "rgba(30,28,26,0.85)";
        c.lineWidth = 1.5;
        c.strokeRect(bx + 0.5, ry + 0.5, bw, 16);
        bx += bw;
      }
    });
    for (i = 0; i < 90; i++) {
      c.fillStyle = "rgba(" + (rnd() > 0.5 ? "255,255,255" : "0,0,0") + "," + (0.05 + rnd() * 0.1) + ")";
      c.fillRect(rnd() * size, rnd() * size, 1 + rnd() * 1.5, 1);
    }
    if (magic) {
      c.strokeStyle = "rgba(188,140,255,0.9)";
      c.shadowColor = "rgba(170,110,255,0.9)";
      c.shadowBlur = 4;
      c.lineWidth = 1.4;
      for (i = 0; i < 5; i++) {
        var sx = rnd() * size, sy = rnd() * size;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx + (rnd() - 0.5) * 22, sy + (rnd() - 0.5) * 22);
        c.lineTo(sx + (rnd() - 0.5) * 30, sy + (rnd() - 0.5) * 30);
        c.stroke();
      }
      c.shadowBlur = 0;
    }
  }
  return canvas;
}
function structTile(material) {
  if (!structTileCache[material]) structTileCache[material] = structMakeTile(material);
  return structTileCache[material];
}
function structPattern(material) {
  if (structPatternCache.ctx !== cx) structPatternCache = { ctx: cx, items: {} };
  if (!structPatternCache.items[material]) {
    var pattern = cx.createPattern(structTile(material), "repeat");
    if (pattern && pattern.setTransform && typeof DOMMatrix === "function") pattern.setTransform(new DOMMatrix().scale(CELL / STRUCT_TILE));
    structPatternCache.items[material] = pattern;
  }
  return structPatternCache.items[material];
}
function structMaterialForEdge(val, meta) {
  if (val === EDGE_MAGIC_WALL) return "pedraMagica";
  var isDoorVal = isDoorEdge(val);
  return structMaterialKey(meta && meta.material, isDoorVal ? "madeira" : "pedra");
}
function structCellMaterial(i) {
  var meta = state.wallMeta && state.wallMeta[i];
  return structMaterialKey(meta && meta.material, "pedra");
}
function structEdgeCandidates(rx, ry) {
  return [
    { dir: "h", x: rx - 1, yEdge: ry, ok: rx - 1 >= 0 && rx - 1 < COLS && ry >= 0 && ry <= ROWS },
    { dir: "h", x: rx, yEdge: ry, ok: rx >= 0 && rx < COLS && ry >= 0 && ry <= ROWS },
    { dir: "v", xEdge: rx, y: ry - 1, ok: rx >= 0 && rx <= COLS && ry - 1 >= 0 && ry - 1 < ROWS },
    { dir: "v", xEdge: rx, y: ry, ok: rx >= 0 && rx <= COLS && ry >= 0 && ry < ROWS }
  ];
}
function structTouchMaterial(pt, selfKey) {
  var gx = pt.x / CELL, gy = pt.y / CELL, rx = Math.round(gx), ry = Math.round(gy);
  var solid = null, door = null;
  if (Math.abs(gx - rx) < 0.02 && Math.abs(gy - ry) < 0.02) {
    [[rx - 1, ry - 1], [rx, ry - 1], [rx - 1, ry], [rx, ry]].forEach(function(c) {
      if (solid || c[0] < 0 || c[1] < 0 || c[0] >= COLS || c[1] >= ROWS) return;
      if (state.walls && state.walls[idx(c[0], c[1])]) solid = structCellMaterial(idx(c[0], c[1]));
    });
    structEdgeCandidates(rx, ry).forEach(function(c) {
      if (!c.ok || structAnimKey(c) === selfKey) return;
      var val = getEdgeVal(c);
      if (val === EDGE_MURO || val === EDGE_MAGIC_WALL) {
        if (!solid) solid = structMaterialForEdge(val, getEdgeMeta(c));
      } else if (isDoorEdge(val) && !door) door = structMaterialForEdge(val, getEdgeMeta(c));
    });
  }
  (state.customEdges || []).forEach(function(item, n) {
    if (structAnimKey({ custom: item }, n) === selfKey) return;
    var near = Math.hypot(item.x1 - pt.x, item.y1 - pt.y) < 2 || Math.hypot(item.x2 - pt.x, item.y2 - pt.y) < 2;
    if (!near) return;
    if (item.val === EDGE_MURO || item.val === EDGE_MAGIC_WALL) {
      if (!solid) solid = structMaterialForEdge(item.val, item.meta);
    } else if (isDoorEdge(item.val) && !door) door = structMaterialForEdge(item.val, item.meta);
  });
  return solid || door;
}
function structSolidVal(val, meta) {
  if (val === EDGE_SECRET_WALL && meta && meta.open) return false;
  return val === EDGE_MURO || val === EDGE_MAGIC_WALL || val === EDGE_SECRET_WALL || val === EDGE_ILLUSION_WALL || isDoorEdge(val);
}
function structLookFor(val, meta, opened) {
  meta = meta || {};
  var seeAll = typeof showSecrets !== "undefined" && showSecrets;
  if (val === EDGE_SECRET_DOOR_C || val === EDGE_SECRET_DOOR_O) {
    if (!seeAll && !meta.detected) return { val: EDGE_MURO, opened: false, disguise: true };
    return { val: opened ? EDGE_DOOR_O : EDGE_DOOR_C, opened: opened, overlay: "secret" };
  }
  if (val === EDGE_MURO || val === EDGE_MAGIC_WALL || isDoorEdge(val)) return { val: val, opened: opened };
  if (val === EDGE_SECRET_WALL) {
    if (meta.open) return null;
    return { val: EDGE_MURO, opened: false, overlay: seeAll || meta.detected ? "secret" : null };
  }
  if (val === EDGE_ILLUSION_WALL) {
    if (meta.detected) return { val: EDGE_MURO, opened: false, ghost: true, overlay: "illusion" };
    return { val: EDGE_MURO, opened: false, overlay: seeAll ? "illusion" : null };
  }
  if (val === EDGE_FORCE_WALL) return seeAll ? { val: val, opened: false, force: true } : null;
  return undefined;
}
function structTouching(pt, selfKey) {
  var list = [];
  var gx = pt.x / CELL, gy = pt.y / CELL, rx = Math.round(gx), ry = Math.round(gy);
  if (Math.abs(gx - rx) < 0.02 && Math.abs(gy - ry) < 0.02) {
    [[rx - 1, ry - 1], [rx, ry - 1], [rx - 1, ry], [rx, ry]].forEach(function(c) {
      if (c[0] < 0 || c[1] < 0 || c[0] >= COLS || c[1] >= ROWS) return;
      if (state.walls && state.walls[idx(c[0], c[1])]) list.push({ cell: true, material: structCellMaterial(idx(c[0], c[1])) });
    });
    var dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    structEdgeCandidates(rx, ry).forEach(function(c, n) {
      if (!c.ok || structAnimKey(c) === selfKey) return;
      var val = getEdgeVal(c), cmeta = getEdgeMeta(c);
      if (structSolidVal(val, cmeta)) list.push({ door: isDoorEdge(val), material: structMaterialForEdge(val, cmeta), dx: dirs[n][0], dy: dirs[n][1] });
    });
  }
  (state.customEdges || []).forEach(function(item, n) {
    if (structAnimKey({ custom: item }, n) === selfKey) return;
    var val = item.val;
    if (!structSolidVal(val, item.meta)) return;
    var d1 = Math.hypot(item.x1 - pt.x, item.y1 - pt.y), d2 = Math.hypot(item.x2 - pt.x, item.y2 - pt.y);
    if (d1 >= 2 && d2 >= 2) return;
    var far = d1 < 2 ? { x: Number(item.x2), y: Number(item.y2) } : { x: Number(item.x1), y: Number(item.y1) };
    var l = Math.hypot(far.x - pt.x, far.y - pt.y) || 1;
    list.push({ door: isDoorEdge(val), material: structMaterialForEdge(val, item.meta), dx: (far.x - pt.x) / l, dy: (far.y - pt.y) / l });
  });
  return list;
}
function structJoint(pt, ux, uy, material, selfKey) {
  var touches = structTouching(pt, selfKey);
  var joint = { ext: 0, round: false, mix: null };
  if (!touches.length) return joint;
  var perp = [], line = false, angled = false, cell = false, bars = [];
  touches.forEach(function(t) {
    if (t.cell) {
      cell = true;
      return;
    }
    bars.push(t);
    var cos = Math.max(-1, Math.min(1, ux * t.dx + uy * t.dy));
    var deg = Math.acos(cos) * 180 / Math.PI;
    if (Math.abs(deg - 90) <= 12) perp.push(t);
    else if (deg >= 168) {
      line = true;
      if (!t.door && t.material !== material && !joint.mix) joint.mix = t.material;
    } else if (deg > 12) angled = true;
  });
  var corner = perp.some(function(p) {
    return !bars.some(function(q) {
      return q !== p && p.dx * q.dx + p.dy * q.dy <= -0.95;
    });
  });
  var thick = CELL * 0.2;
  if (line) joint.ext = 1;
  else if (corner || cell) joint.ext = thick / 2;
  else if (perp.length) joint.ext = 0;
  else if (angled) joint.round = true;
  return joint;
}
function structBlendStrip(material, dir) {
  var key = material + "|" + dir;
  if (structBlendCache[key]) return structBlendCache[key];
  var size = Math.max(32, Math.round(CELL * 2));
  var canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  var c = canvas.getContext("2d");
  var pattern = c.createPattern(structTile(material), "repeat");
  if (pattern && pattern.setTransform && typeof DOMMatrix === "function") pattern.setTransform(new DOMMatrix().scale(size / STRUCT_TILE));
  c.fillStyle = pattern || "#777";
  c.fillRect(0, 0, size, size);
  var img = c.getImageData(0, 0, size, size), data = img.data;
  for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
    var t = dir === "r" ? (size - 1 - x) / size : dir === "l" ? x / size : dir === "b" ? (size - 1 - y) / size : y / size;
    var alpha = t >= 0.55 ? 0 : 0.5 * Math.pow(1 - t / 0.55, 2);
    data[(y * size + x) * 4 + 3] = Math.round(255 * alpha);
  }
  c.putImageData(img, 0, 0);
  structBlendCache[key] = canvas;
  return canvas;
}
function structBarJoinStrip(material, atEnd, fade, thick) {
  var k = 4;
  var key = [material, atEnd ? 1 : 0, Math.round(fade * k), Math.round(thick * k)].join("|");
  if (structBlendCache[key]) return structBlendCache[key];
  var w = Math.max(4, Math.round(fade * k)), h = Math.max(4, Math.round(thick * k));
  var canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  var c = canvas.getContext("2d");
  var pattern = c.createPattern(structTile(material), "repeat");
  if (pattern && pattern.setTransform && typeof DOMMatrix === "function") pattern.setTransform(new DOMMatrix().scale(CELL * k / STRUCT_TILE));
  c.fillStyle = pattern || "#777";
  c.fillRect(0, 0, w, h);
  var img = c.getImageData(0, 0, w, h), data = img.data;
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
    var t = atEnd ? (w - 1 - x) / w : x / w;
    var alpha = 0.5 * Math.pow(1 - Math.min(1, t), 1.6);
    data[(y * w + x) * 4 + 3] = Math.round(255 * alpha);
  }
  c.putImageData(img, 0, 0);
  structBlendCache[key] = canvas;
  return canvas;
}
function structAnimKey(edge, index) {
  if (edge.custom) return "c:" + (edge.custom.id || index);
  return edge.dir === "h" ? "h:" + edge.x + ":" + edge.yEdge : "v:" + edge.xEdge + ":" + edge.y;
}
function structProgressNow(item, now) {
  var t = Math.min(1, Math.max(0, (now - item.t0) / STRUCT_DOOR_MS));
  var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  return item.from + (item.to - item.from) * e;
}
function structDoorProgress(key, open) {
  var now = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (structAnim.owner !== state) structAnim = { owner: state, items: {} };
  var item = structAnim.items[key];
  if (!item) item = structAnim.items[key] = { open: open, from: open ? 1 : 0, to: open ? 1 : 0, t0: now - STRUCT_DOOR_MS * 10 };
  if (item.open !== open) {
    item.from = structProgressNow(item, now);
    item.to = open ? 1 : 0;
    item.t0 = now;
    item.open = open;
  }
  if (now - item.t0 < STRUCT_DOOR_MS) structAnimPending = true;
  return structProgressNow(item, now);
}
function structScheduleAnim() {
  if (!structAnimPending || structAnimRaf || typeof requestAnimationFrame !== "function") return;
  structAnimRaf = requestAnimationFrame(function() {
    structAnimRaf = 0;
    draw();
  });
}
function structBeginFrame() {
  structAnimPending = false;
}
function structFillBar(len, thick, material, glow, capA, capB, joinA, joinB) {
  if (capA === undefined) capA = true;
  if (capB === undefined) capB = true;
  cx.save();
  if (glow) {
    cx.shadowColor = glow;
    cx.shadowBlur = 8 / zoom;
  }
  cx.fillStyle = structPattern(material) || "#777";
  cx.fillRect(0, -thick / 2, len, thick);
  cx.restore();
  var fade = Math.min(len * 0.5, CELL * 0.6);
  if (joinA) cx.drawImage(structBarJoinStrip(joinA, false, fade, thick), 0, -thick / 2, fade, thick);
  if (joinB) cx.drawImage(structBarJoinStrip(joinB, true, fade, thick), len - fade, -thick / 2, fade, thick);
  cx.fillStyle = "rgba(255,255,255,0.16)";
  cx.fillRect(0, -thick / 2, len, Math.max(0.8, thick * 0.12));
  cx.fillStyle = "rgba(0,0,0,0.28)";
  cx.fillRect(0, thick / 2 - Math.max(0.8, thick * 0.14), len, Math.max(0.8, thick * 0.14));
  cx.strokeStyle = "rgba(10,8,6,0.9)";
  cx.lineWidth = Math.max(0.8, 1.3 / zoom);
  cx.beginPath();
  cx.moveTo(0, -thick / 2);
  cx.lineTo(len, -thick / 2);
  cx.moveTo(0, thick / 2);
  cx.lineTo(len, thick / 2);
  if (capA) {
    cx.moveTo(0, -thick / 2);
    cx.lineTo(0, thick / 2);
  }
  if (capB) {
    cx.moveTo(len, -thick / 2);
    cx.lineTo(len, thick / 2);
  }
  cx.stroke();
}
function structDrawPost(x, y, size, material) {
  cx.save();
  cx.translate(x, y);
  cx.fillStyle = structPattern(structMaterialKey(material, "pedra")) || "#777";
  cx.fillRect(-size / 2, -size / 2, size, size);
  cx.strokeStyle = "rgba(10,8,6,0.9)";
  cx.lineWidth = Math.max(0.8, 1.3 / zoom);
  cx.strokeRect(-size / 2, -size / 2, size, size);
  cx.restore();
}
var structQueue = [];
function drawStructureSegment(a, b, val, meta, opened, key, look) {
  look = look || { val: val, opened: opened };
  structQueue.push({ a: a, b: b, val: look.val, meta: meta || {}, opened: look.opened, key: key, look: look });
}
function structDisguiseMaterial(it) {
  var found = null;
  [it.a, it.b].forEach(function(pt) {
    if (found) return;
    structTouching(pt, it.key).forEach(function(t) {
      if (!found && !t.door) found = t.material;
    });
  });
  return found || structMaterialKey(it.meta && it.meta.material, "pedra");
}
function structOverlayRect(it, color, widthFactor) {
  var thick = CELL * 0.2;
  cx.save();
  cx.translate(it.a.x, it.a.y);
  cx.rotate(it.angle);
  cx.strokeStyle = color;
  cx.lineWidth = Math.max(1.2, 2 / zoom);
  cx.setLineDash([4 / zoom, 3 / zoom]);
  var h = thick * widthFactor;
  cx.strokeRect(-it.e0, -h / 2, it.len + it.e0 + it.e1, h);
  cx.setLineDash([]);
  var mx = it.len / 2;
  cx.fillStyle = color;
  cx.beginPath();
  cx.arc(mx, 0, Math.max(1.6, 3 / zoom), 0, Math.PI * 2);
  cx.fill();
  cx.restore();
}
function structDrawForce(it) {
  var thick = CELL * 0.2;
  cx.save();
  cx.translate(it.a.x, it.a.y);
  cx.rotate(it.angle);
  cx.shadowColor = "rgba(100,230,255,0.9)";
  cx.shadowBlur = 10 / zoom;
  var g = cx.createLinearGradient(0, -thick / 2, 0, thick / 2);
  g.addColorStop(0, "rgba(150,240,255,0.15)");
  g.addColorStop(0.5, "rgba(120,225,255,0.55)");
  g.addColorStop(1, "rgba(150,240,255,0.15)");
  cx.fillStyle = g;
  cx.fillRect(0, -thick / 2, it.len, thick);
  cx.shadowBlur = 0;
  cx.strokeStyle = "rgba(220,252,255,0.85)";
  cx.lineWidth = Math.max(0.8, 1.2 / zoom);
  cx.setLineDash([2 / zoom, 3 / zoom]);
  cx.beginPath();
  cx.moveTo(0, 0);
  cx.lineTo(it.len, 0);
  cx.stroke();
  cx.restore();
}
function structFlush() {
  var queue = structQueue;
  structQueue = [];
  var bars = [], doors = [], joints = [], forces = [], thick = CELL * 0.2;
  queue.forEach(function(it) {
    var dx = it.b.x - it.a.x, dy = it.b.y - it.a.y, len = Math.sqrt(dx * dx + dy * dy);
    if (len < 0.5) return;
    it.len = len;
    it.angle = Math.atan2(dy, dx);
    if (it.look && it.look.force) {
      forces.push(it);
      return;
    }
    if (isDoorEdge(it.val)) {
      doors.push(it);
      return;
    }
    it.material = it.look && it.look.disguise ? structDisguiseMaterial(it) : structMaterialForEdge(it.val, it.meta);
    var ux = dx / len, uy = dy / len;
    var jA = structJoint(it.a, ux, uy, it.material, it.key), jB = structJoint(it.b, -ux, -uy, it.material, it.key);
    it.e0 = jA.ext;
    it.e1 = jB.ext;
    it.mixA = jA.mix;
    it.mixB = jB.mix;
    if (jA.round) joints.push({ x: it.a.x, y: it.a.y, material: it.material });
    if (jB.round) joints.push({ x: it.b.x, y: it.b.y, material: it.material });
    bars.push(it);
  });
  var outline = Math.max(0.9, 1.4 / zoom);
  joints.forEach(function(j) {
    cx.fillStyle = "rgba(10,8,6,0.92)";
    cx.beginPath();
    cx.arc(j.x, j.y, thick / 2 + outline, 0, Math.PI * 2);
    cx.fill();
  });
  bars.forEach(function(it) {
    if (it.look && it.look.ghost) return;
    cx.save();
    cx.translate(it.a.x, it.a.y);
    cx.rotate(it.angle);
    cx.fillStyle = "rgba(10,8,6,0.92)";
    cx.fillRect(-it.e0 - outline, -thick / 2 - outline, it.len + it.e0 + it.e1 + outline * 2, thick + outline * 2);
    cx.restore();
  });
  bars.forEach(function(it) {
    cx.save();
    cx.translate(it.a.x, it.a.y);
    cx.rotate(it.angle);
    if (it.look && it.look.ghost) cx.globalAlpha = 0.4;
    var total = it.len + it.e0 + it.e1;
    if (it.val === EDGE_MAGIC_WALL) {
      cx.shadowColor = "rgba(170,110,255,0.95)";
      cx.shadowBlur = 8 / zoom;
    }
    cx.fillStyle = structPattern(it.material) || "#777";
    cx.fillRect(-it.e0, -thick / 2, total, thick);
    cx.shadowBlur = 0;
    var fade = Math.min(total * 0.5, CELL * 0.6);
    if (it.mixA) cx.drawImage(structBarJoinStrip(it.mixA, false, fade, thick), -it.e0, -thick / 2, fade, thick);
    if (it.mixB) cx.drawImage(structBarJoinStrip(it.mixB, true, fade, thick), it.len + it.e1 - fade, -thick / 2, fade, thick);
    cx.fillStyle = "rgba(255,255,255,0.14)";
    cx.fillRect(-it.e0, -thick / 2, total, Math.max(0.7, thick * 0.1));
    cx.restore();
  });
  joints.forEach(function(j) {
    cx.fillStyle = structPattern(j.material) || "#777";
    cx.beginPath();
    cx.arc(j.x, j.y, thick / 2, 0, Math.PI * 2);
    cx.fill();
  });
  bars.forEach(function(it) {
    if (it.look && it.look.overlay === "secret") structOverlayRect(it, "#ba68c8", 1.7);
    else if (it.look && it.look.overlay === "illusion") structOverlayRect(it, "#26c6da", 1.7);
  });
  doors.forEach(function(it) {
    structDrawDoorNow(it.a, it.b, it.val, it.meta, it.opened, it.key);
    if (it.look && it.look.overlay === "secret") structOverlayRect({ a: it.a, angle: it.angle, len: it.len, e0: 0, e1: 0 }, "#ba68c8", 1.9);
  });
  forces.forEach(structDrawForce);
}
function structDrawDoorNow(a, b, val, meta, opened, key) {
  meta = meta || {};
  var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy);
  if (len < 0.5) return;
  var angle = Math.atan2(dy, dx);
  var material = structMaterialForEdge(val, meta);
  var door = isDoorEdge(val);
  var wallThick = CELL * 0.2, doorThick = CELL * 0.14;
  var glow = val === EDGE_MAGIC_WALL ? "rgba(170,110,255,0.95)" : null;
  cx.save();
  cx.translate(a.x, a.y);
  cx.rotate(angle);
  var progress = structDoorProgress(key, opened);
  cx.restore();
  structDrawPost(a.x, a.y, wallThick * 1.25, structTouchMaterial(a, key) || material);
  structDrawPost(b.x, b.y, wallThick * 1.25, structTouchMaterial(b, key) || material);
  cx.save();
  cx.translate(a.x, a.y);
  cx.rotate(angle);
  var leaf = len - wallThick * 0.9;
  var swing = progress * Math.PI / 2 * doorSwingSign(meta);
  cx.globalAlpha = 1;
  if (progress > 0.02) {
    cx.fillStyle = "rgba(0,0,0,0.22)";
    cx.fillRect(wallThick * 0.6, -doorThick / 2, leaf, doorThick);
  }
  cx.translate(wallThick * 0.45, 0);
  cx.rotate(swing);
  structFillBar(leaf, doorThick, material, null);
  var tone = meta.kind === "lockedDoor" || val === EDGE_LOCKED_DOOR ? "#64b5f6" : meta.kind === "jammedDoor" || val === EDGE_JAMMED_DOOR ? "#ffb74d" : val === EDGE_SECRET_DOOR_C || val === EDGE_SECRET_DOOR_O ? "#ba68c8" : null;
  if (tone) {
    cx.strokeStyle = tone;
    cx.lineWidth = Math.max(1.2, 2 / zoom);
    cx.strokeRect(0, -doorThick / 2, leaf, doorThick);
  }
  cx.fillStyle = material === "madeira" ? "#d9b45a" : "#e8e8ee";
  cx.strokeStyle = "rgba(0,0,0,0.7)";
  cx.lineWidth = Math.max(0.6, 1 / zoom);
  cx.beginPath();
  cx.arc(leaf * 0.82, 0, doorThick * 0.2, 0, Math.PI * 2);
  cx.fill();
  cx.stroke();
  cx.fillStyle = "rgba(20,14,8,0.85)";
  cx.fillRect(leaf * 0.04, -doorThick * 0.5, Math.max(1, leaf * 0.05), doorThick);
  cx.restore();
  var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  if (val === EDGE_LOCKED_DOOR && !opened) {
    cx.save();
    cx.fillStyle = "#e3f2fd";
    cx.font = "bold " + 10 / zoom + "px sans-serif";
    cx.textAlign = "center";
    cx.fillText("🔒", mx, my - 7 / zoom);
    cx.restore();
  }
  if ((val === EDGE_SECRET_DOOR_C || val === EDGE_SECRET_DOOR_O) && meta.detected) {
    cx.save();
    cx.fillStyle = "#f3e5f5";
    cx.font = "bold " + 9 / zoom + "px sans-serif";
    cx.textAlign = "center";
    cx.fillText("✦", mx, my - 7 / zoom);
    cx.restore();
  }
}
// Quanto a parede de tile "passa" visualmente para fora do tile. A porta (espessura 0,14 do tile) fica centrada na
// linha do tile e cobre metade da espessura de cada lado: a parede passa essa metade menos 1 pixel, ficando escondida
// sob a porta fechada e visível quando ela abre.
function structWallPass() {
  return Math.max(0, CELL * 0.14 / 2 - 1 / zoom);
}
function drawTexturedCellWalls(bounds) {
  var wallsArr = state.walls, metaArr = state.wallMeta || [];
  var pass = structWallPass();
  function open(nx, ny) { return nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || !wallsArr[idx(nx, ny)]; }
  var last = null;
  for (var y = bounds.y0; y <= bounds.y1; y++) for (var x = bounds.x0; x <= bounds.x1; x++) {
    var i = idx(x, y);
    if (!wallsArr[i]) continue;
    if (typeof mechanismHiddenCell === "function" && mechanismHiddenCell(x, y)) continue;
    var material = structMaterialKey(metaArr[i] && metaArr[i].material, "pedra");
    if (material !== last) {
      cx.fillStyle = structPattern(material) || "#777";
      last = material;
    }
    // Passa para fora nos lados que dão para um tile sem parede.
    var eT = open(x, y - 1) ? pass : 0, eB = open(x, y + 1) ? pass : 0, eL = open(x - 1, y) ? pass : 0, eR = open(x + 1, y) ? pass : 0;
    cx.fillRect(x * CELL - eL, y * CELL - eT, CELL + eL + eR + 0.5, CELL + eT + eB + 0.5);
  }
  var edge = Math.max(1.2, CELL * 0.07);
  for (var yy = bounds.y0; yy <= bounds.y1; yy++) for (var xx = bounds.x0; xx <= bounds.x1; xx++) {
    if (!wallsArr[idx(xx, yy)]) continue;
    if (typeof mechanismHiddenCell === "function" && mechanismHiddenCell(xx, yy)) continue;
    var px = xx * CELL, py = yy * CELL;
    var selfMaterial = structMaterialKey(metaArr[idx(xx, yy)] && metaArr[idx(xx, yy)].material, "pedra");
    [[0, -1, "t"], [0, 1, "b"], [-1, 0, "l"], [1, 0, "r"]].forEach(function(n) {
      var nx = xx + n[0], ny = yy + n[1];
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || !wallsArr[idx(nx, ny)]) return;
      var other = structMaterialKey(metaArr[idx(nx, ny)] && metaArr[idx(nx, ny)].material, "pedra");
      if (other === selfMaterial) return;
      cx.drawImage(structBlendStrip(other, n[2]), px, py, CELL + 0.25, CELL + 0.25);
    });
    var oT = open(xx, yy - 1), oB = open(xx, yy + 1), oL = open(xx - 1, yy), oR = open(xx + 1, yy);
    var eT2 = oT ? pass : 0, eB2 = oB ? pass : 0, eL2 = oL ? pass : 0, eR2 = oR ? pass : 0;
    var left = px - eL2, top = py - eT2, right = px + CELL + eR2, bottom = py + CELL + eB2;
    if (oT) {
      cx.fillStyle = "rgba(255,255,255,0.22)";
      cx.fillRect(left, top, right - left, edge);
    }
    if (oL) {
      cx.fillStyle = "rgba(255,255,255,0.14)";
      cx.fillRect(left, top, edge, bottom - top);
    }
    if (oB) {
      cx.fillStyle = "rgba(0,0,0,0.38)";
      cx.fillRect(left, bottom - edge, right - left, edge);
    }
    if (oR) {
      cx.fillStyle = "rgba(0,0,0,0.3)";
      cx.fillRect(right - edge, top, edge, bottom - top);
    }
    if (oT || oB || oL || oR) {
      cx.strokeStyle = "rgba(10,8,6,0.75)";
      cx.lineWidth = Math.max(0.8, 1.2 / zoom);
      if (oT) {
        cx.beginPath();
        cx.moveTo(left, top);
        cx.lineTo(right, top);
        cx.stroke();
      }
      if (oB) {
        cx.beginPath();
        cx.moveTo(left, bottom);
        cx.lineTo(right, bottom);
        cx.stroke();
      }
      if (oL) {
        cx.beginPath();
        cx.moveTo(left, top);
        cx.lineTo(left, bottom);
        cx.stroke();
      }
      if (oR) {
        cx.beginPath();
        cx.moveTo(right, top);
        cx.lineTo(right, bottom);
        cx.stroke();
      }
    }
  }
}
