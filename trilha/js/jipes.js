// Os jipes de base. Para adicionar um modelo: copie um bloco, troque as medidas e as peças originais (ids de pecas.js).
// carroceria: o desenho da lataria, em carrocerias.js. aro em polegadas.
// Medidas em metros, massa em kg (com as peças originais montadas).
// Limites de encaixe (encaixe.js): vao = cofre do motor {c: comprimento que entra direto, max: com adaptação, kg, larg, cambio: kg} em cm;
// semRel = maior pneu que a relação original empurra; pneuMax = maior pneu antes de pegar no chassi; direto = peças que vieram de fábrica em versões irmãs.
export const JIPES = [
  {
    id: 'cinquentao', nome: 'Cinquentão', base: 'Willys CJ-5 nacional', tipo: 'classico', carroceria: 'willys', aro: 16, roda: { furos: 5, janelas: 5, tam: [0.06, 0.18], cubo: '#1b1b1a' }, corRoda: '#262625', cor: '#d9ae4a', preco: 18000,
    desc: 'Para-lama redondo, meia-porta de lona e sem frescura. Seis cilindros a gasolina e três marchas.',
    massa: 1120, entre: 2.057, bitola: 1.32, larg: 1.52, comp: 3.44, livre: 0.46, raio0: 0.39, mola: 26000, boca: 1.0, cobicos: 1,
    orig: { motor: 'bf161', cambio: 't90', caixa: 'dana18', dianteiro: 'dana27', traseiro: 'dana44', relacao: 4.88, pneu: 'mil28', embreagem: 'emb0' },
    vao: { c: 78, max: 86, kg: 330, larg: 66, cambio: 100 }, semRel: 32, pneuMax: 37, capota: 'te2', direto: { motor: ['ohc23'], cambio: ['clark260'] },
  },
  {
    id: 'bandeira', nome: 'Bandeirante', base: 'Toyota Bandeirante 14B, jipe curto', tipo: 'longo', carroceria: 'bandeirante', aro: 16, roda: { furos: 6, janelas: 6, tam: [0.045, 0.17], cubo: '#1b1b1a' }, corRoda: '#eceadf', cor: '#c4a878', preco: 48000,
    desc: 'Diesel pesado de capota de aço. Torque em baixa, primeira curta e eixo parrudo, mas enterra mais.',
    massa: 1890, entre: 2.285, bitola: 1.42, larg: 1.665, comp: 3.835, livre: 0.52, raio0: 0.43, mola: 41000, boca: 1.05,
    orig: { motor: 't14b', cambio: 'band5', caixa: 'cxband', dianteiro: 'eband', traseiro: 'eband', relacao: 4.11, pneu: 'mil31', embreagem: 'emb0', frente: 'fr1' },
    vao: { c: 84, max: 90, kg: 400, larg: 75, cambio: 130 }, semRel: 34, pneuMax: 38.5, capota: 'te3', direto: { motor: ['om324', 'om314', 'om364'], cambio: ['band4'] },
  },
  {
    id: 'samuca', nome: 'Samuca', base: 'Suzuki Samurai 1.3 JX, capota de metal', tipo: 'leve', carroceria: 'samurai', aro: 15, roda: { furos: 5, janelas: 10, tam: [0.105, 0.105] }, corRoda: '#d6d5d1', cor: '#4b4947', preco: 22000,
    desc: 'Levinho: flutua no barro e vira em qualquer lugar. Motor pequeno que gosta de giro.',
    massa: 960, entre: 2.03, bitola: 1.3, larg: 1.53, comp: 3.43, livre: 0.45, raio0: 0.37, mola: 21500, boca: 0.95,
    orig: { motor: 'g13', cambio: 'suz5', caixa: 'cxsuz', dianteiro: 'esuz', traseiro: 'esuz', relacao: 3.73, pneu: 'at27', embreagem: 'emb0' },
    vao: { c: 50, max: 58, kg: 175, larg: 52, cambio: 84 }, semRel: 29, pneuMax: 35, capota: 'te3', direto: { motor: ['g16'], caixa: ['suz416'] },
  },
  {
    id: 'troller', nome: 'Troller T4', base: 'Troller T4 2.8 turbo, 2001 a 2005', tipo: 'medio', carroceria: 'troller', aro: 15, roda: { furos: 6, liga: 5 }, corRoda: '#b9bcbd', cor: '#b3211c', molas: 'heli', preco: 65000,
    desc: 'Cearense de fibra com motor MWM turbodiesel e dois eixos Dana 44. Força de sobra e mola macia.',
    massa: 1780, entre: 2.415, bitola: 1.55, larg: 1.84, comp: 3.9, livre: 0.5, raio0: 0.41, mola: 38500, boca: 1.05,
    orig: { motor: 'mwm28', cambio: 'eaton2405', caixa: 'bw1354', dianteiro: 'dana44', traseiro: 'dana44', relacao: 4.09, pneu: 'at30', embreagem: 'emb0' },
    vao: { c: 74, max: 82, kg: 345, larg: 75, cambio: 120 }, semRel: 33, pneuMax: 38.5, capota: 'te3', direto: { motor: ['ngd30'] },
  },
  {
    id: 'defender', nome: 'Defender 90', base: 'Land Rover Defender 90 300Tdi', tipo: 'longo', carroceria: 'defender', aro: 16, roda: { furos: 5, janelas: 12, tam: [0.075, 0.075] }, corRoda: '#e6e4da', cor: '#2c4a38', molas: 'heli', preco: 95000,
    desc: 'Alumínio rebitado, mola de curso longo e tração nas quatro o tempo todo. Reduz muito, mas a homocinética pede carinho.',
    massa: 1760, entre: 2.36, bitola: 1.486, larg: 1.79, comp: 3.8, livre: 0.53, raio0: 0.44, mola: 37500, boca: 1.05,
    orig: { motor: 'tdi300', cambio: 'r380', caixa: 'lt230', dianteiro: 'rover', traseiro: 'rover', relacao: 3.54, pneu: 'at32', embreagem: 'emb0' },
    vao: { c: 72, max: 86, kg: 350, larg: 75, cambio: 120 }, semRel: 33, pneuMax: 37, capota: 'te3', direto: { motor: ['hs28'] },
  },
  {
    id: 'jimny', nome: 'Jimny', base: 'Suzuki Jimny 1.3 16V 4Sport', tipo: 'leve', carroceria: 'jimny', aro: 15, roda: { furos: 5, liga: 5 }, corRoda: '#3a3c3d', cor: '#2f6f8f', molas: 'heli', preco: 45000,
    desc: 'O formiguinha: leve, curto e com dois eixos rígidos. Passa onde os grandes não cabem.',
    massa: 1090, entre: 2.25, bitola: 1.36, larg: 1.6, comp: 3.6, livre: 0.46, raio0: 0.37, mola: 24000, boca: 0.98,
    orig: { motor: 'm13a', cambio: 'r72', caixa: 'cxjim', dianteiro: 'ejim', traseiro: 'ejim', relacao: 4.09, pneu: 'at27', embreagem: 'emb0' },
    vao: { c: 50, max: 56, kg: 145, larg: 52, cambio: 84 }, semRel: 29, pneuMax: 33, capota: 'te3', tetos: ['te0', 'te3'],
  },
  {
    id: 'engesa', nome: 'Engesa 4', base: 'Engesa 4 (EE-12), GM 2.5', tipo: 'medio', carroceria: 'engesa', aro: 15, roda: { furos: 5, janelas: 8, tam: [0.06, 0.13], cubo: '#1b1b1a' }, corRoda: '#d8d6cc', cor: '#b98a3c', preco: 55000,
    desc: 'Nasceu para o Exército: chapa reta, chassi fechado e eixos que aguentam pneu grande sem reclamar. Falta motor, sobra ferro.',
    massa: 1580, entre: 2.34, bitola: 1.5, larg: 1.79, comp: 3.73, livre: 0.51, raio0: 0.4, mola: 34500, boca: 1.05,
    orig: { motor: 'gm151', cambio: 'clark260', caixa: 'dana20', dianteiro: 'eengesa', traseiro: 'eengesa', relacao: 4.56, pneu: 'at29', embreagem: 'emb0' },
    vao: { c: 86, max: 92, kg: 360, larg: 72, cambio: 120 }, semRel: 33, pneuMax: 38.5, capota: 'te2', direto: { motor: ['gm250s', 'gm41', 'q20b'], cambio: ['clark240'], caixa: ['dana300'] },
  },
  {
    id: 'marrua', nome: 'Marruá', base: 'Agrale Marruá AM200, picape 2.8 turbo', tipo: 'longo', carroceria: 'marrua', aro: 16, roda: { furos: 8, janelas: 8, tam: [0.05, 0.12], cubo: '#1b1b1a' }, corRoda: '#5b6062', cor: '#efb40e', molas: 'mista', preco: 85000,
    desc: 'Filho do Engesa e soldado até hoje. Dana 60 atrás, primeira curtíssima e pneu 33 de fábrica. A picape mais bruta do Brasil: pesada, larga e comprida.',
    massa: 2280, entre: 2.9, bitola: 1.66, larg: 1.98, comp: 4.92, livre: 0.55, raio0: 0.42, mola: 50000, boca: 1.15,
    orig: { motor: 'mwm28e', cambio: 'eaton2305m', caixa: 'bw1354', dianteiro: 'dana44', traseiro: 'dana60', relacao: 4.56, pneu: 'at33', embreagem: 'emb0' },
    vao: { c: 76, max: 86, kg: 400, larg: 80, cambio: 140 }, semRel: 35, pneuMax: 38.5, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['isf28', 'mwm28'], cambio: ['eaton2305c', 'eaton2405'] },
  },
  {
    id: 'f75', nome: 'F-75', base: 'Ford / Willys F-75 4x4, seis cilindros', tipo: 'classico', carroceria: 'f75', aro: 16, roda: { furos: 5, janelas: 5, tam: [0.06, 0.18], cubo: '#1b1b1a' }, corRoda: '#a9aeb0', cor: '#2f6680', preco: 16000,
    desc: 'A picape da Rural. Comprida e estável na subida, mas a barriga raspa em topo de barranco e a traseira vazia patina.',
    massa: 1430, entre: 2.75, bitola: 1.45, larg: 1.83, comp: 4.59, livre: 0.48, raio0: 0.39, mola: 31500, boca: 1.05, cobicos: 1,
    orig: { motor: 'bf161', cambio: 't90l', caixa: 'dana18', dianteiro: 'dana27', traseiro: 'dana44', relacao: 4.88, pneu: 'mil28', embreagem: 'emb0' },
    vao: { c: 88, max: 96, kg: 340, larg: 74, cambio: 110 }, semRel: 32, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['ohc23'], cambio: ['clark260', 't90'] },
  },
  {
    id: 'hilux', nome: 'Hilux 98', base: 'Toyota Hilux SR5 cabine dupla 2.8 diesel 4x4, 1998', tipo: 'longo', carroceria: 'hilux', aro: 15, roda: { furos: 6, liga: 5 }, corRoda: '#c9cdce', cor: '#1f3f47', preco: 42000, ifs: 1, rigido: 'etoy8',
    desc: 'Não anda, mas chega. Diesel aspirado que nunca reclama e cabine para cinco. A frente independente é macia na estrada e curta na valeta; dá para trocar pelo eixo rígido da Hilux antiga.',
    massa: 1685, entre: 2.855, bitola: 1.44, larg: 1.69, comp: 4.86, livre: 0.45, raio0: 0.37, mola: 37000, boca: 1.0,
    orig: { motor: 't3l', cambio: 'g52', caixa: 'vf1a', dianteiro: 'ifstoy', traseiro: 'etoy8', relacao: 4.56, pneu: 'at29', embreagem: 'emb0' },
    vao: { c: 70, max: 80, kg: 290, larg: 66, cambio: 95 }, semRel: 31, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['t5l'] },
  },
  {
    id: 'l200', nome: 'L200 Outdoor', base: 'Mitsubishi L200 Outdoor HPE 2.5 turbodiesel 4x4, 2007', tipo: 'longo', carroceria: 'l200', aro: 16, roda: { furos: 6, liga: 6 }, corRoda: '#c4c8c9', cor: '#1f2422', preco: 52000, ifs: 1,
    desc: 'Feita em Catalão, turbodiesel esperto e autoblocante atrás de fábrica. Sobra motor e falta curso na frente: a roda levanta cedo na valeta.',
    massa: 1830, entre: 2.96, bitola: 1.48, larg: 1.78, comp: 4.94, livre: 0.46, raio0: 0.38, mola: 40500, boca: 0.98,
    orig: { motor: '4d56', cambio: 'v5mt1', caixa: 'easysel', dianteiro: 'ifsmit', traseiro: 'emit9', relacao: 4.88, pneu: 'at30h', embreagem: 'emb0', bloqT: 'bl1' },
    vao: { c: 70, max: 78, kg: 300, larg: 66, cambio: 95 }, semRel: 32, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'],
  },
];
