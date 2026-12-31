// Pneu e roda. O pneu tem banda em relevo, lateral com nome, frisos e garras de cada família; a roda tem furo de verdade.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from '../lib/BufferGeometryUtils.js';
import { ALTURA, banda, riscos, garras, paraU } from './banda.js';
import { Kit } from './kit.js';
import { DESENHOS } from './desenhos.js';
import { fatia, FINO } from './escultura.js';
const V = Math.PI * 2, lin = (c) => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
const tela = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
// altura em cinza -> mapa de normais
function relevo(c, forca) {
  const n = c.width, d = c.getContext('2d').getImageData(0, 0, n, n).data, s = new Uint8Array(n * n * 4), h = (x, y) => d[((y + n) % n * n + (x + n) % n) * 4] / 255;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (h(x + 1, y) - h(x - 1, y)) * forca, dy = (h(x, y - 1) - h(x, y + 1)) * forca, l = Math.hypot(dx, dy, 1), i = ((n - 1 - y) * n + x) * 4; s[i] = 127.5 - dx / l * 127; s[i + 1] = 127.5 - dy / l * 127; s[i + 2] = 127.5 + 127 / l; s[i + 3] = 255; }
  const t = new THREE.DataTexture(s, n, n); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// o torno do three sai com a face para dentro: vira
const vira = g => { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] *= -1; return g; };
const cor = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// relevo da lateral, copiado de fotos: peças [u, f] com u em passos da banda (0 = meio da primeira garra do ombro) e f do talão (0) ao topo (1). A banda cobre de 0,66 para cima
const q4 = (a, b, f, g = 0.72, d = 0) => [[a + d, g], [a, f], [b, f], [b + d, g]];
const LADO = {
  at: [q4(-0.2, 0.2, 0.58)], mi: [q4(-0.28, 0.12, 0.55)],
  ko: [[[-0.45, 0.72], [-0.4, 0.53], [-0.18, 0.49], [0.04, 0.5], [0.14, 0.57], [0.02, 0.72]], [[0.2, 0.53], [0.29, 0.495], [0.38, 0.53], [0.29, 0.56]], [[0.12, 0.72], [0.24, 0.6], [0.44, 0.58], [0.42, 0.72]]],
  k3: [[[-0.46, 0.72], [-0.36, 0.6], [-0.46, 0.49], [-0.1, 0.49], [0, 0.6], [-0.1, 0.72]], [[0.04, 0.72], [0.14, 0.6], [0.04, 0.49], [0.4, 0.49], [0.5, 0.6], [0.4, 0.72]]],
  br: [[[-0.45, 0.72], [-0.25, 0.53], [-0.05, 0.72]], [[0.05, 0.72], [0.25, 0.58], [0.45, 0.72]]],
  ra: [[[-0.45, 0.49], [-0.32, 0.66], [-0.06, 0.66], [0.02, 0.49], [-0.12, 0.55], [-0.3, 0.55]], [[0.1, 0.72], [0.16, 0.6], [0.13, 0.49], [0.39, 0.49], [0.36, 0.6], [0.42, 0.72]]],
  ro: [q4(-0.45, -0.28, 0.59, 0.72, -0.03), q4(0.05, 0.22, 0.59, 0.72, -0.03), [[-0.5, 0.56], [0, 0.53], [0.42, 0.57], [0.1, 0.565], [-0.2, 0.555]]],
  ta: [q4(-0.42, -0.1, 0.6), [[0.02, 0.72], [0.06, 0.53], [0.32, 0.52], [0.38, 0.6], [0.44, 0.72]]],
  ga: [0.51, 0.56, 0.61].map((f, i) => [[-0.45 + i * 0.08, f], [-0.1 + i * 0.08, f], [-0.06 + i * 0.08, f + 0.03], [-0.41 + i * 0.08, f + 0.03]]).concat([0.51, 0.56, 0.61].map((f, i) => [[0.05 + i * 0.08, f], [0.35 + i * 0.08, f], [0.39 + i * 0.08, f + 0.03], [0.09 + i * 0.08, f + 0.03]])),
  xa: [[[-0.5, 0.6], [-0.2, 0.52], [0.28, 0.495], [0.5, 0.6], [0.1, 0.565]], q4(-0.4, -0.1, 0.63), q4(0.1, 0.4, 0.63)],
  gt: [], g5: [[[-0.3, 0.62], [0, 0.52], [0.12, 0.62]]],
  bt: [[[-0.48, 0.72], [-0.4, 0.55], [-0.2, 0.5], [-0.02, 0.56], [0.02, 0.72]], [[0.06, 0.72], [0.14, 0.58], [0.28, 0.53], [0.42, 0.59], [0.44, 0.72]]],
  km: [[[-0.48, 0.72], [-0.36, 0.62], [-0.46, 0.53], [-0.3, 0.48], [0.08, 0.49], [0.18, 0.56], [0.08, 0.72]], [[0.24, 0.54], [0.33, 0.5], [0.42, 0.54]], q4(0.2, 0.4, 0.63)],
  rz: [q4(-0.42, -0.12, 0.49, 0.72, -0.12), q4(0.1, 0.36, 0.57, 0.72, -0.08)],
  bh: [[[-0.42, 0.72], [-0.32, 0.49], [0.18, 0.49], [0.4, 0.56], [0.06, 0.56], [-0.04, 0.61], [0.3, 0.61], [0.26, 0.72]]],
  pm: [[[-0.48, 0.72], [-0.48, 0.49], [-0.44, 0.48], [0.4, 0.53], [0.46, 0.56], [0.46, 0.72]]],
  tr: [q4(-0.4, -0.12, 0.4), q4(0.08, 0.34, 0.53)], trr: [q4(-0.42, -0.2, 0.58), q4(-0.1, 0.08, 0.63), q4(0.18, 0.4, 0.56)],
  cr: [[[-0.42, 0.72], [-0.26, 0.43], [0.02, 0.43], [0.18, 0.72]], q4(0.27, 0.42, 0.53)],
  op: [q4(-0.17, -0.03, 0.46), q4(0.03, 0.17, 0.46)], o3: [q4(-0.18, -0.02, 0.44), q4(0.02, 0.18, 0.44)], og: [q4(-0.15, 0.15, 0.47)],
  si: [q4(-0.09, 0.09, 0.54)], nm: [q4(-0.09, 0.09, 0.52)], sf: [q4(-0.13, 0.13, 0.5)], ig: [q4(-0.17, -0.06, 0.48), q4(-0.02, 0.06, 0.48), q4(0.1, 0.17, 0.48)],
  in: [0.44, 0.51, 0.58, 0.65].map(f => [[-0.15, f], [0.15, f], [0.15, f + 0.05], [-0.15, f + 0.05]]), mp: [q4(-0.17, 0.17, 0.53)], rj: [q4(-0.24, 0.24, 0.55)], fr: [q4(-0.2, 0.2, 0.52, 0.72, 0.1)],
  xl: [q4(-0.24, 0.24, 0.5)], m8: [q4(-0.27, 0.27, 0.5)], mt: [q4(-0.15, 0.15, 0.5)], ps: [q4(-0.24, 0.24, 0.52)], r2: [q4(-0.12, 0.12, 0.42)],
  bg: [q4(-0.2, -0.02, 0.5), q4(0.04, 0.2, 0.44), q4(0.36, 0.6, 0.57)], ts: [q4(-0.1, 0.1, 0.5), q4(0.4, 0.58, 0.56)],
  bb: [[[-0.44, 0.72], [-0.44, 0.56], [-0.3, 0.49], [0.12, 0.49], [0.12, 0.545], [-0.18, 0.57], [-0.18, 0.72]], [[0.02, 0.72], [0.02, 0.6], [0.28, 0.555], [0.42, 0.61], [0.42, 0.72]]],
  xs: [q4(-0.16, -0.045, 0.43), q4(0.045, 0.16, 0.43), [[-0.045, 0.6], [-0.045, 0.52], [0.045, 0.52], [0.045, 0.6]], q4(0.36, 0.62, 0.53)],
};
const FRISO = { gt: [0.22, 0.5, 0.55, 0.6], ro: [0.22, 0.58], ta: [0.22, 0.6], ga: [0.22, 0.49], g5: [0.22, 0.5], at: [0.24, 0.5], mi: [0.24, 0.48], ko: [0.22, 0.27], k3: [0.22, 0.27], km: [0.22, 0.27], og: [0.24, 0.42], op: [0.24, 0.4], fr: [0.24, 0.3, 0.45], lm: [0.24], xl: [0.24, 0.44], m8: [0.22, 0.46], mt: [0.24, 0.44], ps: [0.24, 0.48], r2: [0.22, 0.4] };
const GROSSO = ['tr', 'cr', 'op', 'o3', 'og', 'si', 'nm', 'sf', 'ig', 'in', 'mp', 'rj', 'fr', 'mi', 'xl', 'm8', 'mt', 'ps', 'r2', 'bg', 'ts', 'xs'];
// jeito do letreiro de cada marca: c = letra vazada, l = largura, i = inclinada
const LETRA = { 'MICKEY THOMPSON': { c: 1, l: 1.16 }, 'SUPER SWAMPER': { c: 1, l: 1.08 }, MAXXIS: { l: 1.18 }, BFGoodrich: { i: -0.12 }, YOKOHAMA: { l: 1.12 }, DUNLOP: { i: -0.2 }, Continental: { l: 1.05 }, MITAS: { l: 1.2 }, 'GENIUS TYRES': { c: 1, l: 1.05 }, GENIUS: { c: 1 }, MUTANTE: { c: 1, l: 1.1 } };

// a = raio da roda, R = raio do pneu
function lateral(pn, a, R) {
  const T = FINO ? 2048 : 1024, z2 = T / 1024, H = tela(T), C = tela(T), h = H.getContext('2d'), c = C.getContext('2d'), u = T / 2 / R, alt = R - a, rr = f => (a + alt * f) * u; h.fillStyle = '#6a6a6a'; h.fillRect(0, 0, T, T); c.fillStyle = '#3e3e40'; c.fillRect(0, 0, T, T);
  for (const x of [h, c]) { x.translate(T / 2, T / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; }
  // borda do talão, frisos finos e degrau do protetor de aro
  h.lineWidth = alt * 0.1 * u; h.strokeStyle = '#8a8a8a'; h.beginPath(); h.arc(0, 0, rr(0.13), 0, V); h.stroke(); for (const f of FRISO[pn.des] || FRISO.at) { h.lineWidth = 3 * z2; h.strokeStyle = '#a8a8a8'; h.beginPath(); h.arc(0, 0, rr(f), 0, V); h.stroke(); }
  // anel de risquinhos do molde, junto do protetor de aro
  if (FINO) { h.lineWidth = 1.6; h.strokeStyle = '#8c8c8c'; for (let i = 0; i < 300; i++) { const g = i / 300 * V; h.beginPath(); h.moveTo(Math.sin(g) * rr(0.165), -Math.cos(g) * rr(0.165)); h.lineTo(Math.sin(g + 0.012) * rr(0.2), -Math.cos(g + 0.012) * rr(0.2)); h.stroke(); } }
  if (pn.fb) { c.strokeStyle = '#eceae0'; c.lineWidth = alt * 0.3 * u; c.beginPath(); c.arc(0, 0, rr(0.33), 0, V); c.stroke(); h.lineWidth = 4 * z2; h.strokeStyle = '#b4b4b4'; for (const f of [0.18, 0.48]) { h.beginPath(); h.arc(0, 0, rr(f), 0, V); h.stroke(); } } // faixa branca, com o nome só em relevo
  const [marca, modelo] = (pn.letra || '').split('|'), J = LETRA[marca] || {};
  const arco = (t, f, tam, centro, baixo, dentro, corT, jt = {}) => { const F = `800 ${tam}px "Saira Semi Condensed", Arial, sans-serif`, lg = jt.l || 1; h.font = c.font = F; const l = [...t].map(q => h.measureText(q).width * lg + tam * 0.09), tot = l.reduce((s, v) => s + v, 0), r = rr(f); let k = -tot / 2; [...t].forEach((q, i) => { const g = (k + l[i] / 2) / r; k += l[i]; for (const x of [h, c]) { if (x === c && (!corT || pn.fb)) continue; x.save(); x.rotate(centro + (baixo ? -g : g)); x.translate(0, -r); if (baixo) x.rotate(Math.PI); x.transform(lg, 0, jt.i || 0, 1, 0, 0); const k1 = x === h ? dentro ? '#c8c8c8' : '#f4f4f4' : corT; if (jt.c) { x.lineWidth = tam * 0.17; x.strokeStyle = k1; x.strokeText(q, 0, 0); x.fillStyle = x === h ? '#7a7a7a' : '#3e3e40'; x.fillText(q, 0, 0); } else { x.fillStyle = k1; x.fillText(q, 0, 0); } x.restore(); } }); };
  const zona = GROSSO.includes(pn.des) ? 0.34 : 0.37, tam = alt * u * (GROSSO.includes(pn.des) ? 0.16 : 0.2);
  if (marca) { const k = pn.branca ? '#e6e5df' : '#5a5a5c'; arco(marca, zona, tam * Math.min(1, 15 / marca.length / (J.l || 1)), 0, 0, 0, k, J); arco(modelo, zona, tam * Math.min(1, 15 / modelo.length / (J.l || 1)), Math.PI, 1, 0, k, J); }
  const med = pn.medida || (pn.info || '').split(',')[0]; for (const [g, t] of [[V / 4, med], [-V / 4, med], [V / 8 * 1.0, pn.diag ? 'DIAGONAL' : 'RADIAL'], [-V / 8 * 3.0, 'M+S  LT']]) if (t) { const mi = g !== V / 4 && g !== -V / 4; arco(t, mi ? 0.31 : zona, tam * (mi ? 0.3 : 0.5), g, 0, 1, '#4d4d4f'); }
  if (FINO) { const lb = Math.round(pn.d * pn.larg * 210); for (const [g, t] of [[0, 'TUBELESS   ·   ' + (pn.diag ? 'NYLON' : 'STEEL BELTED RADIAL')], [Math.PI, `MAX LOAD ${Math.round(lb * 0.4536)} KG (${lb} LBS) COLD`], [V / 4, 'DOT  4X4  BAR'], [-V / 4, 'MOUNT ON APPROVED RIMS ONLY']]) arco(t, 0.245, tam * 0.24, g, 0, 1, '#48484a'); }
  // desfoca um pouco o relevo para a quina pegar luz
  const D = tela(T), x = D.getContext('2d'); x.filter = `blur(${1.3 * z2}px)`; x.drawImage(H, 0, 0); return { map: cor(C), normalMap: relevo(D, 3.2) };
}
// cortes da banda: uma repetição do desenho por imagem, na mesma escala do decalque. A coluna da beirada fica lisa
function cortes(des) {
  const d = riscos(des), T = d ? 512 : 8, H = tela(T), C = tela(T), h = H.getContext('2d'), c = C.getContext('2d'); h.fillStyle = '#ddd'; h.fillRect(0, 0, T, T); c.fillStyle = '#fff'; c.fillRect(0, 0, T, T);
  if (d) for (const [x, k] of [[h, '#111'], [c, '#3c3c3c']]) { x.setTransform(T / 620, 0, 0, -T / d.p, 0, T); x.strokeStyle = k; x.lineJoin = 'round'; for (const [L, w] of [[d.finas, 3.6], [d.grossas, 8]]) { x.lineWidth = w; for (const l of L) for (let i = -2; i <= 2; i++) { x.beginPath(); l.forEach(([a, b], q) => x[q ? 'lineTo' : 'moveTo'](a, b + i * d.p)); x.stroke(); } } }
  { const n = T * T / 9; for (let i = 0; d && i < n; i++) { h.fillStyle = i & 1 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'; h.setTransform(1, 0, 0, 1, 0, 0); h.fillRect(Math.random() * T, Math.random() * T, 1.6, 1.6); } } // grão da borracha
  const r = { map: cor(C), normalMap: relevo(H, 1.9) }; for (const t of [r.map, r.normalMap]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return r;
}
const GUARDA = new Map();
function pele(pn, a, R) { const k = pn.id + (pn.fb ? '+b' : ''); let p = GUARDA.get(k); if (!p) { p = { l: lateral(pn, a, R), b: cortes(pn.des) }; GUARDA.set(k, p); if (GUARDA.size > (FINO ? 3 : 6)) { const [x, q] = GUARDA.entries().next().value; GUARDA.delete(x); for (const t of [q.l, q.b]) { t.map.dispose(); t.normalMap.dispose(); } } } return p; }

// recorta um contorno por uma linha: fica o lado em que s*(p[e]-c) >= 0
const corta = (P, e, c, s) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], u = s * (a[e] - c), v = s * (b[e] - c); if (u >= 0) o.push(a); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
export function pneu(pn, R, L) {
  const a = Math.min((pn.aro || 16) * 0.0127, R * 0.62), des = pn.des, l = L / 2, h = R - a, alto = Math.min(ALTURA[des] || 0.014, h * 0.23) * (R / 0.42), t = [], coroa = pn.diag ? 0.016 : 0.009, desce = h * 0.33;
  const pinta = (g, c) => { const n = g.attributes.position.count, k = lin(c), q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set(k, i * 3); g.setAttribute('color', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2).fill(0.004), 2)); return g.index ? g.toNonIndexed() : g; };
  // casca do pneu: x (0 no meio, 1,36 no pé do ombro) e fundo f (0 = topo do cravo, 1 = fundo do sulco) viram posição e direção
  const casca = (x, f) => { const s = Math.abs(x), g = Math.sign(x) || 1; if (s <= 0.86) { const k = s / 0.86; return [x * l, R - coroa * k ** 3 - alto * f, 0.12 * g * k * k, 1]; } const q = Math.min(1, (s - 0.86) / 0.5), w = q * Math.PI / 2, A = alto * (1 - 0.7 * q) * f, n = Math.sin(w), c = Math.cos(w); return [g * (0.86 * l + 0.17 * l * n - A * n), R - coroa - desce * (1 - c) - A * c - Math.max(0, s - 1.36) * l * 1.6, g * n, c]; };
  { const p = []; for (let i = -14; i <= 14; i++) { const q = casca(i / 14 * 1.36, 1); p.push(new THREE.Vector2(q[1], q[0])); } t.push(pinta(vira(new THREE.LatheGeometry(p, 72)).rotateZ(-Math.PI / 2), '#29292a')); }
  const pos = [], nor = [], uv = [], cr = [], cT = lin('#444446'), cQ = lin('#565658'), cL = lin('#303031'), cF = lin('#1a1a1b'), cB = lin('#29292a'), saia = Math.min(alto * 0.17, 0.0045), NV = (riscos(des)?.N || 1) / V, chanfro = Math.min(0.0016, alto * 0.15), dx = chanfro / l, dv = chanfro / R;
  const V3 = (x, v, f) => { const [X, r, nx, nr] = casca(x, f), c = Math.cos(v), s = Math.sin(v), m = Math.hypot(nx, nr); return [X, r * c, r * s, nx / m, nr * c / m, nr * s / m]; }, bota = (p, n, u, w, c) => { pos.push(p[0], p[1], p[2]); nor.push(...n); uv.push(u, w); cr.push(...c); };
  const passo = 0.11, cx = [-1.36, -1.2, -1.08, -0.97, -0.86, -0.45, 0, 0.45, 0.86, 0.97, 1.08, 1.2, 1.36];
  banda(des, (P, hc) => { const f0 = 1 - hc, pf0 = FINO ? 0.88 : 1.05; // no celular vai sem o rodapé arredondado

    let ar = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; ar += p[0] * q[1] - q[0] * p[1]; } if (ar < 0) P.reverse();
    // contorno de cima, encolhido pelo chanfro
    const n = P.length, B0 = [], T = P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [(p[0] - a[0]) / dx, (p[1] - a[1]) / dv], w = [(b[0] - p[0]) / dx, (b[1] - p[1]) / dv], lu = Math.hypot(...u) || 1, lw = Math.hypot(...w) || 1, nx = -u[1] / lu - w[1] / lw, nv = u[0] / lu + w[0] / lw, k = Math.max(0.5, 1 + (u[0] * w[0] + u[1] * w[1]) / lu / lw), s = saia * hc / chanfro; B0.push([1, 2.6].map(z => { const fx = Math.abs(p[0]) > 0.82 && nx * p[0] < 0 ? 3.2 : 1; return [p[0] - nx / k * dx * s * (fx > 1 ? 2 + z * 0.8 : z), p[1] - nv / k * dv * s * z]; })); return [p[0] + nx / k * dx, p[1] + nv / k * dv]; }); // o pé do cravo é mais largo que o topo, e no ombro escorre pela lateral, como sai do molde
    const xs = T.map(p => p[0]), vs = T.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), v0 = Math.min(...vs), v1 = Math.max(...vs), nv = Math.max(1, Math.ceil((v1 - v0) / passo));
    // topo: recortado em faixas para acompanhar a curva do pneu; só depois vira triângulo
    const F = THREE.ShapeUtils.triangulateShape(T.map(p => new THREE.Vector2(p[0], p[1])), []); for (const f of F) { const tri = f.map(i => T[i]); for (let i = 0; i < cx.length - 1; i++) { if (cx[i + 1] <= x0 || cx[i] >= x1) continue; const A = corta(corta(tri, 0, cx[i], 1), 0, cx[i + 1], -1); if (A.length < 3) continue; for (let k = 0; k < nv; k++) { const B = nv > 1 ? corta(corta(A, 1, v0 + (v1 - v0) * k / nv, 1), 1, v0 + (v1 - v0) * (k + 1) / nv, -1) : A; for (let q = 1; q < B.length - 1; q++) for (const p of [B[0], B[q + 1], B[q]]) { const z = V3(p[0], p[1], f0); bota(z, z.slice(3), f0 ? 0.004 : paraU(p[0]), p[1] * NV, cT); } } } }
    // chanfro e parede em volta
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], c = T[i], d = T[(i + 1) % n], pa = B0[i], pb = B0[(i + 1) % n], cortes = [0, 1]; for (const x of cx) { const k = (x - a[0]) / (b[0] - a[0]); if (k > 0.02 && k < 0.98) cortes.push(k); } const m = Math.ceil(Math.abs(b[1] - a[1]) / passo); for (let k = 1; k < m; k++) cortes.push(k / m); cortes.sort((x, y) => x - y);
      for (let k = 0; k < cortes.length - 1; k++) { const s = cortes[k], e = cortes[k + 1], I = (A, B, q) => [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q], c0 = I(c, d, s), c1 = I(c, d, e), a0 = I(a, b, s), a1 = I(a, b, e), t0 = V3(...c0, f0), t1 = V3(...c1, f0), m0 = V3(...a0, f0 + chanfro / alto), m1 = V3(...a1, f0 + chanfro / alto), b0 = V3(...I(pa[0], pb[0], s), pf0), b1 = V3(...I(pa[0], pb[0], e), pf0), g0 = V3(...I(pa[1], pb[1], s), 0.94), g1 = V3(...I(pa[1], pb[1], e), 0.94), pe = Math.abs(a[0]) > 0.82 && Math.abs(b[0] - a[0]) * l < Math.abs(b[1] - a[1]) * R ? cL : cF;
        const nq = (p, q, r) => { const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], x = u[1] * w[2] - u[2] * w[1], y = u[2] * w[0] - u[0] * w[2], z = u[0] * w[1] - u[1] * w[0], g = Math.hypot(x, y, z) || 1; return [x / g, y / g, z / g]; };
        for (const [p, q, r, z, cc, cb] of [[t0, t1, m0, m1, cQ, cQ], [m0, m1, b0, b1, cL, pe], [b0, b1, g0, g1, pe, cB]].slice(0, FINO ? 3 : 2)) { const N = nq(p, r, q); const S = r === g0; if (S) for (let i = 0; i < 3; i++) N[i] = N[i] * 0.5 + p[3 + i] * 0.5; for (const [o, k] of [[p, cc], [r, cb], [q, cc], [q, cc], [r, cb], [z, cb]]) bota(o, S && k === cB && (o === g0 || o === g1) ? o.slice(3) : N, 0.004, 0, k); } } }
  });
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cr, 3)); t.push(g); }
  // lateral estufada, com o desenho projetado de lado
  const om = casca(1.36, 1), C = pn.diag || GROSSO.includes(des) ? 1.03 : 1, pf = [[a - 0.004, l * 0.78], [a + 0.008, l * 0.86], [a + h * 0.1, l * 0.89], [a + h * 0.22, l * 0.955], [a + h * 0.36, l * 0.995 * C], [a + h * 0.5, l * 1.005 * C], [om[1], om[0]]].map(p => new THREE.Vector2(...p));
  const gE = garras(des, 'E')[0]?.[0] || 0, gD = garras(des, 'D')[0]?.[0] || 0, gira = (gE + gD) / NV; // o lado direito vira um pouco para o relevo casar com as garras
  const lado = s => { const g = vira(new THREE.LatheGeometry(new THREE.SplineCurve(pf).getPoints(16), 72)); g.rotateZ(-Math.PI / 2); if (s < 0) g.rotateY(Math.PI); const P = g.attributes.position, u = g.attributes.uv; const sn = s > 0 ? Math.sin(gira % V) : 0, cs = s > 0 ? Math.cos(gira % V) : 1; for (let i = 0; i < P.count; i++) { const X = -s * P.getZ(i) / R / 2, Y = P.getY(i) / R / 2; u.setXY(i, 0.5 + X * cs + Y * sn, 0.5 + Y * cs - X * sn); } return g.toNonIndexed(); };
  // garras da lateral em relevo de verdade: contorno em [ângulo, altura], levantado sobre o perfil do pneu
  const perfil = new THREE.SplineCurve(pf).getPoints(40).map((p, i, A) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(40, i + 1)], m = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [p.x, p.y, (b.x - a.x) / m, -(b.y - a.y) / m]; }); for (let i = 1; i <= 8; i++) { const q = casca(1.36 - i * 0.05, 1), m = Math.hypot(q[2], q[3]); perfil.push([q[1], q[0], q[2] / m, q[3] / m]); }
  const sobre = r => { let i = 1; while (i < perfil.length - 1 && perfil[i][0] < r) i++; const A = perfil[i - 1], B = perfil[i], k = Math.max(0, Math.min(1, (r - A[0]) / (B[0] - A[0] || 1))); return [1, 2, 3].map(q => A[q] + (B[q] - A[q]) * k); }, garraL = s => {
    const p = [], n = [], u = [], N = riscos(des)?.N || (des === 'mi' ? 24 : 36), meio = garras(des, 'E')[0]?.[0] || 0, e0 = (GROSSO.includes(des) ? 0.0085 : 0.0055) * (R / 0.42), G0 = s > 0 ? gira % V : 0, cs = Math.cos(G0), sn = Math.sin(G0);
    const Q = (g, f, e) => { const r = a + h * f, [x, nx, nr] = sobre(r), w = s > 0 ? G0 - g : g, rr = r + nr * e; return [s * (x + nx * e), rr * Math.cos(w), rr * Math.sin(w), s * nx, nr * Math.cos(w), nr * Math.sin(w)]; };
    const tri = (A, B, C, N3) => { const M = N3 || A.slice(3), v = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]]; if ((v[1] * w[2] - v[2] * w[1]) * M[0] + (v[2] * w[0] - v[0] * w[2]) * M[1] + (v[0] * w[1] - v[1] * w[0]) * M[2] < 0) [B, C] = [C, B]; for (const q of [A, B, C]) { p.push(q[0], q[1], q[2]); const m = N3 || q.slice(3); n.push(m[0], m[1], m[2]); const X = -s * q[2] / R / 2, Y = q[1] / R / 2; u.push(0.5 + X * cs + Y * sn, 0.5 + Y * cs - X * sn); } };
    for (const P0 of LADO[des === 'tr' && !pn.diag ? 'trr' : des] || LADO.at) { let ar = 0; P0.forEach((q, i) => { const b = P0[(i + 1) % P0.length]; ar += q[0] * b[1] - b[0] * q[1]; }); const P = (ar < 0 ? P0.slice().reverse() : P0).map(([q, f]) => [(meio + q) / N * V * R, f * h]), m = P.length; // em metros
      const T = P.map((q, i) => { const a = P[(i + m - 1) % m], b = P[(i + 1) % m], v = [q[0] - a[0], q[1] - a[1]], w = [b[0] - q[0], b[1] - q[1]], lv = Math.hypot(...v) || 1, lw = Math.hypot(...w) || 1, nx = -v[1] / lv - w[1] / lw, ny = v[0] / lv + w[0] / lw, k = Math.max(0.6, 1 + (v[0] * w[0] + v[1] * w[1]) / lv / lw), d = e0 * 0.55; return [q[0] + nx / k * d, q[1] + ny / k * d]; });
      const F = THREE.ShapeUtils.triangulateShape(T.map(q => new THREE.Vector2(...q)), []), niveis = [0, 0.5, 0.56, 0.61, 0.66, 1], topo = []; for (const f of F) for (let i = 0; i < niveis.length - 1; i++) { const A = corta(corta(f.map(k => T[k]), 1, niveis[i] * h, 1), 1, niveis[i + 1] * h, -1); for (let q = 1; q < A.length - 1; q++) topo.push([A[0], A[q], A[q + 1]]); }
      for (let i = 0; i < N; i++) { const g0 = i / N * V, K = (q, e) => Q(g0 + q[0] / R, q[1] / h, e); for (const [A, B, C] of topo) tri(K(A, e0), K(B, e0), K(C, e0));
        for (let k = 0; k < m; k++) { const q = (k + 1) % m; if (P[k][1] > 0.7 * h && P[q][1] > 0.7 * h) continue; const A = K(T[k], e0), B = K(T[q], e0), C = K(P[k], -0.001), D = K(P[q], -0.001), dx = T[q][0] - T[k][0], dy = T[q][1] - T[k][1], O = K([(T[k][0] + T[q][0]) / 2 + dy * 0.1, (T[k][1] + T[q][1]) / 2 - dx * 0.1], e0), v = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], N3 = [w[1] * v[2] - w[2] * v[1], w[2] * v[0] - w[0] * v[2], w[0] * v[1] - w[1] * v[0]], l = Math.hypot(...N3) || 1, fora = [0, 1, 2].reduce((t, i) => t + N3[i] * (O[i] - (A[i] + B[i]) / 2), 0) < 0 ? -l : l, M = N3.map(x => x / fora); tri(A, C, B, M); tri(B, C, D, M); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; };
  const ld = mergeGeometries([lado(1), lado(-1), garraL(1), garraL(-1)]); return { pneu: mergeGeometries(t), lado: ld, pele: pele(pn, a, R) };
}

// Roda: disco em setores, cada um com a sua janela aberta; a chapa contorna o furo
const G = Math.PI / 180, gira = ([r, g]) => [r * Math.cos(g * G), r * Math.sin(g * G)];
const area = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
// arredonda os cantos e deixa o lado de fora acompanhando o círculo do aro
const janela = (J, r) => { let P = []; J.forEach((a, i) => { const b = J[(i + 1) % J.length], n = Math.max(1, Math.ceil(Math.abs(a[1] - b[1]) * Math.max(a[0], b[0]) / 5)); for (let k = 0; k < n; k++) P.push([a, b, k / n]); }); const fino = P.map(([a, b, t]) => gira([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])), canto = P.map(q => q[2] === 0); P = fino.flatMap((p, i) => { if (!canto[i]) return [p]; const N = fino.length, a = fino[(i + N - 1) % N], b = fino[(i + 1) % N], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), A = Math.min(r, la * 0.48), B = Math.min(r, lb * 0.48), q = [0, 1].map(k => p[k] + (a[k] - p[k]) * A / la), u = [0, 1].map(k => p[k] + (b[k] - p[k]) * B / lb); if (r < 0.005) return [p]; return [0, 0.2, 0.4, 0.6, 0.8, 1].map(t => [0, 1].map(k => (1 - t) ** 2 * q[k] + 2 * t * (1 - t) * p[k] + t * t * u[k])); }); return area(P) < 0 ? P.reverse() : P; };
const folga = (P, e) => P.map((q, i) => { const N = P.length, a = P[(i + N - 1) % N], b = P[(i + 1) % N], n = (s, f) => { const l = Math.hypot(f[0] - s[0], f[1] - s[1]) || 1; return [(f[1] - s[1]) / l, -(f[0] - s[0]) / l]; }, u = n(a, q), w = n(q, b), k = Math.max(0.5, (1 + u[0] * w[0] + u[1] * w[1]) / 2); return [q[0] + (u[0] + w[0]) / 2 / k * e, q[1] + (u[1] + w[1]) / 2 / k * e]; });
// roda de liga de fábrica: um setor recortado, dobrado no perfil da face e repetido
function liga1(K, D, a, l, tinta, fundo) {
  const X = r => { const L = D.pf; let i = 1; while (i < L.length - 1 && r > L[i][0]) i++; const [p, u] = L[i - 1], [q, w] = L[i], t = Math.max(0, Math.min(1, (r - p) / (q - p))); return (u + (w - u) * t * t * (3 - 2 * t)) * l; }, S = 360 / D.n, r1 = 1.0, T = (q, d = 0) => { const r = Math.hypot(...q), g = (D.gira || 0) * G * (r - 0.3), c = Math.cos(g), s = Math.sin(g); return [X(r) + d, (q[0] * c - q[1] * s) * a, (q[0] * s + q[1] * c) * a]; };
  const J = D.jan.map(j => janela(j, D.r)), ch = D.aco ? 0.012 : 0.026, F = J.map(j => folga(j, ch)), W = [[0, 0]]; for (let i = 0; i <= 12; i++) W.push(gira([r1, D.ini + S * i / 12]));
  const aneis = [...Array(FINO ? 15 : 9)].map((_, i) => 0.16 + i * (FINO ? 0.058 : 0.1)), pg = FINO ? 6 : 9, linhas = [...Array(Math.round(S / pg) - 1)].map((_, i) => (D.ini + (i + 1) * S / Math.round(S / pg)) * G);
  const chapa = (C, H, d, saida) => { const V = q => new THREE.Vector2(...q), todos = [C, ...H].flat(); for (const f of THREE.ShapeUtils.triangulateShape(C.map(V), H.map(h => h.slice().reverse()).map(h => h.map(V)))) { const pts = f.map(i => [...C, ...H.flatMap(h => h.slice().reverse())][i]); let L = [pts]; const corta = (g, v) => { L = L.flatMap(p => { const q = p.map(g), m = Math.min(...q), M = Math.max(...q); return m < v - 1e-4 && M > v + 1e-4 ? [fatia(p, g, v, 1), fatia(p, g, v, -1)] : [p]; }).filter(p => p.length > 2); }; for (const r of aneis) corta(q => Math.hypot(...q), r); for (const t of linhas) corta(q => q[1] * Math.cos(t) - q[0] * Math.sin(t), 0); for (const p of L) for (let i = 1; i < p.length - 1; i++) saida.push(...T(p[0], d), ...T(p[i], d), ...T(p[i + 1], d)); } };
  const face = [], escuro = [], esp = D.aco ? 0.008 : l * 0.26; chapa(W, F, 0, face); for (const p of D.poco || []) chapa(janela(p, D.r * 0.5), [], 0.0012, escuro);
  J.forEach((P, k) => P.forEach((p, i) => { const j = (i + 1) % P.length, q = P[j], A = T(F[k][i]), B = T(F[k][j]), c = T(p, -a * ch * 0.8), d = T(q, -a * ch * 0.8), e = T(p, -esp), f = T(q, -esp); face.push(...A, ...c, ...B, ...B, ...c, ...d); (D.duas ? escuro : face).push(...c, ...e, ...d, ...d, ...e, ...f); }));
  for (const [pos, pal, v] of [[face, tinta, 0.6], [escuro, fundo, 0.6]]) if (pos.length) { const o = []; for (let i = 0; i < D.n; i++) { const c = Math.cos(i * S * G), s = Math.sin(i * S * G); for (let k = 0; k < pos.length; k += 3) o.push(pos[k], pos[k + 1] * c - pos[k + 2] * s, pos[k + 1] * s + pos[k + 2] * c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); K.p(toCreasedNormals(g, v), pal); }
  return r => X(r / a);
}
export function aro(e, L) {
  const pn = e.pn, R = e.raio, a = Math.min((pn.aro || 16) * 0.0127, R * 0.62), l = L / 2, d = L * 0.16, K = new Kit(), liga = e.roda?.liga, bead = e.roda?.bead, C = e.m.corRoda, des = DESENHOS[e.roda?.des], tinta = des && !des.aco ? [C, 0.72, des.duas ? 0.2 : 0.28] : liga ? [C, 0.55, 0.3] : [C, 0.05, 0.36], X = [1, 0, 0], fundo1 = des?.duas ? [des.duas, 0.3, 0.42] : tinta;
  // barril com as duas abas e o rebaixo
  K.torno([[-l * 0.9, a + 0.012], [-l * 0.88, a + 0.016], [-l * 0.82, a + 0.002], [-l * 0.5, a - 0.006], [-l * 0.3, a - 0.03], [d * 0.6, a - 0.03], [d * 1.2, a - 0.02], [l * 0.62, a - 0.012], [l * 0.82, a + 0.001], [l * 0.88, a + 0.014], [l * 0.91, a + 0.015], [l * 0.915, a + 0.009], [l * 0.86, a - 0.003], [l * 0.6, a - 0.018]], [0, 0, 0], X, fundo1, 72, 0.6); if (des) K.torno([[l * 0.8, a - 0.003], [l * 0.885, a + 0.0145], [l * 0.913, a + 0.0155], [l * 0.918, a + 0.008], [l * 0.86, a - 0.004]], [0, 0, 0], X, tinta, 72, 0.6);
  const n = liga || e.roda?.janelas || 8, [tr, tq] = liga ? [0.235, 0.62] : e.roda?.tam || [0.075, 0.13], r1 = a - 0.024, r0 = a * 0.24, fundo = liga ? d * 0.5 : d * 0.9, perf = des ? liga1(K, des, a * 0.945, l, tinta, fundo1) : liga ? r => fundo + d * 0.95 * (1 - Math.max(0, (r - r0) / (r1 - r0)) ** 1.6) + 0.004 : r => { const f = r / a; return f > 0.86 ? fundo : f > 0.62 ? fundo + d * 0.5 * Math.cos((f - 0.62) / 0.24 * Math.PI / 2) ** 0.8 : f > 0.46 ? fundo + d * (0.32 + 0.18 * Math.sin((f - 0.46) / 0.16 * Math.PI / 2)) : fundo + d * 0.32; };
  const rm = liga ? a * 0.61 : a * (tr > 0.09 ? 0.725 : 0.75), Sq = Math.PI / n, hr = tr * a, hq = liga ? Sq * tq : Math.min(Sq * 0.8, tq * a / rm), F = 28, S = liga ? 5 : 8, esp = liga ? 0.032 : 0.006, pos = [], pt = (r, q, dx = 0) => [perf(r) + dx, r * Math.cos(q), r * Math.sin(q)];
  const furo = f => { const c = Math.cos(f), s = Math.sin(f), k = liga ? 0.45 : 0.85, q = Math.sign(s) * Math.abs(s) ** k, w = Math.sign(c) * Math.abs(c) ** k; return [rm + hr * w, hq * q * (liga ? 0.72 + 0.4 * (w + 1) / 2 : 1)]; };
  const beira = f => { const c = Math.cos(f), s = Math.sin(f), A = c > 0 ? (r1 - rm) / c : (r0 - rm) / (c || -1e-6), B = Sq / Math.abs(s || 1e-6), k = Math.min(Math.abs(A), B); return [rm + c * k, s * k]; };
  // cantos do setor entram na lista de ângulos para a beira ficar inteira
  const ang = [...Array(F).keys()].map(i => i / F * V); for (const [x, y] of [[r1 - rm, Sq], [r1 - rm, -Sq], [r0 - rm, Sq], [r0 - rm, -Sq]]) ang.push((Math.atan2(y, x) + V) % V); ang.sort((x, y) => x - y);
  if (!des) for (let i = 0; i < n; i++) { const g = i / n * V; for (let k = 0; k < ang.length; k++) { const f0 = ang[k], f1 = ang[(k + 1) % ang.length] || V, P = (f, s) => { const A = furo(f), B = beira(f); return pt(A[0] + (B[0] - A[0]) * s, g + A[1] + (B[1] - A[1]) * s); }; for (let s = 0; s < S; s++) { const u = (s / S) ** 1.5, w = ((s + 1) / S) ** 1.5, A = P(f0, u), B = P(f1, u), D = P(f0, w), E = P(f1, w); pos.push(...A, ...D, ...B, ...B, ...D, ...E); } const [ra, qa] = furo(f0), [rb, qb] = furo(f1), A = pt(ra, g + qa), B = pt(rb, g + qb), D = pt(ra, g + qa, -esp), E = pt(rb, g + qb, -esp); pos.push(...A, ...B, ...D, ...B, ...E, ...D); } }
  if (!des) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); K.p(toCreasedNormals(g, 0.95), tinta); }
  const x0 = perf(r0), pr = e.roda?.furos || 5, forte = e.m.semieixo === 'se1'; K.torno([[-0.02, r0 + 0.012], [0.004, r0 + 0.01], [0.006, 0]], [x0, 0, 0], X, tinta, 28);
  for (let i = 0; i < pr; i++) { const q = i / pr * V, rp = a * (des && !des.aco ? 0.285 : 0.36), c = [perf(rp) - 0.002, Math.cos(q) * rp, Math.sin(q) * rp]; K.cil(c, [c[0] + 0.006, c[1], c[2]], des && !des.aco ? 0.0135 : 0.017, 'acoE', 14); K.torno([[0.004, 0], [0.004, 0.0115], [0.024, 0.0115], [0.03, 0.007], [0.031, 0]], c, X, 'cromo', 6, 0.3); }
  // cubo e roda livre; semieixo de cromo-moly ganha flange dourada
  if (e.roda?.cromada) { const c = perf(a * 0.5); K.torno([[-0.012, a * 0.6], [0.004, a * 0.6], [0.008, a * 0.57], [0.012, a * 0.5], [0.028, a * 0.4], [0.04, a * 0.26], [0.0445, a * 0.12], [0.045, 0]], [c, 0, 0], X, 'cromo', 48); if (e.roda.fendas) for (let i = 0; i < e.roda.fendas; i++) { const q = i / e.roda.fendas * V, m = a * 0.45; K.cx([c + 0.021, Math.cos(q) * m, Math.sin(q) * m], [0.014, a * 0.13, a * 0.045], 'preto', 0.004, [q, 0, 0]); } }
  if (des && e.roda.calota && !forte) { const c = perf(a * 0.18); K.torno([[-0.01, a * 0.2], [0.006, a * 0.198], [0.012, a * 0.18], [0.0135, a * 0.12], [0.0135, 0]], [c, 0, 0], X, e.roda.cubo ? [e.roda.cubo, 0.3, 0.35] : tinta, 32); K.torno([[0.0135, a * 0.115], [0.016, a * 0.108], [0.016, a * 0.098], [0.0135, a * 0.09]], [c, 0, 0], X, 'cromo', 32); if (e.roda.calota === 'mb') for (let i = 0; i < 3; i++) { const q = i / 3 * V, m = a * 0.052; K.cx([c + 0.0145, Math.cos(q) * m, Math.sin(q) * m], [0.004, a * 0.1, a * 0.018], 'cromo', 0.001, [q, 0, 0]); } }
  else {
  K.torno([[0, a * 0.25], [0.03, a * 0.245], [0.036, a * 0.21], [0.036, 0]], [x0, 0, 0], X, forte ? 'zinco' : e.roda?.cubo ? 'preto' : 'fundido', 24); K.coroa([x0 + 0.036, 0, 0], X, a * 0.185, 6, 0.006, forte ? 'aco' : 'acoE');
  K.torno([[0.034, a * 0.15], [0.058, a * 0.145], [0.064, a * 0.12], [0.064, 0]], [x0, 0, 0], X, forte ? 'aluminio' : e.roda?.cubo ? 'preto' : 'aco', 20); K.torno([[0.064, a * 0.09], [0.07, a * 0.08], [0.07, 0]], [x0, 0, 0], X, [e.roda?.cubo || '#a3221a', 0.1, 0.4], 16);
  }
  if (e.compressor || 1) { const v = [l * 0.72, a - 0.018, 0]; K.cil([v[0], v[1], 0], [v[0] + 0.02, v[1] - 0.014, 0], 0.0045, 'latao', 8); K.cil([v[0] + 0.02, v[1] - 0.014, 0], [v[0] + 0.028, v[1] - 0.02, 0], 0.006, 'preto', 8); }
  if (bead) { const y = a + 0.004; K.torno([[-0.004, y - 0.024], [0.012, y - 0.022], [0.016, y - 0.016], [0.016, y + 0.014], [0.01, y + 0.019], [-0.004, y + 0.019]], [l * 0.9, 0, 0], X, ['#c3262a', 0.35, 0.3], 64, 0.3); K.coroa([l * 0.9 + 0.016, 0, 0], X, y - 0.001, 24, 0.0062, 'cromo'); }
  return K.fim();
}
