// Catálogo de pneus: marca, modelo, medidas e pesos do "Catálogo de Pneus Off-Road". Roda no Node, sem desenho.
// Para adicionar: uma linha em MODELOS. medidas = [medida, diâmetro em polegadas, largura da banda em metros, aro]; kg = [menor, maior], pelo tamanho.
// Aderência (1 = pneu misto bom): barro, pedra, chao e lado (segurar de lado no barro). São notas de jogo, tiradas da descrição de cada pneu.
// des = desenho da banda em modelo.js: at misto, mt garra, tr trepador, la lameiro de pás, si estilo Simex.
export const TIPOS = [['misto', 'Uso misto (A/T)'], ['lama', 'Lama e pedra (M/T)'], ['extremo', 'Extremos'], ['recap', 'Recapados brasileiros'], ['fabrica', 'De fábrica']];
const m = (id, tipo, nome, des, info, [barro, pedra, chao, lado], kg, preco, medidas, x = {}) => ({ id, tipo, nome, des, info, barro, pedra, chao, lado, kg, preco, medidas, ...x });
const P235 = ['235/75 R15', 28.9, 0.215, 15], P31 = ['31x10,5 R15', 31, 0.25, 15], P265 = ['265/75 R16', 31.6, 0.24, 16], P285 = ['285/75 R16', 32.8, 0.265, 16], P33 = ['33x12,5 R15', 33, 0.3, 15], P35 = ['35x12,5 R15', 35, 0.31, 15], P3517 = ['35x12,5 R17', 34.8, 0.31, 17], P37 = ['37x12,5 R17', 36.8, 0.31, 17];
export const MODELOS = [
  m('ko3', 'misto', 'BFGoodrich KO3', 'at', 'Lateral reforçada. Ótimo na pedra, fraco no barro liso', [0.84, 1.12, 1.06, 0.88], [17, 34], 1150, [P235, P265, P285, P3517]),
  m('at980', 'misto', 'Maxxis Bravo AT-980', 'at', 'Bom custo-benefício para trilha seca', [0.91, 1.03, 1.01, 0.95], [16, 29], 850, [P235, P31, P33]),
  m('atr', 'misto', 'Pirelli Scorpion ATR', 'at', 'Rodoviário: confortável, garra baixa', [0.78, 0.94, 1.06, 0.84], [14, 22], 800, [['225/65 R17', 28.5, 0.2, 17], ['265/60 R18', 30.5, 0.235, 18]]),
  m('geo', 'misto', 'Yokohama Geolandar X-AT', 'at', 'O misto mais agressivo', [0.95, 1.06, 1.02, 0.98], [18, 35], 1200, [['255/70 R16', 30.1, 0.23, 16], ['265/70 R17', 31.6, 0.24, 17], P3517]),
  m('grand', 'misto', 'Dunlop Grandtrek AT3G', 'at', 'Firme na rodovia, uso misto leve', [0.8, 0.98, 1.07, 0.88], [17, 27], 900, [['255/70 R16', 30.1, 0.23, 16], P265, P285]),
  m('brutus', 'misto', 'XBRI Brutus T/A', 'at', 'Econômico, aderência mediana', [0.86, 0.96, 0.97, 0.9], [15, 33], 620, [['225/65 R17', 28.5, 0.2, 17], P265, ['35x12,5 R20', 35, 0.31, 20]]),
  m('km3', 'lama', 'BFGoodrich KM3', 'mt', 'Padrão ouro: agarra bem em pedra molhada', [1.1, 1.2, 1.01, 1.03], [18, 39], 1500, [['235/70 R16', 29, 0.215, 16], P265, P285, P3517, P37]),
  m('razr', 'lama', 'Maxxis RAZR MT', 'mt', 'Garra lateral forte, muito usado em Troller e L200', [1.13, 1.1, 1, 1.1], [22, 37], 1250, [P265, P285, P3517]),
  m('mtr', 'lama', 'Pirelli Scorpion MTR', 'mt', 'Clássico nacional para lama moderada', [1.05, 1.03, 1, 1], [17, 25], 900, [P235, P31]),
  m('m8060r', 'lama', 'Maxxis Trepador M-8060 radial', 'tr', 'Excelente em pedra e barro, ainda bom de guiar', [1.17, 1.26, 0.99, 1.05], [33, 41], 1900, [['35x12,5 R16', 35, 0.31, 16], P37]),
  m('m8060d', 'extremo', 'Maxxis Trepador Competição', 'tr', 'Diagonal de borracha supermacia: cola na pedra', [1.16, 1.42, 0.97, 1.04], [40, 56], 2600, [['37x12,5-16', 37, 0.31, 16], ['40x13,5-17', 40, 0.34, 17], ['42x14,5-17', 42, 0.365, 17]], { diag: 1 }),
  m('creepy', 'extremo', 'Maxxis Creepy Crawler', 'mt', 'Diagonal: flutua no barro com pouca libra', [1.26, 1.18, 0.95, 1.06], [34, 49], 2100, [['35x12,5-15', 35, 0.315, 15], ['38,5x14,5-16', 38.5, 0.365, 16]], { diag: 1 }),
  m('ogro3', 'extremo', 'Genius Ogro 3', 'la', 'Nacional sem aço na carcaça, cravo de 60 mm', [1.44, 0.95, 0.9, 0.86], [42, 62], 2900, [['40x11-16', 40, 0.28, 16], ['44x13,5-17', 44, 0.34, 17]], { diag: 1 }),
  m('ogro', 'recap', 'Genius Ogro recapado', 'la', 'Pá transversal: cava qualquer atoleiro, mas escorrega de lado no facão', [1.36, 0.84, 0.88, 0.62], [26, 78], 780, [['29"', 29, 0.21, 15], ['31,5"', 31.5, 0.225, 16], ['35"', 35, 0.27, 16], ['38,5"', 38.5, 0.32, 16], ['40,5"', 40.5, 0.33, 16], ['42"', 42, 0.34, 17], ['47,5"', 47.5, 0.38, 20]]),
  m('mamute', 'recap', 'Mutante Mamute', 'si', 'Estilo Simex: se limpa sozinho e segura de lado', [1.27, 0.98, 0.93, 1.15], [24, 55], 820, [['7.50 R16', 31.5, 0.205, 16], ['33"', 33, 0.27, 16], ['35"', 35, 0.3, 16], ['37"', 37, 0.32, 16]]),
  m('semf', 'recap', 'Genius Sem Fronteira', 'la', 'Cravo alto direcional, equilibrado para a frente e de lado', [1.24, 0.94, 0.94, 1.03], [25, 52], 760, [['30"', 30, 0.22, 15], ['32,5"', 32.5, 0.25, 16], ['33,5"', 33.5, 0.27, 16], ['35"', 35, 0.29, 16], ['37"', 37, 0.31, 16]]),
  m('insano', 'recap', 'Insano RZJ920', 'tr', 'Desenho que lembra o Trepador, para lama e uso misto', [1.12, 1.08, 0.95, 1], [21, 44], 680, [P235, P33, P35]),
  m('lam750', 'recap', 'Lameiro 7.50 R16', 'la', 'Estreito: corta a lama até achar o piso firme', [1.2, 0.86, 0.92, 0.95], [27, 27], 600, [['7.50 R16', 31.5, 0.195, 16]]),
];
// Pneus de fábrica dos jipes: não têm marca, só a medida
const F = (id, nome, info, d, larg, aro, massa, preco, des = 'at', n = [0.88, 1.01, 1, 0.92]) => ({ id, mod: 'fabrica', tipo: 'fabrica', nome, info, d, larg, aro, massa, preco, des, barro: n[0], pedra: n[1], chao: n[2], lado: n[3] });
const militar = [0.95, 0.9, 0.95, 0.95];
export const PNEUS = [
  F('at27', '27" uso misto', '205/70 R15', 27.6, 0.2, 15, 17, 1600, 'at', [0.86, 1, 1, 0.92]), F('at29', '29" uso misto', '235/75 R15', 29, 0.225, 15, 20, 1900), F('at30', '30" uso misto', '255/75 R15', 30.1, 0.25, 15, 22, 2300), F('at30h', '30" uso misto', '255/70 R16', 30.1, 0.25, 16, 22, 2300), F('at32', '32" uso misto', '235/85 R16', 31.7, 0.225, 16, 25, 2700), F('at33', '33" uso misto', '285/75 R16', 32.8, 0.265, 16, 29, 3600, 'at', [0.92, 1.03, 1, 0.94]),
  F('mil28', '30" militar', '7.00-16, garra reta', 30, 0.19, 16, 20, 1800, 'mi', militar), F('mil31', '32" militar', '7.50-16, garra reta', 32, 0.21, 16, 24, 2400, 'mi', militar),
  ...MODELOS.flatMap(q => { const D = q.medidas.map(z => z[1]), a = Math.min(...D), b = Math.max(...D); return q.medidas.map(([medida, d, larg, aro]) => {
    const t = b > a ? (d - a) / (b - a) : 0.5, massa = Math.round((q.kg[0] + (q.kg[1] - q.kg[0]) * t) * 2) / 2, g = (d - 33) * 0.01; // pneu maior tem garra maior
    return { id: `${q.id}-${String(d).replace('.', '')}`, mod: q.id, tipo: q.tipo, nome: `${q.nome} ${medida}`, medida, info: q.info, d, larg, aro, massa, des: q.des, diag: q.diag, barro: +(q.barro + g * 0.9).toFixed(2), pedra: +(q.pedra + g * 0.7).toFixed(2), chao: q.chao, lado: q.lado, preco: Math.round(4 * q.preco * (d / 31) ** 2.4 / 50) * 50, ok: 1 };
  }); }),
];
// Pneus genéricos das primeiras versões do jogo
export const PNEU_ANTIGO = { mt31: 'mtr-31', mt33: 'insano-33', lam33: 'mamute-33', mt35: 'km3-348', gr35: 'm8060r-35', lam37: 'mamute-37', mt38: 'creepy-385' };
