(function() {
  const XP = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];
  const SLOTS = {
    cheio: [[2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1]],
    meio: [[2], [2], [3], [3], [4, 2], [4, 2], [4, 3], [4, 3], [4, 3, 2], [4, 3, 2], [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2]],
    pacto: [[1, 1], [2, 1], [2, 2], [2, 2], [2, 3], [2, 3], [2, 4], [2, 4], [2, 5], [2, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [4, 5], [4, 5], [4, 5], [4, 5]]
  };
  const PREP_CHEIO = [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22];
  const PREP_MEIO = [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15];
  const cant = (a, b, c) => Array.from({ length: 20 }, (_, i) => i < 3 ? a : i < 9 ? b : c);
  const CONJ = {
    "Bardo": { tipo: "cheio", atr: "CAR", cant: cant(2, 3, 4), prep: PREP_CHEIO, ritual: true },
    "Bruxo": { tipo: "pacto", atr: "CAR", cant: cant(2, 3, 4), prep: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15] },
    "Clérigo": { tipo: "cheio", atr: "SAB", cant: cant(3, 4, 5), prep: PREP_CHEIO, ritual: true },
    "Druida": { tipo: "cheio", atr: "SAB", cant: cant(2, 3, 4), prep: PREP_CHEIO, ritual: true },
    "Feiticeiro": { tipo: "cheio", atr: "CAR", cant: cant(4, 5, 6), prep: [2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22] },
    "Guardião": { tipo: "meio", atr: "SAB", cant: cant(0, 0, 0), prep: PREP_MEIO },
    "Mago": { tipo: "cheio", atr: "INT", cant: cant(3, 4, 5), prep: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25], grimorio: true, ritual: true },
    "Paladino": { tipo: "meio", atr: "CAR", cant: cant(0, 0, 0), prep: PREP_MEIO },
    "Artífice": { tipo: "meio", atr: "INT", cant: [2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4], prep: PREP_MEIO, ritual: true }
  };
  const ASI = { padrao: [4, 8, 12, 16, 19], "Guerreiro": [4, 6, 8, 12, 14, 16, 19], "Ladino": [4, 8, 10, 12, 16, 19] };
  const PRIMEIRO_SUB = 3;
  const MAESTRIA = {
    "Bárbaro": [[1, 2], [4, 3], [10, 4]],
    "Guardião": [[1, 2]],
    "Guerreiro": [[1, 3], [4, 4], [10, 5], [16, 6]],
    "Ladino": [[1, 2]],
    "Paladino": [[1, 2]]
  };
  const ESPECIALISTA = {
    "Bardo": [[2, 2], [9, 4]],
    "Guardião": [[2, 1], [9, 3]],
    "Ladino": [[1, 2], [6, 4]],
    "Mago": [[2, 1]]
  };
  const pick = (n, tabela) => { let r = 0; tabela.forEach((p) => { if (n >= p[0]) r = p[1]; }); return r; };
  const nivelTab = (tabela) => (n) => pick(n, tabela);
  const RECURSOS = {
    "Bárbaro": [
      { id: "furia", n: "Fúria", max: (n) => n < 3 ? 2 : n < 6 ? 3 : n < 12 ? 4 : n < 17 ? 5 : n < 20 ? 6 : 99, rec: "C1", nota: (n) => "Dano de fúria +" + (n < 9 ? 2 : n < 16 ? 3 : 4) }
    ],
    "Bardo": [
      { id: "inspiracao", n: "Inspiração de Bardo", max: (n, m) => Math.max(1, m.CAR), rec: "L", recCurto: (n) => n >= 5, nota: (n) => "Dado d" + (n < 5 ? 6 : n < 10 ? 8 : n < 15 ? 10 : 12) }
    ],
    "Clérigo": [
      { id: "canalizar", n: "Canalizar Divindade", de: 2, max: (n) => n < 6 ? 2 : n < 18 ? 3 : 4, rec: "C1" },
      { id: "intervencao", n: "Intervenção Divina", de: 10, max: () => 1, rec: "L" }
    ],
    "Druida": [
      { id: "selvagem", n: "Forma Selvagem", de: 2, max: (n) => n < 6 ? 2 : n < 17 ? 3 : 4, rec: "C1" }
    ],
    "Guerreiro": [
      { id: "retomar", n: "Retomar o Fôlego", max: (n) => n < 4 ? 2 : n < 10 ? 3 : 4, rec: "C1" },
      { id: "surto", n: "Surto de Ação", de: 2, max: (n) => n < 17 ? 1 : 2, rec: "C" },
      { id: "indomavel", n: "Indomável", de: 9, max: (n) => n < 13 ? 1 : n < 17 ? 2 : 3, rec: "L" }
    ],
    "Monge": [
      { id: "foco", n: "Pontos de Foco", de: 2, max: (n) => n, rec: "C", nota: (n) => "Dado de Artes Marciais d" + (n < 5 ? 6 : n < 11 ? 8 : n < 17 ? 10 : 12) }
    ],
    "Paladino": [
      { id: "imposicao", n: "Imposição de Mãos (reserva de PV)", max: (n) => 5 * n, rec: "L" },
      { id: "canalizar", n: "Canalizar Divindade", de: 3, max: (n) => n < 11 ? 2 : 3, rec: "C1" },
      { id: "punicao", n: "Punição Divina gratuita", de: 2, max: () => 1, rec: "L" }
    ],
    "Guardião": [
      { id: "inimigo", n: "Marca do Caçador gratuita", max: (n) => n < 5 ? 2 : n < 9 ? 3 : n < 13 ? 4 : n < 17 ? 5 : 6, rec: "L" },
      { id: "incansavel", n: "Incansável (PV temporários)", de: 10, max: (n, m) => Math.max(1, m.SAB), rec: "L" }
    ],
    "Ladino": [
      { id: "sorte", n: "Golpe de Sorte", de: 20, max: () => 1, rec: "C" }
    ],
    "Feiticeiro": [
      { id: "inata", n: "Feitiçaria Inata", max: () => 2, rec: "L" },
      { id: "pontos", n: "Pontos de Feitiçaria", de: 2, max: (n) => n, rec: "L" }
    ],
    "Bruxo": [
      { id: "cunning", n: "Astúcia Mágica", de: 2, max: () => 1, rec: "L" },
      { id: "arc6", n: "Arcana Mística (6º círculo)", de: 11, max: () => 1, rec: "L" },
      { id: "arc7", n: "Arcana Mística (7º círculo)", de: 13, max: () => 1, rec: "L" },
      { id: "arc8", n: "Arcana Mística (8º círculo)", de: 15, max: () => 1, rec: "L" },
      { id: "arc9", n: "Arcana Mística (9º círculo)", de: 17, max: () => 1, rec: "L" }
    ],
    "Mago": [
      { id: "recuperacao", n: "Recuperação Arcana", max: () => 1, rec: "L", nota: (n) => "Recupera círculos somando até " + Math.ceil(n / 2) + " (nenhum de 6º+)" }
    ],
    "Artífice": [
      { id: "genio", n: "Lampejo de Gênio", de: 7, max: (n, m) => Math.max(1, m.INT), rec: "L" },
      { id: "reparo", n: "Engenhoca Mágica", max: (n, m) => Math.max(1, m.INT), rec: "L" }
    ]
  };
  const RECURSOS_ESPECIE = {
    "Aasimar": [{ id: "maos", n: "Mãos Curativas", max: (n, m, pb) => pb, rec: "L" }, { id: "revelacao", n: "Revelação Celestial", de: 3, max: () => 1, rec: "L" }],
    "Draconato": [{ id: "sopro", n: "Sopro de Dragão", max: (n, m, pb) => pb, rec: "L" }],
    "Golias": [{ id: "gigante", n: "Ancestral Gigante", max: (n, m, pb) => pb, rec: "L" }],
    "Orc": [{ id: "adrenalina", n: "Surto de Adrenalina", max: (n, m, pb) => pb, rec: "C" }, { id: "implacavel", n: "Resistência Implacável", max: () => 1, rec: "L" }],
    "Humano": [{ id: "engenhoso", n: "Engenhoso (Inspiração Heroica)", max: () => 1, rec: "L" }]
  };
  const ORDEM = {
    "Clérigo": { id: "ordem", n: "Ordem Divina", op: [["Protetor", "Proficiência com armas marciais e armadura pesada."], ["Taumaturgo", "Um truque extra e bônus de Sabedoria em Arcanismo e Religião."]] },
    "Druida": { id: "ordem", n: "Ordem Primal", op: [["Protetor", "Proficiência com armas marciais e armadura média."], ["Mago", "Um truque extra e bônus de Sabedoria em Arcanismo e Natureza."]] }
  };
  const ESTILO = { "Guerreiro": 1, "Paladino": 2, "Guardião": 2 };
  const CAMPEAO_ESTILO_EXTRA = 7;
  const INVOCACOES = [
    ["Armadura de Sombras", "Conjure Armadura Arcana à vontade em si."], ["Lança Mística", "O alcance de Rajada Mística aumenta."], ["Rajada Agonizante", "Soma Carisma ao dano do truque escolhido."], ["Rajada Repelente", "Empurra a criatura atingida pelo truque."], ["Pacto da Lâmina", "Convoca ou vincula uma arma de pacto."], ["Pacto da Corrente", "Familiar especial por Encontrar Familiar."], ["Pacto do Tomo", "Livro com truques e rituais extras."], ["Mente Mística", "Vantagem em testes de concentração."], ["Lições dos Primeiros", "Recebe um talento de origem."], ["Visão Diabólica", "Enxerga em escuridão mágica e comum."], ["Passo Ascendente", "Levitação como ação bônus."], ["Vigor Ínfero", "Recebe PV temporários ao conjurar Falsa Vida."], ["Olhar de Duas Mentes", "Percebe pelos sentidos de uma criatura tocada."], ["Dádiva das Profundezas", "Respira na água e ganha natação."], ["Dádiva dos Protetores", "Ajuda aliados a estabilizar."], ["Golpe Místico", "Gasta espaço de magia para dano e queda ao acertar."], ["Lâmina Sedenta", "Ataque extra com arma de pacto."], ["Lâmina Devoradora", "Mais um ataque extra com arma de pacto."], ["Sede de Vida", "Cura ao acertar com arma de pacto."], ["Máscara de Muitas Faces", "Disfarçar-se à vontade."], ["Mestre das Formas Múltiplas", "Alterar a própria forma à vontade."], ["Visões Enevoadas", "Conjurar ilusões menores à vontade."], ["Uno com as Sombras", "Invisível em luz fraca."], ["Salto de Outro Mundo", "Salto à vontade."], ["Sussurros do Túmulo", "Falar com mortos à vontade."], ["Visão de Bruxa", "Vê a verdadeira forma de criaturas."], ["Visões de Reinos Distantes", "Visão arcana de longa distância."], ["Investida do Mestre da Corrente", "Familiar mais forte."]
  ].map((x) => ({ id: x[0], n: x[0], d: x[1] }));
  const INVOC_QTD = [[1, 1], [2, 3], [5, 5], [7, 6], [9, 7], [12, 8], [15, 9], [18, 10]];
  const METAMAGIA = [
    ["Magia Cuidadosa", "Protege aliados de efeitos de área."], ["Magia Distante", "Dobra o alcance da magia."], ["Magia Potencializada", "Rerrola dados de dano."], ["Magia Estendida", "Dobra a duração."], ["Magia Intensificada", "Desvantagem na salvaguarda de um alvo."], ["Magia Acelerada", "Conjura com ação bônus."], ["Magia Buscadora", "Rerrola ataque de magia que errou."], ["Magia Sutil", "Sem componentes verbais ou somáticos."], ["Magia Transmutada", "Troca o tipo de dano."], ["Magia Gêmea", "Mira uma segunda criatura."]
  ].map((x) => ({ id: x[0], n: x[0], d: x[1] }));
  const METAMAGIA_QTD = [[2, 2], [10, 4], [17, 6]];
  const MANOBRAS = [
    ["Ataque Ameaçador", "Amedronta o alvo."], ["Ataque de Distração", "Concede vantagem a um aliado."], ["Ataque de Desarme", "Derruba a arma do alvo."], ["Ataque de Manobra", "Aliado reage e se move."], ["Ataque de Precisão", "Soma o dado ao ataque."], ["Ataque Provocador", "Força o alvo a te atacar."], ["Ataque de Empurrão", "Empurra o alvo."], ["Ataque Rápido", "Ataque como ação bônus."], ["Avaliar", "Examina o alvo."], ["Bloqueio", "Reduz o dano sofrido."], ["Comandar", "Ordena a um aliado."], ["Contra-ataque", "Reação para atacar."], ["Finta", "Vantagem no próximo ataque."], ["Investida", "Move e ataca com dano extra."], ["Manobra de Comando", "Aliado ataca com sua reação."], ["Parada", "Reduz o dano de um ataque corpo a corpo."], ["Rasteira", "Derruba o alvo."], ["Recuperar o Fôlego", "Cura a si mesmo."], ["Reunir", "Dá PV temporários a um aliado."], ["Tiro Preciso", "Aumenta o alcance de ataque."]
  ].map((x) => ({ id: x[0], n: x[0], d: x[1] }));
  const MANOBRA_QTD = [[3, 3], [7, 5], [10, 7], [15, 9]];
  const CONDICOES = [
    ["Amedrontado", "Desvantagem em testes e ataques enquanto vê a fonte do medo; não se aproxima dela."],
    ["Atordoado", "Incapacitado, falha em salvaguardas de FOR e DES; ataques contra você têm vantagem."],
    ["Agarrado", "Deslocamento 0; termina se o agarrador ficar incapacitado ou for afastado."],
    ["Cego", "Falha em testes de visão; ataques contra você têm vantagem e os seus têm desvantagem."],
    ["Caído", "Só rasteja; desvantagem nos seus ataques; corpo a corpo contra você tem vantagem."],
    ["Contido", "Deslocamento 0; desvantagem em ataques e salvaguardas de DES; ataques contra você têm vantagem."],
    ["Enfeitiçado", "Não ataca quem o enfeitiçou; essa criatura tem vantagem em interações sociais com você."],
    ["Envenenado", "Desvantagem em jogadas de ataque e testes de atributo."],
    ["Incapacitado", "Não pode realizar ações, ações bônus ou reações; concentração se rompe."],
    ["Inconsciente", "Incapacitado, caído, solta o que segura; ataques corpo a corpo contra você têm vantagem e acertos são críticos."],
    ["Invisível", "Vantagem em ataques e desvantagem para quem ataca você."],
    ["Paralisado", "Incapacitado; falha em salvaguardas de FOR e DES; acertos corpo a corpo são críticos."],
    ["Petrificado", "Transformado em substância sólida; incapacitado; resistência a todo dano."],
    ["Surdo", "Falha em testes que dependem de audição."]
  ].map((x) => ({ n: x[0], d: x[1] }));
  const EXAUSTAO = ["Sem exaustão.", "Testes d20 −2; deslocamento −1,5 m.", "Testes d20 −4; deslocamento −3 m.", "Testes d20 −6; deslocamento −4,5 m.", "Testes d20 −8; deslocamento −6 m.", "Testes d20 −10; deslocamento −7,5 m.", "Morte."];
  const ARMAS_MAESTRIA = [
    ["Clava", "Lentidão"], ["Adaga", "Ágil"], ["Clava Grande", "Empurrar"], ["Machadinha", "Vexar"], ["Azagaia", "Lentidão"], ["Martelo Leve", "Ágil"], ["Maça", "Esgotar"], ["Bordão", "Derrubar"], ["Foice Curta", "Ágil"], ["Lança", "Esgotar"], ["Besta Leve", "Lentidão"], ["Dardo", "Vexar"], ["Arco Curto", "Vexar"], ["Funda", "Lentidão"], ["Machado de Batalha", "Derrubar"], ["Mangual", "Esgotar"], ["Glaive", "Raspar"], ["Machado Grande", "Fender"], ["Montante", "Raspar"], ["Alabarda", "Fender"], ["Lança de Montaria", "Derrubar"], ["Espada Longa", "Esgotar"], ["Maça Estrela", "Esgotar"], ["Pique", "Empurrar"], ["Rapieira", "Vexar"], ["Cimitarra", "Ágil"], ["Espada Curta", "Vexar"], ["Tridente", "Derrubar"], ["Picareta de Guerra", "Esgotar"], ["Martelo de Guerra", "Empurrar"], ["Chicote", "Lentidão"], ["Malho", "Derrubar"], ["Zarabatana", "Vexar"], ["Besta de Mão", "Vexar"], ["Besta Pesada", "Empurrar"], ["Arco Longo", "Lentidão"], ["Ataque Desarmado", "Esgotar"]
  ].map((x) => ({ id: x[0], n: x[0], d: "Maestria: " + x[1] }));
  const IDIOMAS_CLASSE = { "Druida": ["Druídico"], "Ladino": ["Gíria dos Ladrões"] };
  const PROF_CLASSE = {
    "Artífice": { arm: "Armaduras leves e médias, escudos", arms: "Armas simples", fer: "Ferramentas de ladrão e de funileiro" },
    "Bárbaro": { arm: "Armaduras leves e médias, escudos", arms: "Armas simples e marciais", fer: "—" },
    "Bardo": { arm: "Armaduras leves", arms: "Armas simples", fer: "3 instrumentos musicais" },
    "Bruxo": { arm: "Armaduras leves", arms: "Armas simples", fer: "—" },
    "Clérigo": { arm: "Armaduras leves e médias, escudos", arms: "Armas simples", fer: "—" },
    "Druida": { arm: "Armaduras leves, escudos", arms: "Armas simples", fer: "Kit de herbalismo" },
    "Feiticeiro": { arm: "—", arms: "Armas simples", fer: "—" },
    "Guardião": { arm: "Armaduras leves e médias, escudos", arms: "Armas simples e marciais", fer: "—" },
    "Guerreiro": { arm: "Todas as armaduras e escudos", arms: "Armas simples e marciais", fer: "—" },
    "Ladino": { arm: "Armaduras leves", arms: "Armas simples e marciais com Acuidade ou Leve", fer: "Ferramentas de ladrão" },
    "Mago": { arm: "—", arms: "Armas simples", fer: "—" },
    "Monge": { arm: "—", arms: "Armas simples e marciais Leves", fer: "—" },
    "Paladino": { arm: "Todas as armaduras e escudos", arms: "Armas simples e marciais", fer: "—" }
  };
  window.REGRAS = {
    XP, SLOTS, CONJ, ASI, PRIMEIRO_SUB, MAESTRIA, ESPECIALISTA, RECURSOS, RECURSOS_ESPECIE, ORDEM, ESTILO, CAMPEAO_ESTILO_EXTRA,
    INVOCACOES, INVOC_QTD, METAMAGIA, METAMAGIA_QTD, MANOBRAS, MANOBRA_QTD, CONDICOES, EXAUSTAO, ARMAS_MAESTRIA, IDIOMAS_CLASSE, PROF_CLASSE,
    pb: (n) => 2 + Math.floor((Math.max(1, n) - 1) / 4),
    nivelPorXp: (xp) => { let n = 1; XP.forEach((v, i) => { if (xp >= v) n = i + 1; }); return n; },
    tab: pick
  };
})();
