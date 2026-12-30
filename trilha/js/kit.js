// Caixa de ferramentas das peças mecânicas: várias peças de materiais diferentes viram uma malha só (cor, metal e aspereza por vértice).
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from '../lib/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';

// cor, metal, aspereza
export const PAL = {
  fundido: ['#6c6d6b', 0.45, 0.62], fundidoE: ['#4a4b4a', 0.4, 0.6], aco: ['#a6abae', 0.85, 0.34], acoE: ['#5d6164', 0.7, 0.42], cromo: ['#e2e6e8', 1, 0.12], zinco: ['#c7ac62', 0.75, 0.36], aluminio: ['#b9bcbb', 0.6, 0.46],
  chassi: ['#3d4246', 0.25, 0.4], preto: ['#222426', 0.2, 0.45], borracha: ['#1f1f1f', 0, 0.85], graxa: ['#3a3029', 0.2, 0.3], ferrugem: ['#7a4a30', 0.25, 0.8], oliva: ['#565d41', 0.1, 0.55], latao: ['#c49a45', 0.8, 0.3],
  vermelho: ['#b3201a', 0.15, 0.32], amarelo: ['#e0a812', 0.1, 0.35], azul: ['#1f5fb4', 0.15, 0.34], branco: ['#e8e8e4', 0, 0.4], laranja: ['#e2641a', 0, 0.5], disco: ['#8e9396', 0.9, 0.28], escape: ['#8b7b6c', 0.7, 0.5],
};
const Y = new THREE.Vector3(0, 1, 0), v3 = p => p.isVector3 ? p.clone() : new THREE.Vector3(...p), cache = new Map(), corDe = c => { let k = cache.get(c); if (!k) cache.set(c, k = new THREE.Color(c)); return k; };

export class Kit {
  constructor() { this.g = []; }
  p(g, pal) {
    const [c, m, r] = PAL[pal] || pal; if (g.index) g = g.toNonIndexed(); const n = g.attributes.position.count, k = corDe(c), a = new Float32Array(n * 3), b = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; b[i * 2] = m; b[i * 2 + 1] = r; }
    for (const q of Object.keys(g.attributes)) if (q !== 'position' && q !== 'normal') g.deleteAttribute(q);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('mr', new THREE.BufferAttribute(b, 2)); this.g.push(g); return g;
  }
  // torneado: pts = [distância ao longo do eixo, raio], de a na direção d
  torno(pts, a, d, pal, n = 16, vinco = 0.5) {
    const g = new THREE.LatheGeometry(pts.map(([t, r]) => new THREE.Vector2(Math.max(r, 0.00001), t)), n).toNonIndexed(), h = toCreasedNormals(g, vinco);
    h.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, v3(d).normalize())); h.translate(...v3(a).toArray()); return this.p(h, pal);
  }
  // cilindro de a até b com a quina chanfrada
  cil(a, b, r, pal, n = 14, r2 = r) { const A = v3(a), d = v3(b).sub(A), L = d.length(), c = Math.min(0.004, L * 0.25, r * 0.3, r2 * 0.3); return this.torno([[0, 0], [0, r - c], [c, r], [L - c, r2], [L, r2 - c], [L, 0]], A, d, pal, n); }
  esf(c, r, pal, esc = [1, 1, 1], n = 16) { const g = new THREE.SphereGeometry(r, n, n * 0.7 | 0); g.scale(...esc); g.translate(...c); return this.p(g, pal); }
  cx(c, t, pal, r = 0.006, rot) { const g = r ? new RoundedBoxGeometry(...t, 2, Math.min(r, ...t.map(q => q / 2.01))) : new THREE.BoxGeometry(...t); if (rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot))); g.translate(...c); return this.p(g, pal); }
  // tubo dobrado passando pelos pontos
  tubo(pts, r, pal, n = 8, seg = 0) { const V = pts.map(v3), c = V.length > 2 ? new THREE.CatmullRomCurve3(V, false, 'centripetal') : new THREE.LineCurve3(...V); return this.p(new THREE.TubeGeometry(c, seg || (V.length > 2 ? V.length * 5 : 1), r, n), pal); }
  // perfil retangular (longarina) seguindo pontos no plano y,z
  perfil(pts, w, h, pal) {
    const c = 0.008, S = [[w / 2 - c, h / 2], [w / 2, h / 2 - c], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2], [-w / 2 + c, -h / 2], [-w / 2, -h / 2 + c], [-w / 2, h / 2 - c], [-w / 2 + c, h / 2]], P = new THREE.CatmullRomCurve3(pts.map(v3), false, 'centripetal').getPoints(pts.length * 4), pos = [];
    const an = P.map((p, i) => { const t = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), l = new THREE.Vector3(-t.z, 0, t.x).normalize(), u = new THREE.Vector3().crossVectors(l, t).normalize(); if (u.y < 0) u.negate(); return S.map(([x, y]) => [p.x + l.x * x + u.x * y, p.y + l.y * x + u.y * y, p.z + l.z * x + u.z * y]); });
    for (let i = 0; i < an.length - 1; i++) for (let k = 0; k < 8; k++) { const q = (k + 1) % 8, a = an[i][k], b = an[i][q], d = an[i + 1][k], e = an[i + 1][q]; pos.push(...a, ...b, ...d, ...b, ...e, ...d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return this.p(toCreasedNormals(g, 0.5), pal);
  }
  // triângulos soltos (nove números cada) viram peça com quina marcada
  solta(pos, pal, vinco = 0.6) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return this.p(toCreasedNormals(g, vinco), pal); }
  paraf(c, d, r, pal = 'aco') { const D = v3(d).normalize(), C = v3(c); this.cil(C, C.clone().addScaledVector(D, r * 0.3), r * 1.45, pal, 10); this.torno([[r * 0.3, 0], [r * 0.3, r], [r * 1.1, r], [r * 1.3, r * 0.8], [r * 1.3, 0]], C, D, pal, 6, 0.3); }
  // coroa de parafusos em volta do eixo d
  coroa(c, d, R, n, r, pal = 'aco', ini = 0) { const D = v3(d).normalize(), a = Math.abs(D.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : Y.clone(), u = a.cross(D).normalize(), w = D.clone().cross(u); for (let i = 0; i < n; i++) { const q = ini + i / n * Math.PI * 2; this.paraf(v3(c).addScaledVector(u, Math.cos(q) * R).addScaledVector(w, Math.sin(q) * R), d, r, pal); } }
  // tudo que f criar do lado esquerdo sai espelhado no direito
  par(f) { const n = this.g.length; f(); for (const g of this.g.slice(n)) { const h = g.clone(); h.scale(-1, 1, 1); for (const a of Object.values(h.attributes)) { const v = a.array, k = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < k; j++) { const p = (i + 1) * k + j, q = (i + 2) * k + j, t = v[p]; v[p] = v[q]; v[q] = t; } } this.g.push(h); } }
  fim() { const g = mergeGeometries(this.g); this.g = []; return g; }
}
