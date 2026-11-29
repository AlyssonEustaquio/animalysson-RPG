(function() {
  const F = (txt) => txt.trim().split(/\n/).map((l) => {
    const p = l.split("|");
    const ef = {};
    (p[4] || "").split(",").filter(Boolean).forEach((e) => {
      const kv = e.split(":");
      ef[kv[0]] = kv[1] === undefined ? true : /^-?\d+$/.test(kv[1]) ? +kv[1] : kv[1].split("/");
    });
    return { n: p[0], cat: p[1], req: p[2], d: p[3], ef };
  });
  const TALENTOS = F(`
Alerta|origem||Soma o bônus de proficiência à iniciativa e pode trocar de iniciativa com um aliado.|ini
Artífice|origem||Proficiência com três ferramentas de artesão e desconto em itens comuns.|
Curandeiro|origem||Usa kit de curandeiro para curar e rerrola 1 em dados de cura.|
Habilidoso|origem||Proficiência em três perícias ou ferramentas à escolha.|pericias:3
Iniciado em Magia (Clérigo)|origem||Dois truques e uma magia de 1º círculo da lista de clérigo.|iniciado:Clérigo
Iniciado em Magia (Druida)|origem||Dois truques e uma magia de 1º círculo da lista de druida.|iniciado:Druida
Iniciado em Magia (Mago)|origem||Dois truques e uma magia de 1º círculo da lista de mago.|iniciado:Mago
Músico|origem||Proficiência com três instrumentos e concede Inspiração Heroica após descanso.|
Sortudo|origem||Pontos de sorte igual ao bônus de proficiência para rerrolar d20.|sorte
Atacante Selvagem|origem||Rerrola o dano de uma arma uma vez por turno e usa o melhor.|
Brigão de Taverna|origem||Golpes desarmados melhorados e empurrar ao acertar.|
Vigoroso|origem||PV máximos aumentam em 2 por nível.|pv:2
Aumento de Atributo|geral|Nível 4|Aumenta um atributo em 2 ou dois atributos em 1 (máx. 20).|
Ator|geral|Nível 4|+1 Carisma; vantagem em disfarces e imitar vozes.|atr:CAR
Atlético|geral|Nível 4|+1 Força ou Destreza; escalar e levantar do chão mais fácil.|atr:FOR/DES
Carregador|geral|Nível 4|+1 Força ou Destreza; investida com dano ou empurrão.|atr:FOR/DES
Cozinheiro|geral|Nível 4|+1 Constituição, Inteligência ou Sabedoria; refeições curam PV temporários.|atr:CON/INT/SAB
Especialista em Bestas|geral|Nível 4|+1 Destreza; recarrega e ataca com bestas de mão.|atr:DES
Esmagador|geral|Nível 4|+1 Força ou Constituição; move criaturas ao acertar contundente.|atr:FOR/CON
Duelista Defensivo|geral|Nível 4|+1 Destreza; reação para somar bônus à CA com arma ágil.|atr:DES
Combatente com Duas Armas|geral|Nível 4|+1 Força ou Destreza; empunha duas armas não leves.|atr:FOR/DES
Durável|geral|Nível 4|+1 Constituição; dados de vida rendem mais.|atr:CON
Adepto Elemental|geral|Nível 4|+1 Inteligência, Sabedoria ou Carisma; ignora resistência a um elemento.|atr:INT/SAB/CAR
Tocado pelas Fadas|geral|Nível 4|+1 Inteligência, Sabedoria ou Carisma; Passo Nebuloso e uma magia de adivinhação ou encantamento.|atr:INT/SAB/CAR
Agarrador|geral|Nível 4|+1 Força ou Destreza; agarra e imobiliza com mais facilidade.|atr:FOR/DES
Mestre em Armas Pesadas|geral|Nível 4|+1 Força; dano extra com armas pesadas e crítico gera ataque.|atr:FOR
Armadura Pesada|geral|Nível 4|+1 Força ou Constituição; treinamento em armadura pesada.|atr:FOR/CON
Mestre em Armadura Pesada|geral|Nível 4|+1 Força ou Constituição; reduz dano físico não mágico.|atr:FOR/CON
Líder Inspirador|geral|Nível 4|+1 Sabedoria ou Carisma; concede PV temporários ao fim de um descanso.|atr:SAB/CAR
Mente Aguçada|geral|Nível 4|+1 Inteligência; perícia de conhecimento e dedução rápida.|atr:INT
Armadura Leve|geral|Nível 4|+1 Força ou Destreza; treinamento em armadura leve.|atr:FOR/DES
Mata-Magos|geral|Nível 4|+1 Força ou Destreza; reação contra conjuradores adjacentes.|atr:FOR/DES
Treino com Armas Marciais|geral|Nível 4|+1 Força ou Destreza; proficiência com armas marciais e maestria em uma.|atr:FOR/DES
Mestre em Armadura Média|geral|Nível 4|+1 Força ou Destreza; Destreza até +3 na CA com armadura média.|atr:FOR/DES
Armadura Média|geral|Nível 4|+1 Força ou Destreza; treinamento em armadura média.|atr:FOR/DES
Combatente Montado|geral|Nível 4|+1 Força, Destreza ou Sabedoria; vantagem contra criaturas menores e protege a montaria.|atr:FOR/DES/SAB
Observador|geral|Nível 4|+1 Inteligência ou Sabedoria; bônus para encontrar coisas escondidas.|atr:INT/SAB
Perfurador|geral|Nível 4|+1 Força ou Destreza; rerrola dado de dano perfurante e causa dano extra em críticos.|atr:FOR/DES
Envenenador|geral|Nível 4|+1 Destreza ou Inteligência; ignora resistência a veneno e cria venenos potentes.|atr:DES/INT
Mestre em Armas de Haste|geral|Nível 4|+1 Força ou Destreza; ataque com a ponta oposta e reação quando se aproximam.|atr:FOR/DES
Conjurador de Rituais|geral|Nível 4|+1 Inteligência, Sabedoria ou Carisma; aprende e conjura rituais.|atr:INT/SAB/CAR
Resiliente|geral|Nível 4|+1 em um atributo à escolha; proficiência em sua salvaguarda.|atr:FOR/DES/CON/INT/SAB/CAR
Sentinela|geral|Nível 4|+1 Força ou Destreza; impede movimento de inimigos e pune ataques a aliados.|atr:FOR/DES
Tocado pelas Sombras|geral|Nível 4|+1 Inteligência, Sabedoria ou Carisma; Invisibilidade e uma magia de ilusão ou necromancia.|atr:INT/SAB/CAR
Atirador de Elite|geral|Nível 4|+1 Destreza; ignora cobertura e ataca em longo alcance sem desvantagem.|atr:DES
Mestre em Escudos|geral|Nível 4|+1 Força; empurra com escudo e protege de efeitos de área.|atr:FOR
Perito|geral|Nível 4|+1 em qualquer atributo; proficiência em uma perícia e Expertise em outra.|atr:FOR/DES/CON/INT/SAB/CAR
Furtivo|geral|Nível 4|+1 Destreza; esconde-se mais facilmente e ataca de longe sem se revelar.|atr:DES
Talhador|geral|Nível 4|+1 Força ou Destreza; reduz o deslocamento do alvo ao causar dano cortante.|atr:FOR/DES
Veloz|geral|Nível 4|+1 Destreza; +3 m de deslocamento e ignora terreno difícil ao correr.|atr:DES,vel:3
Atirador de Magias|geral|Nível 4|+1 Inteligência, Sabedoria ou Carisma; magias de ataque ganham alcance e ignoram cobertura.|atr:INT/SAB/CAR
Telecinético|geral|Nível 4|+1 Inteligência, Sabedoria ou Carisma; Mão Mágica melhorada e empurra criaturas.|atr:INT/SAB/CAR
Telepático|geral|Nível 4|+1 Inteligência, Sabedoria ou Carisma; telepatia e Detectar Pensamentos.|atr:INT/SAB/CAR
Robusto|geral|Nível 4|PV máximos aumentam em 2 por nível.|pv:2
Conjurador de Guerra|geral|Nível 4|+1 Inteligência, Sabedoria ou Carisma; vantagem em concentração e magia como ataque de oportunidade.|atr:INT/SAB/CAR
Especialista em Armas|geral|Nível 4|+1 Força ou Destreza; maestria com uma arma adicional.|atr:FOR/DES
Arquearia|estilo||+2 em ataques à distância com armas.|
Combate às Cegas|estilo||Visão às cegas de 3 m.|
Defesa|estilo||+1 de CA enquanto usa armadura.|ca:1
Duelismo|estilo||+2 de dano com uma arma de uma mão e nada na outra.|
Combate com Armas Grandes|estilo||Trata 1 e 2 em dados de dano como 3.|
Interceptação|estilo||Reação para reduzir o dano a um aliado.|
Proteção|estilo||Reação para impor desvantagem a um ataque a aliado.|
Combate com Armas de Arremesso|estilo||Saca arma de arremesso e +2 no dano.|
Combate com Duas Armas|estilo||Soma o modificador ao dano da segunda arma.|
Combate Desarmado|estilo||Dano desarmado maior e agarra com dano.|
Guerreiro Druídico|estilo||Dois truques de druida.|
Guerreiro Abençoado|estilo||Dois truques de clérigo.|
Dádiva do Combate Épico|dadiva|Nível 19|+1 atributo (máx. 30); transforma um erro em acerto uma vez por turno.|atr:FOR/DES/CON/INT/SAB/CAR
Dádiva de Viagem Dimensional|dadiva|Nível 19|+1 atributo; teleporte após ataque ou conjuração.|atr:FOR/DES/CON/INT/SAB/CAR
Dádiva do Destino|dadiva|Nível 19|+1 atributo; soma ou subtrai 2d4 de um teste.|atr:FOR/DES/CON/INT/SAB/CAR
Dádiva da Fortitude|dadiva|Nível 19|+1 atributo; +40 PV máximos.|atr:FOR/DES/CON/INT/SAB/CAR,pvfixo:40
Dádiva da Ofensiva Irresistível|dadiva|Nível 19|+1 atributo; ignora resistência a dano.|atr:FOR/DES/CON/INT/SAB/CAR
Dádiva da Recuperação|dadiva|Nível 19|+1 atributo; cura de si mesmo em dados d10.|atr:FOR/DES/CON/INT/SAB/CAR
Dádiva da Perícia|dadiva|Nível 19|+1 atributo; proficiência em todas as perícias.|atr:FOR/DES/CON/INT/SAB/CAR,todasPericias
Dádiva da Velocidade|dadiva|Nível 19|+1 atributo; +9 m de deslocamento e Esquiva automática.|atr:FOR/DES/CON/INT/SAB/CAR,vel:9
Dádiva da Recordação de Magia|dadiva|Nível 19|+1 atributo; conjura sem gastar espaço.|atr:INT/SAB/CAR
Dádiva do Espírito Noturno|dadiva|Nível 19|+1 atributo; invisível na penumbra.|atr:FOR/DES/CON/INT/SAB/CAR
Dádiva da Visão Verdadeira|dadiva|Nível 19|+1 atributo; visão verdadeira 18 m.|atr:FOR/DES/CON/INT/SAB/CAR
`);
  const ESPECIES = {
    "Aasimar": { esc: "Médio ou Pequeno", v: "Visão no escuro 18 m", t: [["Resistência Celestial", "Resistência a dano necrótico e radiante."], ["Mãos Curativas", "Ação: cura PB d4 PV; PB usos por descanso longo."], ["Luz Portadora", "Conhece o truque Luz."], ["Revelação Celestial", "Nível 3: transformação (asas, aura ou brilho) por 1 minuto."]], res: ["Necrótico", "Radiante"] },
    "Draconato": { esc: "Médio", v: "Visão no escuro 18 m", t: [["Ancestral Dracônico", "Escolha um tipo de dragão que define dano e resistência."], ["Sopro de Dragão", "Exalação de dano em cone ou linha; PB usos por descanso longo."], ["Resistência a Dano", "Resistência ao tipo do ancestral."], ["Voo Dracônico", "Nível 5: asas espectrais por 10 minutos."]], res: [] },
    "Anão": { esc: "Médio", v: "Visão no escuro 36 m", t: [["Resiliência Anã", "Resistência a veneno; vantagem contra envenenado."], ["Robustez Anã", "+1 PV máximo por nível."], ["Perícia com Pedras", "Sentido de vibração em pedra por um tempo."]], res: ["Veneno"], pv: 1 },
    "Elfo": { esc: "Médio", v: "Visão no escuro 18 m", t: [["Ancestrais Feéricos", "Vantagem contra enfeitiçado."], ["Sentidos Aguçados", "Proficiência em Intuição, Percepção ou Sobrevivência."], ["Transe", "Descanso longo em 4 horas, sem dormir."], ["Linhagem Élfica", "Alto, Drow ou Silvestre: magias e visão ou deslocamento."]], res: [], pericia: ["Intuição", "Percepção", "Sobrevivência"] },
    "Gnomo": { esc: "Pequeno", v: "Visão no escuro 18 m", t: [["Astúcia Gnômica", "Vantagem em salvaguardas de INT, SAB e CAR."], ["Linhagem Gnômica", "Gnomo das Rochas ou da Floresta: truques e magias."]], res: [] },
    "Golias": { esc: "Médio", v: "", t: [["Ancestral Gigante", "Benefício sobrenatural de um gigante; PB usos por descanso longo."], ["Forma Grande", "Nível 5: fica Grande por 10 minutos."], ["Constituição Poderosa", "Vantagem para sair de agarrado; carrega mais."]], res: [] },
    "Halfling": { esc: "Pequeno", v: "", t: [["Sortudo", "Rerrola 1 natural em d20."], ["Corajoso", "Vantagem contra amedrontado."], ["Agilidade Halfling", "Atravessa o espaço de criaturas maiores."], ["Furtividade Natural", "Esconde-se atrás de criaturas maiores."]], res: [] },
    "Humano": { esc: "Médio ou Pequeno", v: "", t: [["Engenhoso", "Inspiração Heroica ao fim de um descanso longo."], ["Habilidoso", "Proficiência em uma perícia à escolha."], ["Versátil", "Recebe um talento de origem."]], res: [], pericia: ["*"] },
    "Orc": { esc: "Médio", v: "Visão no escuro 36 m", t: [["Surto de Adrenalina", "Ação bônus: Correr e PV temporários; PB usos."], ["Resistência Implacável", "Cai a 1 PV em vez de 0 uma vez por descanso longo."]], res: [] },
    "Tiefling": { esc: "Médio ou Pequeno", v: "Visão no escuro 18 m", t: [["Legado Ínfero", "Abissal, Ctônico ou Infernal: resistência e magias."], ["Presença Ultramundana", "Conhece o truque Taumaturgia."]], res: [] }
  };
  window.TALENTOS = TALENTOS;
  window.ESPECIES_FICHA = ESPECIES;
})();
