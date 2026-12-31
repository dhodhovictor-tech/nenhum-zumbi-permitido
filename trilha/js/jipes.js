// Os jipes de base. Para adicionar um modelo: copie um bloco, troque as medidas e as peças originais (ids de pecas.js).
// carroceria: o desenho da lataria, em carrocerias.js. aro em polegadas.
// Medidas em metros, massa em kg (com as peças originais montadas).
// Limites de encaixe (encaixe.js): vao = cofre do motor {c: comprimento que entra direto, max: com adaptação, kg, larg, cambio: kg} em cm;
// semRel = maior pneu que a relação original empurra; pneuMax = maior pneu antes de pegar no chassi; monstro = maior pneu com a lataria recortada de ponta a ponta; direto = peças que vieram de fábrica em versões irmãs.
export const JIPES = [
  {
    id: 'cinquentao', nome: 'Cinquentão', base: 'Willys CJ-5 nacional', tipo: 'classico', carroceria: 'willys', aro: 16, roda: { des: 'cinquentao', furos: 5, janelas: 5, tam: [0.06, 0.18], cubo: '#1b1b1a' }, corRoda: '#262625', cor: '#d9ae4a', preco: 18000,
    desc: 'Para-lama redondo, meia-porta de lona e sem frescura. Seis cilindros a gasolina e três marchas.',
    massa: 1120, entre: 2.057, bitola: 1.32, larg: 1.52, comp: 3.44, livre: 0.46, raio0: 0.39, mola: 26000, boca: 1.0, cobicos: 1,
    orig: { motor: 'bf161', cambio: 't90', caixa: 'dana18', dianteiro: 'dana27', traseiro: 'dana44', relacao: 4.88, pneu: 'mil28', embreagem: 'emb0' },
    vao: { c: 78, max: 86, kg: 330, larg: 66, cambio: 100 }, semRel: 32, pneuMax: 37, capota: 'te2', direto: { motor: ['ohc23'], cambio: ['clark260'] },
  },
  {
    id: 'bandeira', nome: 'Bandeirante', base: 'Toyota Bandeirante 14B, jipe curto', tipo: 'longo', carroceria: 'bandeirante', aro: 16, roda: { des: 'bandeira', furos: 6, janelas: 6, tam: [0.045, 0.17], cubo: '#1b1b1a' }, corRoda: '#eceadf', cor: '#c4a878', preco: 48000,
    desc: 'Diesel pesado de capota de aço. Torque em baixa, primeira curta e eixo parrudo, mas enterra mais.',
    massa: 1890, entre: 2.285, bitola: 1.42, larg: 1.665, comp: 3.835, livre: 0.52, raio0: 0.43, mola: 41000, boca: 1.05,
    orig: { motor: 't14b', cambio: 'band5', caixa: 'cxband', dianteiro: 'eband', traseiro: 'eband', relacao: 4.11, pneu: 'mil31', embreagem: 'emb0', frente: 'fr1' },
    vao: { c: 84, max: 90, kg: 400, larg: 75, cambio: 130 }, semRel: 34, pneuMax: 38.5, monstro: 44, capota: 'te3', direto: { motor: ['om324', 'om314', 'om364'], cambio: ['band4'] },
  },
  {
    id: 'samuca', nome: 'Samuca', base: 'Suzuki Samurai 1.3 JX, capota de metal', tipo: 'leve', carroceria: 'samurai', aro: 15, roda: { des: 'samuca', furos: 5, janelas: 10, tam: [0.105, 0.105] }, corRoda: '#d6d5d1', cor: '#4b4947', preco: 22000,
    desc: 'Levinho: flutua no barro e vira em qualquer lugar. Motor pequeno que gosta de giro.',
    massa: 960, entre: 2.03, bitola: 1.3, larg: 1.53, comp: 3.43, livre: 0.45, raio0: 0.37, mola: 21500, boca: 0.95,
    orig: { motor: 'g13', cambio: 'suz5', caixa: 'cxsuz', dianteiro: 'esuz', traseiro: 'esuz', relacao: 3.73, pneu: 'at27', embreagem: 'emb0' },
    vao: { c: 50, max: 58, kg: 175, larg: 52, cambio: 84 }, semRel: 29, pneuMax: 35, capota: 'te3', direto: { motor: ['g16'], caixa: ['suz416'] },
  },
  {
    id: 'troller', nome: 'Troller T4', base: 'Troller T4 2.8 turbo, 2001 a 2005', tipo: 'medio', carroceria: 'troller', aro: 15, roda: { furos: 6, liga: 5, des: 'troller' }, corRoda: '#c3c7c8', cor: '#b3211c', molas: 'heli', preco: 65000,
    desc: 'Cearense de fibra com motor MWM turbodiesel e dois eixos Dana 44. Força de sobra e mola macia.',
    massa: 1780, entre: 2.415, bitola: 1.55, larg: 1.84, comp: 3.9, livre: 0.5, raio0: 0.41, mola: 38500, boca: 1.05,
    orig: { motor: 'mwm28', cambio: 'eaton2405', caixa: 'bw1354', dianteiro: 'dana44', traseiro: 'dana44', relacao: 4.09, pneu: 'at30', embreagem: 'emb0' },
    vao: { c: 74, max: 82, kg: 345, larg: 75, cambio: 120 }, semRel: 33, pneuMax: 38.5, monstro: 44, capota: 'te3', direto: { motor: ['ngd30'] },
  },
  {
    id: 'defender', nome: 'Defender 90', base: 'Land Rover Defender 90 300Tdi', tipo: 'longo', carroceria: 'defender', aro: 16, roda: { des: 'defender', furos: 5, janelas: 12, tam: [0.075, 0.075] }, corRoda: '#e6e4da', cor: '#2c4a38', molas: 'heli', preco: 95000,
    desc: 'Alumínio rebitado, mola de curso longo e tração nas quatro o tempo todo. Reduz muito, mas a homocinética pede carinho.',
    massa: 1760, entre: 2.36, bitola: 1.486, larg: 1.79, comp: 3.8, livre: 0.53, raio0: 0.44, mola: 37500, boca: 1.05,
    orig: { motor: 'tdi300', cambio: 'r380', caixa: 'lt230', dianteiro: 'rover', traseiro: 'rover', relacao: 3.54, pneu: 'at32', embreagem: 'emb0' },
    vao: { c: 72, max: 86, kg: 350, larg: 75, cambio: 120 }, semRel: 33, pneuMax: 37, monstro: 44, capota: 'te3', direto: { motor: ['hs28'] },
  },
  {
    id: 'jimny', nome: 'Jimny', base: 'Suzuki Jimny 1.3 16V 4Sport', tipo: 'leve', carroceria: 'jimny', aro: 15, roda: { furos: 5, liga: 5, des: 'jimny' }, corRoda: '#3a3c3d', cor: '#2f6f8f', molas: 'heli', preco: 45000,
    desc: 'O formiguinha: leve, curto e com dois eixos rígidos. Passa onde os grandes não cabem.',
    massa: 1090, entre: 2.25, bitola: 1.36, larg: 1.6, comp: 3.6, livre: 0.46, raio0: 0.37, mola: 24000, boca: 0.98,
    orig: { motor: 'm13a', cambio: 'r72', caixa: 'cxjim', dianteiro: 'ejim', traseiro: 'ejim', relacao: 4.09, pneu: 'at27', embreagem: 'emb0' },
    vao: { c: 50, max: 56, kg: 145, larg: 52, cambio: 84 }, semRel: 29, pneuMax: 33, capota: 'te3', tetos: ['te0', 'te3'],
  },
  {
    id: 'engesa', nome: 'Engesa 4', base: 'Engesa 4 (EE-12), GM 2.5', tipo: 'medio', carroceria: 'engesa', aro: 15, roda: { des: 'engesa', furos: 5, janelas: 8, tam: [0.06, 0.13], cubo: '#1b1b1a' }, corRoda: '#d8d6cc', cor: '#b98a3c', preco: 55000,
    desc: 'Nasceu para o Exército: chapa reta, chassi fechado e eixos que aguentam pneu grande sem reclamar. Falta motor, sobra ferro.',
    massa: 1580, entre: 2.34, bitola: 1.5, larg: 1.79, comp: 3.73, livre: 0.51, raio0: 0.4, mola: 34500, boca: 1.05,
    orig: { motor: 'gm151', cambio: 'clark260', caixa: 'dana20', dianteiro: 'eengesa', traseiro: 'eengesa', relacao: 4.56, pneu: 'at29', embreagem: 'emb0' },
    vao: { c: 86, max: 92, kg: 360, larg: 72, cambio: 120 }, semRel: 33, pneuMax: 38.5, monstro: 44, capota: 'te2', direto: { motor: ['gm250s', 'gm41', 'q20b'], cambio: ['clark240'], caixa: ['dana300'] },
  },
  {
    id: 'marrua', nome: 'Marruá', base: 'Agrale Marruá AM200, picape 2.8 turbo', tipo: 'longo', carroceria: 'marrua', aro: 16, roda: { des: 'marrua', furos: 8, janelas: 10, tam: [0.05, 0.075], cubo: '#1b1b1a' }, corRoda: '#5b6062', cor: '#efb40e', molas: 'mista', preco: 85000,
    desc: 'Filho do Engesa e soldado até hoje. Dana 60 atrás, primeira curtíssima e pneu 33 de fábrica. A picape mais bruta do Brasil: pesada, larga e comprida.',
    massa: 2280, entre: 2.9, bitola: 1.66, larg: 1.98, comp: 4.92, livre: 0.55, raio0: 0.42, mola: 50000, boca: 1.15,
    orig: { motor: 'mwm28e', cambio: 'eaton2305m', caixa: 'bw1354', dianteiro: 'dana44', traseiro: 'dana60', relacao: 4.56, pneu: 'at33', embreagem: 'emb0' },
    vao: { c: 76, max: 86, kg: 400, larg: 80, cambio: 140 }, semRel: 35, pneuMax: 38.5, monstro: 44, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['isf28', 'mwm28'], cambio: ['eaton2305c', 'eaton2405'] },
  },
  {
    id: 'f75', nome: 'F-75', base: 'Ford / Willys F-75 4x4, seis cilindros', tipo: 'classico', carroceria: 'f75', aro: 16, roda: { des: 'f75', furos: 5, janelas: 5, tam: [0.06, 0.18], cubo: '#1b1b1a' }, corRoda: '#a9aeb0', cor: '#2f6680', preco: 16000,
    desc: 'A picape da Rural. Comprida e estável na subida, mas a barriga raspa em topo de barranco e a traseira vazia patina.',
    massa: 1430, entre: 2.75, bitola: 1.45, larg: 1.83, comp: 4.59, livre: 0.48, raio0: 0.39, mola: 31500, boca: 1.05, cobicos: 1,
    orig: { motor: 'bf161', cambio: 't90l', caixa: 'dana18', dianteiro: 'dana27', traseiro: 'dana44', relacao: 4.88, pneu: 'mil28', embreagem: 'emb0' },
    vao: { c: 88, max: 96, kg: 340, larg: 74, cambio: 110 }, semRel: 32, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['ohc23'], cambio: ['clark260', 't90'] },
  },
  {
    id: 'hilux', nome: 'Hilux 98', base: 'Toyota Hilux SR5 cabine dupla 2.8 diesel 4x4, 1998', tipo: 'longo', carroceria: 'hilux', aro: 15, roda: { furos: 6, liga: 10, des: 'hilux', cubo: '#1b1c1d' }, corRoda: '#d6dadb', cor: '#1f3f47', preco: 42000, ifs: 1, rigido: 'etoy8',
    desc: 'Não anda, mas chega. Diesel aspirado que nunca reclama e cabine para cinco. A frente independente é macia na estrada e curta na valeta; dá para trocar pelo eixo rígido da Hilux antiga.',
    massa: 1685, entre: 2.855, bitola: 1.44, larg: 1.69, comp: 4.86, livre: 0.45, raio0: 0.37, mola: 37000, boca: 1.0,
    orig: { motor: 't3l', cambio: 'g52', caixa: 'vf1a', dianteiro: 'ifstoy', traseiro: 'etoy8', relacao: 4.56, pneu: 'at29', embreagem: 'emb0' },
    vao: { c: 70, max: 80, kg: 290, larg: 66, cambio: 95 }, semRel: 31, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['t5l'] },
  },
  {
    id: 'l200', nome: 'L200 Outdoor', base: 'Mitsubishi L200 Outdoor HPE 2.5 turbodiesel 4x4, 2007', tipo: 'longo', carroceria: 'l200', aro: 16, roda: { furos: 6, liga: 6, des: 'l200', calota: 1, cubo: '#8d9294' }, corRoda: '#c4c8c9', cor: '#1f2422', preco: 52000, ifs: 1,
    desc: 'Feita em Catalão, turbodiesel esperto e autoblocante atrás de fábrica. Sobra motor e falta curso na frente: a roda levanta cedo na valeta.',
    massa: 1830, entre: 2.96, bitola: 1.48, larg: 1.78, comp: 4.94, livre: 0.46, raio0: 0.38, mola: 40500, boca: 0.98,
    orig: { motor: '4d56', cambio: 'v5mt1', caixa: 'easysel', dianteiro: 'ifsmit', traseiro: 'emit9', relacao: 4.88, pneu: 'at30h', embreagem: 'emb0', bloqT: 'bl1' },
    vao: { c: 70, max: 78, kg: 300, larg: 66, cambio: 95 }, semRel: 32, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'],
  },
  {
    id: 'ranger', nome: 'Ranger 3.2', base: 'Ford Ranger Limited 3.2 cabine dupla 4x4 automática, 2017', tipo: 'longo', carroceria: 'ranger', aro: 18, roda: { furos: 6, liga: 6, des: 'ranger', calota: 1, cubo: '#1d1f20' }, corRoda: '#cfd3d4', cor: '#535b61', molas: 'mista', preco: 110000, ifs: 1,
    desc: 'Cinco cilindros, 47,9 kgfm e bloqueio atrás de fábrica. O automático arranca macio no barro. Pesa mais de duas toneladas e é comprida: olho na barriga.',
    massa: 2161, entre: 3.22, bitola: 1.56, larg: 1.86, comp: 5.35, livre: 0.48, raio0: 0.387, mola: 47500, boca: 1.12,
    orig: { motor: 'p5at', cambio: '6r80', caixa: 'bw447', dianteiro: 'dana44i', traseiro: 'ford88', relacao: 3.73, pneu: 'at31g', embreagem: 'emb0', bloqT: 'bl5' },
    vao: { c: 84, max: 92, kg: 340, larg: 72, cambio: 130 }, semRel: 33, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { cambio: ['mt82'], motor: ['ngd30'] },
  },
  {
    id: 'ranger30', nome: 'Ranger 3.0', base: 'Ford Ranger XLT 3.0 Power Stroke cabine dupla 4x4, 2011', tipo: 'longo', carroceria: 'ranger30', aro: 16, roda: { furos: 5, liga: 5, des: 'ranger30', cubo: '#aeb3b5' }, corRoda: '#b4b9bb', cor: '#a5281e', preco: 50000, ifs: 1,
    desc: 'O mesmo motor MWM e o mesmo câmbio do Troller 3.0, numa picape de trabalho. Custo-benefício imbatível: só cuida do diferencial da frente.',
    massa: 1930, entre: 3.198, bitola: 1.49, larg: 1.79, comp: 5.13, livre: 0.46, raio0: 0.375, mola: 42500, boca: 1.02,
    orig: { motor: 'ngd30', cambio: 'eaton2405', caixa: 'bw1354', dianteiro: 'dana35i', traseiro: 'dana44', relacao: 4.09, pneu: 'at29r', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 76, max: 84, kg: 320, larg: 72, cambio: 110 }, semRel: 33, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['mwm28'] },
  },
  {
    id: 's10v', nome: 'S10 2.8 MWM', base: 'Chevrolet S10 Executive 2.8 turbodiesel cabine dupla 4x4, 2011', tipo: 'longo', carroceria: 's10v', aro: 16, roda: { furos: 6, liga: 5, des: 's10v', calota: 1, cubo: '#9fa4a6' }, corRoda: '#bfc4c6', cor: '#f0eee6', preco: 56000, ifs: 1,
    desc: 'A última S10 quadradinha, com o MWM que toda oficina do interior conhece. Mansa de dirigir e barata de manter. A coroa da frente é pequena: pé leve na pedra.',
    massa: 1860, entre: 3.122, bitola: 1.46, larg: 1.74, comp: 5.27, livre: 0.45, raio0: 0.368, mola: 41000, boca: 0.98,
    orig: { motor: 'mwm28e', cambio: 'eaton2405', caixa: 'bw447', dianteiro: 'aam725', traseiro: 'dana44', relacao: 4.27, pneu: 'at29s', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 74, max: 82, kg: 300, larg: 70, cambio: 105 }, semRel: 32, pneuMax: 33, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['mwm28'], caixa: ['bw1354'] },
  },
  {
    id: 's10n', nome: 'S10 High Country', base: 'Chevrolet S10 High Country 2.8 Duramax 4x4 automática, 2020', tipo: 'longo', carroceria: 's10n', aro: 18, roda: { furos: 6, liga: 6, des: 's10n', calota: 1, cubo: '#1b1d1e' }, corRoda: '#d0d3d3', cor: '#7d1614', molas: 'mista', preco: 130000, ifs: 1,
    desc: 'O maior torque da turma: 51 kgfm num automático de seis marchas. Força sobra; o que falta é diferencial na frente para aguentar pneu grande.',
    massa: 2094, entre: 3.096, bitola: 1.57, larg: 1.87, comp: 5.36, livre: 0.475, raio0: 0.387, mola: 46000, boca: 1.05,
    orig: { motor: 'dura28', cambio: '6l50', caixa: 'bw4484', dianteiro: 'aam725', traseiro: 'aam86', relacao: 3.42, pneu: 'at31g', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 76, max: 86, kg: 320, larg: 72, cambio: 125 }, semRel: 33, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'],
  },
  {
    id: 'hilux30', nome: 'Hilux 3.0 SRV', base: 'Toyota Hilux SRV 3.0 D-4D cabine dupla 4x4 automática, 2015', tipo: 'longo', carroceria: 'hilux30', aro: 17, roda: { furos: 6, liga: 6, des: 'hilux30', calota: 1, cubo: '#a7acae' }, corRoda: '#c4c9cb', cor: '#f0eee6', molas: 'mista', preco: 98000, ifs: 1,
    desc: 'Torque cheio já a 1.400 giros: anda devagar no barro sem reclamar. É a que mais segura preço, porque é a que menos quebra.',
    massa: 1965, entre: 3.085, bitola: 1.54, larg: 1.84, comp: 5.26, livre: 0.475, raio0: 0.389, mola: 43500, boca: 1.08,
    orig: { motor: '1kd', cambio: 'a750f', caixa: 'vf2a', dianteiro: 'ifstoy', traseiro: 'etoy82', relacao: 3.73, pneu: 'at31h', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 76, max: 84, kg: 300, larg: 70, cambio: 115 }, semRel: 33, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { cambio: ['r151f'], motor: ['t5l'] },
  },
  {
    id: 'triton', nome: 'L200 Triton', base: 'Mitsubishi L200 Triton HPE 3.2 cabine dupla 4x4 automática, 2012', tipo: 'longo', carroceria: 'triton', aro: 16, roda: { furos: 6, liga: 6, des: 'triton', calota: 1, cubo: '#a7acae' }, corRoda: '#c4c9cb', cor: '#a5281e', molas: 'mista', preco: 72000, ifs: 1,
    desc: 'Motor grande de Pajero e eixo de trás que não quebra. O automático tem só quatro marchas e a reduzida é longa: na subida lenta ela sente.',
    massa: 1975, entre: 3.0, bitola: 1.52, larg: 1.8, comp: 5.04, livre: 0.465, raio0: 0.389, mola: 43500, boca: 1.02,
    orig: { motor: '4m41', cambio: 'v4a5a', caixa: 'easy32', dianteiro: 'ifsmit', traseiro: 'emit95', relacao: 3.92, pneu: 'at31t', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 80, max: 88, kg: 310, larg: 70, cambio: 110 }, semRel: 33, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { cambio: ['v5m31'], motor: ['4d56'] },
  },
  {
    id: 'tritonS', nome: 'L200 Savana', base: 'Mitsubishi L200 Triton Savana 2.4 4x4 automática, linha 2024', tipo: 'longo', carroceria: 'tritonS', aro: 17, roda: { furos: 6, liga: 6, des: 'savana', cubo: '#1a1c1d' }, corRoda: '#1b1d1e', cor: '#ffb200', molas: 'mista', preco: 160000, ifs: 1,
    desc: 'A Triton que já sai da loja vestida para a lama: snorkel, plataforma no teto, roda de aço e plástico fosco onde o galho raspa. Super Select e bloqueio total atrás de fábrica.',
    massa: 1980, entre: 3.0, bitola: 1.52, larg: 1.82, comp: 5.28, livre: 0.483, raio0: 0.395, mola: 43500, boca: 1.02,
    orig: { motor: '4n15', cambio: 'v6awh', caixa: 'ss2', dianteiro: 'ifsmit', traseiro: 'emit95', relacao: 3.69, pneu: 'at31s', bloqT: 'bl5', embreagem: 'emb0', snorkel: 'sn1' },
    vao: { c: 78, max: 86, kg: 300, larg: 70, cambio: 115 }, semRel: 33, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['4m41'] },
  },
  {
    id: 'frontier40', nome: 'Frontier Attack', base: 'Nissan Frontier SV Attack 2.5 cabine dupla 4x4 automática, 2014', tipo: 'longo', carroceria: 'frontier40', aro: 16, roda: { furos: 6, liga: 6, des: 'frontier40', calota: 1, cubo: '#2c2e2f' }, corRoda: '#83898c', cor: '#e0b52c', molas: 'mista', preco: 68000, ifs: 1,
    desc: 'Chassi todo fechado, 190 cavalos e reduzida curta. A quadradona aguenta pancada; o calcanhar é o diferencial da frente, de alumínio e pequeno.',
    massa: 2005, entre: 3.2, bitola: 1.57, larg: 1.85, comp: 5.23, livre: 0.465, raio0: 0.382, mola: 44000, boca: 1.02,
    orig: { motor: 'yd25', cambio: 're5r05', caixa: 'tx15b', dianteiro: 'r180', traseiro: 'm226', relacao: 3.69, pneu: 'at30h', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 76, max: 84, kg: 310, larg: 72, cambio: 115 }, semRel: 33, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { cambio: ['fs6r31'] },
  },
  {
    id: 'frontier23', nome: 'Frontier Biturbo', base: 'Nissan Frontier LE 2.3 biturbo cabine dupla 4x4 automática, 2019', tipo: 'longo', carroceria: 'frontier23', aro: 18, roda: { furos: 6, liga: 5, des: 'frontier23', calota: 1, cubo: '#1d1f21' }, corRoda: '#cfd3d4', cor: '#6d3b2a', molas: 'heli', preco: 140000, ifs: 1,
    desc: 'Duas turbinas em fila, sete marchas e mola helicoidal nas quatro rodas: a única picape da turma que assenta a traseira no chão como jipe.',
    massa: 2085, entre: 3.15, bitola: 1.57, larg: 1.85, comp: 5.26, livre: 0.48, raio0: 0.381, mola: 45000, boca: 1.02,
    orig: { motor: 'ys23', cambio: 're7r01', caixa: 'tx15c', dianteiro: 'r180', traseiro: 'm226', relacao: 3.54, pneu: 'at30g', embreagem: 'emb0' },
    vao: { c: 76, max: 84, kg: 310, larg: 72, cambio: 120 }, semRel: 33, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'],
  },
  {
    id: 'troller30', nome: 'Troller T4 3.0', base: 'Troller T4 3.0 NGD, 2006 a 2012', tipo: 'medio', carroceria: 'troller30', aro: 15, roda: { furos: 6, liga: 5, des: 'troller' }, corRoda: '#c9ccce', cor: '#e8a01c', molas: 'heli', preco: 78000,
    desc: 'O T4 com motor eletrônico: mais força na mesma fibra que não enferruja. Dana 44 nas duas pontas, pronto para pneu grande.',
    massa: 1850, entre: 2.415, bitola: 1.55, larg: 1.84, comp: 3.95, livre: 0.5, raio0: 0.41, mola: 39500, boca: 1.05,
    orig: { motor: 'ngd30', cambio: 'eaton2405', caixa: 'bw1354', dianteiro: 'dana44', traseiro: 'dana44', relacao: 4.09, pneu: 'at30', embreagem: 'emb0' },
    vao: { c: 74, max: 82, kg: 345, larg: 75, cambio: 120 }, semRel: 33, pneuMax: 38.5, monstro: 44, capota: 'te3', direto: { motor: ['mwm28'] },
  },
  {
    id: 'troller32', nome: 'Troller T4 3.2', base: 'Troller T4 3.2 cinco cilindros, 2015 a 2021', tipo: 'longo', carroceria: 'troller32', aro: 17, roda: { furos: 6, liga: 6, des: 'troller32', calota: 1, cubo: '#3a3d3f' }, corRoda: '#6c7174', cor: '#e8e8e2', molas: 'heli', preco: 120000,
    desc: 'O último Troller: cinco cilindros, seis marchas, dois Dana 44 e pneu 32 de fábrica. Sai da loja pronto para a trilha.',
    massa: 2140, entre: 2.585, bitola: 1.65, larg: 1.98, comp: 4.1, livre: 0.51, raio0: 0.408, mola: 46000, boca: 1.08,
    orig: { motor: 'p5at', cambio: 'mt82', caixa: 'bw447', dianteiro: 'dana44', traseiro: 'dana44', relacao: 3.73, pneu: 'at32t', embreagem: 'emb0' },
    vao: { c: 80, max: 88, kg: 330, larg: 75, cambio: 125 }, semRel: 35, pneuMax: 37, capota: 'te3', tetos: ['te0', 'te3'],
  },
  {
    id: 'tr4', nome: 'Pajero TR4', base: 'Mitsubishi Pajero TR4 2.0 16V 4x4, 2010', tipo: 'medio', carroceria: 'tr4', aro: 16, roda: { furos: 5, liga: 5, des: 'tr4', calota: 1, cubo: '#9da2a4' }, corRoda: '#b9bec0', cor: '#1f4f8f', molas: 'heli', preco: 34000, ifs: 1,
    desc: 'Pequeno, leve e fácil de levar. A tração Super Select ajuda muito, mas a reduzida é longa e o 2.0 só acorda no giro alto.',
    massa: 1360, entre: 2.45, bitola: 1.435, larg: 1.68, comp: 4.06, livre: 0.45, raio0: 0.361, mola: 30000, boca: 0.95,
    orig: { motor: '4g94', cambio: 'r5m21', caixa: 'ss4i', dianteiro: 'ifsmit7', traseiro: 'emit8', relacao: 4.64, pneu: 'at28t', embreagem: 'emb0', bloqT: 'bl1' },
    vao: { c: 62, max: 70, kg: 200, larg: 66, cambio: 95 }, semRel: 30, pneuMax: 31, capota: 'te3', tetos: ['te0', 'te3'],
  },
  {
    id: 'carajas', nome: 'Gurgel Carajás', base: 'Gurgel Carajás 1.8, tração traseira com Selectraction, 1988', tipo: 'medio', carroceria: 'carajas', aro: 15, roda: { furos: 5, liga: 8, des: 'carajas' }, corRoda: '#d9dcdc', cor: '#b9bcc2', molas: 'heli', preco: 17000, ifs: 1, tras: 1,
    desc: 'Brasileiro de fibra, leve e só com tração atrás. Uma alavanca freia a roda que patina e joga a força na outra. Embalo e jeito valem mais que motor.',
    massa: 1130, entre: 2.55, bitola: 1.4, larg: 1.77, comp: 4.19, livre: 0.47, raio0: 0.352, mola: 25000, boca: 0.95,
    orig: { motor: 'ap18', cambio: 'tork5', caixa: 'semcx', dianteiro: 'evw', traseiro: 'tvw', relacao: 4.11, pneu: 'at28g', embreagem: 'emb0', bloqT: 'bl6' },
    vao: { c: 58, max: 64, kg: 150, larg: 60, cambio: 80 }, semRel: 30, pneuMax: 31, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['ap20'] },
  },
  // ---- caminhonetes pesadas. gr: não troca peça com jipe pequeno nem com caminhão de aro 20 (gr: 2 aceita o pneu dele com roda sob medida)
  {
    id: 'f4000', nome: 'F-4000', base: 'Ford F-4000 4x4, Cummins 3.9 e carroceria de alumínio', tipo: 'longo', carroceria: 'f4000', aro: 17.5, roda: { des: 'f4000', furos: 8, janelas: 8, tam: [0.05, 0.1] }, corRoda: '#3b3d3e', cor: '#aeb0a8', preco: 95000, gr: 2,
    desc: 'O caminhãozinho que socorre todo mundo. Primeira de trator e Dana 80 atrás; o rodado duplo é ótimo de carga e péssimo de barro.',
    massa: 3260, entre: 3.33, bitola: 1.68, larg: 2.13, comp: 5.5, livre: 0.53, raio0: 0.3835, mola: 71000, boca: 0.95, alto: 0.1, esterco: 1.15, teto: 0.3, olho: [0.82, 0.45], folgaR: 0.043,
    orig: { motor: 'c4btaa', cambio: 'fs4205', caixa: 'bw1356', dianteiro: 'dana60', traseiro: 'dana80', relacao: 4.88, pneu: 'com30', embreagem: 'emb0' },
    vao: { c: 92, max: 104, kg: 470, larg: 84, cambio: 160 }, semRel: 38.5, pneuMax: 38.5, pneuCorte: 42, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['isf28', 'cum4bt'], cambio: ['eaton4405'] },
  },
  {
    id: 'f250', nome: 'F-250', base: 'Ford F-250 XLT 4x4 cabine simples, Cummins MaxPower, 2009', tipo: 'longo', carroceria: 'f250', aro: 16, roda: { furos: 8, liga: 8, des: 'f250', calota: 1, cubo: '#232526' }, corRoda: '#2b2d2e', cor: '#b9bec1', molas: 'mista', preco: 118000, gr: 1,
    desc: '203 cavalos em quatro cilindros de caminhão e dois eixos rígidos de Dana. Anda como picape e puxa como trator; na trilha estreita o tamanho cobra.',
    massa: 2900, entre: 3.48, bitola: 1.72, larg: 2.03, comp: 5.8, livre: 0.52, raio0: 0.4013, mola: 63500, boca: 1.0, alto: 0.05, esterco: 1.16, teto: 0.15, olho: [0.77, 0.58], folgaR: 0.012,
    orig: { motor: 'isbe39', cambio: 'zf420', caixa: 'bw1356', dianteiro: 'dana60', traseiro: 'dana70', relacao: 3.73, pneu: 'at31f', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 90, max: 102, kg: 460, larg: 84, cambio: 155 }, semRel: 37, pneuMax: 37, monstro: 46, pneuCorte: 42, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['c4btaa'], cambio: ['fs4205'], traseiro: ['dana80'] },
  },
  {
    id: 'marrua300', nome: 'Marruá AM300', base: 'Agrale Marruá AM300 cabine dupla, MWM 4.8, versão de expedição', tipo: 'longo', carroceria: 'marrua300', aro: 16, roda: { des: 'marrua', furos: 8, janelas: 10, tam: [0.05, 0.075], cubo: '#1b1b1a' }, corRoda: '#2c2e2f', cor: '#4a5336', preco: 165000, gr: 2,
    desc: 'O irmão maior do Marruá: Dana 60 na frente, Dana 70 atrás e primeira que sobe parede. Quatro portas, baú e bagageiro para atravessar o Brasil.',
    massa: 3180, entre: 3.35, bitola: 1.8, larg: 2.13, comp: 5.33, livre: 0.58, raio0: 0.42, mola: 69500, boca: 1.15, alto: 0.12, esterco: 1.15, teto: 0.35, olho: [0.76, 0.5], folgaR: 0.014,
    orig: { motor: 'mwm412', cambio: 'fs4205', caixa: 'bw1356', dianteiro: 'dana60', traseiro: 'dana70', relacao: 4.88, pneu: 'at33', embreagem: 'emb0', snorkel: 'sn1' },
    vao: { c: 92, max: 102, kg: 470, larg: 84, cambio: 160 }, semRel: 38.5, pneuMax: 38.5, pneuCorte: 42, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['isf28'], cambio: ['eaton4405'] },
  },
  {
    id: 'ram2500', nome: 'Ram 2500', base: 'Ram 2500 Laramie 6.7 cabine dupla 4x4, 2016', tipo: 'longo', carroceria: 'ram2500', aro: 18, roda: { furos: 8, liga: 8, des: 'ram', calota: 1, cubo: '#1d1f20' }, corRoda: '#26282a', cor: '#8f9395', molas: 'heli', preco: 290000, gr: 1,
    desc: 'Seis cilindros Cummins e 104 quilos de torque: não existe subida, existe tração. Mas são seis metros e três toneladas e meia para manobrar no mato.',
    massa: 3480, entre: 3.797, bitola: 1.74, larg: 2.01, comp: 6.07, livre: 0.53, raio0: 0.4216, mola: 76000, boca: 0.98, alto: 0.05, esterco: 1.24, teto: 0.18, olho: [0.76, 0.74], folgaR: 0.012,
    orig: { motor: 'isb67', cambio: 'rfe68', caixa: 'nv271', dianteiro: 'aam925', traseiro: 'aam115', relacao: 3.73, pneu: 'at33r', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 112, max: 118, kg: 540, larg: 84, cambio: 190 }, semRel: 37, pneuMax: 37, monstro: 46, pneuCorte: 40, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['isb59'], cambio: ['re48'] },
  },
  {
    id: 'daily', nome: 'Iveco Daily 4x4', base: 'Iveco Daily 55S17W 4x4, cabine simples e carroceria de alumínio, 2016', tipo: 'longo', carroceria: 'daily', aro: 17.5, roda: { des: 'daily', furos: 6, janelas: 10, tam: [0.05, 0.075] }, corRoda: '#b4b8ba', cor: '#dfe2e2', preco: 260000, gr: 2,
    desc: 'Super-reduzida e bloqueio nas duas pontas, tudo de fábrica. O pneu original é misto, de estrada: para o barro pesado, o 36 militar é a primeira compra. Quem atravessa o mundo monta a casa em cima dela; na trilha apertada, cuidado com a altura.',
    massa: 3330, entre: 3.05, bitola: 1.749, larg: 2.05, comp: 5.55, livre: 0.587, raio0: 0.4255, mola: 74000, boca: 1.017, alto: 0.193, esterco: 1.13, teto: 0.68, olho: [1.12, 0.62], folgaR: 0.047,
    orig: { motor: 'f1c', cambio: 'zf6s400', caixa: 'bremach', dianteiro: 'carraro', traseiro: 'carraro', relacao: 4.88, pneu: 'com33', bloqD: 'bl5', bloqT: 'bl5', embreagem: 'emb0', snorkel: 'sn1' },
    vao: { c: 84, max: 94, kg: 420, larg: 78, cambio: 150 }, semRel: 38.5, pneuMax: 38.5, pneuCorte: 40, capota: 'te3', tetos: ['te0', 'te3'], direto: {},
  },
  {
    id: 'c303', nome: 'Volvo C303', base: 'Volvo C303 (TGB 11) do exército sueco, 1977', tipo: 'longo', carroceria: 'c303', aro: 16, roda: { des: 'c303', furos: 8, janelas: 8, tam: [0.05, 0.075] }, corRoda: '#4a5340', cor: '#56614a', preco: 145000,
    desc: 'O furgão que ganhou fama nos protótipos: eixo pórtico, bloqueio a vácuo nas duas pontas e só 2.250 kg. O motor a gasolina é fraco; o resto é covardia.',
    massa: 2250, entre: 2.3, bitola: 1.56, larg: 1.93, comp: 4.35, livre: 0.66, raio0: 0.4407, mola: 49500, boca: 0.98, alto: 0.12, esterco: 1.02, teto: 0.54, olho: [0.93, 1.08], folgaR: 0.052,
    orig: { motor: 'b30', cambio: 'zfs418', caixa: 'fd51', dianteiro: 'portalv', traseiro: 'portalv', relacao: 5.99, pneu: 'ps22-347', bloqD: 'bl8', bloqT: 'bl8', embreagem: 'emb0' },
    vao: { c: 84, max: 94, kg: 340, larg: 78, cambio: 105 }, semRel: 40, pneuMax: 40, pneuCorte: 42, capota: 'te3', tetos: ['te0', 'te3'], direto: {},
  },
  // ---- caminhões 4x4. cam: peça de caminhão, aro 20. unimog: câmbio, caixa e eixos são um conjunto só.
  // alto: quanto o centro de massa sobe além do de um jipe; teto: quanto a cabine passa; folgaR: folga a mais na caixa de roda (m)
  {
    id: 'u406', nome: 'Unimog 406', base: 'Mercedes-Benz Unimog 406, cabine fechada e carroceria de madeira, 1970', tipo: 'longo', carroceria: 'u406', aro: 20, roda: { des: 'unimog', furos: 6, janelas: 8, tam: [0.05, 0.1] }, corRoda: '#c9c4b4', cor: '#5d6b3a', molas: 'heli', preco: 230000, cam: 1, unimog: 1,
    desc: 'O Unimog clássico: eixo acima da roda, bloqueio nas duas pontas e cascata que anda mais devagar que gente a pé. Não corre; também não para.',
    massa: 3350, entre: 2.38, bitola: 1.6, larg: 2.0, comp: 4.1, livre: 0.74, raio0: 0.4635, mola: 74000, boca: 1.05, alto: 0.12, esterco: 1.05, teto: 0.35, folgaR: 0.062,
    orig: { motor: 'om352u', cambio: 'ug227', caixa: 'cxu406', dianteiro: 'portal406', traseiro: 'portal406', relacao: 6.53, pneu: 'mpt04-365', embreagem: 'emb0', bloqD: 'bl7', bloqT: 'bl7', guincho: 'gu3', snorkel: 'sn1' },
    vao: { c: 104, max: 110, kg: 480, larg: 80, cambio: 180 }, semRel: 44, pneuMax: 44, pneuCorte: 44, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['om352'] },
  },
  {
    id: 'u1300', nome: 'Unimog U1300L', base: 'Mercedes-Benz Unimog U1300L (série 435) com casa de expedição, 1982', tipo: 'longo', carroceria: 'u1300', aro: 20, roda: { des: 'unimog2', furos: 6, janelas: 8, tam: [0.05, 0.1] }, corRoda: '#d6d2c4', cor: '#c4a878', molas: 'heli', preco: 420000, cam: 1, unimog: 1,
    desc: 'Casa nas costas e pórtico embaixo: cruza rio de 1,20 m e atravessa continente. Alto e pesado, pede calma na inclinação.',
    massa: 4650, entre: 3.25, bitola: 1.86, larg: 2.3, comp: 5.54, livre: 0.82, raio0: 0.4915, mola: 102000, boca: 1.25, alto: 0.27, esterco: 1.22, teto: 0.85, folgaR: 0.095,
    orig: { motor: 'om352', cambio: 'ug340', caixa: 'cxu435', dianteiro: 'portal435', traseiro: 'portal435', relacao: 6.53, pneu: 'mpt04-387', embreagem: 'emb0', bloqD: 'bl7', bloqT: 'bl7', guincho: 'gu3', snorkel: 'sn1' },
    vao: { c: 106, max: 114, kg: 520, larg: 84, cambio: 200 }, semRel: 46, pneuMax: 48, pneuCorte: 48, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['om352a', 'om366a'], caixa: ['cxu435s'] },
  },
  {
    id: 'la1113', nome: 'Mercedes LA-1113', base: 'Mercedes-Benz LA-1113 4x4, carroceria curta de madeira, 1975', tipo: 'longo', carroceria: 'la1113', aro: 20, roda: { des: 'mb1113', furos: 8, janelas: 8, tam: [0.06, 0.13] }, corRoda: '#b9b7ad', cor: '#2f6f8f', preco: 125000, cam: 1,
    desc: 'O bicudo que construiu estrada no Brasil, na versão com tração nas quatro. Ferro de sobra e peça em qualquer cidade, mas a bola do diferencial raspa.',
    massa: 4400, entre: 3.6, bitola: 1.8, larg: 2.38, comp: 6.45, livre: 0.8, raio0: 0.509, mola: 98000, boca: 0.95, alto: 0.17, esterco: 1.22, teto: 0.6, folgaR: 0.052,
    orig: { motor: 'om352', cambio: 'g340', caixa: 'vg500', dianteiro: 'eal3', traseiro: 'ehl4', relacao: 4.88, pneu: 'borr-401', embreagem: 'emb0', guincho: 'gu3', snorkel: 'sn1' },
    vao: { c: 110, max: 118, kg: 540, larg: 90, cambio: 220 }, semRel: 44, pneuMax: 46.5, pneuCorte: 46.5, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['om352a', 'om366a'] },
  },
  {
    id: 'ee15', nome: 'Engesa EE-15', base: 'Engesa EE-15 4x4, caminhão militar de 1,5 tonelada, 1984', tipo: 'longo', carroceria: 'ee15', aro: 20, roda: { des: 'engpes', furos: 8, janelas: 8, tam: [0.06, 0.12] }, corRoda: '#4d5636', cor: '#5d6b3a', preco: 185000, cam: 1,
    desc: 'O irmão grande do Engesa 4, feito em São José dos Campos para o Exército. Eixo de blindado, diferencial de trás que trava sozinho e lona na carroceria.',
    massa: 4200, entre: 3.3, bitola: 1.8, larg: 2.26, comp: 5.45, livre: 0.8, raio0: 0.509, mola: 94000, boca: 1.05, alto: 0.15, esterco: 1.2, teto: 0.55, folgaR: 0.052,
    orig: { motor: 'om352', cambio: 'cl390', caixa: 'et2', dianteiro: 'ee15', traseiro: 'ee15', relacao: 6.14, pneu: 'ps22-401', embreagem: 'emb0', bloqT: 'bl3', guincho: 'gu3', snorkel: 'sn1' },
    vao: { c: 108, max: 116, kg: 520, larg: 86, cambio: 210 }, semRel: 44, pneuMax: 46.5, pneuCorte: 46.5, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['om352a', 'om366a'] },
  },
  // ---- só por resgate: não se compra. Ficam abandonados numa trilha (resgate.t) e a reforma é por etapas (resgate.obra)
  //   jeito: 'cambao' = sai puxado; 'roda' = pesado demais, sai rodando do jeito que está. crua: o que estava montado nele no mato
  //   obra: [id, nome, o que é, custo, { dias: de oficina, depois: etapa que vem antes, poe: peças de orig que entram, forca / freio: quanto sobra enquanto não faz }]
  {
    id: 'tatra805', nome: 'Tatra 805', base: 'Tatra 805 4x4 tchecoslovaco, carroceria aberta de madeira, 1956', tipo: 'longo', carroceria: 'tatra805', aro: 16, roda: { des: 'c303', furos: 8, janelas: 8, tam: [0.05, 0.075] }, corRoda: '#4d5a3f', cor: '#5b6b45', preco: 85000, tubo: 1,
    desc: 'Cara de sapo, tubo central no lugar do chassi e um V8 a ar do tamanho de uma mala. Leve, estreito e com pórtico nas quatro: anda devagar e não para.',
    massa: 2720, entre: 2.7, bitola: 1.6, larg: 2, comp: 4.72, livre: 0.72, raio0: 0.4724, mola: 58000, boca: 0.95, alto: 0.14, esterco: 1.08, teto: 0.55, olho: [0.98, 2.08], folgaR: 0.05,
    orig: { motor: 't603a', cambio: 'tat4', caixa: 'cxtatra', dianteiro: 'tat805', traseiro: 'tat805', relacao: 7.17, pneu: 'tat37', embreagem: 'emb0', bloqD: 'bl5', bloqT: 'bl5' },
    vao: { c: 64, max: 78, kg: 260, larg: 80, cambio: 90 }, semRel: 40, pneuMax: 40, pneuCorte: 40, capota: 'te3', tetos: ['te0', 'te3'], direto: {},
    resgate: { t: 'tijucas', preco: 30000, jeito: 'cambao', onde: 'Veio com uma família tcheca, puxou pinheiro a vida toda e parou no mato faz trinta anos.', crua: { bloqD: 'bl0', bloqT: 'bl0', cor: '#5b6b45' }, obra: [
      ['motor', 'Motor V8 a ar', 'Oito panelinhas, cada uma com a sua aleta', 23000, { dias: 4 }], ['freios', 'Freios e bloqueios', 'Cilindros, lonas e os dois bloqueios de volta', 14000, { dias: 2, poe: ['bloqD', 'bloqT'], freio: 0.6 }],
      ['lataria', 'Cabine', 'Solda na chapa redonda e primer', 17000, { dias: 4 }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher', 10000, { dias: 2, depois: 'lataria' }], ['interior', 'Carroceria e bancos', 'Tábua nova na caçamba aberta e estofado', 11000, { dias: 2 }]] },
  },
  {
    id: 'brucutu', nome: 'Brucutu', base: 'Iveco-Magirus 110-17 AW 4x4, 1989, refeito para atoleiro', tipo: 'longo', carroceria: 'brucutu', aro: 30, roda: { des: 'mb1113', furos: 10, janelas: 0, tam: [0.06, 0.1] }, corRoda: '#d9c58f', cor: '#e6e4dc', preco: 300000, cam: 1, olho: [1.9, 2.15],
    desc: 'Caminhão de frete da Transamazônica com pneu de trator. O motor é a ar: lama no radiador não existe, porque não existe radiador.',
    massa: 7300, entre: 3.6, bitola: 2.04, larg: 2.5, comp: 6.5, livre: 1.12, raio0: 0.7747, mola: 158000, boca: 1.5, alto: 0.2, esterco: 1.18, teto: 1.1, folgaR: 0.06,
    orig: { motor: 'bf6l913', cambio: 'zfs636', caixa: 'vg750', dianteiro: 'magirus', traseiro: 'magirus', relacao: 7.17, pneu: 'trator61', embreagem: 'emb0', bloqD: 'bl2', bloqT: 'bl2', guincho: 'gu9', snorkel: 'sn1', assoalho: 'as1' },
    vao: { c: 110, max: 118, kg: 620, larg: 92, cambio: 230 }, semRel: 62, pneuMax: 61, pneuCorte: 61, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['om366a'] },
    resgate: { t: 'medici', preco: 60000, jeito: 'roda', antes: 'Iveco-Magirus 110-17', onde: 'Caminhão de exército que virou frete e ficou na beira da Transamazônica.', crua: { pneu: 'xzl-43', bloqD: 'bl0', bloqT: 'bl2', guincho: 'gu0', snorkel: 'sn0', assoalho: 'as0', cor: '#5c6349', corRoda: '#5c6349' }, obra: [
      ['motor', 'Motor Deutz e freios', 'Retífica dos seis cilindros a ar, turbina e freio a ar', 56000, { dias: 5, freio: 0.55 }], ['eixos', 'Eixos e bloqueios', 'Cubos redutores refeitos e bloqueio na frente e atrás', 66000, { dias: 4, poe: ['bloqD', 'bloqT', 'assoalho'] }],
      ['lataria', 'Cabine', 'Solda, lanterna, primer e admissão no alto', 29000, { dias: 4, poe: ['snorkel'] }], ['frente', 'Frente de ferro e guincho de tambor', 'Para-choque de viga e o guincho puxado pelo câmbio', 41000, { dias: 3, poe: ['guincho'] }],
      ['pneu', 'Pneus de trator', 'Quatro 18.4-30, cubos deslocados e para-lama cortado', 74000, { dias: 1, depois: 'eixos', poe: ['pneu', 'corRoda'] }], ['prancha', 'Prancha de frete', 'Prancha de ferro com os tanques de mil litros', 16000, { dias: 2 }], ['pintura', 'Pintura e nome', 'Cabine branca com BRUCUTU na testa', 18000, { dias: 3, depois: 'lataria', poe: ['cor'] }]] },
  },
  {
    id: 'lmtv', nome: 'LMTV M1078', base: 'Stewart & Stevenson LMTV M1078 4x4 do exército americano, 1996', tipo: 'longo', carroceria: 'lmtv', aro: 20, roda: { des: 'mb1113', furos: 10, janelas: 8, tam: [0.05, 0.1] }, corRoda: '#5d6147', cor: '#6a6b4d', preco: 240000, cam: 1, olho: [1.7, 2.15],
    desc: 'Caterpillar de 275 cv, automático de sete marchas e 47 cm de vão livre. Não tem reduzida nem precisa: é pisar e deixar o conversor trabalhar.',
    massa: 7600, entre: 3.9, bitola: 2.06, larg: 2.44, comp: 6.43, livre: 0.98, raio0: 0.5893, mola: 164000, boca: 1.15, alto: 0.22, esterco: 1.2, teto: 0.85, folgaR: 0.05,
    orig: { motor: 'c7', cambio: 'md3070', caixa: 'cxallison', dianteiro: 'lmtv', traseiro: 'lmtv', relacao: 7.8, pneu: 'xzl-464', embreagem: 'emb0', bloqD: 'bl0', bloqT: 'bl1' },
    vao: { c: 112, max: 120, kg: 660, larg: 94, cambio: 300 }, semRel: 47, pneuMax: 47.5, pneuCorte: 47.5, capota: 'te3', tetos: ['te0', 'te3'], direto: {},
    resgate: { t: 'xapuri', preco: 70000, jeito: 'roda', onde: 'Sobrou de uma expedição americana na Amazônia: o câmbio foi embora e ninguém voltou para buscar.', crua: { bloqT: 'bl0', cor: '#6a6b4d' }, obra: [
      ['motor', 'Motor Caterpillar', 'Bomba, bicos e módulo eletrônico no lugar', 76000, { dias: 4 }], ['cambio', 'Câmbio Allison', 'Conversor e discos novos: hoje ele patina e não passa força', 58000, { dias: 5, forca: 0.68 }], ['freios', 'Freios a ar e diferencial', 'Compressor, cuícas e o autoblocante de trás', 32000, { dias: 2, poe: ['bloqT'], freio: 0.55 }],
      ['lataria', 'Cabine', 'Solda, lanterna e primer', 24000, { dias: 3 }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher', 14000, { dias: 2, depois: 'lataria' }], ['interior', 'Cabine por dentro', 'Bancos com ar, chicote elétrico e painel', 16000, { dias: 3 }]] },
  },
  {
    id: 'tatra813', nome: 'Tatra 813 Kolos', base: 'Tatra 813 8x8 Kolos tchecoslovaco, caminhão de reboque pesado, 1974', tipo: 'longo', carroceria: 'tatra813', aro: 20, roda: { des: 'mb1113', furos: 10, janelas: 8, tam: [0.05, 0.1] }, corRoda: '#5f684c', cor: '#66704f', preco: 330000, cam: 1, tubo: 1, olho: [3.35, 2.3],
    desc: 'V12 a ar de 17,6 litros e oito rodas presas num tubo só, cada uma subindo e descendo por conta própria. Passa vala que engoliria um jipe, mas precisa de espaço para virar.',
    massa: 14000, entre: 3.75, eixos: [2.7, 1.05, -1.15, -2.6], balanca: [0.14, 0.24], bitola: 2.02, larg: 2.5, comp: 8.8, livre: 0.86, raio0: 0.635, mola: 152000, boca: 1.4, alto: 0.3, esterco: 1.02, teto: 0.95, folgaR: 0.08,
    orig: { motor: 't930', cambio: 'tat10', caixa: 'cxt813', dianteiro: 'tat813', traseiro: 'tat813', relacao: 7.8, pneu: 'kolos50', embreagem: 'emb0', bloqD: 'bl5', bloqT: 'bl5', guincho: 'gu9', assoalho: 'as1' },
    vao: { c: 170, max: 176, kg: 1150, larg: 100, cambio: 420 }, semRel: 53, pneuMax: 53, pneuCorte: 53, capota: 'te3', tetos: ['te0', 'te3'], direto: {},
    resgate: { t: 'usina', preco: 110000, jeito: 'roda', onde: 'Veio para puxar transformador da usina. A obra acabou, a estrada fechou e ele ficou lá em cima.', crua: { bloqD: 'bl4', bloqT: 'bl4', guincho: 'gu0', assoalho: 'as0', cor: '#66704f' }, obra: [
      ['motor', 'Motor V12 a ar', 'Doze panelas, uma por uma, e as duas bombas injetoras', 128000, { dias: 8, forca: 0.7 }], ['eixos', 'Semieixos e bloqueios', 'Buchas, juntas e os quatro bloqueios, que a ferrugem travou ligados', 92000, { dias: 6, poe: ['bloqD', 'bloqT', 'assoalho'] }], ['freios', 'Freio a ar e calibragem', 'Compressor, cuícas e a calibragem central dos oito pneus', 58000, { dias: 3, freio: 0.55 }],
      ['lataria', 'Cabine de sete lugares', 'Quatro portas, assoalho novo e primer', 54000, { dias: 5 }], ['guincho', 'Guincho de 22 toneladas', 'Tambor, cabo e a tomada de força', 46000, { dias: 3, depois: 'motor', poe: ['guincho'] }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher', 26000, { dias: 4, depois: 'lataria' }], ['interior', 'Carroceria e cabine por dentro', 'Tábua, lona dobrada na lateral e sete bancos', 31000, { dias: 3 }]] },
  },
  {
    id: 'hemtt', nome: 'HEMTT M977', base: 'Oshkosh HEMTT M977 8x8 do exército americano, 1987', tipo: 'longo', carroceria: 'hemtt', aro: 20, roda: { des: 'mb1113', furos: 10, janelas: 8, tam: [0.05, 0.1] }, corRoda: '#565b41', cor: '#5c6247', preco: 470000, cam: 1, olho: [4.35, 2.2],
    desc: 'Dez metros, 450 cv e o motor atrás da cabine. Em linha reta nada segura; em curva fechada, quem segura é a trilha.',
    massa: 17800, entre: 5.334, eixos: [3.429, 1.905, -1.905, -3.429], balanca: [0.24, 0.24], radAtras: 1, bitola: 2.0, larg: 2.44, comp: 10.18, livre: 0.98, raio0: 0.6706, mola: 194000, boca: 1.45, alto: 0.34, esterco: 0.98, teto: 0.9, folgaR: 0.08,
    orig: { motor: 'd8v92', cambio: 'ht740', caixa: 'oshk2', dianteiro: 'oshk', traseiro: 'oshk', relacao: 5.57, pneu: 'xzl53', embreagem: 'emb0', bloqD: 'bl1', bloqT: 'bl2', guincho: 'gu7' },
    vao: { c: 146, max: 152, kg: 1180, larg: 100, cambio: 520 }, semRel: 53, pneuMax: 53, pneuCorte: 53, capota: 'te3', tetos: ['te0', 'te3'], direto: {},
    resgate: { t: 'alcantara', preco: 150000, jeito: 'roda', onde: 'Descarregou peça de foguete e nunca mais saiu. O guindaste ainda está com o gancho no ar.', crua: { bloqT: 'bl4', guincho: 'gu0', cor: '#5c6247' }, obra: [
      ['motor', 'Motor Detroit', 'Oito camisas, pistões, turbina e soprador', 176000, { dias: 7, forca: 0.76 }], ['cambio', 'Câmbio Allison e caixa', 'Conversor, discos e a caixa de duas velocidades', 118000, { dias: 6, forca: 0.93 }], ['eixos', 'Eixos e bloqueios', 'Balancim, coroas e o bloqueio de trás, que está travado de ferrugem', 104000, { dias: 6, poe: ['bloqT'] }], ['freios', 'Freio a ar', 'Compressor, secador e dezesseis lonas', 52000, { dias: 3, freio: 0.5 }],
      ['guindaste', 'Guindaste e guincho', 'Pistões do guindaste e o guincho hidráulico da frente', 72000, { dias: 4, depois: 'motor', poe: ['guincho'] }], ['lataria', 'Cabine', 'Rebite, chapa e primer', 46000, { dias: 4 }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher', 34000, { dias: 3, depois: 'lataria' }], ['interior', 'Cabine por dentro', 'Chicote de 24 volts, painel e bancos', 28000, { dias: 3 }]] },
  },
  // ---- utilitários clássicos e a gaiola
  {
    id: 'javali', nome: 'CBT Javali', base: 'CBT Javali 3.0 turbodiesel 4x4, 1992', tipo: 'medio', carroceria: 'javali', aro: 16, roda: { furos: 5, janelas: 6, tam: [0.03, 0.13], des: 'javali', cubo: '#8d8f8a' }, corRoda: '#dcd9cc', cor: '#7d2f22', preco: 36000,
    desc: 'Jipe feito por fábrica de trator em São Carlos. Três cilindros, primeira de 6,68 e eixo de Engesa: não corre nada, mas anda onde o motor nem percebe a subida.',
    massa: 1890, entre: 2.28, bitola: 1.42, larg: 1.76, comp: 3.78, livre: 0.5, raio0: 0.4, mola: 42000, boca: 1.05,
    orig: { motor: 'cbt301', cambio: 'clark2205', caixa: 'cxcbt', dianteiro: 'ecbt', traseiro: 'ecbt', relacao: 4.88, pneu: 'mil31', embreagem: 'emb0' },
    vao: { c: 72, max: 82, kg: 400, larg: 68, cambio: 78 }, semRel: 35, pneuMax: 37, pneuCorte: 40, capota: 'te3', direto: { motor: ['mwm229', 'q20b'], cambio: ['clark240'] },
  },
  {
    id: 'montez', nome: 'JPX Montez', base: 'JPX Montez 1.9 TD intercooler 4x4, 1998', tipo: 'leve', carroceria: 'montez', aro: 16, roda: { furos: 5, janelas: 12, tam: [0.05, 0.045], des: 'montez', cubo: '#3a3c3d' }, corRoda: '#c3c7c8', cor: '#cdc8b4', molas: 'heli', preco: 39000, ifs: 1,
    desc: 'O mineiro de alma francesa: roda independente nas quatro pontas, diferencial preso no chassi e bloqueio 100% por alavanca. O motor é pequeno, o vão livre não.',
    massa: 1480, entre: 2.25, bitola: 1.44, larg: 1.73, comp: 3.74, livre: 0.5, raio0: 0.3747, mola: 33000, boca: 0.98,
    orig: { motor: 'xud9', cambio: 'ba75', caixa: 'cxjpx', dianteiro: 'jpxd', traseiro: 'jpxt', relacao: 4.88, pneu: 'at29j', embreagem: 'emb0', bloqT: 'bl9' },
    vao: { c: 62, max: 72, kg: 230, larg: 64, cambio: 78 }, semRel: 32, pneuMax: 33, pneuCorte: 35, capota: 'te2', direto: { motor: ['ap20'] },
  },
  {
    id: 'cherokee', nome: 'Cherokee XJ', base: 'Jeep Cherokee Sport 4.0 4x4, 1998', tipo: 'medio', carroceria: 'cherokee', aro: 15, roda: { furos: 5, liga: 5, des: 'cherokee', calota: 1, cubo: '#a9aeb0' }, corRoda: '#c3c8ca', cor: '#e4e5e1', molas: 'mista', preco: 42000,
    desc: 'Seis cilindros que não morrem e eixo rígido nas duas pontas, num corpo leve de monobloco. De fábrica é baixa: raspa em tudo até levantar.',
    massa: 1525, entre: 2.576, bitola: 1.47, larg: 1.79, comp: 4.25, livre: 0.41, raio0: 0.3594, mola: 34000, boca: 0.86, teto: -0.08,
    orig: { motor: 'amc40', cambio: 'aw4', caixa: 'np231', dianteiro: 'dana30', traseiro: 'chr825', relacao: 3.54, pneu: 'at28c', embreagem: 'emb0' },
    vao: { c: 80, max: 86, kg: 300, larg: 66, cambio: 100 }, semRel: 31, pneuMax: 33, pneuCorte: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { cambio: ['ax15'], motor: ['gm41'] },
  },
  {
    id: 'f1000', nome: 'F-1000', base: 'Ford F-1000 Super Série Turbo 4x4 3.9, cabine simples, 1995', tipo: 'longo', carroceria: 'f1000', aro: 15, roda: { furos: 8, janelas: 10, tam: [0.06, 0.085], des: 'f1000', cubo: '#1c1e1f' }, corRoda: '#cfd4d5', faixa: 'fx6', corF: '#c4121a', cor: '#e8e7e1', preco: 68000, gr: 1,
    desc: 'A picape da roça: motor de trator turbinado, Dana 44 na frente, Dana 60 atrás e caçamba de verdade. Pede espaço para virar.',
    massa: 2280, entre: 3.1, bitola: 1.67, larg: 1.99, comp: 5.18, livre: 0.5, raio0: 0.4, mola: 50000, boca: 0.95, alto: 0.03, esterco: 1.1, teto: 0.1, olho: [0.75, 0.42],
    orig: { motor: 'mwm229t', cambio: 'clark2615o', caixa: 'bw1356', dianteiro: 'dana44hd', traseiro: 'dana60', relacao: 3.73, pneu: 'mis31', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 90, max: 104, kg: 480, larg: 84, cambio: 135 }, semRel: 34, pneuMax: 35, monstro: 44, pneuCorte: 38, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['mwm410', 'ford49', 'mwm229', 'c4btaa'], cambio: ['clark240', 'zf542', 'clark2615'] },
  },
  {
    id: 'd20', nome: 'D-20', base: 'Chevrolet D-20 Custom 4x4 cabine simples, Maxion S4T, 1994', tipo: 'longo', carroceria: 'd20', aro: 15, roda: { furos: 6, janelas: 8, tam: [0.026, 0.07], des: 'd20', cubo: '#3a3c3d' }, corRoda: '#adb1b2', cor: '#d9d9d3', preco: 65000, gr: 1,
    desc: 'A rival da F-1000. Mais macia e mais comprida, com o Maxion que sobe a serra carregado. A 4x4 é rara, e o câmbio de primeira curta salva na lama.',
    massa: 2240, entre: 3.226, bitola: 1.65, larg: 1.98, comp: 5.24, livre: 0.46, raio0: 0.3683, mola: 49000, boca: 0.92, alto: 0.02, esterco: 1.12, teto: 0.07, olho: [0.72, 0.44],
    orig: { motor: 's4t', cambio: 'zf542', caixa: 'bw1356', dianteiro: 'dana44hd', traseiro: 'dana60', relacao: 3.73, pneu: 'at29', bloqT: 'bl1', embreagem: 'emb0' },
    vao: { c: 90, max: 104, kg: 480, larg: 84, cambio: 135 }, semRel: 33, pneuMax: 35, monstro: 44, pneuCorte: 38, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['s4tp', 'q20b', 'gm41', 'gm250s'], cambio: ['clark2615o', 'clark240', 'clark2615'] },
  },
  // ---- pedidos depois: Rural, Bandeirante picape, Niva, Wrangler e Fusca Baja
  {
    id: 'rural', nome: 'Rural', base: 'Ford Rural Willys 4x4, 1972', tipo: 'classico', carroceria: 'rural', aro: 16, roda: { des: 'rural', furos: 5, janelas: 10, tam: [0.05, 0.09], cromada: 1, fendas: 16 }, corRoda: '#c3c7c8', cor: '#2f77b8', faixa: 'fx5', corF: '#e9e4d2', preco: 17000,
    desc: 'A mãe dos utilitários brasileiros: mecânica de F-75, espaço para a família inteira e duas cores na lataria. Comprida atrás, raspa na saída da valeta.',
    massa: 1570, entre: 2.654, bitola: 1.45, larg: 1.82, comp: 4.55, livre: 0.48, raio0: 0.39, mola: 33500, boca: 1.05, cobicos: 1,
    orig: { motor: 'bf161', cambio: 't90l', caixa: 'dana18', dianteiro: 'dana27', traseiro: 'dana44', relacao: 4.88, pneu: 'mil28', embreagem: 'emb0' },
    vao: { c: 88, max: 96, kg: 340, larg: 74, cambio: 110 }, semRel: 32, pneuMax: 35, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['ohc23'], cambio: ['clark260', 't90'] },
  },
  {
    id: 'bandpic', nome: 'Bandeirante picape', base: 'Toyota Bandeirante OJ55 LP-B, Mercedes OM-314, 1985', tipo: 'longo', carroceria: 'bandpic', aro: 16, roda: { des: 'bandeira', furos: 6, janelas: 6, tam: [0.045, 0.17], cubo: '#1b1b1a' }, corRoda: '#eceadf', cor: '#3f8fce', preco: 52000,
    desc: 'O Bandeirante de caçamba: motor de caminhão Mercedes, mil quilos de carga e nenhuma pressa. O entre-eixos comprido segura na subida e atrapalha na curva.',
    massa: 1960, entre: 2.95, bitola: 1.41, larg: 1.665, comp: 4.9, livre: 0.52, raio0: 0.43, mola: 44000, boca: 1.05,
    orig: { motor: 'om314', cambio: 'band4', caixa: 'cxband', dianteiro: 'eband', traseiro: 'eband', relacao: 4.11, pneu: 'mil31', embreagem: 'emb0', frente: 'fr1' },
    vao: { c: 88, max: 94, kg: 400, larg: 75, cambio: 130 }, semRel: 34, pneuMax: 38.5, monstro: 44, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['om324', 't14b', 'om364'], cambio: ['band5'] },
  },
  {
    id: 'niva', nome: 'Lada Niva', base: 'Lada Niva 1.6 4x4, 1991', tipo: 'leve', carroceria: 'niva', aro: 16, roda: { des: 'niva', furos: 5, janelas: 16, tam: [0.04, 0.04], calota: 1, cubo: '#cfd3d4' }, corRoda: '#c9cdce', cor: '#dfe1de', molas: 'heli', preco: 19000, ifs: 1,
    desc: 'O russo teimoso: leve, curtinho e com as quatro rodas puxando o tempo todo. Só não peça pressa: são 73 cavalos e contados.',
    massa: 1170, entre: 2.2, bitola: 1.415, larg: 1.68, comp: 3.72, livre: 0.46, raio0: 0.3454, mola: 27000, boca: 0.95,
    orig: { motor: 'vaz16', cambio: 'vaz5', caixa: 'cxniva', dianteiro: 'eivaz', traseiro: 'evaz', relacao: 4.11, pneu: 'at27n', embreagem: 'emb0' },
    vao: { c: 53, max: 60, kg: 170, larg: 60, cambio: 84 }, semRel: 29, pneuMax: 31, pneuCorte: 33, capota: 'te3', tetos: ['te0', 'te3'],
  },
  {
    id: 'rubicon', nome: 'Wrangler Rubicon', base: 'Jeep Wrangler Unlimited Rubicon 2.0 turbo, 2022', tipo: 'longo', carroceria: 'rubicon', aro: 17, roda: { furos: 5, liga: 5, des: 'rubicon', calota: 1, cubo: '#1b1c1d' }, corRoda: '#b4b8ba', cor: '#eceded', molas: 'heli', preco: 245000,
    desc: 'O rei da pedra: bloqueio nas duas pontas, reduzida de 4 para 1 e dois Dana 44, tudo de fábrica. Comprido e caro, e motor de alta não gosta de água.',
    massa: 2060, entre: 3.008, bitola: 1.6, larg: 1.88, comp: 4.785, livre: 0.53, raio0: 0.4077, mola: 45000, boca: 1.0,
    orig: { motor: 'gme20', cambio: 'zf850', caixa: 'rocktrac', dianteiro: 'dana44r', traseiro: 'dana44r', relacao: 4.11, pneu: 'at32r', embreagem: 'emb0', bloqD: 'bl5', bloqT: 'bl5' },
    vao: { c: 80, max: 88, kg: 330, larg: 78, cambio: 125 }, semRel: 35, pneuMax: 38.5, capota: 'te3', tetos: ['te0', 'te3'],
  },
  // atras: 1 = motor atrás do eixo traseiro. peso = quanto do carro fica em cima das rodas da frente
  {
    id: 'baja', nome: 'Fusca Baja', base: 'VW Fusca 1600 preparado no estilo Baja, 1976', tipo: 'classico', carroceria: 'baja', aro: 15, roda: { des: 'baja', furos: 5, janelas: 8, tam: [0.05, 0.1], cubo: '#1b1b1a' }, corRoda: '#b3682f', cor: '#d8452a', preco: 13000, ifs: 1, tras: 1, atras: 1, peso: 0.41,
    desc: 'Motor atrás, tração só atrás e quase nada de peso. Voa na areia e na terra batida; no barro fundo é embalo, coragem e sorte.',
    massa: 830, entre: 2.4, bitola: 1.42, larg: 1.68, comp: 3.7, livre: 0.48, raio0: 0.3747, mola: 19500, boca: 0.92,
    orig: { motor: 'vw16', cambio: 'tork4', caixa: 'semcx', dianteiro: 'evw', traseiro: 'tvw', relacao: 4.11, pneu: 'ag30', embreagem: 'emb0' },
    vao: { c: 50, max: 58, kg: 150, larg: 80, cambio: 60 }, semRel: 30, pneuMax: 31, molas: 'heli', capota: 'te3', tetos: ['te0', 'te3'], direto: { cambio: ['tork5'], motor: ['ap18', 'ap20'] },
  },
  // gaiola: 1 = não tem lataria. Aceita quase tudo, porque foi feita para ser cortada e soldada
  {
    id: 'gaiola', nome: 'Gaiola tubular', base: 'Gaiola tubular 4x4 artesanal, AP 2.0 turbo e Dana 60', tipo: 'medio', carroceria: 'gaiola', aro: 17, roda: { furos: 8, liga: 8 }, corRoda: '#c9cdce', cor: '#8b8f90', molas: 'heli', preco: 290000, gaiola: 1,
    desc: 'Só tubo, motor e roda. Passa onde nenhum jipe passa, mas é frágil: na pressa quebra semieixo, coilover e braço, e o radiador fica exposto. Leva pouca carga, e no rio fundo a água entra direto no motor.',
    massa: 1080, entre: 2.65, bitola: 1.65, larg: 1.98, comp: 3.65, livre: 0.62, raio0: 0.508, mola: 24500, boca: 0.95, alto: -0.1,
    orig: { motor: 'apt', cambio: 'clark2615o', caixa: 'tera', dianteiro: 'dana60', traseiro: 'dana60', relacao: 4.88, pneu: 'm8060d-40', rodas: 'ro3', altura: 'al0', amortecedor: 'am3', direcao: 'di2', semieixo: 'se1', bloqD: 'bl2', bloqT: 'bl4', compressor: 'co1', embreagem: 'emb2', guincho: 'gu2', assoalho: 'as1' },
    vao: { c: 90, max: 104, kg: 460, larg: 90, cambio: 130 }, semRel: 41, pneuMax: 42, monstro: 46, pneuCorte: 44, capota: 'te1', tetos: ['te0', 'te1'], direto: { motor: ['v643', 'v8302', 'gm41'] },
  },
  // ---- lendas: os importados que nenhuma loja vende. resgate.jeito 'acude': está no fundo da água e só um gigante arranca; 'duelo': está com alguém que só entrega o documento perdendo
  {
    id: 'f350', nome: 'F-350', base: 'Ford F-350 4x4 cabine simples de 1975, com o V8 7.3 Godzilla', tipo: 'longo', carroceria: 'f350', aro: 16, roda: { des: 'f350', furos: 8, janelas: 8, tam: [0.05, 0.08], cubo: '#c9cdce' }, corRoda: '#dcdfdf', cor: '#a62a1c', preco: 285000, gr: 1, epoca: { motor: 'fe360', cambio: 'np435' },
    desc: 'A Ford grande de 1975 com o V8 7.3 das Super Duty de hoje: 436 cv de bloco de ferro, dez marchas, caixa de engrenagem pura e um Dana 70 atrás. São 2.450 kg e não parece: pé no fundo em chão liso, ela só cava.',
    massa: 2450, entre: 3.378, bitola: 1.68, larg: 2.03, comp: 5.42, livre: 0.55, raio0: 0.4, mola: 54000, boca: 1.0, alto: 0.05, esterco: 1.13, teto: 0.14, olho: [0.75, 0.42], folgaR: 0.04,
    orig: { motor: 'god73', cambio: '10r140', caixa: 'np205', dianteiro: 'dana44hd', traseiro: 'dana70', relacao: 4.11, pneu: 'mis31', embreagem: 'emb0' },
    vao: { c: 92, max: 108, kg: 520, larg: 90, cambio: 140 }, semRel: 35, pneuMax: 37, monstro: 44, pneuCorte: 42, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['fe360', 'ford49', 'v8302'], cambio: ['np435'], dianteiro: ['dana60'] },
    resgate: { t: 'cariri', preco: 24000, jeito: 'acude', onde: 'Uma usina de algodão trouxe dos Estados Unidos. Na cheia de 1985 o dono tentou passar por cima da parede do açude, e ela ficou lá.', crua: { cor: '#7d4a36', corRoda: '#7d6a5a', motor: 'fe360', cambio: 'np435' }, obra: [
      ['motor', 'V8 7.3 Godzilla e freios', 'O 360 virou aquário. No lugar entra o 7.3 das Super Duty, com o automático de dez marchas, chicote, tanque e freio inteiro', 124000, { dias: 6, freio: 0.6, poe: ['motor', 'cambio'] }], ['eixos', 'Caixa e eixos', 'Barro para fora, rolamento e retentor para dentro', 16000, { dias: 3 }],
      ['lataria', 'Lataria', 'Assoalho, caixa de ar e caçamba refeitos na solda', 19000, { dias: 4 }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher', 11000, { dias: 2, depois: 'lataria', poe: ['cor', 'corRoda'] }], ['interior', 'Elétrica e banco inteiriço', 'Chicote, painel e o banco de uma ponta à outra', 9000, { dias: 2 }]] },
  },
  {
    id: 'bronco', nome: 'Bronco', base: 'Ford Bronco V8 302, primeira geração, 1973', tipo: 'classico', carroceria: 'bronco', aro: 15, roda: { des: 'bronco', furos: 5, janelas: 10, tam: [0.02, 0.05], cubo: '#c9cdce' }, corRoda: '#dadddd', cor: '#2c5f8f', molas: 'mista', preco: 165000,
    desc: 'Curto, quadrado e com um V8 que sobra. Mola macia na frente, três marchas compridas e 1.590 kg: na pedra e na subida é um cabrito; no barro fundo pede pneu.',
    massa: 1590, entre: 2.337, bitola: 1.45, larg: 1.755, comp: 3.863, livre: 0.45, raio0: 0.3683, mola: 34000, boca: 0.98,
    orig: { motor: 'v302w', cambio: 'ford303', caixa: 'dana20b', dianteiro: 'dana44', traseiro: 'eford9', relacao: 3.5, pneu: 'at29', embreagem: 'emb0' },
    vao: { c: 80, max: 90, kg: 330, larg: 74, cambio: 105 }, semRel: 31, pneuMax: 33, pneuCorte: 37, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['v8302'], cambio: ['clark240'], caixa: ['dana20'] },
    resgate: { preco: 0, jeito: 'duelo', dono: 'zebruno', onde: 'Corre em trilha desde que chegou de navio, em 1976. Nunca viu uma oficina que não fosse a do próprio dono.', crua: { cor: '#5e6f78', corRoda: '#8f8a80' }, obra: [
      ['motor', 'V8 302 e carburador', 'Fuma, bate tucho e bebe por oito: retífica completa', 18000, { dias: 3 }], ['freios', 'Freios e direção', 'Tambor nas quatro, barra Panhard e caixa de direção', 7000, { dias: 2, freio: 0.6 }],
      ['lataria', 'Lataria e teto rígido', 'Assoalho podre, para-lama cortado e o teto que não veda', 14000, { dias: 3 }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher', 8500, { dias: 2, depois: 'lataria', poe: ['cor', 'corRoda'] }], ['interior', 'Bancos e painel', 'Estofado, carpete e os reloginhos funcionando', 7500, { dias: 2 }]] },
  },
  {
    id: 'scout', nome: 'Scout II', base: 'International Harvester Scout II V8 345, 1977', tipo: 'classico', carroceria: 'scout', aro: 15, roda: { des: 'scout', furos: 5, janelas: 4, tam: [0.03, 0.09], cubo: '#c9cdce' }, corRoda: '#d8dad9', cor: '#b4582c', preco: 185000,
    desc: 'Feita por fábrica de trator: V8 de caminhão que puxa desde a lenta, Dana 44 na frente e atrás e entre-eixos curto. Sobe quase tudo sem pressa. A direção é que cansa o braço.',
    massa: 1815, entre: 2.54, bitola: 1.5, larg: 1.81, comp: 4.22, livre: 0.46, raio0: 0.3683, mola: 38000, boca: 0.98, esterco: 1.02,
    orig: { motor: 'ih345', cambio: 't19', caixa: 'dana20', dianteiro: 'dana44', traseiro: 'dana44', relacao: 3.54, pneu: 'at29', embreagem: 'emb0' },
    vao: { c: 88, max: 98, kg: 420, larg: 82, cambio: 120 }, semRel: 32, pneuMax: 35, pneuCorte: 39, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['v8302', 'gm350', 'amc360'], cambio: ['np435'], caixa: ['np205'], dianteiro: ['dana60'] },
    resgate: { preco: 0, jeito: 'favores', t: 'campos', onde: 'Nos Campos de Cima da Serra tem uma, parada num galpão. É de seu Osório, que comprou zero em 1977 e já botou para correr quatro compradores.', crua: { cor: '#8f5a3c', corRoda: '#8a7a68' }, obra: [
      ['motor', 'V8 345', 'Vinte anos de galpão: tucho colado, carburador entupido e rato no filtro de ar', 26000, { dias: 3 }], ['eixos', 'Eixos, freios e direção', 'Os dois Dana 44 abertos, disco novo e a folga da caixa de direção', 17000, { dias: 3, freio: 0.6 }],
      ['lataria', 'Lataria', 'O mal de toda Scout: caixa de ar e para-lama de trás feitos outra vez', 25000, { dias: 4 }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher, com o teto branco', 12500, { dias: 2, depois: 'lataria', poe: ['cor', 'corRoda'] }], ['interior', 'Bancos e painel', 'Estofado, forro e os reloginhos de trator', 10000, { dias: 2 }]] },
  },
  {
    id: 'w200', nome: 'Power Wagon', base: 'Dodge Power Wagon W200 V8 360, 1976', tipo: 'longo', carroceria: 'w200', aro: 16, roda: { des: 'w200', furos: 8, janelas: 8, tam: [0.04, 0.08], cubo: '#c9cdce' }, corRoda: '#dcdfdf', cor: '#b3201a', preco: 230000, gr: 1,
    desc: 'A Dodge de serviço pesado: V8 360, primeira de 6,69, caixa de engrenagem e Dana 60 atrás. Foi feita para trabalhar carregada, e vazia ela pula. Com 3,33 metros entre os eixos, valeta estreita pede calma.',
    massa: 2280, entre: 3.327, bitola: 1.67, larg: 2.02, comp: 5.48, livre: 0.54, raio0: 0.4, mola: 52000, boca: 1.0, alto: 0.05, esterco: 1.12, teto: 0.14, olho: [0.75, 0.42], folgaR: 0.04,
    orig: { motor: 'la360', cambio: 'np435', caixa: 'np205', dianteiro: 'dana44hd', traseiro: 'dana60', relacao: 4.11, pneu: 'mis31', embreagem: 'emb0' },
    vao: { c: 90, max: 106, kg: 500, larg: 88, cambio: 140 }, semRel: 35, pneuMax: 37, monstro: 42, pneuCorte: 42, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['fe360', 'gm350', 'v8302'], dianteiro: ['dana60'] },
    resgate: { preco: 0, jeito: 'bombeiros', onde: 'Veio numa doação americana e entrou para os bombeiros do Vale do Itajaí. Trabalhou na enchente de 1983, e até hoje é ela que passa quando ninguém mais passa.', crua: { cor: '#96241b', corRoda: '#b9b4a6' }, obra: [
      ['motor', 'V8 360 e câmbio', 'Rodou pouco e ficou muito tempo ligada parada: retífica completa', 33000, { dias: 4 }], ['eixos', 'Caixa, eixos e freios', 'Água de enchente dentro dos diferenciais. NP205, Dana 44 e Dana 60 abertos', 22000, { dias: 3, freio: 0.6 }],
      ['lataria', 'Lataria e caçamba', 'Sai o tanque de água, entra o assoalho da caçamba, e o fundo das portas é refeito', 29000, { dias: 4 }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher, com o teto branco. A farda fica guardada', 15000, { dias: 2, depois: 'lataria', poe: ['cor', 'corRoda'] }], ['interior', 'Elétrica e banco inteiriço', 'Saem a sirene e o rádio, voltam o chicote e o banco de fábrica', 11000, { dias: 2 }]] },
  },
  {
    id: 'blazer', nome: 'Blazer K5', base: 'Chevrolet K5 Blazer Cheyenne V8 350, 1977', tipo: 'classico', carroceria: 'blazer', aro: 15, roda: { des: 'blazer', furos: 6, janelas: 10, tam: [0.03, 0.06], cubo: '#c9cdce' }, corRoda: '#d3d6d6', cor: '#23282b', preco: 190000,
    desc: 'Picape encurtada com teto que sai no parafuso. Primeira de 6,55, caixa de engrenagem pura e V8 350: sobe na lenta e reboca o que vier. São dois mil quilos, e o barro lembra disso.',
    massa: 2010, entre: 2.705, bitola: 1.69, larg: 2.02, comp: 4.69, livre: 0.47, raio0: 0.3683, mola: 42000, boca: 1.0, esterco: 1.08,
    orig: { motor: 'gm350', cambio: 'sm465', caixa: 'np205', dianteiro: 'dana44', traseiro: 'gm12', relacao: 3.73, pneu: 'at29', embreagem: 'emb0' },
    vao: { c: 90, max: 102, kg: 430, larg: 86, cambio: 130 }, semRel: 33, pneuMax: 35, pneuCorte: 39, capota: 'te3', tetos: ['te0', 'te1', 'te3'], direto: { motor: ['v643', 'gm41'], cambio: ['th400'], dianteiro: ['dana44hd', 'dana60'] },
    resgate: { preco: 0, jeito: 'pedacos', onde: 'Chegou de navio em 1977 com a embaixada americana. Quando o serviço acabou, venderam em pedaços, um para cada canto do Brasil.', crua: { cor: '#59605f', corRoda: '#7d6a5a' }, pedacos: [
      { id: 'casco', nome: 'o casco rodando', t: 'azul', preco: 12000, jeito: 'cambao', chama: 'casco da Blazer', diz: 'O motorista da embaixada levou o que sobrou para a chácara. Está sem motor e sem capota, mas ainda roda.', dica: 'Tem uma casca de Blazer numa chácara, na beira da estrada.', pista: 'Atrás do banco tem um recibo de 1984: “motor V8 vendido a Seu Dorival, para tocar a bomba da lagoa. Salinas da Nhecolândia, Mato Grosso do Sul”' },
      { id: 'motor', nome: 'o motor', t: 'nheco', preco: 14000, item: 'v8', tam: [0.86, 0.98, 1.0], kg: 310, placa: ['BOMBA D\'ÁGUA', 'Seu Dorival'], chama: 'V8 350 da Blazer', fala: 'Puxou água de lagoa por trinta anos. Está cansado, mas o bloco é o dela, pode conferir o número.', dica: 'O V8 toca uma bomba de lagoa, num galpão de tábua.', pista: 'Seu Dorival lembra de mais uma coisa: “A capota branca? Um mineiro levou para cobrir a barraca de caldo de cana dele. Estrada Real, perto de Ouro Preto”' },
      { id: 'capota', nome: 'a capota', t: 'realzinha', preco: 6000, item: 'capota', tam: [1.5, 0.62, 1.78], kg: 70, placa: ['CALDO DE CANA', 'com pastel'], chama: 'capota branca', fala: 'Nunca entrou uma gota aqui dentro. Agora vou ter que comprar guarda-sol!', dica: 'A capota branca cobre uma barraca de caldo de cana, na beira da estrada.' }], obra: [
      ['motor', 'V8 350 e câmbio', 'Camisa, comando e o Quadrajet de quatro bocas. Bomba de lagoa não troca óleo', 34000, { dias: 4 }], ['eixos', 'Eixos, caixa e freios', 'Dana 44, doze parafusos e NP205 abertos, e disco novo na frente', 18000, { dias: 3, freio: 0.6 }],
      ['lataria', 'Casar casco e capota', 'Assoalho, para-lamas e a capota acertada no lugar: cada parafuso num canto do país', 26000, { dias: 4 }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher, com o teto branco', 13000, { dias: 2, depois: 'lataria', poe: ['cor', 'corRoda'] }], ['interior', 'Bancos Cheyenne e painel', 'Estofado, frisos cromados e chicote', 14000, { dias: 2 }]] },
  },
  {
    id: 'chief', nome: 'Cherokee Chief', base: 'Jeep Cherokee Chief V8 360, duas portas, 1978', tipo: 'classico', carroceria: 'chief', aro: 15, roda: { des: 'chief', furos: 6, janelas: 8, tam: [0.05, 0.08], cubo: '#c9cdce' }, corRoda: '#dfe1e0', cor: '#e9e6da', preco: 205000,
    desc: 'O Jeep de bitola larga dos anos 70: para-lamas abertos de fábrica, V8 360 e as quatro rodas puxando o tempo todo. O automático de três marchas perdoa quem pisa errado, mas reduz pouco.',
    massa: 1995, entre: 2.761, bitola: 1.66, larg: 2.0, comp: 4.66, livre: 0.46, raio0: 0.3823, mola: 41000, boca: 0.98, esterco: 1.06,
    orig: { motor: 'amc360', cambio: 'th400', caixa: 'bw1339', dianteiro: 'dana44', traseiro: 'dana44', relacao: 3.54, pneu: 'at30', embreagem: 'emb0' },
    vao: { c: 88, max: 100, kg: 420, larg: 84, cambio: 128 }, semRel: 33, pneuMax: 35, pneuCorte: 39, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['v8302', 'amc40'], cambio: ['clark240'], caixa: ['np205', 'dana20'], dianteiro: ['dana60'] },
    resgate: { t: 'igatu', preco: 16000, jeito: 'foto', onde: 'O geólogo americano que tirou a foto foi embora em 1981 e deixou a chave com o vizinho. O mato fechou, e ninguém mais lembrou.', crua: { cor: '#b9ae93', corRoda: '#8a7a68' }, obra: [
      ['motor', 'V8 360 e automático', 'Quarenta anos parado: anel colado, bomba seca e os discos do TH400', 45000, { dias: 4 }], ['eixos', 'Quadra-Trac, eixos e freios', 'Corrente e diferencial central novos, os dois Dana 44 e freio inteiro', 26000, { dias: 3, freio: 0.6 }],
      ['lataria', 'Lataria e para-lamas largos', 'Assoalho, caixa de ar e as beiradas dos para-lamas', 28000, { dias: 4 }], ['pintura', 'Pintura e faixa Chief', 'Tinta nova, na cor que você escolher, com a faixa preta e o nome', 16000, { dias: 2, depois: 'lataria', poe: ['cor', 'corRoda'] }], ['interior', 'Bancos e painel', 'Estofado xadrez, forro e reloginhos', 15000, { dias: 2 }]] },
  },
  {
    id: 'classeg', nome: 'Classe G', base: 'Mercedes-Benz 280 GE W460 curto, 1980', tipo: 'longo', carroceria: 'classeG', aro: 16, roda: { des: 'classeG', furos: 5, janelas: 14, tam: [0.03, 0.03], cubo: '#b9bfc1', calota: 'mb' }, corRoda: '#a9afb1', cor: '#ecece6', molas: 'heli', preco: 260000,
    desc: 'Nasceu para o exército e virou carro de rico. Mola helicoidal nos quatro cantos, eixo rígido e bloqueio 100% na frente e atrás, de fábrica, na alavanca. O seis em linha de dois comandos só acorda em giro alto: em lama funda, vá de reduzida.',
    massa: 1890, entre: 2.4, bitola: 1.435, larg: 1.7, comp: 4.0, livre: 0.53, raio0: 0.4, mola: 39500, boca: 1.05, esterco: 1.03,
    orig: { motor: 'm110', cambio: 'g1184', caixa: 'vg080', dianteiro: 'emerg', traseiro: 'emerg', relacao: 4.88, pneu: 'mis31', bloqD: 'bl10', bloqT: 'bl10', embreagem: 'emb0' },
    vao: { c: 86, max: 94, kg: 400, larg: 76, cambio: 120 }, semRel: 33, pneuMax: 36, pneuCorte: 39, capota: 'te3', tetos: ['te0', 'te3'], direto: { motor: ['om617'], cambio: ['r380'], caixa: ['lt230'] },
    resgate: { preco: 0, jeito: 'leilao', onde: 'Entrou pelo Paraguai em 1981, sem um papel, e a Receita segurou na fronteira. Passou quarenta anos num pátio, debaixo de uma mangueira.', crua: { cor: '#b9b5a2', corRoda: '#8d8878' }, obra: [
      ['motor', 'Seis em linha M110', 'Dois comandos, corrente comprida e injeção mecânica. Nada disso gosta de ficar parado', 31000, { dias: 4 }], ['eixos', 'Eixos, bloqueios e freios', 'Os dois diferenciais abertos, mangueiras e cilindros dos bloqueios e freio inteiro', 21000, { dias: 3, freio: 0.6 }],
      ['lataria', 'Lataria e chassi', 'Folha de mangueira e chuva: assoalho, calhas e a base do para-brisa', 26000, { dias: 4 }], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher, com os para-lamas e frisos pretos de volta', 15000, { dias: 2, depois: 'lataria', poe: ['cor', 'corRoda'] }], ['interior', 'Elétrica, bancos e painel', 'Chicote, tecido xadrez e os reloginhos VDO', 14000, { dias: 2 }]] },
  },
];
// vitrine por marca, na loja e na oficina. Quem não estiver aqui aparece em "Outras" (o teste da garagem acusa)
const MARCAS = { Ford: 'bronco f75 rural f350 f1000 f250 f4000 ranger30 ranger', Toyota: 'bandeira bandpic hilux hilux30', Jeep: 'cinquentao chief cherokee rubicon', Chevrolet: 'blazer d20 s10v s10n', Mitsubishi: 'l200 tr4 triton tritonS', Troller: 'troller troller30 troller32', Nissan: 'frontier40 frontier23', Suzuki: 'samuca jimny', 'Land Rover': 'defender', Agrale: 'marrua marrua300', Engesa: 'engesa ee15', 'Mercedes-Benz': 'classeg u406 u1300 la1113', Volkswagen: 'baja', Gurgel: 'carajas', CBT: 'javali', JPX: 'montez', Lada: 'niva', Volvo: 'c303', Tatra: 'tatra805 tatra813', Iveco: 'daily brucutu', 'Stewart & Stevenson': 'lmtv', Oshkosh: 'hemtt', Ram: 'ram2500', International: 'scout', Dodge: 'w200', Artesanal: 'gaiola' };
export const marcaDe = j => Object.keys(MARCAS).find(m => MARCAS[m].split(' ').includes(j.id)) || 'Outras';
// ano dos que já passaram dos 30: são os antigos do jogo (achado de rancho, placa preta e categoria Clássicos)
export const ANO = { cinquentao: 1972, f75: 1975, bandeira: 1994, samuca: 1993, defender: 1995, engesa: 1987, javali: 1992, carajas: 1988, f1000: 1995, d20: 1994, c303: 1977, u406: 1970, u1300: 1982, la1113: 1975, ee15: 1984, rural: 1972, bandpic: 1985, niva: 1991, baja: 1976, tatra805: 1956, tatra813: 1974, hemtt: 1987, f350: 1975, bronco: 1973, blazer: 1977, chief: 1978, scout: 1977, w200: 1976, classeg: 1980 };
