(function() {
  const L = window.LOTES;
  if (!L) return;
  const CF = window.CLASSES_FICHA;
  const RG = window.REGRAS;
  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const ALIAS_CLASSE = { "Patrulheiro": "Guardião" };
  const ALIAS_SUB = { "Caminho do Berserker": "Trilha do Berserker", "Colégio do Saber": "Colégio do Conhecimento" };
  const ALIAS_SUB_ANTIGO = { "Trilha do Berserker": "Caminho do Berserker", "Colégio do Conhecimento": "Colégio do Saber" };
  const DESC_FIX = {
    "Bárbaro|7|Instinto Selvagem": "Vantagem em jogadas de iniciativa.",
    "Bárbaro|7|Salto Instintivo": "Ao ativar a Fúria, move-se até metade do deslocamento como parte da mesma ação bônus.",
    "Clérigo|5|Fustigar Mortos-Vivos": "Expulsar Mortos-Vivos causa dano radiante aos alvos.",
    "Clérigo|14|Golpes Abençoados Aprimorados": "Aumenta o dano extra dos Golpes Abençoados.",
    "Monge|10|Foco Elevado": "Rajada de Golpes, Defesa Paciente e Passo do Vento ficam mais fortes.",
    "Guerreiro|13|Indomável (2 usos)": "Passa a ter dois usos de Indomável antes de descansar.",
    "Guerreiro|17|Indomável (3 usos)": "Passa a ter três usos de Indomável antes de descansar."
  };
  const NAO_CONTA = /Subclass|Ability Score|Epic Boon/;
  L.classes.forEach((lc) => {
    const nome = ALIAS_CLASSE[lc.name_pt] || lc.name_pt;
    const c = CF[nome];
    if (!c) return;
    const ficam = c.f.filter((f) => f.n === "Subclasse" || /^Aumento/.test(f.n) || /^Dádiva/.test(f.n));
    const livres = c.f.filter((f) => ficam.indexOf(f) < 0);
    const usados = new Set();
    const lista = lc.features.filter((f) => !NAO_CONTA.test(f.name_en));
    const pares = lista.map(() => null);
    lista.forEach((lf, i) => {
      const k = livres.findIndex((f, j) => !usados.has(j) && f.l === lf.level && norm(f.n) === norm(lf.name_pt));
      if (k >= 0) {
        usados.add(k);
        pares[i] = livres[k];
      }
    });
    lista.forEach((lf, i) => {
      if (pares[i]) return;
      const k = livres.findIndex((f, j) => !usados.has(j) && f.l === lf.level);
      if (k >= 0) {
        usados.add(k);
        pares[i] = livres[k];
      }
    });
    const novas = lista.map((lf, i) => {
      const chave = nome + "|" + lf.level + "|" + lf.name_pt;
      const antiga = pares[i];
      return { l: lf.level, n: lf.name_pt, d: DESC_FIX[chave] || (antiga ? antiga.d : "") };
    });
    if (nome === "Bruxo") livres.forEach((f, j) => { if (!usados.has(j) && f.n === "Invocação") novas.push(f); });
    c.f = ficam.concat(novas).sort((a, b) => a.l - b.l);
  });
  const meta = (f) => {
    const p = [];
    if (f.acao && f.acao !== "passiva") p.push(f.acao.charAt(0).toUpperCase() + f.acao.slice(1));
    if (f.gatilho) p.push("Gatilho: " + f.gatilho);
    if (f.alcance) p.push("Alcance: " + f.alcance);
    if (f.duracao) p.push("Duração: " + f.duracao);
    if (f.resistencia) p.push("Salvaguarda: " + f.resistencia);
    if (f.recurso) p.push("Recurso: " + f.recurso);
    if (f.custo) p.push("Custo: " + f.custo);
    if (f.escolha) p.push("Escolha: " + f.escolha);
    if (f.recarga) p.push("Recarga: " + f.recarga);
    if (f.recuperacao) p.push(f.recuperacao.charAt(0).toUpperCase() + f.recuperacao.slice(1));
    return p.join(" · ");
  };
  const CHAVES_MAGIAS = ["magias_dominio", "magias_juramento", "magias_draconicas", "magias_patrono"];
  L.subclasses.forEach((ls) => {
    const nomeClasse = ALIAS_CLASSE[ls.classe] || ls.classe;
    const c = CF[nomeClasse];
    if (!c) return;
    const antigo = ALIAS_SUB[ls.nome] || ls.nome;
    let idx = c.sub.findIndex((s) => s.n === antigo || s.n === ls.nome);
    const nova = {
      n: ls.nome,
      id: ls.id,
      foco: ls.foco || "",
      oficial: true,
      f: ls.caracteristicas.map((f) => ({ l: f.nivel, n: f.nome, d: f.mecanica, m: meta(f) })),
      magias: [],
      terrenos: null
    };
    CHAVES_MAGIAS.forEach((k) => {
      if (!ls[k]) return;
      ls[k].forEach((g) => {
        const nivelClasse = g.nivel_clerigo || g.nivel_paladino || g.nivel_feiticeiro || g.nivel_bruxo || g.nivel_druida || 3;
        nova.magias.push({ l: nivelClasse, nomes: g.magias });
      });
    });
    if (ls.magias_circulo) nova.terrenos = ls.magias_circulo.terrenos;
    if (idx >= 0) c.sub[idx] = nova;
    else c.sub.push(nova);
  });
  RG.RECURSOS_SUB = {
    "Caminho do Berserker": [{ id: "presenca", n: "Presença Intimidante", de: 14, max: () => 1, rec: "L" }],
    "Círculo da Terra": [{ id: "recnatural", n: "Recuperação Natural", de: 6, max: () => 1, rec: "L" }],
    "Juramento da Devoção": [{ id: "nimbo", n: "Nimbo Sagrado", de: 20, max: () => 1, rec: "L" }],
    "Feitiçaria Dracônica": [{ id: "companheiro", n: "Companheiro Dracônico", de: 18, max: () => 1, rec: "L" }],
    "Patrono Ínfero": [{ id: "inferno", n: "Arremessar pelo Inferno", de: 14, max: () => 1, rec: "L" }]
  };
  RG.RECURSOS["Bárbaro"].forEach((r) => { r.n = "Fúria"; });
  RG.RECURSOS["Guerreiro"][0].n = "Segundo Fôlego";
  RG.RECURSOS["Paladino"][0].n = "Imposição das Mãos (reserva de PV)";
  RG.RECURSOS["Bruxo"].forEach((r) => { r.n = r.n.replace("Arcana", "Arcano"); });
  window.ALIAS_SUB_ANTIGO = ALIAS_SUB_ANTIGO;
  const TRACOS_PT = {
    "Draconic Ancestry": "Ancestralidade Dracônica", "Breath Weapon": "Arma de Sopro", "Damage Resistance": "Resistência a Dano", "Darkvision": "Visão no Escuro", "Draconic Flight": "Voo Dracônico",
    "Dwarven Resilience": "Resiliência Anã", "Dwarven Toughness": "Robustez Anã", "Stonecunning": "Sentido de Pedra", "Elven Lineage": "Linhagem Élfica", "Fey Ancestry": "Ancestralidade Feérica",
    "Keen Senses": "Sentidos Aguçados", "Trance": "Transe", "Gnomish Cunning": "Astúcia Gnômica", "Gnomish Lineage": "Linhagem Gnômica", "Giant Ancestry": "Ancestralidade Gigante",
    "Large Form": "Forma Grande", "Powerful Build": "Constituição Poderosa", "Brave": "Corajoso", "Halfling Nimbleness": "Agilidade Pequenina", "Luck": "Sorte", "Naturally Stealthy": "Furtividade Natural",
    "Resourceful": "Engenhoso", "Skillful": "Habilidoso", "Versatile": "Versátil", "Adrenaline Rush": "Surto de Adrenalina", "Relentless Endurance": "Resistência Implacável",
    "Otherworldly Presence": "Presença Sobrenatural", "Fiendish Legacy": "Legado Ínfero", "Abyssal Legacy": "Legado Abissal", "Chthonic Legacy": "Legado Ctônico", "Infernal Legacy": "Legado Infernal",
    "Celestial Resistance": "Resistência Celestial", "Healing Hands": "Mãos Curativas", "Light Bearer": "Portador da Luz", "Celestial Revelation": "Revelação Celestial", "Heavenly Wings": "Asas Celestiais",
    "Inner Radiance": "Brilho Interior", "Necrotic Shroud": "Mortalha Necrótica"
  };
  const TAMANHO = { Small: "Pequeno", Medium: "Médio" };
  const ALIAS_ESPECIE = { "Pequenino": "Halfling" };
  const DANO_COR = { "Preto": "Ácido", "Cobre": "Ácido", "Azul": "Elétrico", "Bronze": "Elétrico", "Latão": "Fogo", "Ouro": "Fogo", "Vermelho": "Fogo", "Verde": "Veneno", "Prata": "Frio", "Branco": "Frio" };
  const ESCOLHAS = {
    "Draconato": [{ id: "ancestral", n: "Ancestralidade Dracônica", op: Object.keys(DANO_COR).map((c) => ({ n: c, d: "Dano e resistência: " + DANO_COR[c], res: [DANO_COR[c] === "Elétrico" ? "Elétrico" : DANO_COR[c]] })) }],
    "Elfo": [
      { id: "linhagem", n: "Linhagem Élfica", op: [
        { n: "Drow", d: "Visão no escuro 36 m; truque Luzes Dançantes; Fogo das Fadas (nível 3) e Escuridão (nível 5).", magias: [{ l: 1, en: "Dancing Lights" }, { l: 3, en: "Faerie Fire", gratis: true }, { l: 5, en: "Darkness", gratis: true }] },
        { n: "Alto Elfo", d: "Truque Prestidigitação; Detectar Magia (nível 3) e Passo Nebuloso (nível 5).", magias: [{ l: 1, en: "Prestidigitation" }, { l: 3, en: "Detect Magic", gratis: true }, { l: 5, en: "Misty Step", gratis: true }] },
        { n: "Elfo Silvestre", d: "Deslocamento 10,5 m; truque Arte Druídica; Passos Largos (nível 3) e Passos sem Rastro (nível 5).", vel: 1.5, magias: [{ l: 1, en: "Druidcraft" }, { l: 3, en: "Longstrider", gratis: true }, { l: 5, en: "Pass without Trace", gratis: true }] }
      ] },
      { id: "atrmag", n: "Atributo de conjuração da espécie", op: [{ n: "INT", d: "Inteligência" }, { n: "SAB", d: "Sabedoria" }, { n: "CAR", d: "Carisma" }] }
    ],
    "Gnomo": [
      { id: "linhagem", n: "Linhagem Gnômica", op: [
        { n: "Gnomo da Floresta", d: "Conhece Ilusão Menor e Falar com Animais (conjura sem espaço um número de vezes igual ao bônus de proficiência).", magias: [{ l: 1, en: "Minor Illusion" }, { l: 1, en: "Speak with Animals", gratis: true }] },
        { n: "Gnomo das Rochas", d: "Conhece Consertar e Prestidigitação; constrói pequenos mecanismos.", magias: [{ l: 1, en: "Mending" }, { l: 1, en: "Prestidigitation" }] }
      ] },
      { id: "atrmag", n: "Atributo de conjuração da espécie", op: [{ n: "INT", d: "Inteligência" }, { n: "SAB", d: "Sabedoria" }, { n: "CAR", d: "Carisma" }] }
    ],
    "Golias": [{ id: "gigante", n: "Ancestralidade Gigante", op: [
      { n: "Nuvem", d: "Teleporte de até 9 m como ação bônus." }, { n: "Fogo", d: "Soma 1d10 de dano de fogo a um acerto." }, { n: "Gelo", d: "Soma 1d6 de frio e reduz o deslocamento do alvo em 3 m." },
      { n: "Colina", d: "Derruba criatura Grande ou menor ao acertá-la." }, { n: "Pedra", d: "Reação: reduz o dano recebido em 1d12 + Constituição." }, { n: "Tempestade", d: "Reação: 1d8 de trovão em quem o feriu a até 18 m." }
    ] }],
    "Tiefling": [
      { id: "legado", n: "Legado Ínfero", op: [
        { n: "Abissal", d: "Resistência a veneno; Spray Venenoso; Raio Nauseante (nível 3); Imobilizar Pessoa (nível 5).", res: ["Veneno"], magias: [{ l: 1, en: "Poison Spray" }, { l: 3, en: "Ray of Sickness", gratis: true }, { l: 5, en: "Hold Person", gratis: true }] },
        { n: "Ctônico", d: "Resistência a necrótico; Toque Gélido; Vitalidade Falsa (nível 3); Raio do Enfraquecimento (nível 5).", res: ["Necrótico"], magias: [{ l: 1, en: "Chill Touch" }, { l: 3, en: "False Life", gratis: true }, { l: 5, en: "Ray of Enfeeblement", gratis: true }] },
        { n: "Infernal", d: "Resistência a fogo; Raio de Fogo; Repreensão Infernal (nível 3); Escuridão (nível 5).", res: ["Fogo"], magias: [{ l: 1, en: "Fire Bolt" }, { l: 3, en: "Hellish Rebuke", gratis: true }, { l: 5, en: "Darkness", gratis: true }] }
      ] },
      { id: "atrmag", n: "Atributo de conjuração da espécie", op: [{ n: "INT", d: "Inteligência" }, { n: "SAB", d: "Sabedoria" }, { n: "CAR", d: "Carisma" }] }
    ],
    "Aasimar": [{ id: "revelacao", n: "Revelação Celestial", de: 3, op: [
      { n: "Asas Celestiais", d: "Voo igual ao deslocamento e dano radiante extra." }, { n: "Brilho Interior", d: "Luz e dano radiante em quem está perto; dano radiante extra." }, { n: "Mortalha Necrótica", d: "Amedronta criaturas próximas; dano necrótico extra." }
    ] }]
  };
  const FIXAS = { "Tiefling": [{ l: 1, en: "Thaumaturgy" }], "Aasimar": [{ l: 1, en: "Light" }] };
  const novas = {};
  L.especies.forEach((le) => {
    const nome = ALIAS_ESPECIE[le.name_pt] || le.name_pt;
    const vis = le.traits.find((t) => t.name === "Darkvision");
    const base = window.ESPECIES_FICHA[nome] || {};
    novas[nome] = {
      esc: le.size.map((s) => TAMANHO[s] || s).join(" ou "),
      v: vis ? vis.summary_pt.replace(/\.$/, "") : "",
      t: le.traits.filter((t) => t.name !== "Darkvision" && !/^(Abyssal|Chthonic|Infernal) Legacy$/.test(t.name)).map((t) => [TRACOS_PT[t.name] || t.name, t.summary_pt]),
      res: base.res || [],
      pv: base.pv || 0,
      pericia: base.pericia,
      escolhas: ESCOLHAS[nome] || [],
      magiasFixas: FIXAS[nome] || []
    };
  });
  Object.keys(novas).forEach((k) => { window.ESPECIES_FICHA[k] = novas[k]; });
  RG.RECURSOS_ESPECIE = {
    "Aasimar": [{ id: "maos", n: "Mãos Curativas", max: () => 1, rec: "L" }, { id: "revelacao", n: "Revelação Celestial", de: 3, max: () => 1, rec: "L" }],
    "Draconato": [{ id: "sopro", n: "Arma de Sopro", max: (n, m, pb) => pb, rec: "L" }, { id: "voo", n: "Voo Dracônico", de: 5, max: () => 1, rec: "L" }],
    "Anão": [{ id: "pedra", n: "Sentido de Pedra", max: (n, m, pb) => pb, rec: "L" }],
    "Gnomo": [{ id: "falaranimais", n: "Falar com Animais (grátis)", max: (n, m, pb) => pb, rec: "L", se: (S) => S.esc.linhagem === "Gnomo da Floresta" }],
    "Golias": [{ id: "gigante", n: "Ancestralidade Gigante", max: (n, m, pb) => pb, rec: "L" }, { id: "grande", n: "Forma Grande", de: 5, max: () => 1, rec: "L" }],
    "Orc": [{ id: "adrenalina", n: "Surto de Adrenalina", max: (n, m, pb) => pb, rec: "C" }, { id: "implacavel", n: "Resistência Implacável", max: () => 1, rec: "L" }],
    "Humano": [{ id: "engenhoso", n: "Engenhoso (Inspiração Heroica)", max: () => 1, rec: "L" }]
  };
  const SPELLS = window.SPELLS;
  const ALIAS_LISTA = { "Patrulheiro": "Guardião" };
  const porEn = {};
  SPELLS.forEach((m) => { porEn[norm(m.en)] = m; });
  L.magias.forEach((lm) => {
    const classes = lm.classes.map((c) => ALIAS_LISTA[c] || c);
    const detalhe = {
      desc: lm.mecanica,
      aprim: lm.aprimoramento || "",
      comp: lm.componentes.join(", "),
      mat: lm.componente_material || "",
      dur: lm.duracao,
      detalhado: true
    };
    const m = porEn[norm(lm.nome_original)];
    if (m) {
      Object.assign(m, detalhe, { classes, tempo: lm.tempo_conjuracao, alcance: lm.alcance, escola: lm.escola, concentracao: lm.concentracao, ritual: lm.ritual, edicao: "2024", fonte: "SRD 5.2.1" });
    } else {
      const novo = Object.assign({ n: lm.nome, en: lm.nome_original, lvl: lm.nivel, escola: lm.escola, classes, tempo: lm.tempo_conjuracao, alcance: lm.alcance, concentracao: lm.concentracao, ritual: lm.ritual, edicao: "2024", fonte: "SRD 5.2.1" }, detalhe);
      SPELLS.push(novo);
      porEn[norm(novo.en)] = novo;
    }
  });
  (window.MAGIAS_COMPL || []).forEach((bloco) => {
    bloco.trim().split("\n").forEach((linha) => {
      const p = linha.split("|");
      if (p.length < 6) return;
      const m = porEn[norm(p[0])];
      if (!m || m.detalhado) return;
      Object.assign(m, { comp: p[1].split(",").join(", "), mat: p[2], dur: p[3], desc: p[4], aprim: p[5], detalhado: true });
    });
  });
  SPELLS.sort((a, b) => a.lvl - b.lvl || a.n.localeCompare(b.n, "pt-BR"));
  window.SPELLS_BY_LEVEL = SPELLS.reduce((indice, spell) => {
    (indice[spell.lvl] = indice[spell.lvl] || []).push(spell);
    return indice;
  }, {});
  window.SPELL_POR_EN = (en) => porEn[norm(en)] || null;
})();
