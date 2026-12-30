// Escultura da lataria: refina os painéis chapados em muitos triângulos e empurra a pele para fora ou para dentro
// seguindo um campo d(y, z). Como o campo vale para tudo que encosta na lateral, porta, vão, maçaneta e adesivo vão juntos.
import * as THREE from 'three';
// no celular a malha é um pouco mais aberta para o jogo não pesar
export const FINO = !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };
const interp = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const [a, p] = L[i - 1], [b, q] = L[i]; return p + (q - p) * suave((x - a) / (b - a)); } return L.at(-1)[1]; };

// corta um polígono (vértices = listas de números) onde a função f passa por v; lado 1 guarda f >= v
export const fatia = (P, f, v, lado) => { const R = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], fa = (f(a) - v) * lado, fb = (f(b) - v) * lado; if (fa >= 0) R.push(a); if ((fa > 0 && fb < 0) || (fa < 0 && fb > 0)) { const t = fa / (fa - fb); R.push(a.map((q, k) => q + (b[k] - q) * t)); } } return R; };

// campo da lateral: barriga da porta, cava embaixo, vincos em quina viva (ombro suave em cima, sombra embaixo) e para-lama que nasce da porta
export const campo = ({ cint, piso, ez, yR, rx, ry, bojo = 0.035, largo = 0.85, barriga = 1, vincos = [], quina = 0.35, tras = 1, aro1 = 1.1, aro2 = 1.19 }) => {
  const h = cint - piso, perfil = [[piso - 0.05, -0.036], [piso + 0.05, -0.024], [piso + h * 0.3, -0.017], [piso + h * 0.52, -0.004], [cint - 0.1, 0.004], [cint - 0.01, 0], [cint + 0.02, 0], [cint + 0.3, -0.012]];
  return (y, z) => {
    let b = 0; const perto = [ez, -ez].map((c, i) => { const r = Math.hypot((z - c) / rx, (y - yR) / ry); const f = r < aro1 ? 1 : r < aro2 ? 1 - quina * suave((r - aro1) / (aro2 - aro1)) : (1 - quina) * (1 - suave((r - aro2) / largo)); b += bojo * (i ? tras : 1) * f; return 1 - suave((r - 1.05) / 0.5); });
    const longe = 1 - Math.max(...perto), sobe = 1 - suave((y - cint + 0.1) / 0.1);
    let d = interp(perfil, y) * barriga * (y < cint - 0.12 ? longe : 1) + b * sobe;
    for (const [yv, amp, a = 0, larg = 0.05] of vincos) { const t = (y - yv - a * z) / larg, f = t >= 0 ? Math.exp(-t * 1.15) : Math.exp(t * 3) - 0.6 * (1 - Math.exp(t * 6)) * Math.exp(-(((t + 0.8) / 0.6) ** 2)); d += amp * f * (0.25 + 0.75 * longe) * sobe; }
    return d;
  };
};

export const esculpe = (P, d, { hx, y0, y1, z0, z1, linhas = [], passo = FINO ? 0.05 : 0.075, folga = 0.17, aneis = [] }) => {
  const peso = x => suave((Math.abs(x) - hx + folga) / (folga - 0.045)), ys = [...Array(Math.ceil((y1 - y0) / passo) + 1)].map((_, i) => y0 + i * passo);
  const zs = [...Array(Math.ceil((z1 - z0) / passo) + 1)].map((_, i) => z0 + i * passo), fy = v => v[1], fz = v => v[2];
  const E = 0.002, nova = v => { const x = v[0], s = x < 0 ? -1 : 1, w = peso(x); if (!w) return v; const y = v[1], z = v[2], q = d(y, z), gy = s * w * (d(y + E, z) - d(y - E, z)) / (2 * E), gz = s * w * (d(y, z + E) - d(y, z - E)) / (2 * E), gx = lim(q * (peso(x + E * s) - peso(x - E * s)) / (2 * E), -0.5, 2); const nx = v[3] / (1 + gx), ny = v[4] - gy * nx, nz = v[5] - gz * nx, l = Math.hypot(nx, ny, nz) || 1; const o = v.slice(); o[0] = x + s * w * q; o[3] = nx / l; o[4] = ny / l; o[5] = nz / l; return o; };
  for (const m in P) { const rico = m === 'lata' || m === 'grafite'; P[m] = P[m].map(g0 => {
    g0.computeBoundingBox(); const B = g0.boundingBox; if (Math.max(Math.abs(B.min.x), Math.abs(B.max.x)) < hx - folga || B.max.y < y0 || B.min.y > y1 + 0.3) return g0;
    const g = g0.index ? g0.toNonIndexed() : g0, nomes = Object.keys(g.attributes).filter(n => n !== 'position' && n !== 'normal'), A = ['position', 'normal', ...nomes].map(n => g.attributes[n]); if (!A[1]) { g.computeVertexNormals(); A[1] = g.attributes.normal; }
    const saida = A.map(() => []), n = A[0].count, le = i => A.flatMap(a => [...Array(a.itemSize)].map((_, k) => a.array[i * a.itemSize + k])), poe = v => { let c = 0; A.forEach((a, j) => { for (let k = 0; k < a.itemSize; k++) saida[j].push(v[c++]); }); };
    for (let i = 0; i < n; i += 3) {
      const T = [le(i), le(i + 1), le(i + 2)]; if (T.every(v => peso(v[0]) === 0)) { T.forEach(poe); continue; }
      const fs = T.map(fy), zz = T.map(fz), a = Math.min(...fs), b = Math.max(...fs), c = Math.min(...zz), e = Math.max(...zz), cy = b - a > passo * 0.8 ? ys.filter(q => q > a + 1e-6 && q < b - 1e-6) : [], cz = e - c > passo * 0.8 ? zs.filter(q => q > c + 1e-6 && q < e - 1e-6) : [];
      const costas = T.every(v => v[3] * v[0] < -0.5 * Math.abs(v[0])), pula = costas || !rico ? (_, i) => i % 3 === 1 : () => true;
      let L = [T]; for (const q of cy.filter(pula)) L = L.flatMap(p => [fatia(p, fy, q, 1), fatia(p, fy, q, -1)]).filter(p => p.length > 2); for (const q of cz.filter(pula)) L = L.flatMap(p => [fatia(p, fz, q, 1), fatia(p, fz, q, -1)]).filter(p => p.length > 2);
      if (!costas && rico) for (const [f, rs, e = 1e-3] of aneis) for (const r of rs) L = L.flatMap(p => { const v = p.map(f), a = Math.min(...v), b = Math.max(...v); return a < r - e && b > r + e ? [fatia(p, f, r, 1), fatia(p, f, r, -1)] : [p]; }).filter(p => p.length > 2);
      for (const p of L) { const q = p.map(nova); for (let k = 1; k < q.length - 1; k++) { poe(q[0]); poe(q[k]); poe(q[k + 1]); } }
    }
    const o = new THREE.BufferGeometry(); ['position', 'normal', ...nomes].forEach((nm, j) => o.setAttribute(nm, new THREE.Float32BufferAttribute(saida[j], A[j].itemSize))); return o;
  }); }
};
