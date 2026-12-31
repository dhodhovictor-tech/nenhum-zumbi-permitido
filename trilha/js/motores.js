// Ronco de cada motor, calculado explosão por explosão (sem depender do navegador). O metal do diesel é batida real gravada, de js/batidas.js; o rouco da gasolina também, de js/explosoes.js.
// Para cada motor saem várias voltas gravadas em giros diferentes, com o pé no fundo e com o pé fora; js/som.js toca e mistura.
//
// inj      diesel: 'direta', 'indireta' (pré-câmara) ou 'rail' (eletrônico). Sem isso, gasolina.
// voz      diesel: [gravação de onde vêm as batidas, tom: menor que 1 = motor maior e mais grave]
// bate     força da batida de combustão          bloco   Hz do meio da faixa em que o bloco responde à batida (ferro grande = grave)
// voz      gasolina: [explosões reais para giro baixo, para giro alto, tom]   grao  quanto elas aparecem   solta  quanto uma explosão sai diferente da outra (carburador velho = muito)
// tubo     Hz em que o escape ressoa             abafa   Hz até onde o silencioso deixa passar        rouco   sopro do gás dentro do pulso
// manco    diferença de um cilindro para outro (galope da lenta)                                      valv    tique de válvula e tucho
// engr     [dentes, volume] distribuição por engrenagem: canta com o giro    helice [pás, volume]     adm     [Hz, volume] ronco de admissão no pé fundo
// quad     carburador de quatro bocas: o quanto a admissão cresce quando as duas grandes abrem
// bancos   de que lado do V explode cada cilindro, na ordem      lado    quanto se ouve o outro lado: pouco = mais borbulho
// turbo    [Hz, volume] do assobio               vol     volume geral
import { abre, batida, TAXA_B } from './batidas.js';
import { D as EXPLOSOES } from './explosoes.js';
export const RONCO = {
  // gasolina
  bf161: { voz: ['escape', 'mini', 0.85], grao: 0.32, solta: 0.9, tubo: 46, abafa: 430, rouco: 0.12, manco: 0.1, valv: 0.1, helice: [4, 0.16], adm: [150, 0.3], vol: 0.8 }, // seis em linha antigo: macio, grave, preguiçoso
  ohc23: { voz: ['cofre', 'bruto', 0.9], grao: 0.5, solta: 1, tubo: 78, abafa: 800, rouco: 0.25, manco: 0.14, valv: 0.2, helice: [5, 0.1], adm: [210, 0.4], vol: 0.85 },
  g13: { voz: ['valvula', 'minialto', 1.1], grao: 0.4, solta: 0.9, tubo: 118, abafa: 1500, rouco: 0.18, manco: 0.1, valv: 0.24, helice: [4, 0.08], adm: [340, 0.5], vol: 0.75 }, // pequeno e girador: fino e zangado
  g16: { voz: ['valvula', 'mini', 1], grao: 0.45, solta: 0.7, tubo: 100, abafa: 1250, rouco: 0.2, manco: 0.07, valv: 0.24, helice: [4, 0.08], adm: [300, 0.45], vol: 0.8 },
  m13a: { voz: ['cofre', 'minialto', 1.1], grao: 0.35, solta: 0.35, tubo: 92, abafa: 900, rouco: 0.1, manco: 0.03, valv: 0.16, helice: [0, 0], adm: [380, 0.5], vol: 0.68 }, // 16 válvulas moderno: liso e discreto
  ap20: { voz: ['bruto', 'mini', 1], grao: 0.6, solta: 1, tubo: 86, abafa: 1100, rouco: 0.48, manco: 0.13, valv: 0.22, helice: [0, 0], adm: [230, 0.45], vol: 0.92 }, // o rouco conhecido do AP
  gm41: { voz: ['v8', 'bruto', 0.95], grao: 0.5, solta: 0.9, tubo: 58, abafa: 780, rouco: 0.4, manco: 0.11, valv: 0.14, helice: [4, 0.13], adm: [170, 0.5], vol: 0.95 },
  gm151: { voz: ['cofre', 'bruto', 0.8], grao: 0.55, solta: 1.3, tubo: 66, abafa: 640, rouco: 0.32, manco: 0.24, valv: 0.22, helice: [4, 0.13], adm: [180, 0.4], vol: 0.9 }, // quatro grandão: áspero, treme na lenta
  gm250s: { voz: ['v8', 'v8alto', 1], grao: 0.65, solta: 1.1, tubo: 64, abafa: 1150, rouco: 0.5, manco: 0.16, valv: 0.27, helice: [4, 0.12], adm: [200, 0.65], vol: 1.05 }, // tucho mecânico e comando bravo
  b30: { voz: ['cofre', 'mini', 0.92], grao: 0.45, solta: 0.7, tubo: 72, abafa: 760, rouco: 0.24, manco: 0.09, valv: 0.24, helice: [5, 0.13], adm: [230, 0.6], vol: 0.9 }, // Volvo seis em linha: liso, com o ronco dos dois carburadores
  m110: { voz: ['cofre', 'minialto', 0.9], grao: 0.42, solta: 0.55, tubo: 82, abafa: 1180, rouco: 0.24, manco: 0.05, valv: 0.3, engr: [38, 0.03], helice: [7, 0.13], adm: [262, 0.8], vol: 0.94 }, // seis em linha de dois comandos: liso na lenta, corrente e válvula fazendo renda por cima, e a admissão que uiva quando passa dos 4 mil
  v8302: { voz: ['v8', 'v8alto', 0.95], grao: 0.6, solta: 1, tubo: 44, abafa: 950, rouco: 0.36, manco: 0.1, valv: 0.14, helice: [5, 0.1], adm: [150, 0.6], vol: 1.1, bancos: [0, 1, 0, 0, 1, 0, 1, 1] }, // cada lado explode fora de compasso: é o borbulho do V8
  v302w: { voz: ['v8', 'ford460', 1.12], grao: 0.56, solta: 1, tubo: 47, abafa: 820, rouco: 0.34, manco: 0.22, valv: 0.16, helice: [5, 0.13], adm: [165, 0.45], vol: 1.02, bancos: [0, 1, 0, 0, 1, 0, 1, 1], lado: 0.08 }, // borbulha mais que o do Maverick: um escape só, e o carburador engolindo
  fe360: { voz: ['v8', 'ford460', 0.86], grao: 0.62, solta: 1.15, tubo: 38, abafa: 680, rouco: 0.36, manco: 0.27, valv: 0.2, helice: [6, 0.2], adm: [115, 0.55], vol: 1.12, bancos: [0, 1, 0, 0, 1, 0, 1, 1], lado: 0.08 }, // bloco grande: grave, preguiçoso, com a hélice ventando
  gm350: { voz: ['v8', 'v8alto', 0.98], grao: 0.6, solta: 1, tubo: 42, abafa: 900, rouco: 0.36, manco: 0.26, valv: 0.15, helice: [5, 0.14], adm: [150, 0.6], quad: 1, vol: 1.08, bancos: [0, 1, 1, 0, 1, 0, 0, 1], lado: 0.04 }, // o borbulho mais conhecido do mundo; com o pé no fundo abrem as duas bocas grandes do carburador e ele ruge por cima
  amc360: { voz: ['v8', 'ford460', 0.94], grao: 0.6, solta: 1.1, tubo: 37, abafa: 740, rouco: 0.42, manco: 0.32, valv: 0.17, helice: [7, 0.18], adm: [128, 0.5], vol: 1.1, bancos: [0, 1, 1, 0, 1, 0, 0, 1], lado: 0.04 }, // rouco e pesado, com a hélice de sete pás ventando na frente
  ih345: { voz: ['v8', 'ford460', 1], grao: 0.64, solta: 1.15, tubo: 40, abafa: 700, rouco: 0.4, manco: 0.3, valv: 0.24, engr: [46, 0.05], helice: [6, 0.18], adm: [132, 0.5], vol: 1.08, bancos: [0, 1, 1, 0, 1, 0, 0, 1], lado: 0.06 }, // motor de caminhão de entrega: bate tucho na lenta, a engrenagem do comando canta fininho, e ele puxa sem subir de giro
  la360: { voz: ['v8', 'v8alto', 0.92], grao: 0.58, solta: 1.05, tubo: 39, abafa: 840, rouco: 0.38, manco: 0.24, valv: 0.18, helice: [7, 0.16], adm: [142, 0.6], quad: 0.8, vol: 1.1, bancos: [0, 1, 1, 0, 1, 0, 0, 1], lado: 0.05 }, // Mopar: borbulho cheio na lenta, seco e forte quando abre. O arranque dele também é outro (som.js)
  god73: { voz: ['v8', 'ford460', 0.9], grao: 0.7, solta: 0.72, tubo: 41, abafa: 1080, rouco: 0.46, manco: 0.19, valv: 0.1, helice: [7, 0.07], adm: [122, 0.8], vol: 1.2, bancos: [0, 1, 0, 1, 1, 0, 1, 0], lado: 0.05 }, // Godzilla: 7,3 litros redondos na lenta e um trovão quando abre, com a admissão engolindo ar
  // diesel aspirado
  om324: { inj: 'indireta', voz: ['furgao', 0.85], bate: 0.92, bloco: 950, tubo: 48, abafa: 560, rouco: 0.2, manco: 0.24, valv: 0.24, engr: [23, 0.05], helice: [6, 0.2], adm: [130, 0.35], vol: 0.95 },
  om314: { inj: 'direta', voz: ['onibus', 0.82], bate: 1.15, bloco: 640, tubo: 44, abafa: 600, rouco: 0.24, manco: 0.26, valv: 0.24, engr: [23, 0.06], helice: [6, 0.2], adm: [120, 0.35], vol: 1 }, // caminhão 608: martelo grave e lento
  om364: { inj: 'direta', voz: ['van', 0.78], bate: 1, bloco: 830, tubo: 53, abafa: 680, rouco: 0.22, manco: 0.18, valv: 0.2, engr: [25, 0.06], helice: [6, 0.18], adm: [125, 0.35], vol: 1 },
  t14b: { inj: 'direta', voz: ['onibus', 0.96], bate: 1.05, bloco: 820, tubo: 55, abafa: 680, rouco: 0.26, manco: 0.2, valv: 0.26, engr: [29, 0.05], helice: [7, 0.24], adm: [140, 0.4], vol: 1 }, // Bandeirante: toc-toc seco e hélice ventando
  mwm229: { inj: 'direta', voz: ['onibus', 0.9], bate: 1.25, bloco: 730, tubo: 50, abafa: 720, rouco: 0.3, manco: 0.3, valv: 0.32, engr: [27, 0.1], helice: [6, 0.18], adm: [130, 0.35], vol: 1.05 }, // trator: áspero, engrenagem cantando
  q20b: { inj: 'direta', voz: ['van', 0.8], bate: 1.4, bloco: 900, tubo: 52, abafa: 700, rouco: 0.26, manco: 0.22, valv: 0.4, engr: [28, 0.08], helice: [6, 0.16], adm: [135, 0.35], vol: 1.05 }, // Perkins: o mais batedor de todos
  t3l: { inj: 'indireta', voz: ['furgao', 1.15], bate: 0.62, bloco: 1450, tubo: 72, abafa: 640, rouco: 0.16, manco: 0.12, valv: 0.24, helice: [7, 0.14], adm: [180, 0.4], vol: 0.85 }, // Hilux: tec-tec fino e regular
  t5l: { inj: 'indireta', voz: ['furgao', 1], bate: 0.72, bloco: 980, tubo: 56, abafa: 490, rouco: 0.2, manco: 0.15, valv: 0.22, helice: [7, 0.14], adm: [170, 0.4], vol: 0.88 },
  // turbodiesel: a turbina alisa o escape, a batida do bloco aparece mais
  om617: { inj: 'indireta', voz: ['furgao', 0.92], bate: 0.98, bloco: 1020, tubo: 52, abafa: 540, rouco: 0.2, manco: 0.2, valv: 0.26, engr: [26, 0.04], helice: [8, 0.18], adm: [142, 0.4], vol: 0.96 }, // cinco panelas de pré-câmara, na ordem 1-2-4-5-3: o tec-tec manco de táxi alemão
  hs28: { inj: 'direta', voz: ['van', 0.95], bate: 1, bloco: 1200, tubo: 68, abafa: 660, rouco: 0.2, manco: 0.13, valv: 0.24, helice: [7, 0.12], adm: [190, 0.3], turbo: [2100, 1], vol: 0.95 },
  tdi300: { inj: 'direta', voz: ['van', 0.88], bate: 1.1, bloco: 1220, tubo: 66, abafa: 600, rouco: 0.2, manco: 0.17, valv: 0.34, helice: [7, 0.12], adm: [200, 0.3], turbo: [2300, 1.1], vol: 0.95 }, // Tdi: chacoalho aberto e metálico
  mwm28: { inj: 'direta', voz: ['obra', 1], bate: 1.05, bloco: 980, tubo: 58, abafa: 620, rouco: 0.24, manco: 0.15, valv: 0.24, engr: [31, 0.07], helice: [7, 0.13], adm: [180, 0.3], turbo: [1900, 1.2], vol: 1 },
  mwm28e: { inj: 'rail', voz: ['furgao', 0.95], bate: 0.8, bloco: 1130, tubo: 53, abafa: 470, rouco: 0.16, manco: 0.09, valv: 0.2, engr: [31, 0.07], helice: [7, 0.12], adm: [180, 0.3], turbo: [1850, 1.2], vol: 0.95 },
  isf28: { inj: 'rail', voz: ['van', 1.05], bate: 0.72, bloco: 1250, tubo: 64, abafa: 540, rouco: 0.15, manco: 0.06, valv: 0.18, engr: [35, 0.05], helice: [9, 0.1], adm: [200, 0.3], turbo: [2200, 1.3], vol: 0.88 },
  ngd30: { inj: 'rail', voz: ['van', 0.92], bate: 0.82, bloco: 1120, tubo: 60, abafa: 580, rouco: 0.18, manco: 0.07, valv: 0.18, engr: [33, 0.04], helice: [9, 0.11], adm: [190, 0.3], turbo: [2000, 1.4], vol: 0.92 },
  p5at: { inj: 'rail', voz: ['onibus', 1], bate: 0.86, bloco: 900, tubo: 50, abafa: 700, rouco: 0.3, manco: 0.1, valv: 0.17, helice: [9, 0.1], adm: [165, 0.35], turbo: [1750, 1.4], vol: 1 }, // cinco cilindros: o compasso torto e grosso, meio V8 meio caminhão
  dura28: { inj: 'rail', voz: ['van', 1.1], bate: 0.78, bloco: 1340, tubo: 55, abafa: 520, rouco: 0.15, manco: 0.05, valv: 0.22, helice: [9, 0.09], adm: [175, 0.3], turbo: [2350, 1.5], vol: 0.92 },
  '4m41': { inj: 'rail', voz: ['furgao', 0.88], bate: 1.08, bloco: 780, tubo: 49, abafa: 560, rouco: 0.22, manco: 0.13, valv: 0.3, helice: [8, 0.17], adm: [150, 0.35], turbo: [1650, 1.2], vol: 1 }, // 3.2 em quatro panelas: pancada larga e grave
  '4n15': { inj: 'rail', voz: ['van', 1.2], bate: 0.55, bloco: 1720, tubo: 68, abafa: 480, rouco: 0.12, manco: 0.04, valv: 0.15, helice: [9, 0.08], adm: [210, 0.28], turbo: [2700, 1.5], vol: 0.84 }, // bloco de alumínio: o mais manso
  '1kd': { inj: 'rail', voz: ['van', 1], bate: 0.92, bloco: 1420, tubo: 57, abafa: 610, rouco: 0.2, manco: 0.08, valv: 0.34, helice: [7, 0.15], adm: [170, 0.35], turbo: [2150, 1.3], vol: 0.94 }, // o tec-tec de bico da Hilux 3.0
  '4g94': { voz: ['cofre', 'mini', 1.05], grao: 0.35, solta: 0.4, tubo: 84, abafa: 760, rouco: 0.14, manco: 0.05, valv: 0.2, helice: [0, 0], adm: [270, 0.5], vol: 0.76 },
  vaz16: { voz: ['valvula', 'bruto', 0.95], grao: 0.6, solta: 1.1, tubo: 90, abafa: 900, rouco: 0.24, manco: 0.13, valv: 0.36, helice: [4, 0.12], adm: [250, 0.4], vol: 0.82 }, // Lada: corrente e válvula batendo, ronco seco
  t603a: { voz: ['v8', 'valvula', 1.05], grao: 0.52, solta: 1.1, tubo: 66, abafa: 1250, rouco: 0.3, manco: 0.13, valv: 0.34, helice: [9, 0.34], adm: [200, 0.45], vol: 0.95, bancos: [0, 1, 0, 0, 1, 0, 1, 1] }, // oitinho a ar: borbulha fino
  vw16: { voz: ['valvula', 'minialto', 0.85], grao: 0.58, solta: 1.2, tubo: 74, abafa: 1500, rouco: 0.34, manco: 0.2, valv: 0.46, helice: [8, 0.3], adm: [220, 0.45], vol: 0.98, bancos: [0, 1, 1, 0] }, // a ar: escape curto pipocando e a ventoinha soprando
  gme20: { voz: ['cofre', 'mini', 1.08], grao: 0.3, solta: 0.3, tubo: 82, abafa: 560, rouco: 0.12, manco: 0.03, valv: 0.16, helice: [0, 0], adm: [230, 0.4], turbo: [2600, 1.5], vol: 0.84 }, // turbo de injeção direta: liso, com a turbina por cima
  ap18: { voz: ['bruto', 'mini', 1.08], grao: 0.6, solta: 1.2, tubo: 98, abafa: 1050, rouco: 0.5, manco: 0.18, valv: 0.2, helice: [0, 0], adm: [260, 0.4], vol: 0.9 },
  yd25: { inj: 'rail', voz: ['van', 1.07], bate: 0.95, bloco: 1580, tubo: 63, abafa: 640, rouco: 0.18, manco: 0.09, valv: 0.42, helice: [8, 0.12], adm: [195, 0.3], turbo: [2450, 1.3], vol: 0.93 }, // corrente de comando chiando
  ys23: { inj: 'rail', voz: ['van', 1.26], bate: 0.56, bloco: 1950, tubo: 80, abafa: 430, rouco: 0.14, manco: 0.05, valv: 0.18, helice: [9, 0.08], adm: [220, 0.3], turbo: [2950, 1.9], bi: 1, vol: 0.86 }, // duas turbinas assobiando
  '4d56': { inj: 'indireta', voz: ['furgao', 1.1], bate: 0.72, bloco: 1600, tubo: 70, abafa: 600, rouco: 0.17, manco: 0.1, valv: 0.28, helice: [7, 0.12], adm: [200, 0.3], turbo: [2500, 1.2], vol: 0.9 },
  // clássicos: Javali de três panelas, Peugeot de furgão, picapes dos anos 90 e o AP soprado da gaiola
  cbt301: { inj: 'direta', voz: ['onibus', 0.94], bate: 1.3, bloco: 700, tubo: 47, abafa: 640, rouco: 0.3, manco: 0.26, valv: 0.3, engr: [27, 0.12], helice: [6, 0.18], adm: [118, 0.4], turbo: [1500, 0.9], vol: 1.05 }, // três explosões: o galope de trator
  xud9: { inj: 'indireta', voz: ['furgao', 1.22], bate: 0.6, bloco: 1650, tubo: 76, abafa: 600, rouco: 0.16, manco: 0.09, valv: 0.24, helice: [0, 0], adm: [230, 0.35], turbo: [2700, 1.1], vol: 0.85 }, // Peugeot: fino, de carro de passeio
  mwm229t: { inj: 'direta', voz: ['onibus', 0.96], bate: 1.12, bloco: 760, tubo: 48, abafa: 560, rouco: 0.24, manco: 0.24, valv: 0.3, engr: [27, 0.1], helice: [6, 0.18], adm: [128, 0.35], turbo: [1500, 1.1], vol: 1.05 },
  mwm410: { inj: 'direta', voz: ['obra', 0.94], bate: 1.08, bloco: 800, tubo: 47, abafa: 590, rouco: 0.24, manco: 0.17, valv: 0.26, engr: [29, 0.1], helice: [7, 0.17], adm: [128, 0.35], turbo: [1650, 1.3], vol: 1.05 },
  s4t: { inj: 'direta', voz: ['van', 0.84], bate: 1.26, bloco: 860, tubo: 50, abafa: 600, rouco: 0.24, manco: 0.19, valv: 0.36, engr: [28, 0.08], helice: [6, 0.17], adm: [135, 0.35], turbo: [1600, 1.2], vol: 1.03 }, // herdeiro do Q20B: a mesma batida, com turbina
  s4tp: { inj: 'direta', voz: ['van', 0.87], bate: 1.2, bloco: 880, tubo: 50, abafa: 660, rouco: 0.26, manco: 0.16, valv: 0.34, engr: [28, 0.08], helice: [6, 0.17], adm: [138, 0.35], turbo: [1700, 1.5], vol: 1.04 },
  amc40: { voz: ['cofre', 'v8alto', 0.9], grao: 0.45, solta: 0.55, tubo: 62, abafa: 820, rouco: 0.26, manco: 0.05, valv: 0.22, helice: [5, 0.12], adm: [190, 0.55], vol: 0.92 }, // seis em linha com o tique de tucho
  ford49: { voz: ['escape', 'bruto', 0.85], grao: 0.45, solta: 0.7, tubo: 54, abafa: 640, rouco: 0.22, manco: 0.07, valv: 0.14, helice: [5, 0.15], adm: [160, 0.45], vol: 0.92 },
  v643: { voz: ['v8', 'bruto', 1.05], grao: 0.5, solta: 1, tubo: 60, abafa: 900, rouco: 0.34, manco: 0.15, valv: 0.16, helice: [5, 0.12], adm: [175, 0.5], vol: 0.98, bancos: [0, 1, 0, 1, 0, 1] },
  apt: { voz: ['bruto', 'v8alto', 1.1], grao: 0.7, solta: 1, tubo: 74, abafa: 1300, rouco: 0.55, manco: 0.2, valv: 0.12, helice: [0, 0], adm: [240, 0.8], turbo: [2600, 2.2], vol: 1.12 }, // escape direto e turbina espirrando
  // caminhão: seis panelas grandes, giro baixo
  om352u: { inj: 'direta', voz: ['onibus', 0.93], bate: 1.2, bloco: 600, tubo: 38, abafa: 520, rouco: 0.22, manco: 0.14, valv: 0.24, engr: [27, 0.1], helice: [6, 0.24], adm: [105, 0.4], vol: 1.05 },
  om352: { inj: 'direta', voz: ['onibus', 0.86], bate: 1.25, bloco: 620, tubo: 40, abafa: 620, rouco: 0.28, manco: 0.15, valv: 0.24, engr: [27, 0.09], helice: [6, 0.22], adm: [110, 0.4], vol: 1.08 }, // o ronco do 1113 subindo a serra
  om352a: { inj: 'direta', voz: ['onibus', 1], bate: 1.0, bloco: 760, tubo: 52, abafa: 480, rouco: 0.16, manco: 0.08, valv: 0.24, engr: [27, 0.09], helice: [6, 0.22], adm: [115, 0.35], turbo: [1450, 1.4], vol: 1.08 },
  bf6l913: { inj: 'direta', voz: ['obra', 0.86], bate: 1.35, bloco: 860, tubo: 44, abafa: 860, rouco: 0.34, manco: 0.12, valv: 0.36, engr: [27, 0.09], helice: [11, 0.42], adm: [120, 0.35], turbo: [1700, 1.5], vol: 1.12 }, // Deutz a ar: sem água para abafar, martela seco com a ventoinha uivando
  c7: { inj: 'rail', voz: ['obra', 1], bate: 0.95, bloco: 720, tubo: 36, abafa: 600, rouco: 0.2, manco: 0.05, valv: 0.2, engr: [33, 0.09], helice: [9, 0.18], adm: [110, 0.35], turbo: [1950, 2.0], vol: 1.1 },
  om366a: { inj: 'direta', voz: ['obra', 0.92], bate: 1.2, bloco: 700, tubo: 42, abafa: 700, rouco: 0.28, manco: 0.1, valv: 0.22, engr: [29, 0.1], helice: [8, 0.2], adm: [118, 0.35], turbo: [1600, 1.7], vol: 1.1 },
  t930: { inj: 'direta', voz: ['seco', 0.72], bate: 1.2, bloco: 640, tubo: 40, abafa: 900, rouco: 0.34, manco: 0.09, valv: 0.34, engr: [31, 0.1], helice: [13, 0.46], adm: [110, 0.45], vol: 1.14 }, // V12 a ar: seis tiros por volta e as duas ventoinhas uivando
  d8v92: { inj: 'direta', voz: ['v8', 1.04], bate: 1.05, bloco: 820, tubo: 62, abafa: 1050, rouco: 0.42, manco: 0.07, valv: 0.24, engr: [41, 0.16], helice: [9, 0.16], adm: [150, 0.35], turbo: [1750, 1.9], vol: 1.14 }, // Detroit de dois tempos: explode o dobro de vezes, parece que está sempre no fundo
  c4btaa: { inj: 'direta', voz: ['obra', 0.88], bate: 1.35, bloco: 720, tubo: 50, abafa: 620, rouco: 0.26, manco: 0.22, valv: 0.28, engr: [27, 0.12], helice: [7, 0.18], adm: [130, 0.3], turbo: [1750, 1.5], vol: 1.08 },
  isbe39: { inj: 'rail', voz: ['obra', 1.05], bate: 1, bloco: 960, tubo: 47, abafa: 780, rouco: 0.26, manco: 0.1, valv: 0.26, engr: [33, 0.1], helice: [9, 0.14], adm: [145, 0.35], turbo: [1900, 1.7], vol: 1.05 }, // MaxPower: marreta mais fina e turbina presente
  mwm412: { inj: 'rail', voz: ['obra', 0.82], bate: 1.18, bloco: 670, tubo: 45, abafa: 520, rouco: 0.2, manco: 0.2, valv: 0.36, engr: [31, 0.14], helice: [8, 0.2], adm: [118, 0.35], turbo: [1550, 1.3], vol: 1.08 }, // três válvulas por panela, engrenagem de trator
  isb59: { inj: 'rail', voz: ['seco', 0.86], bate: 1.1, bloco: 880, tubo: 44, abafa: 900, rouco: 0.3, manco: 0.05, valv: 0.3, engr: [35, 0.1], helice: [8, 0.16], adm: [125, 0.35], turbo: [1800, 1.9], vol: 1.1 },
  isb67: { inj: 'rail', voz: ['v8', 0.95], bate: 0.82, bloco: 780, tubo: 38, abafa: 640, rouco: 0.18, manco: 0.04, valv: 0.2, engr: [35, 0.07], helice: [9, 0.13], adm: [112, 0.35], turbo: [2050, 2.1], vol: 1.05 }, // Ram: seis em linha grave e o assobio longo da geometria variável
  f1c: { inj: 'rail', voz: ['van', 0.98], bate: 0.72, bloco: 1000, tubo: 60, abafa: 700, rouco: 0.12, manco: 0.07, valv: 0.24, engr: [33, 0.06], helice: [7, 0.12], adm: [170, 0.32], turbo: [2350, 1.6], vol: 0.92 }, // Daily: van de entrega, redondo e com assobio
  cum4bt: { inj: 'direta', voz: ['onibus', 0.78], bate: 1.5, bloco: 590, tubo: 42, abafa: 760, rouco: 0.34, manco: 0.28, valv: 0.3, engr: [25, 0.13], helice: [6, 0.18], adm: [120, 0.3], turbo: [1500, 1.8], vol: 1.12 }, // marreta grave e turbina gritando
};

// Mesmo motor, escapamento de outro comprimento
const CARRO = { f75: { tubo: 0.76, abafa: 0.8, rouco: 1.5, manco: 1.5 }, cinquentao: { tubo: 1.12, abafa: 1.2 } };
// O que a oficina muda no som
export function ajusta(id, { carro = '', turbina = 0, solto = 0, bomba = 1, brabo = 0 } = {}) {
  const p = { ...(RONCO[id] || RONCO.gm151) }; for (const k in CARRO[carro]) p[k] *= CARRO[carro][k];
  if (turbina > 3) { p.bi = 1; turbina = turbina > 4 ? 1.2 : 0.6; } // dois estágios: a pequena assobia fina, a grande entra por baixo
  if (turbina && !p.turbo) { p.abafa *= 0.85; p.rouco *= 0.8; p.turbo = [2000, 1]; } if (turbina) p.turbo = [p.turbo[0] * (1.25 - 0.18 * turbina), p.turbo[1] + 0.3 * turbina];
  if (solto) { p.abafa *= 2; p.rouco += 0.2; p.vol *= 1.15; p.aberto = 1; if (p.turbo) p.turbo = [p.turbo[0], p.turbo[1] * 1.3]; }
  if (p.inj) p.bate *= 1 + (bomba - 1) * 1.6; else if (brabo > 1) { p.manco += 0.16; p.abafa *= 1.25; p.adm = [p.adm[0], p.adm[1] * 1.3]; }
  return p;
}

const TAU = Math.PI * 2, sorteio = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// filtro aplicado em anel: roda um pedaço do fim antes, para a volta emendar sem estalo
function filtra(x, taxa, tipo, f, q = 0.707) {
  const w = TAU * Math.min(f, taxa * 0.45) / taxa, c = Math.cos(w), al = Math.sin(w) / 2 / q, a0 = 1 + al, n = x.length; let b0, b1, b2; const a1 = -2 * c / a0, a2 = (1 - al) / a0;
  if (tipo === 'baixa') { b0 = b2 = (1 - c) / 2 / a0; b1 = 2 * b0; } else if (tipo === 'alta') { b0 = b2 = (1 + c) / 2 / a0; b1 = -2 * b0; } else { b0 = al / a0; b1 = 0; b2 = -b0; }
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const y = new Float32Array(n);
  for (let i = -Math.min(n, taxa >> 2); i < n; i++) { const v = x[i < 0 ? i + n : i], r = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = r; if (i >= 0) y[i] = r; }
  return y;
}
const pico = x => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length) || 1; };

// Giros em que o motor é gravado
export function giros(M, corte) { const a = M.lenta * 0.95, b = corte * 0.98, n = Math.max(4, Math.ceil(Math.log(b / a) / Math.log(1.45)) + 1); return Array.from({ length: n }, (_, i) => a * (b / a) ** (i / (n - 1))); }

// cano de escape: onda que vai e volta, com a ponta aberta comendo o agudo
const cano = (x, taxa, f, g) => { const n = x.length, D = Math.max(8, Math.round(taxa / f / 2)), y = new Float32Array(n), v = new Float32Array(D); let lp = 0; for (let i = -Math.min(n, taxa >> 2), z = 0; i < n; i++, z = (z + 1) % D) { lp += (v[z] - lp) * 0.42; const s = x[i < 0 ? i + n : i] - g * lp; v[z] = s; if (i >= 0) y[i] = s; } return y; };
const passos = {}; // explosões reais já abertas
const explosao = k => passos[k] ||= abre(EXPLOSOES[k]);

// Gasolina. O que faz um motor de verdade não soar como teclado: cada cilindro empurra diferente (cano de escape de outro comprimento), nenhuma explosão repete a anterior
// e o virabrequim respira. Por cima do pulso calculado vai o rouco de explosões gravadas, na ordem em que aconteceram.
function voltaG(M, p, giro, carga, corte, taxa) {
  const ciclos = Math.max(12, Math.round(2.2 * giro / 120)), n = Math.round(ciclos * 120 / giro * taxa), real = ciclos * 120 * taxa / n, T = n / ciclos, cil = M.cil, I = T / cil, frac = real / corte;
  const r = sorteio(cil * 7919 + M.massa * 31 + Math.round(M.lenta) + (carga ? 1 : 0) + Math.round(giro) * 13), rk = sorteio(cil * 31 + M.massa * 7 + 5), sino = () => (r() + r() + r() - 1.5) * 1.15, anel = i => ((i % n) + n) % n, parado = Math.max(0, 1 - (real / M.lenta - 1) / 0.8);
  const esc = new Float32Array(n), esc2 = p.bancos ? new Float32Array(n) : esc, adm = new Float32Array(n), tique = new Float32Array(n), rg = new Float32Array(n), queima = carga ? 1 : 0.34 + 0.4 * parado;
  // o que é de cada cilindro não muda com o giro: força, atraso no coletor e largura do pulso
  const jeito = Array.from({ length: cil }, () => [1 + (rk() - 0.5) * (0.16 + 2.6 * p.manco), (rk() - 0.5) * (0.03 + 0.45 * p.manco) * I, 1 + (rk() - 0.5) * (0.12 + 1.2 * p.manco)]);
  const onda = [1, 2, 3, 5].map(h => [h, r() * TAU, (0.05 + 0.13 * parado) * p.solta / cil / h]), respira = c => onda.reduce((s, [h, f, a]) => s + a * (Math.sin(TAU * h * c / ciclos + f) - Math.sin(f)), 0) / 2; // pouco: as voltas de giros vizinhos tocam juntas e têm que bater no mesmo ângulo
  const [gb, ga, tom] = p.voz, B = [explosao(gb), explosao(ga)], Ib = B.map(b => b.passo / (tom * TAXA_B / taxa)), mix = Math.min(1, Math.max(0, Math.log(Ib[0] / I) / Math.log(Ib[0] / Ib[1]))), vira = B.map(b => r() * b.m.length / b.cil | 0);
  const grao = (t, a, c, k, q, v) => { if (v < 0.05) return; const b = B[q], passo = tom * TAXA_B / taxa, s0 = b.m[((c + vira[q]) * b.cil + Math.floor(k * b.cil / cil)) % b.m.length], x = b.x, sobe = I * 0.22, fim = Math.max(I * 1.25, Math.min(Ib[q], I * 1.8)), desce = fim - I * 0.85;
    for (let i = -sobe | 0; i < fim; i++) { const s = s0 + i * passo, j = s | 0; if (j < 0 || j + 1 >= x.length) continue; const e = Math.min(1, (i + sobe) / sobe, (fim - i) / desce); rg[anel(t + i | 0)] += a * v * Math.sin(Math.PI / 2 * e) * (x[j] + (x[j + 1] - x[j]) * (s - j)); } };
  const tb0 = Math.max(0.0011 * taxa, Math.sqrt(T / 720 * (M.fab || p.turbo ? 62 : 44) * 0.0032 * taxa)); let ant = 0;
  for (let c = 0; c < ciclos; c++) for (let k = 0; k < cil; k++) {
    const [fo, at, lg] = jeito[k], solta = p.solta * (0.12 + 0.2 * parado + (carga ? 0 : 0.14 * (1 - parado))); ant = ant * -0.25 + sino() * solta; // explosão fraca deixa gás bom para a seguinte
    let a = fo * Math.max(0.2, 1 + ant) * queima; if (r() < p.manco * (0.16 * parado + (carga ? 0 : 0.1))) a *= 0.4; // mistura ruim de carburador: uma falha aqui e ali
    const t0 = (c + k / cil + respira(c + k / cil)) * T + at + sino() * I * 0.035 * p.solta * (0.4 + parado), sai = t0 + T * 0.19, tb = tb0 * lg, ta = tb * 0.16, L = p.bancos?.[k] ? esc2 : esc;
    for (let i = 0, N = tb * 6 | 0, so = 0; i < N; i++) { const q = (1 - Math.exp(-i / ta)) * Math.exp(-i / tb) - 0.32 * Math.exp(-((i - tb * 3.1) ** 2) / (tb * tb)); so += (r() - 0.5 - so) * 0.55; L[anel((sai | 0) + i)] += a * q * (1 + p.rouco * 3.4 * so); }
    grao(sai, a, c, k, 0, Math.sqrt(1 - mix)); grao(sai, a, c, k, 1, Math.sqrt(mix));
    if (!carga && p.rouco > 0.3 && real > M.lenta * 2 && r() < 0.05) { const w = 180 + r() * 220, f = 1.6 + 2 * r(); for (let i = 0; i < w * 4; i++) L[anel((sai | 0) + i)] += (r() - 0.5) * f * Math.exp(-i / w); } // pipoco no escape ao tirar o pé
    if (p.adm[1]) { const w = I * 0.8, v = carga ? 1 : 0.14; for (let i = 0; i < w; i++) adm[anel((t0 + I * 0.3 | 0) + i)] += v * a / queima * Math.sin(Math.PI * i / w) * (0.7 + 0.7 * r()); }
    for (let q = 0; q < 2; q++) { const z = t0 + T * (q ? 0.47 : 0.03) + r() * T * 0.006 | 0, v = p.valv * (0.4 + 1.1 * r()) * (0.45 + 0.55 * frac), w = 16 + 14 * r(); let l = 0; for (let i = 0; i < 150; i++) { const x = r() - 0.5; l += (x - l) * 0.5; tique[anel(z + i)] += v * Math.exp(-i / w) * (x - l) * 2.2; } } // tucho e válvula: clique de ferro, sem nota
  }
  let E = cano(esc, taxa, p.tubo, 0.5); if (p.bancos) { const b = cano(esc2, taxa, p.tubo * 0.88, 0.5); for (let i = 0; i < n; i++) E[i] += b[i] * (p.lado ?? 0.5); } // V e boxer: um lado chega mais forte que o outro, e o descompasso aparece
  const fc = p.abafa * (0.72 + 0.4 * carga) * (0.9 + 0.55 * frac), aberto = filtra(E, taxa, 'faixa', fc * 1.6, 0.8); E = filtra(filtra(filtra(E, taxa, 'baixa', fc, 0.8), taxa, 'baixa', fc * 1.7), taxa, 'alta', 34); { const m = filtra(E, taxa, 'alta', 130, 0.6); for (let i = 0; i < n; i++) E[i] = E[i] * 0.62 + m[i] * 0.75; } // o grave fica, mas o corpo do ronco tem que sair até no alto-falante do celular
  const G = filtra(filtra(rg, taxa, 'alta', 190, 0.6), taxa, 'baixa', Math.min(7500, p.abafa * (carga ? 4.6 : 2.6) * (0.8 + 0.7 * frac) + 700), 0.6), A = filtra(filtra(adm, taxa, 'faixa', p.adm[0], 1.1), taxa, 'alta', 60);
  const [pas, vH] = p.helice, chia = new Float32Array(n); if (vH) for (let i = 0; i < n; i++) chia[i] = (r() - 0.5) * (1 + 0.6 * Math.sin(TAU * pas * 2 * i / T)); const H = vH ? filtra(filtra(chia, taxa, 'baixa', 900, 0.6), taxa, 'alta', 180) : chia;
  const eE = pico(E), eO = pico(aberto), eG = pico(G), eA = p.adm[1] ? pico(A) : 1, eH = vH ? pico(H) : 1, y = new Float32Array(n), sop = vH * 0.75 * frac ** 1.6, vA = p.adm[1] * carga * (0.3 + 0.3 * frac) * (1 + (p.quad || 0) * 0.8 * Math.max(0, frac - 0.4)), cheio = carga ? 1 : 0.7, op = (p.aberto ? 0.34 : 0.13) * (carga ? 1.15 : 0.7), vG = p.grao * (p.aberto ? 1.25 : 1) * (carga ? 0.45 + 0.25 * frac : 0.3 + 0.14 * parado);
  for (let i = 0; i < n; i++) y[i] = Math.tanh((E[i] / eE * 0.62 * cheio + aberto[i] / eO * op) * 1.1) + G[i] / eG * vG + A[i] / eA * vA + tique[i] * 0.42 + H[i] / eH * sop;
  const e = pico(filtra(y, taxa, 'alta', 120)), alvo = 0.2; for (let i = 0; i < n; i++) y[i] = Math.tanh(y[i] * alvo / e * 1.05) * 0.95;
  return { y, giro: real, ciclos };
}

// Uma volta emendável: ciclos inteiros de 720°. carga 1 = pé no fundo, 0 = pé fora.
export function volta(M, p, giro, carga, corte, taxa = 32000) {
  if (!p.inj) return voltaG(M, p, giro, carga, corte, taxa);
  const ciclos = Math.max(14, Math.round(2 * giro / 120)), n = Math.round(ciclos * 120 / giro * taxa), real = ciclos * 120 * taxa / n, T = n / ciclos, cil = M.cil * (M.dois ? 2 : 1), frac = real / corte;
  const r = sorteio(cil * 7919 + M.massa * 31 + Math.round(M.lenta) + (carga ? 1 : 0)), anel = i => ((i % n) + n) % n, parado = Math.max(0, 1 - (real / M.lenta - 1) / 0.8); // parado: na lenta quem queima é a marcha lenta, mesmo com o pé fora
  const esc = new Float32Array(n), esc2 = p.bancos ? new Float32Array(n) : esc, adm = new Float32Array(n), met = new Float32Array(n), queima = carga ? 1 : 0.32 + 0.3 * parado;
  const jeito = Array.from({ length: cil }, () => 1 + (r() - 0.5) * 2 * p.manco * (0.5 + 0.8 * parado)), atraso = Array.from({ length: cil }, () => (r() - 0.5) * p.manco * 0.05 * T / cil);
  const bloco = p.bloco || 900;
  // metal do diesel: cada explosão toca uma batida de verdade, na ordem em que foi gravada, e emenda na seguinte. O motor real não fica quieto entre uma batida e outra
  const bat = p.inj ? new Float32Array(n) : null, soco = p.inj ? new Float32Array(n) : null, V = p.inj && batida(p.voz[0]), passo = V && p.voz[1] * TAXA_B / taxa, I = T / cil, Ig = V && V.passo / passo, vira = V && r() * V.m.length / V.cil | 0;
  const emenda = V && Math.min(I, Ig) * 0.2, antes = V && Math.max(emenda, I - Ig * 0.8 + emenda), depois = V && (I > Ig ? Ig * 0.8 : Math.max(I, Math.min(Ig * 0.92, I * 2.2)));
  const marreta = (t, a, c, k) => { const m = V.m[((c + vira) * V.cil + Math.floor(k * V.cil / cil)) % V.m.length], x = V.x;
    for (let i = -antes | 0; i < depois; i++) { const s = m + i * passo, q = s | 0, bate = 0.75 + (i < 0 ? 0 : p.bate * 0.55 * Math.exp(-i / taxa / 0.0045)); if (q < 0 || q + 1 >= x.length) continue; const e = Math.min(1, (i + antes) / emenda, (depois - i) / emenda); bat[anel(t + i | 0)] += a * bate * Math.sin(Math.PI / 2 * Math.max(0, e)) * (x[q] + (x[q + 1] - x[q]) * (s - q)); }
    const ds = taxa * 0.0042; for (let i = 0; i < ds * 3; i++) soco[anel((t | 0) + i)] += a * (i < ds ? Math.sin(Math.PI * i / ds) : -0.35 * Math.sin(Math.PI * (i - ds) / ds / 2)); };
  for (let c = 0; c < ciclos; c++) for (let k = 0; k < cil; k++) {
    const t0 = (c + k / cil) * T + atraso[k], varia = 1 + (r() - 0.5) * (0.1 + 0.3 * parado * (p.inj ? 1 : 0.8)), a = jeito[k] * varia * queima;
    // escape abrindo: estouro rápido, sopro turbulento e o puxão de volta
    const sai = t0 + T * 0.19, tb = Math.max(0.0011 * taxa, Math.sqrt(T / 720 * (M.fab || p.turbo ? 62 : 44) * 0.0032 * taxa)), ta = tb * 0.16, L = p.bancos?.[k] ? esc2 : esc;
    for (let i = 0, N = tb * 6 | 0; i < N; i++) { const q = (1 - Math.exp(-i / ta)) * Math.exp(-i / tb) - 0.32 * Math.exp(-((i - tb * 3.1) ** 2) / (tb * tb)); L[anel((sai | 0) + i)] += a * q * (1 + p.rouco * 2.6 * (r() - 0.5)); }
    if (p.inj) { marreta(t0, 1 + (jeito[k] * varia - 1) * 0.6, c, k);
    } else { if (a > 0) for (let i = 0; i < 90; i++) met[anel((t0 | 0) + i)] += a * 0.05 * Math.exp(-i / 22) * Math.sin(i * TAU * 1100 / taxa); if (!carga && p.rouco > 0.3 && real > M.lenta * 2.2 && r() < 0.05) for (let i = 0; i < 260; i++) L[anel((sai | 0) + i)] += (r() - 0.5) * 3.2 * Math.exp(-i / 60); } // estalo no escape ao tirar o pé
    if (p.adm[1]) { const w = T / cil * 0.8, v = carga ? 1 : 0.14; for (let i = 0; i < w; i++) adm[anel((t0 + T / cil * 0.3 | 0) + i)] += v * jeito[k] * Math.sin(Math.PI * i / w) * (0.8 + 0.5 * r()); }
    for (let q = 0; q < 2; q++) { const z = t0 + T * (q ? 0.47 : 0.03) + r() * T * 0.004 | 0, v = p.valv * (0.6 + 0.8 * r()) * (0.45 + 0.55 * frac) * 0.55, w = TAU * (3100 + 700 * q + 260 * (k % 3)) / taxa; for (let i = 0; i < 130; i++) met[anel(z + i)] += v * Math.exp(-i / 26) * Math.sin(w * i); }
  }
  // cano de escape: onda que vai e volta, e o silencioso abafando
  const cano = (x, f, g) => { const D = Math.max(8, Math.round(taxa / f / 2)), y = new Float32Array(n), v = new Float32Array(D); let lp = 0; for (let i = -Math.min(n, taxa >> 2), z = 0; i < n; i++, z = (z + 1) % D) { lp += (v[z] - lp) * 0.42; const s = x[i < 0 ? i + n : i] - g * lp; v[z] = s; if (i >= 0) y[i] = s; } return y; };
  let E = cano(esc, p.tubo, 0.5); if (p.bancos) { const b = cano(esc2, p.tubo * 0.88, 0.5); for (let i = 0; i < n; i++) E[i] += b[i] * 0.8; }
  const fc = p.abafa * (0.8 + 0.25 * carga) * (0.95 + 0.4 * frac); const aberto = filtra(E, taxa, 'faixa', fc * 1.6, 0.9); E = filtra(filtra(filtra(E, taxa, 'baixa', fc, 0.9), taxa, 'baixa', fc * 1.7), taxa, 'alta', 38); { const m = filtra(E, taxa, 'alta', 130, 0.6); for (let i = 0; i < n; i++) E[i] = E[i] * (p.inj ? 0.3 + 0.25 * parado : 0.42) + m[i] * 0.85; } // o grave fica, mas o corpo do ronco tem que sair até no alto-falante do celular
  const A = filtra(filtra(adm, taxa, 'faixa', p.adm[0], 1.1), taxa, 'alta', 60);
  // engrenagem da distribuição e hélice: voltas inteiras por ciclo, então emendam sozinhas
  const [dentes, vE] = p.engr || [0, 0], [pas, vH] = p.helice, chia = new Float32Array(n); if (vH) for (let i = 0; i < n; i++) chia[i] = (r() - 0.5) * (1 + 0.6 * Math.sin(TAU * pas * 2 * i / T)); const H = vH ? filtra(filtra(chia, taxa, 'baixa', 900, 0.6), taxa, 'alta', 180) : chia;
  const eE = pico(E), eO = pico(aberto), eA = p.adm[1] ? pico(A) : 1, eH = vH ? pico(H) : 1, y = new Float32Array(n), sop = vH * 0.75 * frac ** 1.6, vA = p.adm[1] * carga * 0.42, vM = p.inj ? 0.3 : 0.42, cheio = (carga ? 1 : 0.62), op = p.aberto ? 0.34 : p.inj ? 0.22 : 0.12;
  for (let i = 0; i < n; i++) { const f = TAU * dentes * 2 * i / T; y[i] = Math.tanh((E[i] / eE * 0.62 * cheio + aberto[i] / eO * op * cheio) * 1.15) + A[i] / eA * vA + met[i] * vM + H[i] / eH * sop + vE * (p.inj ? 0.4 : 1) * (0.35 + 0.65 * frac) * (Math.sin(f) + 0.5 * Math.sin(2 * f + 1)) * (0.8 + 0.2 * Math.sin(TAU * i / T * cil)); }
  if (p.inj) { // cada bloco puxa a sua faixa; com carga o metal continua até o corte, e só recua quando o pé sai
    const F = filtra(bat, taxa, 'faixa', bloco, 0.9), H = filtra(bat, taxa, 'alta', 1200), G = filtra(filtra(soco, taxa, 'baixa', 340, 0.8), taxa, 'alta', 70), brilho = carga ? 1.15 : 0.55 + 0.5 * parado, eG = pico(G), f = Math.min(1.4, p.bate);
    for (let i = 0; i < n; i++) bat[i] += F[i] * 0.9 + H[i] * (brilho - 1); const B = filtra(bat, taxa, 'baixa', 6200, 0.6), eB = pico(B), kM = (0.72 + 0.28 * f) * (carga ? 0.95 : 0.6 + 0.35 * parado);
    for (let i = 0; i < n; i++) y[i] = y[i] * (0.95 + 0.15 * parado) + B[i] / eB * kM + G[i] / eG * f * 0.24;
  }
  const e = pico(filtra(y, taxa, 'alta', 120)), alvo = 0.2; for (let i = 0; i < n; i++) y[i] = Math.tanh(y[i] * alvo / e * 1.05) * 0.95;
  return { y, giro: real, ciclos };
}
