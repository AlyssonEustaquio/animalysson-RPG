/* Aba "Dados": laboratório para testar tudo sobre os dados 3D.
   - rolar qualquer combinação (d4 a d100): cada número é lido da face de cima do dado 3D quando ele para;
   - testar o dado do copo (o mesmo caminho das perícias);
   - teste de justiça (milhares de lançamentos sem animação, com qui-quadrado);
   - ajuste da física ao vivo (quique, atrito, arremesso, câmera lenta). */
(function () {
  var LADOS = [4, 6, 8, 10, 12, 20, 100];
  var PREDEFINIDOS = [
    { nome: "1d20", q: { 20: 1 } },
    { nome: "2d6", q: { 6: 2 } },
    { nome: "4d6", q: { 6: 4 } },
    { nome: "d100", q: { 100: 1 } },
    { nome: "8d6 (bola de fogo)", q: { 6: 8 } },
    { nome: "10d10", q: { 10: 10 } },
    { nome: "1 de cada", q: { 4: 1, 6: 1, 8: 1, 10: 1, 12: 1, 20: 1, 100: 1 } },
    { nome: "30d6 (limite)", q: { 6: 30 } }
  ];
  var SLIDERS = [
    { grupo: "Chão e paredes", itens: [
      { k: "REST", nome: "Quique do chão", min: 0, max: 1, passo: 0.01, un: "" },
      { k: "MU", nome: "Atrito do chão", min: 0, max: 1, passo: 0.01, un: "" },
      { k: "REST_P", nome: "Quique da parede", min: 0, max: 1, passo: 0.01, un: "" },
      { k: "MU_P", nome: "Atrito da parede", min: 0, max: 1, passo: 0.01, un: "" },
      { k: "ESCALA_TEMPO", nome: "Velocidade do tempo (câmera lenta)", min: 0.1, max: 1.5, passo: 0.05, un: "×" }
    ] },
    { grupo: "Arremesso (faixa sorteada a cada lançamento)", faixas: [
      { c: "LANCE", k: "vel", nome: "Velocidade horizontal", min: 0, max: 4, passo: 0.1, un: " m/s" },
      { c: "LANCE", k: "altura", nome: "Altura de soltura", min: 0.02, max: 0.6, passo: 0.01, un: " m" },
      { c: "LANCE", k: "sobe", nome: "Impulso para cima", min: 0, max: 3, passo: 0.1, un: " m/s" },
      { c: "LANCE", k: "giro", nome: "Giro inicial", min: 0, max: 200, passo: 5, un: " rad/s" }
    ] },
    { grupo: "Dado agitado no copo (perícias)", faixas: [
      { c: "COPO", k: "vel", nome: "Velocidade horizontal", min: 0, max: 4, passo: 0.1, un: " m/s" },
      { c: "COPO", k: "sobe", nome: "Impulso para cima", min: 0, max: 4, passo: 0.1, un: " m/s" },
      { c: "COPO", k: "giro", nome: "Giro inicial", min: 0, max: 200, passo: 5, un: " rad/s" }
    ] }
  ];

  var DD = {
    qtd: { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 1, 100: 0 },
    mod: 0,
    hist: [],
    seq: 0,
    stats: null,
    statsLados: 20,
    statsN: 2000,
    rodando: false,
    texto: "",
    alvo: "todos",
    textoAp: ""
  };

  function api() { return window.Dados3D; }
  function suportado() { return !!(api() && api().rolar && api().suportado && api().suportado()); }
  function nomeDado(l) { return "d" + l; }

  function formulaDe(q, mod) {
    var partes = LADOS.filter(function (l) { return q[l] > 0; }).map(function (l) { return q[l] + "d" + l; });
    var f = partes.join(" + ") || "—";
    if (mod) f += (mod > 0 ? " + " : " − ") + Math.abs(mod);
    return f;
  }

  /* ---------- estatística ---------- */
  function gamaQ(a, x) {
    /* Q(a, x): gama incompleta superior regularizada (Numerical Recipes). */
    if (x <= 0) return 1;
    var gln = lnGama(a), i;
    if (x < a + 1) {
      var ap = a, soma = 1 / a, del = soma;
      for (i = 0; i < 300; i++) { ap++; del *= x / ap; soma += del; if (Math.abs(del) < Math.abs(soma) * 1e-12) break; }
      return 1 - soma * Math.exp(-x + a * Math.log(x) - gln);
    }
    var b = x + 1 - a, c = 1 / 1e-300, d = 1 / b, h = d;
    for (i = 1; i < 300; i++) {
      var an = -i * (i - a);
      b += 2;
      d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d;
      var del2 = d * c;
      h *= del2;
      if (Math.abs(del2 - 1) < 1e-12) break;
    }
    return Math.exp(-x + a * Math.log(x) - gln) * h;
  }
  function lnGama(x) {
    var cof = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, tmp = x + 5.5, ser = 1.000000000190015;
    tmp -= (x + 0.5) * Math.log(tmp);
    for (var j = 0; j < 6; j++) ser += cof[j] / ++y;
    return -tmp + Math.log(2.5066282746310005 * ser / x);
  }
  function mediana(a, p) {
    if (!a.length) return 0;
    var s = a.slice().sort(function (x, y) { return x - y; });
    return s[Math.min(s.length - 1, Math.floor(s.length * (p == null ? 0.5 : p)))];
  }

  /* ---------- rolagem ---------- */
  /* Nada é sorteado aqui: cada número é a face de cima do dado 3D, lida quando ele para de rolar. */
  function totalDe(item) {
    return item.valores.reduce(function (t, x) { return t + x.v; }, 0) + item.mod;
  }

  function fecharDado(item, i, lido, simulado) {
    item.valores[i].v = lido;
    if (simulado != null && simulado !== lido) item.divergiu = true;
    item.abertos--;
    if (item.abertos === 0) {
      item.total = totalDe(item);
      item.duracao = (Date.now() - item.t0) / 1000;
      if (item.semAnimacao) { item.status = "sem3d"; item.detalhe = "Dados 3D indisponíveis (movimento reduzido ativo no sistema): número sorteado sem animação."; }
      else if (item.divergiu) { item.status = "erro"; item.detalhe = "A face lida difere da simulação. Isso não deveria acontecer."; }
      else { item.status = "ok"; item.detalhe = "Cada número foi lido da face de cima do dado 3D quando ele parou."; }
    }
    atualizarResultado();
  }

  function rolar(q, mod, rotulo) {
    var d3 = suportado(), pedidos = [], t0 = Date.now();
    LADOS.forEach(function (l) { for (var i = 0; i < (q[l] || 0); i++) pedidos.push(l); });
    if (!pedidos.length) { DD.texto = "Escolha pelo menos um dado."; atualizarResultado(); return; }
    DD.texto = "";
    var item = {
      id: ++DD.seq, t0: t0, quando: new Date(t0).toLocaleTimeString("pt-BR"), formula: rotulo || formulaDe(q, mod),
      valores: pedidos.map(function (l) { return { lados: l, v: null }; }), mod: mod, total: null, status: "aguardando",
      detalhe: "Os dados estão rolando…", abertos: pedidos.length, semAnimacao: false, divergiu: false, duracao: 0
    };
    DD.hist.unshift(item);
    if (DD.hist.length > 25) DD.hist.pop();
    atualizarResultado();
    pedidos.forEach(function (l, i) {
      var ok = d3 && api().lancarELer(l, function (lido, simulado) { fecharDado(item, i, lido, simulado); });
      if (!ok) { item.semAnimacao = true; fecharDado(item, i, 1 + Math.floor(Math.random() * l), null); }
    });
  }

  function rolarCopo() {
    if (!suportado() || !api().prever) { DD.texto = "Dados 3D indisponíveis neste navegador/configuração."; atualizarResultado(); return; }
    DD.texto = "";
    var t0 = Date.now(), ms = 3000;
    var item = { id: ++DD.seq, t0: t0, quando: new Date(t0).toLocaleTimeString("pt-BR"), formula: "d20 do copo (agitado " + ms / 1000 + " s)", valores: [{ lados: 20, v: null }], mod: 0, total: null, status: "aguardando", detalhe: "Agitando o dado no copo…", duracao: 0 };
    DD.hist.unshift(item);
    if (DD.hist.length > 25) DD.hist.pop();
    api().prever(20, ms, function (lido) {
      api().consumir(20);
      item.valores[0].v = lido;
      item.total = lido;
      item.duracao = (Date.now() - t0) / 1000;
      item.status = "ok";
      item.detalhe = "Número lido da face de cima do dado do copo quando ele parou.";
      atualizarResultado();
    });
    atualizarResultado();
  }

  /* ---------- teste de justiça ---------- */
  function rodarTeste() {
    if (DD.rodando || !api() || !api().estatisticaLote) return;
    var lados = DD.statsLados, alvo = DD.statsN, acc = null, feito = 0, bloco = lados === 100 ? 60 : 150;
    DD.rodando = true;
    DD.stats = { lados: lados, parcial: 0, alvo: alvo, acc: null, pronto: false };
    atualizarTeste();
    (function passo() {
      var n = Math.min(bloco, alvo - feito);
      acc = api().estatisticaLote(lados, n, acc);
      if (!acc) { DD.rodando = false; DD.stats = null; atualizarTeste(); return; }
      feito += n;
      DD.stats.parcial = feito;
      DD.stats.acc = acc;
      if (feito < alvo) { atualizarTeste(); window.setTimeout(passo, 0); }
      else { DD.stats.pronto = true; DD.rodando = false; atualizarTeste(); }
    })();
  }

  function resumoTeste(s) {
    var acc = s.acc, esperado = acc.total / s.lados, chi = 0, f;
    for (f = 1; f <= s.lados; f++) chi += Math.pow((acc.contagem[f] || 0) - esperado, 2) / esperado;
    var gl = s.lados - 1, p = gamaQ(gl / 2, chi / 2), maxC = 0;
    for (f = 1; f <= s.lados; f++) maxC = Math.max(maxC, acc.contagem[f] || 0);
    return { esperado: esperado, chi: chi, gl: gl, p: p, maxC: maxC };
  }

  function htmlTeste() {
    var s = DD.stats;
    if (!s) return '<div class="dd-vazio">Escolha o dado e a quantidade de lançamentos e rode o teste. Cada lançamento usa a mesma física da rolagem real, só que sem animação.</div>';
    var acc = s.acc, h = "";
    if (!acc) return '<div class="dd-vazio">Preparando…</div>';
    var r = resumoTeste(s), topo = Math.max(r.maxC, r.esperado * 1.25) || 1, f;
    h += '<div class="dd-prog"><i style="width:' + Math.round(s.parcial / s.alvo * 100) + '%"></i></div>';
    h += '<div class="dd-hist" style="--n:' + s.lados + '">';
    for (f = 1; f <= s.lados; f++) {
      var c = acc.contagem[f] || 0;
      h += '<span class="dd-barra" title="' + f + ': ' + c + ' (' + (c / acc.total * 100).toFixed(2) + '%)"><i style="height:' + (c / topo * 100).toFixed(1) + '%"></i>' + (s.lados <= 20 ? '<b>' + f + '</b>' : '') + '</span>';
    }
    h += '<u style="bottom:' + (r.esperado / topo * 100).toFixed(1) + '%"></u></div>';
    var d = acc.duracoes, veredito = "";
    if (s.pronto) {
      veredito = r.p >= 0.01
        ? '<span class="dd-ok">Sem sinal de viés (p = ' + r.p.toFixed(3) + ').</span>'
        : '<span class="dd-ruim">Possível viés: p = ' + r.p.toFixed(4) + ' (abaixo de 0,01). Repita o teste com mais lançamentos.</span>';
    }
    h += '<div class="dd-resumo"><span><b>' + acc.total + '</b> lançamentos</span><span>χ² = <b>' + r.chi.toFixed(1) + '</b> (' + r.gl + ' gl)</span><span>esperado por face: <b>' + r.esperado.toFixed(1) + '</b></span><span>movimento mediano: <b>' + mediana(d).toFixed(2) + ' s</b> (p10 ' + mediana(d, 0.1).toFixed(2) + ' · p90 ' + mediana(d, 0.9).toFixed(2) + ')</span><span>pararam sozinhos: <b>' + (acc.calmos / d.length * 100).toFixed(0) + '%</b></span><span>custo: <b>' + (acc.ms / acc.total).toFixed(1) + ' ms</b>/lançamento</span></div>' + veredito;
    return h;
  }

  /* ---------- física ao vivo ---------- */
  function fmt(v) { return (Math.round(v * 1000) / 1000).toString(); }

  function htmlFisica() {
    var cfg = api() && api().configAtual ? api().configAtual() : null;
    if (!cfg) return '<div class="dd-vazio">Módulo de dados 3D não carregado.</div>';
    var h = "";
    SLIDERS.forEach(function (g) {
      h += '<div class="dd-grupo"><h4>' + g.grupo + "</h4>";
      (g.itens || []).forEach(function (it) {
        var v = cfg[it.k];
        h += '<label class="dd-slider"><span>' + it.nome + ' <b id="dd-v-' + it.k + '">' + fmt(v) + it.un + '</b></span><input type="range" min="' + it.min + '" max="' + it.max + '" step="' + it.passo + '" value="' + v + '" oninput="dd.ajustar(\'' + it.k + "')\" id=\"dd-s-" + it.k + '"></label>';
      });
      (g.faixas || []).forEach(function (it) {
        var f = cfg[it.c][it.k], id = it.c + "-" + it.k;
        h += '<div class="dd-faixa"><span>' + it.nome + ' <b id="dd-v-' + id + '">' + fmt(f[0]) + " – " + fmt(f[1]) + it.un + '</b></span><div><input type="range" min="' + it.min + '" max="' + it.max + '" step="' + it.passo + '" value="' + f[0] + '" id="dd-s-' + id + '-0" oninput="dd.faixa(\'' + it.c + "','" + it.k + "',0)\"><input type=\"range\" min=\"" + it.min + '" max="' + it.max + '" step="' + it.passo + '" value="' + f[1] + '" id="dd-s-' + id + '-1" oninput="dd.faixa(\'' + it.c + "','" + it.k + "',1)\"></div></div>";
      });
      h += "</div>";
    });
    return h;
  }

  function textoConfig() {
    var c = api().configAtual();
    function fx(a) { return "[" + fmt(a[0]) + ", " + fmt(a[1]) + "]"; }
    return "var REST = " + fmt(c.REST) + ", MU = " + fmt(c.MU) + ", REST_P = " + fmt(c.REST_P) + ", MU_P = " + fmt(c.MU_P) + ", ESCALA_TEMPO = " + fmt(c.ESCALA_TEMPO) + ";\n" +
      "var LANCE = { vel: " + fx(c.LANCE.vel) + ", altura: " + fx(c.LANCE.altura) + ", sobe: " + fx(c.LANCE.sobe) + ", giro: " + fx(c.LANCE.giro) + " };\n" +
      "var COPO = { vel: " + fx(c.COPO.vel) + ", sobe: " + fx(c.COPO.sobe) + ", giro: " + fx(c.COPO.giro) + " };";
  }


  /* ---------- aparência dos dados ---------- */
  var AP_NOMES = { todos: "Todos", 4: "d4", 6: "d6", 8: "d8", 10: "d10", 12: "d12", 20: "d20", 100: "d100" };
  var AP_GRUPOS = [
    { grupo: "Corpo do dado", campos: [
      { k: "cor", t: "cor", nome: "Cor" },
      { k: "opacidade", t: "n", nome: "Opacidade (baixe para vidro ou gema)", min: 0.3, max: 1, passo: 0.01 },
      { k: "brilho", t: "n", nome: "Brilho do acabamento", min: 0, max: 1, passo: 0.01 },
      { k: "metal", t: "n", nome: "Efeito metálico", min: 0, max: 1, passo: 0.01 },
      { k: "contraste", t: "n", nome: "Contraste da luz e sombra", min: 0.15, max: 1, passo: 0.01 }
    ] },
    { grupo: "Textura", campos: [
      { k: "textura", t: "sel", nome: "Textura", opcoes: [["nenhuma", "Nenhuma (liso)"], ["granito", "Granito / pontilhado"], ["marmore", "Mármore"], ["galaxia", "Galáxia"], ["listras", "Listras"], ["carbono", "Fibra de carbono"], ["madeira", "Madeira"], ["lava", "Lava / rachaduras"]] },
      { k: "corTextura", t: "cor", nome: "Cor da textura" },
      { k: "intensidadeTextura", t: "n", nome: "Intensidade da textura", min: 0, max: 1, passo: 0.01 },
      { k: "escalaTextura", t: "n", nome: "Tamanho da textura", min: 0.4, max: 3, passo: 0.05 }
    ] },
    { grupo: "Números", campos: [
      { k: "corNumero", t: "cor", nome: "Cor do número" },
      { k: "contornoNumero", t: "cor", nome: "Cor do contorno" },
      { k: "espNumero", t: "n", nome: "Espessura do contorno", min: 0, max: 5, passo: 0.1 },
      { k: "tamNumero", t: "n", nome: "Tamanho do número", min: 0.6, max: 1.6, passo: 0.01 },
      { k: "brilhoNumero", t: "n", nome: "Brilho do número (neon)", min: 0, max: 1, passo: 0.01 },
      { k: "sombraNumero", t: "chk", nome: "Sombra atrás do número" },
      { k: "fonte", t: "sel", nome: "Fonte (varia conforme o aparelho)", opcoes: [["sans", "Moderna"], ["serif", "Clássica"], ["mono", "Máquina de escrever"], ["cursiva", "Cursiva"], ["impacto", "Impacto"], ["gotica", "Gótica"]] }
    ] },
    { grupo: "Arestas", campos: [
      { k: "aresta", t: "cor", nome: "Cor da aresta" },
      { k: "espAresta", t: "n", nome: "Espessura da aresta", min: 0, max: 4, passo: 0.1 },
      { k: "alphaAresta", t: "n", nome: "Opacidade da aresta", min: 0, max: 1, passo: 0.01 }
    ] }
  ];

  function apApi() { return api() && api().aparencia ? api().aparencia : null; }
  function apChaveLeitura() { return DD.alvo === "todos" ? "20" : String(DD.alvo); }
  function apSkin() { var a = apApi(); return a ? a.atual()[apChaveLeitura()] : null; }

  function htmlAparencia() {
    var a = apApi();
    if (!a) return '<div class="dd-vazio">Módulo de dados 3D não carregado.</div>';
    var sk = apSkin(), h = "";
    h += '<div class="dd-alvos">' + ["todos", 4, 6, 8, 10, 12, 20, 100].map(function (k) {
      return '<button class="dd-alvo' + (String(DD.alvo) === String(k) ? " on" : "") + '" onclick="dd.alvo(\'' + k + '\')">' + AP_NOMES[k] + "</button>";
    }).join("") + '</div>';
    h += '<canvas id="dd-amostra" class="dd-amostra" height="130" onclick="dd.alvoClique(event)" title="Toque em um dado para editar só ele"></canvas>';
    h += '<h4>Predefinidos</h4><div class="dd-pres">' + a.predefinidos().map(function (p) {
      var cor = p.skin ? p.skin.cor : "#888888";
      return '<button class="btn alt dd-pre" onclick="dd.preset(\'' + p.id + '\')"><i class="dd-amo" style="background:' + cor + '"></i>' + escHtml(p.nome) + "</button>";
    }).join("") + "</div>";
    h += '<div class="dd-ap-grade">';
    AP_GRUPOS.forEach(function (g) {
      h += '<div class="dd-grupo"><h4>' + g.grupo + "</h4>";
      g.campos.forEach(function (c) {
        var v = sk[c.k];
        if (c.t === "cor") h += '<label class="dd-linha-ap"><span>' + c.nome + '</span><input type="color" id="ap-' + c.k + '" value="' + v + '" oninput="dd.ap(\'' + c.k + "','cor')\"></label>";
        else if (c.t === "chk") h += '<label class="dd-linha-ap"><span>' + c.nome + '</span><input type="checkbox" id="ap-' + c.k + '"' + (v ? " checked" : "") + " onchange=\"dd.ap('" + c.k + "','chk')\"></label>";
        else if (c.t === "sel") h += '<label class="dd-linha-ap"><span>' + c.nome + '</span><select id="ap-' + c.k + '" onchange="dd.ap(\'' + c.k + "','sel')\">" + c.opcoes.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>";
        else h += '<label class="dd-slider"><span>' + c.nome + ' <b id="ap-v-' + c.k + '">' + fmt(v) + '</b></span><input type="range" id="ap-' + c.k + '" min="' + c.min + '" max="' + c.max + '" step="' + c.passo + '" value="' + v + '" oninput="dd.ap(\'' + c.k + "','n')\"></label>";
      });
      if (g.grupo === "Textura") h += '<div class="dd-acoes"><button class="btn alt" onclick="dd.semente()">Nova variação da textura</button></div>';
      h += "</div>";
    });
    h += "</div>";
    h += '<div class="dd-acoes"><button class="btn alt" onclick="dd.apPadrao()">Restaurar aparência padrão</button><button class="btn alt" onclick="dd.apExportar()">Exportar</button><button class="btn alt" onclick="dd.apImportar()">Importar</button></div>';
    h += '<textarea id="dd-ap-texto" class="dd-config" rows="3" placeholder="Para importar, cole aqui o texto exportado e toque em Importar." style="display:none"></textarea><div id="dd-ap-msg" class="dd-dica"></div>';
    return h;
  }

  function apSincronizar() {
    var sk = apSkin();
    if (!sk) return;
    AP_GRUPOS.forEach(function (g) {
      g.campos.forEach(function (c) {
        var el = document.getElementById("ap-" + c.k), lab = document.getElementById("ap-v-" + c.k);
        if (!el) return;
        if (c.t === "chk") el.checked = !!sk[c.k]; else el.value = sk[c.k];
        if (lab) lab.textContent = fmt(sk[c.k]);
      });
    });
  }

  /* Prévia ao vivo: os 7 dados girando com a aparência atual (para quando a página sai da tela). */
  var AMOSTRA = { raf: 0 };
  function iniciarAmostra() {
    window.cancelAnimationFrame(AMOSTRA.raf);
    var a = apApi();
    (function quadro(t) {
      var cv = document.getElementById("dd-amostra");
      if (!cv || !a) return;
      var dpr = window.devicePixelRatio || 1, w = cv.clientWidth || 600, h = 130;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      var g = cv.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      var cel = w / 7, R = Math.max(18, Math.min(cel * 0.36, 44));
      a.chaves().forEach(function (k, i) {
        if (DD.alvo !== "todos" && String(DD.alvo) !== k) { g.globalAlpha = 0.45; }
        a.desenharAmostra(g, k, cel * i + cel / 2, h / 2 + 4, R, t / 1000 * 0.7 + i * 0.6);
        g.globalAlpha = 1;
        if (String(DD.alvo) === k) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1.5; g.beginPath(); g.arc(cel * i + cel / 2, h / 2 + 4, R * 1.12, 0, 6.2832); g.stroke(); }
      });
      AMOSTRA.raf = window.requestAnimationFrame(quadro);
    })(0);
  }

  function apMensagem(t) { var m = document.getElementById("dd-ap-msg"); if (m) m.textContent = t; }

  /* ---------- HTML ---------- */
  var ROTULO_STATUS = { ok: "✔ lido do dado", erro: "✘ diverge", aguardando: "⏳ rolando", parcial: "• parcial", sem3d: "• sem 3D" };

  function htmlResultado() {
    var it = DD.hist[0], h = "";
    if (DD.texto) h += '<div class="dd-aviso">' + escHtml(DD.texto) + "</div>";
    if (!it) return h + '<div class="dd-vazio">Nenhuma rolagem ainda. Escolha os dados e toque em <b>Rolar</b>.</div>';
    h += '<div class="dd-total"><small>' + escHtml(it.formula) + '</small><strong>' + (it.total == null ? "⋯" : it.total) + '</strong></div><div class="dd-chips">';
    it.valores.forEach(function (x) { h += '<span class="dd-chip' + (x.v == null ? " rolando" : "") + '"><small>d' + x.lados + "</small>" + (x.v == null ? "⋯" : x.v) + "</span>"; });
    if (it.mod) h += '<span class="dd-chip mod"><small>mod</small>' + (it.mod > 0 ? "+" : "") + it.mod + "</span>";
    h += '</div><div class="dd-status ' + it.status + '"><b>' + ROTULO_STATUS[it.status] + "</b> " + escHtml(it.detalhe) + "</div>";
    if (it.duracao) h += '<div class="dd-tempo">⏱ do lançamento até o último dado parar: <b>' + it.duracao.toFixed(1).replace(".", ",") + " s</b> (compare com o site que você quer imitar com um cronômetro)</div>";
    return h;
  }

  function htmlHistorico() {
    if (!DD.hist.length) return '<div class="dd-vazio">O histórico aparece aqui.</div>';
    return DD.hist.map(function (it) {
      return '<div class="dd-linha"><span class="dd-hora">' + it.quando + '</span><span class="dd-f">' + escHtml(it.formula) + '</span><span class="dd-val">' + it.valores.map(function (x) { return x.v == null ? "⋯" : x.v; }).join(" · ") + '</span><b>' + (it.total == null ? "⋯" : it.total) + '</b><span class="dd-st ' + it.status + '" title="' + escHtml(it.detalhe) + '">' + ROTULO_STATUS[it.status] + (it.duracao ? " · " + it.duracao.toFixed(1).replace(".", ",") + " s" : "") + "</span></div>";
    }).join("");
  }

  function htmlSeletor() {
    return LADOS.map(function (l) {
      return '<div class="dd-dado' + (DD.qtd[l] ? " on" : "") + '"><button class="dd-mm" onclick="dd.add(' + l + ',-1)" aria-label="menos ' + nomeDado(l) + '">−</button><button class="dd-nome" onclick="dd.add(' + l + ',1)">' + nomeDado(l) + '<b id="dd-q-' + l + '">' + DD.qtd[l] + '</b></button><button class="dd-mm" onclick="dd.add(' + l + ',1)" aria-label="mais ' + nomeDado(l) + '">+</button></div>';
    }).join("");
  }

  function renderDicePage() {
    var d3 = suportado();
    var aviso = d3 ? "" : '<div class="dd-aviso">Os dados 3D estão desativados (o sistema pede movimento reduzido). Os números ainda são sorteados, mas sem animação nem conferência.</div>';
    var opcoesN = [500, 2000, 10000, 30000].map(function (n) { return '<option value="' + n + '"' + (n === DD.statsN ? " selected" : "") + ">" + n.toLocaleString("pt-BR") + " lançamentos</option>"; }).join("");
    var opcoesD = LADOS.map(function (l) { return '<option value="' + l + '"' + (l === DD.statsLados ? " selected" : "") + ">" + nomeDado(l) + "</option>"; }).join("");
    var pre = PREDEFINIDOS.map(function (p, i) { return '<button class="btn alt dd-pre" onclick="dd.pre(' + i + ')">' + escHtml(p.nome) + "</button>"; }).join("");
    var h = '<div class="dd-pagina"><div class="catalog-head"><div><h2>Dados</h2><p>Laboratório dos dados 3D: role, confira o resultado com a face na tela, teste a justiça e ajuste a física ao vivo.</p></div><span class="card-tag">' + (d3 ? "3D ativo" : "3D desligado") + "</span></div>" + aviso +
      '<section class="panel dd-card dd-aparencia"><h3>Aparência dos dados</h3><p class="dd-dica">Crie dados diferentes: cor, textura, brilho e números. As mudanças valem para todos os dados do app e ficam salvas neste navegador.</p><div id="dd-aparencia">' + htmlAparencia() + '</div></section>' +
      '<div class="dd-colunas"><div class="dd-col">' +
      '<section class="panel dd-card"><h3>Rolar</h3><div class="dd-seletor">' + htmlSeletor() + '</div><div class="dd-acoes"><label>Modificador <input type="number" id="dd-mod" value="' + DD.mod + '" oninput="dd.setMod(this.value)"></label><button class="btn" onclick="dd.rolar()">Rolar</button><button class="btn alt" onclick="dd.limpar()">Zerar</button><button class="btn alt" onclick="dd.copo()" title="O mesmo caminho do dado agitado das perícias">Dado do copo (3 s)</button></div><div class="dd-pres">' + pre + "</div></section>" +
      '<section class="panel dd-card"><h3>Resultado</h3><div id="dd-resultado">' + htmlResultado() + "</div></section>" +
      '<section class="panel dd-card"><h3>Histórico</h3><div id="dd-historico" class="dd-historico">' + htmlHistorico() + '</div><div class="dd-acoes"><button class="btn alt" onclick="dd.limparHist()">Limpar histórico</button></div></section>' +
      '</div><div class="dd-col">' +
      '<section class="panel dd-card"><h3>Teste de justiça</h3><div class="dd-acoes"><select id="dd-ts-d" onchange="dd.setTeste()">' + opcoesD + '</select><select id="dd-ts-n" onchange="dd.setTeste()">' + opcoesN + '</select><button class="btn" id="dd-ts-go" onclick="dd.teste()">Rodar teste</button></div><div id="dd-teste">' + htmlTeste() + "</div></section>" +
      '<section class="panel dd-card"><h3>Física ao vivo</h3><p class="dd-dica">Mexa nos controles e role de novo para sentir a diferença. Vale para todos os dados do app enquanto a página estiver aberta.</p><div id="dd-fisica">' + htmlFisica() + '</div><div class="dd-acoes"><button class="btn alt" onclick="dd.padrao()">Restaurar padrão</button><button class="btn alt" onclick="dd.copiar()">Copiar valores</button></div><textarea id="dd-config" class="dd-config" readonly rows="4" style="display:none"></textarea></section>' +
      "</div></div></div>";
    document.getElementById("app").innerHTML = h;
    if (typeof renderModal === "function") renderModal();
    iniciarAmostra();
  }

  /* ---------- atualizações parciais (não recriam a página) ---------- */
  function atualizarResultado() {
    var r = document.getElementById("dd-resultado"), hi = document.getElementById("dd-historico");
    if (r) r.innerHTML = htmlResultado();
    if (hi) hi.innerHTML = htmlHistorico();
  }
  function atualizarTeste() {
    var t = document.getElementById("dd-teste"), b = document.getElementById("dd-ts-go");
    if (t) t.innerHTML = htmlTeste();
    if (b) { b.disabled = DD.rodando; b.textContent = DD.rodando ? "Rodando…" : "Rodar teste"; }
  }

  window.dd = {
    add: function (l, n) {
      DD.qtd[l] = Math.max(0, Math.min(30, (DD.qtd[l] || 0) + n));
      var el = document.getElementById("dd-q-" + l);
      if (el) { el.textContent = DD.qtd[l]; el.parentNode.parentNode.classList.toggle("on", DD.qtd[l] > 0); }
    },
    setMod: function (v) { DD.mod = Math.max(-999, Math.min(999, parseInt(v, 10) || 0)); },
    rolar: function () { rolar(DD.qtd, DD.mod); },
    limpar: function () {
      LADOS.forEach(function (l) { DD.qtd[l] = 0; });
      DD.mod = 0;
      renderDicePage();
    },
    pre: function (i) {
      var p = PREDEFINIDOS[i];
      LADOS.forEach(function (l) { DD.qtd[l] = p.q[l] || 0; });
      DD.mod = 0;
      var mod = document.getElementById("dd-mod");
      if (mod) mod.value = 0;
      LADOS.forEach(function (l) {
        var el = document.getElementById("dd-q-" + l);
        if (el) { el.textContent = DD.qtd[l]; el.parentNode.parentNode.classList.toggle("on", DD.qtd[l] > 0); }
      });
      rolar(DD.qtd, 0, p.nome);
    },
    copo: rolarCopo,
    limparHist: function () { DD.hist = []; atualizarResultado(); },
    setTeste: function () {
      DD.statsLados = parseInt(document.getElementById("dd-ts-d").value, 10) || 20;
      DD.statsN = parseInt(document.getElementById("dd-ts-n").value, 10) || 2000;
    },
    teste: function () { dd.setTeste(); rodarTeste(); },
    ajustar: function (k) {
      var el = document.getElementById("dd-s-" + k);
      if (!el || !api()) return;
      var o = {};
      o[k] = parseFloat(el.value);
      var c = api().configurar(o), lab = document.getElementById("dd-v-" + k);
      if (lab) lab.textContent = fmt(c[k]) + (k === "ESCALA_TEMPO" ? "×" : "");
    },
    faixa: function (grupo, k, lado) {
      var id = grupo + "-" + k, a = document.getElementById("dd-s-" + id + "-0"), b = document.getElementById("dd-s-" + id + "-1");
      if (!a || !b || !api()) return;
      var va = parseFloat(a.value), vb = parseFloat(b.value);
      if (lado === 0 && va > vb) { vb = va; b.value = vb; }
      if (lado === 1 && vb < va) { va = vb; a.value = va; }
      var o = {};
      o[grupo] = {};
      o[grupo][k] = [va, vb];
      var c = api().configurar(o)[grupo][k], lab = document.getElementById("dd-v-" + id), un = "";
      SLIDERS.forEach(function (g) { (g.faixas || []).forEach(function (f) { if (f.c === grupo && f.k === k) un = f.un; }); });
      if (lab) lab.textContent = fmt(c[0]) + " – " + fmt(c[1]) + un;
    },
    padrao: function () {
      if (api() && api().restaurarPadroes) api().restaurarPadroes();
      var f = document.getElementById("dd-fisica");
      if (f) f.innerHTML = htmlFisica();
    },
    copiar: function () {
      if (!api() || !api().configAtual) return;
      var t = textoConfig(), ta = document.getElementById("dd-config");
      if (ta) { ta.style.display = "block"; ta.value = "/* cole no topo de js/rolagem/dados-3d.js */\n" + t; ta.focus(); ta.select(); }
      try { if (navigator.clipboard) navigator.clipboard.writeText(t); } catch (e) { /* o texto fica na caixa */ }
    }
  };
  var APCTL = {
    alvo: function (k) {
      DD.alvo = k;
      var c = document.getElementById("dd-aparencia");
      if (c) { c.innerHTML = htmlAparencia(); iniciarAmostra(); }
    },
    alvoClique: function (ev) {
      var cv = document.getElementById("dd-amostra");
      if (!cv) return;
      var r = cv.getBoundingClientRect(), i = Math.max(0, Math.min(6, Math.floor((ev.clientX - r.left) / (r.width / 7))));
      APCTL.alvo(apApi().chaves()[i]);
    },
    preset: function (id) {
      var a = apApi();
      if (!a) return;
      a.aplicarPredefinido(id, DD.alvo);
      apSincronizar();
    },
    ap: function (campo, tipo) {
      var a = apApi(), el = document.getElementById("ap-" + campo);
      if (!a || !el) return;
      var v = tipo === "chk" ? el.checked : (tipo === "n" ? parseFloat(el.value) : el.value), o = {};
      o[campo] = v;
      a.definir(DD.alvo, o);
      var lab = document.getElementById("ap-v-" + campo);
      if (lab && tipo === "n") lab.textContent = fmt(v);
    },
    semente: function () {
      var a = apApi();
      if (a) a.definir(DD.alvo, { semente: 1 + Math.floor(Math.random() * 99998) });
    },
    apPadrao: function () {
      var a = apApi();
      if (!a) return;
      a.restaurar();
      apSincronizar();
      apMensagem("Aparência restaurada ao padrão.");
    },
    apExportar: function () {
      var a = apApi(), ta = document.getElementById("dd-ap-texto");
      if (!a || !ta) return;
      ta.style.display = "block";
      ta.value = a.exportar();
      ta.select();
      try { if (navigator.clipboard) navigator.clipboard.writeText(ta.value); } catch (e) { /* o texto fica na caixa */ }
      apMensagem("Texto exportado (copiado, se o navegador permitir). Guarde para recriar estes dados depois.");
    },
    apImportar: function () {
      var a = apApi(), ta = document.getElementById("dd-ap-texto");
      if (!a || !ta) return;
      if (ta.style.display === "none") { ta.style.display = "block"; apMensagem("Cole o texto exportado na caixa e toque em Importar de novo."); return; }
      var ok = ta.value.trim() && a.importar(ta.value);
      apMensagem(ok ? "Aparência importada." : "Texto inválido: nada foi alterado.");
      if (ok) apSincronizar();
    }
  };
  Object.keys(APCTL).forEach(function (k) { window.dd[k] = APCTL[k]; });
  window.renderDicePage = renderDicePage;
})();
