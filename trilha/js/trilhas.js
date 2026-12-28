// As trilhas são listas de trechos. Para criar uma nova, copie uma e mude os trechos.
//   livre     estrada de chão              { len, sobe }
//   atoleiro  poço de barro                { len, fundo (m), w (0 a 1, quão mole), larg (m) }
//   rio       travessia de água            { len, fundo (m de água) }
//   pedras    lajeado com pedra solta      { len, alt, sobe }
//   valeta    erosão funda nas rodeiras    { len, fundo, sobe }
//   lateral   pista inclinada de lado      { len, tomba (rad), sobe }
//   troncos   estiva de troncos no chão    { len, sobe }
//   degraus   lajes de pedra em escada   { len, alt, sobe }
//   ovos      buracos alternados que levantam roda { len, fundo, sobe }
//   pinguela  duas pranchas sobre a vala   { len }
export const TRILHAS = [
  {
    id: 'nono', nome: 'Picada do Nono', nivel: 'Leve', semente: 11, premio: 1800,
    desc: 'Manhã de sol no meio da araucária. Barro ainda tem fundo firme: boa para pegar a mão.',
    clima: 'sol', molhado: 0.12, curva: 0.42, mata: { araucaria: 0.62, folhosa: 0.3, xaxim: 0.08 },
    lados: [0.30, 0.16], medalhas: [150, 200, 280],
    secoes: [
      { t: 'livre', len: 46, sobe: 1.5 },
      { t: 'atoleiro', len: 16, fundo: 0.38, w: 0.8, larg: 6 },
      { t: 'livre', len: 40, sobe: 4 },
      { t: 'troncos', len: 12, sobe: 0 },
      { t: 'livre', len: 38, sobe: -3 },
      { t: 'rio', len: 20, fundo: 0.38 },
      { t: 'livre', len: 36, sobe: 5 },
      { t: 'atoleiro', len: 24, fundo: 0.52, w: 0.88, larg: 6.5 },
      { t: 'livre', len: 34, sobe: 3 },
      { t: 'pedras', len: 28, alt: 0.27, sobe: 2.5 },
      { t: 'livre', len: 34, sobe: -4 },
      { t: 'atoleiro', len: 30, fundo: 0.62, w: 0.92, larg: 7 },
      { t: 'livre', len: 40, sobe: 2 },
    ],
  },
  {
    id: 'rio', nome: 'Passo do Rio Bonito', nivel: 'Média', semente: 29, premio: 2900,
    desc: 'Neblina de fim de tarde, água no assoalho e uma pinguela de duas pranchas.',
    clima: 'neblina', molhado: 0.3, curva: 0.55, mata: { araucaria: 0.15, folhosa: 0.55, xaxim: 0.3 },
    lados: [0.42, -0.08], medalhas: [190, 260, 350],
    secoes: [
      { t: 'livre', len: 40, sobe: -2 },
      { t: 'rio', len: 24, fundo: 0.5 },
      { t: 'livre', len: 26, sobe: 3 },
      { t: 'atoleiro', len: 28, fundo: 0.6, w: 0.92, larg: 6.5 },
      { t: 'livre', len: 26, sobe: 3 },
      { t: 'lateral', len: 34, tomba: 0.27, sobe: 1 },
      { t: 'livre', len: 24, sobe: 0 },
      { t: 'pinguela', len: 20 },
      { t: 'livre', len: 26, sobe: -3 },
      { t: 'valeta', len: 34, fundo: 0.36, sobe: 6 },
      { t: 'livre', len: 22, sobe: -4 },
      { t: 'atoleiro', len: 40, fundo: 0.78, w: 1, larg: 7 },
      { t: 'livre', len: 26, sobe: -2 },
      { t: 'rio', len: 28, fundo: 0.62 },
      { t: 'pedras', len: 34, alt: 0.36, sobe: 4 },
      { t: 'livre', len: 36, sobe: 2 },
    ],
  },
  {
    id: 'serra', nome: 'Serra do Barro Preto', nivel: 'Bruta', semente: 47, premio: 4800,
    desc: 'Chuva, subida lisa e atoleiro sem fundo. Aqui ninguém passa sem guincho.',
    clima: 'chuva', molhado: 0.6, curva: 0.5, mata: { araucaria: 0.42, folhosa: 0.4, xaxim: 0.18 },
    lados: [0.5, -0.22], medalhas: [250, 340, 460],
    secoes: [
      { t: 'livre', len: 36, sobe: 1 },
      { t: 'atoleiro', len: 28, fundo: 0.66, w: 0.95, larg: 6.5 },
      { t: 'livre', len: 22, sobe: 2 },
      { t: 'valeta', len: 40, fundo: 0.4, sobe: 10 },
      { t: 'livre', len: 20, sobe: 0 },
      { t: 'lateral', len: 30, tomba: 0.31, sobe: 0 },
      { t: 'ovos', len: 24, fundo: 0.42, sobe: 1 },
      { t: 'atoleiro', len: 34, fundo: 0.84, w: 1, larg: 7 },
      { t: 'livre', len: 20, sobe: 3 },
      { t: 'pedras', len: 42, alt: 0.42, sobe: 9 },
      { t: 'livre', len: 22, sobe: -5 },
      { t: 'rio', len: 28, fundo: 0.66 },
      { t: 'livre', len: 20, sobe: 2 },
      { t: 'pinguela', len: 22 },
      { t: 'livre', len: 20, sobe: -1 },
      { t: 'atoleiro', len: 44, fundo: 0.95, w: 1, larg: 7.5 },
      { t: 'livre', len: 44, sobe: 5 },
    ],
  },
  {
    id: 'pedreira', nome: 'Pedreira do Alemão', nivel: 'Pedra', semente: 83, premio: 5200,
    desc: 'Laje, degrau e pedra solta morro acima. Redução funda e bloqueio valem mais que motor.',
    clima: 'sol', molhado: 0.1, curva: 0.4, mata: { araucaria: 0.7, folhosa: 0.22, xaxim: 0.08 },
    lados: [0.55, 0.3], medalhas: [200, 270, 370],
    secoes: [
      { t: 'livre', len: 34, sobe: 2 },
      { t: 'pedras', len: 34, alt: 0.34, sobe: 4 },
      { t: 'livre', len: 14, sobe: 1 },
      { t: 'degraus', len: 26, alt: 0.3, sobe: 0 },
      { t: 'livre', len: 16, sobe: 1 },
      { t: 'ovos', len: 28, fundo: 0.46, sobe: 2 },
      { t: 'lateral', len: 26, tomba: 0.29, sobe: 0 },
      { t: 'pedras', len: 44, alt: 0.46, sobe: 8 },
      { t: 'livre', len: 16, sobe: -2 },
      { t: 'rio', len: 24, fundo: 0.5 },
      { t: 'degraus', len: 34, alt: 0.4, sobe: 0 },
      { t: 'livre', len: 14, sobe: 0 },
      { t: 'pedras', len: 50, alt: 0.52, sobe: 9 },
      { t: 'livre', len: 40, sobe: -2 },
    ],
  },
  {
    id: 'banhado', nome: 'Banhado da Lua', nivel: 'Barro puro', semente: 61, premio: 6000,
    desc: 'De noite, no farol, um atoleiro atrás do outro. Pneu lameiro e guincho forte.',
    clima: 'noite', molhado: 0.5, curva: 0.45, mata: { araucaria: 0.3, folhosa: 0.45, xaxim: 0.25 },
    lados: [0.22, 0.12], medalhas: [230, 310, 430],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 },
      { t: 'atoleiro', len: 34, fundo: 0.62, w: 0.95, larg: 7 },
      { t: 'livre', len: 16, sobe: 1 },
      { t: 'ovos', len: 22, fundo: 0.4, sobe: 0 },
      { t: 'atoleiro', len: 46, fundo: 0.8, w: 1, larg: 7.5 },
      { t: 'livre', len: 16, sobe: 0 },
      { t: 'rio', len: 26, fundo: 0.6 },
      { t: 'valeta', len: 34, fundo: 0.42, sobe: 5 },
      { t: 'livre', len: 14, sobe: -3 },
      { t: 'atoleiro', len: 60, fundo: 0.95, w: 1, larg: 7.8 },
      { t: 'livre', len: 40, sobe: 2 },
    ],
  },
];

export const NOMES = {
  atoleiro: 'Atoleiro', rio: 'Rio', pedras: 'Pedras', valeta: 'Valeta',
  lateral: 'Inclinação', troncos: 'Troncos', degraus: 'Degraus', ovos: 'Caixa de ovos', pinguela: 'Pinguela',
};

