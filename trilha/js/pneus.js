// Catálogo de pneus: marca, modelo, medidas e pesos do "Catálogo de Pneus Off-Road". Roda no Node, sem desenho.
// Para adicionar: uma linha em MODELOS. medidas = [medida, diâmetro em polegadas, largura da banda em metros, aro]; kg = [menor, maior], pelo tamanho.
// notas = matriz de balanceamento do GDD, de 1 a 100: [barro, pedra, areia, asfalto, resistência a furos, inércia]. lado (segurar de lado no barro) sai da descrição do pneu.
// des = desenho da banda em banda.js, decalcado de foto do pneu real. letra = marca em branco na lateral.
export const TIPOS = [['misto', 'Uso misto (A/T)'], ['lama', 'Lama e pedra (M/T)'], ['extremo', 'Extremos'], ['recap', 'Recapados brasileiros'], ['fabrica', 'De fábrica']];
// nota de 1 a 100 vira aderência na física (1 = pneu misto bom)
const adere = ([barro, pedra, areia, asfalto, furo, inercia]) => ({ barro: +(0.5 + barro * 0.0095).toFixed(3), pedra: +(0.42 + pedra * 0.0095).toFixed(3), areia: +(0.5 + areia * 0.0065).toFixed(3), chao: +(0.82 + asfalto * 0.0026).toFixed(3), furo, inercia });
const m = (id, tipo, nome, des, info, notas, lado, kg, preco, medidas, x = {}) => ({ id, tipo, nome, des, info, notas, ...adere(notas), lado, kg, preco, medidas, ...x });
const P235 = ['235/75 R15', 28.9, 0.215, 15], P31 = ['31x10,5 R15', 31, 0.25, 15], P265 = ['265/75 R16', 31.6, 0.24, 16], P285 = ['285/75 R16', 32.8, 0.265, 16], P33 = ['33x12,5 R15', 33, 0.3, 15], P35 = ['35x12,5 R15', 35, 0.31, 15], P3517 = ['35x12,5 R17', 34.8, 0.31, 17], P37 = ['37x12,5 R17', 36.8, 0.31, 17];
export const MODELOS = [
  m('ko2', 'misto', 'BFGoodrich KO2', 'ko', 'O antecessor do KO3: ombro dentado, ótimo na pedra e fraco no barro liso', [53, 72, 94, 89, 88, 48], 0.88, [17, 34], 1050, [P235, P265, P285, P3517], { letra: 'BFGoodrich|All-Terrain T/A', branca: 1 }),
  m('ko3', 'misto', 'BFGoodrich KO3', 'k3', 'Lateral reforçada. Ótimo na pedra, fraco no barro liso', [54, 72, 95, 90, 88, 48], 0.88, [17, 34], 1150, [P235, P265, P285, P3517], { letra: 'BFGoodrich|All-Terrain T/A', branca: 1 }),
  m('at980', 'misto', 'Maxxis Bravo AT-980', 'br', 'Bom custo-benefício para trilha seca', [52, 64, 86, 86, 76, 46], 0.95, [16, 29], 850, [P235, P31, P33], { letra: 'MAXXIS|BRAVO AT-980', branca: 1 }),
  m('razrat', 'misto', 'Maxxis RAZR AT', 'ra', 'Losangos que se encaixam: mais agressivo que o Bravo', [55, 66, 86, 86, 78, 47], 0.97, [17, 29], 980, [P235, P265, P285], { letra: 'MAXXIS|RAZR AT' }),
  m('atr', 'misto', 'Pirelli Scorpion ATR', 'ro', 'Rodoviário: confortável, garra baixa', [35, 48, 76, 94, 58, 30], 0.84, [14, 22], 800, [['225/65 R17', 28.5, 0.2, 17], ['265/60 R18', 30.5, 0.235, 18]], { letra: 'PIRELLI|SCORPION ATR' }),
  m('atplus', 'misto', 'Pirelli Scorpion All Terrain Plus', 'ta', 'Blocos maiores que os do ATR, ainda bom de estrada', [44, 56, 80, 91, 66, 34], 0.9, [15, 24], 920, [P235, P265, ['265/70 R17', 31.6, 0.24, 17]], { letra: 'PIRELLI|SCORPION ALL TERRAIN PLUS' }),
  m('g015', 'misto', 'Yokohama Geolandar A/T G015', 'ga', 'Focado em chuva e estrada', [44, 56, 80, 93, 72, 42], 0.9, [17, 30], 980, [P235, ['255/70 R16', 30.1, 0.23, 16], P265], { letra: 'YOKOHAMA|GEOLANDAR A/T', branca: 1 }),
  m('geo', 'misto', 'Yokohama Geolandar X-AT', 'xa', 'O misto mais agressivo', [60, 70, 88, 85, 82, 50], 0.98, [18, 35], 1200, [['255/70 R16', 30.1, 0.23, 16], ['265/70 R17', 31.6, 0.24, 17], P3517], { letra: 'YOKOHAMA|GEOLANDAR X-AT' }),
  m('grand', 'misto', 'Dunlop Grandtrek AT3G', 'gt', 'Firme na rodovia, uso misto leve', [32, 45, 74, 95, 60, 32], 0.88, [17, 27], 900, [['255/70 R16', 30.1, 0.23, 16], P265, P285], { letra: 'DUNLOP|GRANDTREK AT3G' }),
  m('at5', 'misto', 'Dunlop Grandtrek AT5', 'g5', 'Quase um pneu de asfalto: firme e silencioso', [30, 42, 72, 96, 60, 32], 0.86, [16, 26], 860, [['225/65 R17', 28.5, 0.2, 17], P235, P265], { letra: 'DUNLOP|GRANDTREK AT5' }),
  m('brutus', 'misto', 'XBRI Brutus T/A', 'bt', 'Econômico, aderência mediana', [46, 55, 78, 84, 66, 44], 0.9, [15, 33], 620, [['225/65 R17', 28.5, 0.2, 17], P265, ['35x12,5 R20', 35, 0.31, 20]], { letra: 'XBRI|BRUTUS T/A' }),
  m('km3', 'lama', 'BFGoodrich KM3', 'km', 'Padrão ouro: agarra bem em pedra molhada', [84, 86, 70, 68, 92, 62], 1.03, [18, 39], 1500, [['235/70 R16', 29, 0.215, 16], P265, P285, P3517, P37], { letra: 'BFGoodrich|Mud-Terrain T/A' }),
  m('razr', 'lama', 'Maxxis RAZR MT', 'rz', 'Garra lateral forte, muito usado em Troller e L200', [80, 78, 66, 66, 82, 60], 1.1, [22, 37], 1250, [P265, P285, P3517], { letra: 'MAXXIS|RAZR MT' }),
  m('bighorn', 'lama', 'Maxxis Bighorn MT-764', 'bh', 'Bloco alternado, clássico da trilha', [80, 78, 66, 66, 82, 60], 1.08, [22, 37], 1100, [P265, P33, P35], { letra: 'MAXXIS|BIGHORN MT-764', branca: 1 }),
  m('mtr', 'lama', 'Pirelli Scorpion MTR', 'pm', 'Clássico nacional para lama moderada', [72, 68, 68, 72, 74, 52], 1, [17, 25], 900, [P235, P31], { letra: 'PIRELLI|SCORPION MTR' }),
  m('m8060r', 'lama', 'Maxxis Trepador M-8060 radial', 'tr', 'Excelente em pedra e barro, ainda bom de guiar', [85, 90, 65, 56, 90, 70], 1.05, [33, 41], 1900, [['35x12,5 R16', 35, 0.31, 16], P37], { letra: 'MAXXIS|TREPADOR' }),
  m('m8060d', 'extremo', 'Maxxis Trepador Competição', 'tr', 'Diagonal de borracha supermacia: cola na pedra', [89, 99, 58, 35, 95, 82], 1.04, [40, 56], 2600, [['37x12,5-16', 37, 0.31, 16], ['40x13,5-17', 40, 0.34, 17], ['42x14,5-17', 42, 0.365, 17]], { diag: 1, letra: 'MAXXIS|TREPADOR' }),
  m('creepy', 'extremo', 'Maxxis Creepy Crawler', 'cr', 'Diagonal: flutua no barro com pouca libra', [88, 92, 62, 42, 94, 78], 1.06, [34, 49], 2100, [['35x12,5-15', 35, 0.315, 15], ['38,5x14,5-16', 38.5, 0.365, 16]], { diag: 1, letra: 'MAXXIS|CREEPY CRAWLER' }),
  m('og3', 'extremo', 'Genius Ogro 3', 'o3', 'Pá larga que cruza o meio, cravo de 38 mm. Mais estreito e leve que o Pro', [94, 73, 38, 30, 82, 72], 0.84, [38, 56], 2500, [['37x11-16', 37, 0.27, 16], ['40x11-16', 40, 0.28, 16]], { diag: 1, letra: 'GENIUS|OGRO 3' }),
  m('ogro3', 'extremo', 'Genius Ogro Pro', 'op', 'Nacional sem aço na carcaça, cravo de 60 mm', [96, 75, 36, 28, 84, 76], 0.86, [42, 62], 2900, [['40x11-16', 40, 0.28, 16], ['44x13,5-17', 44, 0.34, 17]], { diag: 1, letra: 'GENIUS TYRES|OGRO PRO' }),
  m('ogro', 'recap', 'Genius Ogro recapado', 'og', 'Pá transversal: cava qualquer atoleiro, mas escorrega de lado no facão', [99, 68, 30, 22, 70, 96], 0.62, [26, 78], 780, [['29"', 29, 0.21, 15], ['31,5"', 31.5, 0.225, 16], ['35"', 35, 0.27, 16], ['38,5"', 38.5, 0.32, 16], ['40,5"', 40.5, 0.33, 16], ['42"', 42, 0.34, 17], ['47,5"', 47.5, 0.38, 20]]),
  m('mamute', 'recap', 'Mutante Mamute', 'si', 'Estilo Simex: se limpa sozinho e segura de lado', [94, 76, 44, 38, 72, 88], 1.15, [24, 55], 820, [['7.50 R16', 31.5, 0.205, 16], ['33"', 33, 0.27, 16], ['35"', 35, 0.3, 16], ['37"', 37, 0.32, 16]]),
  m('mamute2', 'recap', 'Mutante Novo Mamute', 'nm', 'Escada no meio e cravo de 30 mm: mais bruto que o Mamute', [95, 77, 42, 34, 74, 90], 1.14, [26, 55], 900, [P31, P33, ['35"', 35, 0.3, 16], ['37"', 37, 0.31, 16]], { letra: 'MUTANTE|NOVO MAMUTE' }),
  m('semf', 'recap', 'Genius Sem Fronteira', 'sf', 'Cravo alto direcional, equilibrado para a frente e de lado', [92, 74, 45, 36, 70, 86], 1.03, [25, 52], 760, [['30"', 30, 0.22, 15], ['32,5"', 32.5, 0.25, 16], ['33,5"', 33.5, 0.27, 16], ['35"', 35, 0.29, 16], ['37"', 37, 0.31, 16]]),
  m('ign3', 'recap', 'Genius Ignorante 3', 'ig', 'Barra cortada em cunhas, um lado de cada vez', [94, 73, 42, 32, 72, 88], 0.96, [27, 52], 800, [['33,5"', 33.5, 0.27, 16], ['35"', 35, 0.29, 16], ['37"', 37, 0.31, 16]], { letra: 'GENIUS|IGNORANTE 3' }),
  m('insano', 'recap', 'Mamute Insano', 'in', 'Alternativa para lama e uso misto', [84, 76, 60, 54, 68, 74], 1, [21, 44], 680, [P235, P33, P35], { letra: 'MAMUTE|INSANO' }),
  m('mp920', 'recap', 'Mutante MP920', 'mp', 'O recapado mais vendido da Mutante: seta aberta que se limpa sozinha', [87, 76, 56, 48, 70, 76], 1.03, [21, 44], 720, [P31, P33, P35], { letra: 'MUTANTE|MP920' }),
  m('rzj', 'recap', 'Mutante RZJ920', 'rj', 'Desenho que lembra o Trepador', [84, 76, 60, 54, 68, 74], 1.02, [21, 44], 700, [P31, P33, P35], { letra: 'MUTANTE|RZJ920' }),
  m('lam750', 'recap', 'Mutante Fronteira 7.50', 'fr', 'Estreito: corta a lama até achar o piso firme', [82, 58, 48, 52, 72, 54], 0.95, [27, 27], 600, [['7.50 R16', 31.5, 0.195, 16]]),
];
// Pneus de fábrica dos jipes: não têm marca, só a medida
const F = (id, nome, info, d, larg, aro, massa, preco, des = 'at', n = [0.88, 1.01, 1, 0.92]) => ({ id, mod: 'fabrica', tipo: 'fabrica', nome, info, d, larg, aro, massa, preco, des, barro: n[0], pedra: n[1], chao: n[2], lado: n[3], areia: des === 'mi' ? 0.86 : 1, furo: 62, inercia: 40 });
const militar = [0.95, 0.9, 0.95, 0.95];
export const PNEUS = [
  F('at27', '27" uso misto', '205/70 R15', 27.6, 0.2, 15, 17, 1600, 'at', [0.86, 1, 1, 0.92]), F('at29', '29" uso misto', '235/75 R15', 29, 0.225, 15, 20, 1900), F('at30', '30" uso misto', '255/75 R15', 30.1, 0.25, 15, 22, 2300), F('at30h', '30" uso misto', '255/70 R16', 30.1, 0.25, 16, 22, 2300), F('at32', '32" uso misto', '235/85 R16', 31.7, 0.225, 16, 25, 2700), F('at33', '33" uso misto', '285/75 R16', 32.8, 0.265, 16, 29, 3600, 'at', [0.92, 1.03, 1, 0.94]),
  F('mil28', '30" militar', '7.00-16, garra reta', 30, 0.19, 16, 20, 1800, 'mi', militar), F('mil31', '32" militar', '7.50-16, garra reta', 32, 0.21, 16, 24, 2400, 'mi', militar),
  ...MODELOS.flatMap(q => { const D = q.medidas.map(z => z[1]), a = Math.min(...D), b = Math.max(...D); return q.medidas.map(([medida, d, larg, aro]) => {
    const t = b > a ? (d - a) / (b - a) : 0.5, massa = Math.round((q.kg[0] + (q.kg[1] - q.kg[0]) * t) * 2) / 2, g = (d - 33) * 0.01; // pneu maior tem garra maior
    return { id: `${q.id}-${String(d).replace('.', '')}`, mod: q.id, tipo: q.tipo, nome: `${q.nome} ${medida}`, medida, info: q.info, d, larg, aro, massa, des: q.des, diag: q.diag, barro: +(q.barro + g * 0.9).toFixed(2), pedra: +(q.pedra + g * 0.7).toFixed(2), chao: q.chao, lado: q.lado, areia: q.areia, furo: q.furo, inercia: q.inercia, notas: q.notas, letra: q.letra, branca: q.branca, preco: Math.round(4 * q.preco * (d / 31) ** 2.4 / 50) * 50, ok: 1 };
  }); }),
];
// Pneus genéricos das primeiras versões do jogo
export const PNEU_ANTIGO = { mt31: 'mtr-31', mt33: 'insano-33', lam33: 'mamute-33', mt35: 'km3-348', gr35: 'm8060r-35', lam37: 'mamute-37', mt38: 'creepy-385' };
