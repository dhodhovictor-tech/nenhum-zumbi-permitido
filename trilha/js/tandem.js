// A parte de baixo dos caminhões sem chassi comum. Os Tatras têm a espinha dorsal de espinha.js; o HEMTT tem longarinas e quatro eixos rígidos, ligados de dois em dois por uma gangorra.
// Medidas em metros; x = esquerda, z = frente, altura contada do centro de gravidade.
import * as THREE from 'three';
import { Kit } from './kit.js';
import { EIXO, bola } from './eixos.js';
import { espinha, temEspinha } from './espinha.js';

const V = Math.PI * 2, X = [1, 0, 0], Z = [0, 0, 1], tras = [0, 0, -1], P3 = (x, y, z) => new THREE.Vector3(x, y, z);
export function tandem(b) {
  const { e } = b; b.eixos = []; b.ind = []; b.coil = []; b.cd = []; b.heli = [false, false]; b.EZ = e.eixos || [e.entre / 2, -e.entre / 2];
  if (temEspinha(e)) espinha(b); else longarina(b);
  b.freios(); barras(b);
}
// barra que liga a roda esquerda à direita em cada eixo que esterça. desce: quanto ela passa por baixo do diferencial
function barras(b, desce = b.e.carroceria === 'hemtt' ? 0.2 : 0.05) {
  const e = b.e, R = b.mod.rodas, x = Math.min(e.pn.larg * 0.08 - 0.035, 0.02), L = 2 * (b.bw + x - 0.11), K = new Kit(); K.tubo([[0, 0, 0], [-desce * 0.9, L * 0.16, 0], [-desce, L * 0.3, 0], [-desce, L * 0.7, 0], [-desce * 0.9, L * 0.84, 0], [0, L, 0]], 0.021, 'acoE', 12); for (const y of [0, L]) K.esf([0, y, 0], 0.03, 'acoE', [1, 1, 1], 12);
  const g = K.fim(), H = new Kit(); H.cil([0, 0, 0], [0, 0.42, 0], 0.036, 'preto', 18); H.cil([0, 0.42, 0], [0, 0.44, 0], 0.03, 'acoE', 14); H.cil([0, 0.44, 0], [0, 0.72, 0], 0.017, 'cromo', 12); for (const y of [0, 0.72]) H.esf([0, y, 0], 0.028, 'acoE', [1, 1, 1], 12); const gh = H.fim();
  const ponta = i => () => { const g = R[i], s = i % 2 ? -1 : 1, c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y), lx = s * (x - 0.11), lz = -0.16; return P3(g.position.x + lx * c + lz * n, g.position.y - 0.035, g.position.z - lx * n + lz * c); };
  b.EZ.forEach((z, k) => { if (z < 0) return; const p = ponta(k * 2), q = ponta(k * 2 + 1); b.elos.push({ m: b.malha(g), a: p, b: q, escala: L }); b.elos.push({ m: b.malha(gh), a: b.liso(0.4, b.Y(0.98), z - 0.34), b: () => { const u = q(); return P3(u.x + 0.42, u.y - desce * 0.6 + 0.03, u.z + 0.02); }, escala: 0.72 }); });
}
// amortecedor grosso de caminhão entre dois pontos
function amort(b, a, c, L = 0.6, cor = 'preto') { const C = new Kit(), H = new Kit(); C.cil([0, 0.03, 0], [0, L * 0.55, 0], 0.042, cor, 18); C.torno([[-0.03, 0], [-0.03, 0.03], [0.03, 0.03], [0.03, 0]], [0, 0, 0], Z, 'acoE', 14); H.cil([0, 0.03, 0], [0, L * 0.62, 0], 0.016, 'cromo', 12); H.torno([[0.02, 0.03], [0.03, 0.05], [0.24, 0.05], [0.24, 0.045]], [0, 0, 0], [0, 1, 0], 'preto', 18); H.torno([[-0.03, 0], [-0.03, 0.03], [0.03, 0.03], [0.03, 0]], [0, 0, 0], Z, 'acoE', 14); b.elos.push({ m: b.malha(C.fim()), a, b: c }); b.elos.push({ m: b.malha(H.fim()), a: c, b: a }); }
// feixe de molas deitado ao longo de y, com as pontas viradas para +z (para cima, quando vai de um eixo para o de trás)
function feixe(K, L, n, w, arco, base = 0) { for (let i = 0; i < n; i++) { const l = L * (1 - i * 0.72 / n), g = new THREE.BoxGeometry(w, l, 0.014, 1, 16, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const t = p.getY(k) / (L / 2); p.setZ(k, p.getZ(k) + base - i * 0.0158 + arco * t * t); p.setY(k, p.getY(k) + L / 2); } K.p(g, 'acoE'); } }

// ---------------------------------------------------------------- longarinas, quatro eixos rígidos e gangorras
function longarina(b) {
  const { e } = b, K = new Kit(), Y = b.Y, EZ = e.eixos, T = EIXO.oshk, dx = -0.1, w = b.bw - 0.12, xs = 0.56, yq = Y(1.04), zc = 0.02, yt = Y(0.98), D = EZ[0] - EZ[1];
  // travessas, câmbio automático, caixa e cárter
  for (const z of [4.4, EZ[0] + 0.5, EZ[1] - 0.55, 0.9, -0.95, EZ[2] + 0.55, EZ[3] - 0.5]) K.cx([0, Y(1.14), z], [0.8, 0.14, 0.09], 'chassi', 0.012); K.cx([0, Y(1.3), 2.3], [0.44, 0.34, 1.15], 'fundidoE', 0.05); K.cx([0, Y(1.1), 2.35], [0.34, 0.1, 0.95], 'aluminio', 0.04); K.par(() => { for (let i = 0; i < 8; i++) K.paraf([0.15, Y(1.06), 1.95 + i * 0.11], [0, -1, 0], 0.009); });
  K.torno([[0, 0.3], [0.08, 0.3], [0.16, 0.24], [0.62, 0.22], [0.66, 0.16], [0.8, 0.14], [0.8, 0]], [0, Y(1.28), 1.72], tras, 'aluminio', 28); for (let i = 0; i < 5; i++) K.torno([[0, 0.226], [0.014, 0.235], [0.028, 0.226]], [0, Y(1.28), 1.52 - i * 0.1], tras, 'aluminio', 28); K.cx([0, Y(1.02), 1.33], [0.32, 0.08, 0.5], 'preto', 0.02); K.cil([0, Y(1.28), 0.92], [0, Y(1.22), 0.24], 0.05, 'acoE', 16);
  K.cx([-0.04, Y(1.1), zc], [0.5, 0.46, 0.36], 'fundido', 0.05); for (let i = 0; i < 4; i++) K.cx([-0.04, Y(1.1), zc - 0.12 + i * 0.08], [0.52, 0.47, 0.012], 'fundido', 0.003); K.coroa([-0.04, Y(1.2), zc + 0.18], Z, 0.14, 8, 0.011); for (const q of [-1, 1]) { K.cil([dx, yt, zc + q * 0.17], [dx, yt, zc + q * 0.25], 0.075, 'fundidoE', 20); K.coroa([dx, yt, zc + q * 0.21], [0, 0, q], 0.055, 6, 0.008); }
  // feixe por cima de cada gangorra, preso no meio da longarina
  const forte = e.m.mola > 1.1; for (const zm of [(EZ[0] + EZ[1]) / 2, (EZ[2] + EZ[3]) / 2]) K.par(() => { const n0 = K.g.length; feixe(K, 1.36, forte ? 11 : 9, 0.1, 0.05); for (const g of K.g.slice(n0)) { g.translate(0, -0.68, 0); g.rotateX(-Math.PI / 2); g.translate(xs, yq - 0.02, zm); } K.cx([xs, yq - 0.1, zm], [0.15, 0.13, 0.26], 'chassi', 0.02); for (const z of [-0.09, 0.09]) K.tubo([[xs - 0.065, yq - 0.14, zm + z], [xs - 0.065, yq + 0.02, zm + z], [xs + 0.065, yq + 0.02, zm + z], [xs + 0.065, yq - 0.14, zm + z]], 0.013, 'zinco', 8); for (const z of [-0.64, 0.64]) { K.cx([0.52, yq + 0.07, zm + z], [0.16, 0.16, 0.1], 'chassi', 0.015); } K.cil([0.45, Y(0.68), zm], [xs + 0.1, Y(0.68), zm], 0.06, 'chassi', 20); K.cx([xs - 0.02, Y(0.84), zm], [0.1, 0.34, 0.16], 'chassi', 0.02); K.coroa([xs + 0.1, Y(0.68), zm], X, 0.042, 6, 0.01); });
  K.par(() => { for (const z of [4.4, 0.9, -0.95]) K.cx([0.43, Y(1.02), z], [0.12, 0.06, 0.16], 'chassi', 0.01); }); K.tubo([[0.36, Y(1.06), 4.2], [0.36, Y(1.06), 0.5], [0.36, Y(1.06), -4.2]], 0.007, 'aco', 6);
  b.malha(K.fim()); b.fixoGeo = b.lixo.at(-1);
  // eixos: os de dentro têm saída dos dois lados, porque o cardã atravessa para o eixo da ponta
  const bico = []; b.ind = [false, false, false, false]; b.eixos = EZ.map((z, k) => { const Q = new Kit(), s = z > 0 ? 1 : -1, bl = z > 0 ? e.m.bloqD : e.m.bloqT, B = z > 0 ? e.bolaBD : e.bolaBT, zp = bola(Q, 'oshk', T, dx, 0, B, s, bl, w); Q.cil([dx, 0, zp + s * 0.02], [dx, 0, zp], B * 0.42, 'acoE', 20); const meio = k === 1 || k === 2; if (meio) { Q.cil([dx, B * 0.1, s * B * 0.5], [dx, B * 0.1, s * (B * 1.05)], B * 0.34, 'fundidoE', 20); Q.cil([dx, B * 0.1, s * (B * 1.05)], [dx, B * 0.1, s * (B * 1.2)], B * 0.28, 'acoE', 18); }
    bico.push([zp, meio ? s * B * 1.2 : 0, meio ? B * 0.1 : 0]);
    for (const q of [-1, 1]) { Q.torno([[0, 0.085], [0.02, 0.12], [0.05, 0.125], [0.05, 0]], [q * (w - 0.05), 0, 0], [q, 0, 0], T.cor, 26); Q.coroa([q * (w - 0.04), 0, 0], [-q, 0, 0], 0.11, 10, 0.009); Q.cx([q * xs, -0.02, 0], [0.16, 0.23, 0.22], 'fundidoE', 0.03); Q.cil([q * 0.42, 0.09, -s * 0.12], [q * 0.42, 0.09, -s * 0.28], 0.075, 'preto', 20); Q.cil([q * 0.42, 0.09, -s * 0.12], [q * (w - 0.04), 0.06, -s * 0.13], 0.016, 'aco', 10); }
    return b.malha(Q.fim()); });
  const G = new Kit(), S = [[0, 0.075], [0.12, 0.09], [D * 0.35, 0.11], [D * 0.5, 0.135], [D * 0.65, 0.11], [D - 0.12, 0.09], [D, 0.075]], pos = []; for (let i = 0; i < S.length - 1; i++) { const [y0, h0] = S[i], [y1, h1] = S[i + 1], x = 0.045, F = [[[x, y0, -h0], [x, y1, -h1], [x, y1, h1], [x, y0, h0]], [[-x, y0, h0], [-x, y1, h1], [-x, y1, -h1], [-x, y0, -h0]], [[-x, y0, h0], [x, y0, h0], [x, y1, h1], [-x, y1, h1]], [[x, y0, -h0], [-x, y0, -h0], [-x, y1, -h1], [x, y1, -h1]]]; for (const [p, q, r, t] of F) pos.push(...p, ...q, ...r, ...p, ...r, ...t); } G.solta(pos, 'chassi', 0.5); for (const y of [0, D]) { G.cil([-0.075, y, 0], [0.075, y, 0], 0.1, 'chassi', 24); G.cil([-0.085, y, 0], [0.085, y, 0], 0.055, 'borracha', 18); } G.cil([-0.08, D / 2, 0], [0.08, D / 2, 0], 0.115, 'chassi', 26); const gG = G.fim();
  for (const k of [0, 2]) for (const s of [1, -1]) { b.elos.push({ m: b.malha(gG), a: b.noEixo(k, s * (xs + 0.02), -0.13, 0), b: b.noEixo(k + 1, s * (xs + 0.02), -0.13, 0) }); for (const u of [0, 1]) amort(b, b.noEixo(k + u, s * 0.36, 0.08, u ? -0.1 : 0.1), b.liso(s * 0.4, Y(1.2), EZ[k + u] + (u ? -0.26 : 0.26)), 0.55, e.m.amortecedor === 'am0' ? 'preto' : 'amarelo'); }
  // cardãs: caixa → eixo de dentro → eixo da ponta
  b.cardas([[P3(dx, yt, zc + 0.25), b.noEixo(1, dx, 0, bico[1][0])], [b.noEixo(1, dx, bico[1][2], bico[1][1]), b.noEixo(0, dx, 0, bico[0][0])], [P3(dx, yt, zc - 0.25), b.noEixo(2, dx, 0, bico[2][0])], [b.noEixo(2, dx, bico[2][2], bico[2][1]), b.noEixo(3, dx, 0, bico[3][0])]], 1.5);
}
