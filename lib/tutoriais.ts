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
    id: "outfit-v1",
    nome: "Outfit",
    passos: [
      {
        titulo: "Monte seu outfit",
        texto: "Escolha Jason ou Lucia e uma peça por parte do corpo. O site soma o preço e mostra em quais lojas comprar.",
      },
      {
        titulo: "Ou comece por um look pronto",
        texto: "Looks inspirados em filmes e por ocasião. Toque em “Usar este look” e ele vai inteiro para o montador.",
        alvo: ".looks-filme",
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
    id: "oficina-v2",
    nome: "Oficina",
    passos: [
      {
        titulo: "Oficina",
        texto: "Escolha um carro, veja atributos, valor e onde achar no mapa.",
      },
      {
        titulo: "Filtre por classe",
        texto: "Busque pelo nome ou toque numa classe (sedã, muscle, moto, Standouts...) para encurtar a lista.",
        alvo: ".montador-filtros",
      },
      {
        titulo: "Escolha o carro",
        texto: "Toque num carro desta fileira para ver a ficha dele.",
        alvo: ".montador-bases",
      },
      {
        titulo: "Carros de filme",
        texto: "As versões do jogo que mais lembram carros famosos do cinema, com foto e rota por todos eles.",
        alvo: ".looks-filme",
      },
      {
        titulo: "Compare lado a lado",
        texto: "Escolha até 3 carros e veja quem ganha em cada atributo.",
        alvo: ".comparador",
      },
      {
        titulo: "Catálogo de veículos",
        texto: "Todos os modelos e Standouts, com conjunto, valor de venda, custo de registro e região. Os que já estão no mapa têm o botão Ver no mapa.",
        alvo: ".catalogo-veiculos",
      },
      AJUDA,
    ],
  },
  "/armeiro": {
    id: "armeiro-v1",
    nome: "Armeiro",
    passos: [
      {
        titulo: "Armeiro",
        texto: "Escolha uma arma, veja atributos, preço e onde comprar.",
      },
      {
        titulo: "Escolha a arma",
        texto: "Toque numa arma desta fileira para ver a ficha dela.",
        alvo: ".montador-bases",
      },
      {
        titulo: "Compare lado a lado",
        texto: "Escolha até 3 armas e veja quem ganha em cada atributo.",
        alvo: ".comparador",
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
};

export const tutorialDaRota = (caminho: string | null): Tutorial | null => (caminho ? TUTORIAIS[caminho] ?? null : null);
