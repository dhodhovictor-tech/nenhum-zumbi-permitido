// Turbinas vistas ao lado do motor: caracol quente de ferro, caracol frio de alumínio, atuador e canos. O biturbo tem duas, ligadas em série.
const V = Math.PI * 2, QUENTE = ['#6b5a4e', 0.45, 0.62], FRIO = ['#c4c8c8', 0.65, 0.36];
// caracol: a voluta engorda enquanto dá a volta e sai reta pela tangente. e = eixo em z
function caracol(K, [x, y, z], R, pal, s, ini, sai) {
  const P = a => [x + Math.cos(a) * R * 0.82, y + s * Math.sin(a) * R * 0.82, z], r = k => R * (0.2 + 0.2 * k); for (let i = 0; i < 5; i++) { const a = ini + i / 5 * V * 0.94, b = ini + (i + 1.12) / 5 * V * 0.94; K.tubo([0, 0.33, 0.67, 1].map(t => P(a + (b - a) * t)), r((i + 1) / 5), pal, 10, 7); }
  const f = P(ini + V * 0.94), t = ini + V * 0.94, d = [-Math.sin(t), s * Math.cos(t)]; K.tubo([f, [f[0] + d[0] * R * 0.5, f[1] + d[1] * R * 0.5, z], [f[0] + d[0] * sai, f[1] + d[1] * sai, z]], R * 0.36, pal, 12); return [f[0] + d[0] * sai, f[1] + d[1] * sai, z];
}
function turbina(K, c, R, { s = 1, ini = 0, at = 'aco', sai = R * 1.1 } = {}) {
  const [x, y, z] = c, h = R * 0.62; caracol(K, [x, y, z - h], R, QUENTE, s, ini + 2.6, sai); const f = caracol(K, [x, y, z + h], R * 1.08, FRIO, s, ini, sai);
  K.torno([[0, R * 0.75], [R * 0.2, R * 0.75], [R * 0.24, R * 0.42], [R * 0.9, R * 0.42], [R * 0.95, R * 0.8], [R * 1.1, R * 0.8]], [x, y, z - R * 0.55], [0, 0, 1], 'fundidoE', 20); K.torno([[0, R * 0.8], [R * 0.3, R * 0.62], [R * 0.75, R * 0.52], [R * 0.75, R * 0.42], [R * 0.3, R * 0.4]], [x, y, z + h], [0, 0, 1], FRIO, 22); K.cil([x, y, z + h + R * 0.2], [x, y, z + h + R * 0.24], R * 0.42, 'preto', 20); K.torno([[0, R * 0.16], [R * 0.2, R * 0.12], [R * 0.32, R * 0.07], [R * 0.32, 0]], [x, y, z + h + R * 0.24], [0, 0, 1], 'aco', 12); for (let i = 0; i < 9; i++) { const q = i / 9 * V; K.cx([x + Math.cos(q) * R * 0.25, y + Math.sin(q) * R * 0.25, z + h + R * 0.33], [R * 0.28, R * 0.025, R * 0.16], 'aco', 0, [0.5, 0, q]); } K.torno([[0, R * 0.8], [R * 0.35, R * 0.58], [R * 0.7, R * 0.55], [R * 0.7, 0]], [x, y, z - h], [0, 0, -1], QUENTE, 20);
  K.coroa([x, y, z + h * 0.55], [0, 0, 1], R * 0.72, 6, 0.0035); K.cil([x - R * 1.05, y + R * 0.7, z + h * 0.6], [x - R * 1.05, y + R * 0.7, z + h * 1.35], R * 0.4, at, 16); K.cil([x - R * 1.05, y + R * 0.7, z + h * 0.6], [x - R * 0.9, y + R * 0.5, z - h], 0.0035, 'aco', 6); // panela da válvula
  K.tubo([[x, y + R * 0.4, z], [x + 0.01, y + R * 1.2, z], [x + 0.07, y + R * 1.5, z + 0.02]], 0.006, 'aco', 8); K.tubo([[x, y - R * 0.4, z], [x + 0.03, y - R * 1.1, z], [x + 0.08, y - R * 1.2, z]], 0.009, 'borracha', 8); return f;
}
// id da turbina, c = onde começa o escapamento
export function turbos(K, id, bi, [x, y, z]) {
  const R = { tb0: 0.054, tb1: 0.05, tb2: 0.06, tb3: 0.077, tb4: 0.05, tb5: 0.057 }[id] || 0.054, desce = (a, r) => K.tubo([a, [a[0], a[1] + 0.02, a[2] - 0.05], [x, y + 0.03, z - 0.02], [x, y, z - 0.06]], r, 'escape', 12);
  if (!bi) { const c = [x - 0.03, y + 0.09, z + 0.1]; turbina(K, c, R, { at: { tb1: 'zinco', tb3: 'azul' }[id] || 'preto' }); desce([c[0], c[1], c[2] - R * 1.35], R * 0.5); return; }
  // Nissan: a pequena em cima da grande. Daily: uma do lado da outra; o cano prateado leva o ar de uma para a outra
  const G = R * 1.42, b = [x - 0.035, y + 0.075, z + 0.09], daily = id === 'tb5', a = daily ? [b[0] - G - R * 1.35, b[1] + G * 0.75, z + 0.13] : [x - 0.005, y + 0.075 + G + R * 1.3, z + 0.13], f = turbina(K, b, G, { at: daily ? 'zinco' : 'preto', ini: daily ? 1.5 : 0.4 }); turbina(K, a, R, { at: daily ? 'zinco' : 'latao', ini: daily ? 2.6 : 0.9 });
  K.tubo([f, [f[0] - 0.01, f[1] + 0.03, f[2] + 0.03], [a[0] - R * 0.4, a[1] - R * 0.3, a[2] + R * 2.1], [a[0], a[1], a[2] + R * 1.35]], R * 0.5, daily ? 'preto' : FRIO, 14, 22); K.tubo([[a[0], a[1], a[2] - R * 1.3], [a[0] - 0.01, a[1] - 0.01, a[2] - R * 2.1], [b[0] + G * 0.9, b[1] + G * 0.5, b[2] - G * 0.9]], R * 0.52, QUENTE, 14, 18);
  K.cx([b[0] + G * 0.9, b[1] + G * 0.7, b[2] - G * 0.75], [0.05, 0.05, 0.045], 'fundidoE', 0.008); K.cil([b[0] + G * 0.9, b[1] + G * 0.7, b[2] - G * 0.5], [b[0] + G * 0.9, b[1] + G * 0.7, b[2] - G * 0.1], 0.02, daily ? 'zinco' : 'latao', 14); desce([b[0], b[1], b[2] - G * 1.35], G * 0.45);
}
