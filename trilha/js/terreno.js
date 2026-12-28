// O chão da trilha, sem nada de desenho (dá para testar no Node).
// A malha acompanha a estrada: cada linha tem um z e um centro C(z); cada coluna é um
// afastamento lateral U. Em cada vértice: H = chão firme, M = barro solto por cima.
// Desenho e física leem a mesma malha, então a roda pisa exatamente no que se vê.
export const DZ = 0.34, DU = 0.25, MIOLO = 6;
const PRE = 24, POS = 60;

export const passo = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const lerp = (a, b, t) => a + (b - a) * t;
export function sorteio(s) {
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash(x, y, s) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// ruído suave de -1 a 1
export function ruido(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return 2 * lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), u), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), u), v) - 1;
}

export class Terreno {
  constructor(def) {
    this.def = def;
    const S = def.semente;
    // trechos com posição em z
    let z = PRE; this.trechos = [];
    let alt = 0;
    for (const s of def.secoes) {
      const sobe = s.t === 'atoleiro' || s.t === 'rio' || s.t === 'pinguela' ? 0 : (s.sobe || 0);
      this.trechos.push({ ...s, z0: z, z1: z + s.len, e0: alt, sobe });
      z += s.len; alt += sobe;
    }
    this.largada = PRE; this.chegada = z - 8; this.fim = z + POS;
    const n = this.n = Math.ceil(this.fim / DZ) + 1;

    const lado = []; let g = DU, u = MIOLO;
    while (u < 150) { g *= 1.26; u += g; lado.push(u); }
    const miolo = []; for (let k = -MIOLO / DU; k <= MIOLO / DU; k++) miolo.push(k * DU);
    this.U = Float32Array.from([...lado.slice().reverse().map(v => -v), ...miolo, ...lado]);
    this.j0 = lado.length;
    const m = this.m = this.U.length;

    this.C = new Float32Array(n); this.E = new Float32Array(n); this.larg = new Float32Array(n);
    this.H = new Float32Array(n * m); this.M = new Float32Array(n * m); this.M0 = new Float32Array(n * m);
    this.W = new Float32Array(n * m); this.P = new Float32Array(n * m); // P = pedra (cor)
    this.troncos = []; this.pranchas = []; this.aguas = []; this.pocas = []; this.seixos = []; this.tapetes = []; // tapetes = pranchas de desatolar que o jogador pôs
    this.sujo0 = Infinity; this.sujo1 = -1;

    this.#eixo(S); this.#relevo(S); this.#coisas(S); this.#arvores(S);
  }

  trecho(z) { return this.trechos.find(t => z >= t.z0 && z < t.z1) || (z < PRE ? { t: 'livre', z0: 0, z1: PRE, e0: 0, sobe: 0, len: PRE } : { t: 'livre', z0: this.chegada + 8, z1: this.fim, e0: this.trechos.at(-1).e0 + this.trechos.at(-1).sobe, sobe: 0, len: POS }); }

  #eixo(S) {
    let c = 0;
    for (let i = 0; i < this.n; i++) {
      const z = i * DZ, t = this.trecho(z);
      this.C[i] = c;
      // reto na largada e nas pinguelas; curvas mais calmas nos obstáculos
      let q = passo(PRE, PRE + 25, z);
      for (const s of this.trechos) if (s.t === 'pinguela') q *= 1 - passo(s.z0 - 16, s.z0 - 4, z) * (1 - passo(s.z1 + 4, s.z1 + 16, z));
      const cur = (ruido(z / 34, 3, S) * 0.75 + ruido(z / 15, 9, S) * 0.25) * this.def.curva * 1.7 * q;
      c += cur * DZ;
      this.E[i] = t.e0 + t.sobe * passo(0, 1, (z - t.z0) / t.len) + ruido(z / 11, 1, S) * 0.18 + ruido(z / 4.2, 2, S) * 0.05;
      let hw = 2.1 + 0.35 * ruido(z / 13, 5, S);
      for (const s of this.trechos) if (s.t === 'atoleiro') hw = lerp(hw, s.larg / 2 + 0.7, passo(s.z0 - 5, s.z0 + 2, z) * (1 - passo(s.z1 - 2, s.z1 + 5, z)));
      this.larg[i] = hw;
    }
    // atoleiro e pinguela são planos
    for (const s of this.trechos) if (s.t === 'atoleiro' || s.t === 'pinguela') {
      for (let i = 0; i < this.n; i++) {
        const k = passo(s.z0 - 5, s.z0 + 1, i * DZ) * (1 - passo(s.z1 - 1, s.z1 + 5, i * DZ));
        this.E[i] = lerp(this.E[i], s.e0, k);
      }
    }
  }

  #relevo(S) {
    const { n, m, U, H, M, W, P, def } = this;
    const sorte = sorteio(S * 77);
    for (const s of this.trechos) if (s.t === 'pedras') {
      s.lista = [];
      for (let k = 0; k < s.len * 4; k++) { const g = sorte(); s.lista.push({ z: s.z0 + 2 + sorte() * (s.len - 4), u: (sorte() * 2 - 1) * 3.2, r: 0.38 + g * 0.62, a: s.alt * (0.35 + g * 0.85) }); }
    }
    for (let i = 0; i < n; i++) {
      const z = i * DZ, t = this.trecho(z), hw = this.larg[i], E = this.E[i], c = this.C[i];
      const perto = this.trechos.filter(s => z > s.z0 - 30 && z < s.z1 + 30);
      for (let j = 0; j < m; j++) {
        const v = i * m + j, u = U[j], a = Math.abs(u), x = c + u;
        const out = a - hw;
        let fr = 0.05, w = def.molhado + 0.16 * ruido(x / 3, z / 5, S + 4), mud = 0;
        // fundo das rodeiras
        const rod = Math.exp(-(((a - 0.72) / 0.24) ** 2));
        let h = E + ruido(x / 1.3, z / 1.7, S + 1) * 0.035 + (a < hw ? 0.05 * (1 - (a / hw) ** 2) : 0);
        if (t.t === 'valeta') {
          const k = passo(t.z0, t.z0 + 6, z) * (1 - passo(t.z1 - 5, t.z1, z));
          const du = u - 0.75 * ruido(z / 7, 8, S), larga = 0.42 + 0.14 * ruido(z / 5, 6, S);
          h -= k * t.fundo * (Math.exp(-((du / larga) ** 2)) + 0.35 * Math.exp(-(((du - 1.5) / 0.3) ** 2)));
          w += 0.12 * k;
        } else h -= fr * rod;
        if (t.t === 'ovos') { // buracos alternados: levanta uma roda de cada vez
          const k = passo(t.z0, t.z0 + 4, z) * (1 - passo(t.z1 - 4, t.z1, z)), f = Math.sin((z - t.z0) / 3.1 * Math.PI);
          h += k * t.fundo * (u > 0 ? f : -f) * passo(0.12, 0.6, a) * (1 - passo(2.2, 3, a)) * 0.62; w += 0.15 * k;
        }
        if (t.t === 'degraus') { // sobe em lajes e desce na rampa do fim
          const n = Math.max(2, Math.round((t.len - 12) / 4.2)), L = (t.len - 12) / n; let q = 0;
          for (let k = 0; k < n; k++) q += t.alt * (0.8 + 0.4 * hash(k, 7, S)) * passo(0, 0.42, z - (t.z0 + 2 + k * L) - 0.7 * ruido(u / 1.5, k * 5, S));
          h += q * (1 - passo(t.z1 - 11, t.z1, z)) * (1 - 0.8 * passo(3, 6, a)); if (a < hw + 0.8 && z > t.z0 + 1.5 && z < t.z1 - 8) { P[v] = 1; w = Math.min(w, 0.25); h += ruido(x / 0.7, z / 0.7, S) * 0.05; }
        }
        if (t.t === 'lateral') h += Math.tan(t.tomba) * Math.max(-3.4, Math.min(3.4, u)) * passo(t.z0, t.z0 + 9, z) * (1 - passo(t.z1 - 9, t.z1, z));
        if (out > 0) {
          const k = u > 0 ? 0 : 1, q = passo(2, 26, out);
          h += (0.75 + 0.35 * ruido(z / 9, 20 + k, S)) * passo(0, 2.1, out)
            + out * def.lados[k] * passo(0, 9, out)
            + ruido(x / 24, z / 24, S + 2) * 4.5 * q + ruido(x / 70, z / 70, S + 3) * 12 * passo(12, 70, out)
            + ruido(x / 2.6, z / 2.6, S + 5) * 0.16 * passo(0.5, 3, out);
          w *= 1 - 0.6 * passo(0, 2, out);
        }
        if (t.lista) for (const p of t.lista) {
          const d = ((u - p.u) ** 2 + (z - p.z) ** 2) / (p.r * p.r);
          if (d < 1) { const b = p.a * Math.sqrt(1 - d); if (b > 0.02) { h = Math.max(h, E + b); P[v] = 1; w = Math.min(w, 0.15); } }
        }
        for (const s of perto) {
          if (s.t === 'atoleiro') {
            const lg = s.larg / 2, k = passo(s.z0 - 1, s.z0 + 3.5, z) * (1 - passo(s.z1 - 3.5, s.z1 + 1, z)) * (1 - passo(lg - 1, lg + 0.4, a));
            if (k > 0.001) {
              const fundura = s.fundo * (0.82 + 0.3 * ruido(u / 1.7 + 40, z / 6, S + 6));
              h = h - k * fundura;
              const tona = s.e0 - 0.03 + 0.05 * ruido(x / 0.8, z / 0.9, S + 7) + 0.05 * ruido(x / 2.2, z / 2.2, S + 8);
              mud = Math.max(mud, Math.min(tona - h, 1.2) * passo(0, 0.12, k));
              w = lerp(w, s.w, passo(0, 0.35, k));
            }
          } else if (s.t === 'rio') {
            const zc = (s.z0 + s.z1) / 2 + ruido(x / 14, 1, S) * 2.5 - ruido(c / 14, 1, S) * 2.5;
            const meia = s.len / 2, d = Math.abs(z - zc);
            const k = 1 - passo(meia * 0.38, meia, d);
            const nivel = s.e0 - 0.45;
            const leito = nivel - s.fundo * (1 + 0.45 * passo(2.4, 5, a) + 0.14 * ruido(x / 1.6, z / 1.6, S + 9));
            // margem nunca abaixo da linha d'água, senão a água aparece flutuando
            if (d < meia + 14) h = Math.max(h, nivel + 0.4 - 8 * passo(meia + 8, meia + 14, d));
            h = lerp(h, leito, k); // o rio corta também os barrancos
            if (k > 0.4) { P[v] = 0.75; w = 0.2; }
          } else if (s.t === 'pinguela') {
            const k = passo(s.z0 + 2.5, s.z0 + 6, z) * (1 - passo(s.z1 - 6, s.z1 - 2.5, z));
            if (k > 0) { h = lerp(h, s.e0 - 1.25 + 0.1 * ruido(x, z, S), k); w = lerp(w, 0.6, k); }
          }
        }
        w = Math.max(0, Math.min(1, w));
        // um dedo de barro solto na estrada para marcar o pneu
        if (a < hw + 0.5 && P[v] < 0.5) mud = Math.max(mud, 0.025 + 0.09 * Math.max(0, w - 0.1));
        H[v] = h; M[v] = Math.max(0, mud); W[v] = w;
      }
    }
    this.M0.set(M);
  }

  #coisas(S) {
    const r = sorteio(S * 13);
    for (const s of this.trechos) {
      if (s.t === 'troncos') for (let z = s.z0 + 1.5; z < s.z1 - 1; z += 0.95 + r() * 0.35) {
        const raio = 0.11 + r() * 0.07, x = this.centro(z);
        this.troncos.push({ x, z, y: this.altura(x, z) + raio * 0.25, r: raio, len: 4.4 + r() });
      }
      if (s.t === 'pinguela') {
        const x = this.centro((s.z0 + s.z1) / 2);
        for (const l of [-1, 1]) this.pranchas.push({ x: x + l * 0.7, z0: s.z0 + 1.6, z1: s.z1 - 1.6, meia: 0.36, y: s.e0 + 0.1 });
        this.aguas.push({ z0: s.z0 + 2, z1: s.z1 - 2, y: s.e0 - 1.0, vala: true });
      }
      if (s.t === 'rio') this.aguas.push({ z0: s.z0 - 6, z1: s.z1 + 6, y: s.e0 - 0.45 });
      if (s.t === 'atoleiro') this.pocas.push({ z0: s.z0, z1: s.z1, y: s.e0 - 0.055, larg: s.larg });
    }
  }

  #arvores(S) {
    const r = sorteio(S * 31), mt = this.def.mata; this.arvores = [];
    const poe = (z, u, tipo, esc) => {
      const x = this.centro(z) + u;
      if (u > 0 && u < 9 && Math.abs(z - this.largada - 3) < 10) return; // clareira da largada
      if (this.noRio(x, z, 0.3)) return;
      if (this.arvores.some(a => Math.abs(a.z - z) < 2.2 && Math.abs(a.x - x) < 2.2)) return;
      this.arvores.push({ x, z, u, y: this.altura(x, z) - 0.1, tipo, esc, giro: r() * 6.28, r: (tipo === 'xaxim' ? 0.17 : tipo === 'araucaria' ? 0.3 : 0.23) * esc });
    };
    const tipo = () => { const k = r(); return k < mt.araucaria ? 'araucaria' : k < mt.araucaria + mt.folhosa ? 'folhosa' : 'xaxim'; };
    // âncoras de guincho garantidas depois e ao longo de cada obstáculo
    for (const s of this.trechos) if (s.t !== 'livre') for (let z = s.z0 + 5, l = 1; z < s.z1 + 14; z += 7, l = -l) {
      poe(z, l * (this.meia(z) + 1.7 + r() * 0.6), r() < 0.5 ? 'araucaria' : 'folhosa', 0.85 + r() * 0.3);
    }
    for (let z = 2; z < this.fim - 2; z += 0.8) {
      const l = r() < 0.5 ? -1 : 1, hw = this.meia(z);
      const u = l * (hw + 1.6 + Math.pow(r(), 1.5) * 42);
      poe(z + r() * 0.6, u, tipo(), 0.7 + r() * 0.6);
    }
    // araucárias novas na beira (dá para ver a copa inteira) e mata rala no morro
    for (let z = 6; z < this.fim - 2; z += 5.5) poe(z + r() * 3, (r() < 0.5 ? -1 : 1) * (this.meia(z) + 3 + r() * 9), 'araucaria', 0.3 + r() * 0.28);
    for (let z = 6; z < this.fim - 2; z += 2.4) poe(z, (r() < 0.5 ? -1 : 1) * (34 + r() * 62), r() < 0.55 ? 'araucaria' : 'folhosa', 0.9 + r() * 0.6);
    this.arvores.sort((a, b) => a.z - b.z);
  }

  noRio(x, z, folga) { return this.aguas.some(a => z > a.z0 && z < a.z1 && this.altura(x, z) < a.y + folga); }
  meia(z) { return this.larg[Math.max(0, Math.min(this.n - 1, Math.round(z / DZ)))]; }
  centro(z) { const f = Math.max(0, Math.min(this.n - 1.001, z / DZ)), i = f | 0; return lerp(this.C[i], this.C[i + 1], f - i); }
  coluna(u) {
    if (u >= -MIOLO && u < MIOLO) return this.j0 + Math.floor((u + MIOLO) / DU);
    const U = this.U; let a = 0, b = this.m - 2;
    while (a < b) { const k = (a + b + 1) >> 1; if (U[k] <= u) a = k; else b = k - 1; }
    return a;
  }

  // Lê o chão em (x, z). yRef é a altura de quem pergunta: prancha e tronco só contam para quem está por cima.
  amostra(x, z, o, yRef = Infinity) {
    const { m, U, H, M, W, M0 } = this;
    const f = Math.max(0, Math.min(this.n - 1.001, z / DZ)), i = f | 0, a = f - i;
    const u = x - lerp(this.C[i], this.C[i + 1], a), j = this.coluna(u);
    const b = Math.max(0, Math.min(1, (u - U[j]) / (U[j + 1] - U[j])));
    const v = i * m + j, p = (1 - a) * (1 - b), q = (1 - a) * b, r = a * (1 - b), s = a * b;
    o.h = H[v] * p + H[v + 1] * q + H[v + m] * r + H[v + m + 1] * s;
    o.m = M[v] * p + M[v + 1] * q + M[v + m] * r + M[v + m + 1] * s;
    o.m0 = M0[v] * p + M0[v + 1] * q + M0[v + m] * r + M0[v + m + 1] * s;
    o.w = W[v] * p + W[v + 1] * q + W[v + m] * r + W[v + m + 1] * s;
    o.duro = 0; o.p = this.P[v]; o.tap = 0;
    for (const t of this.tapetes) { const dx = x - t.x, dz = z - t.z, a = dx * t.fx + dz * t.fz, c = dx * t.fz - dz * t.fx; if (a < 0.62 && a > -0.62 && c < 0.3 && c > -0.3) { const y = t.y0 - 0.25 * (1 - t.k) + (t.y1 - t.y0) * (a / 1.24 + 0.5); if (y > o.h) { o.h = y; o.m = o.m0 = 0; o.w = 0.2; o.duro = o.tap = 1; } } }
    for (const t of this.troncos) { const d = z - t.z; if (d < t.r && d > -t.r && Math.abs(x - t.x) < t.len / 2) {
      const y = t.y + Math.sqrt(t.r * t.r - d * d); if (y > o.h + o.m && yRef > t.y - 0.1) { o.h = y; o.m = o.m0 = 0; o.w = Math.max(0.35, this.def.molhado); o.duro = 1; } } }
    for (const t of this.pranchas) if (z > t.z0 && z < t.z1 && Math.abs(x - t.x) < t.meia && yRef > t.y - 0.12) { o.h = t.y; o.m = o.m0 = 0; o.w = Math.max(0.2, this.def.molhado * 0.7); o.duro = 1; }
    return o;
  }
  altura(x, z) { const o = this.amostra(x, z, {}); return o.h + o.m; }
  nivelAgua(x, z) { for (const a of this.aguas) if (z > a.z0 && z < a.z1) return a.y; return -Infinity; }

  // cava a vala onde a prancha vai entrar, para ela ficar à mostra
  abre(t) {
    const { m, U, H, M, C } = this, i0 = Math.round(t.z / DZ);
    for (let i = Math.max(0, i0 - 4); i <= Math.min(this.n - 1, i0 + 4); i++) { const j0 = this.coluna(t.x - C[i]);
      for (let j = Math.max(0, j0 - 5); j <= Math.min(m - 1, j0 + 6); j++) { const v = i * m + j, dx = C[i] + U[j] - t.x, dz = i * DZ - t.z, a = dx * t.fx + dz * t.fz, c = Math.abs(dx * t.fz - dz * t.fx); if (a < -0.75 || a > 1 || c > 0.5) continue; M[v] = Math.max(0, Math.min(M[v], t.y0 + (t.y1 - t.y0) * (Math.min(a, 0.62) / 1.24 + 0.5) - 0.05 - H[v])); } }
    this.sujo0 = Math.min(this.sujo0, i0 - 5); this.sujo1 = Math.max(this.sujo1, i0 + 5);
  }
  // Hi-Lift: com o jipe erguido, enche o buraco da roda com pedra
  calca(x, z) {
    const { m, U, H, M, M0, W, C } = this, i0 = Math.round(z / DZ);
    for (let i = Math.max(0, i0 - 3); i <= Math.min(this.n - 1, i0 + 3); i++) { const u = x - C[i], j0 = this.coluna(u), dz = i * DZ - z;
      for (let j = Math.max(0, j0 - 3); j <= Math.min(m - 1, j0 + 4); j++) { const v = i * m + j, k = 1 - passo(0.45, 0.95, Math.hypot(U[j] - u, dz)); if (!k) continue; const sobe = k * M0[v] * 0.8; H[v] += sobe; M[v] = Math.max(0, M[v] - sobe); M0[v] -= sobe; W[v] *= 1 - 0.7 * k; } }
    this.sujo0 = Math.min(this.sujo0, i0 - 4); this.sujo1 = Math.max(this.sujo1, i0 + 4);
  }

  // Tira barro debaixo da roda e joga para os lados
  cava(x, z, dm) {
    const { m, U, M, M0, C } = this, i0 = Math.round(z / DZ);
    for (let i = Math.max(0, i0 - 2); i <= Math.min(this.n - 1, i0 + 2); i++) {
      const u = x - C[i], j0 = this.coluna(u), dz = i * DZ - z;
      for (let j = Math.max(0, j0 - 2); j <= Math.min(this.m - 1, j0 + 3); j++) {
        const du = U[j] - u, d = Math.sqrt(du * du + dz * dz), v = i * m + j;
        if (d < 0.36) M[v] = Math.max(0, M[v] - dm * (1 - 0.5 * d / 0.36));
        else if (d < 0.62 && M0[v] > 0.01) M[v] = Math.min(M0[v] + 0.05 + 0.18 * Math.min(1, M0[v] * 2), M[v] + dm * 0.16);
      }
    }
    this.sujo0 = Math.min(this.sujo0, i0 - 3); this.sujo1 = Math.max(this.sujo1, i0 + 3);
  }
}
