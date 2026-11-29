(function() {
  const P = (txt) => txt.trim().split(/\n/).map((l) => {
    const p = l.split("|");
    return { l: +p[0], n: p[1].trim(), d: (p[2] || "").trim() };
  });
  const ASI_L = "Aumento de Atributo|Aumente atributos em até 2 pontos ou escolha um talento.";
  const DADIVA = "Dádiva Épica|Escolha uma Dádiva Épica ou outro talento para o qual você qualifique.";
  const C = {};
  const S = (n, txt) => ({ n, f: P(txt) });

  C["Bárbaro"] = { f: P(`
1|Fúria|Ação bônus: resistência a dano contundente, cortante e perfurante, bônus de dano com Força e vantagem em testes e salvaguardas de Força.
1|Defesa sem Armadura|Sem armadura, CA = 10 + Destreza + Constituição (escudo permitido).
1|Maestria com Armas|Use a propriedade de maestria de armas escolhidas.
2|Sentido de Perigo|Vantagem em salvaguardas de Destreza contra efeitos que você possa ver.
2|Ataque Descuidado|Vantagem nos seus ataques de Força, mas ataques contra você também têm vantagem.
3|Subclasse|Escolha uma trilha bárbara.
3|Conhecimento Primal|Proficiência extra em uma perícia de classe; use Força em certos testes enquanto em fúria.
4|${ASI_L}
5|Ataque Extra|Ataca duas vezes ao usar a ação de Atacar.
5|Movimento Rápido|+3 m de deslocamento sem armadura pesada.
6|Subclasse|Característica da trilha.
7|Instinto Selvagem|Vantagem na iniciativa; pode entrar em fúria ao rolar iniciativa.
7|Fúria Instintiva|Fúria pode começar ao jogar iniciativa.
8|${ASI_L}
9|Golpe Brutal|Abre mão de vantagem do Ataque Descuidado para +1d10 de dano e efeito extra.
10|Subclasse|Característica da trilha.
11|Fúria Implacável|Ao cair a 0 PV em fúria, teste de Constituição para ficar com PV.
12|${ASI_L}
13|Golpe Brutal Aprimorado|Mais opções de efeito para o Golpe Brutal.
14|Subclasse|Característica da trilha.
15|Fúria Persistente|Recupera todos os usos da fúria ao rolar iniciativa; a fúria dura mais.
16|${ASI_L}
17|Golpe Brutal Aprimorado|Golpe Brutal com 2d10 e dois efeitos.
18|Poder Indomável|Se o total de um teste de Força for menor que seu valor, usa o valor.
19|${DADIVA}
20|Campeão Primal|Força e Constituição +4 (máximo 25).
`), sub: [
    S("Trilha do Berserker", `
3|Frenesi|Primeiro ataque do turno em fúria causa dano extra.
6|Fúria Irracional|Imune a enfeitiçado e amedrontado enquanto em fúria.
10|Retaliação|Reação: ataque corpo a corpo contra quem o feriu.
14|Presença Intimidante|Amedronta criaturas num raio ao usar ação bônus.
`), S("Trilha do Coração Selvagem", `
3|Fúria dos Ermos|Escolhe um espírito animal (Urso, Águia, Lobo) a cada fúria.
3|Falar com Animais|Conjura Falar com Animais como ritual.
6|Aspecto dos Ermos|Benefício passivo de um animal (Coruja, Pantera, Salmão).
10|Falar com a Natureza|Conjura Comunhão com a Natureza como ritual.
14|Poder dos Ermos|Escolhe uma segunda característica de espírito animal.
`), S("Trilha da Árvore do Mundo", `
3|Vitalidade da Árvore|PV temporários ao entrar em fúria e a cada turno.
6|Ramos da Árvore|Reação: puxa uma criatura para perto de você.
10|Raízes Esmagadoras|Aumenta o alcance de armas pesadas e empurra inimigos.
14|Viajar pela Árvore|Teletransporte curto; pode levar aliados.
`), S("Trilha do Fanático", `
3|Fúria Divina|Dano extra radiante ou necrótico no primeiro acerto do turno.
3|Guerreiro dos Deuses|Reserva de dados para se curar como ação bônus.
6|Foco Fanático|Rerrola uma salvaguarda falha durante a fúria.
10|Presença Zelosa|Concede vantagem a aliados em ataques e salvaguardas.
14|Fúria dos Deuses|Forma divina: voo, resistências e retorno da morte.
`)] };

  C["Bardo"] = { f: P(`
1|Inspiração de Bardo|Ação bônus: concede um dado a um aliado para somar a um teste, ataque ou salvaguarda.
1|Conjuração|Magias de bardo usando Carisma.
2|Especialista|Expertise em duas perícias.
2|Pau pra Toda Obra|Soma metade do bônus de proficiência em testes sem proficiência.
3|Subclasse|Escolha um colégio bárdico.
4|${ASI_L}
5|Fonte de Inspiração|Recupera Inspiração de Bardo em descanso curto; dado d8.
6|Subclasse|Característica do colégio.
7|Contrafeitiço|Reação para dar vantagem contra amedrontado ou enfeitiçado.
8|${ASI_L}
9|Especialista|Expertise em mais duas perícias.
10|Segredos Mágicos|Aprende magias de qualquer lista de classe.
12|${ASI_L}
14|Subclasse|Característica do colégio.
16|${ASI_L}
18|Inspiração Superior|Recupera usos ao rolar iniciativa sem nenhum.
19|${DADIVA}
20|Palavras de Criação|Conhece Palavra de Poder Curar e Matar.
`), sub: [
    S("Colégio da Dança", `
3|Passos Deslumbrantes|Defesa sem armadura bárdica e golpes desarmados melhorados.
6|Movimento Inspirador|Move-se e permite a um aliado se mover sem provocar.
6|Passos Sincronizados|Compartilha a iniciativa com aliados.
14|Esquiva Líder|Compartilha o efeito de Evasão com aliados.
`), S("Colégio do Glamour", `
3|Magia Enfeitiçante|Dá enfeitiçar ou amedrontar ao conjurar certas magias.
3|Manto de Inspiração|Concede PV temporários e movimento a aliados.
6|Manto de Majestade|Conjura Comando como ação bônus.
14|Majestade Inquebrável|Aura que impede ataques contra você.
`), S("Colégio do Conhecimento", `
3|Proficiências Bônus|Três perícias adicionais.
3|Palavras Cortantes|Reação para reduzir o resultado de uma criatura.
6|Descobertas Mágicas|Aprende duas magias de qualquer lista.
14|Perícia Incomparável|Soma Inspiração de Bardo a seus próprios testes.
`), S("Colégio da Bravura", `
3|Inspiração em Combate|Aliados somam o dado ao dano ou à CA.
3|Treinamento Marcial|Armas marciais e armaduras médias; usa arma como foco.
6|Ataque Extra|Ataca duas vezes com a ação de Atacar.
14|Magia de Batalha|Ataque com arma após conjurar magia de ação.
`)] };

  C["Bruxo"] = { f: P(`
1|Invocações Místicas|Aprende invocações que concedem poderes permanentes.
1|Magia de Pacto|Espaços de magia que se recuperam em descanso curto.
2|Astúcia Mágica|Recupera espaços de magia de pacto em um minuto de ritual.
3|Subclasse|Escolha um patrono.
4|${ASI_L}
5|Invocação|Aprende mais invocações.
6|Subclasse|Característica do patrono.
7|Invocação|Aprende mais invocações.
8|${ASI_L}
9|Contato com o Patrono|Conjura Contato com Outro Plano com sucesso automático.
10|Subclasse|Característica do patrono.
11|Arcana Mística (6º)|Magia de 6º círculo conjurada uma vez por descanso longo.
12|${ASI_L}
13|Arcana Mística (7º)|Magia de 7º círculo conjurada uma vez por descanso longo.
14|Subclasse|Característica do patrono.
15|Arcana Mística (8º)|Magia de 8º círculo conjurada uma vez por descanso longo.
16|${ASI_L}
17|Arcana Mística (9º)|Magia de 9º círculo conjurada uma vez por descanso longo.
18|Invocação|Aprende mais invocações.
19|${DADIVA}
20|Mestre Místico|Recupera todos os espaços de pacto com um ritual.
`), sub: [
    S("Patrono Arquifada", `
3|Passos Feéricos|Teletransporte curto com efeito extra.
6|Fuga Nebulosa|Reação para sumir após sofrer dano.
10|Defesas Fascinantes|Resistência a enfeitiçado e reflete o efeito.
14|Magia Cativante|Dá enfeitiçar ou amedrontar ao conjurar magias.
`), S("Patrono Celestial", `
3|Luz Curativa|Reserva de dados d6 para curar aliados.
6|Alma Radiante|Resistência radiante e dano radiante extra.
10|Resiliência Celestial|PV temporários após descansar.
14|Vingança Calcinante|Cura e causa dano radiante ao cair a 0 PV.
`), S("Patrono Ínfero", `
3|Bênção do Sombrio|PV temporários ao reduzir criatura a 0 PV.
6|Sorte do Sombrio|Soma 1d10 a um teste ou salvaguarda.
10|Resiliência Ínfera|Resistência a um tipo de dano à escolha.
14|Arremessar pelo Inferno|Manda o alvo ao inferno e causa dano psíquico.
`), S("Patrono Grande Antigo", `
3|Magias Psíquicas|Dano psíquico e comunicação telepática.
6|Combatente Clarividente|Ataque com visão arcana em combate.
10|Maldição Mística|Maldição que cresce com o dano psíquico.
14|Criar Servo|Escraviza humanoide com Dominar.
`)] };

  C["Clérigo"] = { f: P(`
1|Conjuração|Magias de clérigo usando Sabedoria.
1|Ordem Divina|Escolha Protetor ou Taumaturgo.
2|Canalizar Divindade|Expulsar Mortos-vivos e Fagulha Divina.
3|Subclasse|Escolha um domínio.
4|${ASI_L}
5|Destruir Mortos-vivos|Expulsar Mortos-vivos causa dano radiante.
7|Golpes Abençoados|Dano extra radiante ou necrótico em armas e truques.
8|${ASI_L}
10|Intervenção Divina|Pede intervenção a uma divindade (uma vez por descanso longo).
12|${ASI_L}
14|Destruir Mortos-vivos Aprimorado|Maior dano ao expulsar mortos-vivos.
16|${ASI_L}
19|${DADIVA}
20|Grande Intervenção Divina|Intervenção Divina pode conjurar Desejo.
`), sub: [
    S("Domínio da Vida", `
3|Discípulo da Vida|Magias de cura recuperam PV extras.
3|Preservar a Vida|Canalizar Divindade restaura PV a aliados feridos.
6|Curandeiro Abençoado|Você também se cura ao curar outros.
17|Cura Suprema|Dados de cura sempre no máximo.
`), S("Domínio da Luz", `
3|Radiância do Amanhecer|Dano radiante em área ao canalizar divindade.
3|Clarão de Proteção|Reação para impor desvantagem a atacante.
6|Clarão de Proteção Aprimorado|Também protege aliados.
17|Coroa de Luz|Emana luz que dá desvantagem às salvaguardas de inimigos.
`), S("Domínio da Trapaça", `
3|Bênção do Trapaceiro|Concede vantagem em Furtividade a uma criatura.
3|Invocar Duplicidade|Cria uma ilusão de você.
6|Transposição do Trapaceiro|Troca de lugar com a ilusão.
17|Duplicidade Aprimorada|Mais ilusões e efeitos.
`), S("Domínio da Guerra", `
3|Golpe Guiado|Canalizar Divindade: +10 em uma jogada de ataque.
3|Sacerdote de Guerra|Ataque extra como ação bônus.
6|Bênção do Deus da Guerra|Reação: concede +10 em um ataque de aliado.
17|Avatar da Batalha|Resistência a dano de armas não mágicas.
`)] };

  C["Druida"] = { f: P(`
1|Conjuração|Magias de druida usando Sabedoria.
1|Druídico|Idioma secreto dos druidas.
1|Ordem Primal|Escolha Protetor ou Mago.
2|Forma Selvagem|Assume forma de besta como ação bônus.
2|Companheiro Selvagem|Gasta uso de Forma Selvagem para invocar um familiar.
3|Subclasse|Escolha um círculo.
4|${ASI_L}
5|Ressurgência Selvagem|Troca espaço de magia por uso de Forma Selvagem e vice-versa.
7|Fúria Elemental|Dano extra de ataques ou conjuração potente.
8|${ASI_L}
12|${ASI_L}
15|Fúria Elemental Aprimorada|Dano maior; alcance maior.
16|${ASI_L}
18|Magias Bestiais|Conjura magias durante Forma Selvagem.
19|${DADIVA}
20|Arquidruida|Forma Selvagem ilimitada e recuperação de uso.
`), sub: [
    S("Círculo da Terra", `
3|Auxílio da Terra|Recupera espaços de magia em descanso curto.
3|Magias do Círculo|Magias adicionais conforme a paisagem.
6|Recuperação Natural|Conjura uma magia sem gastar espaço.
10|Proteção da Natureza|Imune a veneno e a seres feéricos hostis.
14|Santuário da Natureza|Bestas e plantas hesitam em atacar você.
`), S("Círculo da Lua", `
3|Formas do Círculo|Forma Selvagem mais forte e mais cura.
3|Magias do Círculo da Lua|Magias adicionais.
6|Formas do Círculo Aprimoradas|Ataques causam dano radiante.
10|Passo Lunar|Teletransporte curto com vantagem.
14|Forma Lunar|Forma Selvagem muito poderosa.
`), S("Círculo do Mar", `
3|Fúria do Mar|Emana ondas que causam dano e empurram.
6|Afinidade Aquática|Natação e respiração na água.
10|Nascido da Tempestade|Voo e resistências a trovejante e relâmpago.
14|Dádiva Oceânica|Compartilha a Fúria do Mar com aliados.
`), S("Círculo das Estrelas", `
3|Mapa Estelar|Ferramenta de guia estelar com magias grátis.
3|Forma Estelar|Constelação Arqueiro, Cálice ou Dragão.
6|Presságio Cósmico|Rerrola dados com augúrio.
10|Constelações Cintilantes|Formas estelares aprimoradas.
14|Cheio de Estrelas|Resistência a dano contundente, cortante e perfurante.
`)] };

  C["Feiticeiro"] = { f: P(`
1|Conjuração|Magias de feiticeiro usando Carisma.
1|Feitiçaria Inata|Intensifica magias por um minuto.
2|Fonte de Magia|Pontos de feitiçaria que viram espaços de magia.
2|Metamagia|Altera magias com pontos de feitiçaria.
3|Subclasse|Escolha uma origem feiticeira.
4|${ASI_L}
5|Restauração Feiticeira|Recupera pontos de feitiçaria em descanso curto.
6|Subclasse|Característica da origem.
7|Feitiçaria Encarnada|Usa Feitiçaria Inata duas vezes; metamagia reduzida.
8|${ASI_L}
10|Metamagia|Aprende duas opções a mais.
12|${ASI_L}
14|Subclasse|Característica da origem.
16|${ASI_L}
17|Metamagia|Aprende duas opções a mais.
18|Subclasse|Característica da origem.
19|${DADIVA}
20|Apoteose Arcana|Metamagia sem custo uma vez por turno.
`), sub: [
    S("Feitiçaria Aberrante", `
3|Fala Telepática|Telepatia com uma criatura próxima.
3|Magias Psiônicas|Magias adicionais sempre preparadas.
6|Feitiçaria Psiônica|Conjura magias psiônicas com pontos de feitiçaria.
6|Defesas Psíquicas|Resistência a dano psíquico e vantagem contra enfeitiçar.
14|Revelação em Carne|Transforma o corpo com pontos de feitiçaria.
18|Implosão Distorcida|Teletransporta e causa dano em área.
`), S("Feitiçaria Mecânica", `
3|Restaurar o Equilíbrio|Anula vantagem ou desvantagem de uma jogada.
3|Magias Mecânicas|Magias adicionais sempre preparadas.
6|Bastião da Lei|Cria barreira que absorve dano.
14|Transe da Ordem|Resultados de d20 não menores que 10.
18|Cavalgada Mecânica|Restaura ordem: cura e termina efeitos.
`), S("Feitiçaria Dracônica", `
3|Resiliência Dracônica|+3 PV máximo mais +1 por nível; CA 10 + Destreza + Carisma sem armadura.
3|Magias Dracônicas|Magias adicionais.
6|Afinidade Elemental|Resistência e dano extra de um tipo.
14|Asas de Dragão|Voo como ação bônus.
18|Companheiro Dracônico|Conjura Invocar Dragão uma vez gratuita.
`), S("Feitiçaria Selvagem", `
3|Surto de Magia Selvagem|Efeito aleatório ao conjurar.
3|Marés do Caos|Vantagem em uma jogada; recupera ao surto.
6|Distorcer a Sorte|Dá vantagem ou desvantagem a uma criatura.
14|Caos Controlado|Rola duas vezes na tabela e escolhe.
18|Surto Domado|Escolhe efeito do surto.
`)] };

  C["Guardião"] = { f: P(`
1|Conjuração|Magias de guardião usando Sabedoria.
1|Inimigo Favorito|Marca do Caçador sempre preparada, usos gratuitos.
1|Maestria com Armas|Use a propriedade de maestria de armas escolhidas.
2|Explorador Hábil|Expertise em uma perícia e dois idiomas.
2|Estilo de Luta|Recebe um talento de Estilo de Luta.
3|Subclasse|Escolha uma conclave.
4|${ASI_L}
5|Ataque Extra|Ataca duas vezes ao usar a ação de Atacar.
6|Vagar|+3 m de deslocamento, escalada e natação.
7|Subclasse|Característica da subclasse.
8|${ASI_L}
9|Especialista|Expertise em duas perícias.
10|Incansável|PV temporários e reduz exaustão.
11|Subclasse|Característica da subclasse.
12|${ASI_L}
13|Caçador Implacável|Dano extra de Marca do Caçador.
14|Véu da Natureza|Ação bônus para ficar invisível brevemente.
15|Subclasse|Característica da subclasse.
16|${ASI_L}
17|Predador Preciso|Vantagem contra alvo marcado.
18|Sentidos Selvagens|Percebe invisíveis e vê no escuro.
19|${DADIVA}
20|Matador de Inimigos|Soma d10 ao dano ou ataque contra alvo marcado.
`), sub: [
    S("Mestre das Feras", `
3|Companheiro Primal|Convoca uma fera companheira.
7|Treinamento Excepcional|A fera ataca como sua ação bônus.
11|Fúria Bestial|Fera ataca duas vezes.
15|Compartilhar Magias|Suas magias afetam a fera.
`), S("Andarilho Feérico", `
3|Golpes Terríveis|Dano psíquico extra uma vez por turno.
3|Glamour de Outro Mundo|Soma Sabedoria a testes de Carisma.
7|Reviravolta Sedutora|Reação: redireciona enfeitiçar ou amedrontar.
11|Reforços Feéricos|Invoca uma criatura feérica.
15|Andarilho Nebuloso|Teletransporte com aliados.
`), S("Perseguidor das Sombras", `
3|Visão Umbral|Visão no escuro ampliada e invisibilidade no escuro.
3|Emboscador Sinistro|Bônus à iniciativa e ataque extra no primeiro turno.
7|Mente de Ferro|Proficiência em salvaguardas de Sabedoria.
11|Rajada do Perseguidor|Ataque extra ao errar.
15|Esquiva Sombria|Reação: impõe desvantagem ao atacante.
`), S("Caçador", `
3|Conhecimento do Caçador|Detecta resistências e vulnerabilidades da presa.
3|Presa do Caçador|Colosso Assassino ou Destruidor de Hordas.
7|Táticas Defensivas|Escapar de Múltiplos Ataques ou Defesa contra Ataque.
11|Presa Superior do Caçador|Dano extra em segundo alvo.
15|Defesa Superior do Caçador|Resistência a um tipo de dano.
`)] };

  C["Guerreiro"] = { f: P(`
1|Estilo de Luta|Recebe um talento de Estilo de Luta.
1|Retomar o Fôlego|Ação bônus: cura 1d10 + nível de guerreiro.
1|Maestria com Armas|Use a propriedade de maestria de três tipos de armas.
2|Surto de Ação|Uma ação extra, exceto Magia, uma vez por descanso.
2|Mente Tática|Usa Retomar o Fôlego para ajudar num teste falho.
3|Subclasse|Escolha um arquétipo marcial.
4|${ASI_L}
5|Ataque Extra|Ataca duas vezes ao usar a ação de Atacar.
5|Mudança Tática|Move metade do deslocamento ao usar Retomar o Fôlego.
6|${ASI_L}
7|Subclasse|Característica do arquétipo.
8|${ASI_L}
9|Indomável|Rerrola uma salvaguarda falha com bônus igual ao nível.
9|Mestre Tático|Troca a maestria por Empurrar, Esgotar ou Lentidão.
10|Subclasse|Característica do arquétipo.
11|Dois Ataques Extras|Ataca três vezes ao usar a ação de Atacar.
12|${ASI_L}
13|Ataques Estudados|Vantagem no próximo ataque após errar.
14|${ASI_L}
15|Subclasse|Característica do arquétipo.
16|${ASI_L}
17|Surto de Ação (2 usos)|Dois usos de Surto de Ação antes de descansar.
18|Subclasse|Característica do arquétipo.
19|${DADIVA}
20|Três Ataques Extras|Ataca quatro vezes ao usar a ação de Atacar.
`), sub: [
    S("Mestre de Batalha", `
3|Superioridade em Combate|Dados de superioridade e manobras.
3|Estudante da Guerra|Proficiência com uma ferramenta de artesão e uma perícia.
7|Conheça seu Inimigo|Avalia resistências de uma criatura.
10|Superioridade em Combate Aprimorada|Dados de superioridade d10.
15|Implacável|Recupera um dado ao rolar iniciativa sem dados.
18|Superioridade em Combate Suprema|Dados d12.
`), S("Campeão", `
3|Crítico Aprimorado|Acerto crítico com 19 ou 20.
3|Atleta Notável|Vantagem em iniciativa e Atletismo; movimento após crítico.
7|Estilo de Luta Adicional|Recebe outro talento de Estilo de Luta.
10|Guerreiro Heroico|Ganha Inspiração Heroica no início do turno em combate.
15|Crítico Superior|Acerto crítico com 18 a 20.
18|Sobrevivente|Vantagem em salvaguardas contra a morte e cura ao ficar ferido.
`), S("Cavaleiro Místico", `
3|Conjuração|Magias de mago (principalmente abjuração e evocação).
3|Vínculo de Guerra|Vincula armas e as convoca.
7|Magia de Guerra|Ataque com arma após truque ou magia.
10|Golpe Místico|Acertos impõem desvantagem em salvaguardas.
15|Carga Arcana|Teletransporta ao usar Surto de Ação.
18|Magia de Guerra Aprimorada|Ataque após magia de qualquer círculo.
`), S("Guerreiro Psíquico", `
3|Poder Psiônico|Dados psiônicos para dano, proteção e salto.
7|Adepto Telecinético|Voo e investida telecinética.
10|Mente Guardada|Resistência a dano psíquico; encerra enfeitiçar.
15|Baluarte de Força|Cria escudo de força para aliados.
18|Mestre Telecinético|Conjura Telecinese sem espaço de magia.
`)] };

  C["Ladino"] = { f: P(`
1|Especialista|Expertise em duas perícias.
1|Ataque Furtivo|Dano extra 1d6 a cada dois níveis quando tem vantagem ou aliado ao lado.
1|Gíria dos Ladrões|Idioma secreto dos ladrões.
1|Maestria com Armas|Use a propriedade de maestria de duas armas.
2|Ação Astuta|Ação bônus para Correr, Desengajar ou Esconder.
3|Subclasse|Escolha um arquétipo.
3|Mira Firme|Ação bônus para ganhar vantagem se não se moveu.
4|${ASI_L}
5|Golpe Astuto|Troca dados do Ataque Furtivo por efeitos.
5|Esquiva Sobrenatural|Reação: reduz à metade o dano de um ataque.
6|Especialista|Expertise em mais duas perícias.
7|Evasão|Salvaguarda de Destreza: dano zero ou metade.
7|Talento Confiável|Proficiência nunca rola menos que 10.
8|${ASI_L}
9|Subclasse|Característica do arquétipo.
10|${ASI_L}
11|Golpe Astuto Aprimorado|Pode usar dois efeitos de Golpe Astuto.
12|${ASI_L}
13|Subclasse|Característica do arquétipo.
14|Golpes Traiçoeiros|Efeitos de Golpe Astuto adicionais.
15|Mente Escorregadia|Proficiência em salvaguardas de Sabedoria e Carisma.
16|${ASI_L}
17|Subclasse|Característica do arquétipo.
18|Elusivo|Ninguém tem vantagem contra você.
19|${DADIVA}
20|Golpe de Sorte|Transforma um erro em acerto ou o resultado em 20.
`), sub: [
    S("Trapaceiro Arcano", `
3|Conjuração|Magias de mago (encantamento e ilusão).
3|Prestidigitação da Mão Mágica|Mão Mágica invisível que furta e usa ferramentas.
9|Emboscada Mágica|Desvantagem nas salvaguardas contra magias de furtividade.
13|Trapaceiro Versátil|Mão Mágica dá vantagem a ataques.
17|Ladrão de Magias|Rouba uma magia conjurada contra você.
`), S("Assassino", `
3|Assassinar|Vantagem na iniciativa e crítico garantido contra surpresos.
3|Ferramentas de Assassino|Kit de disfarce e de veneno.
9|Especialista em Infiltração|Cria identidades falsas.
13|Armas Envenenadas|Veneno com mais dano.
17|Golpe Mortal|Dano dobrado no primeiro turno.
`), S("Lâmina da Alma", `
3|Poder Psiônico|Dados psiônicos para melhorar perícias e ataques.
3|Lâminas Psíquicas|Armas psíquicas de ataque.
9|Lâminas da Alma|Teletransporte e ataque certeiro.
13|Véu Psíquico|Invisibilidade psíquica.
17|Despedaçar Mente|Atordoa alvos com dano psíquico.
`), S("Ladrão", `
3|Mãos Rápidas|Usa ação bônus para Prestidigitação e usar objeto.
3|Trabalho nos Telhados|Escalada e saltos melhores.
9|Furtividade Suprema|Ataque Furtivo em movimento.
13|Usar Dispositivo Mágico|Usa itens mágicos sem requisitos.
17|Reflexos do Ladrão|Dois turnos na primeira rodada.
`)] };

  C["Mago"] = { f: P(`
1|Conjuração|Magias de mago usando Inteligência e grimório.
1|Recuperação Arcana|Recupera espaços de magia em descanso curto.
1|Adepto de Rituais|Conjura rituais do grimório.
2|Erudito|Expertise em uma perícia de conhecimento.
3|Subclasse|Escolha uma tradição arcana.
4|${ASI_L}
5|Memorizar Magia|Troca uma magia preparada em descanso curto.
6|Subclasse|Característica da tradição.
8|${ASI_L}
10|Subclasse|Característica da tradição.
12|${ASI_L}
14|Subclasse|Característica da tradição.
16|${ASI_L}
18|Maestria de Magia|Conjura uma magia de 1º e uma de 2º círculo sem gastar espaço.
19|${DADIVA}
20|Magias Assinatura|Duas magias de 3º círculo conjuradas sem espaço.
`), sub: [
    S("Abjurador", `
3|Estudioso de Abjuração|Copia magias de abjuração mais barato.
3|Proteção Arcana|Barreira que absorve dano.
6|Proteção Projetada|Estende a proteção a aliados.
10|Quebra-Magias|Dissipar e Contrafeitiço mais fáceis.
14|Resistência a Magias|Vantagem contra magias e resistência.
`), S("Adivinhador", `
3|Estudioso de Adivinhação|Copia magias de adivinhação mais barato.
3|Prodígio|Dois dados de prodígio por descanso para trocar resultados.
6|Adivinhação Especialista|Recupera espaço ao conjurar adivinhação.
10|Terceiro Olho|Visão adicional ativada por descanso.
14|Prodígio Maior|Três dados de prodígio.
`), S("Evocador", `
3|Estudioso de Evocação|Copia magias de evocação mais barato.
3|Truque Potente|Truques causam dano mesmo se salvaguarda sucedida.
6|Esculpir Magias|Protege aliados em magias de evocação.
10|Evocação Fortalecida|Soma Inteligência ao dano.
14|Sobrecarga|Dano máximo em magia de evocação.
`), S("Ilusionista", `
3|Estudioso de Ilusão|Copia magias de ilusão mais barato.
3|Ilusões Aprimoradas|Mais controle sobre ilusões.
6|Criaturas Fantasmagóricas|Convoca bestas ou fadas fantasmagóricas.
10|Eu Ilusório|Reação: faz um ataque errar.
14|Realidade Ilusória|Torna parte de uma ilusão real.
`)] };

  C["Monge"] = { f: P(`
1|Artes Marciais|Dado de artes marciais e ataque desarmado ágil.
1|Defesa sem Armadura|Sem armadura, CA = 10 + Destreza + Sabedoria.
2|Foco do Monge|Pontos de Foco para Rajada de Golpes, Defesa Paciente e Passo do Vento.
2|Movimento sem Armadura|+3 m de deslocamento sem armadura.
2|Metabolismo Incomum|Recupera Pontos de Foco e cura ao rolar iniciativa.
3|Subclasse|Escolha uma tradição monástica.
3|Defletir Ataques|Reação para reduzir dano de ataque à distância ou corpo a corpo.
4|${ASI_L}
4|Queda Lenta|Reação para reduzir dano de queda.
5|Ataque Extra|Ataca duas vezes ao usar a ação de Atacar.
5|Golpe Atordoante|Gasta 1 Ponto de Foco para atordoar o alvo.
6|Golpes Reforçados|Ataques desarmados contam como mágicos.
6|Subclasse|Característica da tradição.
7|Evasão|Salvaguarda de Destreza: dano zero ou metade.
8|${ASI_L}
9|Movimento Acrobático|Anda sobre superfícies verticais e líquidos.
10|Autorrestauração|Remove condições no fim do turno.
10|Movimento sem Armadura Aprimorado|+4,5 m, depois +6 m.
11|Subclasse|Característica da tradição.
12|${ASI_L}
13|Defletir Energia|Defletir Ataques funciona contra qualquer dano.
14|Sobrevivente Disciplinado|Proficiência em todas as salvaguardas.
15|Foco Perfeito|Recupera Pontos de Foco ao rolar iniciativa.
16|${ASI_L}
17|Subclasse|Característica da tradição.
18|Defesa Superior|Resistência a quase todo dano ao gastar foco.
19|${DADIVA}
20|Corpo e Mente|Destreza e Sabedoria +4 (máximo 25).
`), sub: [
    S("Guerreiro da Misericórdia", `
3|Mão da Cura|Cura ao gastar Ponto de Foco.
3|Mão do Dano|Causa dano necrótico extra em ataques.
3|Implementos da Misericórdia|Perícias e máscara.
6|Toque do Médico|Remove condições com a Mão da Cura.
11|Rajada de Cura e Dano|Troca golpes por cura ou dano.
17|Mão da Misericórdia Suprema|Revive uma criatura recém-morta.
`), S("Guerreiro da Sombra", `
3|Artes das Sombras|Conjura magias de escuridão com foco.
6|Passo das Sombras|Teletransporte entre sombras.
11|Passo das Sombras Aprimorado|Ataque após o passo.
17|Manto de Sombras|Torna-se invisível.
`), S("Guerreiro dos Elementos", `
3|Sintonia Elemental|Alcance e dano elemental.
3|Manipular Elementos|Truque elemental.
6|Explosão Elemental|Explosão em área.
11|Passo dos Elementos|Voo e natação.
17|Epítome Elemental|Resistência e dano elemental extra.
`), S("Guerreiro da Mão Aberta", `
3|Técnica da Mão Aberta|Efeitos extras em Rajada de Golpes.
6|Integridade Corporal|Cura a si mesmo.
11|Passo Ligeiro|Passo do Vento como ação bônus.
17|Palma Trêmula|Pode matar o alvo.
`)] };

  C["Paladino"] = { f: P(`
1|Imposição de Mãos|Reserva de PV para curar por toque.
1|Conjuração|Magias de paladino usando Carisma.
1|Maestria com Armas|Use a propriedade de maestria de duas armas.
2|Estilo de Luta|Recebe um talento de Estilo de Luta.
2|Punição Divina|Dano radiante extra ao gastar espaço de magia.
3|Canalizar Divindade|Sentido Divino ou Aprendiz do Sagrado.
3|Subclasse|Escolha um juramento sagrado.
4|${ASI_L}
5|Ataque Extra|Ataca duas vezes ao usar a ação de Atacar.
5|Montaria Fiel|Conjura Encontrar Montaria gratuitamente.
6|Aura de Proteção|Soma Carisma às salvaguardas de você e aliados próximos.
7|Subclasse|Característica do juramento.
8|${ASI_L}
9|Expulsar Inimigos|Amedronta criaturas próximas.
10|Aura de Coragem|Imune a amedrontado.
11|Golpes Radiantes|Dano radiante extra em ataques corpo a corpo.
12|${ASI_L}
14|Toque Restaurador|Remove condições com Imposição de Mãos.
15|Subclasse|Característica do juramento.
16|${ASI_L}
18|Expansão da Aura|Auras se estendem a 9 m.
19|${DADIVA}
20|Subclasse|Característica do juramento.
`), sub: [
    S("Juramento da Devoção", `
3|Arma Sagrada|Imbui arma com luz e bônus de ataque.
7|Aura de Devoção|Imunidade a enfeitiçar para você e aliados.
15|Punição de Proteção|Protege aliados quando você usa Punição Divina.
20|Auréola Sagrada|Transformação radiante com dano em área.
`), S("Juramento da Glória", `
3|Atleta Incomparável|Bônus em testes de Atletismo e Acrobacia.
3|Punição Inspiradora|Concede PV temporários após Punição Divina.
7|Aura de Rapidez|Aumenta o deslocamento de aliados.
15|Defesa Gloriosa|Reação para absorver ataque.
20|Lenda Viva|Vantagens extras temporárias.
`), S("Juramento dos Anciões", `
3|Ira da Natureza|Prende criaturas com vinhas.
7|Aura de Resguardo|Resistência a dano mágico.
15|Sentinela Imortal|Fica com 1 PV uma vez por dia.
20|Campeão Ancião|Conjura magias mais rápido e cura.
`), S("Juramento da Vingança", `
3|Voto de Inimizade|Vantagem contra um alvo.
7|Vingador Implacável|Ataque de oportunidade extra.
15|Alma da Vingança|Reação para atacar quem sofreu o voto.
20|Anjo Vingador|Voo e aura de pavor.
`)] };

  C["Artífice"] = { f: P(`
1|Engenhoca Mágica|Dá propriedade mágica a um objeto minúsculo.
1|Conjuração|Magias de artífice usando Inteligência e ferramentas.
2|Infundir Item|Cria itens mágicos temporários.
3|Subclasse|Escolha uma especialização.
3|A Ferramenta Certa|Cria ferramentas de artesão mágicas.
4|${ASI_L}
5|Subclasse|Característica da especialização.
6|Especialização em Ferramentas|Dobra a proficiência com ferramentas.
7|Lampejo de Gênio|Reação para somar Inteligência a teste ou salvaguarda.
8|${ASI_L}
9|Subclasse|Característica da especialização.
10|Adepto de Itens Mágicos|Sintoniza mais itens mágicos.
11|Item Armazenador de Magias|Armazena uma magia em um item.
12|${ASI_L}
14|Sábio de Itens Mágicos|Sintoniza ainda mais itens.
15|Subclasse|Característica da especialização.
16|${ASI_L}
18|Mestre de Itens Mágicos|Sintoniza seis itens mágicos.
19|${ASI_L}
20|Alma do Artifício|Bônus nas salvaguardas por itens sintonizados.
`), sub: [
    S("Alquimista", `
3|Elixir Experimental|Cria elixires com efeitos variados.
5|Sábio Alquímico|Soma Inteligência a dano e cura.
9|Reagentes Restauradores|Elixires dão PV temporários.
15|Maestria Química|Resistências e magias.
`), S("Armeiro", `
3|Ferramentas do Ofício|Proficiência e armadura arcana.
3|Armadura Arcana|Transforma armadura em Guardião ou Infiltrador.
5|Ataque Extra|Ataca duas vezes.
9|Modificações de Armadura|Itens extras na armadura.
15|Armadura Perfeita|Efeitos aprimorados.
`), S("Artilheiro", `
3|Canhão Místico|Cria canhão de energia, fogo ou proteção.
5|Arma de Fogo Arcana|Dano extra com foco.
9|Canhão Explosivo|Maior dano e detonação.
15|Posição Fortificada|Dois canhões e proteção.
`), S("Ferreiro de Batalha", `
3|Pronto para Batalha|Usa Inteligência em ataques com arma mágica.
3|Defensor de Aço|Companheiro mecânico.
5|Ataque Extra|Ataca duas vezes.
9|Impulso Arcano|Cura ou dano extra.
15|Defensor Aprimorado|Defensor de aço mais forte.
`)] };

  window.CLASSES_FICHA = C;
})();
