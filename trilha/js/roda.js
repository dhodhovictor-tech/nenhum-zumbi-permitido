// Pneu e roda. O pneu tem banda em relevo, lateral com nome, frisos e garras de cada família; a roda tem furo de verdade.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from '../lib/BufferGeometryUtils.js';
import { ALTURA, banda } from './banda.js';
import { Kit } from './kit.js';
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

// garras e frisos da lateral: f(barra) com barra(ângulo, raio0..1, comprimento, largura em graus, altura 0..1, inclinação)
const LADO = {
  gt: b => { for (let i = 0; i < 90; i++) b(i * 4, 0.6, 0.07, 1.2, 0.5, 0.5); }, ro: b => { for (let i = 0; i < 120; i++) b(i * 3, 0.88, 0.1, 1.1, 0.7); }, at: b => { for (let i = 0; i < 72; i++) b(i * 5, 0.84, 0.15, i % 2 ? 2.6 : 1.4, 0.75); },
  mi: b => { for (let i = 0; i < 48; i++) b(i * 7.5, 0.86, 0.14, 3.6, 0.85); },
  ko: b => { for (let i = 0; i < 60; i++) { b(i * 6, 0.8, i % 2 ? 0.2 : 0.13, 3.7, 1, i % 2 ? 0.25 : -0.25); if (i % 2) b(i * 6 + 1.6, 0.72, 0.07, 1.6, 0.8); } },
  xa: b => { for (let i = 0; i < 40; i++) { b(i * 9, 0.78, 0.22, i % 2 ? 5.8 : 3, 1, 0.2); b(i * 9 + 4.6, 0.72, 0.1, 2, 0.7, -0.5); } },
  km: b => { for (let i = 0; i < 40; i++) { b(i * 9, 0.82, 0.18, 6, 1); b(i * 9 + 0.8, i % 2 ? 0.66 : 0.73, 0.14, 3.2, 0.85); b(i * 9 + 5.6, 0.8, 0.06, 1.6, 0.7); } },
  mt: b => { for (let i = 0; i < 38; i++) { b(i * 9.47, i % 2 ? 0.7 : 0.8, i % 2 ? 0.3 : 0.2, 5.4, 1, i % 2 ? 0.1 : -0.1); if (i % 2) b(i * 9.47, 0.63, 0.05, 2.6, 0.8); } },
  tr: b => { for (let i = 0; i < 40; i++) { b(i * 9, 0.78, 0.22, 5, 1, 0.35); if (i % 2) { b(i * 9 - 1.6, 0.6, 0.2, 2.6, 0.85, 0.35); b(i * 9 + 1.5, 0.62, 0.05, 4.6, 0.85); } } },
  cr: b => { for (let i = 0; i < 16; i++) { b(i * 22.5 + 11, 0.72, 0.28, 12.5, 1); b(i * 22.5 + 11, 0.6, 0.12, 6.5, 0.8); b(i * 22.5, 0.86, 0.14, 4.6, 0.7); } },
  og: b => { for (let i = 0; i < 19; i++) b(i * 18.95 - 1.7, 0.6, 0.4, 7.2, 1); }, op: b => { for (let i = 0; i < 32; i++) b(i * 11.25 - 5, 0.62, 0.38, 5, 1, 0.12); },
  si: b => { for (let i = 0; i < 34; i++) { b(i * 10.6 - 3.4, 0.66, 0.34, 6, 1); b(i * 10.6 - 3.4, 0.56, 0.1, 3, 0.75); } }, sf: b => { for (let i = 0; i < 36; i++) b(i * 10 - 13, 0.62, 0.38, 5.4, 1, 0.45); }, lm: b => { for (let i = 0; i < 28; i++) b(i * 12.86 - 11, 0.62, 0.38, 4.8, 1, -0.2); },
};
const FRISO = { gt: [0.3, 0.36, 0.42, 0.56, 0.62], ro: [0.3, 0.42, 0.62, 0.78], at: [0.34, 0.66], ko: [0.28, 0.34, 0.68], xa: [0.32, 0.66], km: [0.26, 0.62], mt: [0.3, 0.36, 0.6], tr: [0.28, 0.56], cr: [0.24, 0.3, 0.55], mi: [0.3, 0.5, 0.56, 0.62], og: [0.36, 0.55], op: [0.3, 0.56], si: [0.32, 0.38, 0.52], sf: [0.34, 0.56], lm: [0.3, 0.36, 0.42, 0.56] };

// a = raio da roda, R = raio do pneu
function lateral(pn, a, R) {
  const T = 1024, H = tela(T), C = tela(T), h = H.getContext('2d'), c = C.getContext('2d'), u = T / 2 / R, alt = R - a, rr = f => (a + alt * f) * u; h.fillStyle = '#6a6a6a'; h.fillRect(0, 0, T, T); c.fillStyle = '#383736'; c.fillRect(0, 0, T, T);
  for (const x of [h, c]) { x.translate(T / 2, T / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; }
  // borda do talão, frisos finos e degrau do protetor de aro
  h.lineWidth = alt * 0.1 * u; h.strokeStyle = '#8a8a8a'; h.beginPath(); h.arc(0, 0, rr(0.13), 0, V); h.stroke(); for (const f of FRISO[pn.des] || FRISO.at) { h.lineWidth = 3; h.strokeStyle = '#a8a8a8'; h.beginPath(); h.arc(0, 0, rr(f), 0, V); h.stroke(); }
  const barra = (g, r0, L, w, k, inc = 0) => { const A = rr(r0), B = rr(r0 + L), m = w / 720 * V; for (const [x, z] of [[h, `rgb(${106 + k * 140 | 0},${106 + k * 140 | 0},${106 + k * 140 | 0})`], [c, '#403f3d']]) { x.save(); x.rotate(g / 360 * V); x.fillStyle = z; x.beginPath(); x.moveTo(-m * A, -A); x.lineTo(m * A, -A); x.lineTo(m * B + inc * (B - A), -B); x.lineTo(-m * B + inc * (B - A), -B); x.closePath(); x.fill(); x.restore(); } };
  (LADO[pn.des] || LADO.at)(barra);
  const arco = (t, f, tam, centro, baixo, dentro, corT) => { const F = `800 ${tam}px "Saira Semi Condensed", Arial, sans-serif`; h.font = c.font = F; const l = [...t].map(q => h.measureText(q).width + tam * 0.09), tot = l.reduce((s, v) => s + v, 0), r = rr(f); let k = -tot / 2; [...t].forEach((q, i) => { const g = (k + l[i] / 2) / r; k += l[i]; for (const x of [h, c]) { x.save(); x.rotate(centro + (baixo ? -g : g)); x.translate(0, -r); if (baixo) x.rotate(Math.PI); if (x === h) { x.fillStyle = dentro ? '#c8c8c8' : '#f4f4f4'; x.fillText(q, 0, 0); } else if (corT) { x.fillStyle = corT; x.fillText(q, 0, 0); } x.restore(); } }); };
  const zona = { og: 0.44, op: 0.43, si: 0.45, sf: 0.45, lm: 0.45, cr: 0.42, tr: 0.42, mi: 0.4 }[pn.des] || 0.49, tam = alt * u * (zona < 0.46 ? 0.17 : 0.25), [marca, modelo] = (pn.letra || '').split('|');
  if (marca) { const k = pn.branca ? '#eceae2' : '#5b5957'; arco(marca, zona, tam, 0, 0, 0, k); arco(modelo, zona, tam * Math.min(1, 15 / modelo.length), Math.PI, 1, 0, k); }
  const med = pn.medida || (pn.info || '').split(',')[0]; for (const [g, t] of [[V / 4, med], [-V / 4, med], [V / 8 * 1.0, pn.diag ? 'DIAGONAL' : 'RADIAL'], [-V / 8 * 3.0, 'M+S  LT']]) if (t) arco(t, zona, tam * 0.5, g, 0, 1, '#4d4b49');
  // desfoca um pouco o relevo para a quina pegar luz
  const D = tela(T), x = D.getContext('2d'); x.filter = 'blur(1.6px)'; x.drawImage(H, 0, 0); return { map: cor(C), normalMap: relevo(D, 3.2) };
}
// lamelas: cortes finos em cima de cada cravo. Só o centro do desenho é usado; o canto é borracha lisa
const LAMELA = { gt: [4, 4], ro: [5, 0], at: [4, 5], ko: [3, 9], xa: [3, 7], km: [2, 4], mt: [2, 0], tr: [1, 6], cr: [2, 0] };
function lamela(des) {
  const T = 256, H = tela(T), C = tela(T), h = H.getContext('2d'), c = C.getContext('2d'), [n, z] = LAMELA[des] || [0, 0]; h.fillStyle = '#ddd'; h.fillRect(0, 0, T, T); c.fillStyle = '#fff'; c.fillRect(0, 0, T, T);
  for (const [x, k] of [[h, '#111'], [c, '#4a4a4a']]) { x.strokeStyle = k; x.lineWidth = 6; x.lineJoin = 'round'; for (let i = 0; i < n; i++) { const y = T * (0.2 + 0.7 * (i + 0.5) / n); x.beginPath(); for (let q = 0; q <= 8; q++) { const X = T * (0.18 + 0.72 * q / 8), Y = y + (q % 2 ? z : -z); q ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); } if (!n) { x.fillStyle = x === h ? '#777' : '#c9c9c9'; x.beginPath(); x.arc(T * 0.54, T * 0.54, 12, 0, V); x.fill(); } }
  return { map: cor(C), normalMap: relevo(H, 1.6) };
}
const GUARDA = new Map();
function pele(pn, a, R) { const k = pn.id; let p = GUARDA.get(k); if (!p) { p = { l: lateral(pn, a, R), b: lamela(pn.des) }; GUARDA.set(k, p); if (GUARDA.size > 6) { const [x, q] = GUARDA.entries().next().value; GUARDA.delete(x); for (const t of [q.l, q.b]) { t.map.dispose(); t.normalMap.dispose(); } } } return p; }

// recorta um contorno por uma linha: fica o lado em que s*(p[e]-c) >= 0
const corta = (P, e, c, s) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], u = s * (a[e] - c), v = s * (b[e] - c); if (u >= 0) o.push(a); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
export function pneu(pn, R, L) {
  const a = Math.min((pn.aro || 16) * 0.0127, R * 0.62), des = pn.des, l = L / 2, h = R - a, alto = Math.min(ALTURA[des] || 0.014, h * 0.2) * (R / 0.42), t = [], coroa = pn.diag ? 0.016 : 0.009, desce = h * 0.33;
  const pinta = (g, c) => { const n = g.attributes.position.count, k = lin(c), q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set(k, i * 3); g.setAttribute('color', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2).fill(0.04), 2)); return g.index ? g.toNonIndexed() : g; };
  // casca do pneu: x (0 no meio, 1,36 no pé do ombro) e fundo f (0 = topo do cravo, 1 = fundo do sulco) viram posição e direção
  const casca = (x, f) => { const s = Math.abs(x), g = Math.sign(x) || 1; if (s <= 0.86) { const k = s / 0.86; return [x * l, R - coroa * k ** 3 - alto * f, 0.12 * g * k * k, 1]; } const q = Math.min(1, (s - 0.86) / 0.5), w = q * Math.PI / 2, A = alto * (1 - 0.7 * q) * f, n = Math.sin(w), c = Math.cos(w); return [g * (0.86 * l + 0.17 * l * n - A * n), R - coroa - desce * (1 - c) - A * c, g * n, c]; };
  { const p = []; for (let i = -14; i <= 14; i++) { const q = casca(i / 14 * 1.36, 1); p.push(new THREE.Vector2(q[1], q[0])); } t.push(pinta(vira(new THREE.LatheGeometry(p, 72)).rotateZ(-Math.PI / 2), '#2a2928')); }
  const pos = [], nor = [], uv = [], cr = [], cT = lin('#474543'), cL = lin('#363533'), chanfro = Math.min(0.0032, alto * 0.25), dx = chanfro / l, dv = chanfro / R;
  const V3 = (x, v, f) => { const [X, r, nx, nr] = casca(x, f), c = Math.cos(v), s = Math.sin(v), m = Math.hypot(nx, nr); return [X, r * c, r * s, nx / m, nr * c / m, nr * s / m]; }, bota = (p, n, u, w, c) => { pos.push(p[0], p[1], p[2]); nor.push(...n); uv.push(u, w); cr.push(...c); };
  const passo = 0.11, cx = [-1.36, -1.2, -1.08, -0.97, -0.86, -0.45, 0, 0.45, 0.86, 0.97, 1.08, 1.2, 1.36];
  banda(des, P => {
    let ar = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; ar += p[0] * q[1] - q[0] * p[1]; } if (ar < 0) P.reverse();
    // contorno de cima, encolhido pelo chanfro
    const n = P.length, T = P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [(p[0] - a[0]) / dx, (p[1] - a[1]) / dv], w = [(b[0] - p[0]) / dx, (b[1] - p[1]) / dv], lu = Math.hypot(...u) || 1, lw = Math.hypot(...w) || 1, nx = -u[1] / lu - w[1] / lw, nv = u[0] / lu + w[0] / lw, k = Math.max(0.5, 1 + (u[0] * w[0] + u[1] * w[1]) / lu / lw); return [p[0] + nx / k * dx, p[1] + nv / k * dv]; });
    const xs = T.map(p => p[0]), vs = T.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), v0 = Math.min(...vs), v1 = Math.max(...vs), nv = Math.max(1, Math.ceil((v1 - v0) / passo)), U = x => 0.14 + 0.8 * (Math.min(1, x) - x0) / (Math.min(1, x1) - x0 || 1), W = v => 0.14 + 0.8 * (v - v0) / (v1 - v0);
    // topo: recortado em faixas para acompanhar a curva do pneu; só depois vira triângulo
    const F = THREE.ShapeUtils.triangulateShape(T.map(p => new THREE.Vector2(p[0], p[1])), []); for (const f of F) { const tri = f.map(i => T[i]); for (let i = 0; i < cx.length - 1; i++) { if (cx[i + 1] <= x0 || cx[i] >= x1) continue; const A = corta(corta(tri, 0, cx[i], 1), 0, cx[i + 1], -1); if (A.length < 3) continue; for (let k = 0; k < nv; k++) { const B = nv > 1 ? corta(corta(A, 1, v0 + (v1 - v0) * k / nv, 1), 1, v0 + (v1 - v0) * (k + 1) / nv, -1) : A; for (let q = 1; q < B.length - 1; q++) for (const p of [B[0], B[q + 1], B[q]]) { const z = V3(p[0], p[1], 0); const fora = Math.abs(p[0]) > 0.95; bota(z, z.slice(3), fora ? 0.04 : U(p[0]), fora ? 0.04 : W(p[1]), cT); } } } }
    // chanfro e parede em volta
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], c = T[i], d = T[(i + 1) % n], cortes = [0, 1]; for (const x of cx) { const k = (x - a[0]) / (b[0] - a[0]); if (k > 0.02 && k < 0.98) cortes.push(k); } const m = Math.ceil(Math.abs(b[1] - a[1]) / passo); for (let k = 1; k < m; k++) cortes.push(k / m); cortes.sort((x, y) => x - y);
      for (let k = 0; k < cortes.length - 1; k++) { const s = cortes[k], e = cortes[k + 1], I = (A, B, q) => [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q], c0 = I(c, d, s), c1 = I(c, d, e), a0 = I(a, b, s), a1 = I(a, b, e), t0 = V3(...c0, 0), t1 = V3(...c1, 0), m0 = V3(...a0, chanfro / alto), m1 = V3(...a1, chanfro / alto), b0 = V3(...a0, 1.12), b1 = V3(...a1, 1.12);
        const nq = (p, q, r) => { const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], x = u[1] * w[2] - u[2] * w[1], y = u[2] * w[0] - u[0] * w[2], z = u[0] * w[1] - u[1] * w[0], g = Math.hypot(x, y, z) || 1; return [x / g, y / g, z / g]; };
        for (const [p, q, r, z, cc] of [[t0, t1, m0, m1, cT], [m0, m1, b0, b1, cL]]) { const N = nq(p, r, q); for (const o of [p, r, q, q, r, z]) bota(o, N, 0.04, 0.04, cc); } } }
  });
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cr, 3)); t.push(g); }
  // lateral estufada, com o desenho projetado de lado
  const om = casca(1.36, 1), C = pn.diag || ['og', 'si', 'sf', 'lm', 'mi'].includes(des) ? 1.03 : 1, pf = [[a - 0.004, l * 0.78], [a + 0.008, l * 0.86], [a + h * 0.1, l * 0.89], [a + h * 0.22, l * 0.955], [a + h * 0.36, l * 0.995 * C], [a + h * 0.5, l * 1.005 * C], [om[1], om[0]]].map(p => new THREE.Vector2(...p));
  const lado = s => { const g = vira(new THREE.LatheGeometry(new THREE.SplineCurve(pf).getPoints(12), 72)); g.rotateZ(-Math.PI / 2); if (s < 0) g.rotateY(Math.PI); const P = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < P.count; i++) u.setXY(i, 0.5 - s * P.getZ(i) / R / 2, 0.5 + P.getY(i) / R / 2); return g.toNonIndexed(); };
  const ld = mergeGeometries([lado(1), lado(-1)]); return { pneu: mergeGeometries(t), lado: ld, pele: pele(pn, a, R) };
}

// Roda: disco em setores, cada um com a sua janela aberta; a chapa contorna o furo
export function aro(e, L) {
  const pn = e.pn, R = e.raio, a = Math.min((pn.aro || 16) * 0.0127, R * 0.62), l = L / 2, d = L * 0.16, K = new Kit(), liga = e.roda?.liga, bead = e.roda?.bead, C = e.m.corRoda, tinta = liga ? [C, 0.55, 0.3] : [C, 0.05, 0.36], X = [1, 0, 0];
  // barril com as duas abas e o rebaixo
  K.torno([[-l * 0.9, a + 0.012], [-l * 0.88, a + 0.016], [-l * 0.82, a + 0.002], [-l * 0.5, a - 0.006], [-l * 0.3, a - 0.03], [d * 0.6, a - 0.03], [d * 1.2, a - 0.02], [l * 0.62, a - 0.012], [l * 0.82, a + 0.001], [l * 0.88, a + 0.014], [l * 0.91, a + 0.015], [l * 0.915, a + 0.009], [l * 0.86, a - 0.003], [l * 0.6, a - 0.018]], [0, 0, 0], X, tinta, 56, 0.6);
  const n = liga || e.roda?.janelas || 8, [tr, tq] = liga ? [0.235, 0.62] : e.roda?.tam || [0.075, 0.13], r1 = a - 0.024, r0 = a * 0.24, fundo = liga ? d * 0.5 : d * 0.9, perf = liga ? r => fundo + d * 0.95 * (1 - Math.max(0, (r - r0) / (r1 - r0)) ** 1.6) + 0.004 : r => { const f = r / a; return f > 0.86 ? fundo : f > 0.62 ? fundo + d * 0.5 * Math.cos((f - 0.62) / 0.24 * Math.PI / 2) ** 0.8 : f > 0.46 ? fundo + d * (0.32 + 0.18 * Math.sin((f - 0.46) / 0.16 * Math.PI / 2)) : fundo + d * 0.32; };
  const rm = liga ? a * 0.61 : a * (tr > 0.09 ? 0.725 : 0.75), Sq = Math.PI / n, hr = tr * a, hq = liga ? Sq * tq : Math.min(Sq * 0.8, tq * a / rm), F = 28, S = liga ? 5 : 8, esp = liga ? 0.032 : 0.006, pos = [], pt = (r, q, dx = 0) => [perf(r) + dx, r * Math.cos(q), r * Math.sin(q)];
  const furo = f => { const c = Math.cos(f), s = Math.sin(f), k = liga ? 0.45 : 0.85, q = Math.sign(s) * Math.abs(s) ** k, w = Math.sign(c) * Math.abs(c) ** k; return [rm + hr * w, hq * q * (liga ? 0.72 + 0.4 * (w + 1) / 2 : 1)]; };
  const beira = f => { const c = Math.cos(f), s = Math.sin(f), A = c > 0 ? (r1 - rm) / c : (r0 - rm) / (c || -1e-6), B = Sq / Math.abs(s || 1e-6), k = Math.min(Math.abs(A), B); return [rm + c * k, s * k]; };
  // cantos do setor entram na lista de ângulos para a beira ficar inteira
  const ang = [...Array(F).keys()].map(i => i / F * V); for (const [x, y] of [[r1 - rm, Sq], [r1 - rm, -Sq], [r0 - rm, Sq], [r0 - rm, -Sq]]) ang.push((Math.atan2(y, x) + V) % V); ang.sort((x, y) => x - y);
  for (let i = 0; i < n; i++) { const g = i / n * V; for (let k = 0; k < ang.length; k++) { const f0 = ang[k], f1 = ang[(k + 1) % ang.length] || V, P = (f, s) => { const A = furo(f), B = beira(f); return pt(A[0] + (B[0] - A[0]) * s, g + A[1] + (B[1] - A[1]) * s); }; for (let s = 0; s < S; s++) { const u = (s / S) ** 1.5, w = ((s + 1) / S) ** 1.5, A = P(f0, u), B = P(f1, u), D = P(f0, w), E = P(f1, w); pos.push(...A, ...D, ...B, ...B, ...D, ...E); } const [ra, qa] = furo(f0), [rb, qb] = furo(f1), A = pt(ra, g + qa), B = pt(rb, g + qb), D = pt(ra, g + qa, -esp), E = pt(rb, g + qb, -esp); pos.push(...A, ...B, ...D, ...B, ...E, ...D); } }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); K.p(toCreasedNormals(g, 0.95), tinta); }
  const x0 = perf(r0), pr = e.roda?.furos || 5, forte = e.m.semieixo === 'se1'; K.torno([[-0.02, r0 + 0.012], [0.004, r0 + 0.01], [0.006, 0]], [x0, 0, 0], X, tinta, 28);
  for (let i = 0; i < pr; i++) { const q = i / pr * V, c = [perf(a * 0.36) - 0.002, Math.cos(q) * a * 0.36, Math.sin(q) * a * 0.36]; K.cil(c, [c[0] + 0.006, c[1], c[2]], 0.017, 'acoE', 14); K.torno([[0.004, 0], [0.004, 0.0115], [0.024, 0.0115], [0.03, 0.007], [0.031, 0]], c, X, 'cromo', 6, 0.3); }
  // cubo e roda livre; semieixo de cromo-moly ganha flange dourada
  K.torno([[0, a * 0.25], [0.03, a * 0.245], [0.036, a * 0.21], [0.036, 0]], [x0, 0, 0], X, forte ? 'zinco' : e.roda?.cubo ? 'preto' : 'fundido', 24); K.coroa([x0 + 0.036, 0, 0], X, a * 0.185, 6, 0.006, forte ? 'aco' : 'acoE');
  K.torno([[0.034, a * 0.15], [0.058, a * 0.145], [0.064, a * 0.12], [0.064, 0]], [x0, 0, 0], X, forte ? 'aluminio' : e.roda?.cubo ? 'preto' : 'aco', 20); K.torno([[0.064, a * 0.09], [0.07, a * 0.08], [0.07, 0]], [x0, 0, 0], X, [e.roda?.cubo || '#a3221a', 0.1, 0.4], 16);
  if (e.compressor || 1) { const v = [l * 0.72, a - 0.018, 0]; K.cil([v[0], v[1], 0], [v[0] + 0.02, v[1] - 0.014, 0], 0.0045, 'latao', 8); K.cil([v[0] + 0.02, v[1] - 0.014, 0], [v[0] + 0.028, v[1] - 0.02, 0], 0.006, 'preto', 8); }
  if (bead) { const y = a + 0.004; K.torno([[-0.004, y - 0.024], [0.012, y - 0.022], [0.016, y - 0.016], [0.016, y + 0.014], [0.01, y + 0.019], [-0.004, y + 0.019]], [l * 0.9, 0, 0], X, ['#c3262a', 0.35, 0.3], 64, 0.3); K.coroa([l * 0.9 + 0.016, 0, 0], X, y - 0.001, 24, 0.0062, 'cromo'); }
  return K.fim();
}
