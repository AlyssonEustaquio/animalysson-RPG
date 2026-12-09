/* Decide qual arte tocar para cada ação (golpe, magia, ação de salvaguarda).
   As regras foram escritas a partir dos nomes reais dos monstros, armas e magias do jogo. */
(function (global) {
  "use strict";
  var B = global.__EfeitosBase, norm = B.norm, tipoCor = B.tipoCor, D = global.EfeitosVisuais;

  /* Tira acentos, textos entre parênteses ("somente forma de urso...") e prefixos de variante. */
  function limpar(nome) {
    return norm(nome).replace(/\([^)]*\)/g, " ").replace(/^variante:\s*/, "").replace(/\s+/g, " ").trim();
  }
  var ELEMENTAL = /fogo|gelo|frio|eletric|relamp|acid|necrot|radiant|forca|energia|trovej|venen|psiq/;
  var ELEM_PROJETIL = { fogo: "raioFogo", gelo: "gelo", eletrico: "relampago", acido: "acido", necrotico: "necrotico", radiante: "radiante", forca: "misseis", trovejante: "trovao", veneno: "cuspe", psiquico: "psiquico" };

  function classificarGolpe(ev) {
    var n = limpar(ev.nome), t = norm(ev.tipoDano), dist = !!ev.distancia, arma = !!ev.arma;
    function R(re) { return re.test(n); }
    /* Projéteis */
    if (R(/\b(arcos?|zarabatana)\b/)) return "flecha";
    if (R(/\b(bestas?|virotes?)\b/)) return "virote";
    if (R(/\b(mosquete|pistola|arcabuz)\b/)) return "tiro";
    if (R(/\b(funda|pedras?|rochas?|bala)\b/)) return "pedra";
    if (R(/\bdardos?\b/)) return dist ? "flecha" : "estocada";
    if (R(/garrote/)) return "constricao";
    if (R(/\bteia\b|\bweb\b/)) return "teia";
    /* Sopros e relâmpagos nomeados */
    if (R(/sopro|halito|respiracao|baforada|bafo|spray/)) return "sopro";
    if (R(/relampago|tempestade de raios/)) return "relampago";
    if (R(/lancar chama|raio de fogo/)) return "raioFogo";
    /* Ataques naturais */
    if (R(/dren/)) return "dreno";
    if (R(/mord|dentad|\bpresas?\b|devor/)) return "mordida";
    if (R(/\bbicos?\b|bicad/)) return "bicada";
    if (R(/cabelo de cobra|serpente/)) return "cobras";
    if (R(/garra|arranh|\bunhas?\b|ancinho/)) return "garras";
    if (R(/ferrao|ferroada|picada|\bsting\b/)) return "ferrao";
    if (R(/espinh|farpa/) || (dist && R(/ponta da cauda/))) return "espinho";
    if (R(/chifr|cornad|buzina|sangrento|investida|empal/)) return "chifrada";
    if (R(/\bcauda\b|\brabo\b/)) return "cauda";
    if (R(/pseudopod/)) return "pseudopode";
    if (R(/tentac|gavinha|\bbarba\b/)) return "tentaculo";
    if (R(/contrair|constri|sufoc|abraco/)) return "constricao";
    if (R(/\bpincas?\b/)) return "pinca";
    if (R(/engolir/)) return "engolir";
    if (R(/cusp|jato/)) return "cuspe";
    if (R(/chicote|corrente/)) return "chicote";
    if (R(/choque/)) return "eletrico";
    if (R(/toque|tocar|beijo/)) return "toque";
    if (R(/casco|chute|pisar|pisot|pisao/)) return "chute";
    if (R(/soco|punho|desarmad/)) return "soco";
    /* Armas: à distância, arremesso; corpo a corpo, pela família da arma */
    var arremessavel = /machadinha|adaga|punhal|\blancas?\b|azagaia|tridente|arpao|martelo leve|clava|garfo|escolha de guerra/.test(n);
    if (dist && (arremessavel || arma || R(/machad|martelo|espada/))) return "arremesso";
    if (R(/machad|alabard|glaive|cutelo|greataxe|\baxe\b/)) return "machado";
    if (R(/escudo|\bmace\b|maul|maca|clava|clube|martelo|bordao|bastao|porrete|marreta|malho|mangual|estrela da manha|pessoal/)) return "esmagar";
    if (R(/\blancas?\b|adaga|punhal|florete|tridente|pique|estoque|azagaia|espeto|garfo|arpao|rapieira|escolha de guerra|picareta/)) return "estocada";
    if (R(/espada|gladio|cimitarra|sabre|katana|foice|lamina|\bcorte\b/)) return /curta/.test(n) && /perfur/.test(t) ? "estocada" : "espada";
    if (R(/bater|crush|golpe|pancada|cabecad|esmag/)) return "pancada";
    /* Sem nome conhecido: pelo tipo de dano */
    if (ELEMENTAL.test(t)) {
      if (!dist) return "toque";
      var chave = tipoCor(t).chave;
      return ELEM_PROJETIL[chave] || "orbe";
    }
    if (/cort/.test(t)) return arma ? "espada" : "garras";
    if (/perfur/.test(t)) return arma ? "estocada" : "mordida";
    if (/contund/.test(t)) return arma ? "esmagar" : "pancada";
    return null;
  }

  function classificarMagia(ev) {
    var n = limpar(ev.nome), t = norm(ev.tipoDano);
    function R(re) { return re.test(n); }
    if (ev.efeito === "cura" || R(/\bcur(a|ar)\b|curar|restaur|palavra curativa|mao.*consagr|reviv|ressurrei|estabiliz|vitalidade falsa/)) return "cura";
    if (R(/bola de fogo|fireball|esfera flamej/)) return "bolaFogo";
    if (R(/raio de fogo|fire bolt|lancar chama|labareda|flecha.*fogo|queimante/)) return "raioFogo";
    if (R(/missil|missel|magic missile/)) return "misseis";
    if (R(/sopro|halito|respiracao|baforada|bafo|spray|maos flamejantes|cone de/)) return "sopro";
    if (R(/animar mortos|criar mortos|mortos-vivos|levantar mortos/)) return "maosMortas";
    if (R(/\bteia\b|\bweb\b/)) return "teia";
    if (R(/constri|garrote|contrair|sufoc/)) return "constricao";
    if (R(/engolir/)) return "engolir";
    if (R(/tentac/)) return "tentaculo";
    if (R(/arremesso/)) return "arremesso";
    if (R(/lent(o|idao)|imobiliz|paralis|enred|prender/)) return /lent/.test(n) ? "lentidao" : "prisao";
    if (R(/sono|dormir|soneca/)) return "sono";
    if (R(/medo|susto|assustador|horr|terrivel|pavor|nimbus|grito impression/)) return "medo";
    if (R(/charme|encant|cativ|feitico|cancao|visao do coracao|dominar|sugest|amizade|seduz|compuls/)) return "encanto";
    if (R(/cegante|cegueira|ofusc|poeira|antena/)) return R(/antena/) ? "toque" : "cegueira";
    if (R(/petrific/)) return "petrificar";
    if (R(/possess/)) return "possessao";
    if (R(/redemoinho|whelm|furac|tornado|ciclone|vendaval|lufada|vento/)) return R(/lufada|vento/) ? "vento" : "redemoinho";
    if (R(/gemer|grito|berro|lamento|uivo/)) return "grito";
    if (R(/escuridao|trevas|noite/)) return "escuridao";
    if (R(/\bluz\b|globos? de luz|clarao/) && !/dia/.test(n)) return "luz";
    if (R(/nevoa|nuvem|fetid|esporo|fumaca|vapor/)) return "nuvem";
    if (R(/relampago|lightning|toque chocante|choque|\braio\b/) && !/gelo|enfraquec|solar|ardente/.test(n)) return "relampago";
    if (R(/espinh|laminas?\b/)) return "estacasMagia";
    if (R(/inseto|praga/)) return "nuvem";
    if (R(/cao fiel/)) return "mordida";
    if (R(/pele de pedra/)) return "petrificar";
    if (R(/teleport|passo nebuloso|porta dimensional|piscar|portal|banimento|planar|convocar|conjurar|invocacao/)) return "portalMagia";
    if (R(/levitac|\bvoo\b|queda suave|\bsalto\b|passos longos/)) return "elevadorMagia";
    if (R(/gelo|geada|frio|congel|glac|neve|granizo/)) return "gelo";
    if (R(/acid|corros/)) return "acido";
    if (R(/trovao|estrondo|thunder|onda trovej|sino|rugido/)) return "trovao";
    if (R(/palavra radiante|chama sagrada|punicao|smite|raio solar|radiante/)) return "radiante";
    if (R(/necrot|macabr|enfraquec|dren|vampir|inflig|sombra|morte|olhar voraz|contagio|maldicao/)) return "necrotico";
    if (R(/psiqu|mente|dissonante|zombaria|vicious|escravizar/)) return "psiquico";
    if (R(/veneno|borrifada/)) return "nuvem";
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

  /* Cor por escola de magia (usada nas runas sem dano) e por palavras do nome. */
  var ESCOLAS = { abjur: [[90, 150, 255], [255, 220, 120]], adivinh: [[90, 220, 210], [220, 255, 250]], conjur: [[150, 110, 255], [220, 200, 255]], encant: [[255, 120, 190], [255, 200, 230]], evoca: [[255, 150, 60], [255, 230, 150]], ilus: [[170, 110, 230], [235, 210, 255]], necrom: [[90, 200, 120], [210, 255, 225]], transm: [[230, 170, 60], [255, 235, 170]] };
  function corEscola(escola) {
    var e = norm(escola);
    for (var k in ESCOLAS) if (e.indexOf(k) === 0 || e.indexOf(k) > -1) return { c: ESCOLAS[k][0], c2: ESCOLAS[k][1] };
    return null;
  }
  function corNome(nome) {
    var n = limpar(nome);
    if (/cegante|poeira/.test(n)) return { c: [215, 190, 125], c2: [245, 232, 190] };
    if (/petrific/.test(n)) return { c: [150, 150, 158], c2: [215, 215, 222] };
    if (/fetid|esporo/.test(n)) return { c: [135, 165, 60], c2: [200, 225, 110] };
    if (/vapor/.test(n)) return { c: [210, 218, 228], c2: [255, 255, 255] };
    if (/antena|ferrug/.test(n)) return { c: [200, 110, 50], c2: [235, 170, 100] };
    if (/whelm|agua|maremoto/.test(n)) return { c: [80, 150, 230], c2: [200, 230, 255] };
    if (/redemoinho|vento|lufada/.test(n)) return { c: [190, 205, 225], c2: [240, 245, 252] };
    return null;
  }
  function centroide(l) {
    var s = l.reduce(function (a, p) { return { x: a.x + p.x, y: a.y + p.y }; }, { x: 0, y: 0 });
    return { x: s.x / l.length, y: s.y / l.length };
  }
  var LUNGE = /^(espada|machado|estocada|esmagar|soco|mordida|garras|ferrao|chifrada|cauda|pancada|chute|tentaculo|toque|bicada|pinca|cobras|engolir|pseudopode|constricao)$/;
  var PESADO = /^(machado|esmagar|pancada|chute|chifrada|pinca)$/;

  /* Converte um evento do jogo em um plano de animação (coordenadas em células). */
  function planejar(ev) {
    var plano = { plays: [], lunge: false, shake: 0, flash: null, textos: [], morte: false };
    var nome = ev.nome || "";
    if (ev.k === "golpe") {
      var arte = ev.magia ? classificarMagia({ nome: nome, tipoDano: ev.tipoDano, efeito: "ataque" }) : classificarGolpe(ev) || (ev.distancia ? "orbe" : "pancada");
      var cor = tipoCor(ev.tipoDano || (ev.magia ? "" : "cortante")), cn = corNome(nome) || (ev.magia && !ev.tipoDano && corEscola(ev.escola)) || cor;
      plano.plays.push({ tipo: arte, de: ev.de, para: ev.para, o: { hit: !!ev.acertou, c: cn.c, c2: cn.c2, seed: ev.seed || 7, corrente: /corrente/.test(limpar(nome)), escola: ev.escola, area: ev.area || 2 } });
      plano.lunge = !ev.distancia && !ev.magia && LUNGE.test(arte);
      if (ev.acertou) {
        plano.flash = ev.critico ? [255, 215, 90] : cor.c;
        plano.shake = ev.critico ? 1 : PESADO.test(arte) ? 0.6 : 0.25;
        plano.textos.push({ txt: String(ev.dano != null ? ev.dano : ""), cor: ev.critico ? "#ffd54a" : "#ff6b5b", grande: !!ev.critico, prefixo: ev.critico ? "CRÍTICO " : "" });
        plano.morte = !!ev.matou;
      } else plano.textos.push({ txt: "Errou", cor: "#cfd6de" });
    } else if (ev.k === "magia") {
      var tipo = classificarMagia(ev), cm = ev.efeito === "cura" ? tipoCor("cura") : corNome(nome) || (!ev.tipoDano && corEscola(ev.escola)) || tipoCor(ev.tipoDano);
      var alvos = ev.alvos && ev.alvos.length ? ev.alvos : [];
      var agrupa = alvos.length > 1 && /^(bolaFogo|nuvem|trovao|sopro|runas|psiquico|medo|encanto|redemoinho|escuridao|luz|sono|grito)$/.test(tipo);
      var lista = agrupa ? [centroide(alvos)] : alvos.length ? alvos : [ev.de];
      var area = agrupa ? Math.max(ev.area || 0, alvos.reduce(function (m, a) { return Math.max(m, Math.hypot(a.x - lista[0].x, a.y - lista[0].y)); }, 0) + 1.2) : ev.area || 2;
      lista.forEach(function (a, i) {
        plano.plays.push({ tipo: tipo, de: ev.de, para: a, atraso: agrupa ? 0 : i * 140, o: { hit: true, c: cm.c, c2: cm.c2, seed: (ev.seed || 11) + i, area: area, n: 3, escola: ev.escola } });
      });
      plano.shake = /^(bolaFogo|trovao)$/.test(tipo) ? 0.8 : 0;
      plano.flash = tipo === "cura" ? null : cm.c;
    } else if (ev.k === "salva") {
      var cs = corNome(nome) || tipoCor(ev.tipoDano), ts = classificarMagia({ nome: nome, tipoDano: ev.tipoDano, area: ev.area, efeito: "salva" });
      plano.plays.push({ tipo: ts, de: ev.de, para: ev.para, o: { hit: true, c: cs.c, c2: cs.c2, seed: ev.seed || 5, area: ev.area || 2 } });
      plano.flash = cs.c;
    }
    return plano;
  }

  D.classificarGolpe = classificarGolpe;
  D.classificarMagia = classificarMagia;
  D.planejar = planejar;
  D.limparNome = limpar;
})(window);
