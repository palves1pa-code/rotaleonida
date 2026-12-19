// Comandos do GTA 6 no esquema Padrão (PS5 / Xbox Series X|S).
// Fonte: doc de comandos do Rota Leonida (19/12/2026), compilado do post de comandos do El Professor (YouTube)
// e cruzado com GTA6Pocket, Rackoon e LeonidaGaming. Itens com uma fonte só levam nota "relato";
// itens sem confirmação em guia levam nota "confirmar".
//
// Botões escritos como [X] [O] [Q] [T] (×/A, ○/B, □/X, △/Y), [L1] [R1] [L2] [R2] [L3] [R3],
// [↑] [↓] [←] [→], [TP] (Touchpad/View) e [OPT] (Options/Menu). A página troca pelo nome certo de cada console.

export type Plataforma = "ps" | "xbox";
export type Nota = "relato" | "confirmar";

export const ROTULOS: Record<Plataforma, Record<string, string>> = {
  ps: {
    X: "×", O: "○", Q: "□", T: "△", L1: "L1", R1: "R1", L2: "L2", R2: "R2", L3: "L3", R3: "R3",
    "↑": "↑", "↓": "↓", "←": "←", "→": "→", TP: "Touchpad", OPT: "Options",
  },
  xbox: {
    X: "A", O: "B", Q: "X", T: "Y", L1: "LB", R1: "RB", L2: "LT", R2: "RT", L3: "LS", R3: "RS",
    "↑": "↑", "↓": "↓", "←": "←", "→": "→", TP: "View", OPT: "Menu",
  },
};

/** Partes do controle desenhado. AE e AD são os analógicos (mover e clicar: L3/R3). */
export type Botao =
  | "L2" | "R2" | "L1" | "R1" | "AE" | "AD"
  | "X" | "O" | "Q" | "T" | "↑" | "↓" | "←" | "→" | "TP" | "OPT";

export const NOME_BOTAO: Record<Botao, string> = {
  L2: "[L2]", R2: "[R2]", L1: "[L1]", R1: "[R1]",
  AE: "Analógico esquerdo [L3]", AD: "Analógico direito [R3]",
  X: "[X]", O: "[O]", Q: "[Q]", T: "[T]",
  "↑": "Direcional [↑]", "↓": "Direcional [↓]", "←": "Direcional [←]", "→": "Direcional [→]",
  TP: "[TP]", OPT: "[OPT]",
};

export type Acao = { t: string; nota?: Nota };
export type Modo = { id: string; nome: string; dica?: string; botoes: Partial<Record<Botao, Acao[]>> };

const a = (t: string, nota?: Nota): Acao => ({ t, nota });

export const MODOS: Modo[] = [
  {
    id: "a-pe",
    nome: "A pé",
    botoes: {
      AE: [a("Mover"), a("Clique: correr (clique de novo para ir mais rápido)"), a("[L3] + [R3]: Focus (câmera lenta, destaca itens, sons e inimigos)")],
      AD: [a("Olhar / câmera"), a("Segure: olhar para trás"), a("Segure [L2] + [R3]: olhar em 1ª pessoa parado")],
      X: [a("Pular / escalar"), a("De novo logo depois de escalar: emendar o pulo"), a("Correndo até um carro: deslizar pelo capô")],
      O: [a("Toque: agachar"), a("Segure: sentar ou encostar (grama e areia senta, parede encosta)")],
      Q: [a("Corpo a corpo"), a("Encostado num veículo, segure: empurrar ou desvirar")],
      T: [a("Interagir (portas, itens, veículos)")],
      L1: [a("Toque: sacar / guardar arma"), a("Segure: inventário (armas, itens, colete, acessórios)")],
      R1: [a("Entrar / sair da cobertura")],
      L2: [a("Segure: mirar / interagir com a pessoa para quem está olhando")],
      R2: [a("Atirar")],
      "↑": [a("Toque: celular"), a("Segure olhando para um carro + segure [R1]: escanear no WAiNK")],
      "↓": [a("Toque: HUD e objetivo"), a("Segure: lugares e tarefas por perto, sem abrir o mapa")],
      "←": [a("Toque: rádio"), a("Segure: menu do rádio"), a("Segurando comida ou bebida: trocar o item da mão")],
      "→": [a("Toque: detonar explosivos"), a("Segure: menu do parceiro"), a("Segure + [R1]: trocar Jason ↔ Lucia (livre a partir do Capítulo 2)")],
      TP: [a("Mapa (nas configurações pode virar troca de câmera)")],
      OPT: [a("Pausa (salvar, configurações)")],
    },
  },
  {
    id: "mira",
    nome: "Mira e armas",
    dica: "Com [L2] segurado",
    botoes: {
      L2: [a("Segure: mirar"), a("[L2] + [R2]: jogar granada / sacar arma rápido")],
      R2: [a("Atirar / arremessar"), a("Segure: cozinhar a granada")],
      T: [a("Troca rápida de arma")],
      "←": [a("Trocar de ombro / inclinar na cobertura")],
      AD: [a("Clique: zoom da mira, olhar pela luneta, arco do arremesso")],
      "↑": [a("Zoom da luneta +")],
      "↓": [a("Zoom da luneta −")],
      R1: [a("Segure: arremessar o último explosivo rápido")],
      "→": [a("Detonar explosivos plantados"), a("Mirando numa pessoa: Sync Shot (marca o inimigo para o parceiro)")],
      L1: [
        a("Guardar a arma"),
        a("Segure [L1] + [Q]: curar com Zombix", "relato"),
        a("Segure [L1] + [T]: usar adrenalina", "relato"),
        a("Segure [L1] + [R1]: menu do colete · [X] veste / tira"),
      ],
      O: [a("Agachar mirando")],
      Q: [a("Coronhada (sem munição)")],
      X: [a("Com o analógico esquerdo numa direção: rolar para esquivar")],
      AE: [a("Mover / direção da esquiva")],
    },
  },
  {
    id: "luta",
    nome: "Luta e agarrões",
    botoes: {
      L2: [a("Segure: travar no adversário e circular"), a("Olhando para um guarda que não te viu + [T]: assobiar para atrair")],
      Q: [
        a("Soco / chute (toque leve de perto: tapa)"),
        a("Segure: ataque forte"),
        a("Com alguém agarrado: bater ou abater em silêncio"),
        a("Segure, depois aperte várias vezes: imobilizar e estrangular"),
      ],
      X: [a("Logo antes do golpe: esquivar / contra-atacar (depois [Q])"), a("Segure: bloquear")],
      R2: [a("Segure: agarrar (inclusive por trás, furtivo)"), a("Agarrado, analógico na direção + [R2]: arremessar (parede, parapeito, água)")],
      AE: [a("Agarrando: a direção escolhe o golpe"), a("Correndo ([L3]) até o alvo + [Q]: voadora, chute giratório ou placagem")],
      T: [a("Com [L2] olhando para um guarda: assobiar")],
      "→": [a("Com [L2] no alvo: marcar a pessoa (seta na cabeça)")],
    },
  },
  {
    id: "veiculos",
    nome: "Carro, moto e barco",
    botoes: {
      R2: [a("Acelerar"), a("Segure até a resistência do gatilho: limitador de velocidade (só PS5)")],
      L2: [a("Frear / ré")],
      AE: [
        a("Virar"),
        a("Moto: para trás + [R2] empina; para frente + freio faz stoppie"),
        a("Clique: buzina / nitro em aceleração total (se equipado)"),
        a("Viatura: para cima liga a sirene", "relato"),
      ],
      AD: [a("Câmera"), a("Clique: xingar o motorista ou pedestre"), a("Com [←] segurado, para cima: menu do veículo")],
      X: [a("Freio de mão (drift, meia-volta)")],
      O: [a("Toque: faróis (apagado → baixo → alto)"), a("Segure: abaixar no banco e se esconder da polícia")],
      Q: [a("Portada (abre a porta em quem passa) / chute na moto")],
      T: [
        a("Sair do veículo"),
        a("2x parado: sair com motor, farol e rádio ligados · em movimento: pular fora"),
        a("Segure [R2] + [L2] + [T] 2x: tijolo no acelerador"),
        a("Barco, 2x no leme: navega sozinho e você anda pelo convés"),
      ],
      L1: [a("Sacar arma curta")],
      R1: [a("Depois de [L1]: atirar do veículo")],
      "←": [a("Toque: seta esquerda (desliga após a curva)"), a("2x: liga / desliga o rádio"), a("Segure + analógico direito para cima: menu do veículo (janelas, porta-malas, motor, pisca-alerta, capota, neon, âncora)")],
      "→": [a("Toque: seta direita"), a("Segure + [X] (os dois perto do carro): deixar o parceiro dirigir")],
      "↑": [a("Segure: falar com quem está ao lado")],
      "↓": [a("Segure + [OPT] (destino marcado): piloto automático; depois segure [O]")],
      TP: [a("Mapa")],
      OPT: [a("Com [↓] segurado: piloto automático")],
    },
  },
  {
    id: "aeronaves",
    nome: "Avião e helicóptero",
    botoes: {
      R2: [a("Acelerar / subir")],
      L2: [a("Reduzir / descer")],
      AE: [a("Inclinar (para trás sobe, para frente desce)"), a("Clique: trem de pouso"), a("Na pista, com velocidade, para trás: decolar")],
      Q: [a("Leme / girar para um lado")],
      O: [a("Leme / girar para o outro lado")],
      R1: [a("Atirar")],
      L1: [a("Segure: escolher a arma")],
      T: [a("Sair")],
      "↓": [a("Mostra o combustível (amarelo: pouse e troque de aeronave)")],
    },
  },
  {
    id: "bicicleta",
    nome: "Bicicleta",
    botoes: {
      R2: [a("Pedalar")],
      X: [a("Acelerar")],
      L2: [a("Frear / ré")],
      O: [a("Pulo (bunnyhop)")],
      AE: [a("Direção"), a("Clique: campainha")],
      Q: [a("Chute")],
      R1: [a("Atirar")],
      T: [a("Descer")],
    },
  },
  {
    id: "nadar",
    nome: "Nadar",
    botoes: {
      AE: [a("Mover"), a("Clique: nadar mais rápido")],
      R1: [a("Segure: mergulhar")],
      X: [a("Emergir"), a("Na beirada, segure: mergulho com manobra / mortal")],
      L2: [a("Segure: mirar e mover de lado")],
      R2: [a("Atirar")],
      Q: [a("Corpo a corpo")],
    },
  },
  {
    id: "paraquedas",
    nome: "Paraquedas",
    botoes: {
      X: [a("Abrir")],
      AE: [a("Virar")],
      L2: [a("Frear à esquerda")],
      R2: [a("Frear à direita")],
      T: [a("Soltar")],
      R1: [a("Atirar")],
    },
  },
];

/** Linha de tabela: ação e comando (com botões entre colchetes) */
export type Linha = { acao: string; cmd: string; nota?: Nota };
export type Secao = { id: string; titulo: string; intro?: string; linhas: Linha[]; rodape?: string };

const l = (acao: string, cmd: string, nota?: Nota): Linha => ({ acao, cmd, nota });

export const SECOES: Secao[] = [
  {
    id: "a-pe",
    titulo: "A pé: comandos base",
    linhas: [
      l("Mover / olhar", "analógico esquerdo / direito"),
      l("Correr (clique de novo para ir mais rápido)", "[L3]"),
      l("Pular / escalar", "[X]"),
      l("Agachar (toque) / sentar ou encostar (segure)", "[O] / segure [O]"),
      l("Entrar / sair da cobertura", "[R1]"),
      l("Interagir (portas, itens, veículos)", "[T]"),
      l("Corpo a corpo", "[Q]"),
      l("Mirar / interagir com a pessoa para quem está olhando", "segure [L2]"),
      l("Atirar", "[R2]"),
      l("Sacar / guardar arma (toque) · inventário (segure)", "[L1] / segure [L1]"),
      l("Olhar para trás", "segure [R3]"),
      l("Focus (câmera lenta, destaca itens, sons e inimigos)", "[L3] + [R3]"),
      l("Olhar em 1ª pessoa parado (ler placa de perto)", "segure [L2] + [R3]"),
      l("Celular (toque) / WAiNK (segure)", "[↑] / segure [↑]"),
      l("Rádio (toque) / menu do rádio (segure)", "[←] / segure [←]"),
      l("HUD e objetivo (toque) / lugares por perto (segure)", "[↓] / segure [↓]"),
      l("Detonar explosivos (toque) / menu do parceiro (segure)", "[→] / segure [→]"),
      l("Trocar Jason ↔ Lucia", "segure [→] + [R1]"),
      l("Mapa", "[TP]"),
      l("Pausa (salvar, configurações)", "[OPT]"),
    ],
    rodape:
      "Focus só funciona depois de liberado na história. A troca livre de personagem começa no Capítulo 2. Segurando [L2] numa pessoa, carro ou animal, [T] costuma ser a opção amigável e [O] a agressiva (relato).",
  },
  {
    id: "mira",
    titulo: "Mira, armas e explosivos",
    intro: "Tudo aqui é com [L2] segurado.",
    linhas: [
      l("Atirar / arremessar (segure para cozinhar a granada)", "[R2]"),
      l("Troca rápida de arma", "[T]"),
      l("Trocar de ombro / inclinar na cobertura", "[←]"),
      l("Zoom da mira / luneta / arco do arremesso", "[R3]"),
      l("Zoom da luneta + / −", "[↑] / [↓]"),
      l("Arremessar o último explosivo rápido", "segure [R1]"),
      l("Detonar explosivos plantados", "[→]"),
      l("Guardar a arma", "[L1]"),
      l("Agachar mirando", "[O]"),
      l("Coronhada (sem munição)", "[Q]"),
      l("Rolar para esquivar", "segure [L2] + analógico esquerdo na direção + [X]"),
      l("Sync Shot (marca o inimigo para o parceiro; você atira no seu, ele no marcado)", "segure [L2] + [→]"),
      l("Jogar granada", "[L2] + [R2]"),
      l("Curar com Zombix", "segure [L1] + [Q]", "relato"),
      l("Usar adrenalina", "segure [L1] + [T]", "relato"),
      l("Colete: abrir menu / vestir ou tirar", "segure [L1] + [R1] / [X]"),
    ],
  },
  {
    id: "luta",
    titulo: "Luta corpo a corpo e agarrões",
    linhas: [
      l("Travar no adversário / circular", "segure [L2]"),
      l("Soco / chute (toque leve de perto = tapa)", "[Q]"),
      l("Ataque forte", "segure [Q]"),
      l("Bloquear", "segure [X]"),
      l("Esquivar / contra-atacar (logo antes do golpe; depois [Q])", "[X]"),
      l("Agarrar (inclusive por trás, furtivo)", "segure [R2]"),
      l("Bater / abater em silêncio quem agarrou", "[Q]"),
      l("Imobilizar e estrangular", "segure [Q], depois [Q] repetido"),
      l("Suplex (Jason)", "agarre por trás: segure [R2], segure [Q] e solte; analógico esquerdo para trás + [Q]"),
      l("Triângulo voador (Lucia)", "agarre de frente: segure [R2], analógico esquerdo para baixo, [Q] repetido"),
      l("Outros golpes agarrando (a direção escolhe)", "segure [R2] + analógico esquerdo + [Q]"),
      l("Arremessar quem agarrou (parede, parapeito, água)", "segure [R2], analógico na direção, [R2] de novo"),
      l("Golpe correndo (voadora, chute giratório da Lucia, placagem, conforme a distância)", "corra com [L3] até o alvo + [Q]"),
      l("Cotovelada voadora", "pule de um lugar alto + [Q]"),
      l("Assobiar para atrair um guarda que não te viu", "segure [L2] olhando para ele + [T]"),
      l("Marcar pessoa (seta na cabeça)", "segure [L2] no alvo + [→]"),
    ],
  },
  {
    id: "parceiro",
    titulo: "Parceiro (Jason e Lucia)",
    intro: "O menu do parceiro abre segurando [→]. As opções mudam com a situação. Cuidado: um toque rápido em [→] detona explosivos em vez de abrir o menu.",
    linhas: [
      l("Trocar de personagem", "segure [→] + [R1]"),
      l("Separar na fuga (tira o ícone de “casal procurado”)", "segure [→] + [T]"),
      l("Parceiro dirige", "segure [→] + [X]"),
      l("Distrair a polícia quando procurado (cai 1 estrela)", "segure [→] + [T]"),
      l("No carro, com o parceiro dirigindo: separar e ficar com o carro / acelerar-diminuir / encostar", "[T] · [Q] · [X] no menu"),
      l("Chamar o parceiro", "segure [→] + [T]", "confirmar"),
      l("Conversar / dar a mão", "[L2] quando oferecido / segure [R2] andando ao lado"),
      l("Entregar arma, bolsa de saque ou mandar vender o saque", "pelo menu do parceiro (segure [→] e escolha)"),
      l("Dividir comida ou bebida", "segure o item, mire no parceiro com [L2], [T]", "relato"),
      l("Comprar para o parceiro na loja", "[Q] compra para ele, [T] para você", "relato"),
      l("Reunir de novo", "segure [→] + [T] de novo, ou no mapa sobre a atividade + [T]"),
    ],
  },
  {
    id: "celular",
    titulo: "Celular, mapa e interface",
    linhas: [
      l("Abrir o celular", "[↑]"),
      l("Lembretes do celular (tarefas e mensagens importantes)", "[↑], depois [Q]"),
      l("WAiNK: escanear carro (trava, alarme, rastreador, valor)", "segure [↑] olhando para o carro + segure [R1]"),
      l("Recusar ligação (cuidado com ligação da história)", "[O] quando tocar"),
      l("Mapa / marcar destino", "[TP] · [X] no mapa"),
      l("Rota rápida para o marcador visível", "segure [↓] + [R3]", "relato"),
      l("Lugares e tarefas por perto sem abrir o mapa", "segure [↓]"),
      l("HUD e objetivo / dados do veículo", "[↓]"),
      l("Rádio a pé", "equipe fones pelo inventário (segure [L1] + [R1], Itens); estação no menu, liga/desliga no [X]"),
      l("Trocar boné, óculos ou máscara (muda o reconhecimento da polícia)", "segure [L1] + [R1] (Itens) e escolha"),
      l("Táxi / RydeMe: pedir pressa (+$5, até 2x)", "segure [L2] no motorista + [Q]"),
      l("Táxi / RydeMe: pular a viagem ($100)", "segure [L2] + segure [T]"),
      l("Ônibus / trem: pular a viagem", "[X] sentado ou segurando"),
    ],
  },
  {
    id: "veiculos",
    titulo: "Veículos: carro, moto e barco",
    linhas: [
      l("Acelerar / frear e ré / virar", "[R2] / [L2] / analógico esquerdo"),
      l("Freio de mão (drift, meia-volta)", "[X]"),
      l("Buzina / nitro em aceleração total (se equipado)", "[L3]"),
      l("Faróis apagado → baixo → alto (toque) / abaixar no banco e se esconder da polícia (segure)", "[O] / segure [O]"),
      l("Setas esquerda / direita (desligam após a curva)", "toque [←] / [→]"),
      l("Menu do veículo (rádio, faróis, janelas, porta-malas, motor, pisca-alerta, capota, neon, âncora)", "segure [←] + analógico direito para cima; [L1] / [R1] trocam a opção"),
      l("Ligar / desligar o rádio", "[←] 2x"),
      l("Sacar arma curta / atirar do veículo", "[L1], depois [R1]"),
      l("Portada (abre a porta em quem passa) / chute na moto", "[Q]"),
      l("Xingar motorista ou pedestre", "[R3]"),
      l("Falar com quem está ao lado", "segure [↑]"),
      l("Sair do veículo", "[T]"),
      l("Sair com motor, farol e rádio ligados (parado) / pular fora (em movimento)", "[T] 2x"),
      l("Tijolo no acelerador (você pula, o carro ou a lancha segue sozinho)", "segure [R2] + [L2] + [T] 2x"),
      l("Piloto automático (destino marcado antes)", "segure [↓] + [OPT] (câmera cinematográfica), depois segure [O]; velocidade em [L2] / [R2]"),
      l("Empinar a moto / stoppie", "analógico esquerdo para trás + [R2] / para frente + freio"),
      l("Sirene (viatura, ambulância, bombeiro)", "analógico esquerdo para cima", "relato"),
      l("Limitador de velocidade (só PS5)", "segure [R2] até o ponto de resistência do gatilho"),
      l("Barco navegando sozinho e andar pelo convés", "[T] 2x no leme"),
      l("Barco: âncora / neon", "menu do veículo (segure [←], analógico direito para cima)"),
      l("Deixar o parceiro dirigir (os dois perto do carro)", "segure [→] + [X]"),
    ],
    rodape:
      "Piloto automático: em Configurações → Jogabilidade → Direção automática, escolha Restrito (só situações seguras) ou Sem restrições (qualquer situação, pode bater). No modo normal ele respeita o trânsito. Para empurrar ou desvirar um veículo a pé, encoste nele (ou clique [L3] ao lado) e segure [Q]: desvira carro capotado, tira barco da areia e leva carro sem gasolina ao posto. Não funciona com veículo pesado demais, fôlego acabado ou ladeira forte.",
  },
  {
    id: "outros",
    titulo: "Aeronaves, bicicleta, nado e paraquedas",
    linhas: [
      l("Avião / helicóptero: acelerar e subir · reduzir e descer", "[R2] · [L2]"),
      l("Avião / helicóptero: inclinar (para trás sobe, para frente desce)", "analógico esquerdo"),
      l("Avião / helicóptero: leme / girar", "[Q] e [O]"),
      l("Avião / helicóptero: trem de pouso · atirar · escolher arma · sair", "[L3] · [R1] · segure [L1] · [T]"),
      l("Decolar", "velocidade na pista (hidroavião: água aberta) + analógico para trás"),
      l("Bicicleta: pedalar · acelerar · frear e ré", "[R2] · [X] · [L2]"),
      l("Bicicleta: pulo · campainha · chute · atirar · descer", "[O] · [L3] · [Q] · [R1] · [T]"),
      l("Nadar: mais rápido · mergulhar · emergir", "[L3] · segure [R1] · [X]"),
      l("Nadar: mirar e mover de lado · atirar · corpo a corpo", "segure [L2] · [R2] · [Q]"),
      l("Mergulho com manobra / mortal", "segure [X] na beirada da água"),
      l("Paraquedas: abrir · virar · frear esquerda / direita · soltar · atirar", "[X] · analógico esquerdo · [L2] / [R2] · [T] · [R1]"),
    ],
    rodape:
      "Aeronave não registra, não guarda em garagem e não abastece. O combustível aparece no [↓]; amarelo quer dizer pouse e troque.",
  },
  {
    id: "esportes",
    titulo: "Esportes e atividades",
    intro: "Padrão geral: segure [L2] para mirar, segure [R2] para carregar, solte para executar.",
    linhas: [
      l("Golfe / minigolfe", "mirar: segure [L2] · tacada: segure e solte [R2] no marcador · taco: [←] / [→] · telêmetro: [R1] · prévia: [R3]"),
      l("Sinuca", "mirar: segure [L2] (+ analógico) · ajustar taco: [T] · tacada: segure e solte [R2] (ou puxe e solte o analógico esquerdo) · pular a vez do adversário: segure [X]"),
      l("Basquete", "pegar a bola: [L1] · mirar: segure [L2] · arremessar: segure e solte [R2]"),
      l("Pesca", "levantar a vara: segure [L2] · arremessar: segure e solte [R2] · fisgar: [R2] · recolher: gire o analógico direito"),
    ],
  },
];

export const ESQUEMAS: { acao: string; padrao: string; classico: string; canhoto: string }[] = [
  { acao: "Mover / olhar", padrao: "analógico esq. / dir.", classico: "igual", canhoto: "invertidos" },
  { acao: "Correr", padrao: "[L3]", classico: "[X]", canhoto: "[R3]" },
  { acao: "Pular / escalar", padrao: "[X]", classico: "[Q]", canhoto: "[X]" },
  { acao: "Corpo a corpo", padrao: "[Q]", classico: "[O]", canhoto: "[Q]" },
  { acao: "Agachar", padrao: "[O]", classico: "[L3]", canhoto: "[O]" },
  { acao: "Mirar / interagir", padrao: "segure [L2]", classico: "segure [L2]", canhoto: "segure [R2]" },
  { acao: "Atirar", padrao: "[R2]", classico: "[R2]", canhoto: "[L2]" },
  { acao: "Cobertura", padrao: "[R1]", classico: "[R1]", canhoto: "[L1]" },
  { acao: "Sacar / guardar arma", padrao: "[L1]", classico: "[L1]", canhoto: "[R1]" },
  { acao: "Olhar para trás", padrao: "segure [R3]", classico: "segure [R3]", canhoto: "segure [L3]" },
];

export const MUDOU_GTA5: { acao: string; antes: string; agora: string }[] = [
  { acao: "Correr", antes: "[X] repetido", agora: "[L3]" },
  { acao: "Pular", antes: "[Q]", agora: "[X]" },
  { acao: "Soco", antes: "[O]", agora: "[Q]" },
  { acao: "Agachar", antes: "[L3]", agora: "[O]" },
  { acao: "Freio de mão", antes: "[R1]", agora: "[X]" },
  { acao: "Atirar do carro", antes: "[L1] + [R1]", agora: "[R1]" },
  { acao: "Farol", antes: "direcional", agora: "[O]" },
  { acao: "Trocar de personagem", antes: "segurar [↓]", agora: "segurar [→] + [R1]" },
];

export const MACETES: Linha[] = [
  l("Deslizar pelo capô", "corra até o carro e aperte [X]"),
  l("Emendar pulo", "[X] de novo logo depois de escalar"),
  l("Mergulho com manobra", "segure [X] na beirada"),
  l("Sentar / encostar", "segure [O] (grama e areia senta, parede encosta). Apoiar em parapeito: [L3] ao lado dele"),
  l("Menu escondido do carro", "segure [←] + analógico direito para cima (janelas, porta-malas, motor, pisca-alerta, capota, neon, âncora)"),
  l("Piloto automático", "destino marcado + segure [↓] + [OPT] + segure [O]"),
  l("Abaixar no banco", "segure [O] dirigindo (o toque é farol; segurar esconde da polícia)"),
  l("Setas", "toque [←] / [→] dirigindo"),
  l("Sair com motor ligado", "[T] 2x parado. Em movimento, pula fora"),
  l("Tijolo no acelerador", "segure [R2] + [L2] + [T] 2x"),
  l("Portada / chute", "[Q] dirigindo ou na moto / bike"),
  l("Desvirar / empurrar carro", "encoste e segure [Q]"),
  l("Barco navega sozinho", "[T] 2x no leme; âncora pelo menu do veículo"),
  l("Focus", "[L3] + [R3] (destaca itens, sons e inimigos; mirar em membros fere sem matar)"),
  l("Primeira pessoa parado", "segure [L2] + [R3]"),
  l("Escanear carro no WAiNK", "segure [↑] + segure [R1] olhando para o carro"),
  l("Lugares por perto sem mapa", "segure [↓]"),
  l("Lembretes do celular", "[↑], depois [Q]"),
  l("Separar Jason e Lucia na fuga", "segure [→] + [T]"),
  l("Distrair a polícia", "segure [→] + [T] quando procurado"),
  l("Dedo do meio", "desarmado, segure [L2] na pessoa + [R1] (no carro, só [R1])", "confirmar"),
  l("Xingar motorista", "[R3] dirigindo"),
  l("Assobiar para o guarda", "segure [L2] + [T]"),
  l("Sync Shot", "mirando, segure [L2] + [→]"),
  l("Rolar esquivando", "mirando, analógico + [X]"),
  l("Voadora correndo / cotovelada voadora", "[L3] até ele + [Q] · pular de um lugar alto + [Q]"),
  l("Suplex do Jason / triângulo voador da Lucia", "veja a tabela de luta"),
  l("Trocar o visual na fuga", "segure [L1] + [R1] (Itens), tire ou troque boné e óculos; roupa reserva no porta-malas"),
  l("Acalmar policial de 1 estrela", "sem arma na mão, segure [L2] no policial e escolha acalmar (nem sempre funciona)"),
  l("Render-se", "segure [R1] no aviso (até 2 estrelas, sem arma). Para resistir: [Q] repetido ao ser agarrado (+1 estrela se escapar)"),
  l("Trocar bebida / comida de mão", "[←] segurando o item"),
  l("Arremessar cigarro aceso", "fumando, segure [L2] + [R2]", "relato"),
  l("Rádio a pé", "fones equipados pelo inventário"),
  l("Recusar ligação", "[O]"),
  l("Limitador de cruzeiro (PS5)", "segure [R2] até a resistência do gatilho"),
  l("Piscar o farol 2x atrás de um carro faz o motorista sair da frente", "[O] 2x", "confirmar"),
];

export const AJUSTES: { titulo: string; texto: string }[] = [
  { titulo: "Mira", texto: "Jogabilidade → Combate: Travar mira, Parcial ou Mira livre, e a intensidade da assistência." },
  { titulo: "Sensibilidade", texto: "Visão e mira separadas, aceleração e curva de resposta (Padrão ou Linear). Dá para inverter olhar, movimento, mapa 3D e aeronaves." },
  { titulo: "Velocidade de movimento", texto: "Andar → Correr e velocidade em combate." },
  { titulo: "Acessibilidade", texto: "Minijogos simplificados (menos apertar repetido), assistência para apertar ou segurar botão, Focus no Touchpad / View, combate acessível, dano reduzido ao veículo e piloto automático sem restrições." },
  { titulo: "DualSense", texto: "Vibração e háptica, zonas inativas, resistência e vibração dos gatilhos, limitador adaptável, barra de luz e alto-falante do controle (rádio da polícia, celular, GPS)." },
  { titulo: "Assistência para atirar de veículos", texto: "Em Jogabilidade: mira sozinha em alvos próximos enquanto você dirige." },
];

export const FONTES = [
  { nome: "Post de comandos do El Professor (YouTube)", url: "" },
  { nome: "GTA6Pocket", url: "https://gta6pocket.com/pt/controles/" },
  { nome: "Rackoon", url: "https://rackoon.com.br/blog/gta-6-controles-ps5-xbox" },
  { nome: "LeonidaGaming", url: "https://leonidagaming.com/articles/gta-6-controls.html" },
];
