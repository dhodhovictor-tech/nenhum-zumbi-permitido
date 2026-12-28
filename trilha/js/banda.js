// Desenho da banda de rodagem e letras da lateral, pelas pranchas do catálogo de pneus. Um caso por família de desenho.
// b(largura, comprimento, x, ângulo, giro, inclinação) põe um cravo; l = meia largura da banda, R = raio do pneu.
import * as THREE from 'three';
export const ALTURA = { mi: 0.02, at: 0.013, ro: 0.011, ko: 0.014, xa: 0.017, km: 0.022, mt: 0.023, tr: 0.026, cr: 0.028, og: 0.036, op: 0.04, si: 0.03, sf: 0.032, lm: 0.03 };
const V = Math.PI * 2, LADOS = [-1, 1];
const DES = {
  // militar: garra reta de lado e miolo torto
  mi(b, l, R) { roda(24, (g, s) => { b(l * 0.72, R * 0.13, s * l * 0.52, 0, g); b(l * 0.3, R * 0.12, s * l * 0.12, s * 0.7, g + 0.06); b(l * 0.2, R * 0.12, s * l * 0.93, 0, g, -s * 0.9); }); },
  // misto de fábrica
  at(b, l, R) { for (let i = 0; i < 36; i++) { for (const x of [-0.36, 0, 0.36]) b(l * 0.31, R * 0.12, x * l, 0.35, (i + (x ? 0.5 : 0)) / 36 * V); for (const s of LADOS) b(l * 0.26, R * 0.125, s * l * 0.74, -0.12 * s, (i + 0.25) / 36 * V); } },
  // rodoviário (Scorpion ATR, Grandtrek): três nervuras quase contínuas, sulco reto
  ro(b, l, R) { for (let i = 0; i < 40; i++) { for (const x of [-0.34, 0, 0.34]) b(l * 0.27, R * 0.143, x * l, x ? 0.14 * Math.sign(x) : -0.12, (i + (x ? 0.5 : 0)) / 40 * V); for (const s of LADOS) b(l * 0.32, R * 0.118, s * l * 0.76, s * 0.1, i / 40 * V); } },
  // KO3, AT-980, Brutus: blocos em zigue-zague que se travam, ombro dentado
  ko(b, l, R) { const N = 30; for (let i = 0; i < N; i++) { [-0.45, -0.15, 0.15, 0.45].forEach((x, k) => { const z = (i + (k % 2) * 0.5) / N * V; b(l * 0.27, R * 0.075, x * l, 0.75, z); b(l * 0.24, R * 0.07, (x + 0.02) * l, -0.55, z + 0.09); }); for (const s of LADOS) { b(l * (i % 2 ? 0.3 : 0.22), R * 0.14, s * l * 0.76, -s * 0.22, (i + 0.25) / N * V); if (i % 2) b(l * 0.22, R * 0.13, s * l * 0.96, 0, (i + 0.25) / N * V, -s * 1.1); } } },
  // X-AT: bloco grande e irregular
  xa(b, l, R) { roda(20, (g, s, i) => { b(l * 0.42, R * 0.15, s * l * 0.22, s * (i % 2 ? 0.9 : 0.15), g); b(l * 0.2, R * 0.1, s * l * 0.48, -s * 0.5, g + 0.13); b(l * (i % 2 ? 0.36 : 0.26), R * 0.2, s * l * 0.77, -s * 0.1, g + 0.1); if (i % 2) b(l * 0.24, R * 0.18, s * l * 0.97, 0, g + 0.1, -s * 1.05); }); },
  // KM3: blocos inclinados em leque no miolo e ombro grosso
  km(b, l, R) { const N = 20; for (let i = 0; i < N; i++) { const q = i % 2 ? 1 : -1; for (const x of [-0.34, 0, 0.34]) b(l * 0.3, R * 0.18, x * l, q * 0.42 + x * 0.5, (i + x * 0.6) / N * V); b(l * 0.2, R * 0.07, q * l * 0.17, -q * 0.7, (i + 0.5) / N * V); for (const s of LADOS) { b(l * (i % 2 ? 0.4 : 0.32), R * 0.19, s * l * 0.76, -s * 0.16, (i + 0.35) / N * V); b(l * 0.26, R * 0.12, s * l * 0.98, 0, (i + 0.35) / N * V, -s * 1.05); } } },
  // RAZR MT, Bighorn, Scorpion MTR, Insano: cravo em S no miolo, garra alternada no ombro
  mt(b, l, R) { roda(19, (g, s, i) => { b(l * 0.34, R * 0.12, s * l * 0.14, s * 0.95, g); b(l * 0.3, R * 0.11, s * l * 0.36, s * 0.3, g + 0.09); b(l * 0.44, R * 0.17, s * l * 0.72, -s * 0.16, g + 0.12); if (i % 2) b(l * 0.3, R * 0.15, s * l * 0.97, 0, g + 0.12, -s * 0.95); }); },
  // Trepador: espinha de peixe com garra em degrau
  tr(b, l, R) { roda(20, (g, s, i) => { b(l * 0.56, R * 0.13, s * l * 0.25, s * 0.62, g); b(l * 0.5, R * 0.16, s * l * 0.7, s * 0.14, g - 0.13); b(l * (i % 2 ? 0.34 : 0.24), R * 0.15, s * l * 0.98, 0, g - 0.14, -s * 1.05); }); },
  // Creepy Crawler: blocos quase hexagonais, bem separados
  cr(b, l, R) { const N = 16; for (let i = 0; i < N; i++) { const g = i / N * V, m = (i + 0.5) / N * V; for (const s of LADOS) { b(l * 0.4, R * 0.19, s * l * 0.25, 0, g); b(l * 0.28, R * 0.27, s * l * 0.25, 0, g); b(l * 0.42, R * 0.2, s * l * 0.77, s * 0.12, m); b(l * 0.34, R * 0.17, s * l * 1.0, 0, m, -s * 1.05); } b(l * 0.34, R * 0.15, 0, 0, m); } },
  // Ogro recapado: pás transversais quase retas, abertas no meio
  og(b, l, R) { const N = 19; for (let i = 0; i < N; i++) for (const s of LADOS) { const g = i / N * V; b(l * 0.52, R * 0.105, s * l * 0.32, s * 0.24, g); b(l * 0.5, R * 0.11, s * l * 0.76, 0, g - 0.03); b(l * 0.38, R * 0.12, s * l * 1.0, 0, g - 0.03, -s * 1.1); } },
  // Ogro Pro: pás curvas e alternadas
  op(b, l, R) { roda(16, (g, s) => { b(l * 0.42, R * 0.12, s * l * 0.17, s * 0.7, g + 0.04); b(l * 0.42, R * 0.13, s * l * 0.5, s * 0.3, g - 0.05); b(l * 0.42, R * 0.15, s * l * 0.83, -s * 0.06, g - 0.08); b(l * 0.36, R * 0.14, s * l * 1.01, 0, g - 0.08, -s * 1.1); }); },
  // Mamute, estilo Simex: corrente no meio e garra larga de cada lado
  si(b, l, R) { for (let i = 0; i < 34; i++) for (const s of LADOS) b(l * 0.17, R * 0.125, s * l * 0.11, s * 0.3, i / 34 * V); roda(17, (g, s) => { b(l * 0.4, R * 0.15, s * l * 0.44, s * 0.42, g); b(l * 0.42, R * 0.17, s * l * 0.78, -s * 0.06, g - 0.06); b(l * 0.32, R * 0.15, s * l * 1.0, 0, g - 0.06, -s * 1.05); }); },
  // Sem Fronteira: cravo direcional em V
  sf(b, l, R) { roda(18, (g, s) => { b(l * 0.5, R * 0.12, s * l * 0.2, s * 0.85, g); b(l * 0.46, R * 0.14, s * l * 0.55, s * 0.55, g - 0.15); b(l * 0.36, R * 0.17, s * l * 0.86, s * 0.1, g - 0.23); b(l * 0.3, R * 0.14, s * l * 1.0, 0, g - 0.23, -s * 1.05); }); },
  // Lameiro 7.50: garra de trator, que cruza o meio
  lm(b, l, R) { roda(14, (g, s) => { b(l * 0.8, R * 0.1, s * l * 0.22, s * 0.62, g); b(l * 0.62, R * 0.13, s * l * 0.76, s * 0.2, g - 0.17); b(l * 0.4, R * 0.13, s * l * 1.0, 0, g - 0.19, -s * 1.1); }); },
};
const roda = (N, f) => { for (let i = 0; i < N; i++) for (const s of LADOS) f((i + (s > 0 ? 0.5 : 0)) / N * V, s, i); };
export const banda = (des, bloco, l, R) => (DES[des] || DES.at)(bloco, l, R);

// anel com as letras da lateral: 'MARCA|MODELO'. Branca nos que têm letra branca, preto no preto nos outros
export function letras(pn, a, h, l) {
  const T = 512, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'), re = a + h * 0.8, f = T / 2 / re, r = (a + h * 0.53) * f, tam = h * 0.27 * f;
  x.fillStyle = pn.branca ? '#e9e6dc' : '#474441'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${tam}px "Saira Semi Condensed", Arial, sans-serif`;
  pn.letra.split('|').forEach((t, k) => { const larg = [...t].map(q => x.measureText(q).width + tam * 0.1), tot = larg.reduce((s, v) => s + v, 0); let u = -tot / 2; [...t].forEach((q, i) => { const g = (u + larg[i] / 2) / r; u += larg[i]; x.save(); x.translate(T / 2, T / 2); x.rotate(k ? Math.PI - g : g); x.translate(0, -r); if (k) x.rotate(Math.PI); x.fillText(q, 0, 0); x.restore(); }); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const g = new THREE.RingGeometry(a + h * 0.36, re, 48, 1); g.rotateY(Math.PI / 2); g.translate(l * 1.004, 0, 0); return { g, t };
}
