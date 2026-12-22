import type { Dicionario } from "./index";

/** Tutorial passo a passo (lib/tutoriais.ts) e pop-up de novidades */
export const TUTORIAL: Dicionario = {
  // Interface
  "{nome} · passo {n} de {total}": { en: "{nome} · step {n} of {total}", es: "{nome} · paso {n} de {total}" },
  "Fechar tutorial": { en: "Close tutorial", es: "Cerrar tutorial" },
  Voltar: { en: "Back", es: "Atrás" },
  Pular: { en: "Skip", es: "Saltar" },
  Próximo: { en: "Next", es: "Siguiente" },
  Entendi: { en: "Got it", es: "Entendido" },
  "Como usar esta página": { en: "How to use this page", es: "Cómo usar esta página" },
  "Como usar: {nome}": { en: "How to use: {nome}", es: "Cómo usar: {nome}" },

  // Nomes das páginas
  Mapa: { en: "Map", es: "Mapa" },
  Outfit: { en: "Outfit", es: "Outfit" },
  Roupas: { en: "Clothing", es: "Ropa" },
  Oficina: { en: "Garage", es: "Taller" },
  Armeiro: { en: "Gunsmith", es: "Armero" },
  Arsenal: { en: "Arsenal", es: "Arsenal" },
  Conquistas: { en: "Achievements", es: "Logros" },
  Dúvidas: { en: "Help", es: "Dudas" },
  Guias: { en: "Guides", es: "Guías" },

  // Estúdio (Oficina, Armeiro, Outfit)
  "Tudo da Oficina aqui em cima": { en: "Everything in the Garage up here", es: "Todo el Taller aquí arriba" },
  "Ver carro, comparar, garagem ideal, carros de filme e o catálogo completo. Toque num cartão para trocar de ferramenta.": {
    en: "View car, compare, ideal garage, movie cars and the full catalog. Tap a card to switch tools.",
    es: "Ver auto, comparar, garaje ideal, coches de película y el catálogo completo. Toca una tarjeta para cambiar de herramienta.",
  },
  "Troque de carro": { en: "Switch car", es: "Cambia de coche" },
  "Abre a lista com busca e filtro por classe (sedã, muscle, moto, Standouts...).": {
    en: "Opens the list with search and class filters (sedan, muscle, bike, Standouts...).",
    es: "Abre la lista con búsqueda y filtro por clase (sedán, muscle, moto, Standouts...).",
  },
  "Atributos sempre à vista": { en: "Stats always in view", es: "Atributos siempre a la vista" },
  "Cada peça mostra na hora o que melhora (verde) e o que piora (vermelho).": {
    en: "Each part instantly shows what gets better (green) and worse (red).",
    es: "Cada pieza muestra al instante lo que mejora (verde) y lo que empeora (rojo).",
  },
  "Toque numa opção para colocar; toque de novo para tirar. O total aparece logo abaixo.": {
    en: "Tap an option to add it; tap again to remove. The total shows right below.",
    es: "Toca una opción para ponerla; tócala de nuevo para quitarla. El total aparece justo debajo.",
  },
  "Tudo do Armeiro aqui em cima": { en: "Everything in the Gunsmith up here", es: "Todo el Armero aquí arriba" },
  "Ver arma, comparar e o seu Arsenal. Toque num cartão para trocar de ferramenta.": {
    en: "View weapon, compare and your Arsenal. Tap a card to switch tools.",
    es: "Ver arma, comparar y tu Arsenal. Toca una tarjeta para cambiar de herramienta.",
  },
  "Troque de arma": { en: "Switch weapon", es: "Cambia de arma" },
  "Abre a lista com todas as armas e busca pelo nome.": { en: "Opens the list of all weapons with search by name.", es: "Abre la lista con todas las armas y búsqueda por nombre." },
  "Cada acessório mostra na hora o que melhora (verde) e o que piora (vermelho).": {
    en: "Each attachment instantly shows what gets better (green) and worse (red).",
    es: "Cada accesorio muestra al instante lo que mejora (verde) y lo que empeora (rojo).",
  },
  "Montar, looks prontos e catálogo": { en: "Build, ready looks and catalog", es: "Montar, looks listos y catálogo" },
  "Toque num cartão para trocar. Em Looks prontos, “Usar este look” traz o look inteiro para o montador.": {
    en: "Tap a card to switch. In Ready looks, “Use this look” brings the whole look into the builder.",
    es: "Toca una tarjeta para cambiar. En Looks listos, “Usar este look” trae el look entero al montador.",
  },

  // Calculadora, tier list, banco, códigos e progresso (3.6)
  "Calculadora": { en: "Calculator", es: "Calculadora" },
  "Quanto falta pra comprar": { en: "How much more to buy it", es: "Cuánto falta para comprarlo" },
  "Escolha a arma ou o imóvel (ou digite um preço), diga quanto você tem e onde está no mapa.": { en: "Pick the weapon or property (or type a price), say how much you have and where you are on the map.", es: "Elige el arma o la propiedad (o escribe un precio), di cuánto tienes y dónde estás en el mapa." },
  "Do seu jeito de jogar": { en: "Your way of playing", es: "A tu manera de jugar" },
  "Variado mistura corridas, drones, assaltos, carros raros e SCOOP. Sem crime fica só nas corridas. Menos paradas vai no que mais rende.": { en: "Mixed blends races, drones, robberies, rare cars and SCOOP. No crime sticks to races. Fewer stops goes for what pays most.", es: "Variado mezcla carreras, drones, atracos, coches raros y SCOOP. Sin crimen se queda en las carreras. Menos paradas va a lo que más rinde." },
  "Seu plano": { en: "Your plan", es: "Tu plan" },
  "As paradas vêm em ordem de caminho, pulando o que você já marcou, com os colecionáveis que ficam perto. Depois é só fazer a rota no mapa.": { en: "Stops come in route order, skipping what you already marked, with the collectibles nearby. Then just run the route on the map.", es: "Las paradas vienen en orden de camino, saltando lo que ya marcaste, con los coleccionables cercanos. Luego haz la ruta en el mapa." },
  "Tier list": { en: "Tier list", es: "Tier list" },
  "Carros ou armas": { en: "Cars or weapons", es: "Coches o armas" },
  "Troque entre carros e motos ou armas.": { en: "Switch between cars and bikes or weapons.", es: "Cambia entre coches y motos o armas." },
  "De S a C": { en: "From S to C", es: "De S a C" },
  "A posição vem só dos atributos do jogo: S são os 10% do topo. Toque num item para ver a ficha completa.": { en: "Ranking comes only from in-game stats: S is the top 10%. Tap an item for its full sheet.", es: "La posición viene solo de los atributos del juego: S es el 10% superior. Toca un ítem para ver su ficha." },
  "Veículos": { en: "Vehicles", es: "Vehículos" },
  "Todos os veículos": { en: "All vehicles", es: "Todos los vehículos" },
  "Busque pelo nome, ordene por um atributo e troque entre grade e lista.": { en: "Search by name, sort by a stat and switch between grid and list.", es: "Busca por nombre, ordena por un atributo y cambia entre cuadrícula y lista." },
  "Muscle, esportivos, motos, barcos… Toque numa classe para ver só ela.": { en: "Muscle, sports, bikes, boats… Tap a class to see only it.", es: "Muscle, deportivos, motos, barcos… Toca una clase para ver solo esa." },
  "Ficha de cada um": { en: "Each one's sheet", es: "Ficha de cada uno" },
  "Toque num veículo para ver atributos de 0 a 10, especificações e onde achar.": { en: "Tap a vehicle for 0-10 stats, specs and where to find it.", es: "Toca un vehículo para ver atributos de 0 a 10, especificaciones y dónde encontrarlo." },
  "Armas": { en: "Weapons", es: "Armas" },
  "Todas as armas": { en: "All weapons", es: "Todas las armas" },
  "Busque pelo nome, ordene por dano, precisão, manuseio ou alcance e troque entre grade e lista.": { en: "Search by name, sort by damage, accuracy, handling or range and switch between grid and list.", es: "Busca por nombre, ordena por daño, precisión, manejo o alcance y cambia entre cuadrícula y lista." },
  "Filtre por tipo": { en: "Filter by type", es: "Filtra por tipo" },
  "Pistolas, fuzis, escopetas… Toque num tipo para ver só ele.": { en: "Pistols, rifles, shotguns… Tap a type to see only it.", es: "Pistolas, fusiles, escopetas… Toca un tipo para ver solo ese." },
  "Ficha de cada uma": { en: "Each one's sheet", es: "Ficha de cada una" },
  "Toque numa arma para ver atributos, preço e como conseguir.": { en: "Tap a weapon for stats, price and how to get it.", es: "Toca un arma para ver atributos, precio y cómo conseguirla." },
  "Códigos": { en: "Codes", es: "Códigos" },
  "Ache o código": { en: "Find the code", es: "Encuentra el código" },
  "Busque pelo lugar, pelo nome ou pela missão.": { en: "Search by place, name or mission.", es: "Busca por lugar, nombre o misión." },
  "Por grupo": { en: "By group", es: "Por grupo" },
  "Missões da história, operações ilegais e mundo aberto. Os cofres também mostram o código direto na ficha do mapa.": { en: "Story missions, illegal operations and open world. Safes also show the code right on the map card.", es: "Misiones de la historia, operaciones ilegales y mundo abierto. Las cajas fuertes también muestran el código en la ficha del mapa." },
  "Progresso": { en: "Progress", es: "Progreso" },
  "Como no menu do jogo": { en: "Like the game menu", es: "Como en el menú del juego" },
  "Veículos, armas, coleções, atividades, Platina e 100%: tudo que conta para o seu progresso, num lugar só.": { en: "Vehicles, weapons, collections, activities, Platinum and 100%: everything that counts toward your progress, in one place.", es: "Vehículos, armas, colecciones, actividades, Platino y 100%: todo lo que cuenta para tu progreso, en un solo lugar." },
  "Escolha uma seção": { en: "Pick a section", es: "Elige una sección" },
  "Toque numa seção para ver cada item, marcar o que já tem e abrir no mapa.": { en: "Tap a section to see each item, mark what you have and open it on the map.", es: "Toca una sección para ver cada ítem, marcar lo que tienes y abrirlo en el mapa." },

  // Passo comum
  "Quer ver de novo?": { en: "Want to see it again?", es: "¿Quieres verlo de nuevo?" },
  "Toque no ? no topo a qualquer hora para rever este passo a passo.": {
    en: "Tap the ? at the top any time to replay this walkthrough.",
    es: "Toca el ? arriba cuando quieras para repetir este paso a paso.",
  },

  // Mapa
  "Este é o mapa de Leonida": { en: "This is the map of Leonida", es: "Este es el mapa de Leonida" },
  "Cada pino é um lugar do jogo: lojas, carros raros, colecionáveis, missões. Toque num pino para ver detalhes, fotos e marcar como achado.": {
    en: "Each pin is a place in the game: shops, rare cars, collectibles, missions. Tap a pin to see details and photos and mark it as found.",
    es: "Cada pin es un lugar del juego: tiendas, autos raros, coleccionables, misiones. Toca un pin para ver detalles y fotos y marcarlo como encontrado.",
  },
  "Busque qualquer coisa": { en: "Search for anything", es: "Busca lo que quieras" },
  "Digite o nome de um lugar, bairro, item ou até uma pergunta, como “cortar cabelo” ou “pintar carro”.": {
    en: "Type the name of a place, neighborhood, item or even a question, like “haircut” or “paint car”.",
    es: "Escribe el nombre de un lugar, barrio, objeto o incluso una pregunta, como “cortar el pelo” o “pintar auto”.",
  },
  "Abra o painel": { en: "Open the panel", es: "Abre el panel" },
  "Toque aqui (ou arraste para cima) para abrir a lista de lugares, filtros e rotas.": {
    en: "Tap here (or swipe up) to open the list of places, filters and routes.",
    es: "Toca aquí (o desliza hacia arriba) para abrir la lista de lugares, filtros y rutas.",
  },
  "Quatro abas": { en: "Four tabs", es: "Cuatro pestañas" },
  "Lugares filtra o que aparece no mapa. Rotas tem caminhos prontos (dinheiro, carros, looks). Vida real mostra a Flórida que inspirou cada lugar. História traz as missões, sem spoiler.": {
    en: "Places filters what shows on the map. Routes has ready-made paths (money, cars, looks). Real life shows the Florida spot behind each place. Story lists the missions, spoiler-free.",
    es: "Lugares filtra lo que aparece en el mapa. Rutas tiene caminos listos (dinero, autos, looks). Vida real muestra la Florida que inspiró cada lugar. Historia trae las misiones, sin spoilers.",
  },
  "Outfit, Armeiro e Oficina": { en: "Outfit, Gunsmith and Garage", es: "Outfit, Armero y Taller" },
  "Monte seu look com preço e lojas, veja armas e acessórios, e escolha carros com atributos e onde achar.": {
    en: "Build your look with prices and stores, check weapons and attachments, and pick cars with stats and where to find them.",
    es: "Arma tu look con precios y tiendas, mira armas y accesorios, y elige autos con atributos y dónde encontrarlos.",
  },

  // Outfit
  "Monte seu outfit": { en: "Build your outfit", es: "Arma tu outfit" },
  "Escolha Jason ou Lucia e uma peça por parte do corpo. O site soma o preço e mostra em quais lojas comprar.": {
    en: "Pick Jason or Lucia and one item per body part. We add up the price and show which stores sell it.",
    es: "Elige a Jason o Lucia y una prenda por parte del cuerpo. Sumamos el precio y mostramos en qué tiendas comprar.",
  },
  "Ou comece por um look pronto": { en: "Or start from a ready-made look", es: "O empieza con un look listo" },
  "Looks inspirados em filmes e por ocasião. Toque em “Usar este look” e ele vai inteiro para o montador.": {
    en: "Movie-inspired and occasion looks. Tap “Usar este look” and the whole look goes into the builder.",
    es: "Looks inspirados en películas y por ocasión. Toca “Usar este look” y el look completo pasa al armador.",
  },
  "Escolha as peças": { en: "Pick your items", es: "Elige las prendas" },
  "Busque pelo nome ou filtre por tipo. Toque numa peça para colocar no look.": {
    en: "Search by name or filter by type. Tap an item to add it to the look.",
    es: "Busca por nombre o filtra por tipo. Toca una prenda para ponerla en el look.",
  },
  "Rota, link e imagem": { en: "Route, link and image", es: "Ruta, enlace e imagen" },
  "Com o look pronto, trace a rota pelas lojas no mapa, gere a imagem para postar ou copie o link.": {
    en: "With your look done, plot the route through the stores on the map, make an image to post or copy the link.",
    es: "Con el look listo, traza la ruta por las tiendas en el mapa, genera la imagen para publicar o copia el enlace.",
  },

  // Roupas
  "Catálogo de roupas": { en: "Clothing catalog", es: "Catálogo de ropa" },
  "Todas as peças do jogo com foto, preço e loja. Use para descobrir onde comprar aquela peça que você viu.": {
    en: "Every item in the game with photo, price and store. Use it to find where to buy that piece you saw.",
    es: "Todas las prendas del juego con foto, precio y tienda. Úsalo para descubrir dónde comprar esa prenda que viste.",
  },
  "Busque e filtre": { en: "Search and filter", es: "Busca y filtra" },
  "Digite o nome da peça ou filtre por tipo e por personagem.": {
    en: "Type the item name or filter by type and character.",
    es: "Escribe el nombre de la prenda o filtra por tipo y personaje.",
  },
  "Looks prontos": { en: "Ready-made looks", es: "Looks listos" },
  "Combinações inspiradas em filmes e por ocasião. Um toque leva o look inteiro para o montador de outfit.": {
    en: "Movie-inspired and occasion combos. One tap sends the whole look to the outfit builder.",
    es: "Combinaciones inspiradas en películas y por ocasión. Un toque lleva el look completo al armador de outfit.",
  },

  // Oficina
  "Escolha um carro, veja atributos, valor e onde achar no mapa.": {
    en: "Pick a car and see its stats, value and where to find it on the map.",
    es: "Elige un auto y mira sus atributos, valor y dónde encontrarlo en el mapa.",
  },
  "Escolha o carro": { en: "Pick the car", es: "Elige el auto" },
  "Filtre por classe": { en: "Filter by class", es: "Filtra por clase" },
  "Busque pelo nome ou toque numa classe (sedã, muscle, moto, Standouts...) para encurtar a lista.": {
    en: "Search by name or tap a class (sedan, muscle, motorcycle, Standouts...) to shorten the list.",
    es: "Busca por nombre o toca una clase (sedán, muscle, moto, Standouts...) para acortar la lista.",
  },
  "Catálogo de veículos": { en: "Vehicle catalog", es: "Catálogo de vehículos" },
  "Todos os modelos e Standouts, com conjunto, valor de venda, custo de registro e região. Os que já estão no mapa têm o botão Ver no mapa.": {
    en: "Every model and Standout, with set, sale value, registration cost and area. The ones already on the map have a See on map button.",
    es: "Todos los modelos y Standouts, con conjunto, valor de venta, costo de registro y zona. Los que ya están en el mapa tienen el botón Ver en el mapa.",
  },
  "Toque num carro desta fileira para ver a ficha dele.": {
    en: "Tap a car in this row to see its details.",
    es: "Toca un auto de esta fila para ver su ficha.",
  },
  "Carros de filme": { en: "Movie cars", es: "Autos de película" },
  "As versões do jogo que mais lembram carros famosos do cinema, com foto e rota por todos eles.": {
    en: "The in-game cars that look most like famous movie cars, with photos and a route through all of them.",
    es: "Los autos del juego que más recuerdan a autos famosos del cine, con foto y ruta por todos ellos.",
  },
  "Compare lado a lado": { en: "Compare side by side", es: "Compara lado a lado" },
  "Escolha até 3 carros e veja quem ganha em cada atributo.": {
    en: "Pick up to 3 cars and see which one wins each stat.",
    es: "Elige hasta 3 autos y mira cuál gana en cada atributo.",
  },

  // Armeiro
  "Escolha uma arma, veja atributos, preço e onde comprar.": {
    en: "Pick a weapon and see its stats, price and where to buy it.",
    es: "Elige un arma y mira sus atributos, precio y dónde comprarla.",
  },
  "Escolha a arma": { en: "Pick the weapon", es: "Elige el arma" },
  "Toque numa arma desta fileira para ver a ficha dela.": {
    en: "Tap a weapon in this row to see its details.",
    es: "Toca un arma de esta fila para ver su ficha.",
  },
  "Escolha até 3 armas e veja quem ganha em cada atributo.": {
    en: "Pick up to 3 weapons and see which one wins each stat.",
    es: "Elige hasta 3 armas y mira cuál gana en cada atributo.",
  },

  // Arsenal
  "Monte o que você leva consigo, no carro e no esconderijo, escolha acessórios e compartilhe com a galera.": {
    en: "Set up what you carry, keep in the car and at the hideout, pick attachments and share it with friends.",
    es: "Arma lo que llevas encima, en el auto y en el escondite, elige accesorios y compártelo con tus amigos.",
  },
  "Seu arsenal": { en: "Your arsenal", es: "Tu arsenal" },
  "Aqui ficam as armas que você escolheu. Dá para ter mais de um arsenal e trocar no seletor.": {
    en: "Your chosen weapons live here. You can keep more than one arsenal and switch in the selector.",
    es: "Aquí quedan las armas que elegiste. Puedes tener más de un arsenal y cambiar en el selector.",
  },
  "Catálogo de armas": { en: "Weapon catalog", es: "Catálogo de armas" },
  "Busque uma arma e toque para colocar no arsenal. Achou uma pelo mapa? Use Marcar no mapa para guardar onde ela está.": {
    en: "Search for a weapon and tap to add it to your arsenal. Found one around the map? Use Marcar no mapa to save where it is.",
    es: "Busca un arma y tócala para ponerla en el arsenal. ¿Encontraste una en el mapa? Usa Marcar no mapa para guardar dónde está.",
  },

  // Conquistas
  "Rumo à platina": { en: "Road to platinum", es: "Rumbo al platino" },
  "Todos os troféus e conquistas, com dica de como fazer cada um.": {
    en: "Every trophy and achievement, with a tip on how to get each one.",
    es: "Todos los trofeos y logros, con un consejo para conseguir cada uno.",
  },
  "Seu progresso": { en: "Your progress", es: "Tu progreso" },
  "Toque numa conquista para marcar como feita. A barra mostra quantas faltam e os pontos.": {
    en: "Tap an achievement to mark it done. The bar shows how many are left and the points.",
    es: "Toca un logro para marcarlo como hecho. La barra muestra cuántos faltan y los puntos.",
  },
  Filtre: { en: "Filter", es: "Filtra" },
  "Filtre por tipo ou veja só as que faltam. Dicas com spoiler ficam escondidas até você tocar.": {
    en: "Filter by type or show only the missing ones. Spoiler tips stay hidden until you tap them.",
    es: "Filtra por tipo o mira solo los que faltan. Los consejos con spoiler quedan ocultos hasta que los toques.",
  },

  // Dúvidas
  "Dúvidas e ajuda do jogo": { en: "Questions and in-game help", es: "Dudas y ayuda del juego" },
  "Respostas rápidas sobre o jogo e o menu de ajuda resumido em português.": {
    en: "Quick answers about the game and a summary of the in-game help menu (in Portuguese).",
    es: "Respuestas rápidas sobre el juego y el menú de ayuda resumido (en portugués).",
  },
  "Ajuda do jogo": { en: "In-game help", es: "Ayuda del juego" },
  "Escolha uma aba, como no menu do jogo, e toque no tópico para ler o resumo.": {
    en: "Pick a tab, just like in the game menu, and tap a topic to read the summary.",
    es: "Elige una pestaña, como en el menú del juego, y toca el tema para leer el resumen.",
  },
  "Perguntas frequentes": { en: "FAQ", es: "Preguntas frecuentes" },
  "Mais abaixo, as perguntas que mais aparecem, com a fonte de cada resposta.": {
    en: "Further down, the most common questions, with the source of each answer.",
    es: "Más abajo, las preguntas más comunes, con la fuente de cada respuesta.",
  },

  // Guias
  "Guias em checklist": { en: "Checklist guides", es: "Guías en checklist" },
  "Um guia por categoria: colecionáveis, carros, cartas e mais.": {
    en: "One guide per category: collectibles, cars, cards and more.",
    es: "Una guía por categoría: coleccionables, autos, cartas y más.",
  },
  "Escolha um guia": { en: "Pick a guide", es: "Elige una guía" },
  "Toque numa categoria para ver onde fica cada item, marcar o que achou e abrir no mapa.": {
    en: "Tap a category to see where each item is, mark what you found and open it on the map.",
    es: "Toca una categoría para ver dónde está cada objeto, marcar lo que encontraste y abrirlo en el mapa.",
  },

  // Novidades
  "Fechar novidades": { en: "Close what's new", es: "Cerrar novedades" },
  "Versão {v} · {data}": { en: "Version {v} · {data}", es: "Versión {v} · {data}" },
  "Novidades no mapa": { en: "What's new on the map", es: "Novedades en el mapa" },
  "{n} novidades, com {total} itens incluídos.": { en: "{n} updates, {total} items added.", es: "{n} novedades, con {total} elementos incluidos." },
  novo: { en: "new", es: "nuevo" },
  "Ver todas as versões": { en: "See all versions", es: "Ver todas las versiones" },
  "Bora jogar": { en: "Let's play", es: "A jugar" },
};
