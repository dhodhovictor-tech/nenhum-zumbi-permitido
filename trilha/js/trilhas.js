// As trilhas são listas de trechos. Para criar uma nova, copie uma e mude os trechos.
//   livre     estrada de chão              { len, sobe }
//   atoleiro  poço de barro                { len, fundo (m), w (0 a 1, quão mole), larg (m) }
//   rio       travessia de água            { len, fundo (m de água) }
//   pedras    lajeado com pedra solta      { len, alt, sobe }
//   valeta    erosão funda nas rodeiras    { len, fundo, sobe }
//   lateral   pista inclinada de lado      { len, tomba (rad), sobe }
//   troncos   estiva de troncos no chão    { len, sobe }
//   pinguela  duas pranchas sobre a vala   { len }
export const TRILHAS = [
  {
    id: 'nono', nome: 'Picada do Nono', nivel: 'Leve', semente: 11,
    desc: 'Manhã de sol no meio da araucária. Barro ainda tem fundo firme: boa para pegar a mão.',
    clima: 'sol', molhado: 0.12, curva: 0.42, mata: { araucaria: 0.62, folhosa: 0.3, xaxim: 0.08 },
    lados: [0.30, 0.16], medalhas: [105, 140, 200],
    secoes: [
      { t: 'livre', len: 46, sobe: 1.5 },
      { t: 'atoleiro', len: 15, fundo: 0.34, w: 0.7, larg: 6 },
      { t: 'livre', len: 40, sobe: 4 },
      { t: 'troncos', len: 12, sobe: 0 },
      { t: 'livre', len: 38, sobe: -3 },
      { t: 'rio', len: 20, fundo: 0.38 },
      { t: 'livre', len: 36, sobe: 5 },
      { t: 'atoleiro', len: 22, fundo: 0.46, w: 0.8, larg: 6.5 },
      { t: 'livre', len: 34, sobe: 3 },
      { t: 'pedras', len: 22, alt: 0.2, sobe: 2.5 },
      { t: 'livre', len: 34, sobe: -4 },
      { t: 'atoleiro', len: 26, fundo: 0.54, w: 0.85, larg: 7 },
      { t: 'livre', len: 40, sobe: 2 },
    ],
  },
  {
    id: 'rio', nome: 'Passo do Rio Bonito', nivel: 'Média', semente: 29,
    desc: 'Neblina de fim de tarde, água no assoalho e uma pinguela de duas pranchas.',
    clima: 'neblina', molhado: 0.3, curva: 0.55, mata: { araucaria: 0.15, folhosa: 0.55, xaxim: 0.3 },
    lados: [0.42, -0.08], medalhas: [150, 200, 280],
    secoes: [
      { t: 'livre', len: 40, sobe: -2 },
      { t: 'rio', len: 24, fundo: 0.5 },
      { t: 'livre', len: 26, sobe: 3 },
      { t: 'atoleiro', len: 24, fundo: 0.54, w: 0.85, larg: 6.5 },
      { t: 'livre', len: 26, sobe: 3 },
      { t: 'lateral', len: 34, tomba: 0.27, sobe: 1 },
      { t: 'livre', len: 24, sobe: 0 },
      { t: 'pinguela', len: 20 },
      { t: 'livre', len: 26, sobe: -3 },
      { t: 'valeta', len: 34, fundo: 0.36, sobe: 6 },
      { t: 'livre', len: 22, sobe: -4 },
      { t: 'atoleiro', len: 34, fundo: 0.68, w: 0.95, larg: 7 },
      { t: 'livre', len: 26, sobe: -2 },
      { t: 'rio', len: 28, fundo: 0.62 },
      { t: 'pedras', len: 26, alt: 0.26, sobe: 4 },
      { t: 'livre', len: 36, sobe: 2 },
    ],
  },
  {
    id: 'serra', nome: 'Serra do Barro Preto', nivel: 'Bruta', semente: 47,
    desc: 'Chuva, subida lisa e atoleiro sem fundo. Aqui ninguém passa sem guincho.',
    clima: 'chuva', molhado: 0.6, curva: 0.5, mata: { araucaria: 0.42, folhosa: 0.4, xaxim: 0.18 },
    lados: [0.5, -0.22], medalhas: [230, 310, 430],
    secoes: [
      { t: 'livre', len: 36, sobe: 1 },
      { t: 'atoleiro', len: 24, fundo: 0.56, w: 0.9, larg: 6.5 },
      { t: 'livre', len: 22, sobe: 2 },
      { t: 'valeta', len: 40, fundo: 0.4, sobe: 10 },
      { t: 'livre', len: 20, sobe: 0 },
      { t: 'lateral', len: 30, tomba: 0.31, sobe: 0 },
      { t: 'troncos', len: 16, sobe: 1 },
      { t: 'atoleiro', len: 34, fundo: 0.84, w: 1, larg: 7 },
      { t: 'livre', len: 20, sobe: 3 },
      { t: 'pedras', len: 34, alt: 0.3, sobe: 9 },
      { t: 'livre', len: 22, sobe: -5 },
      { t: 'rio', len: 28, fundo: 0.66 },
      { t: 'livre', len: 20, sobe: 2 },
      { t: 'pinguela', len: 22 },
      { t: 'livre', len: 20, sobe: -1 },
      { t: 'atoleiro', len: 44, fundo: 0.95, w: 1, larg: 7.5 },
      { t: 'livre', len: 44, sobe: 5 },
    ],
  },
];

export const NOMES = {
  atoleiro: 'Atoleiro', rio: 'Rio', pedras: 'Pedras', valeta: 'Valeta',
  lateral: 'Inclinação', troncos: 'Troncos', pinguela: 'Pinguela',
};

// raio e medidas em metros, massa em kg, força em newtons somando as quatro rodas
export const JIPES = [
  {
    id: 'cinquentao', nome: 'Cinquentão', tipo: 'classico', cor: '#5d6b3a',
    desc: 'Capô chato, sem porta e sem frescura. Leve e curto, faz de tudo um pouco.',
    massa: 1180, entre: 2.05, bitola: 1.32, raio: 0.39, livre: 0.46, larg: 1.5, comp: 3.3,
    fAlta: 5600, fBaixa: 11500, vAlta: 17, vBaixa: 4.8, mola: 27000, boca: 1.0, barro: 1.0,
  },
  {
    id: 'bandeira', nome: 'Bandeira', tipo: 'longo', cor: '#c9c3ae',
    desc: 'Diesel pesado, comprido e com snorkel. Força de trator, mas enterra mais.',
    massa: 1720, entre: 2.6, bitola: 1.42, raio: 0.43, livre: 0.52, larg: 1.64, comp: 4.0,
    fAlta: 7600, fBaixa: 18500, vAlta: 15, vBaixa: 4.3, mola: 38000, boca: 1.75, barro: 0.94,
  },
  {
    id: 'samuca', nome: 'Samuca', tipo: 'leve', cor: '#d8842a',
    desc: 'Levinho: flutua no barro e vira em qualquer lugar. Falta motor na subida.',
    massa: 960, entre: 2.0, bitola: 1.3, raio: 0.37, livre: 0.45, larg: 1.46, comp: 3.3,
    fAlta: 4500, fBaixa: 8600, vAlta: 18.5, vBaixa: 5.2, mola: 22000, boca: 0.95, barro: 1.08,
  },
];
