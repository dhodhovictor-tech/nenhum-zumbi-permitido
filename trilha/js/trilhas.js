// As trilhas são listas de trechos. Para criar uma nova, copie uma e mude os trechos.
// O desenho segue o morro: barro e rio ficam no fundo das baixadas, pedra e valeta nas subidas.
// sobe = metros que sobe (ou desce) no trecho: 6 em 24 já é uma ladeira de 25%.
// Soltos pela trilha toda: pocas (a cada 10 m), fundoPoca (m), raizes (grupos a cada 10 m), regos (valas de enxurrada a cada 10 m, fundoRego em m: devagar passa, correndo quebra), pedra (pedras enterradas por metro), capim (mato no meio, 0 a 1).
// uf = estado onde a trilha aparece no mapa. estrelas = quantas precisa na carreira para abrir. km = distância da cidade até a trilha.
// preparo = 1 (pneu 33 e bloqueio) ou 2 (pneu 35 a 37 e motor mexido): o trator só volta três vezes e nunca atravessa o obstáculo. monstro: true = trator nenhum. As regras estão em preparo.js.
// clareira: true (em atoleiro e degraus): poço de lado a lado, sem desvio e sem árvore ao alcance do guincho. É o trecho que separa quem está preparado; fundo perto de 0,7 pede pneu 33 a 35 e perto de 1,1 pede 38 ou mais.
//   livre     caminho de terra             { len, sobe }
//   atoleiro  poço de barro                { len, fundo (m), w (0 a 1, quão mole), larg (m), lado (m, desloca o poço e deixa um desvio), caldeirao (m, buraco escondido no fundo) }
//             agua (m, água por cima: esconde o fundo e o caldeirão)
//   melado    ladeira de barro liso        { len, fundo, w, larg, sabao (0 a 0,6: quanto escorrega), sobe }: positivo sobe, negativo desce
//   rio       travessia de água            { len, fundo (m de água) }
//   pedras    lajeado com pedra solta      { len, alt, sobe }
//   valeta    erosão funda nas rodeiras    { len, fundo, sobe }
//   lateral   pista inclinada de lado      { len, tomba (rad), sobe }
//   troncos   estiva de troncos no chão    { len, raio }
//   degraus   lajes de pedra em escada   { len, alt, sobe }
//   ovos      buracos alternados que levantam roda { len, fundo, sobe }
//   Só com areia: true (praia e dunas; praia: true põe o mar à direita, falesia de 0 a 1, fofo de 0 a 1):
//   duna      sobe pelo lado do vento, cai do outro { len, alt, queda (parte do comprimento que desce), torta (quanto a crista entorta) }
//   areiao    areia fofa no plano        { len, w }
//   lagoa     água presa entre as dunas  { len, fundo }
//   pinguela  duas pranchas sobre a vala   { len }
//   lajedo    lombo liso de granito        { len, alt (m do lombo), torta (entorta a subida), casca (m do degrau) }
//   matacoes  blocos redondos de granito   { len, alt (m do maior), sobe }
//   laje      chapas de basalto com quina  { len, alt (m da quina), limo (0 a 0,6: quanto escorrega), torta, passo, sobe }
//   leito     anda por dentro do rio       { len, fundo (m de água), alt (m do seixo) } ou { laje: true }: fundo de pedra lisa com panelas
//   banhado   água rasa e turfa mole       { len, fundo, w }: as touceiras são a parte firme
// campo: pasto aberto com capão de araucária. taipa: muro de pedra na beira. varzea: tudo plano. canion: abismo à direita. basalto: pedra escura. bichos: enfeite.
//   cascalho  pedra miúda que rola         { len, alt (m do relevo), solto (0 a 1), sobe }
//   vocoroca  erosão que troca de lado     { len, fundo, larg (m), volta (m até virar), sobe }
//   calcada   calçamento antigo            { len, alt, falta (0 a 1, pedras que sumiram), limo, sobe }
//   tocos     pinus cortado                { len, alt, sobe }
//   cava      estrada afundada no barranco { len, parede (m), fundo (m da rodeira), w, sobe }
//   facao     valas fundas que serpenteiam { len, fundo (m), parede (m do barranco), torto (m que um lado afunda mais), w, volta, sobe }
//   lamacal   atoleiro na subida         { len, fundo (m), w, larg, sabao, passo (m do patamar), sobe }: negativo desce
// fechada: 0 a 1: picada estreita, barranco de terra dos dois lados e mato encostado.
//   ponte     tabuado com buraco           { len, furo (m) }
//   concreto  placa de concreto da serra, com mureta à direita { len, sobe }: só com concreto: true na trilha
//   gelo      água congelada na pista      { len, liso (0 a 0,8), falha (-1 a 1: quanto maior, menos placa), sobe }: só com geada: true na trilha
// Em qualquer trecho: curvas: n faz n cotovelos fechados, e corte: 0 a 1 abre a estrada no meio da rocha, com paredão dos dois lados.
// paredao: m da rocha do lado esquerdo da serra (com canion: true do outro). arenito: pedra cor de telha em faixas. geada: pasto branco.
//   asfalto   capa velha esburacada        { len, buraco (m), falta (0 a 1, quanto a capa já sumiu) }: só com asfalto: true na trilha
// rio com varia: [de, até] é igarapé de fundura incerta: muda a cada largada, com um lado mais raso. ponte com desvio: 1 ou -1 tem passagem do lado por dentro da água (vau = m de água, lama = m de barro) e pode amanhecer caída.
// amazonia: mata alta, água preta. aterro na amazonia = igapó. rodovia: placa verde [texto, km]. torre: torre de telefonia. regia: vitória-régia.
//   Com arenal: true (estrada de areia no cerrado) o areiao também vale, com fundo (m da rodeira) e sobe, e entra a
//   costela   chão ondulado                { len, alt (m da ondulação) }
// cristal: água transparente. chapada: serra de topo reto no horizonte. laranja: duna do Jalapão. ralo: árvore solta no campo (0 a 1). fervedouros: [[ponto da trilha de 0 a 1, lado]].
// palha: capim dourado do cerrado. solo: 'minerio' (vermelho escuro), 'roxa', 'amarela', 'preta' ou 'areia'. quartzito: pedra clara. pinus: plantado em linha. aterro: m da estrada acima da planície alagada. plano: horizonte baixo.
// troca: troca o tipo de árvore. ipe: parte das folhosas em flor (ipeCor). cupim: cupinzeiros a cada 40 m. fauna: ['boi', 'jacare', 'tuiuiu', 'arara'].
// rosa: quartzito rosado da Chapada Diamantina. cha: rio de água escura, cor de chá.
// branca: areia branca dos Lençóis. orgaos: agulhas de granito da Serra dos Órgãos no horizonte (0 a 1, tamanho).
// blocos: pedras gigantes do Cariri a cada 100 m. saca: [[ponto de 0 a 1, lado]], pilha da Saca de Lã. salina: as fontes viram salinas do Pantanal.
// lavoura: 'cana' ou 'cafe' plantada em linha (só com campo). pontoes: morros de granito do Espírito Santo no horizonte. tepui: Monte Roraima (com chapada; 0 a 1, tamanho).
// marcos: [[peça, ponto de 0 a 1, lado]] põe na beira uma peça de lugares.js: 'loco', 'vagoes' (batem), 'oca', 'cruzes', 'zero' (Marco Zero e a linha do Equador), 'roda' e 'quadro' (geoglifos).
// farolMar: farol tombado dentro do mar. lago: represa no fundo do cânion. torreDigital: a torre de Brasília no horizonte. forte: a muralha depois da chegada. trilhos: dormente e trilho velho. seringa: seringueira riscada. lavoura: 'arroz' precisa de aterro. fauna: 'bufalo'.
// granito: true espalha lajedo e pedra grande pela beira. salinas, farol, dromedarios e pico são enfeites.
import { PICADAS } from './picadas.js'; // as trilhas fechadas e duras, duas por estado
import { alonga } from './alonga.js'; // cada trilha é escrita aqui curta e cresce metade a mais lá
import { LARGAS } from './largas.js'; // as estradas de obra, onde caminhão 8x8 cabe
export const TRILHAS = [
  {
    uf: 'SC', id: 'rancho', nome: 'Estrada do Rancho', nivel: 'Leve', semente: 7, premio: 1200, km: 12, estrelas: 0,
    desc: 'O caminho velho até o rancho, no meio do mato. Jipe original passa sem guincho, mas a enxurrada cortou a estrada: quem corre quebra.',
    clima: 'sol', molhado: 0.08, regos: 0.8, fundoRego: 0.17, curva: 0.5, mata: { araucaria: 0.35, folhosa: 0.52, xaxim: 0.13 }, pocas: 0.5, fundoPoca: 0.05, raizes: 0.35, pedra: 0.35, capim: 1,
    lados: [0.34, 0.02], medalhas: [145, 190, 260],
    secoes: [
      { t: 'livre', len: 34, sobe: 2 },
      { t: 'livre', len: 26, sobe: 5.5 },
      { t: 'livre', len: 30, sobe: -3 },
      { t: 'atoleiro', len: 16, fundo: 0.28, w: 0.7, larg: 4.4, lado: 1.2, caldeirao: 0.08 },
      { t: 'livre', len: 28, sobe: 6 },
      { t: 'ovos', len: 14, fundo: 0.16, sobe: 1 },
      { t: 'livre', len: 36, sobe: -8 },
      { t: 'rio', len: 17, fundo: 0.32 },
      { t: 'livre', len: 30, sobe: 7 },
      { t: 'valeta', len: 20, fundo: 0.16, sobe: 3 },
      { t: 'livre', len: 28, sobe: 1 },
      { t: 'livre', len: 28, sobe: -6 },
      { t: 'troncos', len: 6, raio: 0.08 },
      { t: 'atoleiro', len: 20, fundo: 0.32, w: 0.72, larg: 4.8, lado: -1.2, caldeirao: 0.1 },
      { t: 'livre', len: 36, sobe: 9 },
      { t: 'lateral', len: 22, tomba: 0.13, sobe: 1 },
      { t: 'livre', len: 28, sobe: -5 },
      { t: 'pedras', len: 18, alt: 0.14, sobe: 2 },
      { t: 'livre', len: 26, sobe: -4 },
      { t: 'atoleiro', len: 18, fundo: 0.34, w: 0.74, larg: 5, lado: 1.1, caldeirao: 0.1 },
      { t: 'livre', len: 30, sobe: 6 },
      { t: 'livre', len: 38, sobe: 1 },
    ],
  },
  {
    uf: 'SC', id: 'nono', nome: 'Picada do Nono', nivel: 'Leve', semente: 11, premio: 1800, km: 18, estrelas: 1,
    desc: 'Sobe e desce no meio da araucária. O barro tem fundo, mas esconde buraco: reduzida, pneu murcho e pé leve.',
    clima: 'sol', molhado: 0.12, regos: 0.9, fundoRego: 0.19, curva: 0.6, mata: { araucaria: 0.6, folhosa: 0.3, xaxim: 0.1 }, pocas: 0.7, fundoPoca: 0.08, raizes: 0.45, pedra: 0.5, capim: 0.7,
    lados: [0.36, -0.06], medalhas: [175, 230, 315],
    secoes: [
      { t: 'livre', len: 34, sobe: 4 },
      { t: 'livre', len: 24, sobe: 6 },
      { t: 'livre', len: 30, sobe: -6 },
      { t: 'atoleiro', len: 20, fundo: 0.32, w: 0.72, larg: 5, lado: 1.2, caldeirao: 0.1 },
      { t: 'livre', len: 32, sobe: 9 },
      { t: 'valeta', len: 22, fundo: 0.2, sobe: 4 },
      { t: 'livre', len: 22, sobe: -2 },
      { t: 'troncos', len: 8 },
      { t: 'livre', len: 36, sobe: -9 },
      { t: 'rio', len: 20, fundo: 0.42 },
      { t: 'livre', len: 24, sobe: 5 },
      { t: 'pedras', len: 24, alt: 0.18, sobe: 5 },
      { t: 'livre', len: 28, sobe: -5 },
      { t: 'atoleiro', len: 22, fundo: 0.36, w: 0.76, larg: 5.2, lado: -1.2, caldeirao: 0.12 },
      { t: 'livre', len: 30, sobe: 8 },
      { t: 'lateral', len: 24, tomba: 0.17, sobe: 1 },
      { t: 'livre', len: 24, sobe: -5 },
      { t: 'ovos', len: 18, fundo: 0.2, sobe: 1 },
      { t: 'livre', len: 26, sobe: -4 },
      { t: 'rio', len: 18, fundo: 0.36 },
      { t: 'livre', len: 28, sobe: 7 },
      { t: 'livre', len: 28, sobe: -6 },
      { t: 'atoleiro', len: 22, fundo: 0.38, w: 0.78, larg: 5.2, lado: 1, caldeirao: 0.12 },
      { t: 'livre', len: 38, sobe: 6 },
    ],
  },
  {
    uf: 'SC', id: 'cascata', nome: 'Trilha da Cascata', nivel: 'Leve', semente: 19, premio: 2300, km: 26, estrelas: 3,
    desc: 'Mata fechada, samambaia e uma passagem de água atrás da outra. Raiz molhada escorrega: sobe devagar.',
    clima: 'neblina', molhado: 0.2, regos: 0.9, fundoRego: 0.19, curva: 0.65, mata: { araucaria: 0.12, folhosa: 0.58, xaxim: 0.3 }, pocas: 0.9, fundoPoca: 0.09, raizes: 0.8, pedra: 0.6, capim: 0.5,
    lados: [0.44, -0.1], medalhas: [145, 195, 265],
    secoes: [
      { t: 'livre', len: 30, sobe: 2 },
      { t: 'livre', len: 30, sobe: -6 },
      { t: 'rio', len: 14, fundo: 0.26 },
      { t: 'livre', len: 30, sobe: 8 },
      { t: 'pedras', len: 20, alt: 0.16, sobe: 3 },
      { t: 'livre', len: 26, sobe: -6 },
      { t: 'atoleiro', len: 16, fundo: 0.32, w: 0.76, larg: 5.2, lado: 1.1 },
      { t: 'livre', len: 34, sobe: 9 },
      { t: 'lateral', len: 24, tomba: 0.16, sobe: 1 },
      { t: 'livre', len: 30, sobe: -8 },
      { t: 'rio', len: 20, fundo: 0.38 },
      { t: 'livre', len: 22, sobe: 5 },
      { t: 'valeta', len: 22, fundo: 0.18, sobe: 4 },
      { t: 'livre', len: 28, sobe: -6 },
      { t: 'atoleiro', len: 17, fundo: 0.36, w: 0.78, larg: 5.6, lado: -1.1 },
      { t: 'livre', len: 26, sobe: 6 },
      { t: 'ovos', len: 16, fundo: 0.2, sobe: 1 },
      { t: 'livre', len: 24, sobe: -5 },
      { t: 'rio', len: 18, fundo: 0.34 },
      { t: 'livre', len: 40, sobe: 7 },
    ],
  },
  {
    uf: 'SC', id: 'rio', nome: 'Passo do Rio Bonito', nivel: 'Média', semente: 29, premio: 3400, km: 38, estrelas: 5,
    desc: 'Neblina de fim de tarde, água no assoalho e uma pinguela de duas pranchas. Daqui para a frente o guincho ajuda.',
    clima: 'neblina', molhado: 0.28, regos: 0.8, fundoRego: 0.19, curva: 0.62, mata: { araucaria: 0.15, folhosa: 0.55, xaxim: 0.3 }, pocas: 0.9, fundoPoca: 0.12, raizes: 0.6, pedra: 0.7, capim: 0.35,
    lados: [0.46, -0.12], medalhas: [230, 310, 420],
    secoes: [
      { t: 'livre', len: 34, sobe: -5 },
      { t: 'rio', len: 24, fundo: 0.48 },
      { t: 'livre', len: 26, sobe: 7 },
      { t: 'livre', len: 22, sobe: -3 },
      { t: 'atoleiro', len: 26, fundo: 0.46, w: 0.86, larg: 6, lado: 0.9 },
      { t: 'livre', len: 28, sobe: 8 },
      { t: 'lateral', len: 30, tomba: 0.25, sobe: 1 },
      { t: 'livre', len: 22, sobe: -4 },
      { t: 'pinguela', len: 20 },
      { t: 'livre', len: 26, sobe: 5 },
      { t: 'valeta', len: 32, fundo: 0.3, sobe: 7 },
      { t: 'livre', len: 30, sobe: -9 },
      { t: 'atoleiro', len: 34, fundo: 0.46, w: 0.92, larg: 6.5, agua: 0.2, caldeirao: 0.12 },
      { t: 'livre', len: 22, sobe: 4 },
      { t: 'melado', len: 26, fundo: 0.16, w: 0.85, larg: 5, sabao: 0.4, sobe: -5 },
      { t: 'livre', len: 12, sobe: -1 },
      { t: 'rio', len: 28, fundo: 0.68 },
      { t: 'pedras', len: 34, alt: 0.3, sobe: 7 },
      { t: 'livre', len: 14, sobe: 0.5 },
      { t: 'melado', len: 24, fundo: 0.2, w: 0.85, larg: 5, sabao: 0.35, sobe: 3 },
      { t: 'livre', len: 24, sobe: 0.5 },
    ],
  },
  {
    uf: 'SC', id: 'pedreira', nome: 'Pedreira do Alemão', nivel: 'Pedra', semente: 83, premio: 4600, km: 45, estrelas: 7,
    desc: 'Laje, degrau e pedra solta morro acima. Redução funda e bloqueio valem mais que motor.',
    clima: 'sol', molhado: 0.1, regos: 0.7, fundoRego: 0.18, curva: 0.55, mata: { araucaria: 0.6, folhosa: 0.3, xaxim: 0.1 }, pocas: 0.2, fundoPoca: 0.08, raizes: 0.5, pedra: 1.6, capim: 0.4,
    lados: [0.55, -0.1], medalhas: [210, 280, 380],
    secoes: [
      { t: 'livre', len: 30, sobe: 4 },
      { t: 'pedras', len: 34, alt: 0.32, sobe: 7 },
      { t: 'livre', len: 22, sobe: -3 },
      { t: 'degraus', len: 26, alt: 0.28, sobe: 2 },
      { t: 'livre', len: 22, sobe: 4 },
      { t: 'ovos', len: 26, fundo: 0.4, sobe: 2 },
      { t: 'livre', len: 20, sobe: -5 },
      { t: 'lateral', len: 26, tomba: 0.27, sobe: 0 },
      { t: 'pedras', len: 42, alt: 0.42, sobe: 10 },
      { t: 'livre', len: 32, sobe: -9 },
      { t: 'rio', len: 22, fundo: 0.46 },
      { t: 'livre', len: 16, sobe: 3 },
      { t: 'degraus', len: 32, alt: 0.36, sobe: 3 },
      { t: 'livre', len: 18, sobe: -2 },
      { t: 'pedras', len: 46, alt: 0.48, sobe: 11 },
      { t: 'livre', len: 40, sobe: -4 },
    ],
  },
  {
    uf: 'SC', id: 'serra', nome: 'Serra do Barro Preto', preparo: 1, nivel: 'Bruta', semente: 47, premio: 5400, km: 60, estrelas: 9,
    desc: 'Chuva, ladeira de sabão e atoleiro alagado. Leve guincho, e snorkel para o rio, que passa de 1 metro.',
    clima: 'chuva', molhado: 0.55, regos: 0.7, fundoRego: 0.18, curva: 0.6, mata: { araucaria: 0.42, folhosa: 0.4, xaxim: 0.18 }, pocas: 1.1, fundoPoca: 0.16, raizes: 0.7, pedra: 0.8, capim: 0.2,
    lados: [0.52, -0.22], medalhas: [350, 465, 630],
    secoes: [
      { t: 'livre', len: 32, sobe: -2 },
      { t: 'atoleiro', len: 26, fundo: 0.62, w: 0.94, larg: 6, lado: 0.8 },
      { t: 'livre', len: 20, sobe: 4 },
      { t: 'valeta', len: 40, fundo: 0.38, sobe: 11 },
      { t: 'livre', len: 20, sobe: 1 },
      { t: 'lateral', len: 30, tomba: 0.3, sobe: 0 },
      { t: 'ovos', len: 24, fundo: 0.68, sobe: -3 },
      { t: 'livre', len: 16, sobe: -4 },
      { t: 'atoleiro', len: 34, fundo: 0.8, w: 1, larg: 6.8 },
      { t: 'livre', len: 16, sobe: 0.5 },
      { t: 'melado', len: 30, fundo: 0.28, w: 0.92, larg: 5, sabao: 0.45, sobe: 5 },
      { t: 'livre', len: 12, sobe: 0.5 },
      { t: 'pedras', len: 42, alt: 0.4, sobe: 11 },
      { t: 'melado', len: 42, fundo: 0.2, w: 0.95, larg: 5, sabao: 0.5, sobe: -10 },
      { t: 'livre', len: 14, sobe: -1 },
      { t: 'rio', len: 32, fundo: 1.02 },
      { t: 'livre', len: 22, sobe: 5 },
      { t: 'livre', len: 18, sobe: -2 },
      { t: 'pinguela', len: 22 },
      { t: 'livre', len: 24, sobe: 4 },
      { t: 'livre', len: 26, sobe: -7 },
      { t: 'atoleiro', len: 26, fundo: 0.53, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true },
      { t: 'livre', len: 18, sobe: 1.5 },
      { t: 'melado', len: 34, fundo: 0.26, w: 0.95, larg: 5, sabao: 0.45, sobe: 6 },
      { t: 'livre', len: 24, sobe: 1.5 },
    ],
  },
  {
    uf: 'SC', id: 'corvo', nome: 'Fenda do Corvo Branco', nivel: 'Média', semente: 311, premio: 4800, km: 64, estrelas: 7, fim: 'Fenda',
    desc: 'Urubici, no tempo do chão batido: cotovelo atrás de cotovelo, cascalho solto na beira do abismo e a estrada que passa espremida no meio da rocha.',
    canion: true, paredao: 15, arenito: true, clima: 'serra', molhado: 0.12, regos: 1, fundoRego: 0.2, curva: 0.45, mata: { araucaria: 0.4, folhosa: 0.4, xaxim: 0.2 }, pocas: 0.4, fundoPoca: 0.06, raizes: 0.1, pedra: 0.7, capim: 0.5, lados: [0.4, 0.02], medalhas: [170, 225, 310],
    secoes: [
      { t: 'livre', len: 40, sobe: 3 }, { t: 'cascalho', len: 54, alt: 0.12, solto: 0.7, curvas: 3, sobe: 7 }, { t: 'livre', len: 20, sobe: 1 }, { t: 'valeta', len: 26, fundo: 0.32, sobe: 3 }, { t: 'livre', len: 48, curvas: 2, sobe: 6 }, { t: 'pedras', len: 24, alt: 0.3, sobe: 4 },
      { t: 'livre', len: 24, sobe: 1 }, { t: 'melado', len: 26, fundo: 0.16, w: 0.84, larg: 5, sabao: 0.32, sobe: 2.5 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'cascalho', len: 72, alt: 0.14, solto: 0.7, curvas: 3, sobe: 8 }, { t: 'livre', len: 26, sobe: 2 }, { t: 'livre', len: 44, corte: 1, sobe: 3 }, { t: 'livre', len: 46, sobe: -2 },
    ],
  },
  {
    uf: 'SC', id: 'rastro', nome: 'Geada no Rio do Rastro', preparo: 1, nivel: 'Gelo', semente: 337, premio: 6200, km: 78, estrelas: 11, fim: 'Mirante',
    desc: 'Bom Jardim da Serra, seis da manhã, três graus abaixo de zero. A água que escorre do paredão virou vidro na pista: devagar, pneu murcho e nada de freada.',
    canion: true, paredao: 17, basalto: true, geada: true, concreto: true, clima: 'geada', molhado: 0.1, regos: 0.5, fundoRego: 0.18, curva: 0.45, mata: { araucaria: 0.7, folhosa: 0.25, xaxim: 0.05 }, pocas: 0.2, raizes: 0, pedra: 0.8, capim: 0.7, lados: [0.4, 0.02], medalhas: [190, 250, 345],
    secoes: [
      { t: 'livre', len: 38, sobe: 3 }, { t: 'concreto', len: 72, curvas: 4, sobe: 10 }, { t: 'livre', len: 20, sobe: 1 }, { t: 'gelo', len: 30, liso: 0.55, sobe: 2 }, { t: 'livre', len: 20, sobe: 1 }, { t: 'degraus', len: 30, alt: 1, sobe: 3, clareira: true }, { t: 'livre', len: 22, sobe: 0 }, { t: 'gelo', len: 44, liso: 0.68, curvas: 2, sobe: 5 },
      { t: 'livre', len: 22, sobe: 1 }, { t: 'laje', len: 34, alt: 0.5, limo: 0.5, torta: 0.5, sobe: 5 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'pedras', len: 30, alt: 0.42, sobe: 6 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'gelo', len: 34, liso: 0.65, falha: -0.6, sobe: -3 }, { t: 'concreto', len: 56, curvas: 3, sobe: 7 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'SC', id: 'rocinha', nome: 'Desmoronou na Rocinha', preparo: 2, nivel: 'Barro na serra', semente: 353, premio: 8200, km: 92, estrelas: 14, fim: 'Alto da Serra',
    desc: 'Timbé do Sul, depois de uma semana de chuva: o barranco desceu, a estrada velha virou sabão em cotovelo e a neblina esconde a beira.',
    canion: true, paredao: 13, basalto: true, clima: 'fria', molhado: 0.42, regos: 1.6, fundoRego: 0.24, curva: 0.5, mata: { araucaria: 0.15, folhosa: 0.55, xaxim: 0.3 }, pocas: 1.4, fundoPoca: 0.13, raizes: 0.4, pedra: 0.6, capim: 0.5, lados: [0.4, 0.02], medalhas: [300, 395, 545],
    secoes: [
      { t: 'livre', len: 34, sobe: 2 }, { t: 'melado', len: 50, fundo: 0.2, w: 0.9, larg: 6, sabao: 0.26, curvas: 2, sobe: 5 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'valeta', len: 32, fundo: 0.42, sobe: 4 }, { t: 'livre', len: 22, sobe: -2 }, { t: 'atoleiro', len: 28, fundo: 0.76, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 2 },
      { t: 'cascalho', len: 54, alt: 0.13, solto: 0.75, curvas: 3, sobe: 5 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'ovos', len: 26, fundo: 0.8, sobe: 1 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'melado', len: 32, fundo: 0.2, w: 0.95, larg: 5, sabao: 0.46, sobe: -5 }, { t: 'livre', len: 16, sobe: 0 }, { t: 'melado', len: 34, fundo: 0.3, w: 0.95, larg: 5, sabao: 0.44, sobe: 6 }, { t: 'livre', len: 46, sobe: 2 },
    ],
  },
  {
    uf: 'SC', id: 'banhado', nome: 'Banhado da Lua', preparo: 2, nivel: 'Barro puro', semente: 61, premio: 6500, km: 72, estrelas: 12,
    desc: 'De noite, no farol: barro na subida, na descida e debaixo da água. Pneu lameiro, guincho forte e snorkel.',
    clima: 'noite', molhado: 0.48, regos: 0.6, fundoRego: 0.17, curva: 0.55, mata: { araucaria: 0.3, folhosa: 0.45, xaxim: 0.25 }, pocas: 1.6, fundoPoca: 0.2, raizes: 0.6, pedra: 0.3, capim: 0.3,
    lados: [0.24, -0.05], medalhas: [385, 510, 690],
    secoes: [
      { t: 'livre', len: 32, sobe: -2 },
      { t: 'atoleiro', len: 32, fundo: 0.6, w: 0.95, larg: 6.6, lado: 0.7 },
      { t: 'livre', len: 22, sobe: 3 },
      { t: 'ovos', len: 22, fundo: 0.9, sobe: 0 },
      { t: 'livre', len: 18, sobe: -3 },
      { t: 'atoleiro', len: 44, fundo: 0.58, w: 1, larg: 7, agua: 0.34, caldeirao: 0.2 },
      { t: 'livre', len: 18, sobe: 1 },
      { t: 'melado', len: 30, fundo: 0.3, w: 0.95, larg: 5, sabao: 0.45, sobe: 5 },
      { t: 'livre', len: 14, sobe: 0 },
      { t: 'melado', len: 30, fundo: 0.2, w: 0.95, larg: 5, sabao: 0.5, sobe: -6 },
      { t: 'livre', len: 12, sobe: -1 },
      { t: 'rio', len: 32, fundo: 1.04 },
      { t: 'valeta', len: 32, fundo: 0.38, sobe: 7 },
      { t: 'livre', len: 26, sobe: -7 },
      { t: 'atoleiro', len: 28, fundo: 0.76, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true },
      { t: 'livre', len: 18, sobe: 1 },
      { t: 'melado', len: 28, fundo: 0.28, w: 0.96, larg: 5, sabao: 0.45, sobe: 4 },
      { t: 'livre', len: 22, sobe: 0.5 },
    ],
  },
  {
    uf: 'CE', id: 'canoa', nome: 'Praia de Canoa Quebrada', nivel: 'Leve', semente: 15, premio: 2000, km: 20, estrelas: 2, fim: 'Barraca',
    desc: 'Maré baixa, falésia de um lado e mar do outro. Perto da água a areia é firme; na parte seca, murche o pneu.',
    areia: true, praia: true, falesia: 0.75, fofo: 0.42, largura: 6.5, coqueiros: 0.5, eolicas: 6, clima: 'praia', molhado: 0.05, curva: 0.28, lados: [0, 0], medalhas: [80, 105, 145],
    secoes: [
      { t: 'livre', len: 60 }, { t: 'rio', len: 16, fundo: 0.22 }, { t: 'livre', len: 50 }, { t: 'areiao', len: 44, w: 0.72 }, { t: 'livre', len: 40 },
      { t: 'duna', len: 46, alt: 4.2, queda: 0.4 }, { t: 'livre', len: 46 }, { t: 'rio', len: 22, fundo: 0.32 }, { t: 'livre', len: 40 }, { t: 'areiao', len: 50, w: 0.8 }, { t: 'livre', len: 60 },
    ],
  },
  {
    uf: 'CE', id: 'jeri', nome: 'Dunas de Jericoacoara', nivel: 'Média', semente: 27, premio: 3200, km: 34, estrelas: 4, fim: 'Barraca',
    desc: 'Duna atrás de duna, com lagoa no meio. Suba com embalo e de frente, sem parar na ladeira. Pneu largo e murcho vale mais que cravo.',
    areia: true, fofo: 0.52, largura: 6, coqueiros: 0.12, clima: 'praia', molhado: 0.03, curva: 0.42, lados: [0.02, -0.03], medalhas: [105, 140, 190],
    secoes: [
      { t: 'livre', len: 40, sobe: 1 }, { t: 'duna', len: 54, alt: 6.5 }, { t: 'livre', len: 24 }, { t: 'duna', len: 58, alt: 8.5, torta: 0.3 }, { t: 'livre', len: 16 }, { t: 'lagoa', len: 26, fundo: 0.34 },
      { t: 'areiao', len: 34, w: 0.85 }, { t: 'duna', len: 52, alt: 8, torta: -0.35 }, { t: 'livre', len: 14 }, { t: 'lateral', len: 46, tomba: 0.24 }, { t: 'livre', len: 14 }, { t: 'lagoa', len: 30, fundo: 0.44 }, { t: 'livre', len: 20, sobe: 1 },
      { t: 'duna', len: 64, alt: 11, queda: 0.36 }, { t: 'livre', len: 46 },
    ],
  },
  {
    uf: 'CE', id: 'sertao', nome: 'Serrote do Sertão', nivel: 'Pedra', semente: 58, premio: 3800, km: 52, estrelas: 6, fim: 'Fazenda',
    desc: 'Longe do mar: caatinga, mandacaru e pedra seca no sol a pino. Laje e degrau pedem reduzida; o motor esquenta.',
    seco: true, densa: 0.42, clima: 'sertao', molhado: 0.02, regos: 0.8, fundoRego: 0.19, curva: 0.6, mata: { araucaria: 0.12, folhosa: 0.6, xaxim: 0.28 }, pocas: 0, raizes: 0, pedra: 1.3, capim: 0.35, lados: [0.3, -0.06], medalhas: [150, 195, 265],
    secoes: [
      { t: 'livre', len: 40, sobe: 3 }, { t: 'pedras', len: 28, alt: 0.22, sobe: 5 }, { t: 'livre', len: 26, sobe: -4 }, { t: 'valeta', len: 26, fundo: 0.28, sobe: 4 }, { t: 'livre', len: 24, sobe: 2 },
      { t: 'degraus', len: 24, alt: 0.24, sobe: 2 }, { t: 'livre', len: 30, sobe: -7 }, { t: 'ovos', len: 22, fundo: 0.32, sobe: 0 }, { t: 'livre', len: 22, sobe: 3 }, { t: 'pedras', len: 36, alt: 0.34, sobe: 9 },
      { t: 'lateral', len: 26, tomba: 0.24, sobe: 0 }, { t: 'livre', len: 32, sobe: -8 }, { t: 'degraus', len: 28, alt: 0.3, sobe: 3 }, { t: 'livre', len: 44, sobe: -2 },
    ],
  },
  {
    uf: 'CE', id: 'funil', nome: 'Duna do Funil', preparo: 1, nivel: 'Bruta', semente: 71, premio: 5000, km: 48, estrelas: 8, fim: 'Barraca',
    desc: 'Fim de tarde nas dunas mais altas. Areia solta até o eixo e ladeira que só cai no embalo. 10 libras, com beadlock.',
    areia: true, fofo: 0.68, largura: 6, coqueiros: 0.05, clima: 'tarde', molhado: 0.02, curva: 0.45, lados: [0.05, -0.05], medalhas: [140, 180, 250],
    secoes: [
      { t: 'livre', len: 40 }, { t: 'duna', len: 56, alt: 11 }, { t: 'areiao', len: 36, w: 0.95 }, { t: 'duna', len: 60, alt: 13, torta: 0.35 }, { t: 'livre', len: 18 }, { t: 'lateral', len: 50, tomba: 0.33 }, { t: 'duna', len: 50, alt: 11.5, torta: -0.3 }, { t: 'livre', len: 18 },
      { t: 'lagoa', len: 34, fundo: 0.58 }, { t: 'areiao', len: 40, w: 1 }, { t: 'duna', len: 74, alt: 17, queda: 0.4 }, { t: 'livre', len: 50 },
    ],
  },
  {
    uf: 'RN', id: 'galinhos', nome: 'Praia de Galinhos', nivel: 'Leve', semente: 33, premio: 2400, km: 28, estrelas: 3, fim: 'Farol',
    desc: 'Praia aberta entre o mar e as salinas, até o farol. Braços de maré para atravessar e areia fofa no meio.',
    areia: true, praia: true, fofo: 0.45, largura: 6.5, coqueiros: 0.18, eolicas: 9, salinas: 11, farol: true, clima: 'praia', molhado: 0.05, curva: 0.3, lados: [0, 0], medalhas: [95, 125, 170],
    secoes: [
      { t: 'livre', len: 50 }, { t: 'rio', len: 24, fundo: 0.3 }, { t: 'livre', len: 40 }, { t: 'areiao', len: 48, w: 0.8 }, { t: 'livre', len: 30 }, { t: 'rio', len: 30, fundo: 0.42 }, { t: 'livre', len: 40 },
      { t: 'duna', len: 48, alt: 5, queda: 0.4 }, { t: 'livre', len: 34 }, { t: 'areiao', len: 54, w: 0.88 }, { t: 'livre', len: 30 }, { t: 'rio', len: 26, fundo: 0.36 }, { t: 'livre', len: 60 },
    ],
  },
  {
    uf: 'RN', id: 'genipabu', nome: 'Dunas de Genipabu', nivel: 'Média', semente: 44, premio: 3600, km: 30, estrelas: 5, fim: 'Barraca',
    desc: 'Com emoção: subida curta e em pé, descida mais em pé ainda, e lagoa no pé da duna. Cuidado com os dromedários.',
    areia: true, fofo: 0.55, largura: 6, coqueiros: 0.2, verde: 1, dromedarios: 7, clima: 'praia', molhado: 0.03, curva: 0.5, lados: [0.03, -0.04], medalhas: [115, 150, 205],
    secoes: [
      { t: 'livre', len: 44 }, { t: 'duna', len: 44, alt: 7, queda: 0.42 }, { t: 'livre', len: 22 }, { t: 'lateral', len: 44, tomba: 0.27 }, { t: 'duna', len: 48, alt: 9, queda: 0.42, torta: 0.4 }, { t: 'livre', len: 18 }, { t: 'lagoa', len: 34, fundo: 0.4 },
      { t: 'livre', len: 16 }, { t: 'duna', len: 46, alt: 8, queda: 0.4, torta: -0.4 }, { t: 'areiao', len: 36, w: 0.88 }, { t: 'duna', len: 58, alt: 11.5, queda: 0.42 }, { t: 'livre', len: 22 }, { t: 'lagoa', len: 26, fundo: 0.48 }, { t: 'livre', len: 50 },
    ],
  },
  {
    uf: 'RN', id: 'serido', nome: 'Lajedo do Seridó', nivel: 'Pedra', semente: 92, premio: 4400, km: 56, estrelas: 7, fim: 'Fazenda',
    desc: 'Lombos de granito no meio da caatinga. A pedra seca agarra como lixa: murche o pneu, engate a reduzida e suba sem pressa.',
    seco: true, granito: true, densa: 0.3, clima: 'sertao', molhado: 0.02, regos: 0.8, fundoRego: 0.19, curva: 0.55, mata: { araucaria: 0.08, folhosa: 0.56, xaxim: 0.36 }, pocas: 0, raizes: 0, pedra: 1, capim: 0.3, lados: [0.16, -0.04], medalhas: [150, 200, 275],
    secoes: [
      { t: 'livre', len: 38, sobe: 2 }, { t: 'lajedo', len: 30, alt: 2.4 }, { t: 'livre', len: 20, sobe: 1 }, { t: 'pedras', len: 26, alt: 0.26, sobe: 4 }, { t: 'lajedo', len: 36, alt: 3.6, torta: 0.5, casca: 0.18 }, { t: 'livre', len: 24, sobe: -3 },
      { t: 'matacoes', len: 22, alt: 0.42, sobe: 2 }, { t: 'livre', len: 22, sobe: 2 }, { t: 'lateral', len: 26, tomba: 0.26, sobe: 0 }, { t: 'livre', len: 26, sobe: -5 }, { t: 'rio', len: 18, fundo: 0.3 }, { t: 'livre', len: 18, sobe: 2 },
      { t: 'lajedo', len: 40, alt: 5, torta: -0.4, casca: 0.2 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'matacoes', len: 26, alt: 0.5, sobe: 3 }, { t: 'livre', len: 40, sobe: 2 },
    ],
  },
  {
    uf: 'RN', id: 'cabugi', nome: 'Matacões do Cabugi', preparo: 1, nivel: 'Pedra bruta', semente: 105, premio: 6200, km: 64, estrelas: 10, fim: 'Mirante',
    desc: 'Rock crawling ao pé do pico. Bloco da altura do eixo, degrau e laje em pé: bloqueio nos dois eixos, pneu grande e um olho na roda da frente.',
    seco: true, granito: true, pico: true, densa: 0.24, clima: 'sertao', molhado: 0.02, regos: 0.7, fundoRego: 0.18, curva: 0.5, mata: { araucaria: 0.06, folhosa: 0.5, xaxim: 0.44 }, pocas: 0, raizes: 0, pedra: 1.6, capim: 0.2, lados: [0.26, -0.08], medalhas: [290, 385, 520],
    secoes: [
      { t: 'livre', len: 34, sobe: 3 }, { t: 'matacoes', len: 28, alt: 0.55, sobe: 4 }, { t: 'livre', len: 16, sobe: 1 }, { t: 'lajedo', len: 34, alt: 4.6, casca: 0.24 }, { t: 'livre', len: 16, sobe: 0 }, { t: 'degraus', len: 30, alt: 0.68, sobe: 3, clareira: true },
      { t: 'livre', len: 16, sobe: -2 }, { t: 'matacoes', len: 34, alt: 0.68, sobe: 5 }, { t: 'livre', len: 18, sobe: -2 }, { t: 'lateral', len: 26, tomba: 0.3, sobe: 0 }, { t: 'pedras', len: 34, alt: 0.44, sobe: 8 }, { t: 'livre', len: 16, sobe: -1 },
      { t: 'lajedo', len: 36, alt: 6, torta: 0.45, casca: 0.28 }, { t: 'livre', len: 20, sobe: -4 }, { t: 'matacoes', len: 38, alt: 0.95, sobe: 6 }, { t: 'livre', len: 42, sobe: 1 },
    ],
  },
  {
    uf: 'RS', id: 'campos', nome: 'Campos de Cima da Serra', nivel: 'Leve', semente: 58, premio: 2200, km: 24, estrelas: 2, fim: 'Galpão',
    desc: 'Estrada de tropeiro entre muros de taipa, coxilha e capão de araucária. Barro raso, um passo de rio e laje de basalto.',
    campo: true, taipa: true, basalto: true, bichos: 'ovelha', clima: 'serra', molhado: 0.12, regos: 1.1, fundoRego: 0.21, curva: 0.45, mata: { araucaria: 0.85, folhosa: 0.15, xaxim: 0 }, pocas: 0.5, fundoPoca: 0.07, raizes: 0, pedra: 0.5, capim: 1, lados: [0.03, -0.02], medalhas: [135, 180, 245],
    secoes: [
      { t: 'livre', len: 46, sobe: 5 }, { t: 'livre', len: 36, sobe: -3 }, { t: 'atoleiro', len: 13, fundo: 0.26, w: 0.66, larg: 4.8, lado: 1.2 }, { t: 'livre', len: 44, sobe: 7 }, { t: 'laje', len: 20, alt: 0.12, sobe: 1 }, { t: 'livre', len: 40, sobe: -6 },
      { t: 'livre', len: 30, sobe: 5 },
      { t: 'laje', len: 18, alt: 0.12, limo: 0.3, sobe: 2 },
      { t: 'livre', len: 30, sobe: -6 },
      { t: 'atoleiro', len: 20, fundo: 0.34, w: 0.74, larg: 5, lado: 1.1, caldeirao: 0.1 },
      { t: 'livre', len: 30, sobe: -3 },
      { t: 'rio', len: 20, fundo: 0.32 }, { t: 'livre', len: 46, sobe: 8 }, { t: 'livre', len: 34, sobe: -4 }, { t: 'atoleiro', len: 15, fundo: 0.3, w: 0.7, larg: 5.2, lado: -1.2 }, { t: 'livre', len: 40, sobe: 6 }, { t: 'laje', len: 24, alt: 0.15, limo: 0.2, sobe: 2 }, { t: 'livre', len: 52, sobe: 1 },
    ],
  },
  {
    uf: 'RS', id: 'mirim', nome: 'Banhado do Litoral Sul', nivel: 'Média', semente: 63, premio: 3700, km: 60, estrelas: 5, fim: 'Galpão',
    desc: 'Tudo plano e tudo mole. A água esconde a turfa: ande de touceira em touceira, sem parar no meio.',
    campo: true, varzea: true, bichos: 'capivara', clima: 'serra', molhado: 0.3, regos: 0.6, fundoRego: 0.16, curva: 0.35, mata: { araucaria: 0, folhosa: 1, xaxim: 0 }, pocas: 1.2, fundoPoca: 0.1, raizes: 0, pedra: 0, capim: 1, lados: [0, 0], medalhas: [95, 130, 175],
    secoes: [
      { t: 'livre', len: 40, sobe: 0.4 }, { t: 'banhado', len: 34, fundo: 0.3, w: 0.62 }, { t: 'livre', len: 26, sobe: 0.5 }, { t: 'atoleiro', len: 22, fundo: 0.34, w: 0.8, larg: 5.6, lado: 0.8, agua: 0.18, caldeirao: 0.1 }, { t: 'livre', len: 24, sobe: 0 }, { t: 'banhado', len: 46, fundo: 0.38, w: 0.7 },
      { t: 'livre', len: 28, sobe: 0.6 }, { t: 'pinguela', len: 11 }, { t: 'livre', len: 26, sobe: -0.4 }, { t: 'banhado', len: 58, fundo: 0.44, w: 0.76 }, { t: 'livre', len: 46, sobe: 0.5 },
    ],
  },
  {
    uf: 'RS', id: 'tainhas', nome: 'Passo do Tainhas', preparo: 1, nivel: 'Pesada', semente: 71, premio: 4800, km: 44, estrelas: 8, fim: 'Galpão',
    desc: 'Quase toda por dentro do rio: seixo redondo que rola, laje lisa com panela escondida e barranco molhado na saída.',
    basalto: true, clima: 'sol', molhado: 0.24, regos: 0.7, fundoRego: 0.18, curva: 0.6, mata: { araucaria: 0.5, folhosa: 0.32, xaxim: 0.18 }, pocas: 0.6, raizes: 0.3, pedra: 1.1, capim: 0.4, lados: [0.42, 0.2], medalhas: [175, 230, 310],
    secoes: [
      { t: 'livre', len: 32, sobe: -4 }, { t: 'leito', len: 40, fundo: 0.34, alt: 0.42 }, { t: 'livre', len: 22, sobe: 4 }, { t: 'laje', len: 26, alt: 0.34, limo: 0.5, sobe: 4 }, { t: 'livre', len: 26, sobe: -6 }, { t: 'leito', len: 44, fundo: 0.42, laje: true },
      { t: 'livre', len: 24, sobe: 6 }, { t: 'pedras', len: 26, alt: 0.36, sobe: 5 }, { t: 'livre', len: 26, sobe: -7 }, { t: 'leito', len: 52, fundo: 0.46, alt: 0.62 }, { t: 'livre', len: 16, sobe: 0.5 }, { t: 'melado', len: 26, fundo: 0.24, w: 0.88, larg: 5, sabao: 0.4, sobe: 4.5 }, { t: 'livre', len: 16, sobe: -1.5 }, { t: 'atoleiro', len: 28, fundo: 0.78, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 40, sobe: 4 },
    ],
  },
  {
    uf: 'RS', id: 'canion', nome: 'Beira do Cânion', preparo: 1, nivel: 'Pedra bruta', semente: 87, premio: 6000, km: 52, estrelas: 11, fim: 'Mirante',
    desc: 'Cambará do Sul: laje de basalto na beira do abismo, com limo e degrau. À direita não tem segunda chance.',
    campo: true, basalto: true, canion: true, clima: 'serra', molhado: 0.16, regos: 0.8, fundoRego: 0.19, curva: 0.4, mata: { araucaria: 0.85, folhosa: 0.15, xaxim: 0 }, pocas: 0.3, raizes: 0, pedra: 1.2, capim: 0.7, lados: [0.16, 0.02], medalhas: [160, 210, 285],
    secoes: [
      { t: 'livre', len: 44, sobe: 5 }, { t: 'laje', len: 32, alt: 0.34, limo: 0.45, sobe: 4 }, { t: 'livre', len: 22, sobe: 1 }, { t: 'degraus', len: 30, alt: 0.85, sobe: 3, clareira: true }, { t: 'livre', len: 22, sobe: -3 }, { t: 'lateral', len: 28, tomba: 0.2, sobe: 0 },
      { t: 'livre', len: 18, sobe: 2 }, { t: 'laje', len: 38, alt: 0.46, limo: 0.6, torta: -0.5, sobe: 6 }, { t: 'livre', len: 22, sobe: -4 }, { t: 'pedras', len: 32, alt: 0.44, sobe: 8 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'laje', len: 34, alt: 0.55, limo: 0.55, torta: 0.6, passo: 5.4, sobe: 7 }, { t: 'livre', len: 60, sobe: 2 },
    ],
  },
  {
    uf: 'MG', id: 'realzinha', nome: 'Estrada Real', nivel: 'Leve', semente: 101, premio: 2300, km: 30, estrelas: 3, fim: 'Venda',
    desc: 'Caminho do ouro perto de Ouro Preto: terra vermelha de minério, calçamento antigo e cascalho nas subidas.',
    campo: true, capao: 0.3, palha: true, troca: { araucaria: 'folhosa', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0, folhosa: 1, xaxim: 0 }, ipe: 0.16, ipeCor: 'amarelo', cupim: 5, raizes: 0, solo: 'minerio', quartzito: true, fauna: ['boi'], clima: 'cerrado', molhado: 0.05, regos: 1.2, fundoRego: 0.22, curva: 0.6, pocas: 0.2, fundoPoca: 0.05, pedra: 0.6, capim: 0.8, lados: [0.2, -0.08], medalhas: [145, 195, 265],
    secoes: [
      { t: 'livre', len: 32, sobe: 7 },
      { t: 'cascalho', len: 24, alt: 0.12, solto: 0.5, sobe: 4 },
      { t: 'livre', len: 32, sobe: -7 },
      { t: 'rio', len: 18, fundo: 0.36 },
      { t: 'livre', len: 28, sobe: 5 },
      { t: 'valeta', len: 22, fundo: 0.2, sobe: 3 },
      { t: 'livre', len: 26, sobe: -4 },
      { t: 'livre', len: 40, sobe: 4 }, { t: 'calcada', len: 26, alt: 0.09, falta: 0.07, sobe: 3 }, { t: 'livre', len: 34, sobe: -4 }, { t: 'cascalho', len: 26, alt: 0.06, solto: 0.4, sobe: 4 }, { t: 'livre', len: 36, sobe: 2 }, { t: 'rio', len: 16, fundo: 0.24 }, { t: 'livre', len: 34, sobe: 6 }, { t: 'valeta', len: 22, fundo: 0.2, sobe: 2 }, { t: 'livre', len: 36, sobe: -3 }, { t: 'calcada', len: 30, alt: 0.1, falta: 0.1, sobe: 4 }, { t: 'livre', len: 54, sobe: 2 },
    ],
  },
  {
    uf: 'MG', id: 'canastra', nome: 'Serra da Canastra', nivel: 'Média', semente: 107, premio: 3900, km: 55, estrelas: 6, fim: 'Fazenda',
    desc: 'Chapadão aberto, cupinzeiro e gado. A subida é de cascalho solto e o ribeirão corre por cima da laje.',
    campo: true, capao: 0.3, palha: true, troca: { araucaria: 'folhosa', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0, folhosa: 1, xaxim: 0 }, ipe: 0.16, ipeCor: 'amarelo', cupim: 5, raizes: 0, quartzito: true, fauna: ['boi'], clima: 'cerrado', molhado: 0.05, regos: 1.2, fundoRego: 0.22, curva: 0.55, pocas: 0.2, pedra: 1, capim: 0.9, lados: [0.16, -0.1], medalhas: [180, 240, 325],
    secoes: [
      { t: 'livre', len: 30, sobe: 6 },
      { t: 'pedras', len: 22, alt: 0.2, sobe: 4 },
      { t: 'livre', len: 32, sobe: -7 },
      { t: 'rio', len: 20, fundo: 0.6 },
      { t: 'livre', len: 30, sobe: 6 },
      { t: 'ovos', len: 18, fundo: 0.22, sobe: 1 },
      { t: 'livre', len: 26, sobe: -3 },
      { t: 'livre', len: 36, sobe: 3 }, { t: 'cascalho', len: 34, alt: 0.1, solto: 0.62, sobe: 8 }, { t: 'livre', len: 30, sobe: 3 }, { t: 'laje', len: 28, alt: 0.2, limo: 0.15, sobe: 4 }, { t: 'livre', len: 30, sobe: -6 }, { t: 'leito', len: 34, fundo: 0.32, laje: true }, { t: 'livre', len: 26, sobe: 6 }, { t: 'cascalho', len: 32, alt: 0.13, solto: 0.7, sobe: 8 }, { t: 'livre', len: 30, sobe: -4 }, { t: 'vocoroca', len: 32, fundo: 0.34, larg: 0.75, volta: 11, sobe: 4 }, { t: 'livre', len: 56, sobe: 3 },
    ],
  },
  {
    uf: 'MG', id: 'cipo', nome: 'Travessia do Cipó', preparo: 1, nivel: 'Pesada', semente: 113, premio: 5000, km: 62, estrelas: 9, fim: 'Fazenda',
    desc: 'Degrau atrás de degrau de quartzito claro. Entre um e outro, a chuva abriu voçoroca.',
    campo: true, capao: 0.3, palha: true, troca: { araucaria: 'folhosa', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0, folhosa: 1, xaxim: 0 }, ipe: 0.16, ipeCor: 'amarelo', cupim: 5, raizes: 0, quartzito: true, clima: 'cerrado', molhado: 0.08, regos: 0.7, fundoRego: 0.18, curva: 0.55, pocas: 0.3, pedra: 1.6, capim: 0.5, lados: [0.32, -0.16], medalhas: [170, 220, 300],
    secoes: [
      { t: 'livre', len: 34, sobe: 4 }, { t: 'degraus', len: 30, alt: 0.96, sobe: 4, clareira: true }, { t: 'livre', len: 24, sobe: 2 }, { t: 'vocoroca', len: 36, fundo: 0.46, larg: 0.8, volta: 9, sobe: 4 }, { t: 'livre', len: 24, sobe: -5 }, { t: 'laje', len: 34, alt: 0.44, limo: 0.25, torta: 0.5, sobe: 6 }, { t: 'melado', len: 30, fundo: 0.16, w: 0.88, larg: 5, sabao: 0.45, sobe: -6 }, { t: 'livre', len: 12, sobe: -1 }, { t: 'leito', len: 36, fundo: 0.38, alt: 0.46 }, { t: 'livre', len: 24, sobe: 6 }, { t: 'pedras', len: 32, alt: 0.42, sobe: 7 }, { t: 'livre', len: 24, sobe: -2 }, { t: 'degraus', len: 30, alt: 0.92, sobe: 4, clareira: true }, { t: 'livre', len: 50, sobe: 2 },
    ],
  },
  {
    uf: 'MG', id: 'vocoroca', nome: 'Voçoroca do Minério', preparo: 1, nivel: 'Bruta', semente: 127, premio: 6300, km: 58, estrelas: 13, fim: 'Venda',
    desc: 'A chuva comeu a estrada da mina. Buraco de mais de meio metro trocando de lado, morro acima.',
    campo: true, capao: 0.3, palha: true, troca: { araucaria: 'folhosa', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0, folhosa: 1, xaxim: 0 }, ipe: 0.16, ipeCor: 'amarelo', cupim: 5, raizes: 0, solo: 'minerio', clima: 'cerrado', molhado: 0.16, regos: 0.7, fundoRego: 0.18, curva: 0.5, pocas: 0.6, pedra: 0.9, capim: 0.3, lados: [0.4, -0.2], medalhas: [200, 265, 365],
    secoes: [
      { t: 'livre', len: 34, sobe: 4 }, { t: 'vocoroca', len: 40, fundo: 0.52, larg: 0.85, volta: 10, sobe: 6 }, { t: 'livre', len: 22, sobe: -4 }, { t: 'atoleiro', len: 28, fundo: 0.67, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 16, sobe: 1 }, { t: 'melado', len: 28, fundo: 0.26, w: 0.9, larg: 5, sabao: 0.42, sobe: 5 }, { t: 'livre', len: 12, sobe: 0 }, { t: 'ovos', len: 28, fundo: 0.42, sobe: 3 }, { t: 'livre', len: 20, sobe: 2 }, { t: 'vocoroca', len: 44, fundo: 0.66, larg: 0.95, volta: 8, sobe: 7 }, { t: 'melado', len: 30, fundo: 0.18, w: 0.92, larg: 5, sabao: 0.5, sobe: -6 }, { t: 'livre', len: 12, sobe: 0 }, { t: 'valeta', len: 30, fundo: 0.6, sobe: 5 }, { t: 'livre', len: 20, sobe: -3 }, { t: 'atoleiro', len: 28, fundo: 0.5, w: 0.92, larg: 6, lado: -0.4, agua: 0.3, caldeirao: 0.2 }, { t: 'livre', len: 24, sobe: 5 }, { t: 'cascalho', len: 30, alt: 0.16, solto: 0.85, sobe: 9 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'PR', id: 'pinus', nome: 'Pinus de Campo Largo', nivel: 'Leve', semente: 131, premio: 2100, km: 20, estrelas: 1, fim: 'Rancho',
    desc: 'Do lado de Curitiba: estrada de reflorestamento, retão entre os pinus, barro raso e uma área já cortada.',
    pinus: true, troca: { araucaria: 'pinus', folhosa: 'pinus', xaxim: 'xaxim' }, mata: { araucaria: 0.9, folhosa: 0.1, xaxim: 0 }, raizes: 0.35, solo: 'roxa', clima: 'sol', molhado: 0.14, regos: 1, fundoRego: 0.2, curva: 0.4, pocas: 0.7, fundoPoca: 0.07, pedra: 0.2, capim: 0.7, lados: [0.1, -0.04], medalhas: [140, 185, 250],
    secoes: [
      { t: 'livre', len: 30, sobe: 6 },
      { t: 'tocos', len: 18, alt: 0.2, sobe: 1 },
      { t: 'livre', len: 32, sobe: -6 },
      { t: 'atoleiro', len: 22, fundo: 0.36, w: 0.76, larg: 5, lado: -1.1, caldeirao: 0.12 },
      { t: 'livre', len: 30, sobe: 5 },
      { t: 'valeta', len: 20, fundo: 0.2, sobe: 3 },
      { t: 'livre', len: 24, sobe: -3 },
      { t: 'livre', len: 40, sobe: 2 }, { t: 'atoleiro', len: 13, fundo: 0.24, w: 0.66, larg: 4.8, lado: 1.2 }, { t: 'livre', len: 40, sobe: 5 }, { t: 'cava', len: 26, parede: 1.3, fundo: 0.1, w: 0.6, sobe: 2 }, { t: 'livre', len: 34, sobe: -5 }, { t: 'tocos', len: 26, alt: 0.24, sobe: 0 }, { t: 'livre', len: 34, sobe: 3 }, { t: 'rio', len: 15, fundo: 0.24 }, { t: 'livre', len: 34, sobe: 5 }, { t: 'troncos', len: 5, raio: 0.07 }, { t: 'livre', len: 34, sobe: -3 }, { t: 'atoleiro', len: 14, fundo: 0.28, w: 0.7, larg: 5, lado: -1.2 }, { t: 'livre', len: 54, sobe: 3 },
    ],
  },
  {
    uf: 'PR', id: 'puruna', nome: 'Cavas do Purunã', nivel: 'Média', semente: 137, premio: 3600, km: 42, estrelas: 4, fim: 'Rancho',
    desc: 'A estrada dos tropeiros afundou de tanto passar. Barranco dos dois lados e rodeira cheia de barro.',
    campo: true, taipa: true, solo: 'roxa', bichos: 'ovelha', clima: 'serra', molhado: 0.24, regos: 0.9, fundoRego: 0.19, curva: 0.55, mata: { araucaria: 0.8, folhosa: 0.2, xaxim: 0 }, pocas: 1, fundoPoca: 0.1, raizes: 0, pedra: 0.6, capim: 0.7, lados: [0.1, -0.06], medalhas: [125, 160, 225],
    secoes: [
      { t: 'livre', len: 38, sobe: 3 }, { t: 'cava', len: 36, parede: 1.8, fundo: 0.32, w: 0.82, sobe: 5 }, { t: 'livre', len: 28, sobe: -4 }, { t: 'atoleiro', len: 18, fundo: 0.38, w: 0.8, larg: 5.4, lado: 1 }, { t: 'livre', len: 14, sobe: 1 }, { t: 'melado', len: 26, fundo: 0.2, w: 0.84, larg: 5, sabao: 0.35, sobe: 4 }, { t: 'livre', len: 12, sobe: 0 }, { t: 'laje', len: 24, alt: 0.18, limo: 0.3, sobe: 3 }, { t: 'livre', len: 26, sobe: -5 }, { t: 'rio', len: 18, fundo: 0.55 }, { t: 'livre', len: 26, sobe: 5 }, { t: 'cava', len: 44, parede: 2.3, fundo: 0.42, w: 0.88, sobe: 7 }, { t: 'livre', len: 28, sobe: -2 }, { t: 'ovos', len: 18, fundo: 0.24, sobe: 1 }, { t: 'livre', len: 52, sobe: 2 },
    ],
  },
  {
    uf: 'PR', id: 'itupava', nome: 'Caminho do Itupava', preparo: 1, nivel: 'Pesada', semente: 139, premio: 4900, km: 50, estrelas: 8, fim: 'Rancho',
    desc: 'Serra do Mar na chuva: calçamento colonial com limo, faltando pedra, e arroio atrás de arroio.',
    basalto: true, solo: 'roxa', clima: 'chuva', molhado: 0.34, regos: 0.7, fundoRego: 0.18, curva: 0.7, mata: { araucaria: 0.04, folhosa: 0.62, xaxim: 0.34 }, pocas: 0.8, fundoPoca: 0.12, raizes: 1, pedra: 1, capim: 0.3, lados: [0.55, -0.32], medalhas: [180, 240, 325],
    secoes: [
      { t: 'livre', len: 30, sobe: -3 }, { t: 'calcada', len: 36, alt: 0.16, falta: 0.16, limo: 0.55, sobe: -6 }, { t: 'livre', len: 22, sobe: -3 }, { t: 'leito', len: 30, fundo: 0.4, alt: 0.4 }, { t: 'livre', len: 22, sobe: 5 }, { t: 'calcada', len: 40, alt: 0.19, falta: 0.2, limo: 0.6, sobe: 8 }, { t: 'melado', len: 28, fundo: 0.16, w: 0.9, larg: 5, sabao: 0.45, sobe: -4 }, { t: 'livre', len: 12, sobe: -1 }, { t: 'atoleiro', len: 28, fundo: 0.62, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 16, sobe: 1 }, { t: 'melado', len: 28, fundo: 0.24, w: 0.9, larg: 5, sabao: 0.42, sobe: 4.5 }, { t: 'livre', len: 12, sobe: 0 }, { t: 'lateral', len: 26, tomba: 0.22, sobe: 1 }, { t: 'livre', len: 22, sobe: -6 }, { t: 'rio', len: 26, fundo: 0.8 }, { t: 'livre', len: 24, sobe: 7 }, { t: 'degraus', len: 30, alt: 0.32, sobe: 3 }, { t: 'livre', len: 46, sobe: -2 },
    ],
  },
  {
    uf: 'PR', id: 'corte', nome: 'Corte Raso', preparo: 2, nivel: 'Barro puro', semente: 149, premio: 6100, km: 48, estrelas: 12, fim: 'Rancho',
    desc: 'Caminhão de tora passou a semana inteira na chuva. Cava funda, toco escondido e barro sem fundo.',
    pinus: true, troca: { araucaria: 'pinus', folhosa: 'pinus', xaxim: 'xaxim' }, mata: { araucaria: 0.9, folhosa: 0.1, xaxim: 0 }, raizes: 0.35, solo: 'roxa', clima: 'chuva', molhado: 0.5, regos: 0.6, fundoRego: 0.17, curva: 0.45, pocas: 1.6, fundoPoca: 0.18, pedra: 0.2, capim: 0.2, lados: [0.16, -0.08], medalhas: [305, 410, 550],
    secoes: [
      { t: 'livre', len: 32, sobe: -2 }, { t: 'cava', len: 42, parede: 1.8, fundo: 0.42, w: 0.9, sobe: 4 }, { t: 'livre', len: 20, sobe: -3 }, { t: 'atoleiro', len: 28, fundo: 0.78, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 3 }, { t: 'tocos', len: 34, alt: 0.4, sobe: 1 }, { t: 'melado', len: 28, fundo: 0.28, w: 0.95, larg: 5, sabao: 0.45, sobe: 4 }, { t: 'livre', len: 14, sobe: 0 }, { t: 'cava', len: 46, parede: 2.4, fundo: 0.5, w: 0.94, sobe: 7 }, { t: 'melado', len: 32, fundo: 0.2, w: 0.95, larg: 5, sabao: 0.5, sobe: -6 }, { t: 'livre', len: 12, sobe: -1 }, { t: 'atoleiro', len: 42, fundo: 0.6, w: 0.98, larg: 6.8, agua: 0.34, caldeirao: 0.22 }, { t: 'livre', len: 16, sobe: 1 }, { t: 'melado', len: 30, fundo: 0.28, w: 0.95, larg: 5, sabao: 0.45, sobe: 5 }, { t: 'livre', len: 12, sobe: 0 }, { t: 'ovos', len: 24, fundo: 0.9, sobe: 1 }, { t: 'livre', len: 44, sobe: 1 },
    ],
  },
  {
    uf: 'MT', id: 'transp', nome: 'Transpantaneira', nivel: 'Leve', semente: 151, premio: 2500, km: 70, estrelas: 4, fim: 'Pousada',
    desc: 'Estrada de aterro no meio do alagado e uma ponte de tábua atrás da outra. Jacaré tomando sol na beira.',
    campo: true, varzea: true, plano: true, solo: 'preta', troca: { araucaria: 'carnauba', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.45, folhosa: 0.55, xaxim: 0 }, ipe: 0.22, ipeCor: 'rosa', capao: 0.34, cupim: 3, raizes: 0, pedra: 0, aterro: 1.25, fauna: ['jacare', 'tuiuiu'], clima: 'pantanal', molhado: 0.14, regos: 1.3, fundoRego: 0.22, curva: 0.3, pocas: 1, fundoPoca: 0.08, capim: 0.4, lados: [0, 0], medalhas: [140, 185, 250],
    secoes: [
      { t: 'livre', len: 34, sobe: 1 },
      { t: 'atoleiro', len: 22, fundo: 0.36, w: 0.76, larg: 5, lado: 1.1, caldeirao: 0.12 },
      { t: 'livre', len: 32 },
      { t: 'ovos', len: 18, fundo: 0.2 },
      { t: 'livre', len: 28 },
      { t: 'livre', len: 40, sobe: 0 }, { t: 'ponte', len: 18, furo: 0.28 }, { t: 'livre', len: 44, sobe: 0 }, { t: 'atoleiro', len: 14, fundo: 0.24, w: 0.68, larg: 4.4, lado: 0.8 }, { t: 'livre', len: 36, sobe: 0 }, { t: 'ponte', len: 22, furo: 0.36 }, { t: 'livre', len: 44, sobe: 0 }, { t: 'ponte', len: 16, furo: 0.4 }, { t: 'livre', len: 38, sobe: 0 }, { t: 'atoleiro', len: 16, fundo: 0.3, w: 0.74, larg: 4.4, lado: -0.8 }, { t: 'livre', len: 36, sobe: 0 }, { t: 'ponte', len: 24, furo: 0.44 }, { t: 'livre', len: 56, sobe: 0 },
    ],
  },
  {
    uf: 'MT', id: 'corixo', nome: 'Corixo da Boiada', nivel: 'Média', semente: 157, premio: 4100, km: 85, estrelas: 7, fim: 'Pousada',
    desc: 'A boiada passou e a água ficou. Vazante rasa e comprida, corixo para atravessar e barro preto no fim.',
    campo: true, varzea: true, plano: true, solo: 'preta', troca: { araucaria: 'carnauba', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.45, folhosa: 0.55, xaxim: 0 }, ipe: 0.22, ipeCor: 'rosa', capao: 0.34, cupim: 3, raizes: 0, pedra: 0, bichos: 'capivara', fauna: ['boi', 'jacare', 'tuiuiu', 'arara'], clima: 'pantanal', molhado: 0.26, regos: 0.8, fundoRego: 0.17, curva: 0.35, pocas: 1.2, fundoPoca: 0.1, capim: 0.8, lados: [0, 0], medalhas: [130, 170, 230],
    secoes: [
      { t: 'livre', len: 36, sobe: 0.4 }, { t: 'banhado', len: 44, fundo: 0.34, w: 0.66 }, { t: 'livre', len: 26, sobe: 0.4 }, { t: 'atoleiro', len: 22, fundo: 0.42, w: 0.82, larg: 5.6, lado: 1 }, { t: 'livre', len: 26, sobe: -0.4 }, { t: 'rio', len: 30, fundo: 0.72 }, { t: 'livre', len: 28, sobe: 0.6 }, { t: 'ponte', len: 18, furo: 0.5 }, { t: 'livre', len: 24, sobe: 0 }, { t: 'banhado', len: 60, fundo: 0.4, w: 0.74 }, { t: 'livre', len: 26, sobe: 0.4 }, { t: 'atoleiro', len: 30, fundo: 0.42, w: 0.88, larg: 6, lado: -0.4, agua: 0.24, caldeirao: 0.14 }, { t: 'livre', len: 48, sobe: 0.4 },
    ],
  },
  {
    uf: 'MT', id: 'jofre', nome: 'Rumo a Porto Jofre', preparo: 1, nivel: 'Pesada', semente: 163, premio: 5300, km: 110, estrelas: 10, fim: 'Pousada',
    desc: 'Fim da estrada. Ponte com buraco de meio metro, atoleiro comprido e caixa de ovos de caminhão boiadeiro.',
    campo: true, varzea: true, plano: true, solo: 'preta', troca: { araucaria: 'carnauba', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.45, folhosa: 0.55, xaxim: 0 }, ipe: 0.22, ipeCor: 'rosa', capao: 0.34, cupim: 3, raizes: 0, pedra: 0, aterro: 1.1, fauna: ['jacare', 'tuiuiu'], clima: 'tarde', molhado: 0.36, regos: 0.7, fundoRego: 0.17, curva: 0.35, pocas: 1.8, fundoPoca: 0.16, capim: 0.3, lados: [0, 0], medalhas: [200, 260, 350],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'atoleiro', len: 28, fundo: 0.52, w: 0.9, larg: 5 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'ponte', len: 24, furo: 0.6 }, { t: 'livre', len: 24, sobe: 0 }, { t: 'ovos', len: 26, fundo: 0.76, sobe: 0 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'atoleiro', len: 28, fundo: 0.72, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 0 }, { t: 'ponte', len: 28, furo: 0.7 }, { t: 'livre', len: 24, sobe: 0 }, { t: 'atoleiro', len: 38, fundo: 0.54, w: 0.95, larg: 5.4, agua: 0.32, caldeirao: 0.18 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'ponte', len: 20, furo: 0.75 }, { t: 'livre', len: 46, sobe: 0 },
    ],
  },
  {
    uf: 'MT', id: 'cheia', nome: 'Cheia do Pantanal', preparo: 2, nivel: 'Barro puro', semente: 167, premio: 7000, km: 120, estrelas: 14, fim: 'Pousada',
    desc: 'Chuva em cima da cheia: lama preta debaixo da água e corixo de mais de 1 metro. Leve guincho e snorkel.',
    campo: true, varzea: true, plano: true, solo: 'preta', troca: { araucaria: 'carnauba', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.45, folhosa: 0.55, xaxim: 0 }, ipe: 0.22, ipeCor: 'rosa', capao: 0.34, cupim: 3, raizes: 0, pedra: 0, fauna: ['tuiuiu', 'jacare'], clima: 'chuva', molhado: 0.55, regos: 0.6, fundoRego: 0.16, curva: 0.4, pocas: 1.8, fundoPoca: 0.2, capim: 0.4, lados: [0, 0], medalhas: [465, 610, 835],
    secoes: [
      { t: 'livre', len: 32, sobe: 0 }, { t: 'atoleiro', len: 40, fundo: 0.68, w: 0.97, larg: 6.4 }, { t: 'livre', len: 20, sobe: 0.4 }, { t: 'banhado', len: 54, fundo: 0.52, w: 0.86 }, { t: 'livre', len: 22, sobe: -0.4 }, { t: 'atoleiro', len: 46, fundo: 0.6, w: 1, larg: 7, agua: 0.36, caldeirao: 0.24 }, { t: 'livre', len: 20, sobe: 0.4 }, { t: 'ponte', len: 22, furo: 0.7 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'ovos', len: 26, fundo: 0.9, sobe: 0 }, { t: 'livre', len: 26, sobe: 0 }, { t: 'rio', len: 34, fundo: 1.05 }, { t: 'livre', len: 28, sobe: 0 }, { t: 'banhado', len: 62, fundo: 0.56, w: 0.9 }, { t: 'livre', len: 20, sobe: 0.4 }, { t: 'atoleiro', len: 28, fundo: 0.78, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 42, sobe: 0.4 },
    ],
  },
  {
    uf: 'AM', id: 'careiro', nome: 'Careiro Castanho', preparo: 1, nivel: 'Média', semente: 173, premio: 5600, km: 100, estrelas: 10, fim: 'Balsa',
    desc: 'Começo da BR-319: asfalto velho comido pela mata, ponte de tábua e o primeiro igarapé de água preta.',
    amazonia: true, troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, asfalto: true, plano: true, rodovia: ['BR-319', 'km 100'], fauna: ['arara'], raizes: 0.2, pedra: 0, clima: 'amazonia', molhado: 0.24, regos: 0.8, fundoRego: 0.18, curva: 0.3, pocas: 1.4, fundoPoca: 0.12, capim: 0.5, lados: [0.05, -0.03], medalhas: [150, 200, 270],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'asfalto', len: 40, buraco: 0.24, falta: 0.2 }, { t: 'livre', len: 26, sobe: -1 }, { t: 'atoleiro', len: 24, fundo: 0.44, w: 0.84, larg: 5.4, lado: 0.9 }, { t: 'livre', len: 26, sobe: 0.5 }, { t: 'ponte', len: 20, furo: 0.5, desvio: 1, vau: 0.35, lama: 0.12 }, { t: 'livre', len: 30, sobe: 0.5 }, { t: 'asfalto', len: 34, buraco: 0.3, falta: 0.36 }, { t: 'livre', len: 24, sobe: -1.5 }, { t: 'ovos', len: 26, fundo: 0.68, sobe: 0 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'rio', len: 22, fundo: 0.6, varia: [0.35, 0.85] }, { t: 'livre', len: 30, sobe: 1.5 }, { t: 'atoleiro', len: 28, fundo: 0.61, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 24, sobe: 0.5 }, { t: 'ponte', len: 22, furo: 0.6, desvio: -1, vau: 0.4, lama: 0.16 }, { t: 'livre', len: 48, sobe: 0 },
    ],
  },
  {
    uf: 'AM', id: 'tupana', nome: 'Ponte do Tupanã', preparo: 2, nivel: 'Pesada', semente: 179, premio: 6800, km: 170, estrelas: 13, fim: 'Balsa',
    desc: 'Pontes que a cheia não perdoa. Se caiu, o desvio é por dentro do igarapé. Tronco no chão e barro amarelo.',
    amazonia: true, troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, asfalto: true, plano: true, rodovia: ['BR-319', 'km 170'], torre: true, fauna: ['arara', 'jacare'], raizes: 0.7, pedra: 0, clima: 'amazonia', molhado: 0.34, regos: 0.8, fundoRego: 0.18, curva: 0.4, pocas: 1.8, fundoPoca: 0.16, capim: 0.4, lados: [0.06, -0.04], medalhas: [230, 305, 415],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'ponte', len: 24, furo: 0.7, desvio: -1, vau: 0.5, lama: 0.2 }, { t: 'livre', len: 30, sobe: 0.5 }, { t: 'atoleiro', len: 32, fundo: 0.56, w: 0.92, larg: 5.8, lado: 0.5 }, { t: 'livre', len: 24, sobe: 0.5 }, { t: 'asfalto', len: 30, buraco: 0.38, falta: 0.5 }, { t: 'livre', len: 22, sobe: -1.5 }, { t: 'rio', len: 26, fundo: 0.78, varia: [0.5, 1.05] }, { t: 'livre', len: 30, sobe: 2 }, { t: 'troncos', len: 14, raio: 0.13 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'atoleiro', len: 28, fundo: 0.74, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 24, sobe: 0.5 }, { t: 'ponte', len: 26, furo: 0.8, desvio: 1, vau: 0.55, lama: 0.24 }, { t: 'livre', len: 30, sobe: 0.5 }, { t: 'ovos', len: 26, fundo: 0.9, sobe: 0 }, { t: 'livre', len: 44, sobe: 0 },
    ],
  },
  {
    uf: 'AM', id: 'igapo', nome: 'Ramal do Igapó', preparo: 2, nivel: 'Barro puro', semente: 181, premio: 8400, km: 240, estrelas: 16, fim: 'Flutuante',
    desc: 'Aterro estreito no meio da mata alagada. Água preta feito espelho dos dois lados e ponte de tora no caminho.',
    amazonia: true, troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, plano: true, aterro: 1.15, regia: true, fauna: ['arara', 'jacare'], raizes: 0.6, pedra: 0, solo: 'amarela', clima: 'neblina', molhado: 0.42, regos: 0.7, fundoRego: 0.17, curva: 0.4, pocas: 1.8, fundoPoca: 0.18, capim: 0.4, lados: [0, 0], medalhas: [275, 365, 495],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'atoleiro', len: 34, fundo: 0.58, w: 0.94, larg: 5.2 }, { t: 'livre', len: 24, sobe: 0 }, { t: 'ponte', len: 26, furo: 0.75, desvio: 1, vau: 0.55, lama: 0.24 }, { t: 'livre', len: 34, sobe: 0 }, { t: 'ovos', len: 26, fundo: 0.9, sobe: 0 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'atoleiro', len: 40, fundo: 0.56, w: 0.96, larg: 5.4, agua: 0.32, caldeirao: 0.2 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'troncos', len: 16, raio: 0.14 }, { t: 'livre', len: 24, sobe: 0 }, { t: 'ponte', len: 24, furo: 0.85, desvio: -1, vau: 0.6, lama: 0.26 }, { t: 'livre', len: 34, sobe: 0 }, { t: 'atoleiro', len: 30, fundo: 0.85, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 0 }, { t: 'ponte', len: 22, furo: 0.8 }, { t: 'livre', len: 44, sobe: 0 },
    ],
  },
  {
    uf: 'AM', id: 'meio', nome: 'Trecho do Meio', preparo: 2, nivel: 'Expedição', semente: 191, premio: 9800, km: 400, estrelas: 19, fim: 'Posto',
    desc: 'Quatrocentos quilômetros sem posto e sem sinal. No inverno o meio da BR-319 é um atoleiro só. Leve guincho e snorkel.',
    amazonia: true, troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, asfalto: true, plano: true, rodovia: ['BR-319', 'km 400'], torre: true, solo: 'amarela', fauna: ['arara'], raizes: 0.8, pedra: 0, clima: 'chuva', molhado: 0.55, regos: 0.6, fundoRego: 0.17, curva: 0.4, pocas: 2, fundoPoca: 0.2, capim: 0.2, lados: [0.06, -0.04], medalhas: [450, 595, 810],
    secoes: [
      { t: 'livre', len: 32, sobe: 0 }, { t: 'atoleiro', len: 46, fundo: 0.68, w: 0.98, larg: 6.4, lado: 0.3 }, { t: 'livre', len: 20, sobe: 0.5 }, { t: 'asfalto', len: 26, buraco: 0.44, falta: 0.62 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'atoleiro', len: 48, fundo: 0.62, w: 1, larg: 6.8, agua: 0.38, caldeirao: 0.24 }, { t: 'livre', len: 24, sobe: 0.5 }, { t: 'ponte', len: 26, furo: 0.85, desvio: 1, vau: 0.7, lama: 0.3 }, { t: 'livre', len: 30, sobe: 0.5 }, { t: 'ovos', len: 28, fundo: 0.9, sobe: 0 }, { t: 'livre', len: 22, sobe: -2 }, { t: 'rio', len: 32, fundo: 1.0, varia: [0.75, 1.25] }, { t: 'livre', len: 28, sobe: 2.5 }, { t: 'cava', len: 44, parede: 1.4, fundo: 0.52, w: 0.95, sobe: 1 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'atoleiro', len: 54, fundo: 0.68, w: 1, larg: 7, agua: 0.42, caldeirao: 0.26 }, { t: 'livre', len: 22, sobe: 0.5 }, { t: 'troncos', len: 18, raio: 0.15 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'atoleiro', len: 30, fundo: 0.88, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 44, sobe: 0 },
    ],
  },
  {
    uf: 'PA', id: 'altamira', nome: 'Saída de Altamira', preparo: 1, nivel: 'Média', semente: 193, premio: 5900, km: 60, estrelas: 11, fim: 'Vila',
    desc: 'Transamazônica no pasto: ladeira de barro vermelho, castanheira sozinha no meio do nada e boi na estrada.',
    amazonia: true, troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, solo: 'minerio', campo: true, capao: 0.34, mata: { araucaria: 0.3, folhosa: 0.7, xaxim: 0 }, rodovia: ['BR-230', 'km 630'], fauna: ['boi', 'arara'], raizes: 0, pedra: 0.2, clima: 'amazonia', molhado: 0.24, regos: 1.1, fundoRego: 0.2, curva: 0.4, pocas: 1, fundoPoca: 0.1, capim: 0.4, lados: [0.12, -0.08], medalhas: [155, 205, 280],
    secoes: [
      { t: 'livre', len: 34, sobe: 3 }, { t: 'melado', len: 30, fundo: 0.24, w: 0.86, larg: 5, sabao: 0.4, sobe: 5 }, { t: 'livre', len: 26, sobe: -4 }, { t: 'atoleiro', len: 26, fundo: 0.46, w: 0.88, larg: 5.8, lado: 0.9 }, { t: 'livre', len: 26, sobe: 3 }, { t: 'valeta', len: 26, fundo: 0.42, sobe: 4 }, { t: 'livre', len: 24, sobe: -3 }, { t: 'ovos', len: 26, fundo: 0.68, sobe: 0 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'melado', len: 28, fundo: 0.18, w: 0.86, larg: 5, sabao: 0.42, sobe: -5 }, { t: 'livre', len: 22, sobe: -1 }, { t: 'ponte', len: 20, furo: 0.55, desvio: -1, vau: 0.4, lama: 0.16 }, { t: 'livre', len: 32, sobe: 3 }, { t: 'cava', len: 34, parede: 1.5, fundo: 0.36, w: 0.86, sobe: 5 }, { t: 'livre', len: 24, sobe: -3 }, { t: 'atoleiro', len: 28, fundo: 0.63, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 48, sobe: 2 },
    ],
  },
  {
    uf: 'PA', id: 'medici', nome: 'Ladeiras de Medicilândia', preparo: 1, nivel: 'Pesada', semente: 197, premio: 7200, km: 150, estrelas: 14, fim: 'Vila',
    desc: 'Morro atrás de morro de barro vermelho molhado. Quem sobe torto desce de lado.',
    amazonia: true, troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, solo: 'minerio', mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, rodovia: ['BR-230', 'km 720'], fauna: ['arara'], raizes: 0.5, pedra: 0.2, clima: 'amazonia', molhado: 0.36, regos: 0.9, fundoRego: 0.19, curva: 0.6, pocas: 1.2, fundoPoca: 0.14, capim: 0.2, lados: [0.3, -0.2], medalhas: [255, 335, 455],
    secoes: [
      { t: 'livre', len: 32, sobe: 1 }, { t: 'melado', len: 36, fundo: 0.3, w: 0.92, larg: 5, sabao: 0.46, sobe: 7 }, { t: 'livre', len: 14, sobe: 0 }, { t: 'melado', len: 34, fundo: 0.2, w: 0.92, larg: 5, sabao: 0.48, sobe: -7 }, { t: 'livre', len: 20, sobe: -1 }, { t: 'atoleiro', len: 32, fundo: 0.56, w: 0.93, larg: 6 }, { t: 'livre', len: 26, sobe: 3 }, { t: 'valeta', len: 32, fundo: 0.58, sobe: 6 }, { t: 'livre', len: 22, sobe: -4 }, { t: 'ovos', len: 26, fundo: 0.68, sobe: 0 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'rio', len: 24, fundo: 0.72, varia: [0.45, 1] }, { t: 'livre', len: 28, sobe: 5 }, { t: 'cava', len: 42, parede: 2, fundo: 0.46, w: 0.92, sobe: 8 }, { t: 'livre', len: 14, sobe: 0 }, { t: 'melado', len: 34, fundo: 0.22, w: 0.94, larg: 5, sabao: 0.5, sobe: -7 }, { t: 'livre', len: 18, sobe: -1 }, { t: 'atoleiro', len: 28, fundo: 0.62, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 24, sobe: 3 }, { t: 'melado', len: 32, fundo: 0.3, w: 0.94, larg: 5, sabao: 0.46, sobe: 6 }, { t: 'livre', len: 44, sobe: 1 },
    ],
  },
  {
    uf: 'PA', id: 'travessao', nome: 'Travessão do 120', preparo: 2, nivel: 'Barro puro', semente: 199, premio: 8800, km: 190, estrelas: 17, fim: 'Vila',
    desc: 'Vicinal que entra na mata fechada: ponte de tora caindo, estiva, igarapé sem fundo certo e barro até o chassi.',
    amazonia: true, troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, solo: 'minerio', mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, fauna: ['arara'], raizes: 1.2, pedra: 0, clima: 'neblina', molhado: 0.44, regos: 0.7, fundoRego: 0.18, curva: 0.7, pocas: 1.8, fundoPoca: 0.18, capim: 0.3, lados: [0.16, -0.1], medalhas: [325, 430, 585],
    secoes: [
      { t: 'livre', len: 32, sobe: 0 }, { t: 'atoleiro', len: 38, fundo: 0.62, w: 0.95, larg: 6.2, lado: 0.4 }, { t: 'livre', len: 22, sobe: 2 }, { t: 'troncos', len: 18, raio: 0.15 }, { t: 'livre', len: 20, sobe: -2 }, { t: 'rio', len: 28, fundo: 0.88, varia: [0.6, 1.15] }, { t: 'livre', len: 28, sobe: 4 }, { t: 'melado', len: 32, fundo: 0.3, w: 0.95, larg: 5, sabao: 0.46, sobe: 6 }, { t: 'livre', len: 14, sobe: 0 }, { t: 'cava', len: 44, parede: 1.9, fundo: 0.5, w: 0.94, sobe: -4 }, { t: 'livre', len: 22, sobe: -1 }, { t: 'ponte', len: 26, furo: 0.85, desvio: -1, vau: 0.6, lama: 0.28 }, { t: 'livre', len: 32, sobe: 2 }, { t: 'atoleiro', len: 30, fundo: 0.86, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 2 }, { t: 'ovos', len: 26, fundo: 0.9, sobe: 0 }, { t: 'livre', len: 20, sobe: -2 }, { t: 'ponte', len: 24, furo: 0.9, desvio: 1, vau: 0.65, lama: 0.28 }, { t: 'livre', len: 46, sobe: 2 },
    ],
  },
  {
    uf: 'PA', id: 'inverno', nome: 'Inverno Amazônico', preparo: 2, nivel: 'Expedição', semente: 211, premio: 11000, km: 320, estrelas: 21, fim: 'Vila',
    desc: 'A trilha mais dura do jogo: Transamazônica em fevereiro. Fila de atoleiro, ladeira de sabão e rio subindo.',
    amazonia: true, troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, solo: 'minerio', mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, rodovia: ['BR-230', 'km 1000'], fauna: ['arara'], raizes: 0.8, pedra: 0, clima: 'chuva', molhado: 0.58, regos: 0.6, fundoRego: 0.17, curva: 0.5, pocas: 2, fundoPoca: 0.2, capim: 0.1, lados: [0.2, -0.14], medalhas: [600, 800, 1080],
    secoes: [
      { t: 'livre', len: 32, sobe: 0 }, { t: 'atoleiro', len: 50, fundo: 0.7, w: 1, larg: 6.8 }, { t: 'livre', len: 22, sobe: 3 }, { t: 'melado', len: 36, fundo: 0.32, w: 0.97, larg: 5, sabao: 0.5, sobe: 7 }, { t: 'livre', len: 14, sobe: 0 }, { t: 'melado', len: 34, fundo: 0.24, w: 0.97, larg: 5, sabao: 0.52, sobe: -7 }, { t: 'livre', len: 20, sobe: -1 }, { t: 'atoleiro', len: 50, fundo: 0.64, w: 1, larg: 7, agua: 0.42, caldeirao: 0.26 }, { t: 'livre', len: 24, sobe: 2 }, { t: 'ponte', len: 28, furo: 0.9, desvio: 1, vau: 0.75, lama: 0.32 }, { t: 'livre', len: 30, sobe: 2 }, { t: 'cava', len: 46, parede: 2.2, fundo: 0.54, w: 0.96, sobe: 6 }, { t: 'livre', len: 22, sobe: -4 }, { t: 'rio', len: 34, fundo: 1.07, varia: [0.85, 1.3] }, { t: 'livre', len: 28, sobe: 5 }, { t: 'ovos', len: 28, fundo: 0.9, sobe: 0 }, { t: 'livre', len: 20, sobe: -2 }, { t: 'atoleiro', len: 56, fundo: 0.7, w: 1, larg: 7.2, agua: 0.44, caldeirao: 0.28 }, { t: 'livre', len: 22, sobe: 3 }, { t: 'melado', len: 36, fundo: 0.32, w: 0.97, larg: 5, sabao: 0.5, sobe: 7 }, { t: 'livre', len: 14, sobe: 0 }, { t: 'atoleiro', len: 32, fundo: 0.85, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 44, sobe: 1 },
    ],
  },
  {
    uf: 'TO', id: 'mateiros', nome: 'Areião de Mateiros', nivel: 'Leve', semente: 223, premio: 2600, km: 80, estrelas: 3, fim: 'Pousada',
    desc: 'Estrada de areia no cerrado, com duas rodeiras fundas e a chapada no horizonte. Murche o pneu e não pare.',
    arenal: true, cristal: true, campo: true, palha: true, solo: 'areia', chapada: true, capao: 0.46, ralo: 0.16, troca: { araucaria: 'torta', folhosa: 'torta', xaxim: 'moita' }, mata: { araucaria: 0.5, folhosa: 0.5, xaxim: 0 }, clima: 'jalapao', raizes: 0, pocas: 0, molhado: 0.1, fauna: ['ema', 'arara'], cupim: 4, regos: 1, fundoRego: 0.24, curva: 0.4, pedra: 0, capim: 0, lados: [0.06, -0.04], medalhas: [125, 165, 230],
    secoes: [
      { t: 'livre', len: 40, sobe: 1 }, { t: 'areiao', len: 40, w: 0.8, fundo: 0.24, sobe: 0 }, { t: 'livre', len: 34, sobe: 1 }, { t: 'costela', len: 36, alt: 0.15 }, { t: 'livre', len: 30, sobe: -3 }, { t: 'rio', len: 18, fundo: 0.4 }, { t: 'livre', len: 30, sobe: 3 }, { t: 'areiao', len: 54, w: 0.88, fundo: 0.28, sobe: 1 }, { t: 'livre', len: 36, sobe: -1 }, { t: 'costela', len: 30, alt: 0.16 }, { t: 'livre', len: 30, sobe: 0 }, { t: 'areiao', len: 46, w: 0.94, fundo: 0.3, sobe: 2 }, { t: 'livre', len: 56, sobe: 1 },
    ],
  },
  {
    uf: 'TO', id: 'ferve', nome: 'Caminho dos Fervedouros', nivel: 'Média', semente: 227, premio: 4000, km: 110, estrelas: 6, fim: 'Pousada',
    desc: 'Vereda de buriti, rio de ver o fundo e poço azul onde ninguém afunda. Só o jipe, na areia.',
    arenal: true, cristal: true, campo: true, palha: true, solo: 'areia', chapada: true, capao: 0.46, ralo: 0.16, troca: { araucaria: 'torta', folhosa: 'torta', xaxim: 'moita' }, mata: { araucaria: 0.5, folhosa: 0.5, xaxim: 0 }, clima: 'jalapao', raizes: 0, pocas: 0, molhado: 0.1, fauna: ['ema', 'arara'], fervedouros: [[0.3, 1], [0.8, -1]], cupim: 2, regos: 0.8, fundoRego: 0.24, curva: 0.5, pedra: 0, capim: 0, lados: [0.05, -0.05], medalhas: [165, 215, 295],
    secoes: [
      { t: 'livre', len: 38, sobe: 0 }, { t: 'areiao', len: 44, w: 0.78, fundo: 0.22, sobe: 0 }, { t: 'livre', len: 30, sobe: -2 }, { t: 'banhado', len: 36, fundo: 0.3, w: 0.66 }, { t: 'livre', len: 44, sobe: 1 }, { t: 'costela', len: 30, alt: 0.16 }, { t: 'livre', len: 24, sobe: -3 }, { t: 'rio', len: 26, fundo: 0.68 }, { t: 'livre', len: 30, sobe: 3 }, { t: 'areiao', len: 60, w: 0.86, fundo: 0.26, sobe: 2 }, { t: 'livre', len: 26, sobe: -1 }, { t: 'ponte', len: 18, furo: 0.45 }, { t: 'livre', len: 26, sobe: 0 }, { t: 'banhado', len: 40, fundo: 0.34, w: 0.7 }, { t: 'livre', len: 50, sobe: 1 }, { t: 'areiao', len: 40, w: 0.88, fundo: 0.26, sobe: 1 }, { t: 'livre', len: 28, sobe: -3 }, { t: 'rio', len: 30, fundo: 0.62 }, { t: 'livre', len: 52, sobe: 3 },
    ],
  },
  {
    uf: 'TO', id: 'espirito', nome: 'Dunas do Jalapão', nivel: 'Pesada', semente: 229, premio: 5200, km: 125, estrelas: 9, fim: 'Barraca',
    desc: 'Duna cor de laranja no pé da Serra do Espírito Santo, com riacho cortando a areia. Embalo, pneu murcho e fé.',
    areia: true, laranja: true, chapada: true, cristal: true, verde: true, fofo: 0.55, largura: 5.5, clima: 'jalapao', molhado: 0.03, curva: 0.42, lados: [0.03, -0.03], medalhas: [155, 205, 280],
    secoes: [
      { t: 'livre', len: 40, sobe: 1 }, { t: 'areiao', len: 40, w: 0.85, fundo: 0, sobe: 0 }, { t: 'duna', len: 58, alt: 8.5, torta: 0.3 }, { t: 'livre', len: 16, sobe: 0 }, { t: 'lagoa', len: 28, fundo: 0.45 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'duna', len: 62, alt: 10.5, queda: 0.36, torta: -0.3 }, { t: 'livre', len: 14, sobe: 0 }, { t: 'lateral', len: 46, tomba: 0.27 }, { t: 'livre', len: 14, sobe: 0 }, { t: 'areiao', len: 46, w: 0.95, fundo: 0, sobe: 0 }, { t: 'lagoa', len: 32, fundo: 0.55 }, { t: 'livre', len: 20, sobe: 1 }, { t: 'duna', len: 68, alt: 13, queda: 0.36, torta: 0.25 }, { t: 'livre', len: 48, sobe: 0 },
    ],
  },
  {
    uf: 'TO', id: 'velha', nome: 'Rumo à Cachoeira da Velha', preparo: 1, nivel: 'Bruta', semente: 233, premio: 6600, km: 160, estrelas: 13, fim: 'Rancho',
    desc: 'O areião mais fundo do Jalapão, ladeira de areia, voçoroca e o Rio Novo batendo no capô. Leve guincho e snorkel.',
    arenal: true, cristal: true, campo: true, palha: true, solo: 'areia', chapada: true, capao: 0.46, ralo: 0.16, troca: { araucaria: 'torta', folhosa: 'torta', xaxim: 'moita' }, mata: { araucaria: 0.5, folhosa: 0.5, xaxim: 0 }, clima: 'jalapao', raizes: 0, pocas: 0, molhado: 0.1, fauna: ['ema', 'arara'], fervedouros: [[0.62, 1]], cupim: 4, regos: 0.4, fundoRego: 0.18, curva: 0.55, pedra: 0.5, capim: 0, lados: [0.2, -0.12], medalhas: [270, 355, 480],
    secoes: [
      { t: 'livre', len: 36, sobe: 1 }, { t: 'areiao', len: 64, w: 0.94, fundo: 0.32, sobe: 1 }, { t: 'livre', len: 26, sobe: 2 }, { t: 'vocoroca', len: 40, fundo: 0.55, larg: 0.9, volta: 9, sobe: 4 }, { t: 'livre', len: 22, sobe: -2 }, { t: 'areiao', len: 40, w: 0.9, fundo: 0.26, sobe: 6 }, { t: 'livre', len: 20, sobe: 1 }, { t: 'degraus', len: 30, alt: 0.7, sobe: 2, clareira: true }, { t: 'livre', len: 26, sobe: -7 }, { t: 'banhado', len: 46, fundo: 0.42, w: 0.8 }, { t: 'livre', len: 24, sobe: -1 }, { t: 'rio', len: 34, fundo: 1 }, { t: 'livre', len: 30, sobe: 4 }, { t: 'costela', len: 36, alt: 0.18 }, { t: 'livre', len: 22, sobe: 1 }, { t: 'areiao', len: 80, w: 0.98, fundo: 0.34, sobe: 3 }, { t: 'livre', len: 24, sobe: -4 }, { t: 'rio', len: 28, fundo: 0.8 }, { t: 'livre', len: 26, sobe: 3 }, { t: 'areiao', len: 44, w: 0.96, fundo: 0.3, sobe: 6 }, { t: 'livre', len: 50, sobe: 1 },
    ],
  },
  // ---- Só Monstro: sem trator. Lama de mais de um metro, onde só pneu de 38 a 42 com eixo pesado alcança o fundo firme. Atolou, acabou
  {
    uf: 'SC', id: 'lameirao', nome: 'Lameirão da Gincana', nivel: 'Só Monstro', monstro: true, semente: 251, premio: 22000, km: 40, estrelas: 24,
    desc: 'O buraco em que os jipeiros medem força. Lama que cobre pneu de 35 e nenhum trator para puxar.',
    clima: 'neblina', molhado: 0.5, regos: 0.6, fundoRego: 0.17, curva: 0.4, mata: { araucaria: 0.45, folhosa: 0.4, xaxim: 0.15 }, pocas: 1.4, fundoPoca: 0.2, raizes: 0.4, pedra: 0.2, capim: 0.4,
    lados: [0.1, 0], medalhas: [115, 150, 205],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 },
      { t: 'ovos', len: 24, fundo: 0.92, sobe: 0 },
      { t: 'livre', len: 22, sobe: 0 },
      { t: 'atoleiro', len: 30, fundo: 1.06, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true },
      { t: 'livre', len: 24, sobe: 2 },
      { t: 'melado', len: 38, fundo: 0.45, w: 0.92, larg: 6, sabao: 0.42, sobe: 8 },
      { t: 'livre', len: 22, sobe: 0 },
      { t: 'cava', len: 34, fundo: 0.6, w: 0.85, parede: 2.2, sobe: -4 },
      { t: 'livre', len: 24, sobe: -3 },
      { t: 'atoleiro', len: 34, fundo: 1.05, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true },
      { t: 'livre', len: 26, sobe: 1 },
    ],
  },
  {
    uf: 'MG', id: 'escadaria', nome: 'Escadaria do Garimpo', nivel: 'Só Monstro', monstro: true, semente: 263, premio: 24000, km: 66, estrelas: 27, fim: 'Venda',
    desc: 'Degraus de pedra na altura do para-choque e, no pé da serra, a lama funda da lavra velha. Sem trator.',
    campo: true, capao: 0.3, palha: true, troca: { araucaria: 'folhosa', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0, folhosa: 1, xaxim: 0 }, ipe: 0.16, ipeCor: 'amarelo', cupim: 5, raizes: 0, solo: 'minerio', clima: 'cerrado', molhado: 0.16, regos: 0.6, fundoRego: 0.18, curva: 0.4, pocas: 0.6, pedra: 1, capim: 0.3, lados: [0.2, -0.1], medalhas: [150, 195, 265],
    secoes: [
      { t: 'livre', len: 34, sobe: 1 }, { t: 'degraus', len: 30, alt: 0.8, sobe: 2, clareira: true }, { t: 'livre', len: 24, sobe: -2 }, { t: 'atoleiro', len: 30, fundo: 1.04, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 24, sobe: 2 }, { t: 'matacoes', len: 26, alt: 1.15, sobe: 1 }, { t: 'livre', len: 22, sobe: -2 },
      { t: 'cava', len: 32, fundo: 0.6, w: 0.85, parede: 2.4, sobe: 3 }, { t: 'livre', len: 22, sobe: 1 }, { t: 'degraus', len: 30, alt: 1.05, sobe: 2, clareira: true }, { t: 'livre', len: 26, sobe: 0 },
    ],
  },
  {
    uf: 'AM', id: 'perdida', nome: 'Estrada Perdida', nivel: 'Só Monstro', monstro: true, semente: 277, premio: 28000, km: 420, estrelas: 30, fim: 'Flutuante',
    desc: 'O pedaço da BR que a floresta engoliu. Poço atrás de poço de mais de um metro, igarapé fundo e ninguém para resgatar.',
    amazonia: true, troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.05, folhosa: 0.75, xaxim: 0.2 }, plano: true, fauna: ['arara', 'preguica'], raizes: 0.8, pedra: 0, solo: 'amarela', clima: 'neblina', molhado: 0.5, regos: 0.7, fundoRego: 0.17, curva: 0.35, pocas: 1.6, fundoPoca: 0.18, capim: 0.4, lados: [0, 0], medalhas: [135, 175, 245],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'atoleiro', len: 28, fundo: 0.98, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 26, sobe: 0 }, { t: 'ovos', len: 26, fundo: 0.92, sobe: 0 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'rio', len: 34, fundo: 1.05 }, { t: 'livre', len: 26, sobe: 0 }, { t: 'atoleiro', len: 32, fundo: 1.02, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true },
      { t: 'livre', len: 24, sobe: 0 }, { t: 'melado', len: 34, fundo: 0.4, w: 0.94, larg: 6, sabao: 0.42, sobe: 7 }, { t: 'livre', len: 24, sobe: -5 }, { t: 'atoleiro', len: 36, fundo: 1.05, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 26, sobe: 0 },
    ],
  },
  {
    uf: 'BA', id: 'mangue', nome: 'Areia de Mangue Seco', nivel: 'Leve', semente: 367, premio: 2200, km: 32, estrelas: 2, fim: 'Barraca',
    desc: 'Da Costa Azul até a vila pela praia, com o mar de um lado e o coqueiral do outro. No fim, as dunas que ficaram famosas na novela.',
    areia: true, praia: true, fofo: 0.46, largura: 6.5, coqueiros: 0.85, verde: true, clima: 'praia', molhado: 0.05, curva: 0.32, lados: [0, 0], medalhas: [95, 125, 170],
    secoes: [
      { t: 'livre', len: 60, sobe: 0 }, { t: 'areiao', len: 36, w: 0.8 }, { t: 'livre', len: 50, sobe: 0 }, { t: 'lagoa', len: 26, fundo: 0.36 }, { t: 'livre', len: 40, sobe: 0 }, { t: 'duna', len: 54, alt: 5.5 }, { t: 'livre', len: 34, sobe: 0 },
      { t: 'areiao', len: 44, w: 0.86 }, { t: 'duna', len: 58, alt: 7, torta: 0.25 }, { t: 'livre', len: 56, sobe: 0 },
    ],
  },
  {
    uf: 'BA', id: 'igatu', nome: 'Garimpo de Igatu', nivel: 'Média', semente: 379, premio: 3700, km: 48, estrelas: 5, fim: 'Vila de pedra',
    desc: 'Chapada Diamantina: a ladeira de pedra que os garimpeiros assentaram na mão, no meio das ruínas, e o rio cor de chá no pé do morro.',
    campo: true, capao: 0.35, palha: true, chapada: true, quartzito: true, rosa: true, cha: true, troca: { araucaria: 'torta', folhosa: 'folhosa', xaxim: 'mandacaru' }, mata: { araucaria: 0.35, folhosa: 0.5, xaxim: 0.15 }, ipe: 0.2, ipeCor: 'rosa', raizes: 0, fauna: ['arara'], clima: 'cerrado', molhado: 0.05, regos: 0.9, fundoRego: 0.2, curva: 0.55, pocas: 0.1, pedra: 1.3, capim: 0.5, lados: [0.22, -0.1], medalhas: [165, 215, 295],
    secoes: [
      { t: 'livre', len: 38, sobe: 2 }, { t: 'cascalho', len: 30, alt: 0.12, solto: 0.7, sobe: 4 }, { t: 'livre', len: 22, sobe: -3 }, { t: 'leito', len: 34, fundo: 0.34, laje: true }, { t: 'livre', len: 22, sobe: 3 }, { t: 'calcada', len: 58, alt: 0.15, falta: 0.12, limo: 0.1, curvas: 3, sobe: 9 }, { t: 'livre', len: 22, sobe: -1 },
      { t: 'laje', len: 30, alt: 0.3, limo: 0.1, torta: 0.4, sobe: 3 }, { t: 'livre', len: 24, sobe: -2 }, { t: 'pedras', len: 26, alt: 0.32, sobe: 4 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'calcada', len: 40, alt: 0.18, falta: 0.2, limo: 0.1, sobe: 6 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'BA', id: 'guine', nome: 'Rampa do Guiné', preparo: 1, nivel: 'Pesada', semente: 389, premio: 5300, km: 70, estrelas: 9, fim: 'Gerais',
    desc: 'A subida para os gerais: rampa em cotovelo, terra solta, escadão de pedra rosada e o vale lá embaixo. Diferencial aberto fica no caminho.',
    canion: true, paredao: 13, campo: true, capao: 0.3, palha: true, chapada: true, quartzito: true, rosa: true, cha: true, troca: { araucaria: 'torta', folhosa: 'folhosa', xaxim: 'mandacaru' }, mata: { araucaria: 0.45, folhosa: 0.35, xaxim: 0.2 }, ipe: 0.1, ipeCor: 'amarelo', raizes: 0, clima: 'cerrado', molhado: 0.04, regos: 1, fundoRego: 0.22, curva: 0.45, pocas: 0, pedra: 1.5, capim: 0.4, lados: [0.3, 0.02], medalhas: [195, 255, 350],
    secoes: [
      { t: 'livre', len: 38, sobe: 3 }, { t: 'cascalho', len: 54, alt: 0.15, solto: 0.8, curvas: 3, sobe: 7 }, { t: 'livre', len: 20, sobe: 1 }, { t: 'degraus', len: 30, alt: 0.72, sobe: 3, clareira: true }, { t: 'livre', len: 22, sobe: -2 }, { t: 'laje', len: 34, alt: 0.46, limo: 0.1, torta: 0.55, sobe: 6 }, { t: 'livre', len: 20, sobe: 0 },
      { t: 'vocoroca', len: 34, fundo: 0.5, larg: 0.85, volta: 9, sobe: 3 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'cascalho', len: 54, alt: 0.15, solto: 0.8, curvas: 2, sobe: 8 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'matacoes', len: 28, alt: 0.85, sobe: 3 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'pedras', len: 30, alt: 0.44, sobe: 5 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'SP', id: 'cafe', nome: 'Café da Mantiqueira', nivel: 'Leve', semente: 401, premio: 2000, km: 24, estrelas: 1, fim: 'Fazenda',
    desc: 'São Bento do Sapucaí, manhã fria: estradinha de sítio, araucária, uma baixada de barro e o fio de água do morro cruzando o caminho.',
    solo: 'amarela', clima: 'neblina', molhado: 0.14, regos: 1.1, fundoRego: 0.19, curva: 0.65, mata: { araucaria: 0.5, folhosa: 0.4, xaxim: 0.1 }, fauna: ['boi'], pocas: 0.7, fundoPoca: 0.07, raizes: 0.2, pedra: 0.5, capim: 0.9, lados: [0.34, -0.16], medalhas: [145, 190, 260],
    secoes: [
      { t: 'livre', len: 46, sobe: 4 }, { t: 'valeta', len: 26, fundo: 0.24, sobe: 4 }, { t: 'livre', len: 40, sobe: -5 }, { t: 'atoleiro', len: 18, fundo: 0.26, w: 0.78, larg: 4.8, lado: 0.9 }, { t: 'livre', len: 36, sobe: 4 }, { t: 'livre', len: 44, curvas: 2, sobe: 6 }, { t: 'livre', len: 30, sobe: -5 },
      { t: 'rio', len: 22, fundo: 0.36 }, { t: 'livre', len: 36, sobe: 4 }, { t: 'lateral', len: 24, tomba: 0.17, sobe: 0 }, { t: 'livre', len: 46, sobe: -1 },
    ],
  },
  {
    uf: 'SP', id: 'castelhanos', nome: 'Descida a Castelhanos', nivel: 'Média', semente: 419, premio: 4000, km: 58, estrelas: 6, fim: 'Praia',
    desc: 'Ilhabela de ponta a ponta por dentro da Mata Atlântica: facão, pedra molhada, cotovelo e riacho até a praia do outro lado da ilha.',
    solo: 'amarela', troca: { araucaria: 'acai', folhosa: 'folhosa', xaxim: 'xaxim' }, mata: { araucaria: 0.22, folhosa: 0.55, xaxim: 0.23 }, clima: 'sol', molhado: 0.24, regos: 1.2, fundoRego: 0.21, curva: 0.75, pocas: 1, fundoPoca: 0.1, raizes: 0.9, pedra: 0.9, capim: 0.4, lados: [0.6, -0.4], medalhas: [195, 255, 350],
    secoes: [
      { t: 'livre', len: 40, sobe: 5 }, { t: 'valeta', len: 28, fundo: 0.32, sobe: 5 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'pedras', len: 24, alt: 0.3, sobe: 3 }, { t: 'livre', len: 24, sobe: -3 }, { t: 'rio', len: 22, fundo: 0.48 }, { t: 'livre', len: 24, sobe: 2 }, { t: 'atoleiro', len: 22, fundo: 0.32, w: 0.82, larg: 5, lado: 0.9 }, { t: 'livre', len: 22, sobe: 1 },
      { t: 'livre', len: 54, curvas: 3, sobe: -9 }, { t: 'melado', len: 28, fundo: 0.14, w: 0.84, larg: 5, sabao: 0.36, sobe: -5 }, { t: 'livre', len: 18, sobe: -1 }, { t: 'leito', len: 30, fundo: 0.32, alt: 0.34 }, { t: 'livre', len: 24, sobe: 2 }, { t: 'ovos', len: 22, fundo: 0.3, sobe: 0 }, { t: 'livre', len: 46, sobe: -3 },
    ],
  },
  {
    uf: 'SP', id: 'volta', nome: 'A Volta de Castelhanos', preparo: 2, nivel: 'Barro na serra', semente: 431, premio: 7200, km: 58, estrelas: 13, fim: 'Guarita do parque',
    desc: 'Choveu enquanto a turma almoçava na praia. Agora é tudo morro acima: sabão em cotovelo, facão até o chassi e o riacho que virou rio.',
    solo: 'amarela', troca: { araucaria: 'acai', folhosa: 'folhosa', xaxim: 'xaxim' }, mata: { araucaria: 0.22, folhosa: 0.55, xaxim: 0.23 }, clima: 'chuva', molhado: 0.5, regos: 1.1, fundoRego: 0.22, curva: 0.7, pocas: 1.6, fundoPoca: 0.16, raizes: 1.1, pedra: 0.7, capim: 0.2, lados: [0.6, -0.4], medalhas: [300, 395, 545],
    secoes: [
      { t: 'livre', len: 34, sobe: 1 }, { t: 'rio', len: 30, fundo: 0.92, varia: [0.75, 1.1] }, { t: 'livre', len: 24, sobe: 3 }, { t: 'melado', len: 48, fundo: 0.2, w: 0.94, larg: 6, sabao: 0.3, curvas: 2, sobe: 5 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'cava', len: 38, parede: 1.8, fundo: 0.5, w: 0.93, sobe: 5 }, { t: 'livre', len: 22, sobe: -2 },
      { t: 'atoleiro', len: 28, fundo: 0.8, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 1 }, { t: 'ovos', len: 26, fundo: 0.85, sobe: 1 }, { t: 'livre', len: 20, sobe: -1 }, { t: 'atoleiro', len: 34, fundo: 0.56, w: 0.96, larg: 6.4, agua: 0.3, caldeirao: 0.18 }, { t: 'livre', len: 16, sobe: 1 }, { t: 'melado', len: 34, fundo: 0.32, w: 0.95, larg: 5, sabao: 0.44, sobe: 7 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'MA', id: 'amaro', nome: 'Areião de Santo Amaro', nivel: 'Leve', semente: 443, premio: 2300, km: 36, estrelas: 3, fim: 'Vila',
    desc: 'O caminho de areia que as jardineiras fazem até Santo Amaro: trilho fundo no areião, riacho limpo e o rio Alegre para atravessar na chegada.',
    areia: true, branca: true, fofo: 0.45, largura: 5.5, coqueiros: 0.5, verde: true, cristal: true, clima: 'lencois', molhado: 0.05, curva: 0.5, lados: [0, 0], medalhas: [95, 125, 170],
    secoes: [
      { t: 'livre', len: 50, sobe: 0 }, { t: 'areiao', len: 40, w: 0.78 }, { t: 'livre', len: 36, sobe: 0 }, { t: 'lagoa', len: 24, fundo: 0.32 }, { t: 'livre', len: 34, sobe: 1 }, { t: 'duna', len: 48, alt: 4.5 }, { t: 'livre', len: 32, sobe: 0 },
      { t: 'areiao', len: 48, w: 0.84 }, { t: 'livre', len: 30, sobe: 0 }, { t: 'lagoa', len: 34, fundo: 0.44 }, { t: 'livre', len: 54, sobe: 0 },
    ],
  },
  {
    uf: 'MA', id: 'pequenos', nome: 'Pequenos Lençóis', nivel: 'Média', semente: 457, premio: 3900, km: 54, estrelas: 6, fim: 'Farol', farol: true,
    desc: 'De Barreirinhas a Caburé pelo lado de fora do parque: areia branca, duna com crista torta e lagoa verde no pé de cada uma. A água engana, o fundo é mole.',
    areia: true, branca: true, fofo: 0.52, largura: 5.6, coqueiros: 0.06, cristal: true, clima: 'lencois', molhado: 0.03, curva: 0.45, lados: [0.02, -0.03], medalhas: [115, 150, 205],
    secoes: [
      { t: 'livre', len: 40, sobe: 1 }, { t: 'duna', len: 54, alt: 7, torta: 0.3 }, { t: 'lagoa', len: 30, fundo: 0.4 }, { t: 'livre', len: 20 }, { t: 'duna', len: 56, alt: 8.5, torta: -0.4 }, { t: 'lagoa', len: 26, fundo: 0.46 }, { t: 'livre', len: 18 }, { t: 'lateral', len: 44, tomba: 0.25 },
      { t: 'areiao', len: 36, w: 0.88 }, { t: 'duna', len: 58, alt: 9.5, queda: 0.38, torta: 0.35 }, { t: 'lagoa', len: 30, fundo: 0.5 }, { t: 'livre', len: 50 },
    ],
  },
  {
    uf: 'MA', id: 'cheias', nome: 'Lagoas Cheias', preparo: 1, nivel: 'Pesada', semente: 463, premio: 5700, km: 74, estrelas: 10, fim: 'Barraca',
    desc: 'Junho, depois das chuvas: a lagoa engoliu a baixada e só sobrou passar por cima da duna alta. Pneu original cava, atola e fica.',
    areia: true, branca: true, fofo: 0.62, largura: 5, coqueiros: 0.03, cristal: true, clima: 'lencois', molhado: 0.03, curva: 0.5, lados: [0.03, -0.04], medalhas: [150, 195, 270],
    secoes: [
      { t: 'livre', len: 40 }, { t: 'duna', len: 58, alt: 11.5, torta: 0.3 }, { t: 'lagoa', len: 34, fundo: 0.58 }, { t: 'areiao', len: 36, w: 0.96 }, { t: 'duna', len: 60, alt: 13.5, torta: -0.35 }, { t: 'livre', len: 16 }, { t: 'lateral', len: 48, tomba: 0.32 }, { t: 'lagoa', len: 36, fundo: 0.7 },
      { t: 'areiao', len: 40, w: 1 }, { t: 'duna', len: 72, alt: 17, queda: 0.38, torta: 0.25 }, { t: 'livre', len: 50 },
    ],
  },
  {
    uf: 'GO', id: 'lua', nome: 'Estrada do Vale da Lua', nivel: 'Leve', semente: 479, premio: 2100, km: 26, estrelas: 2, fim: 'Vila',
    desc: 'Alto Paraíso a São Jorge por dentro: cascalho, capim dourado, buriti na vereda e o ribeirão de pedra lisa que deu nome ao vale.',
    campo: true, capao: 0.4, palha: true, chapada: true, quartzito: true, troca: { araucaria: 'buriti', folhosa: 'torta', xaxim: 'moita' }, mata: { araucaria: 0.16, folhosa: 0.72, xaxim: 0.12 }, ipe: 0.12, ipeCor: 'amarelo', cupim: 4, raizes: 0, fauna: ['arara'], clima: 'cerrado', molhado: 0.05, regos: 1, fundoRego: 0.19, curva: 0.5, pocas: 0.2, pedra: 0.8, capim: 0.7, lados: [0.2, -0.1], medalhas: [145, 190, 260],
    secoes: [
      { t: 'livre', len: 44, sobe: 3 }, { t: 'cascalho', len: 30, alt: 0.09, solto: 0.6, sobe: 4 }, { t: 'livre', len: 36, sobe: -4 }, { t: 'rio', len: 18, fundo: 0.3 }, { t: 'livre', len: 36, sobe: 4 }, { t: 'valeta', len: 24, fundo: 0.24, sobe: 3 }, { t: 'livre', len: 36, sobe: -5 },
      { t: 'leito', len: 28, fundo: 0.26, laje: true }, { t: 'livre', len: 34, sobe: 4 }, { t: 'laje', len: 24, alt: 0.18, limo: 0, torta: 0.3, sobe: 2 }, { t: 'livre', len: 46, sobe: 0 },
    ],
  },
  {
    uf: 'GO', id: 'pireneus', nome: 'Serra dos Pireneus', nivel: 'Média', semente: 487, premio: 3800, km: 46, estrelas: 5, fim: 'Capela',
    desc: 'Pirenópolis morro acima: laje de quartzito em escama, erosão de enxurrada que troca de lado e cascalho que rola debaixo do pneu.',
    campo: true, capao: 0.32, palha: true, chapada: true, quartzito: true, troca: { araucaria: 'folhosa', folhosa: 'torta', xaxim: 'moita' }, mata: { araucaria: 0.3, folhosa: 0.6, xaxim: 0.1 }, ipe: 0.3, ipeCor: 'amarelo', cupim: 5, raizes: 0, clima: 'tarde', molhado: 0.05, regos: 1.1, fundoRego: 0.21, curva: 0.6, pocas: 0.2, pedra: 1.4, capim: 0.4, lados: [0.32, -0.14], medalhas: [170, 220, 305],
    secoes: [
      { t: 'livre', len: 38, sobe: 4 }, { t: 'laje', len: 30, alt: 0.28, limo: 0.05, torta: 0.45, sobe: 5 }, { t: 'livre', len: 22, sobe: 1 }, { t: 'vocoroca', len: 32, fundo: 0.36, larg: 0.75, volta: 9, sobe: 3 }, { t: 'livre', len: 24, sobe: -4 }, { t: 'leito', len: 30, fundo: 0.34, alt: 0.3 }, { t: 'livre', len: 22, sobe: 3 },
      { t: 'cascalho', len: 50, alt: 0.12, solto: 0.75, curvas: 3, sobe: 8 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'degraus', len: 24, alt: 0.3, sobe: 3 }, { t: 'livre', len: 24, sobe: -2 }, { t: 'pedras', len: 26, alt: 0.32, sobe: 4 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'GO', id: 'almas', nome: 'Serra do Vão de Almas', preparo: 2, nivel: 'Pesada', semente: 499, premio: 7400, km: 108, estrelas: 13, fim: 'Comunidade Kalunga',
    desc: 'Mais de cem quilômetros de Cavalcante, no tempo das águas: descer a serra de pedra, passar o rio que ninguém sabe a fundura e sair do outro lado pelo barro.',
    canion: true, paredao: 12, campo: true, capao: 0.42, palha: true, chapada: true, quartzito: true, solo: 'minerio', troca: { araucaria: 'buriti', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.12, folhosa: 0.76, xaxim: 0.12 }, ipe: 0.08, ipeCor: 'amarelo', raizes: 0, clima: 'chuva', molhado: 0.3, regos: 1.2, fundoRego: 0.24, curva: 0.5, pocas: 1.1, fundoPoca: 0.15, pedra: 1.4, capim: 0.4, lados: [0.35, -0.02], medalhas: [290, 380, 525],
    secoes: [
      { t: 'livre', len: 36, sobe: 1 }, { t: 'cascalho', len: 50, alt: 0.16, solto: 0.85, curvas: 2, sobe: -8 }, { t: 'livre', len: 20, sobe: -1 }, { t: 'degraus', len: 30, alt: 0.9, sobe: 2, clareira: true }, { t: 'livre', len: 22, sobe: -2 }, { t: 'rio', len: 34, fundo: 0.85, varia: [0.7, 1.05] }, { t: 'livre', len: 24, sobe: 2 },
      { t: 'atoleiro', len: 28, fundo: 0.82, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 1 }, { t: 'vocoroca', len: 36, fundo: 0.55, larg: 0.85, volta: 9, sobe: 4 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'ovos', len: 26, fundo: 0.82, sobe: 1 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'melado', len: 34, fundo: 0.3, w: 0.94, larg: 5, sabao: 0.42, sobe: 6 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'RJ', id: 'maua', nome: 'Visconde de Mauá', nivel: 'Leve', semente: 503, premio: 2200, km: 30, estrelas: 3, fim: 'Pousada',
    desc: 'Estradinha da Mantiqueira entre pasto, araucária e rio de truta. Tem ladeira de terra, poça de sombra que nunca seca e pedra redonda no riacho.',
    orgaos: 0.5, solo: 'amarela', clima: 'sol', molhado: 0.14, regos: 1.1, fundoRego: 0.19, curva: 0.7, mata: { araucaria: 0.35, folhosa: 0.5, xaxim: 0.15 }, ipe: 0.16, ipeCor: 'roxo', fauna: ['boi'], pocas: 0.8, fundoPoca: 0.08, raizes: 0.35, pedra: 0.7, capim: 0.8, lados: [0.4, -0.2], medalhas: [150, 195, 270],
    secoes: [
      { t: 'livre', len: 42, sobe: 5 }, { t: 'pedras', len: 20, alt: 0.18, sobe: 3 }, { t: 'livre', len: 34, sobe: -4 }, { t: 'atoleiro', len: 18, fundo: 0.3, w: 0.78, larg: 4.8, lado: -1 }, { t: 'livre', len: 30, sobe: 3 }, { t: 'livre', len: 48, curvas: 2, sobe: 6 }, { t: 'livre', len: 28, sobe: -5 },
      { t: 'leito', len: 26, fundo: 0.3, alt: 0.24 }, { t: 'livre', len: 32, sobe: 4 }, { t: 'valeta', len: 24, fundo: 0.26, sobe: 4 }, { t: 'livre', len: 46, sobe: -2 },
    ],
  },
  {
    uf: 'RJ', id: 'orgaos', nome: 'Fundos da Serra dos Órgãos', nivel: 'Média', semente: 521, premio: 4100, km: 50, estrelas: 7, fim: 'Mirante',
    desc: 'De Petrópolis a Teresópolis pelos fundos, com o Dedo de Deus na frente: calçamento do Império coberto de limo, granito molhado e riacho em todo grotão.',
    orgaos: 1, granito: true, solo: 'amarela', clima: 'serra', molhado: 0.22, regos: 1.2, fundoRego: 0.21, curva: 0.75, troca: { araucaria: 'embauba', folhosa: 'folhosa', xaxim: 'xaxim' }, mata: { araucaria: 0.18, folhosa: 0.58, xaxim: 0.24 }, ipe: 0.2, ipeCor: 'roxo', pocas: 0.9, fundoPoca: 0.1, raizes: 0.8, pedra: 1, capim: 0.4, lados: [0.55, -0.35], medalhas: [185, 240, 330],
    secoes: [
      { t: 'livre', len: 38, sobe: 4 }, { t: 'calcada', len: 48, alt: 0.15, falta: 0.18, limo: 0.35, curvas: 2, sobe: 8 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'rio', len: 20, fundo: 0.42 }, { t: 'livre', len: 22, sobe: 3 }, { t: 'lajedo', len: 32, alt: 2.4, torta: 0.35, casca: 0.18 }, { t: 'livre', len: 24, sobe: -3 },
      { t: 'atoleiro', len: 22, fundo: 0.34, w: 0.82, larg: 5, lado: 0.9 }, { t: 'livre', len: 22, sobe: 2 }, { t: 'matacoes', len: 26, alt: 0.42, sobe: 2 }, { t: 'livre', len: 22, sobe: -3 }, { t: 'calcada', len: 40, alt: 0.18, falta: 0.25, limo: 0.4, sobe: 6 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'RJ', id: 'cunha', nome: 'Paraty–Cunha na Lama', preparo: 2, nivel: 'Barro na serra', semente: 541, premio: 7600, km: 64, estrelas: 14, fim: 'Divisa',
    desc: 'A serra de antes do calçamento, em dia de chuva: lamaçal debaixo do bambuzal, cotovelo de sabão e a última subida, a que separava jipe de carro.',
    orgaos: 0.35, solo: 'amarela', clima: 'chuva', molhado: 0.5, regos: 1.2, fundoRego: 0.22, curva: 0.7, troca: { araucaria: 'embauba', folhosa: 'folhosa', xaxim: 'xaxim' }, mata: { araucaria: 0.16, folhosa: 0.56, xaxim: 0.28 }, ipe: 0.1, ipeCor: 'roxo', pocas: 1.6, fundoPoca: 0.16, raizes: 1, pedra: 0.9, capim: 0.2, lados: [0.6, -0.4], medalhas: [300, 395, 545],
    secoes: [
      { t: 'livre', len: 34, sobe: 2 }, { t: 'leito', len: 32, fundo: 0.45, alt: 0.46 }, { t: 'livre', len: 22, sobe: 3 }, { t: 'melado', len: 46, fundo: 0.2, w: 0.94, larg: 6, sabao: 0.3, curvas: 2, sobe: 5 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'atoleiro', len: 34, fundo: 0.84, w: 0.92, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 1 },
      { t: 'pedras', len: 28, alt: 0.46, sobe: 5 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'ovos', len: 26, fundo: 0.84, sobe: 0 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'cava', len: 36, parede: 2, fundo: 0.52, w: 0.93, sobe: 4 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'melado', len: 38, fundo: 0.32, w: 0.95, larg: 5, sabao: 0.45, sobe: 8 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'MS', id: 'leque', nome: 'Curva do Leque', nivel: 'Leve', semente: 547, premio: 2400, km: 58, estrelas: 3, fim: 'Pousada',
    desc: 'Estrada Parque do Pantanal: aterro baixo, água dos dois lados e ponte de madeira a perder a conta. Passe no trilho da tábua boa.',
    campo: true, varzea: true, plano: true, troca: { araucaria: 'carnauba', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.4, folhosa: 0.6, xaxim: 0 }, ipe: 0.22, ipeCor: 'rosa', capao: 0.34, raizes: 0, pedra: 0, lados: [0, 0], solo: 'preta', aterro: 1.1, cupim: 3, fauna: ['jacare', 'tuiuiu', 'arara'], clima: 'pantanal', molhado: 0.12, regos: 1.2, fundoRego: 0.21, curva: 0.4, pocas: 0.9, fundoPoca: 0.08, capim: 0.4, medalhas: [130, 170, 235],
    secoes: [
      { t: 'livre', len: 42, sobe: 0 }, { t: 'ponte', len: 16, furo: 0.26 }, { t: 'livre', len: 32 }, { t: 'ponte', len: 20, furo: 0.34 }, { t: 'livre', len: 34 }, { t: 'atoleiro', len: 18, fundo: 0.3, w: 0.74, larg: 4.6, lado: 0.9 }, { t: 'livre', len: 32 }, { t: 'ponte', len: 24, furo: 0.38 },
      { t: 'livre', len: 30 }, { t: 'ovos', len: 18, fundo: 0.2 }, { t: 'livre', len: 32 }, { t: 'ponte', len: 18, furo: 0.42 }, { t: 'livre', len: 26 }, { t: 'ponte', len: 22, furo: 0.42 }, { t: 'livre', len: 50 },
    ],
  },
  {
    uf: 'MS', id: 'nheco', nome: 'Salinas da Nhecolândia', nivel: 'Média', semente: 557, premio: 4000, km: 96, estrelas: 6, fim: 'Retiro',
    desc: 'O Pantanal de areia: rodeira funda no cerrado, vazante para cruzar e as salinas, lagoas redondas que nunca se misturam com a cheia.',
    arenal: true, salina: true, fervedouros: [[0.14, 1], [0.43, -1], [0.83, 1]], campo: true, varzea: true, plano: true, troca: { araucaria: 'buriti', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.1, folhosa: 0.9, xaxim: 0 }, ipe: 0.22, ipeCor: 'rosa', capao: 0.34, raizes: 0, pedra: 0, lados: [0, 0], solo: 'areia', ralo: 0.14, cupim: 3, fauna: ['boi', 'ema', 'tuiuiu', 'arara'], clima: 'pantanal', molhado: 0.1, regos: 0.8, fundoRego: 0.22, curva: 0.5, pocas: 0, capim: 0.2, medalhas: [140, 185, 255],
    secoes: [
      { t: 'livre', len: 38, sobe: 0 }, { t: 'areiao', len: 46, w: 0.88, fundo: 0.28, sobe: 0.5 }, { t: 'livre', len: 26 }, { t: 'banhado', len: 44, fundo: 0.34, w: 0.7 }, { t: 'livre', len: 26 }, { t: 'costela', len: 30, alt: 0.15 }, { t: 'livre', len: 22 },
      { t: 'areiao', len: 56, w: 0.95, fundo: 0.31, sobe: 0.5 }, { t: 'livre', len: 24 }, { t: 'rio', len: 26, fundo: 0.58 }, { t: 'livre', len: 26 }, { t: 'areiao', len: 50, w: 1, fundo: 0.33, sobe: 1 }, { t: 'livre', len: 48 },
    ],
  },
  {
    uf: 'MS', id: 'manga', nome: 'Porto da Manga na Cheia', preparo: 2, nivel: 'Barro puro', semente: 563, premio: 7300, km: 112, estrelas: 13, fim: 'Balsa',
    desc: 'A água do rio Paraguai passou por cima da estrada e levou ponte. Lama preta sem fundo, vau do lado da ponte caída e a balsa lá longe.',
    campo: true, varzea: true, plano: true, troca: { araucaria: 'carnauba', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.4, folhosa: 0.6, xaxim: 0 }, ipe: 0.22, ipeCor: 'rosa', capao: 0.34, raizes: 0, pedra: 0, lados: [0, 0], solo: 'preta', aterro: 0.8, bichos: 'capivara', fauna: ['jacare', 'tuiuiu'], clima: 'chuva', molhado: 0.5, regos: 0.7, fundoRego: 0.18, curva: 0.4, pocas: 1.8, fundoPoca: 0.18, capim: 0.4, medalhas: [400, 525, 720],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'banhado', len: 48, fundo: 0.48, w: 0.84 }, { t: 'livre', len: 22 }, { t: 'ponte', len: 22, furo: 0.6 }, { t: 'livre', len: 24 }, { t: 'atoleiro', len: 34, fundo: 0.84, w: 0.92, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 24 }, { t: 'rio', len: 36, fundo: 0.95 }, { t: 'livre', len: 24 },
      { t: 'ovos', len: 28, fundo: 0.84 }, { t: 'livre', len: 22 }, { t: 'ponte', len: 20, furo: 0.7 }, { t: 'livre', len: 22 }, { t: 'atoleiro', len: 30, fundo: 0.86, w: 0.92, larg: 18.5, clareira: true }, { t: 'livre', len: 46 },
    ],
  },
  {
    uf: 'PB', id: 'cariri', nome: 'Estrada de Cabaceiras', nivel: 'Leve', semente: 569, premio: 2200, km: 32, estrelas: 3, fim: 'Vila',
    desc: 'O Cariri é um dos lugares onde menos chove no Brasil: chão claro, mandacaru e pedra redonda do tamanho de casa na beira da estrada.',
    seco: true, granito: true, molhado: 0.02, mata: { araucaria: 0, folhosa: 0.5, xaxim: 0.5 }, pocas: 0, raizes: 0, blocos: 7, densa: 0.3, fauna: ['boi'], clima: 'sertao', regos: 1, fundoRego: 0.2, curva: 0.5, pedra: 0.8, capim: 0.2, lados: [0.12, -0.04], medalhas: [140, 185, 250],
    secoes: [
      { t: 'livre', len: 42, sobe: 2 }, { t: 'cascalho', len: 30, alt: 0.09, solto: 0.6, sobe: 2 }, { t: 'livre', len: 34, sobe: -3 }, { t: 'rio', len: 18, fundo: 0.2 }, { t: 'livre', len: 32, sobe: 2 }, { t: 'pedras', len: 22, alt: 0.2, sobe: 2 }, { t: 'livre', len: 32, sobe: 0 }, { t: 'lajedo', len: 30, alt: 1.8 },
      { t: 'livre', len: 32, sobe: -3 }, { t: 'valeta', len: 24, fundo: 0.25, sobe: 2 }, { t: 'livre', len: 48, sobe: 1 },
    ],
  },
  {
    uf: 'PB', id: 'mateus', nome: 'Rumo ao Pai Mateus', nivel: 'Média', semente: 571, premio: 4300, km: 44, estrelas: 7, fim: 'Lajedo',
    desc: 'Pela fazenda até o pé do lajedo mais famoso do sertão, com a Saca de Lã empilhada na beira. No lajedo do parque se anda a pé; aqui a pedra é da estrada.',
    seco: true, granito: true, molhado: 0.02, mata: { araucaria: 0, folhosa: 0.5, xaxim: 0.5 }, pocas: 0, raizes: 0, blocos: 15, saca: [[0.5, 1]], densa: 0.22, clima: 'tarde', regos: 0.8, fundoRego: 0.2, curva: 0.55, pedra: 1.2, capim: 0.15, lados: [0.14, -0.05], medalhas: [155, 205, 285],
    secoes: [
      { t: 'livre', len: 38, sobe: 2 }, { t: 'lajedo', len: 34, alt: 2.8, torta: 0.35, casca: 0.15 }, { t: 'livre', len: 22, sobe: 1 }, { t: 'matacoes', len: 24, alt: 0.42, sobe: 1 }, { t: 'livre', len: 24, sobe: -3 }, { t: 'vocoroca', len: 30, fundo: 0.34, larg: 0.75, volta: 9, sobe: 1 }, { t: 'livre', len: 24, sobe: 0 },
      { t: 'lajedo', len: 40, alt: 4.2, torta: -0.32, casca: 0.15 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'lateral', len: 28, tomba: 0.27 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'matacoes', len: 26, alt: 0.48, sobe: 2 }, { t: 'livre', len: 48, sobe: 1 },
    ],
  },
  {
    uf: 'PB', id: 'bravo', nome: 'Lajedo do Bravo', preparo: 2, nivel: 'Pedra bruta', semente: 577, premio: 7500, km: 62, estrelas: 13, fim: 'Mirante',
    desc: 'Bloco de granito da altura do para-choque, um encostado no outro. Sem bloqueio nos dois eixos e pneu de 37, a barriga fica na pedra.',
    seco: true, granito: true, molhado: 0.02, mata: { araucaria: 0, folhosa: 0.5, xaxim: 0.5 }, pocas: 0, raizes: 0, blocos: 20, saca: [[0.3, -1], [0.78, 1]], densa: 0.18, clima: 'sertao', regos: 0.6, fundoRego: 0.2, curva: 0.5, pedra: 1.8, capim: 0.1, lados: [0.22, -0.06], medalhas: [300, 395, 545],
    secoes: [
      { t: 'livre', len: 34, sobe: 2 }, { t: 'matacoes', len: 30, alt: 0.62, sobe: 3 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'lajedo', len: 38, alt: 6, torta: 0.45, casca: 0.28 }, { t: 'livre', len: 18, sobe: -2 }, { t: 'degraus', len: 32, alt: 0.9, sobe: 2, clareira: true }, { t: 'livre', len: 18, sobe: -1 },
      { t: 'lateral', len: 28, tomba: 0.31 }, { t: 'matacoes', len: 40, alt: 0.98, sobe: 5 }, { t: 'livre', len: 20, sobe: -3 }, { t: 'pedras', len: 34, alt: 0.48, sobe: 6 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'lajedo', len: 40, alt: 6.6, torta: -0.5, casca: 0.3 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'PI', id: 'capivara', nome: 'Serra da Capivara', nivel: 'Leve', semente: 587, premio: 2300, km: 40, estrelas: 3, fim: 'Guarita',
    desc: 'Beirando o paredão que guarda pintura de milhares de anos. Estrada de areia e cascalho, com um boqueirão estreito no meio.',
    arenal: true, arenito: true, campo: true, palha: true, solo: 'areia', chapada: true, troca: { araucaria: 'carnauba', folhosa: 'torta', xaxim: 'mandacaru' }, mata: { araucaria: 0.12, folhosa: 0.68, xaxim: 0.2 }, raizes: 0, pocas: 0, capao: 0.4, ralo: 0.2, ipe: 0.1, ipeCor: 'amarelo', fauna: ['arara'], clima: 'sertao', molhado: 0.04, regos: 1, fundoRego: 0.21, curva: 0.5, pedra: 0.5, capim: 0.1, lados: [0.1, -0.05], medalhas: [140, 185, 255],
    secoes: [
      { t: 'livre', len: 40, sobe: 1 }, { t: 'areiao', len: 38, w: 0.78, fundo: 0.22, sobe: 1 }, { t: 'livre', len: 30, sobe: 2 }, { t: 'cascalho', len: 28, alt: 0.09, solto: 0.6, sobe: 2 }, { t: 'livre', len: 60, corte: 0.8, sobe: 0 }, { t: 'livre', len: 26, sobe: -2 },
      { t: 'costela', len: 30, alt: 0.15 }, { t: 'livre', len: 28, sobe: -1 }, { t: 'pedras', len: 22, alt: 0.2, sobe: 2 }, { t: 'livre', len: 26, sobe: 0 }, { t: 'areiao', len: 36, w: 0.84, fundo: 0.24, sobe: 0 }, { t: 'livre', len: 50, sobe: 1 },
    ],
  },
  {
    uf: 'PI', id: 'viana', nome: 'Cânions do Viana', nivel: 'Média', semente: 593, premio: 4200, km: 88, estrelas: 7, fim: 'Fazenda',
    desc: 'O jipe entra no cânion e vai por dentro, na areia, com paredão cor de telha dos dois lados. Lá em cima é o parque da Serra das Confusões; aqui embaixo, fazenda.',
    arenal: true, arenito: true, campo: true, palha: true, solo: 'areia', chapada: true, troca: { araucaria: 'carnauba', folhosa: 'torta', xaxim: 'mandacaru' }, mata: { araucaria: 0.12, folhosa: 0.68, xaxim: 0.2 }, raizes: 0, pocas: 0, capao: 0.4, ralo: 0.2, clima: 'tarde', molhado: 0.04, regos: 0.6, fundoRego: 0.2, curva: 0.7, pedra: 0.7, capim: 0.1, lados: [0.12, 0.04], medalhas: [150, 200, 275],
    secoes: [
      { t: 'livre', len: 38, sobe: 1 }, { t: 'pedras', len: 24, alt: 0.28, sobe: 3 }, { t: 'livre', len: 24, sobe: -2 }, { t: 'areiao', len: 60, w: 0.92, fundo: 0.29, sobe: 0, corte: 0.9 }, { t: 'livre', len: 40, sobe: 1, curvas: 2, corte: 1 }, { t: 'pedras', len: 26, alt: 0.34, sobe: 2, corte: 1 }, { t: 'areiao', len: 50, w: 0.97, fundo: 0.31, sobe: 0, corte: 1 },
      { t: 'livre', len: 30, sobe: 0 }, { t: 'vocoroca', len: 30, fundo: 0.36, larg: 0.75, volta: 9, sobe: 2 }, { t: 'livre', len: 26, sobe: 0 }, { t: 'areiao', len: 44, w: 1, fundo: 0.32, sobe: 1.5 }, { t: 'livre', len: 48, sobe: 1 },
    ],
  },
  {
    uf: 'PI', id: 'confusoes', nome: 'Travessia das Confusões', preparo: 1, nivel: 'Pesada', semente: 599, premio: 6000, km: 130, estrelas: 11, fim: 'Caracol',
    desc: 'De Bom Jesus a Caracol por estrada que o mapa esqueceu: subida de areia que cava, degrau de arenito dentro da fenda e nenhum posto no caminho.',
    arenal: true, arenito: true, campo: true, palha: true, solo: 'areia', chapada: true, troca: { araucaria: 'carnauba', folhosa: 'torta', xaxim: 'mandacaru' }, mata: { araucaria: 0.12, folhosa: 0.68, xaxim: 0.2 }, raizes: 0, pocas: 0, capao: 0.44, ralo: 0.2, clima: 'sertao', molhado: 0.03, regos: 0.8, fundoRego: 0.23, curva: 0.6, pedra: 1.1, capim: 0.1, lados: [0.16, -0.05], medalhas: [235, 310, 425],
    secoes: [
      { t: 'livre', len: 36, sobe: 1 }, { t: 'areiao', len: 56, w: 1, fundo: 0.35, sobe: 2 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'pedras', len: 32, alt: 0.42, sobe: 6 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'degraus', len: 28, alt: 0.75, sobe: 2, corte: 1 }, { t: 'livre', len: 30, sobe: 0, corte: 1 },
      { t: 'areiao', len: 50, w: 1, fundo: 0.36, sobe: 1, corte: 0.9 }, { t: 'livre', len: 24, sobe: -3 }, { t: 'vocoroca', len: 36, fundo: 0.58, larg: 0.82, volta: 9, sobe: 2 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'degraus', len: 30, alt: 0.72, sobe: 3, clareira: true }, { t: 'livre', len: 20, sobe: 0 }, { t: 'areiao', len: 54, w: 1, fundo: 0.36, sobe: 3 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'PE', id: 'catimbau', nome: 'Vale do Catimbau', nivel: 'Leve', semente: 601, premio: 2300, km: 36, estrelas: 3, fim: 'Vila',
    desc: 'De Buíque para dentro do vale: areia solta, buraco e serrote de arenito colorido. As trilhas do parque se fazem a pé; a estrada até lá é nossa.',
    arenal: true, arenito: true, campo: true, palha: true, solo: 'areia', chapada: true, troca: { araucaria: 'mandacaru', folhosa: 'juazeiro', xaxim: 'mandacaru' }, mata: { araucaria: 0.35, folhosa: 0.65, xaxim: 0 }, capao: 0.36, ralo: 0.24, fauna: ['boi'], clima: 'sertao', raizes: 0, pocas: 0, molhado: 0.03, regos: 1.1, fundoRego: 0.21, curva: 0.55, pedra: 0.5, capim: 0.1, lados: [0.16, -0.05], medalhas: [140, 185, 255],
    secoes: [
      { t: 'livre', len: 40, sobe: 1 }, { t: 'areiao', len: 44, w: 0.8, fundo: 0.23, sobe: 1 }, { t: 'livre', len: 30, sobe: 2 }, { t: 'ovos', len: 18, fundo: 0.2, sobe: 0 }, { t: 'livre', len: 30, sobe: -2 }, { t: 'pedras', len: 22, alt: 0.2, sobe: 2 }, { t: 'livre', len: 40, sobe: 0, corte: 0.6 }, { t: 'livre', len: 26, sobe: -1 },
      { t: 'costela', len: 30, alt: 0.15 }, { t: 'livre', len: 26, sobe: 1 }, { t: 'areiao', len: 40, w: 0.86, fundo: 0.25, sobe: 1 }, { t: 'livre', len: 50, sobe: 0 },
    ],
  },
  {
    uf: 'PE', id: 'cocos', nome: 'Ladeira dos Cocos', nivel: 'Média', semente: 607, premio: 4200, km: 30, estrelas: 6, fim: 'Mirante',
    desc: 'O jeito mais técnico de subir a Serra Negra de Bezerros: ladeira de pedra solta, lombo de granito e erosão no meio do caminho.',
    seco: true, granito: true, blocos: 6, densa: 0.55, molhado: 0.04, mata: { araucaria: 0.06, folhosa: 0.74, xaxim: 0.2 }, clima: 'tarde', regos: 1, fundoRego: 0.21, curva: 0.65, pocas: 0, raizes: 0, pedra: 1.4, capim: 0.2, lados: [0.4, -0.2], medalhas: [165, 215, 300],
    secoes: [
      { t: 'livre', len: 36, sobe: 3 }, { t: 'pedras', len: 28, alt: 0.3, sobe: 5 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'vocoroca', len: 32, fundo: 0.36, larg: 0.75, volta: 9, sobe: 4 }, { t: 'livre', len: 22, sobe: -1 }, { t: 'cascalho', len: 52, alt: 0.12, solto: 0.75, curvas: 3, sobe: 8 }, { t: 'livre', len: 20, sobe: 0 },
      { t: 'lajedo', len: 34, alt: 3.2, torta: 0.35, casca: 0.16 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'matacoes', len: 24, alt: 0.42, sobe: 2 }, { t: 'livre', len: 22, sobe: 1 }, { t: 'pedras', len: 28, alt: 0.34, sobe: 6 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'PE', id: 'engenho', nome: 'Massapê do Engenho', preparo: 2, nivel: 'Barro puro', semente: 613, premio: 7000, km: 58, estrelas: 12, fim: 'Engenho',
    desc: 'Zona da Mata no inverno: estrada de usina no meio do canavial, moída por treminhão. Massapê preto que gruda, enche o pneu e não solta.',
    campo: true, lavoura: 'cana', solo: 'preta', capao: 0.7, troca: { araucaria: 'coqueiro', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.4, folhosa: 0.6, xaxim: 0 }, clima: 'chuva', molhado: 0.5, regos: 1, fundoRego: 0.21, curva: 0.55, pocas: 1.7, fundoPoca: 0.17, raizes: 0, pedra: 0, capim: 0.2, lados: [0.2, -0.12], medalhas: [310, 405, 560],
    secoes: [
      { t: 'livre', len: 34, sobe: 1 }, { t: 'ovos', len: 28, fundo: 0.84, sobe: 0 }, { t: 'livre', len: 22, sobe: 2 }, { t: 'melado', len: 44, fundo: 0.26, w: 0.94, larg: 5.5, sabao: 0.42, sobe: 6 }, { t: 'livre', len: 20, sobe: -3 }, { t: 'atoleiro', len: 34, fundo: 0.84, w: 0.92, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 1 },
      { t: 'cava', len: 38, parede: 1.8, fundo: 0.52, w: 0.93, sobe: 3 }, { t: 'livre', len: 20, sobe: -2 }, { t: 'rio', len: 24, fundo: 0.7 }, { t: 'livre', len: 22, sobe: 2 }, { t: 'atoleiro', len: 30, fundo: 0.86, w: 0.93, larg: 18.5, clareira: true }, { t: 'livre', len: 20, sobe: 0 }, { t: 'melado', len: 34, fundo: 0.3, w: 0.95, larg: 5, sabao: 0.44, sobe: 6 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'ES', id: 'pedraazul', nome: 'Volta da Pedra Azul', nivel: 'Leve', semente: 617, premio: 2200, km: 28, estrelas: 2, fim: 'Sítio',
    desc: 'Domingos Martins por trás do cartão-postal: carreador de café, ladeira de terra e riacho frio de serra.',
    pontoes: 0.7, granito: true, campo: true, lavoura: 'cafe', capao: 0.44, solo: 'amarela', mata: { araucaria: 0.3, folhosa: 0.7, xaxim: 0 }, ipe: 0.18, ipeCor: 'roxo', fauna: ['boi'], clima: 'serra', molhado: 0.12, regos: 1.2, fundoRego: 0.2, curva: 0.65, pocas: 0.6, fundoPoca: 0.08, raizes: 0, pedra: 0.5, capim: 0.7, lados: [0.4, -0.22], medalhas: [150, 195, 270],
    secoes: [
      { t: 'livre', len: 40, sobe: 5 }, { t: 'valeta', len: 24, fundo: 0.25, sobe: 4 }, { t: 'livre', len: 32, sobe: -4 }, { t: 'rio', len: 18, fundo: 0.3 }, { t: 'livre', len: 30, sobe: 4 }, { t: 'livre', len: 48, curvas: 2, sobe: 6 }, { t: 'livre', len: 26, sobe: -3 }, { t: 'atoleiro', len: 18, fundo: 0.3, w: 0.76, larg: 4.8, lado: 0.9 },
      { t: 'livre', len: 30, sobe: 3 }, { t: 'pedras', len: 22, alt: 0.2, sobe: 3 }, { t: 'livre', len: 46, sobe: -2 },
    ],
  },
  {
    uf: 'ES', id: 'pontoes', nome: 'Pontões Capixabas', nivel: 'Média', semente: 619, premio: 4100, km: 46, estrelas: 6, fim: 'Rampa de voo',
    desc: 'Pancas: morro de pedra lisa de todo lado, liso feito pão. A estrada sobe por dentro do cafezal e passa por cima da própria pedra.',
    pontoes: 1, granito: true, campo: true, lavoura: 'cafe', capao: 0.5, solo: 'minerio', troca: { araucaria: 'embauba', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.08, folhosa: 0.92, xaxim: 0 }, ipe: 0.15, ipeCor: 'amarelo', clima: 'sol', molhado: 0.12, regos: 1.1, fundoRego: 0.21, curva: 0.65, pocas: 0.5, fundoPoca: 0.08, raizes: 0, pedra: 1, capim: 0.4, lados: [0.42, -0.26], medalhas: [170, 220, 305],
    secoes: [
      { t: 'livre', len: 38, sobe: 4 }, { t: 'melado', len: 26, fundo: 0.14, w: 0.82, larg: 5, sabao: 0.32, sobe: 4 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'lajedo', len: 40, alt: 4, torta: 0.35, casca: 0.15 }, { t: 'livre', len: 24, sobe: -3 }, { t: 'leito', len: 28, fundo: 0.3, laje: true }, { t: 'livre', len: 22, sobe: 3 },
      { t: 'livre', len: 54, curvas: 3, sobe: 9 }, { t: 'vocoroca', len: 28, fundo: 0.34, larg: 0.75, volta: 9, sobe: 3 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'lateral', len: 26, tomba: 0.26 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'lajedo', len: 34, alt: 3.4, torta: -0.3, casca: 0.15 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'ES', id: 'teresa', nome: 'Serra de Santa Teresa', preparo: 1, nivel: 'Pesada', semente: 631, premio: 5600, km: 54, estrelas: 9, fim: 'Vila',
    desc: 'Da baixada até a terra dos colibris por dentro da mata, um dia depois da chuva: encosta em pé, barro amarelo e pedra lisa escondida nele.',
    pontoes: 0.5, granito: true, solo: 'amarela', troca: { araucaria: 'embauba', folhosa: 'folhosa', xaxim: 'xaxim' }, mata: { araucaria: 0.16, folhosa: 0.58, xaxim: 0.26 }, ipe: 0.14, ipeCor: 'roxo', clima: 'neblina', molhado: 0.36, regos: 1.3, fundoRego: 0.23, curva: 0.8, pocas: 1.3, fundoPoca: 0.13, raizes: 1, pedra: 1, capim: 0.3, lados: [0.6, -0.4], medalhas: [230, 300, 415],
    secoes: [
      { t: 'livre', len: 34, sobe: 4 }, { t: 'melado', len: 34, fundo: 0.22, w: 0.9, larg: 5, sabao: 0.42, sobe: 6 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'pedras', len: 28, alt: 0.42, sobe: 5 }, { t: 'livre', len: 20, sobe: -3 }, { t: 'atoleiro', len: 28, fundo: 0.75, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 20, sobe: 2 },
      { t: 'livre', len: 56, curvas: 3, sobe: 9 }, { t: 'valeta', len: 30, fundo: 0.44, sobe: 4 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'ovos', len: 26, fundo: 0.74, sobe: 0 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'melado', len: 32, fundo: 0.24, w: 0.92, larg: 5, sabao: 0.44, sobe: -5 }, { t: 'livre', len: 46, sobe: 2 },
    ],
  },
  {
    uf: 'RR', id: 'lavrado', nome: 'Lavrado de Normandia', nivel: 'Leve', semente: 641, premio: 2500, km: 80, estrelas: 3, fim: 'Fazenda',
    desc: 'O campo sem fim de Roraima: capim até onde a vista alcança, buriti marcando onde tem igarapé e as serras lá na fronteira.',
    campo: true, varzea: true, chapada: true, troca: { araucaria: 'buriti', folhosa: 'torta', xaxim: 'moita' }, raizes: 0, tepui: 0.45, palha: true, capao: 0.62, ralo: 0.05, mata: { araucaria: 0.4, folhosa: 0.6, xaxim: 0 }, fauna: ['ema', 'arara', 'boi'], cupim: 6, clima: 'cerrado', molhado: 0.08, regos: 1, fundoRego: 0.2, curva: 0.35, pocas: 0.5, fundoPoca: 0.08, pedra: 0.3, capim: 0.7, lados: [0.05, -0.03], medalhas: [140, 185, 255],
    secoes: [
      { t: 'livre', len: 44, sobe: 0 }, { t: 'cascalho', len: 28, alt: 0.09, solto: 0.6, sobe: 1 }, { t: 'livre', len: 36, sobe: -1 }, { t: 'ponte', len: 18, furo: 0.32 }, { t: 'livre', len: 34, sobe: 1 }, { t: 'banhado', len: 30, fundo: 0.24, w: 0.6 }, { t: 'livre', len: 34, sobe: 0 }, { t: 'ovos', len: 18, fundo: 0.2 },
      { t: 'livre', len: 32, sobe: -1 }, { t: 'rio', len: 20, fundo: 0.36 }, { t: 'livre', len: 50, sobe: 1 },
    ],
  },
  {
    uf: 'RR', id: 'tepequem', nome: 'Garimpo do Tepequém', nivel: 'Média', semente: 643, premio: 4300, km: 90, estrelas: 7, fim: 'Vila',
    desc: 'A serra que já foi de diamante. Asfalto nenhum: laje, cascalho de garimpo revirado e igarapé de fundura que muda com a chuva.',
    campo: true, chapada: true, troca: { araucaria: 'buriti', folhosa: 'torta', xaxim: 'moita' }, raizes: 0, tepui: 0.6, quartzito: true, palha: true, solo: 'minerio', capao: 0.4, mata: { araucaria: 0.14, folhosa: 0.8, xaxim: 0.06 }, fauna: ['arara'], cupim: 2, clima: 'tarde', molhado: 0.12, regos: 1.1, fundoRego: 0.21, curva: 0.6, pocas: 0.5, fundoPoca: 0.08, pedra: 1.3, capim: 0.4, lados: [0.3, -0.14], medalhas: [175, 230, 315],
    secoes: [
      { t: 'livre', len: 38, sobe: 3 }, { t: 'cascalho', len: 50, alt: 0.13, solto: 0.75, curvas: 2, sobe: 6 }, { t: 'livre', len: 22, sobe: -2 }, { t: 'rio', len: 24, fundo: 0.5, varia: [0.4, 0.62] }, { t: 'livre', len: 24, sobe: 2 }, { t: 'laje', len: 30, alt: 0.28, limo: 0.1, torta: 0.4, sobe: 4 }, { t: 'livre', len: 22, sobe: 0 },
      { t: 'ovos', len: 20, fundo: 0.3, sobe: 0 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'vocoroca', len: 32, fundo: 0.36, larg: 0.75, volta: 9, sobe: 3 }, { t: 'livre', len: 22, sobe: -2 }, { t: 'pedras', len: 28, alt: 0.34, sobe: 5 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'RR', id: 'uiramuta', nome: 'RR-171 até Uiramutã', preparo: 2, nivel: 'Expedição', semente: 647, premio: 8600, km: 160, estrelas: 16, fim: 'Uiramutã',
    desc: 'O município mais ao norte do Brasil, no inverno de lá: serra de pedra, ponte de madeira caída, igarapé cheio e o Monte Roraima no fundo.',
    campo: true, chapada: true, troca: { araucaria: 'buriti', folhosa: 'torta', xaxim: 'moita' }, raizes: 0, tepui: 1, quartzito: true, solo: 'minerio', rodovia: ['RR-171', 'km 86'], capao: 0.46, mata: { araucaria: 0.12, folhosa: 0.82, xaxim: 0.06 }, clima: 'chuva', molhado: 0.46, regos: 1.1, fundoRego: 0.23, curva: 0.55, pocas: 1.4, fundoPoca: 0.16, pedra: 1.1, capim: 0.4, lados: [0.26, -0.14], medalhas: [360, 475, 650],
    secoes: [
      { t: 'livre', len: 34, sobe: 1 }, { t: 'atoleiro', len: 34, fundo: 0.84, w: 0.92, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 2 }, { t: 'pedras', len: 34, alt: 0.46, sobe: 7 }, { t: 'livre', len: 26, sobe: -3 }, { t: 'ponte', len: 22, furo: 0.7, desvio: 1, vau: 0.55, lama: 0.22 }, { t: 'livre', len: 30, sobe: 1 },
      { t: 'ovos', len: 28, fundo: 0.86, sobe: 0 }, { t: 'livre', len: 22, sobe: -1 }, { t: 'rio', len: 32, fundo: 0.85, varia: [0.7, 1.05] }, { t: 'livre', len: 24, sobe: 3 }, { t: 'degraus', len: 30, alt: 0.86, sobe: 3, clareira: true }, { t: 'livre', len: 22, sobe: 0 }, { t: 'melado', len: 36, fundo: 0.3, w: 0.95, larg: 5, sabao: 0.44, sobe: 6 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'AL', id: 'foz', nome: 'Foz do São Francisco', nivel: 'Leve', semente: 653, premio: 2300, km: 34, estrelas: 2, fim: 'Barraca',
    desc: 'De Piaçabuçu até onde o Velho Chico encontra o mar: coqueiral, braço de água doce e a duna que anda com o vento.',
    areia: true, praia: true, verde: true, fofo: 0.48, largura: 6.5, coqueiros: 0.6, clima: 'praia', molhado: 0.05, curva: 0.36, lados: [0, 0], medalhas: [105, 140, 190],
    secoes: [
      { t: 'livre', len: 50, sobe: 0 }, { t: 'areiao', len: 40, w: 0.82 }, { t: 'livre', len: 30 }, { t: 'rio', len: 26, fundo: 0.38 }, { t: 'livre', len: 34 }, { t: 'duna', len: 52, alt: 6 }, { t: 'livre', len: 22 }, { t: 'lagoa', len: 26, fundo: 0.36 }, { t: 'livre', len: 26 },
      { t: 'duna', len: 58, alt: 8, torta: 0.3 }, { t: 'livre', len: 20 }, { t: 'areiao', len: 46, w: 0.87 }, { t: 'livre', len: 56 },
    ],
  },
  {
    uf: 'AL', id: 'xingo', nome: 'Beira dos Cânions', nivel: 'Média', semente: 659, premio: 4300, km: 48, estrelas: 6, fim: 'Mirante',
    desc: 'Olho d\'Água do Casado, sertão alagoano: laje de arenito, pedra solta e, à direita, o São Francisco verde lá no fundo do paredão.',
    canion: true, lago: true, arenito: true, seco: true, clima: 'sertao', molhado: 0.02, mata: { araucaria: 0, folhosa: 0.44, xaxim: 0.56 }, densa: 0.4, regos: 1.1, fundoRego: 0.21, curva: 0.5, pocas: 0, raizes: 0, pedra: 1.3, capim: 0.1, lados: [0.24, 0.02], medalhas: [170, 225, 310],
    secoes: [
      { t: 'livre', len: 42, sobe: 3 }, { t: 'laje', len: 30, alt: 0.24, limo: 0, torta: 0.3, sobe: 3 }, { t: 'livre', len: 26, sobe: -1 }, { t: 'lateral', len: 26, tomba: 0.2 }, { t: 'livre', len: 20, sobe: 1 }, { t: 'vocoroca', len: 30, fundo: 0.34, larg: 0.75, volta: 9, sobe: 3 }, { t: 'livre', len: 22, sobe: -2 },
      { t: 'pedras', len: 30, alt: 0.32, sobe: 5 }, { t: 'livre', len: 24, sobe: 0 }, { t: 'cascalho', len: 40, alt: 0.12, solto: 0.7, sobe: -5 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'laje', len: 32, alt: 0.3, limo: 0, torta: -0.4, sobe: 4 }, { t: 'livre', len: 60, sobe: 1 },
    ],
  },
  {
    uf: 'AL', id: 'barriga', nome: 'Subida da Serra da Barriga', preparo: 2, nivel: 'Barro puro', semente: 661, premio: 7000, km: 76, estrelas: 12, fim: 'Serra da Barriga',
    desc: 'União dos Palmares no inverno. Sai do canavial encharcado e sobe a serra onde ficou o maior quilombo do Brasil, em barro vermelho e pedra lisa.',
    campo: true, lavoura: 'cana', marcos: [['oca', 0.3, 1], ['oca', 0.66, -1], ['oca', 1.02, 1], ['oca', 1.05, -1], ['oca', 1.09, 1]], solo: 'minerio', capao: 0.5, troca: { araucaria: 'coqueiro', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.16, folhosa: 0.84, xaxim: 0 }, clima: 'chuva', molhado: 0.48, regos: 1.2, fundoRego: 0.22, curva: 0.65, pocas: 1.5, fundoPoca: 0.16, raizes: 0, pedra: 0.4, capim: 0.2, lados: [0.34, -0.18], medalhas: [310, 405, 560],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'atoleiro', len: 32, fundo: 0.84, w: 0.92, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 2 }, { t: 'melado', len: 42, fundo: 0.27, w: 0.94, larg: 5.4, sabao: 0.43, sobe: 7 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'ovos', len: 28, fundo: 0.84, sobe: 0 }, { t: 'livre', len: 20, sobe: -2 },
      { t: 'rio', len: 22, fundo: 0.65 }, { t: 'livre', len: 22, sobe: 3 }, { t: 'cava', len: 40, parede: 1.9, fundo: 0.5, w: 0.93, sobe: 4 }, { t: 'livre', len: 52, curvas: 3, sobe: 9 }, { t: 'pedras', len: 28, alt: 0.42, sobe: 5 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'melado', len: 32, fundo: 0.3, w: 0.95, larg: 5, sabao: 0.44, sobe: 6 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'SE', id: 'saramem', nome: 'Rumo ao Saramém', nivel: 'Leve', semente: 673, premio: 2500, km: 42, estrelas: 3, fim: 'Povoado',
    desc: 'Brejo Grande, lado sergipano da foz. O mar comeu a vila do Cabeço e deixou só o farol dentro da água, torto.',
    areia: true, praia: true, verde: true, farolMar: true, fofo: 0.5, largura: 6.5, coqueiros: 0.72, clima: 'praia', molhado: 0.06, curva: 0.34, lados: [0, 0], medalhas: [105, 140, 190],
    secoes: [
      { t: 'livre', len: 46, sobe: 0 }, { t: 'rio', len: 24, fundo: 0.32 }, { t: 'livre', len: 36 }, { t: 'areiao', len: 50, w: 0.85 }, { t: 'livre', len: 30 }, { t: 'lagoa', len: 30, fundo: 0.42 }, { t: 'livre', len: 28 }, { t: 'duna', len: 54, alt: 6.5, torta: -0.25 }, { t: 'livre', len: 24 }, { t: 'rio', len: 30, fundo: 0.44 },
      { t: 'livre', len: 32 }, { t: 'areiao', len: 48, w: 0.88 }, { t: 'livre', len: 60 },
    ],
  },
  {
    uf: 'SE', id: 'angico', nome: 'Rota do Cangaço', nivel: 'Média', semente: 677, premio: 4200, km: 60, estrelas: 6, fim: 'Grota do Angico',
    desc: 'Poço Redondo, o caminho que desce para a grota onde Lampião e Maria Bonita caíram em 1938. Lajedo, espinho e riacho seco.',
    seco: true, granito: true, marcos: [['cruzes', 0.96, 1]], blocos: 4, molhado: 0.02, mata: { araucaria: 0, folhosa: 0.4, xaxim: 0.6 }, densa: 0.5, fauna: ['boi'], clima: 'sertao', regos: 1.2, fundoRego: 0.22, curva: 0.65, pocas: 0, raizes: 0, pedra: 1.4, capim: 0.1, lados: [0.3, -0.18], medalhas: [165, 220, 305],
    secoes: [
      { t: 'livre', len: 40, sobe: 1 }, { t: 'costela', len: 30, alt: 0.15 }, { t: 'livre', len: 28, sobe: -2 }, { t: 'leito', len: 34, fundo: 0.05, alt: 0.36 }, { t: 'livre', len: 24, sobe: 3 }, { t: 'lajedo', len: 36, alt: 3.4, torta: 0.35, casca: 0.17 }, { t: 'livre', len: 22, sobe: 0 },
      { t: 'valeta', len: 28, fundo: 0.34, sobe: 2 }, { t: 'livre', len: 20, sobe: 1 }, { t: 'matacoes', len: 26, alt: 0.42, sobe: 2 }, { t: 'livre', len: 22, sobe: -2 }, { t: 'pedras', len: 30, alt: 0.34, sobe: -5 }, { t: 'livre', len: 50, sobe: -1 },
    ],
  },
  {
    uf: 'SE', id: 'betume', nome: 'Arrozal do Betume', preparo: 2, nivel: 'Barro puro', semente: 683, premio: 6800, km: 88, estrelas: 11, fim: 'Vila',
    desc: 'Dique de terra preta no meio do arrozal alagado, na beira do São Francisco. Trator de arroz passou antes e deixou a rodeira dele.',
    campo: true, varzea: true, plano: true, lavoura: 'arroz', solo: 'preta', aterro: 0.9, troca: { araucaria: 'coqueiro', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.6, folhosa: 0.4, xaxim: 0 }, capao: 0.8, clima: 'chuva', molhado: 0.5, regos: 0.8, fundoRego: 0.18, curva: 0.45, pocas: 1.8, fundoPoca: 0.18, raizes: 0, pedra: 0, capim: 0.4, lados: [0, 0], medalhas: [300, 395, 545],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'atoleiro', len: 38, fundo: 0.58, w: 0.94, larg: 5.6, lado: 0.3 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'ponte', len: 20, furo: 0.6 }, { t: 'livre', len: 24, sobe: 0 }, { t: 'ovos', len: 28, fundo: 0.86, sobe: 0 }, { t: 'livre', len: 22, sobe: 0 },
      { t: 'atoleiro', len: 32, fundo: 0.84, w: 0.92, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 24, sobe: 0 }, { t: 'cava', len: 36, parede: 0.8, fundo: 0.54, w: 0.94, sobe: 0 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'ponte', len: 24, furo: 0.7 }, { t: 'livre', len: 22, sobe: 0 }, { t: 'atoleiro', len: 34, fundo: 0.86, w: 0.93, larg: 18.5, clareira: true }, { t: 'livre', len: 46, sobe: 0 },
    ],
  },
  {
    uf: 'DF', id: 'azul', nome: 'Poço Azul de Brazlândia', nivel: 'Leve', semente: 691, premio: 2000, km: 50, estrelas: 2, fim: 'Poço Azul',
    desc: 'Quarenta minutos do Plano Piloto e já é cerrado de verdade: cascalho, capim dourado, laje clara e ribeirão transparente.',
    campo: true, capao: 0.4, palha: true, chapada: true, quartzito: true, cristal: true, troca: { araucaria: 'buriti', folhosa: 'torta', xaxim: 'moita' }, mata: { araucaria: 0.1, folhosa: 0.78, xaxim: 0.12 }, ipe: 0.16, ipeCor: 'amarelo', cupim: 5, fauna: ['ema', 'boi'], clima: 'cerrado', molhado: 0.05, regos: 1.1, fundoRego: 0.2, curva: 0.5, pocas: 0.2, raizes: 0, pedra: 0.8, capim: 0.6, lados: [0.2, -0.1], medalhas: [150, 195, 270],
    secoes: [
      { t: 'livre', len: 42, sobe: 2 }, { t: 'cascalho', len: 32, alt: 0.1, solto: 0.6, sobe: 4 }, { t: 'livre', len: 32, sobe: 0 }, { t: 'costela', len: 28, alt: 0.13 }, { t: 'livre', len: 32, sobe: -4 }, { t: 'rio', len: 18, fundo: 0.32 }, { t: 'livre', len: 32, sobe: 3 }, { t: 'valeta', len: 24, fundo: 0.25, sobe: 3 }, { t: 'livre', len: 30, sobe: -2 },
      { t: 'laje', len: 26, alt: 0.2, limo: 0, torta: 0.3, sobe: 2 }, { t: 'livre', len: 28, sobe: -4 }, { t: 'leito', len: 24, fundo: 0.26, laje: true }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'DF', id: 'bartolomeu', nome: 'Vale do São Bartolomeu', nivel: 'Média', semente: 701, premio: 4100, km: 36, estrelas: 5, fim: 'Chácara',
    desc: 'Atrás de Sobradinho a chuva abriu o morro inteiro. Desce no cascalho vermelho, cruza o rio e sobe olhando a Torre Digital lá em cima.',
    campo: true, capao: 0.34, palha: true, torreDigital: true, solo: 'minerio', troca: { araucaria: 'folhosa', folhosa: 'torta', xaxim: 'moita' }, mata: { araucaria: 0.3, folhosa: 0.7, xaxim: 0 }, ipe: 0.2, ipeCor: 'roxo', cupim: 4, fauna: ['boi'], clima: 'tarde', molhado: 0.12, regos: 1.3, fundoRego: 0.22, curva: 0.65, pocas: 0.5, fundoPoca: 0.08, raizes: 0, pedra: 1, capim: 0.4, lados: [0.32, -0.2], medalhas: [170, 225, 310],
    secoes: [
      { t: 'livre', len: 38, sobe: 0 }, { t: 'cascalho', len: 50, alt: 0.13, solto: 0.75, curvas: 2, sobe: -8 }, { t: 'livre', len: 22, sobe: -1 }, { t: 'vocoroca', len: 32, fundo: 0.38, larg: 0.78, volta: 9, sobe: -3 }, { t: 'livre', len: 22, sobe: -1 }, { t: 'rio', len: 26, fundo: 0.52, varia: [0.42, 0.64] }, { t: 'livre', len: 24, sobe: 3 },
      { t: 'ovos', len: 20, fundo: 0.3, sobe: 1 }, { t: 'livre', len: 20, sobe: 2 }, { t: 'pedras', len: 28, alt: 0.34, sobe: 6 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'melado', len: 28, fundo: 0.14, w: 0.84, larg: 5, sabao: 0.34, sobe: 5 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'DF', id: 'fercal', nome: 'Fercal no Tempo das Águas', preparo: 1, nivel: 'Pesada', semente: 709, premio: 5400, km: 40, estrelas: 9, fim: 'Fazenda',
    desc: 'A trilha de quem mora em Brasília: mata fechada, ladeira de barro vermelho, erosão atrás de erosão e o ribeirão cheio lá embaixo.',
    solo: 'minerio', troca: { araucaria: 'folhosa', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.3, folhosa: 0.62, xaxim: 0.08 }, densa: 0.8, ipe: 0.12, ipeCor: 'amarelo', cupim: 2, clima: 'neblina', molhado: 0.36, regos: 1.4, fundoRego: 0.24, curva: 0.75, pocas: 1.2, fundoPoca: 0.13, raizes: 0.6, pedra: 1, capim: 0.3, lados: [0.5, -0.32], medalhas: [230, 305, 420],
    secoes: [
      { t: 'livre', len: 34, sobe: 2 }, { t: 'vocoroca', len: 36, fundo: 0.48, larg: 0.82, volta: 9, sobe: 4 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'melado', len: 32, fundo: 0.22, w: 0.9, larg: 5, sabao: 0.43, sobe: -6 }, { t: 'livre', len: 20, sobe: -1 }, { t: 'rio', len: 28, fundo: 0.72, varia: [0.6, 0.85] }, { t: 'livre', len: 22, sobe: 2 },
      { t: 'atoleiro', len: 28, fundo: 0.75, w: 0.9, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 20, sobe: 1 }, { t: 'pedras', len: 30, alt: 0.42, sobe: 7 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'ovos', len: 26, fundo: 0.74, sobe: 0 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'melado', len: 32, fundo: 0.24, w: 0.92, larg: 5, sabao: 0.44, sobe: 6 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'RO', id: 'forte', nome: 'Forte Príncipe da Beira', nivel: 'Leve', semente: 719, premio: 2600, km: 90, estrelas: 3, fim: 'Real Forte',
    desc: 'Costa Marques, vale do Guaporé: campo alagado, ponte de tábua e, no fim da estrada, uma fortaleza de pedra de 1776 no meio do nada.',
    campo: true, varzea: true, plano: true, forte: true, aterro: 1, troca: { araucaria: 'buriti', folhosa: 'folhosa', xaxim: 'moita' }, mata: { araucaria: 0.44, folhosa: 0.56, xaxim: 0 }, capao: 0.36, raizes: 0, pedra: 0, cupim: 3, fauna: ['jacare', 'tuiuiu', 'arara'], solo: 'minerio', clima: 'pantanal', molhado: 0.12, regos: 1.2, fundoRego: 0.2, curva: 0.42, pocas: 0.9, fundoPoca: 0.08, capim: 0.5, lados: [0, 0], medalhas: [140, 185, 255],
    secoes: [
      { t: 'livre', len: 42, sobe: 0 }, { t: 'ovos', len: 18, fundo: 0.2 }, { t: 'livre', len: 32 }, { t: 'ponte', len: 20, furo: 0.3 }, { t: 'livre', len: 32 }, { t: 'atoleiro', len: 18, fundo: 0.3, w: 0.76, larg: 4.6, lado: 0.9 }, { t: 'livre', len: 30 }, { t: 'costela', len: 28, alt: 0.13 }, { t: 'livre', len: 28 },
      { t: 'ponte', len: 24, furo: 0.38 }, { t: 'livre', len: 30 }, { t: 'atoleiro', len: 18, fundo: 0.32, w: 0.76, larg: 4.6, lado: -0.9 }, { t: 'livre', len: 60 },
    ],
  },
  {
    uf: 'RO', id: 'mamore', nome: 'Trilhos da Madeira-Mamoré', nivel: 'Média', semente: 727, premio: 4400, km: 70, estrelas: 7, fim: 'Estação velha',
    desc: 'A Ferrovia do Diabo, de Porto Velho a Guajará-Mirim, parada desde 1972. O mato engoliu a locomotiva e a trilha segue em cima dos dormentes.',
    amazonia: true, trilhos: true, marcos: [['loco', 0.5, 1], ['vagoes', 0.86, -1]], troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, fauna: ['arara'], solo: 'minerio', raizes: 0.7, pedra: 0.2, clima: 'amazonia', molhado: 0.2, regos: 1.1, fundoRego: 0.2, curva: 0.35, pocas: 0.9, fundoPoca: 0.1, capim: 0.6, lados: [0.12, -0.08], medalhas: [165, 220, 305],
    secoes: [
      { t: 'livre', len: 40, sobe: 1 }, { t: 'troncos', len: 18, raio: 0.1 }, { t: 'livre', len: 30, sobe: -1 }, { t: 'atoleiro', len: 22, fundo: 0.36, w: 0.8, larg: 5, lado: 0.9 }, { t: 'livre', len: 24, sobe: 0 }, { t: 'ponte', len: 24, furo: 0.42 }, { t: 'livre', len: 32, sobe: 1 }, { t: 'troncos', len: 22, raio: 0.12 }, { t: 'livre', len: 24, sobe: 2, corte: 0.6 },
      { t: 'ovos', len: 20, fundo: 0.3 }, { t: 'livre', len: 22, sobe: -2 }, { t: 'rio', len: 22, fundo: 0.46, varia: [0.35, 0.58] }, { t: 'livre', len: 26, sobe: 2 }, { t: 'troncos', len: 18, raio: 0.12 }, { t: 'livre', len: 48, sobe: 0 },
    ],
  },
  {
    uf: 'RO', id: 'linha', nome: 'Linha C-70 no Inverno', preparo: 2, nivel: 'Barro puro', semente: 733, premio: 8000, km: 130, estrelas: 15, fim: 'Sítio',
    desc: 'Vicinal de Rondônia em janeiro: o leite precisa sair, o caminhão de tora abriu a rodeira e a ponte da linha ninguém sabe se aguenta.',
    amazonia: true, solo: 'amarela', troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.04, folhosa: 0.78, xaxim: 0.18 }, fauna: ['arara'], raizes: 0.8, pedra: 0, clima: 'chuva', molhado: 0.5, regos: 0.8, fundoRego: 0.19, curva: 0.4, pocas: 1.8, fundoPoca: 0.18, capim: 0.2, lados: [0.16, -0.1], medalhas: [340, 450, 615],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'atoleiro', len: 40, fundo: 0.62, w: 0.95, larg: 6.2, lado: 0.4 }, { t: 'livre', len: 22, sobe: 2 }, { t: 'melado', len: 36, fundo: 0.3, w: 0.95, larg: 5, sabao: 0.45, sobe: 7 }, { t: 'livre', len: 18, sobe: 0 }, { t: 'cava', len: 40, parede: 1.8, fundo: 0.52, w: 0.94, sobe: -4 }, { t: 'livre', len: 22, sobe: -1 },
      { t: 'ponte', len: 24, furo: 0.8, desvio: 1, vau: 0.55, lama: 0.24 }, { t: 'livre', len: 32, sobe: 2 }, { t: 'atoleiro', len: 32, fundo: 0.86, w: 0.92, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 1 }, { t: 'ovos', len: 28, fundo: 0.88, sobe: 0 }, { t: 'livre', len: 20, sobe: -1 }, { t: 'rio', len: 28, fundo: 0.8, varia: [0.6, 1] }, { t: 'livre', len: 26, sobe: 3 },
      { t: 'melado', len: 34, fundo: 0.3, w: 0.95, larg: 5, sabao: 0.45, sobe: 6 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'AC', id: 'geoglifos', nome: 'Ramal dos Geoglifos', nivel: 'Leve', semente: 739, premio: 2400, km: 40, estrelas: 3, fim: 'Fazenda',
    desc: 'Entre Rio Branco e Xapuri o pasto esconde desenho gigante: círculo e quadrado cavados na terra há mais de mil anos. A castanheira ficou de guarda.',
    campo: true, marcos: [['roda', 0.17, 1], ['quadro', 0.48, 1], ['roda', 0.8, 1]], solo: 'amarela', troca: { araucaria: 'castanheira', folhosa: 'babacu', xaxim: 'acai' }, mata: { araucaria: 0.4, folhosa: 0.4, xaxim: 0.2 }, capao: 0.62, ralo: 0.05, fauna: ['boi', 'arara'], clima: 'sol', molhado: 0.14, regos: 1.2, fundoRego: 0.2, curva: 0.55, pocas: 0.9, fundoPoca: 0.09, raizes: 0, pedra: 0, capim: 0.7, lados: [0.1, -0.06], medalhas: [150, 195, 270],
    secoes: [
      { t: 'livre', len: 42, sobe: 2 }, { t: 'valeta', len: 24, fundo: 0.25, sobe: 2 }, { t: 'livre', len: 34, sobe: -3 }, { t: 'pinguela', len: 14 }, { t: 'livre', len: 34, sobe: 3 }, { t: 'atoleiro', len: 18, fundo: 0.3, w: 0.76, larg: 4.8, lado: 0.9 }, { t: 'livre', len: 32, sobe: 2 }, { t: 'ovos', len: 18, fundo: 0.2, sobe: 0 }, { t: 'livre', len: 30, sobe: -3 },
      { t: 'rio', len: 18, fundo: 0.32 }, { t: 'livre', len: 30, sobe: 3 }, { t: 'atoleiro', len: 18, fundo: 0.32, w: 0.76, larg: 4.8, lado: -0.9 }, { t: 'livre', len: 46, sobe: 0 },
    ],
  },
  {
    uf: 'AC', id: 'xapuri', nome: 'Ramal do Seringal', nivel: 'Média', semente: 743, premio: 4300, km: 60, estrelas: 7, fim: 'Colocação',
    desc: 'Xapuri, terra de Chico Mendes. Estrada de seringa por baixo da mata em pé: raiz, ladeira de barro amarelo e igarapé atrás de igarapé.',
    amazonia: true, seringa: true, solo: 'amarela', troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.05, folhosa: 0.77, xaxim: 0.18 }, fauna: ['arara'], raizes: 1.4, pedra: 0, clima: 'amazonia', molhado: 0.22, regos: 1.2, fundoRego: 0.21, curva: 0.75, pocas: 1, fundoPoca: 0.1, capim: 0.4, lados: [0.24, -0.16], medalhas: [170, 225, 310],
    secoes: [
      { t: 'livre', len: 38, sobe: 2 }, { t: 'melado', len: 26, fundo: 0.14, w: 0.82, larg: 5, sabao: 0.33, sobe: 4 }, { t: 'livre', len: 24, sobe: -3 }, { t: 'rio', len: 20, fundo: 0.42, varia: [0.3, 0.54] }, { t: 'livre', len: 26, sobe: 3 }, { t: 'valeta', len: 28, fundo: 0.34, sobe: 3 }, { t: 'livre', len: 22, sobe: -2 }, { t: 'pinguela', len: 14 }, { t: 'livre', len: 26, sobe: 2 },
      { t: 'atoleiro', len: 24, fundo: 0.38, w: 0.82, larg: 5, lado: 0.8 }, { t: 'livre', len: 22, sobe: 2 }, { t: 'melado', len: 28, fundo: 0.14, w: 0.84, larg: 5, sabao: 0.34, sobe: -5 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'troncos', len: 16, raio: 0.12 }, { t: 'livre', len: 46, sobe: 1 },
    ],
  },
  {
    uf: 'AC', id: 'feijo', nome: 'BR-364, de Sena a Feijó', preparo: 2, nivel: 'Expedição', semente: 751, premio: 9000, km: 230, estrelas: 17, fim: 'Balsa',
    desc: 'No Acre não tem pedra: é tabatinga, barro que vira sabão. No inverno o asfalto derrete e a cidade do outro lado espera o que você leva.',
    amazonia: true, asfalto: true, rodovia: ['BR-364', 'km 330'], solo: 'amarela', troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, fauna: ['arara'], raizes: 0.4, pedra: 0, clima: 'chuva', molhado: 0.55, regos: 0.8, fundoRego: 0.18, curva: 0.4, pocas: 1.9, fundoPoca: 0.18, capim: 0.2, lados: [0.2, -0.14], medalhas: [430, 570, 780],
    secoes: [
      { t: 'livre', len: 32, sobe: 0 }, { t: 'asfalto', len: 34, buraco: 0.36, falta: 0.5 }, { t: 'livre', len: 22, sobe: -1 }, { t: 'atoleiro', len: 42, fundo: 0.64, w: 0.97, larg: 6.4, agua: 0.36, caldeirao: 0.2 }, { t: 'livre', len: 22, sobe: 2 }, { t: 'melado', len: 38, fundo: 0.3, w: 0.96, larg: 5, sabao: 0.48, sobe: 7 }, { t: 'livre', len: 16, sobe: 0 }, { t: 'melado', len: 32, fundo: 0.24, w: 0.95, larg: 5, sabao: 0.5, sobe: -6 },
      { t: 'livre', len: 22, sobe: -1 }, { t: 'rio', len: 30, fundo: 0.9, varia: [0.7, 1.1] }, { t: 'livre', len: 26, sobe: 3 }, { t: 'atoleiro', len: 34, fundo: 0.86, w: 0.92, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 1 }, { t: 'asfalto', len: 30, buraco: 0.4, falta: 0.7 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'ovos', len: 28, fundo: 0.9, sobe: 0 }, { t: 'livre', len: 20, sobe: 1 },
      { t: 'melado', len: 36, fundo: 0.3, w: 0.96, larg: 5, sabao: 0.47, sobe: 7 }, { t: 'livre', len: 46, sobe: 0 },
    ],
  },
  {
    uf: 'AP', id: 'curiau', nome: 'Linha do Equador ao Curiaú', nivel: 'Leve', semente: 757, premio: 2400, km: 20, estrelas: 3, fim: 'Vila do Curiaú',
    desc: 'Larga em um hemisfério e chega no outro. Macapá: campo alagado, ponte de tábua e búfalo com água pela barriga.',
    campo: true, varzea: true, plano: true, marcos: [['zero', 0.08, 1]], aterro: 1, troca: { araucaria: 'buriti', folhosa: 'folhosa', xaxim: 'acai' }, mata: { araucaria: 0.5, folhosa: 0.34, xaxim: 0.16 }, capao: 0.42, raizes: 0, pedra: 0, fauna: ['bufalo', 'tuiuiu', 'arara'], clima: 'pantanal', molhado: 0.16, regos: 1.1, fundoRego: 0.2, curva: 0.42, pocas: 1, fundoPoca: 0.09, capim: 0.5, lados: [0, 0], medalhas: [140, 185, 255],
    secoes: [
      { t: 'livre', len: 52, sobe: 0 }, { t: 'ponte', len: 18, furo: 0.3 }, { t: 'livre', len: 32 }, { t: 'atoleiro', len: 18, fundo: 0.3, w: 0.76, larg: 4.6, lado: 0.9 }, { t: 'livre', len: 32 }, { t: 'ovos', len: 18, fundo: 0.2 }, { t: 'livre', len: 28 }, { t: 'ponte', len: 24, furo: 0.38 }, { t: 'livre', len: 30 },
      { t: 'banhado', len: 28, fundo: 0.24, w: 0.6 }, { t: 'livre', len: 32 }, { t: 'ponte', len: 18, furo: 0.36 }, { t: 'livre', len: 50 },
    ],
  },
  {
    uf: 'AP', id: 'navio', nome: 'Serra do Navio', nivel: 'Média', semente: 761, premio: 4600, km: 200, estrelas: 8, fim: 'Vila',
    desc: 'O manganês foi embora de trem e deixou a cidade no meio da floresta. Terra escura, corte de mina e vagão enferrujado na beira.',
    amazonia: true, trilhos: true, marcos: [['vagoes', 0.3, 1], ['vagoes', 0.72, 1]], solo: 'minerio', troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, fauna: ['arara'], raizes: 0.6, pedra: 1, clima: 'amazonia', molhado: 0.2, regos: 1.2, fundoRego: 0.21, curva: 0.7, pocas: 0.8, fundoPoca: 0.1, capim: 0.3, lados: [0.42, -0.26], medalhas: [175, 230, 320],
    secoes: [
      { t: 'livre', len: 38, sobe: 3 }, { t: 'cascalho', len: 50, alt: 0.13, solto: 0.75, curvas: 2, sobe: 7 }, { t: 'livre', len: 24, sobe: 0, corte: 0.7 }, { t: 'pedras', len: 28, alt: 0.32, sobe: 4 }, { t: 'livre', len: 22, sobe: -3 }, { t: 'rio', len: 22, fundo: 0.48, varia: [0.36, 0.6] }, { t: 'livre', len: 24, sobe: 3 }, { t: 'ovos', len: 20, fundo: 0.3, sobe: 0 }, { t: 'livre', len: 24, sobe: 2 },
      { t: 'vocoroca', len: 32, fundo: 0.36, larg: 0.75, volta: 9, sobe: 4 }, { t: 'livre', len: 22, sobe: -2 }, { t: 'melado', len: 28, fundo: 0.14, w: 0.84, larg: 5, sabao: 0.34, sobe: 5 }, { t: 'livre', len: 46, sobe: 0 },
    ],
  },
  {
    uf: 'AP', id: 'oiapoque', nome: 'BR-156 até o Oiapoque', preparo: 2, nivel: 'Expedição', semente: 769, premio: 9600, km: 590, estrelas: 18, fim: 'Oiapoque',
    desc: 'O último trecho de terra antes da Guiana Francesa. Cento e tantos quilômetros de mata, ponte de madeira e atoleiro que segura carreta por dias.',
    amazonia: true, rodovia: ['BR-156', 'km 690'], solo: 'minerio', troca: { araucaria: 'castanheira', folhosa: 'alta', xaxim: 'acai' }, mata: { araucaria: 0.03, folhosa: 0.8, xaxim: 0.17 }, fauna: ['arara'], raizes: 0.8, pedra: 0.2, clima: 'chuva', molhado: 0.55, regos: 0.9, fundoRego: 0.2, curva: 0.5, pocas: 1.9, fundoPoca: 0.19, capim: 0.2, lados: [0.26, -0.16], medalhas: [430, 570, 780],
    secoes: [
      { t: 'livre', len: 34, sobe: 0 }, { t: 'atoleiro', len: 34, fundo: 0.86, w: 0.92, larg: 18.5, caldeirao: 0.08, clareira: true }, { t: 'livre', len: 22, sobe: 2 }, { t: 'ponte', len: 26, furo: 0.85, desvio: -1, vau: 0.6, lama: 0.26 }, { t: 'livre', len: 32, sobe: 2 }, { t: 'melado', len: 36, fundo: 0.3, w: 0.96, larg: 5, sabao: 0.46, sobe: 7 }, { t: 'livre', len: 18, sobe: 0 },
      { t: 'cava', len: 44, parede: 2, fundo: 0.53, w: 0.95, sobe: -4 }, { t: 'livre', len: 20, sobe: -1 }, { t: 'rio', len: 30, fundo: 0.9, varia: [0.7, 1.1] }, { t: 'livre', len: 26, sobe: 3 }, { t: 'troncos', len: 18, raio: 0.15 }, { t: 'livre', len: 20, sobe: 0 }, { t: 'ovos', len: 28, fundo: 0.9, sobe: 0 }, { t: 'livre', len: 22, sobe: -1 },
      { t: 'ponte', len: 24, furo: 0.85, desvio: 1, vau: 0.6, lama: 0.26 }, { t: 'livre', len: 30, sobe: 1 }, { t: 'atoleiro', len: 34, fundo: 0.87, w: 0.93, larg: 18.5, clareira: true }, { t: 'livre', len: 22, sobe: 1 }, { t: 'melado', len: 34, fundo: 0.3, w: 0.96, larg: 5, sabao: 0.46, sobe: 6 }, { t: 'livre', len: 46, sobe: 0 },
    ],
  },
];
for (const p of [...PICADAS, ...LARGAS]) TRILHAS.splice(TRILHAS.findLastIndex(t => t.uf === p.uf) + 1, 0, p); // cada uma entra depois das do seu estado
TRILHAS.forEach(t => alonga(t));

export const NOMES = {
  atoleiro: 'Atoleiro', melado: 'Ladeira de barro', rio: 'Rio', pedras: 'Pedras', valeta: 'Valeta',
  duna: 'Duna', areiao: 'Areião', lagoa: 'Lagoa', lateral: 'Inclinação', troncos: 'Troncos', degraus: 'Degraus', ovos: 'Caixa de ovos', pinguela: 'Pinguela', lajedo: 'Lajedo', matacoes: 'Matacões', laje: 'Laje de pedra', cascalho: 'Cascalho', vocoroca: 'Voçoroca', calcada: 'Calçamento', tocos: 'Tocos', cava: 'Cava', facao: 'Facão', lamacal: 'Atoleiro na subida', ponte: 'Ponte', leito: 'Leito do rio', banhado: 'Banhado', asfalto: 'Asfalto velho', costela: 'Costela de vaca',
};

