// Tutorial passo a passo de cada página: o que ela faz e onde tocar.
// "alvo" é um seletor CSS; se o elemento não estiver na tela, o passo aparece centralizado.

export interface PassoTutorial {
  titulo: string;
  texto: string;
  alvo?: string;
}

export interface Tutorial {
  /** muda a versão para mostrar de novo a quem já viu */
  id: string;
  nome: string;
  passos: PassoTutorial[];
}

const AJUDA: PassoTutorial = {
  titulo: "Quer ver de novo?",
  texto: "Toque no ? no topo a qualquer hora para rever este passo a passo.",
  alvo: "[data-botao-tutorial]",
};

export const TUTORIAIS: Record<string, Tutorial> = {
  "/": {
    id: "mapa-v1",
    nome: "Mapa",
    passos: [
      {
        titulo: "Este é o mapa de Leonida",
        texto: "Cada pino é um lugar do jogo: lojas, carros raros, colecionáveis, missões. Toque num pino para ver detalhes, fotos e marcar como achado.",
      },
      {
        titulo: "Busque qualquer coisa",
        texto: "Digite o nome de um lugar, bairro, item ou até uma pergunta, como “cortar cabelo” ou “pintar carro”.",
        alvo: ".topo .busca, .busca-menu",
      },
      {
        titulo: "Abra o painel",
        texto: "Toque aqui (ou arraste para cima) para abrir a lista de lugares, filtros e rotas.",
        alvo: ".painel-alca",
      },
      {
        titulo: "Quatro abas",
        texto: "Lugares filtra o que aparece no mapa. Rotas tem caminhos prontos (dinheiro, carros, looks). Vida real mostra a Flórida que inspirou cada lugar. História traz as missões, sem spoiler.",
        alvo: ".abas",
      },
      {
        titulo: "Outfit, Armeiro e Oficina",
        texto: "Monte seu look com preço e lojas, veja armas e acessórios, e escolha carros com atributos e onde achar.",
        alvo: ".topo-recursos",
      },
      AJUDA,
    ],
  },
  "/outfit": {
    id: "outfit-v2",
    nome: "Outfit",
    passos: [
      {
        titulo: "Monte seu outfit",
        texto: "Escolha Jason ou Lucia e uma peça por parte do corpo. O site soma o preço e mostra em quais lojas comprar.",
      },
      {
        titulo: "Montar, looks prontos e catálogo",
        texto: "Toque num cartão para trocar. Em Looks prontos, “Usar este look” traz o look inteiro para o montador.",
        alvo: ".estudio-hub",
      },
      {
        titulo: "Escolha as peças",
        texto: "Busque pelo nome ou filtre por tipo. Toque numa peça para colocar no look.",
        alvo: ".outfit-app",
      },
      {
        titulo: "Rota, link e imagem",
        texto: "Com o look pronto, trace a rota pelas lojas no mapa, gere a imagem para postar ou copie o link.",
        alvo: ".outfit-acoes",
      },
      AJUDA,
    ],
  },
  "/roupas": {
    id: "roupas-v1",
    nome: "Roupas",
    passos: [
      {
        titulo: "Catálogo de roupas",
        texto: "Todas as peças do jogo com foto, preço e loja. Use para descobrir onde comprar aquela peça que você viu.",
      },
      {
        titulo: "Busque e filtre",
        texto: "Digite o nome da peça ou filtre por tipo e por personagem.",
        alvo: ".catalogo-roupas .busca",
      },
      {
        titulo: "Looks prontos",
        texto: "Combinações inspiradas em filmes e por ocasião. Um toque leva o look inteiro para o montador de outfit.",
        alvo: ".looks-filme",
      },
      AJUDA,
    ],
  },
  "/oficina": {
    id: "oficina-v3",
    nome: "Oficina",
    passos: [
      {
        titulo: "Tudo da Oficina aqui em cima",
        texto: "Ver carro, comparar, garagem ideal, carros de filme e o catálogo completo. Toque num cartão para trocar de ferramenta.",
        alvo: ".estudio-hub",
      },
      {
        titulo: "Troque de carro",
        texto: "Abre a lista com busca e filtro por classe (sedã, muscle, moto, Standouts...).",
        alvo: ".montador-trocar",
      },
      {
        titulo: "Atributos sempre à vista",
        texto: "Cada peça mostra na hora o que melhora (verde) e o que piora (vermelho).",
        alvo: ".montador-stats",
      },
      {
        titulo: "Escolha as peças",
        texto: "Toque numa opção para colocar; toque de novo para tirar. O total aparece logo abaixo.",
        alvo: ".montador-slots",
      },
      AJUDA,
    ],
  },
  "/armeiro": {
    id: "armeiro-v2",
    nome: "Armeiro",
    passos: [
      {
        titulo: "Tudo do Armeiro aqui em cima",
        texto: "Ver arma, comparar e o seu Arsenal. Toque num cartão para trocar de ferramenta.",
        alvo: ".estudio-hub",
      },
      {
        titulo: "Troque de arma",
        texto: "Abre a lista com todas as armas e busca pelo nome.",
        alvo: ".montador-trocar",
      },
      {
        titulo: "Atributos sempre à vista",
        texto: "Cada acessório mostra na hora o que melhora (verde) e o que piora (vermelho).",
        alvo: ".montador-stats",
      },
      AJUDA,
    ],
  },
  "/arsenal": {
    id: "arsenal-v1",
    nome: "Arsenal",
    passos: [
      {
        titulo: "Arsenal",
        texto: "Monte o que você leva consigo, no carro e no esconderijo, escolha acessórios e compartilhe com a galera.",
      },
      {
        titulo: "Seu arsenal",
        texto: "Aqui ficam as armas que você escolheu. Dá para ter mais de um arsenal e trocar no seletor.",
        alvo: ".arsenal-atual",
      },
      {
        titulo: "Catálogo de armas",
        texto: "Busque uma arma e toque para colocar no arsenal. Achou uma pelo mapa? Use Marcar no mapa para guardar onde ela está.",
        alvo: ".arsenal-catalogo",
      },
      AJUDA,
    ],
  },
  "/conquistas": {
    id: "conquistas-v1",
    nome: "Conquistas",
    passos: [
      {
        titulo: "Rumo à platina",
        texto: "Todos os troféus e conquistas, com dica de como fazer cada um.",
      },
      {
        titulo: "Seu progresso",
        texto: "Toque numa conquista para marcar como feita. A barra mostra quantas faltam e os pontos.",
        alvo: ".progresso",
      },
      {
        titulo: "Filtre",
        texto: "Filtre por tipo ou veja só as que faltam. Dicas com spoiler ficam escondidas até você tocar.",
        alvo: ".filtros",
      },
      AJUDA,
    ],
  },
  "/perguntas-frequentes": {
    id: "duvidas-v1",
    nome: "Dúvidas",
    passos: [
      {
        titulo: "Dúvidas e ajuda do jogo",
        texto: "Respostas rápidas sobre o jogo e o menu de ajuda resumido em português.",
      },
      {
        titulo: "Ajuda do jogo",
        texto: "Escolha uma aba, como no menu do jogo, e toque no tópico para ler o resumo.",
        alvo: ".ajuda-jogo__abas",
      },
      {
        titulo: "Perguntas frequentes",
        texto: "Mais abaixo, as perguntas que mais aparecem, com a fonte de cada resposta.",
        alvo: ".faq-item",
      },
      AJUDA,
    ],
  },
  "/guias": {
    id: "guias-v1",
    nome: "Guias",
    passos: [
      {
        titulo: "Guias em checklist",
        texto: "Um guia por categoria: colecionáveis, carros, cartas e mais.",
      },
      {
        titulo: "Escolha um guia",
        texto: "Toque numa categoria para ver onde fica cada item, marcar o que achou e abrir no mapa.",
        alvo: ".guias-lista",
      },
      AJUDA,
    ],
  },
  "/calculadora": {
    id: "calculadora-v1",
    nome: "Calculadora",
    passos: [
      {
        titulo: "Quanto falta pra comprar",
        texto: "Escolha a arma ou o imóvel (ou digite um preço), diga quanto você tem e onde está no mapa.",
        alvo: ".calc-campos",
      },
      {
        titulo: "Do seu jeito de jogar",
        texto: "Variado mistura corridas, drones, assaltos, carros raros e SCOOP. Sem crime fica só nas corridas. Menos paradas vai no que mais rende.",
        alvo: ".calc-estilos",
      },
      {
        titulo: "Seu plano",
        texto: "As paradas vêm em ordem de caminho, pulando o que você já marcou, com os colecionáveis que ficam perto. Depois é só fazer a rota no mapa.",
        alvo: ".calc-plano",
      },
      AJUDA,
    ],
  },
  "/tier-list": {
    id: "tier-list-v1",
    nome: "Tier list",
    passos: [
      {
        titulo: "Carros ou armas",
        texto: "Troque entre carros e motos ou armas.",
        alvo: ".filtro-tipos",
      },
      {
        titulo: "De S a C",
        texto: "A posição vem só dos atributos do jogo: S são os 10% do topo. Toque num item para ver a ficha completa.",
        alvo: ".tier-lista",
      },
      AJUDA,
    ],
  },
  "/veiculos": {
    id: "veiculos-v1",
    nome: "Veículos",
    passos: [
      {
        titulo: "Todos os veículos",
        texto: "Busque pelo nome, ordene por um atributo e troque entre grade e lista.",
        alvo: ".banco-barra",
      },
      {
        titulo: "Filtre por classe",
        texto: "Muscle, esportivos, motos, barcos… Toque numa classe para ver só ela.",
        alvo: ".banco-grupos",
      },
      {
        titulo: "Ficha de cada um",
        texto: "Toque num veículo para ver atributos de 0 a 10, especificações e onde achar.",
        alvo: ".banco-grade, .banco-tabela",
      },
      AJUDA,
    ],
  },
  "/armas": {
    id: "armas-v1",
    nome: "Armas",
    passos: [
      {
        titulo: "Todas as armas",
        texto: "Busque pelo nome, ordene por dano, precisão, manuseio ou alcance e troque entre grade e lista.",
        alvo: ".banco-barra",
      },
      {
        titulo: "Filtre por tipo",
        texto: "Pistolas, fuzis, escopetas… Toque num tipo para ver só ele.",
        alvo: ".banco-grupos",
      },
      {
        titulo: "Ficha de cada uma",
        texto: "Toque numa arma para ver atributos, preço e como conseguir.",
        alvo: ".banco-grade, .banco-tabela",
      },
      AJUDA,
    ],
  },
  "/codigos": {
    id: "codigos-v1",
    nome: "Códigos",
    passos: [
      {
        titulo: "Ache o código",
        texto: "Busque pelo lugar, pelo nome ou pela missão.",
        alvo: ".codigos-busca",
      },
      {
        titulo: "Por grupo",
        texto: "Missões da história, operações ilegais e mundo aberto. Os cofres também mostram o código direto na ficha do mapa.",
        alvo: ".codigos-filtros",
      },
      AJUDA,
    ],
  },
  "/progresso": {
    id: "progresso-v1",
    nome: "Progresso",
    passos: [
      {
        titulo: "Como no menu do jogo",
        texto: "Veículos, armas, coleções, atividades, Platina e 100%: tudo que conta para o seu progresso, num lugar só.",
      },
      {
        titulo: "Escolha uma seção",
        texto: "Toque numa seção para ver cada item, marcar o que já tem e abrir no mapa.",
        alvo: ".pg-grade, .pg-hub",
      },
      AJUDA,
    ],
  },
};

export const tutorialDaRota = (caminho: string | null): Tutorial | null => (caminho ? TUTORIAIS[caminho] ?? null : null);
