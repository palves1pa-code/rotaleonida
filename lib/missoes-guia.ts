// Dados de missões para as páginas de dica (lista de missões e perdíveis).
// Os textos de perdíveis estão em PT nos dados; a versão em inglês abaixo foi escrita por nós.
import "server-only";
import missoes from "@/data/missoes.json";

type Fonte = { nome: string; url: string };
type Perdivel = { texto: string; fonte: Fonte };
type Principal = { id: string; titulo: string; original: string | null; capitulo: number; ordem: number; protagonistas: string[] | null; perdiveis?: Perdivel[] };
type Capitulo = { numero: number; titulo: string; original: string | null; pontoSemRetorno?: string; perdiveis?: Perdivel[] };
type Secundaria = { tipo?: string };

const M = missoes as unknown as { capitulos: Capitulo[]; principais: Principal[]; secundarias: Secundaria[] };
export const CAPITULOS = M.capitulos;
export const PRINCIPAIS = [...M.principais].sort((a, b) => a.capitulo - b.capitulo || a.ordem - b.ordem);
export const SECUNDARIAS = M.secundarias;
export const missaoPorId = (id?: string) => PRINCIPAIS.find((m) => m.id === id);

export const PERDIVEIS_EN: Record<string, string> = {
  "Tarefas da Shirley (O Rum da Shirley e Roubar a Scooter): somem quando o capítulo acaba.": "Shirley's errands (Get Shirley's Rum and Steal the Scooter): they disappear when the chapter ends.",
  "As 5 revistas da casa do Jason (quarto, sala, galpão e deck dos fundos): pegue antes de perder o acesso à casa.": "The 5 magazines in Jason's house (bedroom, living room, shed and back deck): grab them before you lose access to the house.",
  "Revólver H&L .38 do Donnie (arma única), nas primeiras missões com ele.": "Donnie's H&L .38 revolver (unique weapon), during the first missions with him.",
  "Revistas do Starlet Motel: Help Me Help You Help Me (recepção) e The Wizard Wang (refeitório).": "Starlet Motel magazines: Help Me Help You Help Me (front desk) and The Wizard Wang (dining room).",
  "Cartas colecionáveis do motel: Vicki (banheiro do escritório), Victor Maravilla (geladeira da cozinha) e Bryson Powers (lavanderia).": "Motel trading cards: Vicki (office bathroom), Victor Maravilla (kitchen fridge) and Bryson Powers (laundry room).",
  "Adversário de sinuca do Delights: jogue antes de Checking Out.": "Pool opponent at Delights: play before Checking Out.",
  "Corrida contra o Yago: tem tempo limitado (ampulheta) e pode travar a sequência do Yago se for perdida.": "Race against Yago: it is timed (hourglass icon) and missing it can lock Yago's missions.",
  "Buscar a Shayna: carona com tempo limitado; pode aparecer no Cap. III ou no IV.": "Pick Up Shayna: a timed ride; it can show up in Chapter III or IV.",
  "Murais do 1010: abra o post do artista no Snapmatic e fotografe os 5 murais antes do assalto ao Sinfrontera.": "1010 murals: open the artist's Snapmatic post and photograph the 5 murals before the Sinfrontera heist.",
  "Pfister Growler rosa da Vanessa: resolva o quebra-cabeça do laptop no apartamento do Boobie para achar o código da garagem.": "Vanessa's pink Pfister Growler: solve the laptop puzzle in Boobie's apartment to get the garage code.",
  "Revistas do apartamento: Passion B.C. (perto da banheira) e Two Pricks in the Bush (mesa em frente à TV).": "Apartment magazines: Passion B.C. (by the bathtub) and Two Pricks in the Bush (table in front of the TV).",
  "Apresentação do Dwnfly: na cena da boate, gire o botão de graves da pista de dança.": "Dwnfly's set: in the nightclub scene, turn the bass knob on the dance floor.",
  "Dia de Piscina e A Festa do Eddie Acosta: missões opcionais perdíveis.": "Pool Day and Eddie Acosta's party: missable optional missions.",
  "Na fuga do assalto, escolha a rota pela água e fuja no jet ski Seashark: isso libera uma conversa exclusiva na sessão de Lucia com a conselheira, só na primeira vez.": "In the heist escape, take the water route on the Seashark jet ski: it unlocks an exclusive line in Lucia's session with the counselor, only the first time.",
  "Logo depois de Pipework, pegue no quintal a caixa de charutos Macizo que Mandy joga pela janela (3 charutos que aumentam o Foco).": "Right after Pipework, pick up the Macizo cigar box Mandy throws out the window into the yard (3 cigars that boost Focus).",
  "Depois de Down to Earth, volte à casa do Jason e aceite meditar com a Lucia na sacada (Meditate with Lucia). Some no fim do capítulo. Troféu Positive Mental Attitude: há divergência. A GTABase diz que talvez conte; a PowerPyx afirma que já foi confirmado que esta meditação não é necessária.": "After Down to Earth, go back to Jason's house and accept to meditate with Lucia on the balcony (Meditate with Lucia). It disappears at the end of the chapter. Sources disagree on the Positive Mental Attitude trophy: GTABase says it may count; PowerPyx says it is confirmed not to be required.",
  "Depois de Building a Life, faça Ring the Bell! (noitada com Cal no Rusty Anchor): a missão opcional é perdível.": "After Building a Life, do Ring the Bell! (a night out with Cal at the Rusty Anchor): the optional mission is missable.",
  "No iate, fale com o casal perto da grade do convés do meio para ganhar um par de óculos de sol para a Lucia.": "On the yacht, talk to the couple by the railing on the middle deck to get a pair of sunglasses for Lucia.",
  "Logo depois de Girls' Trip, vá ao Delights ver a apresentação especial da Vicki. O encontro tem tempo limitado e some depois.": "Right after Girls' Trip, go to Delights for Vicki's special show. It is timed and disappears afterwards.",
  "Em Slam Dunk, procure dinheiro extra na pista de pouso antes de ir embora com os analgésicos.": "In Slam Dunk, look for extra cash on the airstrip before leaving with the painkillers.",
  "Em Checking Out, pegue a espingarda que está em cima da cama do quarto antes de sair.": "In Checking Out, take the shotgun on the bedroom bed before you leave.",
  "Continuação do Halifax: se recusar a estátua, ligue para ele antes do fim do Capítulo III, senão as partes 2 e 3 somem. O relógio Crowex só é oferecido na primeira vez.": "Halifax follow-up: if you turn down the statue, call him before Chapter III ends, or parts 2 and 3 disappear. The Crowex watch is only offered the first time.",
  "Em The Missing Link, volte à sala das fotos e pegue no chão a pistola 1992 do Monty (arma única).": "In The Missing Link, go back to the photo room and pick up Monty's 1992 pistol from the floor (unique weapon).",
  "Em Safe Word, complete as três etapas do arrombamento opcional na base do Raul para levar a Kalinga .50 do Gil e mais US$ 1.500.": "In Safe Word, finish the three steps of the optional break-in at Raul's base to take Gil's Kalinga .50 and an extra $1,500.",
  "Ao sair do apartamento do Boobie em Ocean Beach, o quebra-cabeça do laptop (que leva ao Pfister Growler rosa da Vanessa) some de vez.": "Once you leave Boobie's apartment in Ocean Beach, the laptop puzzle (which leads to Vanessa's pink Pfister Growler) is gone for good.",
  "Depois de Party Hard, a missão opcional Bad Driver! (Felipe, em Millport) fica disponível e some quando você começa Power Play.": "After Party Hard, the optional mission Bad Driver! (Felipe, in Millport) becomes available and disappears once you start Power Play.",
  "Depois de Child's Play, a Lucia pode receber a ligação da Shayna (This Is a Free Call From…). Faça assim que o marcador de ampulheta aparecer.": "After Child's Play, Lucia may get Shayna's call (This Is a Free Call From…). Do it as soon as the hourglass marker shows up.",
  "No tiroteio final do VCIA Takedown, pegue no chão a LMG-6 do Francisco antes de entrar na van de fuga.": "In the final shootout of VCIA Takedown, pick up Francisco's LMG-6 from the floor before getting into the getaway van.",
};
