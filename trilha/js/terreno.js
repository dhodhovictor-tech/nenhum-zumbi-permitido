// O chão da trilha, sem nada de desenho (dá para testar no Node).
// A malha acompanha a estrada: cada linha tem um z e um centro C(z); cada coluna é um
// afastamento lateral U. Em cada vértice: H = chão firme, M = barro solto por cima.
// Desenho e física leem a mesma malha, então a roda pisa exatamente no que se vê.
export const DZ = 0.34, DU = 0.25, TAIPA = 4.3; // taipa: distância do muro ao centro

export const passo = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// enchente do chamado da Defesa Civil: quanto o rio sobe. Até um metro e quinze no meio, e pelo menos uns quarenta centímetros
const sobeAte = fundo => Math.max(0.42, Math.min(0.75, 1.15 - fundo));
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
    const S = def.semente; this.eventos = (def.eventos || []).map(e => ({ ...e })); this.encharca = 0; // eventos.js; encharca = quanto a chuvarada já amoleceu
    // trechos com posição em z
    const ar = this.areia = !!def.areia, PRE = this.pre = ar ? 130 : 24, POS = ar ? 170 : 60, MIOLO = this.miolo = ar ? 9 : 6; this.folga = ar ? 48 : 26;
    let z = PRE; this.trechos = [];
    let alt = 0;
    for (const s of def.secoes) {
      const sobe = ['lagoa', 'atoleiro', 'rio', 'pinguela', 'leito', 'banhado', 'ponte'].includes(s.t) ? 0 : (s.sobe || 0);
      this.trechos.push({ ...s, z0: z, z1: z + s.len, e0: alt, sobe });
      z += s.len; alt += sobe;
    }
    this.largada = PRE; this.chegada = z - 8; this.fim = z + POS;
    const n = this.n = Math.ceil(this.fim / DZ) + 1;

    const lado = []; let g = DU, u = MIOLO;
    while (u < (ar ? 250 : 150)) { g *= ar ? 1.18 : 1.26; u += g; lado.push(u); }
    const miolo = []; for (let k = -MIOLO / DU; k <= MIOLO / DU; k++) miolo.push(k * DU);
    this.U = Float32Array.from([...lado.slice().reverse().map(v => -v), ...miolo, ...lado]);
    this.j0 = lado.length;
    const m = this.m = this.U.length;

    this.C = new Float32Array(n); this.E = new Float32Array(n); this.larg = new Float32Array(n);
    this.H = new Float32Array(n * m); this.M = new Float32Array(n * m); this.M0 = new Float32Array(n * m);
    this.W = new Float32Array(n * m); this.P = new Float32Array(n * m); this.V = new Float32Array(n * m); // P = pedra (cor), V = vala de enxurrada (cor: negativo no fundo, positivo no lombo)
    this.troncos = []; this.pranchas = []; this.aguas = []; this.pocas = []; this.seixos = []; this.tapetes = []; // tapetes = pranchas de desatolar que o jogador pôs
    this.sujo0 = Infinity; this.sujo1 = -1;

    this.arenal = !!def.arenal; this.fofa = ar || this.arenal; this.fontes = []; // arenal = estrada de areia no cerrado; fontes = fervedouros
    this.#eixo(S); if (ar) this.#dunas(S); else this.#relevo(S); this.#coisas(S);
    // toras guardadas por faixa de 4 m: a física consulta o chão centenas de vezes por quadro
    this.porZ = new Map(); for (const t of this.troncos) { const e = Math.abs(t.cz) * t.len / 2 + t.r; for (let k = Math.floor(t.z - e) >> 2; k <= Math.floor(t.z + e) >> 2; k++) { if (!this.porZ.has(k)) this.porZ.set(k, []); this.porZ.get(k).push(t); } }
    this.#arvores(S); this.#eventos(S); this.#marcos(); this.#fecha();
  }

  trecho(z) { const PRE = this.pre, POS = this.fim - this.chegada - 8; return this.trechos.find(t => z >= t.z0 && z < t.z1) || (z < PRE ? { t: 'livre', z0: 0, z1: PRE, e0: 0, sobe: 0, len: PRE } : { t: 'livre', z0: this.chegada + 8, z1: this.fim, e0: this.trechos.at(-1).e0 + this.trechos.at(-1).sobe, sobe: 0, len: POS }); }

  // plano: atoleiro, rio e pinguela ficam em nível, no fundo da baixada
  #eixo(S) {
    const PRE = this.pre, { n, trechos: T, def } = this, plano = s => s.t === 'atoleiro' || s.t === 'rio' || s.t === 'pinguela' || s.t === 'lagoa' || s.t === 'leito' || s.t === 'banhado' || s.t === 'ponte'; let c = 0; this.cos = new Float32Array(n);
    // altura: rampas emendadas e alisadas, para a subida começar e acabar aos poucos como no morro
    const E0 = new Float32Array(n), fim = T.at(-1).e0 + T.at(-1).sobe; for (let i = 0; i < n; i++) { const z = i * DZ, t = z < PRE ? null : T.find(q => z < q.z1); E0[i] = z < PRE ? 0 : t ? t.e0 + t.sobe * ((z - t.z0) / t.len) ** (t.arco || 1) : fim; }
    const R = Math.round(6 / DZ); for (let k = 0; k < 2; k++) { const A = E0.slice(); let q = 0; for (let i = -R; i <= R; i++) q += A[Math.max(0, i)]; for (let i = 0; i < n; i++) { E0[i] = q / (2 * R + 1); q += A[Math.min(n - 1, i + R + 1)] - A[Math.max(0, i - R)]; } }
    for (let i = 0; i < n; i++) {
      const z = i * DZ; this.C[i] = c;
      // reto na largada e nas pinguelas
      let q = passo(PRE, PRE + 20, z);
      for (const s of T) if (s.t === 'pinguela' || s.t === 'ponte') q *= 1 - passo(s.z0 - 18, s.z0 - 5, z) * (1 - passo(s.z1 + 5, s.z1 + 18, z));
      let g = (ruido(z / 38, 3, S) * 1.15 + ruido(z / 17, 9, S) * 0.5) * def.curva * 1.35 * q; g = 1.05 * Math.tanh(g / 1.05);
      for (const s of T) if (s.curvas && z > s.z0 && z < s.z1) { const f = (z - s.z0) / s.len, k = passo(0, 0.07, f) * (1 - passo(0.93, 1, f)); g = lerp(g, 1.5 * Math.tanh(2.6 * Math.sin(Math.PI * s.curvas * f)) * (hash(s.z0 | 0, 47, S) < 0.5 ? -1 : 1), k); } // cotovelos de serra: a estrada vai e volta na encosta
      c += g * DZ; const co = this.cos[i] = 1 / Math.sqrt(1 + g * g);
      this.E[i] = E0[i] + ruido(z / 23, 11, S) * 0.5 + ruido(z / 9, 1, S) * 0.2 + ruido(z / 4.2, 2, S) * 0.06; if (def.aterro) this.E[i] = E0[i] + ruido(z / 23, 11, S) * 0.14 + ruido(z / 4.2, 2, S) * 0.05;
      let hw = (1.72 + 0.36 * ruido(z / 13, 5, S) + 0.25 * ruido(z / 5, 15, S)) * (1 - 0.12 * (def.fechada || 0)) * (def.larga ? 1.58 : 1);
      for (const s of T) if (s.clareira) hw = lerp(hw, 8.4 + 0.5 * ruido(z / 6, 16, S), passo(s.z0 - 12, s.z0 + 1, z) * (1 - passo(s.z1 - 1, s.z1 + 12, z))); else if (s.t === 'atoleiro' || s.t === 'melado' || s.t === 'lamacal') hw = lerp(hw, s.larg / 2 + 0.5 + Math.abs(s.lado || 0) + 0.4 * ruido(z / 6, 16, S), passo(s.z0 - 9, s.z0 + 3, z) * (1 - passo(s.z1 - 3, s.z1 + 9, z)));
      for (const s of T) if (s.t === 'asfalto' || s.t === 'concreto') hw = lerp(hw, 2.9 + 0.2 * ruido(z / 7, 16, S), passo(s.z0 - 9, s.z0 + 2, z) * (1 - passo(s.z1 - 2, s.z1 + 9, z)));
      for (const s of T) if (s.t === 'banhado' || s.t === 'leito') hw = lerp(hw, 3 + 0.5 * ruido(z / 7, 16, S), passo(s.z0 - 9, s.z0 + 3, z) * (1 - passo(s.z1 - 3, s.z1 + 9, z)));
      for (const s of T) if (s.curvas && s.t !== 'concreto') hw += 0.9 * passo(s.z0 - 3, s.z0 + 4, z) * (1 - passo(s.z1 - 4, s.z1 + 3, z)); // no cotovelo a estrada abre
      for (const e of this.eventos) if (e.t === 'bifurca') hw = lerp(hw, 4.5, passo(e.z - 17, e.z - 9, z) * (1 - passo(e.z + 9, e.z + 17, z))); // a estrada se divide em duas
      if (def.areia) { hw = (def.largura || 5) + 0.8 * ruido(z / 21, 5, S); this.E[i] = E0[i] + ruido(z / 40, 11, S) * (def.praia ? 0.1 : 0.6); }
      this.larg[i] = hw / co;
    }
    for (const s of T) if (plano(s)) {
      const y = s.e0 = this.E[Math.round((s.z0 + s.z1) / 2 / DZ)] - (s.t === 'atoleiro' ? 0.12 : 0);
      for (let i = 0; i < n; i++) this.E[i] = lerp(this.E[i], y, passo(s.z0 - 9, s.z0 + 1, i * DZ) * (1 - passo(s.z1 - 1, s.z1 + 9, i * DZ)));
    }
  }

  // Areia: praia, dunas móveis e lagoas. W = quanto está fofa, M = areia solta por cima, P = barreira de argila (falésia)
  #dunas(S) {
    const { n, m, U, H, M, W, P, def, trechos: T } = this, q0 = this.E[0], praia = def.praia; this.mar = praia ? q0 - 0.75 : -Infinity;
    // máximo suave: a crista e o pé da duna ficam arredondados, sem quina
    const mais = (a, b, k) => { const h = Math.max(0, Math.min(1, 0.5 + (a - b) / k / 2)); return lerp(b, a, h) + k * h * (1 - h); }, menos = (a, b, k) => -mais(-a, -b, k);
    const perfil = (d, a, b, k) => mais(menos(d / a, (a + b - d) / b, k), 0, k * 1.7); // sobe em a metros, desce em b
    // campo de dunas no horizonte: o vento empurra a areia, um lado comprido e o outro caindo
    const campo = (x, z) => { const p = (z + 0.45 * x + 20 * ruido(x / 75, z / 90, S + 2)) / 52, f = p - Math.floor(p), k = Math.floor(p); return perfil(f, 0.68, 0.32, 0.12) * (6 + 4.5 * ruido(x / 60, k * 7, S + 3)) + 3 * ruido(x / 120, z / 120, S + 5); };
    for (let i = 0; i < n; i++) {
      const z = i * DZ, c = this.C[i], E = this.E[i], perto = T.filter(s => z > s.z0 - 40 && z < s.z1 + 40), are = perto.find(s => s.t === 'areiao'), lat = perto.find(s => s.t === 'lateral' && z >= s.z0 && z < s.z1);
      for (let j = 0; j < m; j++) {
        const v = i * m + j, u = U[j], x = c + u, a = Math.abs(u); let h = E, w = (def.fofo ?? 0.45) + 0.16 * ruido(x / 7, z / 11, S + 4), lee = 0, p = 0;
        const longe = praia && u < 0 ? 0 : passo(praia ? 12 : 9, praia ? 40 : 46, a); if (longe) h += longe * (campo(x, z) + 1.5 + (def.lados?.[u > 0 ? 0 : 1] || 0) * Math.min(a, 90));
        for (const s of perto) if (s.t === 'duna') {
          // crista torta e mais baixa de um lado: quem lê a duna acha a sela
          const d = z - s.z0 + (s.torta || 0) * u * (1 - passo(20, 70, a)) + 2.2 * ruido(x / 17, s.z0, S + 6), b = s.len * (s.queda || 0.34), sb = s.len - b, f = perfil(d, sb, b, 0.1);
          const q = f * s.alt * (1 + 0.22 * ruido(x / 24, s.z0, S + 7)) * (1 - 0.35 * passo(18, 60, a)) * (praia ? 1 - passo(10, 34, -u) : 1); h += q; if (d > sb && f > 0.03) lee = Math.max(lee, passo(sb, sb + 3, d) * Math.min(1, f * 6));
        }
        if (lat) h += Math.tan(lat.tomba) * 9 * Math.tanh(u / 9) * passo(lat.z0, lat.z0 + 12, z) * (1 - passo(lat.z1 - 12, lat.z1, z));
        h += ruido(x / 3.1, z / 4.3, S) * 0.05 + ruido(x / 9, z / 13, S + 1) * 0.1;
        if (are) w = lerp(w, are.w, passo(are.z0 - 2, are.z0 + 5, z) * (1 - passo(are.z1 - 5, are.z1 + 2, z)));
        w += 0.3 * lee; // do lado da queda a areia nunca assenta
        let nivel = -Infinity;
        if (praia) {
          // o mar fica à direita, num nível só; do outro lado, a falésia
          nivel = this.mar; const alto = Math.max(0, h - nivel - 0.75), k = passo(1 + alto * 1.6, 10 + alto * 2.6, -u - 2.5 - 1.5 * ruido(z / 30, 2, S)), fundo = nivel + 0.75 + (u + 3) * 0.075 - 0.05 * Math.max(0, -u - 25) + 0.04 * ruido(x / 5, z / 9, S + 8); h = lerp(h, Math.max(nivel - 5, Math.min(fundo, h)), k);
          if (def.falesia) { const g = passo(-0.5, 0.35, ruido(z / 60, 77, S) + def.falesia - 0.5), f = u - 13 - 4 * ruido(z / 26, 9, S) - 1.2 * ruido(z / 5, 8, S), al = (9 + 4 * ruido(z / 34, 6, S)) * g; if (f > -2) { const r = passo(0, 3.6, f) * al, sulco = 0.7 * Math.abs(ruido(z / 1.9, f / 6, S + 9)) * passo(0, 1.5, f) * (1 - passo(3, 6, f)); h = Math.max(h, E + r - sulco * g) + (f > 4 ? ruido(x / 14, z / 14, S) * 0.8 : 0); p = g * passo(-0.5, 0.1, f) * (1 - passo(4.5, 8, f)); } }
        }
        for (const s of perto) {
          if (s.t === 'rio') { const meia = s.len / 2, zc = (s.z0 + s.z1) / 2 + 2.5 * ruido(x / 12, 1, S), k = 1 - passo(meia * 0.35, meia, Math.abs(z - zc)); if (k > 0) { nivel = this.mar; h = lerp(h, Math.min(h, nivel - s.fundo * (1 + 0.15 * ruido(x / 3, z / 3, S)) - (u < -6 ? 0.03 * (-u - 6) : 0)), k); p *= 1 - k; } }
          if (s.t === 'lagoa') { // água de chuva presa entre as dunas: funda no meio, rasa nas pontas
            const nv = s.e0 - 0.4, meia = s.len / 2, d = Math.hypot((z - (s.z0 + s.z1) / 2) / meia, u / (meia * 1.7 + 6)) + 0.1 * ruido(x / 9, z / 9, S + 3), k = 1 - passo(0.35, 1, d); if (d < 2.2) nivel = nv;
            if (d > 0.9) h = Math.max(h, nv + 0.4 * passo(0.9, 1.15, d)); if (k > 0) h = lerp(Math.max(h, nv + 0.12), nv - s.fundo * (1 + 0.12 * ruido(x / 3, z / 3, S + 9)), k); }
        }
        // areia molhada é firme: perto da água dá para correr
        const seca = nivel > -1e6 ? passo(0.12, 0.85, h - nivel) : 1; w = Math.max(0.04, Math.min(1, w * (0.12 + 0.88 * seca))); if (p > 0.5) w = 0.08;
        const solta = p > 0.5 ? 0.02 : 0.04 + 0.5 * passo(0.05, 0.6, w); H[v] = h - solta; M[v] = solta; W[v] = w; P[v] = p > 0.5 ? 1 : 0;
      }
      this.E[i] = this.H[i * m + this.coluna(0)] + this.M[i * m + this.coluna(0)]; // o perfil da rota mostra as dunas
    }
    this.M0.set(M);
  }

  #relevo(S) {
    const PRE = this.pre;
    const { n, m, U, H, M, W, P, def } = this, areiais = this.eventos.filter(e => e.t === 'areial');
    for (const [f, l] of def.fervedouros || []) { const z = lerp(PRE, this.chegada, f), i = Math.round(z / DZ), R = def.salina ? 7.5 : 4, u = l * (this.larg[i] + (def.salina ? 12.6 : 8.2)); this.fontes.push({ z, u, x: this.C[i] + u, r: R, y: this.E[i] - (def.salina ? 0.14 : 0.3) }); }
    const sorte = sorteio(S * 77), barreiras = this.eventos.filter(e => e.t === 'barreira');
    // quem chamou socorro escorregou para o lado mais baixo e afundou num brejinho da beira
    const forcas = this.eventos.filter(e => e.t === 'bifurca'), brejos = this.eventos.filter(e => e.t === 'socorro'); for (const e of brejos) { const i = Math.round(e.z / DZ); e.l = def.canion ? 1 : def.lados[0] > def.lados[1] ? -1 : 1; if (this.vazio(e.z, e.l * (this.larg[i] + 1.2), 1.8)) e.l = -e.l; e.meio = e.g ? e.l * 0.25 : e.l * (this.larg[i] + e.larg / 2 + (this.areia ? -1.2 : 0.2)); }
    // rancho do achado: chão batido do lado mais plano da estrada
    const ranchos = this.eventos.filter(e => e.t === 'achado' || e.t === 'parada'); for (const e of ranchos) { const i = Math.round(e.z / DZ); e.l = def.lados[0] > def.lados[1] ? -1 : 1; if (this.vazio(e.z, e.l * (this.larg[i] + 4), 3)) e.l = -e.l; e.meio0 = this.larg[i]; e.acude = e.resgate === 'acude'; if (e.acude) { e.fundo = 12; e.boca = 13; } e.fundo ??= e.comp + 1.3; e.boca ??= e.larg + 2; e.alto = this.E[i]; if (e.tipo === 'casa' || e.acude) { const n = Math.ceil((e.boca / 2 + 4.5) / DZ); let m = 1e9; for (let k = -n; k <= n; k++) m = Math.min(m, this.E[i + k]); e.cheia = m - (e.acude ? 0.3 : 0.14); e.piso = e.cheia - (e.acude ? 1.12 : 1.25); } }
    for (const b of barreiras) { b.l = def.canion ? 1 : def.lados[0] >= def.lados[1] ? 1 : -1; const r = sorteio(b.z * 10 | 0), s = this.trechos.find(q => b.z >= q.z0 && b.z < q.z1); b.pedras = Array.from({ length: 9 }, () => { const g = r(); return { z: b.z + (r() - 0.5) * 9, u: b.l * (0.5 - r() * 2.4), r: 0.13 + g * 0.17, a: 0.04 + g * 0.09 }; }); s.lista = [...(s.lista || []), ...b.pedras]; }
    for (const s of this.trechos) if (s.t === 'pedras') {
      s.lista = [];
      for (let k = 0; k < s.len * 4 * (s.meia ? 1.9 : 1); k++) { const g = sorte(), z = s.z0 - 3 + sorte() * (s.len + 6), q = Math.min(1, 0.25 + 1.5 * Math.sin(Math.PI * (z - s.z0 + 3) / (s.len + 6)) * (0.75 + 0.5 * ruido(z / 5, 21, S))); s.lista.push({ z, u: (sorte() * 2 - 1) * (s.meia || 3.4), r: 0.34 + g * 0.62, a: s.alt * (0.35 + g * 0.85) * q }); }
    } else if (s.t === 'matacoes') { // blocos de granito redondos, meio enterrados: a roda sobe na barriga da pedra ou passa no vão
      s.blocos = []; for (let k = 0; k < s.len * 9 * (s.meia ? 1.9 : 1); k++) { const g = sorte(), q = { z: s.z0 + 2 + sorte() * (s.len - 4), u: (sorte() * 2 - 1) * (s.meia || 3.6), r: 0.75 + g * 0.75 }; q.a = s.alt * (0.5 + 0.5 * g) * (0.75 + 0.25 * sorte()); if (!s.blocos.some(b => Math.hypot(b.z - q.z, b.u - q.u) < (b.r + q.r) * 0.8)) s.blocos.push(q); }
    } else if (s.t === 'leito' && !s.laje) { // leito do rio: seixo grande e redondo, solto do fundo
      s.blocos = []; for (let k = 0; k < s.len * 11; k++) { const g = sorte() ** 1.5, q = { z: s.z0 + 5 + sorte() * (s.len - 10), u: (sorte() * 2 - 1) * 4.6, r: 0.34 + g * 0.55, leito: 1 }; q.a = s.alt * (0.4 + 0.6 * g) * (0.8 + 0.2 * sorte()); if (!s.blocos.some(b => Math.hypot(b.z - q.z, b.u - q.u) < (b.r + q.r) * 0.75)) s.blocos.push(q); }
    } else if (s.t === 'tocos') { // tocos de pinus cortado: sobra um caminho em S para quem lê; os baixos passam por baixo do jipe
      s.blocos = []; for (let k = 0; k < s.len * 5; k++) { const z = s.z0 + 2 + sorte() * (s.len - 4), u = (sorte() * 2 - 1) * 3.6, d = Math.abs(u - 1.1 * Math.sin((z - s.z0) / 5.5)), q = { z, u, r: 0.3 + sorte() * 0.1, toco: 1 }; if (d > 0.38 && d < 1.08) continue; q.a = d <= 0.38 ? 0.12 + sorte() * 0.08 : s.alt * (0.55 + 0.6 * sorte()); if (!s.blocos.some(b => Math.hypot(b.z - z, b.u - u) < 1.25)) s.blocos.push(q); }
    } else if (s.t === 'livre' && def.pedra) { // pedra enterrada no meio do caminho
      s.lista ||= []; for (let k = 0; k < s.len * def.pedra; k++) { const g = sorte(), u = (sorte() * 2 - 1) * 2.6; s.lista.push({ z: s.z0 + sorte() * s.len, u, r: 0.16 + g * 0.3, a: 0.035 + g * 0.075 }); }
    }
    // pocas soltas, de tamanhos e lados diferentes, onde a estrada é mais plana
    const pocas = []; for (const s of this.trechos) if (s.t === 'livre') for (let k = 0; k < s.len * (def.pocas || 0) / 10; k++) { const z = s.z0 + 3 + sorte() * (s.len - 6), i = Math.round(z / DZ), inc = Math.abs(this.E[Math.min(n - 1, i + 6)] - this.E[i - 6]) / (12 * DZ), r = 0.45 + sorte() * 1.1; if (inc < 0.1 && z > PRE + 12) pocas.push({ z, u: (sorte() * 2 - 1) * 1.5, r, c: 1 + sorte() * 1.6, f: 0.05 + sorte() * (def.fundoPoca || 0.1) }); }
    // regos: a enxurrada corta a estrada de atravessado, e o barro tirado vira um lombo do lado de baixo. Devagar passa; correndo, bate no fim do curso
    const regos = []; if (def.regos) for (const s of this.trechos) if (s.t === 'livre') for (let z = s.z0 + 5 + sorte() * 6; z < s.z1 - 4; z += (0.6 + sorte() * 0.8) * 10 / def.regos) if (z > PRE + 9) regos.push({ z, inc: (sorte() - 0.5) * 0.9, r: 0.55 + sorte() * 0.3, f: (def.fundoRego || 0.2) * (0.7 + sorte() * 0.6) });
    // na boca do atoleiro e do rio sempre tem o degrau que os outros carros cavaram
    if (def.regos) for (const s of this.trechos) if (s.t === 'atoleiro' || s.t === 'rio') regos.push({ z: s.z0 - 2.5, inc: (sorte() - 0.5) * 0.4, r: 0.8, f: (def.fundoRego || 0.2) * 1.15 });
    this.regos = regos;
    const pedras = this.trechos.flatMap(s => s.lista || []).sort((a, b) => a.z - b.z), blocos = this.trechos.flatMap(s => s.blocos || []);
    for (let i = 0; i < n; i++) {
      const z = i * DZ, t = this.trecho(z), co = this.cos[i], hw = this.larg[i] * co, E = this.E[i], c = this.C[i], rampa = Math.abs(this.E[Math.min(n - 1, i + 6)] - this.E[Math.max(0, i - 6)]) / (12 * DZ), ps = pedras.filter(p => Math.abs(p.z - z) < p.r), pc = pocas.filter(p => Math.abs(p.z - z) < p.r * p.c), bl = blocos.filter(p => Math.abs(p.z - z) < p.r), rg = regos.filter(g => Math.abs(g.z - z) < 4.5);
      // cada lado do caminho muda ao longo da trilha: barranco cortado, beira que cai, trecho aberto
      const ld = [0, 1].map(k => def.lados[k] * (1 + 0.8 * ruido(z / 41, 30 + k, S)) + 0.3 * (def.plano ? 0.08 : 1) * ruido(z / 57, 40 + k, S)), bar = ld.map((v, k) => Math.max(0.2, 0.3 + 0.75 * passo(-0.05, 0.45, v) + 0.4 * ruido(z / 9, 20 + k, S)));
      const perto = this.trechos.filter(s => z > s.z0 - 30 && z < s.z1 + 30), manso = def.arena ? 0.45 : def.varzea || def.amazonia && def.aterro ? 0.12 : def.amazonia && def.plano ? 0.4 : def.campo ? 0.6 : 1, abre = this.abre0(z), abre1 = passo(PRE + 14, PRE + 30, z) * (1 - passo(this.chegada - 34, this.chegada - 16, z)) * (1 - this.fechado(z)), corte = this.corte(z), borda = def.canion ? this.borda(z) : 0, tp = def.taipa ? [this.taipa(z, 1), this.taipa(z, -1)] : 0; if (def.campo || def.varzea) { bar[0] *= 0.25; bar[1] *= 0.25; } if (def.fechada) for (const k of [0, 1]) bar[k] += def.fechada * Math.max(0, 0.75 + 0.75 * ruido(z / 15, 24 + k, S)) * abre1;
      for (let j = 0; j < m; j++) {
        const v = i * m + j, u = U[j] * co, a = Math.abs(u), x = c + U[j];
        const out = a - hw;
        let fr = 0.045 + 0.06 * passo(-0.2, 0.7, ruido(z / 8, 17, S)) + 0.12 * Math.min(0.3, rampa), w = def.molhado + 0.16 * ruido(x / 3, z / 5, S + 4), mud = 0;
        // fundo das rodeiras
        const rod = def.larga ? 1.5 * Math.exp(-(((a - 0.98) / 0.34) ** 2)) : Math.exp(-(((a - 0.72) / 0.24) ** 2)); // estrada de obra: rodeira de caminhão, mais aberta e mais funda
        let h = E + ruido(x / 1.3, z / 1.7, S + 1) * 0.035 + (a < hw ? 0.05 * (1 - (a / hw) ** 2) : 0) + 0.06 * ruido(z / 6, 18, S) * u / 1.5;
        if (t.t === 'valeta') {
          const k = passo(t.z0, t.z0 + 6, z) * (1 - passo(t.z1 - 5, t.z1, z));
          const du = u - 0.75 * ruido(z / 7, 8, S), larga = 0.42 + 0.14 * ruido(z / 5, 6, S);
          h -= k * t.fundo * (Math.exp(-((du / larga) ** 2)) + 0.35 * Math.exp(-(((du - 1.5) / 0.3) ** 2)));
          w += 0.12 * k;
        } else h -= fr * rod;
        if (t.rampa) { const f = Math.max(0, Math.min(1, (z - t.z0) / t.len)), k = (1 - passo(7.5, 9, a)) * passo(0, 0.12, f) * (1 - passo(0.97, 1, f)); w = lerp(w, 0.3 + 0.55 * f, k); mud = Math.max(mud, 0.05 * k * f); h += k * (0.06 + 0.24 * f) * Math.max(0, Math.sin(z / 5.2 * Math.PI * 2 + 0.9 * ruido(u / 2.2, 71, S))) + k * 0.1 * ruido(x / 1.3, z / 1.3, S + 70); } // subida impossível: cada vez mais lisa e com degrau de barro
        if (t.t === 'ovos') { // buracos alternados: levanta uma roda de cada vez
          const k = passo(t.z0, t.z0 + 4, z) * (1 - passo(t.z1 - 4, t.z1, z)), f = Math.sin((z - t.z0) / 3.1 * Math.PI);
          h += k * t.fundo * (u > 0 ? f : -f) * passo(0.12, 0.6, a) * (1 - passo(2.2, 3, a)) * 0.62; w += 0.15 * k;
        }
        if (t.t === 'degraus') { // sobe em lajes e desce na rampa do fim
          const n = Math.max(2, Math.round((t.len - 12) / 4.2)), L = (t.len - 12) / n; let q = 0;
          for (let k = 0; k < n; k++) q += t.alt * (0.8 + 0.4 * hash(k, 7, S)) * passo(0, 0.42, z - (t.z0 + 2 + k * L) - 0.7 * ruido(u / 1.5, k * 5, S));
          h += q * (1 - passo(t.z1 - 11, t.z1, z)) * (1 - (t.clareira ? 1 : 0.8) * passo(t.clareira ? 9 : 3, t.clareira ? 12 : 6, a)); if (a < hw + 0.8 && z > t.z0 + 1.5 && z < t.z1 - 8) { P[v] = 1; w = Math.min(w, 0.25); h += ruido(x / 0.7, z / 0.7, S) * 0.05; }
        }
        if (t.t === 'lateral') h += Math.tan(t.tomba) * Math.max(-3.4, Math.min(3.4, u)) * passo(t.z0, t.z0 + 9, z) * (1 - passo(t.z1 - 9, t.z1, z));
        if (out > 0) {
          const k = u > 0 ? 0 : 1, q = passo(2, 26, out);
          h += bar[k] * passo(0, def.fechada ? 1.2 + bar[k] * 0.6 : 1.4 + bar[k], out)
            + (out < 40 ? out : 40 + (out - 40) * 0.35) * ld[k] * passo(0, 9, out)
            + ruido(x / 24, z / 24, S + 2) * 4.5 * q * manso * manso + ruido(x / 70, z / 70, S + 3) * 12 * manso * passo(12, 70, out)
            + ruido(x / 2.6, z / 2.6, S + 5) * 0.16 * passo(0.5, 3, out);
          w *= 1 - 0.6 * passo(0, 2, out);
        }
        if (def.paredao || corte > 0) { // rocha cortada: de um lado só na encosta, dos dois no corte
          const H = Math.max(u > 0 ? (def.paredao || 0) * (0.55 + 0.6 * ruido(z / 26, 64, S)) * abre1 : 0, corte * 30), d = out - 1.7 - 0.8 * ruido(z / 3.1, u > 0 ? 65 : 66, S) - 0.35 * ruido(z / 1.1, 67, S);
          if (H > 0.6 && d > -0.6) { const pt = passo(H * 0.25, H * 0.35, H * passo(0, 2.4, d)) * 0.9 * passo(1, 2.4, d); h += H * passo(0, 2.6 + pt, d) + 0.5 * ruido(z / 1.6, h / 2, S + 68) * passo(0, 1, d); if (d < 7) { P[v] = 1; w = 0.12; } }
        }
        if (tp) { const k = tp[u > 0 ? 0 : 1], d = Math.abs(a - TAIPA - 0.12 * ruido(z / 3, 51, S)); if (k > 0 && d < 0.55) { h += k * 0.85 * (1 - passo(0.22, 0.52, d)); if (d < 0.45) { P[v] = 1; w = 0.1; } } } // taipa: muro de pedra seca dos tropeiros
        if (abre > 0 && u < 0) { // beira do cânion: parede quase em pé, patamar, fundo na neblina e a outra parede lá longe
          const d = -U[j] - borda, y0 = E - 0.1;
          if (d > -1.6 && d <= 0) { if (d > -0.9) { P[v] = 1; w = 0.2; } h = lerp(h, y0, passo(-1.6, -0.3, d)); }
          if (d > 0) { const la = 58 + 9 * ruido(z / 33, 61, S), sulco = 1.4 * ruido(z / 2.1, 62, S), f = 34 * passo(0, 3.2 + sulco * 0.5, d) + 12 * passo(5, 9 + sulco, d) + 16 * passo(10, 24, d), sobe = passo(la + 2 * sulco, la + 13 + 2 * sulco, d);
            const alto = y0 + 2 + 5 * ruido(x / 40, z / 40, S + 3), fd = lerp(y0 - f, alto, sobe); h = lerp(h, fd, abre); P[v] = d < 20 || (sobe > 0.02 && sobe < 0.97) || def.paredao && d > la - 9 && d < la + 24 ? 1 : 0; w = 0.2; }
        }
        if (def.aterro && out > 0) h -= def.aterro * passo(0.5, 3.4, out) * passo(PRE - 6, PRE + 12, z) * (1 - passo(this.chegada - 4, this.chegada + 8, z)); // estrada em cima do aterro, planície alagada dos dois lados
        for (const g of rg) { const d = (z - g.z - g.inc * u) / g.r + 0.3 * ruido(u / 0.9, g.z, S + 14), k = 1 - passo(hw + 0.2, hw + 1.6, a); if (Math.abs(d) < 4) { h += k * g.f * (0.55 * Math.exp(-((d - 1.7) ** 2)) - Math.exp(-d * d)); w += 0.3 * k * Math.exp(-d * d); this.V[v] += k * (0.6 * Math.exp(-((d - 1.7) ** 2)) - 1.25 * Math.exp(-d * d)); } }
        for (const p of pc) { const d = Math.hypot((u - p.u) / p.r, (z - p.z) / p.r / p.c) + 0.25 * ruido(x / 0.7, z / 0.7, S + 12); if (d < 1) { const k = 1 - passo(0.35, 1, d), g = p.f * k; h -= g; mud = Math.max(mud, g * 0.7); w = Math.max(w, 0.85 * passo(0, 0.5, k)); } }
        if (def.granito && out > 2.5) { // lajedo aflorando no meio da caatinga
          const g = ruido(x / 15, z / 19, S + 15) - 0.22; if (g > 0) { h += g * 9 * passo(2.5, 9, out) * passo(0, 0.12, g); if (g > 0.05 && out > 4) { P[v] = 1; w = 0.05; } }
        }
        for (const p of bl) { if (p.leito) continue; if (p.toco) { if ((U[j] - p.u) ** 2 + (z - p.z) ** 2 < p.r * p.r) { h = Math.max(h, E + p.a); w = 0.3; } continue; } const d = ((U[j] - p.u) ** 2 + (z - p.z) ** 2) / (p.r * p.r); if (d < 1) { const b = p.a * (Math.sqrt(1 - d * 0.5) - 0.7071) / 0.2929; h = Math.max(h, E + b); if (b > 0.03) { P[v] = 1; w = Math.min(w, 0.06); } } }
        for (const p of ps) {
          const d = ((U[j] - p.u) ** 2 + (z - p.z) ** 2) / (p.r * p.r);
          if (d < 1) { const b = p.a * Math.sqrt(1 - d); if (b > 0.02) { h = Math.max(h, E + b); P[v] = 1; w = Math.min(w, 0.15); } }
        }
        for (const s of perto) {
          if (s.t === 'areiao') { // areião: duas rodeiras fundas na areia solta, com o lombo no meio raspando o assoalho
            const k = passo(s.z0 - 1, s.z0 + 5, z) * (1 - passo(s.z1 - 5, s.z1 + 1, z)) * (1 - passo(hw + 0.9, hw + 2.2, a)); if (k > 0) { const f = Math.exp(-(((a - 0.76 - 0.12 * ruido(z / 7, 41, S)) / 0.32) ** 2)); h += k * ((s.fundo || 0.2) * (0.3 - f * (0.85 + 0.3 * ruido(z / 4, u > 0 ? 42 : 43, S))) + 0.05 * ruido(x / 1.6, z / 2.4, S + 9)); w = lerp(w, s.w * (0.92 + 0.1 * ruido(x / 2, z / 4, S + 8)), k); }
          } else if (s.t === 'costela') { // costela de vaca: lombinho atrás de lombinho no chão batido
            const k = passo(s.z0, s.z0 + 4, z) * (1 - passo(s.z1 - 4, s.z1, z)) * (1 - passo(hw, hw + 1, a)); if (k > 0) { h += k * s.alt * 0.5 * Math.sin((z + 0.25 * ruido(u / 1.5, z / 9, S + 9)) * 6.2832 / 1.5) * (0.75 + 0.35 * ruido(z / 6, u / 2, S + 10)); w = lerp(w, 0.1, k); }
          } else if (s.t === 'lajedo') {
            // lombo de granito: sobe liso e redondo, com racha atravessada e uma casca que quebra em degrau
            const q = (z - s.z0 + (s.torta || 0) * u + 0.8 * ruido(u / 4, 31, S + s.z0 | 0)) / s.len, borda = 1 - passo(4.5 + 1.5 * ruido(z / 7, 33, S), 15, a), f = passo(0, 0.4, q) * (1 - passo(0.6, 1, q)) * borda;
            if (f > 0.004) { const zr = z + 0.5 * u * (hash(s.z0 | 0, 3, S) - 0.5) + 0.35 * ruido(u / 1.4, 35, S), n = Math.floor(zr / 5.5), racha = Math.exp(-(((zr / 5.5 - n - 0.3 - 0.4 * hash(n, 9, S)) * 5.5 / 0.2) ** 2)), casca = passo(0.3, 0.34, f + 0.05 * ruido(u / 2, z / 5, S + 6)) * (s.casca ?? 0.12);
              h = h * (1 - passo(0, 0.06, f)) + (E + ruido(x / 3.5, z / 4, S + 21) * 0.09) * passo(0, 0.06, f) + s.alt * f + casca - racha * 0.16 * passo(0.05, 0.3, f); if (f > 0.02) { P[v] = 1; w = 0.04; mud = 0; } }
          } else if (s.t === 'atoleiro') {
            // beira torta, e o poço pode ficar mais para um lado: sobra um desvio pelo outro
            const un = u - (s.lado || 0) - 0.5 * ruido(z / 6, 22, S), lg = s.clareira ? s.larg / 2 : s.larg / 2 * (0.86 + 0.24 * ruido(z / 4.5, 23, S)), zt = z + 1.6 * ruido(u / 1.9, 24, S + s.z0 | 0), au = Math.abs(un);
            const k = passo(s.z0 - 1, s.z0 + 3.5, zt) * (1 - passo(s.z1 - 3.5, s.z1 + 1, zt)) * (1 - passo(lg - 1, lg + 0.4, au));
            if (s.agua && z > s.z0 - 4 && z < s.z1 + 4) h = Math.max(h, s.e0 + 0.06 - 5 * passo(lg + 2.5, lg + 7, au) - 5 * passo(1, 4, Math.max(s.z0 - z, z - s.z1)));
            if (k > 0.001) {
              const fundura = s.fundo * (s.cresce ? lerp(s.cresce, 1, Math.max(0, Math.min(1, (z - s.z0) / s.len))) : 1) * ((s.clareira ? 0.9 : 0.82) + (s.clareira ? 0.12 : 0.3) * ruido(u / 1.7 + 40, z / 6, S + 6)) + (s.caldeirao || 0) * (0.5 + 0.5 * Math.sin((z - s.z0) / 2.1 + 0.5 * u)); // caldeirão: buraco escondido no fundo do barro
              // alagado: a água cobre o barro, e uma beirada segura ela dos dois lados
              const ag = s.agua || 0, fg = ag ? passo(s.z0 - 1, s.z0 + 6, zt) * (1 - passo(s.z1 - 6, s.z1 + 1, zt)) : 0;
              h = h - k * fundura - k * fg * ag;
              const tona = s.e0 - 0.03 - k * fg * ag + 0.05 * ruido(x / 0.8, z / 0.9, S + 7) + 0.05 * ruido(x / 2.2, z / 2.2, S + 8);
              mud = Math.max(mud, Math.min(tona - h, 1.8) * passo(0, 0.12, k));
              w = lerp(w, s.w, passo(0, 0.35, k));
            }
          } else if (s.t === 'melado') { // ladeira de barro: não junta fundo como na baixada, mas a argila molhada é um sabão, com duas rodeiras escorridas
            const lg = s.larg / 2 * (0.9 + 0.2 * ruido(z / 4.5, 23, S)), au = Math.abs(u - 0.4 * ruido(z / 6, 22, S)), k = passo(s.z0 - 1, s.z0 + 4, z + ruido(u / 1.9, 24, S)) * (1 - passo(s.z1 - 4, s.z1 + 1, z + ruido(u / 1.9, 24, S))) * (1 - passo(lg - 1, lg + 0.4, au));
            if (k > 0.001) { const f = Math.exp(-(((au - 0.74) / 0.34) ** 2)), fd = s.fundo * (0.62 + 0.3 * ruido(u / 1.7 + 40, z / 5, S + 6) + 0.38 * f); h -= k * fd * 1.12; mud = Math.max(mud, k * fd * (1 - 0.25 * f)); w = lerp(w, s.w, passo(0, 0.35, k)); if (k > 0.5) P[v] = -(s.sabao ?? 0.5); }
          } else if (s.t === 'rio') {
            const zc = (s.z0 + s.z1) / 2 + ruido(x / 14, 1, S) * 2.5 - ruido(c / 14, 1, S) * 2.5;
            const meia = s.len / 2, d = Math.abs(z - zc);
            const k = 1 - passo(meia * 0.38, meia, d);
            const nivel = s.e0 - 0.45;
            const leito = nivel - s.fundo * (1 - 0.38 * (s.raso || 0) * Math.max(-1, Math.min(1, u / 1.9))) * (1 + 0.45 * passo(2.4, 5, a) + 0.14 * ruido(x / 1.6, z / 1.6, S + 9));
            // margem nunca abaixo da linha d'água, senão a água aparece flutuando
            if (d < meia + 14) h = Math.max(h, nivel + 0.4 - 8 * passo(meia + 8, meia + 14, d));
            h = lerp(h, leito, k); // o rio corta também os barrancos
            if (k > 0.4) { P[v] = 0.75; w = 0.2; }
          } else if (s.t === 'laje') { // derrame de basalto: chapas inclinadas que quebram em quina, com limo onde a água escorre
            const k = passo(s.z0 - 1, s.z0 + 2, z) * (1 - passo(s.z1 - 2, s.z1 + 1, z)) * (1 - passo(5 + 1.6 * ruido(z / 5, 33, S), 9, a));
            if (k > 0) { const L = s.passo || 4.6, q = (z - s.z0 + (s.torta || 0.35) * u + 0.7 * ruido(u / 1.8, z / 9, S + 6)) / L, n = Math.floor(q), f = q - n, al = s.alt * (0.55 + 0.75 * hash(n, 5, S)), al1 = s.alt * (0.55 + 0.75 * hash(n + 1, 5, S));
              h = lerp(h, E + al * (1 - f) + al1 * passo(0.955, 1, f) + 0.03 * ruido(x / 1.1, z / 1.3, S + 9) + 0.12 * ruido(x / 6, z / 5, S + 10), k); if (k > 0.35) { P[v] = 1; mud = 0; w = 0.06 + (s.limo || 0) * passo(-0.1, 0.35, ruido(x / 3.4, z / 4.5, S + 11)); } }
          } else if (s.t === 'leito') { // anda por dentro do rio: seixo redondo, ou laje lisa com panela
            const lado = 1 - passo(6.5, 11, a + 1.5 * ruido(z / 9, 34, S)), k = passo(s.z0 - 1, s.z0 + 7, z + ruido(x / 6, 3, S)) * (1 - passo(s.z1 - 7, s.z1 + 1, z + ruido(x / 6, 4, S))) * lado, nivel = s.e0 - 0.45;
            if (z > s.z0 - 14 && z < s.z1 + 14) h = Math.max(h, nivel + 0.4 - 8 * passo(s.z1 + 7, s.z1 + 14, z) - 8 * (1 - passo(s.z0 - 14, s.z0 - 7, z)));
            if (k > 0) { let y = nivel - s.fundo * (0.9 + 0.5 * ruido(x / 3.6, z / 6, S + 9)) + (s.laje ? 0 : (s.fundo + 0.16) * passo(0.05, 0.5, ruido(x / 4.5, z / 7, S + 17))); // praia de seixo no meio do rio
             
              if (s.laje) { const q = (z - s.z0 + 0.6 * u) / 5.2, n = Math.floor(q), pn = ruido(x / 1.5, z / 1.5, S + 12); y += 0.16 * (hash(n, 6, S) - 0.5) - 0.32 * passo(0.45, 0.75, pn); }
              h = lerp(h, y, k); if (k > 0.35) { P[v] = 1; w = s.laje ? 0.42 : 0.24; mud = 0; }
              if (k > 0.8) for (const p of bl) if (p.leito) { const d = ((U[j] - p.u) ** 2 + (z - p.z) ** 2) / (p.r * p.r); if (d < 1) h = Math.max(h, y + p.a * Math.sqrt(1 - d)); } }
          } else if (s.t === 'banhado') { // água rasa por cima de turfa mole; as touceiras são a parte firme
            const nivel = s.e0 - 0.16, k = passo(s.z0 - 2, s.z0 + 5, z + 2 * ruido(x / 7, 3, S)) * (1 - passo(s.z1 - 5, s.z1 + 2, z + 2 * ruido(x / 7, 4, S))) * (1 - passo(38, 60, a));
            if (z > s.z0 - 16 && z < s.z1 + 16) h = Math.max(h, nivel + 0.3 - 6 * passo(s.z1 + 8, s.z1 + 16, z) - 6 * (1 - passo(s.z0 - 16, s.z0 - 8, z)));
            if (k > 0) { const g = ruido(x / 3, z / 5.5, S + 13) + 0.45 * ruido(x / 1.2, z / 1.6, S + 14), touca = passo(0.18, 0.5, g), y = lerp(nivel - s.fundo * (0.95 + 0.4 * ruido(x / 5, z / 7, S + 15)), nivel - 0.02 + 0.12 * passo(0.5, 0.9, g), touca); h = lerp(h, y, k); mud = Math.max(mud * (1 - k), k * (0.05 + s.fundo * 0.62 * (1 - touca))); h -= Math.min(mud, 0.06) * k; w = lerp(w, lerp(s.w, 0.5, touca), k); P[v] = def.arenal && k > 0.1 ? -0.001 : 0; }
          } else if (s.t === 'cascalho') { // pedra miúda solta: rola debaixo do pneu, e a chuva abriu regos atravessados
            const k = passo(s.z0 - 2, s.z0 + 3, z) * (1 - passo(s.z1 - 3, s.z1 + 2, z)) * (1 - passo(hw + 0.4, hw + 1.6, a + 0.5 * ruido(z / 2, 33, S)));
            if (k > 0) { h += k * (s.alt * (0.5 * ruido(x / 0.7, z / 0.6, S + 9) + 0.6 * ruido(x / 1.6, z / 1.3, S + 10)) - 0.8 * s.alt * passo(0.55, 0.85, ruido(u / 6, z / 2.3, S + 11))); if (k > 0.45) { P[v] = 0.6; w = s.solto ?? 0.5; mud = 0; } }
          } else if (s.t === 'vocoroca') { // erosão que troca de lado: uma roda no lombo, outra na beira, e nunca as duas no buraco
            const k = passo(s.z0, s.z0 + 5, z) * (1 - passo(s.z1 - 5, s.z1, z)); if (k > 0) { const uc = 1.35 * Math.sin((z - s.z0) / (s.volta || 11)) + 0.35 * ruido(z / 2.6, 36, S), lg = (s.larg || 0.8) * (0.8 + 0.3 * ruido(z / 4, 37, S)), d = Math.abs(u - uc), f = 1 - passo(lg * 0.4, lg * 0.85, d); h -= k * s.fundo * (f * (0.8 + 0.3 * ruido(z / 3, 38, S)) + 0.22 * (1 - passo(lg * 0.85, lg * 2.4, d))); if (f > 0.7) { w = Math.max(w, 0.45); mud = Math.max(mud, 0.05 * k); } }
          } else if (s.t === 'calcada') { // calçamento antigo, pé de moleque: pedra grande assentada, faltando várias
            const k = passo(s.z0 - 1, s.z0 + 1, z) * (1 - passo(s.z1 - 1, s.z1 + 1, z)) * (1 - passo(2.6, 3, a)); if (k > 0) { const q = this.pedraDeCalcada(s, u, z); h = lerp(h, E + (q.falta ? -s.alt * 1.5 : s.alt * (q.h - 0.35)) + 0.05 * (1 - (a / 2.7) ** 2), k); if (k > 0.4) { P[v] = q.falta ? 0 : 1; mud = q.falta ? 0.06 : 0; w = q.falta ? 0.7 : 0.08 + (s.limo || 0) * passo(-0.2, 0.3, ruido(x / 2.6, z / 3.4, S + 11)); } }
          } else if (s.t === 'cava') { // estrada velha afundada entre dois barrancos, com rodeira funda cheia de barro
            const k = passo(s.z0 - 4, s.z0 + 7, z) * (1 - passo(s.z1 - 7, s.z1 + 4, z)); if (k > 0) { h += k * s.parede * (0.85 + 0.2 * ruido(z / 7, u > 0 ? 38 : 39, S)) * passo(1.75, 2.75, a + 0.25 * ruido(z / 1.7, u > 0 ? 40 : 41, S)); const f = Math.exp(-(((a - 0.74) / 0.3) ** 2)) * (0.75 + 0.35 * ruido(z / 3.4, u > 0 ? 42 : 43, S)); if (a < 1.8) { h -= k * s.fundo * f; mud = Math.max(mud, k * s.fundo * 0.75 * f); w = lerp(w, s.w, k * passo(0.1, 0.5, f)); } }
          } else if (s.t === 'facao') { // facão: duas valas fundas de parede em pé, que serpenteiam, com lombo no meio, soleira de barro duro atravessada e degrau para sair
            const k = passo(s.z0 - 3, s.z0 + 4, z) * (1 - passo(s.z1 - 2.4, s.z1 + 0.6, z)), kp = passo(s.z0 - 5, s.z0 + 6, z) * (1 - passo(s.z1 - 6, s.z1 + 5, z)); if (kp > 0) {
              const d = u - k * (0.42 * Math.sin((z - s.z0) / (s.volta || 6)) + 0.16 * ruido(z / 2.9, 45, S)), ad = Math.abs(d), l = d > 0 ? 46 : 48, rg = 0.06 * ruido(z / 1.1, l + 4, S), f = ad > 0.8 ? 1 - passo(0.32, 0.68, ad - 0.8 + rg) : 1 - passo(0.3, 0.76, 0.8 - ad + rg);
              const q = (z - s.z0) / 7.5, n = Math.floor(q), sl = Math.exp(-(((q - n - 0.35 - 0.3 * hash(n, 11, S)) * 7.5 / 0.55) ** 2)) * (0.42 + 0.35 * hash(n, 12, S)), pr = s.fundo * (0.82 + 0.28 * ruido(z / 3.6, l, S)) + (s.torto || 0) * (d > 0 ? 1 : -1) * Math.sin((z - s.z0) / 4.2);
              h += kp * (s.parede || 0) * (0.85 + 0.22 * ruido(z / 7, l + 10, S)) * passo(1.2, 1.95, ad + 0.16 * ruido(z / 1.6, l + 12, S));
              if (ad < 1.75) { const v0 = Math.max(0, pr) * f * (1 - sl); h += k * 0.06 * (1 - passo(0.1, 0.42, ad)) - k * v0; mud = Math.max(mud, k * v0 * (s.barro ?? 0.38)); w = lerp(w, s.w ?? 0.9, k * passo(0.1, 0.5, f)); } if (ad < 2.6 && k > 0.3 && P[v] <= 0) P[v] = -(s.sabao ?? 0.7) * (1 - 0.6 * f) * k; } // lombo e parede de barro polido: a roda escorre para dentro da vala
          } else if (s.t === 'lamacal') { // atoleiro na subida: a água desce de patamar em patamar, e cada um guarda uma poça funda de barro
            const lg = s.larg / 2 * (0.92 + 0.2 * ruido(z / 4.5, 23, S)), au = Math.abs(u - 0.4 * ruido(z / 6, 22, S)), zt = z + 0.9 * ruido(u / 1.9, 24, S), k = passo(s.z0 - 1, s.z0 + 3.5, zt) * (1 - passo(s.z1 - 3.5, s.z1 + 1, zt)) * (1 - passo(lg - 1, lg + 0.4, au));
            if (k > 0.001) { const L = s.passo || 6, q = (zt - s.z0) / L, n = Math.floor(q), f = s.sobe < 0 ? 1 - (q - n) : q - n, sb = passo(0.6, 1, f), rd = Math.exp(-(((au - 0.76) / 0.32) ** 2)), fd = s.fundo * (1 - 0.72 * sb) * (0.8 + 0.22 * ruido(u / 1.7 + 40, z / 5, S + 6) + 0.22 * rd);
              h += k * ((f - sb) * -0.92 * Math.abs(s.sobe) / s.len * L - fd * 1.06); mud = Math.max(mud, k * fd * (1 - 0.18 * rd)); w = lerp(w, s.w, passo(0, 0.35, k)); if (k > 0.5) P[v] = -(s.sabao ?? 0.25) * (0.4 + 0.6 * sb); }
          } else if (s.t === 'asfalto') { // asfalto de quarenta anos: ilhas de capa preta, panela de quina viva e pedaço que já virou barro
            const k = passo(s.z0 - 1, s.z0 + 1.5, z + ruido(u / 1.2, 33, S)) * (1 - passo(s.z1 - 1.5, s.z1 + 1, z + ruido(u / 1.2, 34, S))) * (1 - passo(2.75, 2.95, a + 0.5 * ruido(z / 2.3, u > 0 ? 35 : 36, S)));
            if (k > 0) { const g = ruido(x / 1.5, z / 2, S + 9) + 0.35 * ruido(x / 0.6, z / 0.7, S + 10), f = passo(0.62 - 0.7 * s.falta, 0.78 - 0.7 * s.falta, g), y = E + 0.07 + 0.025 * ruido(x / 1.9, z / 2.6, S + 11) - f * s.buraco * (0.75 + 0.5 * ruido(x / 2, z / 2, S + 12)); h = lerp(h, y, k); if (k > 0.5) { if (f < 0.35) { P[v] = 1; mud = 0; w = 0.1; } else { P[v] = 0; w = 0.8; mud = Math.max(mud, s.buraco * 0.4 * f); } } }
          } else if (s.t === 'concreto') { // placa de concreto da serra, com ranhura, junta e mureta do lado do abismo
            const k = passo(s.z0 - 0.6, s.z0 + 0.6, z) * (1 - passo(s.z1 - 0.6, s.z1 + 0.6, z)) * (1 - passo(2.8, 3, a)); if (k > 0) { h = lerp(h, E + 0.09 + 0.015 * ruido(x / 2.2, z / 2.6, S + 11), k); if (k > 0.5) { P[v] = 1.6; mud = 0; w = 0.05; } }
            if (u < 0 && a > 3 && a < 3.75 && z > s.z0 + 1 && z < s.z1 - 1 && ruido(z / 9, 69, S) > -0.62) { h = E + 0.72; P[v] = 1.6; w = 0.1; mud = 0; }
          } else if (s.t === 'gelo') { // sereno que congelou na pista: placa lisa onde a água escorreu, chão áspero no resto
            const k = passo(s.z0, s.z0 + 2.5, z) * (1 - passo(s.z1 - 2.5, s.z1, z)) * (1 - passo(hw - 0.1, hw + 0.7, a)); const g = k * passo(-0.12, 0.12, ruido(x / 2.4, z / 4.2, S + 70) - (s.falha ?? -0.35)); if (g > 0.05) { h += 0.012 * g; P[v] = -(s.liso ?? 0.6) * g; w = 0.04; mud = 0; }
          } else if (s.t === 'ponte') {
            if (def.amazonia && z > s.z0 - 14 && z < s.z1 + 14) h = Math.max(h, this.nivelPonte(s) + 0.4 - 8 * passo(s.z1 + 7, s.z1 + 14, z) - 8 * (1 - passo(s.z0 - 14, s.z0 - 7, z)) - (def.aterro ? 3 * passo(4, 8, a) : 0));
            const k = passo(s.z0 + 2, s.z0 + 5, z) * (1 - passo(s.z1 - 5, s.z1 - 2, z)); if (k > 0) { h = Math.min(h, lerp(h, s.e0 - 1.75 + 0.12 * ruido(x, z, S), k)); w = lerp(w, 0.6, k); }
          } else if (s.t === 'pinguela') {
            const k = passo(s.z0 + 2.5, s.z0 + 6, z) * (1 - passo(s.z1 - 6, s.z1 - 2.5, z));
            if (k > 0) { h = lerp(h, s.e0 - 1.25 + 0.1 * ruido(x, z, S), k); w = lerp(w, 0.6, k); }
          }
        }
        for (const s of perto) if (s.desvio) { // desvio que os carros abriram do lado da ponte: desce o barranco, cruza o igarapé e volta
          const d = Math.abs(u - this.desvio(s, z) + 0.25 * ruido(z / 3, 44, S)), k = (1 - passo(1.7, 3.3, d)) * passo(s.z0 - 15, s.z0 - 11, z) * (1 - passo(s.z1 + 11, s.z1 + 15, z)); if (k <= 0 || a < 2 && z > s.z0 && z < s.z1) continue;
          const f = passo(s.z0 - 5, s.z0 + 5, z) * (1 - passo(s.z1 - 5, s.z1 + 5, z)), rd = Math.exp(-(((d - 0.74) / 0.3) ** 2)), ml = (s.lama ?? 0.16) * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, f * 1.4))); h = lerp(h, lerp(E, this.nivelPonte(s) - (s.vau ?? 0.4), f) - 0.1 * rd + 0.05 * ruido(x / 1.3, z / 1.7, S + 1) - ml * 0.8, k); mud = lerp(mud, ml * (1 - 0.3 * rd), k); w = lerp(w, 0.55 + 0.3 * f, k); if (k > 0.3) P[v] = 0;
        }
        for (const b of barreiras) { const k = this.#monte(b, z, u); if (k > 0) { h += 2.2 * k; mud = Math.max(mud, 0.2 * passo(0, 0.25, k)); w = lerp(w, 0.42 + 0.15 * def.molhado, passo(0, 0.2, k)); if (P[v] > 0 && k > 0.1) P[v] = 0; } }
        for (const e of ranchos) if (e.tipo === 'casa') { // casa ilhada: terreiro mais baixo que a estrada, com barranco em volta para a água não vazar
          const q = u * e.l, d = Math.abs(z - e.z), fora = passo(hw + 0.3, hw + 0.9, q) * (1 - passo(hw + e.fundo + 5, hw + e.fundo + 8, q)) * (1 - passo(e.boca / 2 + 3, e.boca / 2 + 5.5, d)), k = passo(hw + 0.7, hw + 2, q) * (1 - passo(hw + e.fundo + 2, hw + e.fundo + 4.4, q)) * (1 - passo(e.boca / 2 + 0.8, e.boca / 2 + 3.2, d));
          if (fora > 0) h = lerp(h, Math.max(h, e.cheia + 0.2), fora); if (k > 0) { h = lerp(h, e.piso + 0.04 * ruido(x / 1.3, z / 1.3, S + 5), k); mud = lerp(mud, 0.06, k); w = lerp(w, 0.9, k); if (k > 0.2) P[v] = 0; }
        } else if (e.acude) { // açude da beira da estrada: barranco manso do lado de cá, para dar para arrancar o que afundou, e taipa em volta
          const q = u * e.l, d = Math.abs(z - e.z) + 0.7 * ruido(x / 3.1, z / 3.1, S + 6), fora = passo(hw + 0.4, hw + 1, q) * (1 - passo(hw + e.fundo + 6, hw + e.fundo + 9, q)) * (1 - passo(e.boca / 2 + 4.6, e.boca / 2 + 7.5, Math.abs(z - e.z))), k = passo(hw + 0.5, hw + 6, q) * (1 - passo(hw + e.fundo - 1.5, hw + e.fundo + 1.4, q)) * (1 - passo(e.boca / 2 + 0.4, e.boca / 2 + 3.2, d));
          if (fora > 0) { h = lerp(h, Math.max(h, e.cheia + 0.2 + 0.08 * ruido(x / 1.7, z / 1.7, S + 7)), fora); mud *= 1 - fora; } if (k > 0) { h = lerp(h, e.piso + 0.05 * ruido(x / 1.3, z / 1.3, S + 5), k); mud = lerp(mud, 0.1, k); } if (fora > 0.05) { w = lerp(w, 0.3 + 0.6 * (1 - passo(e.cheia - 0.05, e.cheia + 0.22, h)), fora); if (P[v] > 0) P[v] = 0; }
        } else { mud *= 1 - 0.9 * passo(e.z - 15, e.z - 8, z) * (1 - passo(e.z + 15, e.z + 24, z)); // entrada batida: dá para arrancar com o outro no cambão
          const q = u * e.l, d = Math.abs(z - e.z), k = passo(hw - 0.2, hw + 1.2, q) * (1 - passo(hw + e.fundo + 2.4, hw + e.fundo + 5.5, q)) * (1 - passo(e.boca / 2 + 1.2, e.boca / 2 + 4.5, d)); if (k > 0) { h = lerp(h, lerp(E, e.alto, passo(hw + 0.4, hw + 3, q)) + 0.03 * ruido(x / 1.3, z / 1.3, S + 5), k); mud *= 1 - k; w = lerp(w, 0.3, k); if (k > 0.2) P[v] = 0; } }
        for (const e of brejos) { const k = (1 - passo(e.comp * 0.55, e.comp * 0.55 + 1.6, Math.abs(z - e.z))) * (1 - passo(e.larg * 0.62, e.larg * 0.62 + 0.9, Math.abs(u - e.meio))); if (k > 0) { mud = Math.max(mud, 0.24 * k); w = lerp(w, 0.95, k); h = lerp(h, Math.min(h, E - 0.26), k); if (P[v] > 0) P[v] = 0; } }
        for (const e of forcas) { const d = Math.abs(z - e.z), k = (1 - passo(8, 13, d)); if (k > 0) { // ilha no meio, o lado bom e o lado que é brejo por baixo da casca
          const il = (1 - passo(0.75, 1.35, a)) * (1 - passo(7, 10.5, d)), lado = u * e.l > 0 ? 1 : 0, faixa = 1 - passo(1.3, 1.9, Math.abs(a - 2.85)); h += il * (0.5 + 0.12 * ruido(x, z, S + 9)); if (il > 0.2) { w = lerp(w, 0.35, il); mud *= 1 - il; }
          const q = k * faixa * (1 - il); if (lado) { const f = 0.62 * q * (1 - passo(5, 9, d)); h -= f; mud = Math.max(mud, f + 0.05 * q); w = lerp(w, 0.8, q); } else { const f = 0.07 * q; h -= f; mud = Math.max(mud, f); w = lerp(w, 0.7, q * 0.9); } if (P[v] > 0) P[v] *= 1 - q; } }
        for (const b of areiais) { const k = (1 - passo(6, 9, Math.abs(z - b.z))) * (1 - passo(hw + 1, hw + 2.4, a)); if (k > 0) { w = lerp(w, 1, k); h += k * (0.12 - 0.3 * Math.exp(-(((a - 0.78) / 0.36) ** 2)) + 0.09 * ruido(x / 1.4, z / 1.9, S + 31)); } } // o vento juntou areia nova na estrada
        for (const f of this.fontes) { const d = Math.hypot(x - f.x, z - f.z) / f.r * (1 + 0.1 * ruido(x / 2.2, z / 2.2, S + 32)); if (d < 2.1) { h = lerp(h, f.y + (def.salina ? 0.07 : 0.3), 1 - passo(1.25, def.salina ? 1.65 : 2.1, d)); h = lerp(h, f.y - 1.6, 1 - passo(0.3, 1.12, d)); if (d < 1.2) { w = 0.1; P[v] = 0; } } }
        w = Math.max(0, Math.min(1, w));
        if (def.arenal && P[v] >= 0 && P[v] < 0.5) { const nv = perto.find(s => s.t === 'rio' && Math.abs(h - s.e0 + 0.45) < 0.4); if (nv) w = Math.min(w, 0.25); const solta = 0.04 + 0.5 * passo(0.05, 0.6, w); H[v] = h - solta; M[v] = solta; W[v] = Math.max(0.04, w); continue; } // areia: h é a tona, e a parte solta fica dela para baixo
        // um dedo de barro solto na estrada para marcar o pneu
        if (a < hw + 0.5 && P[v] < 0.5) mud = Math.max(mud, 0.025 + 0.09 * Math.max(0, w - 0.1));
        H[v] = h; M[v] = Math.max(0, mud); W[v] = w;
      }
    }
    this.M0.set(M);
  }

  #coisas(S) {
    const r = sorteio(S * 13), PRE = this.pre; if (this.def.aterro) this.aguas.push({ z0: 0, z1: this.fim, y: this.E[Math.round(PRE / DZ)] - this.def.aterro * 0.62, larg: 146, brejo: true });
    if (this.areia) { for (const s of this.trechos) if (s.t === 'lagoa') this.aguas.push({ z0: s.z0 - 5, z1: s.z1 + 5, y: s.e0 - 0.4, lagoa: true }); if (this.def.praia) this.aguas.push({ z0: 0, z1: this.fim, y: this.mar, mar: true }); return; }
    // água parada: enche cada baixada do fundo do facão (e do atoleiro na subida) até onde ela vazaria, com no máximo um palmo
    for (const s of this.trechos) if (s.t === 'facao' || s.t === 'lamacal') for (const l of s.t === 'facao' ? [-1, 1] : [0]) {
      const meio = z => (s.t === 'facao' ? 0.42 * Math.sin((z - s.z0) / (s.volta || 6)) + 0.16 * ruido(z / 2.9, 45, S) : 0) + l * 0.8, i0 = Math.ceil((s.z0 + 1) / DZ), i1 = Math.floor((s.z1 - 1) / DZ), y = []; for (let i = i0; i <= i1; i++) { const v = i * this.m + this.coluna(meio(i * DZ)); y.push(this.H[v] + this.M[v]); }
      for (let k = 1; k < y.length - 1; k++) if (y[k] <= y[k - 1] && y[k] < y[k + 1]) { let a = -1e9, b = -1e9; for (let q = k; q >= Math.max(0, k - 24); q--) a = Math.max(a, y[q]); for (let q = k; q <= Math.min(y.length - 1, k + 24); q++) b = Math.max(b, y[q]);
        const nv = Math.min(a, b, y[k] + (l ? 0.26 : 0.12)); let q0 = k, q1 = k; while (q0 > 0 && y[q0 - 1] < nv) q0--; while (q1 < y.length - 1 && y[q1 + 1] < nv) q1++; if (nv - y[k] > 0.05 && q1 - q0 > 2) { const zm = (i0 + (q0 + q1) / 2) * DZ; this.pocas.push({ z0: (i0 + q0) * DZ + 2.7, z1: (i0 + q1) * DZ - 2.7, y: nv - 0.01, larg: l ? 1.7 : s.larg + 1.5, lado: meio(zm), rasa: true }); } k = q1; } }
    // raízes que atravessam o caminho, em grupos
    for (const s of this.trechos) if (s.t === 'livre') for (let k = 0; k < Math.round(s.len * (this.def.raizes || 0) / 10); k++) { const z0 = s.z0 + 2 + r() * (s.len - 4), g = (r() - 0.5) * 1.1, l = r() < 0.5 ? -1 : 1, q = 2 + r() * 3 | 0; if (z0 > PRE + 10) for (let i = 0; i < q; i++) this.#tora(z0 + (i - q / 2) * (0.35 + r() * 0.3), l * (0.5 + r() * 1.1), 0.035 + r() * 0.035, 2.2 + r() * 1.8, g + (r() - 0.5) * 0.5, 0.05, 1); }
    for (const s of this.trechos) {
      if (s.t === 'troncos') for (let z = s.z0 + 1.5; z < s.z1 - 1; z += 0.95 + r() * 0.35) {
        const raio = (s.raio || 0.11) + r() * 0.07; this.#tora(z, (r() - 0.5) * 0.8, raio, 4 + r() * 1.6, Math.atan(this.#rumo(z)) + (r() - 0.5) * 0.35, 0.25);
      }
      if (s.t === 'pinguela') {
        const x = this.centro((s.z0 + s.z1) / 2);
        for (const l of [-1, 1]) this.pranchas.push({ x: x + l * 0.7, z0: s.z0 + 1.6, z1: s.z1 - 1.6, meia: 0.36, y: s.e0 + 0.1 });
        this.aguas.push({ z0: s.z0 + 2, z1: s.z1 - 2, y: s.e0 - 1.0, vala: true });
      }
      if (s.t === 'ponte') { // tabuado atravessado sobre duas vigas; onde falta tábua a roda cai na viga ou na água
        const x = this.centro((s.z0 + s.z1) / 2), a = s.z0 + 1, b = s.z1 - 1, y = s.e0 + 0.1, L = 1.75, zc = (a + b) / 2, some = s.caida ? [zc - 2.6 - r() * 0.8, zc + 2.6 + r() * 0.8] : null, tem = (q, v) => !some || v <= some[0] || q >= some[1]; s.x = x; s.tabuas = []; s.some = some;
        for (const l of [-1, 1]) for (const [q, v] of some ? [[a, some[0]], [some[1], b]] : [[a, b]]) this.pranchas.push({ x: x + l * 0.78, z0: q, z1: v, meia: 0.3, y: y - 0.2, ponte: 1 });
        for (let z = a; z < b;) { const q = Math.min(b, z + 1.4 + r() * 2.6); this.pranchas.push({ x, z0: z, z1: q, meia: L, y, ponte: 1 }); s.tabuas.push([x, z, q, L, y]); if (q >= b - 1.2) { if (q < b) { this.pranchas.push({ x, z0: q, z1: b, meia: L, y, ponte: 1 }); s.tabuas.push([x, q, b, L, y]); } break; }
          const v = q + (s.furo || 0.45) * (0.6 + 0.7 * r()), m = r() * 3 | 0; if (m) { const X = x + (m === 1 ? -1 : 1) * L / 2; this.pranchas.push({ x: X, z0: q, z1: v, meia: L / 2, y, ponte: 1 }); s.tabuas.push([X, q, v, L / 2, y]); } z = v; }
        if (some) { this.pranchas = this.pranchas.filter(p => !p.ponte || p.x === undefined || p.z0 < a || p.z1 > b || tem(p.z0, p.z1) || p.meia === 0.3); s.tabuas = s.tabuas.filter(p => tem(p[1], p[2])); }
        if (!this.def.aterro) this.aguas.push({ z0: s.z0 + 1, z1: s.z1 - 1, y: this.nivelPonte(s), larg: 60, brejo: true });
      }
      if (s === this.trechos[0]) for (const f of this.fontes) this.aguas.push({ z0: f.z - f.r * 1.3, z1: f.z + f.r * 1.3, y: f.y, fonte: f });
      if (s.t === 'rio' || s.t === 'leito') this.aguas.push({ z0: s.z0 - 6, z1: s.z1 + 6, y: s.e0 - 0.45, larg: s.t === 'leito' ? 15 : 0 }); if (this.def.defesa && s.t === 'rio' && !s.varia) { const a = this.aguas.at(-1); a.z0 -= 5; a.z1 += 5; a.sobe = true; a.y0 = a.y; a.rio = s; let b = 1e9; for (const z of [a.z0, a.z1]) for (let u = -6; u <= 6; u += 2) b = Math.min(b, this.altura(this.centro(z) + u, z)); a.y1 = a.y + Math.max(0.42, Math.min(sobeAte(s.fundo), b - a.y - 0.03)); } for (const e of this.eventos) if (e.t === 'enchente' && s.t === 'rio' && Math.abs(e.rio - s.z0) < 0.1) { const a = e.agua = this.aguas.at(-1); a.z0 -= 5; a.z1 += 5; e.y0 = a.y; a.sobe = true; }
      if (s.t === 'banhado') this.aguas.push({ z0: s.z0 - 7, z1: s.z1 + 7, y: s.e0 - 0.16, brejo: true, larg: 64 });
      if (s.t === 'atoleiro' && s.agua) this.aguas.push({ z0: s.z0 - 3, z1: s.z1 + 3, y: s.e0 - 0.05, larg: s.larg / 2 + 2, lado: s.lado || 0, barrenta: true });
      else if (s.t === 'atoleiro') this.pocas.push({ z0: s.z0, z1: s.z1, y: s.e0 - 0.055, larg: s.larg + 2, lado: s.lado || 0 });
    }
  }

  pedraDeCalcada(s, u, z) { const iz = Math.floor((z - s.z0) / 0.56), iu = Math.floor(u / 0.62 + (iz & 1) * 0.5), S = this.def.semente + 90; return { iz, iu, h: hash(iu, iz, S), falta: hash(iu, iz, S + 1) < (s.falta ?? 0.1) * (1 + 1.2 * ruido(z / 5, u / 2, S)), g: hash(iu, iz, S + 2) }; }
  // cânion à direita: abre0 = quanto está aberto (0 a 1), borda = distância do centro até a beira
  // no corte da rocha e na clareira o abismo se fecha
  corte(z) { let k = 0; for (const s of this.trechos) if (s.corte) k = Math.max(k, passo(s.z0, s.z0 + 5, z) * (1 - passo(s.z1 - 5, s.z1, z)) * s.corte); return k; }
  fechado(z) { let k = 0; for (const s of this.trechos) if (s.corte || this.def.paredao && s.clareira) k = Math.max(k, passo(s.z0 - 16, s.z0 - 5, z) * (1 - passo(s.z1 + 5, s.z1 + 16, z))); return k; }
  abre0(z) { return this.def.canion ? (1 - this.fechado(z)) * passo(this.largada + 22, this.largada + 40, z) * (1 - passo(this.chegada - 42, this.chegada - 24, z)) : 0; }
  borda(z) { const S = this.def.semente; return 6.2 + 2.6 * ruido(z / 24, 60, S) + 0.7 * ruido(z / 4.5, 63, S); }
  // igarapé debaixo da ponte, e o desvio que passa por dentro dele
  nivelPonte(s) { return this.def.aterro ? this.E[Math.round(this.pre / DZ)] - this.def.aterro * 0.62 : s.e0 - 1.05; }
  desvio(s, z) { return s.desvio * 5.4 * passo(s.z0 - 15, s.z0 - 3, z) * (1 - passo(s.z1 + 3, s.z1 + 15, z)); }
  // por onde se passa hoje: o meio da estrada, ou o desvio quando a ponte caiu
  linha(z) { let c = this.centro(z); for (const s of this.trechos) if (s.desvio && (s.caida || s.vai) && z > s.z0 - 15 && z < s.z1 + 15) c += this.desvio(s, z); return c; }
  vazio(z, u, folga = 0.8) { return this.eventos.some(e => (e.t === 'achado' || e.t === 'parada') && e.meio0 && u * e.l > e.meio0 - 0.3 && u * e.l < e.meio0 + e.fundo + 2.6 + folga && Math.abs(z - e.z) < e.boca / 2 + 1.6 + folga) || this.marcos?.some(m => m.cerca && Math.abs(z - m.z) < m.cerca[0] + folga && u * m.l > 0 && Math.abs(u) < Math.abs(m.u) + m.cerca[1] + folga && (m.cerca[2] || Math.abs(u) > Math.abs(m.u) - m.cerca[1] - folga)) || this.fontes.length && this.fontes.some(f => Math.hypot(this.centro(z) + u - f.x, z - f.z) < f.r + 0.4 + folga) || this.eventos.some(e => e.t === 'queimada' && u * e.l > 0 && u * e.l < 13 && Math.abs(z - e.z) < 9) || this.trechos.some(s => s.desvio && z > s.z0 - 16 && z < s.z1 + 16 && Math.abs(u - this.desvio(s, z)) < 2 + folga) || u < 0 && this.abre0(z) > 0 && -u > this.borda(z) - folga && -u < 75 || this.eventos.some(e => e.t === 'barreira' && u * e.l > -0.3 && u * e.l < 9 && Math.abs(z - e.z) < 5); }
  taipa(z, l) { if (!this.def.taipa || z < this.largada + 22 || z > this.chegada - 8) return 0; const T = this.trechos; if (T.some(s => s.t !== 'livre' && z > s.z0 - 6 && z < s.z1 + 6)) return 0; return passo(-0.25, -0.1, ruido(z / 34, 50 + l, this.def.semente)) * (0.8 + 0.2 * ruido(z / 2.3, 52, this.def.semente)) * (ruido(z / 11, 54 + l, this.def.semente) > 0.66 ? 0 : 1); }
  #rumo(z) { return (this.centro(z + 0.5) - this.centro(z - 0.5)); }
  // tora ou raiz deitada: g = giro em relação à trilha, acompanha a queda do chão
  #tora(z, u, r, len, g, sobra, raiz) {
    const x = this.centro(z) + u, cx = Math.cos(g), cz = -Math.sin(g), a = this.altura(x - cx * len * 0.3, z - cz * len * 0.3), b = this.altura(x + cx * len * 0.3, z + cz * len * 0.3);
    this.troncos.push({ x, z, y: (a + b) / 2 + r * sobra, r, len, cx, cz, inc: Math.max(-0.35, Math.min(0.35, (b - a) / (len * 0.6))), raiz });
  }
  #arvores(S) {
    const r = sorteio(S * 31), mt = this.def.mata, seco = this.def.seco || this.def.troca, NOVO = this.def.troca || { araucaria: 'carnauba', folhosa: 'juazeiro', xaxim: 'mandacaru' }, RAIO = { xaxim: 0.17, araucaria: 0.3, carnauba: 0.19, mandacaru: 0.2, coqueiro: 0.17, preguica: 0.3, matacao: 0.95, pinus: 0.17, sumauma: 0.95, castanheira: 0.45, alta: 0.27, acai: 0.16, babacu: 0.24, embauba: 0.13, buriti: 0.24, torta: 0.17 }, AM = this.def.amazonia; this.arvores = [];
    { const z = this.chegada + 17, l = this.def.lados[0] < Math.max(0.2, this.def.lados[1]) ? 1 : -1; this.rancho = { z, u: l * (this.meia(z) + 5.5) }; } // casinha no fim da picada
    const nua = this.trechos.filter(s => s.clareira), poe = (z, u, tipo, esc) => {
      if ((this.def.paredao || this.corte(z) > 0) && Math.abs(u) < 26 && this.P[Math.round(z / DZ) * this.m + this.coluna(u)] > 0.5) return; // na rocha viva não nasce árvore
      if (nua.length && Math.abs(u) < 11 && nua.some(s => z > s.z0 - 7 && z < s.z1 + 15)) return;
      const x = this.centro(z) + u; if (seco) tipo = NOVO[tipo] || tipo; if (this.def.ipe && tipo === 'folhosa' && r() < this.def.ipe) tipo = this.def.ipeCor === 'rosa' ? 'piuva' : this.def.ipeCor === 'roxo' ? 'quaresma' : 'ipe';
      if (AM && tipo === 'alta') { const k = r(), a = Math.abs(u) - this.meia(z); tipo = k < 0.06 && a > 6 ? 'sumauma' : k < 0.16 ? 'embauba' : k < 0.27 ? 'babacu' : k < 0.42 ? 'acai' : k < 0.55 ? 'folhosa' : 'alta'; if (tipo === 'sumauma') esc = 0.85 + esc * 0.2; } if (tipo === 'castanheira' && Math.abs(u) < this.meia(z) + 2.4) tipo = 'embauba';
      if (u > 0 && u < 9 && Math.abs(z - this.largada - 3) < 10) return; // clareira da largada
      if (this.vazio(z, u, 1.2) || this.def.taipa && Math.abs(Math.abs(u) * this.cos[Math.round(z / DZ)] - TAIPA) < 1 || !(this.def.aterro && AM) && this.noRio(x, z, 0.3) || Math.abs(z - this.rancho.z) < 6 && Math.abs(u - this.rancho.u) < 7) return;
      if (this.arvores.some(a => { const f = a.tipo === 'matacao' ? 1 + a.esc : a.tipo === 'sumauma' || tipo === 'sumauma' ? 4.5 : 2.2; return Math.abs(a.z - z) < f && Math.abs(a.x - x) < f; })) return;
      this.arvores.push({ x, z, u, y: Math.min(this.altura(x, z), this.altura(x - Math.sign(u) * 0.4 * esc, z)) - 0.1, tipo, esc, giro: r() * 6.28, r: (RAIO[tipo] || 0.23) * esc });
    };
    const tipo = () => { const k = r(); return k < mt.araucaria ? 'araucaria' : k < mt.araucaria + mt.folhosa ? 'folhosa' : 'xaxim'; };
    if (this.areia) { const COQ = this.def.laranja ? 'buriti' : 'coqueiro', PRE = this.def.laranja ? 'torta' : 'preguica'; // duna quase não tem árvore: umas tortas de vento perto das cristas, e coqueiro onde há água doce ou praia
      for (const s of this.trechos) { if (s.t === 'duna') { const c = s.z1 - s.len * (s.queda || 0.34); poe(c + 1, (r() < 0.5 ? -1 : 1) * (this.meia(c) + 1.5 + r() * 2), PRE, 0.75 + r() * 0.35); } if (s.t === 'lagoa' || s.t === 'rio') for (let k = 0; k < 9; k++) poe((r() < 0.35 ? s.z0 - 4 - r() * 7 : s.z1 + 4 + r() * 10), (this.def.praia || r() < 0.5 ? 1 : -1) * (this.meia(s.z0) + 2 + r() * 14), COQ, 0.75 + r() * 0.45); if (s.t === 'areiao' || s.t === 'lateral') for (let z = s.z0 + 14; z < s.z1 + 16; z += 26) poe(z, this.meia(z) + 1.6 + r() * 2, r() < 0.5 ? PRE : COQ, 0.75 + r() * 0.3); }
      const N = (this.def.coqueiros || 0) * (this.fim - 20) / 10; for (let k = 0; k < N; k++) { const z = 10 + r() * (this.fim - 20), u = (this.def.praia || r() < 0.5 ? 1 : -1) * (this.meia(z) + 3 + r() * r() * 50), i = Math.round(z / DZ), v = i * this.m + this.coluna(u); if (!this.P[v] && this.W[v] > 0.2) poe(z, u, COQ, 0.7 + r() * 0.55); }
      for (const l of [-1, 1]) if (!this.def.praia || l > 0) for (let k = 0; k < 7; k++) poe(this.chegada + 3 + r() * 30, l * (this.meia(this.chegada) + 2 + r() * 12), COQ, 0.8 + r() * 0.45);
      this.arvores.sort((a, b) => a.z - b.z); return;
    }
    for (const [f, l] of this.def.saca || []) { const z0 = this.largada + (this.chegada - this.largada) * f; for (let c = 0; c < 4; c++) { const z = z0 + (c - 1.5) * 2.7, u = l * (this.meia(z) + 8.5 + (c & 1) * 0.9), x = this.centro(z) + u; this.arvores.push({ x, z, u, y: this.altura(x, z) - 0.3, tipo: 'matacao', esc: 1.75, giro: r() * 0.5, r: 1.6, pilha: [5, 7, 6, 4][c] }); } } // Saca de Lã
    if (this.def.blocos) for (let z = this.largada + 20; z < this.chegada + 14; z += 100 / this.def.blocos * (0.6 + 0.8 * r())) { const e = 1.7 + r() * r() * 2.3; poe(z, (r() < 0.5 ? -1 : 1) * (this.meia(z) + 3 + e + r() * r() * 22), 'matacao', e); } // blocos do Cariri
    if (this.def.granito) { // pedras grandes na beira, em bandos: batem, mas também seguram o guincho
      for (let z = this.largada + 16; z < this.fim - 4; z += 1.3) { const l = r() < 0.5 ? -1 : 1, k = this.trecho(z).t, pedra = k === 'matacoes' || k === 'lajedo'; if (r() > (pedra ? 0.75 : 0.12 + 0.4 * Math.max(0, ruido(z / 14, l * 3, S + 8)))) continue; const e = 0.55 + r() * r() * (pedra ? 2 : 1.5); poe(z, l * (Math.max(this.meia(z), pedra ? 3.4 : 0) + 1 + e + r() * (pedra ? 2.5 : 7)), 'matacao', e); }
    }
    // vereda: buriti em pé na água, e em roda do fervedouro
    if (this.arenal) { for (const s of this.trechos) if (s.t === 'banhado' || s.t === 'rio') for (let k = 0; k < (s.t === 'rio' ? 26 : s.len * 0.9); k++) poe(s.z0 - 5 + r() * (s.len + 10), (r() < 0.5 ? -1 : 1) * (this.meia(s.z0) + 2.2 + r() ** 1.4 * 60), 'buriti', 0.6 + r() * 0.55); if (!this.def.salina) for (const f of this.fontes) for (let k = 0; k < 9; k++) { const a = k * 0.7 + r() * 0.4, q = f.r + 2 + r() * 2.5, z = f.z + Math.cos(a) * q; poe(z, f.x + Math.sin(a) * q - this.centro(z), 'buriti', 0.6 + r() * 0.5); } }
    // clareira: larga, sem árvore ao alcance do cabo; em volta a mata fecha para ninguém contornar
    for (const s of nua) for (let z = s.z0 - 5; z < s.z1 + 9; z += 1.1) for (const l of [-1, 1]) poe(z, l * (11.1 + r() * 2.6), 'folhosa', 0.7 + r() * 0.35);
    // âncoras de guincho garantidas depois e ao longo de cada obstáculo
    for (const s of this.trechos) if (s.t !== 'livre') for (let z = s.z0 + 5, l = 1; z < s.z1 + 14; z += 7, l = -l) {
      poe(z, l * (this.meia(z) + 1.5 + r() * 0.8), r() < 0.5 && (!this.def.varzea || this.def.plano) ? 'araucaria' : 'folhosa', 0.85 + r() * 0.3);
    }
    if (this.def.pinus) { // pinus plantado em linha; onde cortaram só ficaram os tocos
      const corte = z => this.trechos.some(s => s.t === 'tocos' && z > s.z0 - 5 && z < s.z1 + 5);
      for (let z = 3; z < this.fim - 3; z += 2.9) for (const l of [-1, 1]) for (let k = 0; k < 9; k++) { const u = l * (this.meia(z) + 1.7 + k * 3.1); if (corte(z) ? k < 6 || r() < 0.4 : r() < 0.07) continue; poe(z + (r() - 0.5) * 0.4, u + (r() - 0.5) * 0.4, 'pinus', 0.82 + r() * 0.25); }
      for (let z = 4; z < this.fim - 2; z += 0.8) poe(z, (r() < 0.5 ? -1 : 1) * (32 + r() * 70), 'pinus', 0.9 + r() * 0.3);
      this.arvores.sort((a, b) => a.z - b.z); return;
    }
    if (this.def.campo) { // campo aberto: araucária em capão, e o resto é pasto até o horizonte
      const capao = (x, z) => ruido(x / 34, z / 30, S + 20) > (this.def.capao ?? (this.def.varzea ? 0.72 : 0.42));
      for (let k = 0; k < (this.fim) * 5; k++) { const z = 3 + r() * (this.fim - 6), u = (r() < 0.5 ? -1 : 1) * (this.meia(z) + 3 + r() ** 1.3 * 105); if (capao(this.centro(z) + u, z) || r() < (this.def.ralo ?? 0.012)) poe(z, u, r() < mt.araucaria ? 'araucaria' : 'folhosa', 0.6 + r() * 0.7); }
      this.arvores.sort((a, b) => a.z - b.z); return;
    }
    // mata fechada: muita árvore colada no caminho, em manchas, e rareando para o fundo
    for (let z = 2; z < this.fim - 2; z += 0.42) {
      const l = r() < 0.5 ? -1 : 1, denso = 0.5 + 0.5 * ruido(z / 19, l * 7, S); if (r() > (0.55 + 0.5 * denso) * (this.def.densa ?? 1)) continue;
      poe(z + r() * 0.4, l * (this.meia(z) + 1.2 + Math.pow(r(), 1.8) * 40), tipo(), 0.6 + r() * r() * 0.9);
    }
    if (this.def.fechada) for (let z = 4; z < this.fim - 4; z += 0.9 / this.def.fechada) poe(z + r() * 0.5, (r() < 0.5 ? -1 : 1) * (this.meia(z) + 0.85 + r() * 2.2), r() < 0.35 ? 'xaxim' : 'folhosa', 0.5 + r() * 0.55); // picada fechada: mato novo encostado na estrada
    // araucárias novas na beira e o morro coberto até o alto
    for (let z = 6; z < this.fim - 2; z += AM ? 9 : seco ? 14 : 6) poe(z + r() * 3, (r() < 0.5 ? -1 : 1) * (this.meia(z) + 2.5 + r() * 9), AM ? 'embauba' : 'araucaria', AM ? 0.6 + r() * 0.3 : 0.28 + r() * 0.3);
    for (let z = 4; z < this.fim - 2; z += seco && !AM ? 1.5 : 0.8) poe(z, (r() < 0.5 ? -1 : 1) * (22 + Math.pow(r(), 1.4) * 80), r() < mt.araucaria * 0.8 ? 'araucaria' : 'folhosa', 0.85 + r() * 0.75);
    this.arvores.sort((a, b) => a.z - b.z);
  }

  // terra que desceu do barranco: tapa um lado da estrada e deixa o outro
  // terra caída não para em pé: a encosta do monte fica perto dos 37 graus de verdade
  #monte(b, z, u) { const d = Math.abs(z - b.z + 0.8 * ruido(u / 1.7, b.z, 91)); if (d > 6.8) return 0; const s = u * b.l + 0.45 * ruido(z / 1.6, b.z, 92); return (1 - passo(1.4, 6.6, d)) * passo(-0.35, 3.8, s) * (1 - passo(6, 12, s)) * (0.88 + 0.16 * ruido(u / 1.1, z / 1.1, 93)); }

  // peças de lugar (lugares.js): [tipo, ponto de 0 a 1 da trilha, lado]. Procura um trecho livre, abre a mata em volta e, se for coisa dura, bate no jipe
  #marcos() {
    this.marcos = []; const TAM = { loco: [6.6, 1.1, 2], vagoes: [8.2, 1.1, 2], oca: [2.4, 2.4, 3.2], cruzes: [3.2, 1.6, 2.4], zero: [2.4, 2.6, 5], roda: [19, 19, 1.4, 1], quadro: [19, 19, 1.4, 1] };
    for (const [tipo, f, l] of this.def.marcos || []) {
      const [L, w, longe, oco] = TAM[tipo]; let z = lerp(this.largada, this.chegada, f); if (!oco && f < 1) { let m = 1e9, z0 = z; for (const s of this.trechos) if (s.t === 'livre' && s.len > L * 2) for (let q = s.z0 + L * 0.7; q <= s.z1 - L * 0.7; q += 1) { if (this.eventos.some(e => Math.abs(e.z - q) < L + 5) || this.trechos.some(c => c.corte && q > c.z0 - L - 8 && q < c.z1 + L + 8)) continue; const c = this.centro(q), u = l * (this.meia(q) + longe + w), hs = [-L, 0, L].flatMap(d => [-w, w].map(e => this.altura(c + u + e, q + d))), k = Math.abs(q - z0) * 0.5 + 14 * (Math.max(...hs) - Math.min(...hs)); if (k < m) { m = k; z = q; } } } // o ponto mais plano ali por perto
      const u = l * (this.meia(z) + longe + w), x = this.centro(z) + u, giro = Math.atan2(this.centro(z + 2) - this.centro(z - 2), 4), h = d => this.altura(x + Math.sin(giro) * d, z + Math.cos(giro) * d), D = L * 0.75, a = h(-D), b = h(D);
      this.arvores = this.arvores.filter(q => Math.abs(q.z - z) > L + 1 || Math.abs(q.u - u) > w + (oco ? 0 : 1.6)); const reto = tipo === 'loco' || tipo === 'vagoes'; this.marcos.push({ tipo, reto, x, z, u, l, giro, y: reto ? (a + b) / 2 : this.altura(x, z), inc: reto ? -Math.atan2(b - a, 2 * D) : 0, raio: 13, cerca: oco ? null : [L + (tipo === 'oca' ? 3 : 0), w, tipo === 'oca' || tipo === 'cruzes'] });
      if (!oco) for (let d = -L + w; d <= L - w + 0.01; d += Math.max(0.8, Math.min(1.2, w))) this.obst.push({ x: x + Math.sin(giro) * d, z: z + Math.cos(giro) * d, r: w, e: null });
    }
    this.obst.sort((a, b) => a.z - b.z);
  }

  // o que os eventos põem no caminho. obst = colunas que batem no jipe, como as árvores
  #eventos(S) {
    this.obst = [];
    const limpa = (z, dz, u0, u1) => { this.arvores = this.arvores.filter(a => Math.abs(a.z - z) > dz || a.u < u0 || a.u > u1); }, poe = (e, z, u, r) => { const o = { x: this.centro(z) + u, z, r, e }; this.obst.push(o); return o; };
    for (const e of this.eventos) {
      const hw = e.hw = this.meia(e.z), r = sorteio(e.z * 31 | 0);
      if (e.t === 'arvore') { // base no barranco, tronco atravessado; na folhosa a copa fica do outro lado, e por ela dá para forçar passagem
        e.tipo = this.def.pinus ? 'pinus' : this.def.mata.araucaria > 0.5 && r() < 0.4 ? 'araucaria' : 'folhosa'; e.u0 = e.l * (hw + 1.1); e.copa = e.tipo === 'folhosa'; e.u1 = e.copa ? -e.l * 0.15 : -e.l * (hw + 1.8); e.r = e.tipo === 'pinus' ? 0.17 : 0.27; e.giro = (r() - 0.5) * 0.3;
        limpa(e.z, 1.6, -hw - 4, hw + 4); const n = Math.ceil(Math.abs(e.u1 - e.u0) / 0.4); for (let k = 0; k <= n; k++) { const u = lerp(e.u0, e.u1, k / n); poe(e, e.z + (u - e.u0) * -e.l * e.giro, u, e.r); }
      }
      if (e.t === 'gigante') { // tronco de um metro que tomba da mata dos dois lados: não tem copa para forçar, só abrindo um vão na motosserra
        e.r = 0.52; e.u0 = e.l * (hw + 4.6); e.u1 = -e.l * (hw + 7.5); e.vao = hw + 0.7; e.giro = (r() - 0.5) * 0.24; limpa(e.z, 2.4, -hw - 9, hw + 9);
        for (let u = -hw - 6; u <= hw + 6; u += 0.42) poe(Math.abs(u) < e.vao ? e : null, e.z + u * e.giro, u, Math.abs(u) < e.vao || Math.abs(u) > e.vao + 0.5 ? e.r : 0.3);
      }
      if (e.t === 'barreira') { limpa(e.z, 7, e.l > 0 ? -hw - 0.9 : -9, e.l > 0 ? 9 : hw + 0.9); for (let k = 0; k < 4; k++) { const z = e.z + (k - 1.5) * 1.7 + (r() - 0.5), u = e.l * (2.1 + r() * 1.9), esc = 0.42 + r() * 0.45, x = this.centro(z) + u; this.arvores.push({ x, z, u, y: this.altura(x, z) - 0.1 - 0.32 * esc, tipo: 'matacao', esc, giro: r() * 6.28, r: 0.92 * esc }); } this.arvores.sort((a, b) => a.z - b.z); }
      if (e.t === 'porteira') { limpa(e.z, 0.9, -hw - 12, hw + 12); e.vao = hw + 0.35; for (let u = -e.vao; u <= e.vao + 0.01; u += e.vao / 5) poe(e, e.z, u, 0.1); for (const l of [-1, 1]) for (let u = e.vao + 0.5; u < e.vao + 12; u += 0.6) if (!this.vazio(e.z, l * u, 0)) poe(null, e.z, l * u, 0.08); }
      if (e.t === 'bicho') { const n = { boi: 2, bufalo: 2, jacare: 1, ovelha: 5, capivara: 4, onca: 1, ema: 3, lobo: 1 }[e.bicho]; e.bichos = Array.from({ length: n }, (_, k) => Object.assign(poe(e, e.z + (n > 1 ? (r() - 0.5) * 3.4 : 0), n > 1 ? lerp(-hw, hw, (k + 0.5) / n) + (r() - 0.5) * 0.4 : 0, { boi: 0.55, bufalo: 0.6, jacare: 0.6, ovelha: 0.4, capivara: 0.38, onca: 0.45, ema: 0.35, lobo: 0.4 }[e.bicho]), { k, giro: ['jacare', 'onca', 'lobo'].includes(e.bicho) ? e.l * 1.4 : r() * 6.28 })); }
      if (e.t === 'caminhao') { // atravessou na subida: fecha a estrada toda; para passar tem de encostar ele na beira
        const alto = l => { const x = this.centro(e.z) + l * (hw + 1.6); return this.vazio(e.z, l * (hw + 1.6), 1.6) || this.noRio(x, e.z, 0.2) ? 99 : Math.abs(this.altura(x, e.z) - this.altura(this.centro(e.z), e.z)); }; e.l = alto(1) < alto(-1) ? 1 : -1;
        e.v = ['f4000', 'la1113', 'u1300'][r() * 3 | 0]; [e.comp, e.larg] = { f4000: [5.5, 2.13], la1113: [6.45, 2.38], u1300: [5.54, 2.3] }[e.v]; e.giro = e.l * (1.05 + r() * 0.25); e.u = e.l * 0.5; e.u1 = e.l * (hw + e.larg / 2 + 0.25); e.z1 = e.z + 2.5; limpa(e.z + 1, e.comp / 2 + 2.6, -hw - 4.4, hw + 4.4); const L = e.comp / 2 - 1.05; for (let d = -L; d <= L + 0.01; d += L / 2) poe(e, e.z + d * Math.cos(e.giro), e.u + d * Math.sin(e.giro), 1.05);
      }
      if (e.t === 'rolando') { e.l = this.def.canion ? 1 : this.def.lados[0] >= this.def.lados[1] ? 1 : -1; limpa(e.z, 4.6, e.l > 0 ? -hw - 2.5 : -hw - 9, e.l > 0 ? hw + 9 : hw + 2.5); e.pedras = Array.from({ length: 5 }, (_, k) => ({ r: 0.24 + r() * 0.2 + (k === 1 ? 0.1 : 0), z: e.z + (k - 2) * 1.7 + (r() - 0.5) * 0.8, u: e.l * (hw + 7 + r() * 1.5), espera: k * 0.55 + r() * 0.4, v: 4.2 + r() * 1.4, fim: k === 1 ? -e.l * hw * 0.7 : k === 3 ? e.l * hw * 0.95 : -e.l * (hw + 1.6 + r() * 3), a: r() * 6 })); }
      if (e.t === 'parada') { // clareira da parada; a casa ilhada tem água que sobe no terreiro
        limpa(e.z, e.boca / 2 + 3.4, e.l > 0 ? -0.5 : -e.meio0 - e.fundo - 5, e.l > 0 ? e.meio0 + e.fundo + 5 : 0.5);
        this.arvores = this.arvores.filter(a => !(a.z < e.z && a.z > e.z - 17 && a.u * e.l > 0 && a.u * e.l < e.meio0 + 7)); // quem vem chegando enxerga de longe
        if (e.tipo === 'casa') { const y0 = e.piso + 0.5, m = e.meio0 + e.fundo / 2 + 1.6; e.agua = { z0: e.z - e.boca / 2 - 4, z1: e.z + e.boca / 2 + 4, y: y0, y0, y1: e.cheia, sobe: true, barrenta: true, lado: e.l * m, larg: e.fundo / 2 + 2.6 }; this.aguas.push(e.agua); }
        else for (let q = -e.boca / 2 + 1; q < e.boca / 2; q += 1.2) if (e.tipo !== 'beira') poe(null, e.z + q, e.l * (e.meio0 + 3.4), 0.5);
      }
      if (e.t === 'achado') { // paredes do rancho: fundo e os dois lados
        limpa(e.z, e.boca / 2 + 2.2, e.l > 0 ? -0.5 : -e.meio0 - e.fundo - 3.4, e.l > 0 ? e.meio0 + e.fundo + 3.4 : 0.5); e.u0 = e.meio0 + 1.7; if (e.acude) { this.aguas.push({ z0: e.z - e.boca / 2 - 4, z1: e.z + e.boca / 2 + 4, y: e.cheia, barrenta: true, lado: e.l * (e.meio0 + e.fundo / 2 + 1.7), larg: e.fundo / 2 + 2.7 }); e.doMeio = () => Math.abs(e.j.p[0] - this.centro(e.j.p[2])); e.corpo = [-1.8, -0.6, 0.6, 1.8].map(d => Object.assign(poe(null, e.z + d, e.l * (e.u0 + e.fundo / 2), 0.95), { d })); } if (e.resgate) continue; const p = (d, u) => poe(null, e.z + d, e.l * u, 0.16); for (let u = e.u0; u <= e.u0 + e.fundo; u += 0.6) for (const s of [-1, 1]) p(s * e.boca / 2, u); for (let d = -e.boca / 2; d <= e.boca / 2; d += 0.6) p(d, e.u0 + e.fundo);
      }
      if (e.t === 'bifurca') { for (let k = -2; k <= 2; k++) { const z = e.z + k * 3.6 + (r() - 0.5), u = (r() - 0.5) * 0.4, esc = 0.3 + r() * 0.22, x = this.centro(z) + u; this.arvores.push({ x, z, u, y: this.altura(x, z) - 0.1, tipo: 'matacao', esc, giro: r() * 6.28, r: 0.92 * esc }); } this.arvores.sort((a, b) => a.z - b.z); }
      if (e.t === 'socorro') { e.meio ??= e.l * (hw + e.larg / 2 - 1.2); const L = e.comp / 2 - 0.75; e.u = e.meio; if (e.g) { e.u1 = e.l * (hw + e.larg / 2 + 0.35); limpa(e.z - 4, e.comp / 2 + 3, e.l > 0 ? -hw : -hw - e.larg - 1, e.l > 0 ? hw + e.larg + 1 : hw); } else limpa(e.z + 4, e.comp / 2 + 7, e.l > 0 ? -0.5 : -hw - e.larg - 2.4, e.l > 0 ? hw + e.larg + 2.4 : 0.5); e.corpo = (e.comp > 5.8 ? [-L, -L / 3, L / 3, L] : [-L, 0, L]).map(d => Object.assign(poe(e, e.z + d, e.u, Math.max(0.78, e.larg / 2 - 0.05)), { d })); }
      if (e.t === 'atolado') { // escorregou para fora: fica do lado mais baixo
        const alto = l => { const x = this.centro(e.z) + l * (hw + 1), v = this.vazio(e.z, l * (hw + 1), 1.8) || this.noRio(x, e.z, 0.2); return v ? 99 : Math.abs(this.altura(x, e.z) - this.altura(this.centro(e.z), e.z)); };
        e.l = alto(1) < alto(-1) ? 1 : -1; e.u = e.l * (hw + (this.areia ? -1 : 1.05)); limpa(e.z + 3, 7, e.l > 0 ? 0 : -hw - 3.4, e.l > 0 ? hw + 3.4 : 0); e.corpo = [-1.35, 0, 1.35].map(d => Object.assign(poe(e, e.z + d, e.u, 0.78), { d })); }
    }
  }
  // galho e tábua atravessados na cabeceira da ponte que caiu
  #fecha() { for (const s of this.trechos) if (s.caida) for (const z of [s.z0 - 0.6, s.z1 + 0.6]) for (let u = -1.6; u <= 1.61; u += 0.4) this.obst.push({ x: this.centro(z) + u, z, r: 0.14, e: null }); }
  resolve(e) { e.feito = true; this.obst = this.obst.filter(o => o.e !== e); }

  noRio(x, z, folga) { return this.aguas.some(a => (!a.fonte || Math.hypot(x - a.fonte.x, z - a.fonte.z) < a.fonte.r * 1.2) && z > a.z0 && z < a.z1 && this.altura(x, z) < a.y + folga); }
  meia(z) { return this.larg[Math.max(0, Math.min(this.n - 1, Math.round(z / DZ)))]; }
  centro(z) { const f = Math.max(0, Math.min(this.n - 1.001, z / DZ)), i = f | 0; return lerp(this.C[i], this.C[i + 1], f - i); }
  coluna(u) {
    const MIOLO = this.miolo; if (u >= -MIOLO && u < MIOLO) return this.j0 + Math.floor((u + MIOLO) / DU);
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
    o.duro = 0; o.p = this.P[v]; o.tap = 0; o.a = this.fofa && o.p < 0.5 && (o.p >= 0 || this.areia) ? 1 : 0;
    if (this.encharca) o.w = Math.min(1, o.w + this.encharca * (o.p > 0.5 ? 0.12 : 0.26));
    for (const t of this.tapetes) { const dx = x - t.x, dz = z - t.z, a = dx * t.fx + dz * t.fz, c = dx * t.fz - dz * t.fx; if (a < 0.62 && a > -0.62 && c < 0.3 && c > -0.3) { const y = t.y0 - 0.25 * (1 - t.k) + (t.y1 - t.y0) * (a / 1.24 + 0.5); if (y > o.h) { o.h = y; o.m = o.m0 = o.a = 0; o.w = 0.2; o.duro = o.tap = 1; } } }
    const tz = this.porZ?.get(z >> 2); if (tz) for (const t of tz) { const dx = x - t.x, dz = z - t.z, d = dz * t.cx - dx * t.cz, l = dx * t.cx + dz * t.cz; if (d < t.r && d > -t.r && Math.abs(l) < t.len / 2) {
      const y = t.y + l * t.inc + Math.sqrt(t.r * t.r - d * d); if (y > o.h + o.m && yRef > t.y + l * t.inc - 0.1) { o.h = y; o.m = o.m0 = 0; o.w = Math.max(0.35, this.def.molhado); o.duro = 1; } } }
    for (const t of this.pranchas) if (z > t.z0 && z < t.z1 && Math.abs(x - t.x) < t.meia && yRef > t.y - 0.12) { o.h = t.y; o.m = o.m0 = 0; o.w = Math.max(0.2, this.def.molhado * 0.7); o.duro = 1; }
    return o;
  }
  altura(x, z) { const o = this.amostra(x, z, {}); return o.h + o.m; }
  nivelAgua(x, z) { let y = -Infinity; for (const a of this.aguas) if (z > a.z0 && z < a.z1 && a.y > y && !(a.fonte && Math.hypot(x - a.fonte.x, z - a.fonte.z) > a.fonte.r * 1.3) && !(a.mar && this.def.praia && x - this.centro(z) > 26)) y = a.y; return y; }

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
