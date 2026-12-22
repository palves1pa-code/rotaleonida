import type { Dicionario } from "./index";

/** Painel lateral do mapa: Rota do dinheiro, Carros para vender, Categorias e História */
export const PAINEL: Dicionario = {
  // comuns
  "Carregando…": { en: "Loading…", es: "Cargando…" },
  "Carros mais valiosos que faltam": { en: "Most valuable cars left", es: "Autos más valiosos que faltan" },

  // GanharDinheiro
  "Rota do dinheiro": { en: "Money route", es: "Ruta del dinero" },
  "Ver o código do cofre": { en: "See the safe code", es: "Ver el código de la caja fuerte" },
  "Código": { en: "Code", es: "Código" },
  "Quanto falta pra comprar": { en: "How much more to buy it", es: "Cuánto falta para comprarlo" },
  "Escolha o que quer e veja um plano para juntar o dinheiro": { en: "Pick what you want and get a plan to raise the money", es: "Elige lo que quieres y mira un plan para juntar el dinero" },
  "Calculadora": { en: "Calculator", es: "Calculadora" },
  "Checklists": { en: "Checklists", es: "Checklists" },
  "O que fazer hoje": { en: "What to do today", es: "Qué hacer hoy" },
  "Veículos": { en: "Vehicles", es: "Vehículos" },
  "Armas": { en: "Weapons", es: "Armas" },
  "Garagem ideal": { en: "Ideal garage", es: "Garaje ideal" },
  "Retrospectiva 2026": { en: "2026 recap", es: "Resumen 2026" },
  "Carros que valem mais e assaltos, em ordem": {
    en: "Top-value cars and robberies, in order",
    es: "Autos que valen más y asaltos, en orden",
  },
  "1. Vender veículos raros": { en: "1. Sell rare vehicles", es: "1. Vender vehículos raros" },
  "Rota pelos {n} mais valiosos (${total})": {
    en: "Route through the {n} most valuable (${total})",
    es: "Ruta por los {n} más valiosos (${total})",
  },
  "Você já achou os carros mais valiosos.": {
    en: "You've already found the most valuable cars.",
    es: "Ya encontraste los autos más valiosos.",
  },
  "Veículos do Moses ({n})": { en: "Moses's vehicles ({n})", es: "Vehículos de Moses ({n})" },
  "Veículos do Randy ({n})": { en: "Randy's vehicles ({n})", es: "Vehículos de Randy ({n})" },
  "Todos os raros ({n})": { en: "All rare ones ({n})", es: "Todos los raros ({n})" },
  "2. Assaltar lojas": { en: "2. Rob stores", es: "2. Asaltar tiendas" },
  "Casas de penhores que faltam": { en: "Pawn shops left", es: "Casas de empeño que faltan" },
  "Rota pelas {n} casas de penhores que faltam": {
    en: "Route through the {n} pawn shops left",
    es: "Ruta por las {n} casas de empeño que faltan",
  },
  "Lojas de conveniência ({n})": { en: "Convenience stores ({n})", es: "Tiendas de conveniencia ({n})" },
  "Casas de penhores ({n})": { en: "Pawn shops ({n})", es: "Casas de empeño ({n})" },
  "Ainda sem resposta confirmada: como aumentar o limite da conta no banco e como liberar o planejamento de golpes.": {
    en: "Still unconfirmed: how to raise your bank account limit and how to unlock heist planning.",
    es: "Aún sin respuesta confirmada: cómo aumentar el límite de la cuenta bancaria y cómo desbloquear la planificación de golpes.",
  },
  // respostas do FAQ (data/faq.json) mostradas na Rota do dinheiro
  'Uma das formas confirmadas é vender veículos: cada veículo raro tem valor de venda e custo de registro na ficha. A lista "Melhores carros para vender", no painel do mapa, ordena os carros pelo valor. Também dá para assaltar lojas de conveniência e casas de penhores.':
    {
      en: 'One confirmed way is selling vehicles: each rare vehicle\'s sheet lists its sale value and registration cost. The "Cars to sell" list in the map panel sorts cars by value. You can also rob convenience stores and pawn shops.',
      es: 'Una de las formas confirmadas es vender vehículos: la ficha de cada vehículo raro muestra su valor de venta y su costo de registro. La lista "Autos para vender", en el panel del mapa, ordena los autos por valor. También puedes asaltar tiendas de conveniencia y casas de empeño.',
    },
  "Sim. Lojas de conveniência podem ser assaltadas (o vídeo oficial mostra Jason roubando uma 24/7), e casas de penhores também, com cofre: dá para achar a combinação ou explodi-lo, mas a explosão pode destruir parte do dinheiro.":
    {
      en: "Yes. Convenience stores can be robbed (the official video shows Jason holding up a 24/7), and so can pawn shops, which have a safe: you can find the combination or blow it open, but the blast may destroy some of the cash.",
      es: "Sí. Las tiendas de conveniencia se pueden asaltar (el video oficial muestra a Jason robando un 24/7), y las casas de empeño también, con caja fuerte: puedes encontrar la combinación o volarla, pero la explosión puede destruir parte del dinero.",
    },

  // MelhoresCarros
  "Carros para vender": { en: "Cars to sell", es: "Autos para vender" },
  "Onde achar os que valem mais": { en: "Where to find the priciest ones", es: "Dónde encontrar los que valen más" },
  "Maior valor": { en: "Highest value", es: "Mayor valor" },
  "Registro mais barato": { en: "Cheapest registration", es: "Registro más barato" },
  "A–Z": { en: "A–Z", es: "A–Z" },
  "Só os que faltam": { en: "Only missing", es: "Solo los que faltan" },
  "Sem rastreador": { en: "No tracker", es: "Sin rastreador" },
  "Sem alarme": { en: "No alarm", es: "Sin alarma" },
  Destrancado: { en: "Unlocked", es: "Sin seguro" },
  Trancado: { en: "Locked", es: "Con seguro" },
  "Clonador de chave": { en: "Key cloner", es: "Clonador de llave" },
  "Rota pelos {n} mais valiosos": { en: "Route through the {n} most valuable", es: "Ruta por los {n} más valiosos" },
  "{n} veículos. Valores e ficha: Map Genie (mapgenie.io), usado com autorização.": {
    en: "{n} vehicles. Values and specs: Map Genie (mapgenie.io), used with permission.",
    es: "{n} vehículos. Valores y ficha: Map Genie (mapgenie.io), usado con autorización.",
  },
  achado: { en: "found", es: "encontrado" },
  "com alarme": { en: "alarmed", es: "con alarma" },
  "rastreador {tipo}": { en: "{tipo} tracker", es: "rastreador {tipo}" },
  Avançado: { en: "Advanced", es: "Avanzado" },
  Padrão: { en: "Standard", es: "Estándar" },
  Sim: { en: "Yes", es: "Sí" },
  "registro ${valor}": { en: "registration ${valor}", es: "registro ${valor}" },

  // PainelCategorias
  "Ir para o grupo": { en: "Jump to group", es: "Ir al grupo" },
  "Esconder {grupo} do mapa": { en: "Hide {grupo} on the map", es: "Ocultar {grupo} del mapa" },
  "Mostrar {grupo} no mapa": { en: "Show {grupo} on the map", es: "Mostrar {grupo} en el mapa" },
  "Esconder o grupo": { en: "Hide group", es: "Ocultar grupo" },
  "Mostrar o grupo": { en: "Show group", es: "Mostrar grupo" },
  "Lista de {categoria}": { en: "{categoria} list", es: "Lista de {categoria}" },
  "Só esta no mapa": { en: "Only this on the map", es: "Solo esta en el mapa" },
  "Rota pelos que faltam": { en: "Route through missing ones", es: "Ruta por los que faltan" },
  "{feitos} de {total}": { en: "{feitos} of {total}", es: "{feitos} de {total}" },
  "Marcar {nome} como achado": { en: "Mark {nome} as found", es: "Marcar {nome} como encontrado" },

  // PainelHistoria
  "Carregando a história…": { en: "Loading the story…", es: "Cargando la historia…" },
  Prólogo: { en: "Prologue", es: "Prólogo" },
  "Capítulo {n}": { en: "Chapter {n}", es: "Capítulo {n}" },
  "Ver esta missão? O nome e o resumo podem ter spoiler da história.": {
    en: "View this mission? The name and summary may contain story spoilers.",
    es: "¿Ver esta misión? El nombre y el resumen pueden tener spoilers de la historia.",
  },
  "Missão {n}: toque para ver (spoiler)": {
    en: "Mission {n}: tap to view (spoiler)",
    es: "Misión {n}: toca para ver (spoiler)",
  },
  "Marcar {nome} como concluída": { en: "Mark {nome} as completed", es: "Marcar {nome} como completada" },
  "Próxima missão": { en: "Next mission", es: "Próxima misión" },
  "Recolher detalhes": { en: "Hide details", es: "Ocultar detalles" },
  "Ver detalhes": { en: "Show details", es: "Ver detalles" },
  "(área)": { en: "(area)", es: "(zona)" },
  "Sem spoiler: ligado": { en: "Spoiler-free: on", es: "Sin spoilers: activado" },
  "Em que capítulo você está?": { en: "Which chapter are you on?", es: "¿En qué capítulo estás?" },
  "Zerei": { en: "Finished", es: "Terminado" },
  "o fim da história": { en: "the end of the story", es: "el final de la historia" },
  "Marcar como concluídas as {n} missões principais antes de {capitulo}?": { en: "Mark the {n} main missions before {capitulo} as done?", es: "¿Marcar como completadas las {n} misiones principales antes de {capitulo}?" },
  "Toque no seu capítulo: as missões anteriores ficam marcadas e aparece o que fazer antes de avançar, sem spoiler do que vem depois.": { en: "Tap your chapter: earlier missions get ticked and you see what to do before moving on, with no spoilers of what comes next.", es: "Toca tu capítulo: las misiones anteriores quedan marcadas y ves qué hacer antes de avanzar, sin spoilers de lo que viene." },
  "Sem spoiler: desligado": { en: "Spoiler-free: off", es: "Sin spoilers: desactivado" },
  "Marque cada missão ao concluir: a próxima aparece na hora, aqui e no mapa. Desligue para ver a história inteira.": {
    en: "Check off each mission when done: the next one shows up right away, here and on the map. Turn off to see the whole story.",
    es: "Marca cada misión al completarla: la siguiente aparece al instante, aquí y en el mapa. Desactívalo para ver toda la historia.",
  },
  "Mostrando a história inteira, com spoilers.": {
    en: "Showing the whole story, spoilers included.",
    es: "Mostrando toda la historia, con spoilers.",
  },
  "{feitas} de {total} concluídas.": { en: "{feitas} of {total} completed.", es: "{feitas} de {total} completadas." },
  "{n} missões ocultas para não dar spoiler.": {
    en: "{n} missions hidden to avoid spoilers.",
    es: "{n} misiones ocultas para evitar spoilers.",
  },
  "Ver as missões do {capitulo}? Os nomes podem ter spoiler.": {
    en: "View the missions in {capitulo}? The names may contain spoilers.",
    es: "¿Ver las misiones del {capitulo}? Los nombres pueden tener spoilers.",
  },
  "Ver mesmo assim": { en: "Show anyway", es: "Ver de todos modos" },
  concluído: { en: "completed", es: "completado" },
  "Por enquanto só temos os nomes das missões deste capítulo. A ordem e os detalhes ainda não foram confirmados pelas nossas fontes.":
    {
      en: "For now we only have this chapter's mission names. The order and details haven't been confirmed by our sources yet.",
      es: "Por ahora solo tenemos los nombres de las misiones de este capítulo. El orden y los detalles aún no han sido confirmados por nuestras fuentes.",
    },
  "Perdíveis deste capítulo": { en: "Missables in this chapter", es: "Perdibles de este capítulo" },
  "Nenhum perdível confirmado pelas nossas fontes até agora. Quando houver, aparece aqui, antes de você avançar.": {
    en: "No missables confirmed by our sources so far. If any turn up, they'll show here before you move on.",
    es: "Ningún perdible confirmado por nuestras fuentes hasta ahora. Cuando haya, aparecerá aquí, antes de que avances.",
  },
  "Marcar todas as missões do {capitulo} como concluídas?": {
    en: "Mark all missions in {capitulo} as completed?",
    es: "¿Marcar todas las misiones del {capitulo} como completadas?",
  },
  "Já terminei o {capitulo}": { en: "I've finished {capitulo}", es: "Ya terminé el {capitulo}" },
  "Missões secundárias": { en: "Side missions", es: "Misiones secundarias" },
  "Títulos traduzidos pela Rota Leonida; o nome oficial no jogo em português pode ser diferente. O original em inglês aparece abaixo de cada título.":
    {
      en: "Titles translated by Rota Leonida; the official in-game Portuguese name may differ. The original English title appears below each one.",
      es: "Títulos traducidos por Rota Leonida; el nombre oficial en el juego en portugués puede ser distinto. El original en inglés aparece debajo de cada título.",
    },
  "Missões e resumos:": { en: "Missions and summaries:", es: "Misiones y resúmenes:" },
  "Tarefa": { en: "Task", es: "Tarea" },
  "Perdível": { en: "Missable", es: "Perdible" },
  "Ponto sem retorno: faça os perdíveis do capítulo antes de começar esta missão.": {
    en: "Point of no return: do this chapter's missables before starting this mission.",
    es: "Punto sin retorno: haz los perdibles del capítulo antes de empezar esta misión.",
  },
  "Missões secundárias deste capítulo": { en: "Side missions in this chapter", es: "Misiones secundarias de este capítulo" },
  "Opcionais da história": { en: "Optional story missions", es: "Opcionales de la historia" },
  "Strangers & Freaks e outras": { en: "Strangers & Freaks and others", es: "Strangers & Freaks y otras" },
  "Ordem, escolhas, secundárias e perdíveis conferidos em:": {
    en: "Order, choices, side missions and missables checked against:",
    es: "Orden, elecciones, secundarias y perdibles comprobados en:",
  },
  "Resumos escritos pela Rota Leonida.": { en: "Summaries written by Rota Leonida.", es: "Resúmenes escritos por Rota Leonida." },
  "traduzidos e adaptados.": { en: "translated and adapted.", es: "traducidos y adaptados." },
  // capítulos (public/data/missoes.json)
  "Capítulo I: Como no Paraíso": { en: "Chapter I: Just Like Paradise", es: "Capítulo I: Como en el Paraíso" },
  "Capítulo II: Paraíso Perdido": { en: "Chapter II: Paradise Lost", es: "Capítulo II: Paraíso Perdido" },
  "Capítulo III: T*** A** Drug Money": { en: "Chapter III: T*** A** Drug Money", es: "Capítulo III: T*** A** Drug Money" },
  "Capítulo IV: Vice City, Baby": { en: "Chapter IV: Vice City, Baby", es: "Capítulo IV: Vice City, Baby" },
  "Capítulo V: No Topo do Mundo, Mãe": { en: "Chapter V: Top of the World, Ma", es: "Capítulo V: En la Cima del Mundo, Ma" },
  "Cerca de dois anos antes da história principal: como Jason e Lucia se conheceram e o que levou Lucia à prisão.": {
    en: "About two years before the main story: how Jason and Lucia met and what landed Lucia in prison.",
    es: "Unos dos años antes de la historia principal: cómo se conocieron Jason y Lucia y qué llevó a Lucia a prisión.",
  },
  "Nas Leonida Keys, Jason trabalha para o traficante Brian Heder enquanto se prepara para a saída de Lucia da prisão.": {
    en: "In the Leonida Keys, Jason works for drug runner Brian Heder while getting ready for Lucia's release from prison.",
    es: "En los Leonida Keys, Jason trabaja para el traficante Brian Heder mientras se prepara para la salida de Lucia de prisión.",
  },
  "Depois da fuga de Vice City, Jason e Lucia se escondem no Starlet Motel, em Port Gellhorn. Com Jason ferido, Lucia corre atrás de remédio, trabalho e um carro enquanto os dois juntam dinheiro para se mudar.": {
    en: "After escaping Vice City, Jason and Lucia hide out at the Starlet Motel in Port Gellhorn. With Jason hurt, Lucia hunts for medicine, work and a car while they save up to move.",
    es: "Tras huir de Vice City, Jason y Lucia se esconden en el Starlet Motel, en Port Gellhorn. Con Jason herido, Lucia busca medicinas, trabajo y un coche mientras juntan dinero para mudarse.",
  },
  "De volta a Vice City, o casal faz contatos no tráfico, na música e no roubo de carros, se aproxima de Raul Bautista e prepara o roubo ao Sinfrontera National Bank.": {
    en: "Back in Vice City, the couple build contacts in the drug trade, music and car theft, get close to Raul Bautista and plan the Sinfrontera National Bank robbery.",
    es: "De vuelta en Vice City, la pareja hace contactos en el narcotráfico, la música y el robo de coches, se acerca a Raul Bautista y prepara el robo al Sinfrontera National Bank.",
  },
  "Depois do golpe no cartel, o casal se muda para o Y Hotel e procura ajuda jurídica. Os trabalhos para Raul e Dre'Quan levam a um golpe elaborado no aeroporto de Vice City e a uma disputa por um disco rígido criptografado.": {
    en: "After the cartel heist, the couple move into the Y Hotel and look for legal help. Jobs for Raul and Dre'Quan lead to an elaborate heist at Vice City's airport and a fight over an encrypted hard drive.",
    es: "Tras el golpe al cártel, la pareja se muda al Y Hotel y busca ayuda legal. Los trabajos para Raul y Dre'Quan llevan a un golpe elaborado en el aeropuerto de Vice City y a una disputa por un disco duro cifrado.",
  },
  "Na reta final, Jason e Lucia trabalham para Giorgio Gallo enquanto negociam um acordo com a Justiça. As escolhas, o relacionamento, a Poupança da Família e o Perfil Criminal decidem qual dos 8 finais acontece.": {
    en: "In the final stretch, Jason and Lucia work for Giorgio Gallo while negotiating a deal with the law. Choices, the relationship, Family Savings and the Criminal Profile decide which of the 8 endings you get.",
    es: "En la recta final, Jason y Lucia trabajan para Giorgio Gallo mientras negocian un acuerdo con la justicia. Las elecciones, la relación, el Ahorro Familiar y el Perfil Criminal deciden cuál de los 8 finales ocurre.",
  },
};
