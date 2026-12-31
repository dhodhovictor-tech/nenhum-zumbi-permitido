// Desenho das rodas de liga de fábrica, tirado de fotos. Ângulos em graus e raios em fração do aro (1 = beira).
// n = repetições, ini = onde o setor começa (sempre num trecho cheio), jan = janelas vazadas, poco = rebaixo escuro no raio,
// pf = perfil da face [[raio, quanto sai, em meia largura]], gira = quanto o raio torce até a beira, duas = cor do fundo nas rodas diamantadas, r = canto das janelas
const t = (c, r0, h0, r1, h1) => [[r0, c - h0], [r1, c - h1], [r1, c + h1], [r0, c + h0]];
const RASA = [[0.18, 0.5], [0.45, 0.52], [0.8, 0.62], [0.95, 0.68]], FUNDA = [[0.18, 0.46], [0.4, 0.42], [0.7, 0.28], [0.95, 0.22]], MEIA = [[0.18, 0.56], [0.45, 0.52], [0.95, 0.5]];
// furo oval: centro no ângulo c e raio r, meia altura a (radial) e meia largura b
const o = (c, r, a, b) => [...Array(20)].map((_, i) => { const q = -i / 20 * Math.PI * 2; return [r + Math.cos(q) * a, c + Math.sin(q) * b / r * 57.3]; });
const ACO = [[0.18, 0.2], [0.46, 0.2], [0.6, 0.29], [0.72, 0.24], [0.97, 0.12]], aco = (n, a, b, r = 0.75) => ({ n, ini: 0, jan: [o(180 / n, r, a, b)], pf: ACO, r: 0, aco: 1 });
export const DESENHOS = {
  cinquentao: aco(5, 0.035, 0.17, 0.79), f75: aco(5, 0.035, 0.17, 0.79), bandeira: aco(6, 0.035, 0.15, 0.79), samuca: aco(10, 0.095, 0.1, 0.74), defender: aco(14, 0.065, 0.058, 0.8), engesa: aco(8, 0.05, 0.12, 0.77), marrua: aco(10, 0.055, 0.075, 0.76), unimog: aco(6, 0.028, 0.085, 0.8), unimog2: aco(8, 0.042, 0.055, 0.79), mb1113: aco(8, 0.06, 0.095, 0.76), engpes: aco(8, 0.062, 0.078, 0.77),
  rural: aco(10, 0.02, 0.04, 0.5), niva: aco(16, 0.05, 0.038, 0.77), baja: aco(8, 0.06, 0.1, 0.72),
  rubicon: { n: 5, ini: 0, jan: [t(36, 0.4, 9, 0.9, 21), t(72, 0.56, 2.2, 0.9, 8.5)], pf: [[0.18, 0.52], [0.4, 0.52], [0.7, 0.62], [0.95, 0.66]], duas: '#191b1c', r: 0.03 },
  javali: aco(6, 0.03, 0.13, 0.79), montez: aco(12, 0.05, 0.042, 0.78), f1000: { n: 5, ini: 0, jan: [o(25, 0.72, 0.105, 0.056), o(47, 0.72, 0.105, 0.056)], pf: ACO, r: 0, aco: 1 }, d20: aco(8, 0.026, 0.07, 0.82),
  cherokee: { n: 5, ini: 0, jan: [t(36, 0.44, 11, 0.89, 22)], pf: [[0.18, 0.6], [0.4, 0.56], [0.7, 0.5], [0.95, 0.46]], r: 0.05 },
  classeG: { n: 14, ini: 0, jan: [o(180 / 14, 0.85, 0.034, 0.04)], pf: ACO, r: 0, aco: 1 }, f350: aco(8, 0.024, 0.07, 0.8), scout: { n: 4, ini: 45, jan: [t(45, 0.72, 17, 0.8, 20)], pf: ACO, r: 0.02, aco: 1 }, w200: { n: 8, ini: 0, jan: [t(22.5, 0.7, 9, 0.77, 11)], pf: ACO, r: 0.02, aco: 1 }, bronco: aco(10, 0.018, 0.055, 0.8), blazer: aco(10, 0.026, 0.062, 0.8), chief: { n: 8, ini: 0, jan: [t(22.5, 0.5, 6, 0.83, 13)], pf: ACO, r: 0.045, aco: 1 },
  f4000: aco(8, 0.06, 0.09, 0.77), daily: aco(10, 0.045, 0.07, 0.77), c303: aco(8, 0.05, 0.075, 0.74),
  f250: { n: 8, ini: 0, jan: [t(22.5, 0.44, 7, 0.87, 15)], pf: MEIA, r: 0.03 },
  ram: { n: 8, ini: 0, jan: [t(22.5, 0.42, 6, 0.8, 13.5)], pf: [[0.18, 0.6], [0.4, 0.55], [0.82, 0.46], [0.95, 0.5]], r: 0.035 },
  ranger: { n: 6, ini: 11, jan: [t(30, 0.4, 7, 0.91, 14), t(60, 0.6, 2.5, 0.91, 6.5)], poco: [], pf: RASA, r: 0.045 },
  ranger30: { n: 5, ini: 0, jan: [t(36, 0.47, 9, 0.88, 21)], pf: [[0.18, 0.66], [0.36, 0.6], [0.55, 0.4], [0.95, 0.42]], r: 0.09 },
  s10v: { n: 5, ini: 0, jan: [t(36, 0.44, 12, 0.89, 24.5)], pf: MEIA, r: 0.025 },
  s10n: { n: 6, ini: 13, jan: [t(30, 0.52, 3.5, 0.93, 11.5), t(60, 0.38, 3.5, 0.93, 9.5)], pf: RASA, duas: '#1b1d1e', r: 0.03 },
  hilux30: { n: 6, ini: 13, jan: [t(30, 0.55, 4, 0.91, 13), t(60, 0.4, 5.5, 0.91, 6.5)], pf: RASA, r: 0.03 },
  hilux: { n: 10, ini: 0, jan: [t(18, 0.4, 5, 0.87, 12.5)], pf: FUNDA, r: 0.025 },
  triton: { n: 6, ini: 0, jan: [t(30, 0.42, 8, 0.87, 15)], poco: [], pf: MEIA, r: 0.07 },
  tritonS: { n: 6, ini: 7, jan: [t(30, 0.36, 7, 0.93, 20), t(60, 0.44, 2.5, 0.93, 5)], poco: [[[0.36, 42], [0.78, 51.5], [0.78, 54.6], [0.42, 56]], [[0.42, 64], [0.78, 65.4], [0.78, 66.8], [0.4, 66.8]], [[0.36, 18], [0.78, 8.5], [0.78, 7.2], [0.4, 7.2]]], pf: RASA, duas: '#1c2024', r: 0.025 },
  savana: { n: 18, ini: 0, jan: [o(10, 0.815, 0.05, 0.05)], pf: [[0.18, 0.4], [0.42, 0.42], [0.52, 0.56], [0.64, 0.62], [0.76, 0.54], [0.97, 0.36]], r: 0, aco: 1 },
  l200: { n: 6, ini: 8, jan: [t(30, 0.42, 9, 0.88, 17), t(60, 0.5, 2.6, 0.86, 5)], pf: MEIA, r: 0.045 },
  frontier40: { n: 6, ini: 9, jan: [t(30, 0.4, 6.5, 0.91, 16), t(60, 0.72, 1.5, 0.91, 5)], pf: RASA, r: 0.03 },
  frontier23: { n: 5, ini: 15, gira: 42, jan: [t(36, 0.44, 7, 0.93, 16), t(72, 0.5, 3, 0.93, 11)], pf: RASA, duas: '#1d1f21', r: 0.035 },
  troller: { n: 5, ini: 11, jan: [t(36, 0.46, 10, 0.86, 19), t(72, 0.52, 3.6, 0.85, 7)], pf: [[0.18, 0.62], [0.4, 0.56], [0.7, 0.42], [0.95, 0.4]], r: 0.04 },
  troller32: { n: 6, ini: 0, jan: [t(30, 0.44, 9, 0.9, 19)], pf: MEIA, r: 0.03 },
  tr4: { n: 5, ini: 0, jan: [t(36, 0.42, 13, 0.88, 24)], poco: [], pf: MEIA, r: 0.07 },
  jimny: { n: 5, ini: 0, jan: [t(36, 0.42, 12, 0.88, 24)], pf: MEIA, r: 0.05 },
  carajas: { n: 8, ini: 0, jan: [t(22.5, 0.42, 4, 0.85, 16)], pf: FUNDA, r: 0.03 },
};
