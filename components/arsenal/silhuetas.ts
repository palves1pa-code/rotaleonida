// Silhuetas originais e genéricas por tipo de arma (arte da Rota Leonida).
// Não reproduzem modelos do jogo nem armas reais específicas. viewBox 0 0 120 48.
export const SILHUETAS: Record<string, string> = {
  // faca: lâmina, guarda e cabo
  "corpo-a-corpo":
    "M10 24 Q34 12 66 16 L66 30 L22 30 Q12 30 10 24 Z M66 12 H72 V34 H66 Z M72 18 H104 Q110 18 110 23 Q110 28 104 28 H72 Z M80 21 H84 V25 H80 Z M90 21 H94 V25 H90 Z",
  // contundente: taco (bastão com cabo)
  contundente:
    "M6 21 H12 V29 H6 Z M12 23 L60 21 Q90 16 108 19 Q114 21 114 25 Q114 29 108 31 Q90 34 60 29 L12 27 Z",
  // pistola: ferrolho, empunhadura inclinada, guarda-mato
  pistolas:
    "M24 13 H90 Q94 13 94 17 V22 H62 Q58 22 57 26 L54 40 Q53 43 50 43 H40 Q37 43 38 40 L42 24 H30 Q24 24 24 19 Z M57 24 Q60 32 66 32 L66 28 Q61 28 60 24 Z",
  // revólver: cano, tambor, cabo curvo
  revolveres:
    "M22 15 H74 V21 H22 Z M62 14 H82 Q86 14 86 18 V26 Q86 29 83 29 H62 Z M70 28 Q68 36 70 43 Q71 45 74 45 H82 Q84 45 84 42 Q80 34 84 28 Z M60 28 Q60 35 66 35 V31 Q63 31 63 28 Z",
  // espingarda: cano longo, guarda-mão, coronha
  espingardas:
    "M6 17 H74 V22 H6 Z M30 22 H52 V27 H30 Z M70 15 H90 L112 22 Q116 24 114 28 L112 33 Q110 36 106 34 L88 27 H70 Z M74 27 Q74 33 80 33 V29 Q77 29 77 27 Z",
  // submetralhadora: corpo curto, carregador reto, coronha retrátil
  submetralhadoras:
    "M14 18 H22 V22 H14 Z M22 15 H82 V27 H22 Z M44 27 H52 L54 44 H46 Z M66 27 H76 L74 38 H66 Z M82 18 H104 V22 H86 V27 H104 V31 H82 Z",
  // fuzil de assalto: cano, carregador curvo, coronha
  "fuzis-assalto":
    "M4 18 H30 V21 H4 Z M30 15 H84 V27 H30 Z M50 27 H58 Q60 36 66 42 L60 46 Q52 40 50 30 Z M70 27 H78 L76 38 H70 Z M84 16 L112 20 V34 L104 34 L84 27 Z M46 11 H64 V15 H46 Z",
  // fuzil tático: trilho, mira holográfica, carregador reto
  "fuzis-taticos":
    "M4 18 H28 V21 H4 Z M28 15 H84 V27 H28 Z M28 12 H70 V15 H28 Z M48 7 H60 V12 H48 Z M48 27 H56 L57 42 H49 Z M70 27 H78 L76 38 H70 Z M84 15 H110 V22 H96 V30 H84 Z",
  // fuzil de precisão: cano bem longo, luneta, bipé
  "fuzis-precisao":
    "M2 19 H48 V22 H2 Z M48 16 H86 V26 H48 Z M52 8 H80 Q83 8 83 11 Q83 14 80 14 H52 Q49 14 49 11 Q49 8 52 8 Z M60 14 H64 V16 H60 Z M70 26 Q70 32 76 32 V28 Q73 28 73 26 Z M86 16 L114 22 L112 36 L104 36 L86 26 Z M20 22 L12 40 H15 L23 22 Z",
  // metralhadora: cano grosso, caixa de munição, bipé
  metralhadoras:
    "M2 18 H36 V23 H2 Z M36 14 H88 V28 H36 Z M44 28 H64 V40 H44 Z M74 28 Q74 34 80 34 V30 Q77 30 77 28 Z M88 15 L112 19 V33 L88 27 Z M14 23 L8 40 H12 L18 23 Z M18 23 L24 40 H20 L15 23 Z",
  // lança-foguetes: tubo, ogiva, empunhadura
  lancadores:
    "M8 18 L22 14 V30 L8 26 Z M22 15 H104 V29 H22 Z M104 13 H112 V31 H104 Z M50 29 H58 L56 42 H48 Z M70 29 H78 L76 40 H68 Z M54 9 H66 V15 H54 Z",
  // granada: corpo, alavanca, pino
  arremessaveis:
    "M60 14 Q78 14 78 30 Q78 46 60 46 Q42 46 42 30 Q42 14 60 14 Z M54 8 H66 V14 H54 Z M66 8 L78 12 L78 26 L74 26 L74 15 L66 12 Z M44 6 Q40 6 40 10 Q40 14 44 14 Q48 14 48 10 H45 Q45 11 44 11 Q43 11 43 10 Q43 9 44 9 H54 V11 H48",
};
