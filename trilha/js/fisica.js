// Física do jipe: corpo rígido com quatro rodas em mola, atrito por roda e afundamento no barro.
// Eixos do carro: +z frente, +y cima, +x esquerda. Sem dependência de desenho.
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const ARR = 5.2; // quanto o barro segura a roda: é o botão geral de dificuldade
const G = 9.81, NS = 7, RAD = 60 / (2 * Math.PI);
const DS = [], RS = []; for (let k = 0; k < NS; k++) { const d = (k / (NS - 1) * 2 - 1) * 0.92; DS.push(d); RS.push(Math.sqrt(1 - d * d)); }

export class Jipe {
  constructor(esp, terreno) {
    this.e = esp; this.t = terreno;
    const m = esp.massa, L = esp.comp, B = esp.larg;
    this.Ix = m * (L * L + 1.1) / 12 * 1.05; this.Iy = m * (L * L + B * B) / 12; this.Iz = m * (B * B + 1.3) / 12 * 1.15;
    this.dy = esp.dy || 0; this.cg = 0.76 + (esp.raio0 - 0.39) + this.dy * 0.9; // altura do centro de massa em relação ao chão
    this.p = [0, 0, 0]; this.q = [0, 0, 0, 1]; this.v = [0, 0, 0]; this.o = [0, 0, 0];
    this.X = [1, 0, 0]; this.Y = [0, 1, 0]; this.Z = [0, 0, 1];
    this.F = [0, 0, 0]; this.T = [0, 0, 0];
    const peso = m * G / 4; this.peso = peso;
    // em repouso a mola cede peso/mola; o cubo fica na altura do raio
    this.solta = this.cg - esp.raio + peso / esp.mola; // comprimento com a roda pendurada
    this.rodas = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz]) => ({
      x: sx * esp.bitola / 2, z: sz * esp.entre / 2, frente: sz > 0, w: 0, giro: 0, comp: 0, afunda: 0, cedeu: 0, N: 0, desliza: 0, cansa: 0, quebrou: false, agarra: 0, carga: 0, chao: false, barro: 0, px: 0, py: 0, pz: 0, fundo: 0,
    }));
    this.chassi = [];
    const by = -(this.cg - esp.livre), hx = B / 2 - 0.12, hz = L / 2;
    for (const z of [-0.8, 0, 0.8]) for (const x of [-hx * 0.75, hx * 0.75]) this.chassi.push([x, by + (Math.abs(z) > 0.5 ? 0.05 : 0), z * esp.entre / 2, 1]);
    const q = by + 0.2 + (esp.quina || 0), sb = this.dy - (this.cg - 0.76 - (esp.raio0 - 0.39));
    for (const x of [-hx, hx]) { this.chassi.push([x, q, hz, 0], [x, q, -hz, 0], [x * 0.8, 1.0 + sb, -0.6, 0], [x * 0.8, 0.95 + sb, 0.35, 0], [x, 0.38 + sb, hz * 0.8, 0]); }
    this.g = 1; this.giro = esp.curva.lenta; this.troca = 0; this.espera = 0; this.manual = false; this.trava = false; this.acel = 0; this.temp = 82; this.turbo = 0; this.junta = 0; this.fritou = 0; this.quebras = []; this.mv = 0;
    this.vira = 0; this.marcha = 'alta'; this.libras = 1; this.freioMao = false;
    this.guincho = null; this.motor = 1; this.afogando = 0; this.rpm = 0.2; this.pancou = 0; this.agua = 0; this.batida = 0;
    this.s = {}; this.s2 = {};
  }

  poe(z, recuo = 0) {
    const t = this.t, x = t.centro(z), dx = t.centro(z + 1.5) - t.centro(z - 1.5), a = Math.atan2(dx, 3);
    let y = -1e9; for (const [ox, oz] of [[0, 0], [.7, 1], [-.7, 1], [.7, -1], [-.7, -1]]) y = Math.max(y, t.altura(x + ox, z + oz));
    this.p = [x, y + this.cg + 0.12, z]; this.q = [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
    this.v = [0, 0, 0]; this.o = [0, 0, 0]; this.guincho = null; this.motor = 1; this.afogando = 0; this.vira = 0;
    this.g = this.marcha === 'baixa' && this.reducao(0) > 48 ? 2 : 1; this.troca = 0; this.acel = 0;
    for (const r of this.rodas) { r.w = 0; r.comp = 0; r.afunda = 0; }
    this.eixos();
  }
  eixos() {
    const [x, y, z, w] = this.q, { X, Y, Z } = this;
    X[0] = 1 - 2 * (y * y + z * z); X[1] = 2 * (x * y + z * w); X[2] = 2 * (x * z - y * w);
    Y[0] = 2 * (x * y - z * w); Y[1] = 1 - 2 * (x * x + z * z); Y[2] = 2 * (y * z + x * w);
    Z[0] = 2 * (x * z + y * w); Z[1] = 2 * (y * z - x * w); Z[2] = 1 - 2 * (x * x + y * y);
  }
  mundo(x, y, z) { const { p, X, Y, Z } = this; return [p[0] + X[0] * x + Y[0] * y + Z[0] * z, p[1] + X[1] * x + Y[1] * y + Z[1] * z, p[2] + X[2] * x + Y[2] * y + Z[2] * z]; }
  velEm(P) { const { p, v, o } = this, a = P[0] - p[0], b = P[1] - p[1], c = P[2] - p[2]; return [v[0] + o[1] * c - o[2] * b, v[1] + o[2] * a - o[0] * c, v[2] + o[0] * b - o[1] * a]; }
  forca(P, x, y, z) {
    const { p, F, T } = this, a = P[0] - p[0], b = P[1] - p[1], c = P[2] - p[2];
    F[0] += x; F[1] += y; F[2] += z; T[0] += b * z - c * y; T[1] += c * x - a * z; T[2] += a * y - b * x;
  }
  // redução total da marcha k (0 = primeira; -1 = ré)
  reducao(k) { const e = this.e; return (k < 0 ? e.re : e.marchas[k]) * (this.marcha === 'baixa' ? e.baixa : e.alta) * e.rel; }
  conserta() { this.quebras = []; this.junta = 0; this.fritou = 0; this.temp = Math.min(this.temp, 88); for (const r of this.rodas) { r.quebrou = false; r.cansa = 0; } }
  sobe() { if (this.troca <= 0 && this.g > 0 && this.g < this.e.marchas.length) this.engrena(this.g + 1); }
  desce() { if (this.troca <= 0 && this.g > 1) this.engrena(this.g - 1); }
  engrena(g) { this.g = g; this.troca = 0.9; this.espera = 1.4; }
  get frente() { const { v, Z } = this; return v[0] * Z[0] + v[1] * Z[1] + v[2] * Z[2]; }
  get capotado() { return this.Y[1] < 0.35; }

  // árvore mais jeitosa na frente do para-choque
  achaArvore(alcance = 30) {
    const P = this.mundo(0, 0, this.e.comp / 2); let melhor = null, nota = 0;
    const n = Math.hypot(this.Z[0], this.Z[2]) || 1, fx = this.Z[0] / n, fz = this.Z[2] / n;
    for (const a of this.t.arvores) {
      if (a.z < P[2] - alcance || a.z > P[2] + alcance || a.tipo === 'xaxim') continue;
      const dx = a.x - P[0], dz = a.z - P[2], d = Math.hypot(dx, dz); if (d < 4 || d > alcance) continue;
      const cos = (dx * fx + dz * fz) / d; if (cos < 0.6) continue;
      if (Math.abs(a.u) > 9) continue;
      const q = (cos - 0.5) * 2 * (0.4 + Math.min(d, 20) / 20); if (q > nota) { nota = q; melhor = a; }
    }
    return melhor;
  }
  engata() {
    if (!this.e.guincho.forca) return 0;
    if (this.guincho) { this.guincho = null; return false; }
    const a = this.achaArvore(); if (!a) return null;
    const P = this.mundo(0, -0.1, this.e.comp / 2 + 0.1), A = [a.x, a.y + 0.9, a.z];
    this.guincho = { A, L: Math.hypot(A[0] - P[0], A[1] - P[1], A[2] - P[2]) + 0.05, tensao: 0, raio: a.r * 1.12 }; return true;
  }

  // c: { gas 0..1, re 0..1, vira -1..1 (positivo = esquerda), mao }
  anda(dt, c) {
    const n = Math.max(1, Math.ceil(dt / 0.005));
    this.batida = 0;
    for (let k = 0; k < n; k++) this.#passo(dt / n, c);
  }

  #passo(dt, c) {
    const { e, t, F, T, X, Y, Z, p, v, o, s, s2 } = this;
    this.eixos();
    F[0] = 0; F[1] = -e.massa * G; F[2] = 0; T[0] = T[1] = T[2] = 0;
    const vf = this.frente, baixa = this.marcha === 'baixa', murcho = this.libras < 0.6;
    const maxV = lim(0.62 - Math.abs(vf) * 0.03, 0.2, 0.62);
    this.vira += lim(c.vira * maxV * (e.esterco || 1) - this.vira, -2.2 * dt, 2.2 * dt);

    // pedal: gás para frente; o outro freia e, parado, engata a ré
    let gas = c.gas, freio = 0;
    if (c.re > 0.05) { if (vf > 0.6 && this.g > 0) { freio = c.re; gas = 0; } else { gas = c.re * 0.8; if (this.g > 0) this.engrena(-1); } }
    else if (c.gas > 0.05 && this.g < 0) { if (vf < -0.6) { freio = c.gas; gas = 0; } else this.engrena(baixa && this.reducao(0) > 48 ? 2 : 1); }
    const parado = c.gas < 0.05 && c.re < 0.05, cv = e.curva;
    this.acel += lim(gas - this.acel, -6 * dt, 1.1 * dt); // o pé e o motor não respondem na hora
    this.troca = Math.max(0, this.troca - dt); this.espera = Math.max(0, this.espera - dt);

    // giro do motor preso às rodas; abaixo da lenta a embreagem escorrega
    let wm = 0; for (const r of this.rodas) wm += r.w / 4;
    const sinal = this.g < 0 ? -1 : 1; let red = this.reducao(this.g < 0 ? -1 : this.g - 1), preso = wm * sinal * red * RAD;
    const arranca = cv.lenta + (Math.max(cv.lenta * 1.15, cv.rkg * 0.62) - cv.lenta) * this.acel, engatado = this.troca <= 0;
    let alvo = engatado ? Math.max(preso, arranca) : cv.lenta + (this.giro - cv.lenta) * 0.9;
    this.giro += (lim(alvo, cv.lenta * 0.9, cv.corte * 1.04) - this.giro) * Math.min(1, dt * (engatado ? 18 : 5)); if (!this.motor) this.giro *= 1 - 3 * dt;
    // câmbio automático na cabeça do piloto (ou manual)
    if (!this.manual && engatado && this.g > 0 && !this.espera) {
      const n = e.marchas.length, sobeEm = (cv.rkg + (cv.rcv - cv.rkg) * (0.25 + 0.7 * this.acel)), queda = this.g < n ? preso * e.marchas[this.g] / e.marchas[this.g - 1] : 0;
      const forca = this.g < n && this.acel > 0.5 && (this.patina > 1.8 || this.rodas.some(r => r.fundo > 0.12)); // no barro não se troca marcha à toa
      if (this.g < n && preso > (forca ? cv.corte * 0.97 : sobeEm) && queda > cv.lenta * 1.35) this.engrena(this.g + 1);
      else if (this.g > 1 && preso < Math.max(cv.lenta * 1.25, cv.rkg * (0.42 + 0.22 * this.acel)) && !(this.g === 2 && this.reducao(0) > 48 && preso > cv.lenta * 0.9)) this.engrena(this.g - 1);
    }
    // torque na roda
    const tb = cv.bar ? cv.pressao(this.giro) * (0.25 + 0.75 * this.acel) : 0; this.turbo += (tb - this.turbo) * Math.min(1, dt * 2.6);
    let kg = cv.T(this.giro); if (cv.bar) { const cheio = cv.pressao(this.giro); if (cheio > 0.05) kg *= (1 + 0.7 * Math.min(this.turbo, cheio)) / (1 + 0.7 * cheio); }
    const doente = (this.junta >= 1 ? 0.45 : 1) * (this.temp > 108 ? lim(1 - (this.temp - 108) / 30, 0.35, 1) : 1);
    kg *= this.acel * doente * this.motor; if (kg > e.segEmb) { this.fritou = Math.min(1, this.fritou + dt * 0.12); kg = e.segEmb * (1 - 0.35 * this.fritou); } else this.fritou = Math.max(0, this.fritou - dt * 0.05);
    if (kg > cv.limite && this.junta < 1) { this.junta += dt * (kg / cv.limite - 1) * 0.35; if (this.junta >= 1) this.quebras.push('junta do cabeçote'); }
    const cx = kg / e.segCambio; if (cx > 1.05 && !this.semCambio) { this.cansaCx = (this.cansaCx || 0) + dt * (cx - 1.05) * 0.25; if (this.cansaCx > 1) { this.cansaCx = 0; if (e.marchas.length > 1 && this.g > 0) { this.quebras.push('dente da ' + this.g + 'ª marcha'); this.engrena(Math.min(e.marchas.length, this.g + 1)); } } }
    let Tq = engatado ? sinal * kg * G * red * 0.76 / 4 : 0;
    if (engatado && preso > cv.corte) Tq = Math.min(0, Tq);
    // freio motor
    if (engatado && this.acel < 0.05 && Math.abs(wm) > 0.3) Tq -= Math.sign(wm) * cv.M.kgfm * G * (cv.M.comb === 'd' ? 0.2 : 0.13) * lim(preso / cv.rCvRef, 0.2, 1) * red / 4;
    this.rpm = this.motor ? lim(this.giro / cv.corte, 0, 1.05) : 0;
    // temperatura: potência esquenta, radiador e vento esfriam; barro no radiador atrapalha
    const pot = kg * this.giro / 716.2, sai = e.frio * (0.55 + Math.min(1, Math.abs(vf) / 9) * 0.6) * (this.agua > 0.1 ? 1.5 : 1) * (e.ic || !cv.bar ? 1 : 0.88);
    this.temp += dt * (pot * 0.0175 * (0.6 + 0.4 * 90 / cv.M.cv) + 0.12 - Math.max(0, this.temp - 72) * 0.045 * sai);
    let encosta = 0, somaDesl = 0;
    const inercia = cv.M.comb === 'd' ? 0.5 : 0.22, I = 6 + e.pn.massa * 0.35 * e.raio * e.raio * 4 + (engatado ? Math.min(70, inercia * red * red / 4) : 0);
    for (const r of this.rodas) {
      const a = r.frente ? this.vira : 0, ca = Math.cos(a), sa = Math.sin(a);
      const fx = Z[0] * ca + X[0] * sa, fy = Z[1] * ca + X[1] * sa, fz = Z[2] * ca + X[2] * sa;
      const hx = p[0] + X[0] * r.x + Z[0] * r.z - Y[0] * this.solta, hy = p[1] + X[1] * r.x + Z[1] * r.z - Y[1] * this.solta, hz = p[2] + X[2] * r.x + Z[2] * r.z - Y[2] * this.solta;
      const nh = Math.hypot(fx, fz) || 1, qx = fx / nh, qz = fz / nh, R = e.raio, yr = hy + r.comp;
      // topo do contato: várias amostras debaixo do pneu, com média puxada para a mais alta
      let sw = 0, st = 0, sd = 0, max = -1e9; const tops = this.tops || (this.tops = new Float64Array(NS));
      for (let k = 0; k < NS; k++) {
        t.amostra(hx + qx * DS[k] * R, hz + qz * DS[k] * R, s, yr);
        tops[k] = s.h + Math.max(s.m - r.afunda, 0) + RS[k] * R; if (tops[k] > max) max = tops[k];
      }
      for (let k = 0; k < NS; k++) { const g = Math.exp((tops[k] - max) / 0.012); sw += g; st += g * tops[k]; sd += g * DS[k]; }
      const topo = st / sw, dd = sd / sw;
      const comp0 = r.comp; r.comp = Y[1] > 0.15 ? (topo - hy) / Math.max(0.4, Y[1]) : 0;
      t.amostra(hx, hz, s, yr);
      const barro = s.m, mole = s.w, m0 = s.m0;
      r.barro = barro; let Fx = 0, N = 0, vl = 0;
      if (r.comp > 0) {
        const curso = r.frente ? e.cursoD ?? e.curso : e.curso, comp = Math.min(r.comp, curso + 0.12), dc = lim((r.comp - comp0 + r.cedeu) / dt, -3, 3);
        N = e.mola * comp + e.massa * 2.1 * e.amort * dc + (comp > curso - 0.06 ? (comp - curso + 0.06) * e.mola * 5 : 0);
        if (r.frente && e.barra) N += e.barra * lim(comp - this.rodas[this.rodas.indexOf(r) ^ 1].comp, -0.2, 0.2); // barra estabilizadora
        N = lim(N, 0, this.peso * 5); r.comp = comp;
      } else r.comp = 0;
      r.chao = N > 0;
      // tração
      const outra = this.rodas[this.rodas.indexOf(r) ^ 1];
      const bl = r.frente ? e.blD : e.blT, tv = bl.liga && !this.trava ? 0 : bl.trava;
      let Td = 0; if (!r.quebrou && !(outra.quebrou && tv < 0.9)) { const lm = outra.agarra * R + 90, ab = lim(Tq, -lm, lm); Td = ab + (Tq - ab) * tv; } // diferencial aberto entrega só o que a roda mais solta segura
      r.w += Td * dt / I;
      const mao = c.mao && !r.frente ? 1 : 0, bf = Math.max(freio, mao, parado && Math.abs(vf) < 0.7 ? 1 : 0) * 2600 * Math.max(1, I / 30) + 6;
      const dw = bf * dt / I; r.w = Math.abs(r.w) <= dw ? 0 : r.w - Math.sign(r.w) * dw;
      if (N > 0) {
        encosta++;
        // normal do contato
        t.amostra(hx - qz * -0.18, hz + qx * -0.18, s, yr); const ga = s.h + Math.max(s.m - r.afunda, 0);
        t.amostra(hx + qz * -0.18, hz - qx * -0.18, s2, yr); const gb = s2.h + Math.max(s2.m - r.afunda, 0);
        const lat = lim((ga - gb) / 0.36, -0.9, 0.9), sen = lim(dd, -0.9, 0.9), cos = Math.sqrt(1 - sen * sen);
        // (qz, -qx) aponta para a esquerda da roda
        const lx = qz, lz = -qx;
        let nx = -qx * sen + lx * lat, ny = cos, nz = -qz * sen + lz * lat; 
        const nn = Math.hypot(nx, ny, nz); nx /= nn; ny /= nn; nz /= nn;
        const P = [hx + Y[0] * r.comp - nx * R, hy + Y[1] * r.comp - ny * R, hz + Y[2] * r.comp - nz * R], V = this.velEm(P);
        const fn = fx * nx + fy * ny + fz * nz; let ax = fx - nx * fn, ay = fy - ny * fn, az = fz - nz * fn; const an = Math.hypot(ax, ay, az) || 1; ax /= an; ay /= an; az /= an;
        const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax;
        vl = V[0] * ax + V[1] * ay + V[2] * az; const vs = V[0] * bx + V[1] * by + V[2] * bz;
        const desl = r.w * R - vl; r.desliza = desl; somaDesl += Math.abs(desl);

        // quanto afunda: peso, moleza, pressão do pneu, patinada; velocidade ajuda a flutuar
        const anda = Math.hypot(V[0], V[2]);
        const flut = 1 / (1 + (anda / 6) ** 2 * 0.5), carga = N / 2900 * (murcho ? (e.bead ? 0.5 : 0.6) - (e.pn.diag ? 0.05 : 0) : 1) * 0.21 / e.pn.larg * (0.4 / R);
        const quer = barro * lim(mole * (0.75 * carga * flut + 0.25) * 1.15 + lim(Math.abs(desl) - 0.8, 0, 7) / 7 * 0.6, 0, 1);
        const af0 = r.afunda; r.afunda += lim(quer - r.afunda, -0.7 * dt, (0.7 + anda * 0.42) * dt); r.afunda = lim(r.afunda, 0, barro);
        r.cedeu = r.afunda - af0; // o chão cedeu: não conta como amortecedor abrindo
        const mexe = Math.abs(r.w * R) + anda;
        if (r.afunda > 0.008 && mexe > 0.15) { const dm = r.afunda * Math.min(0.5, dt * (0.8 + mexe * 0.9)); t.cava(P[0], P[2], dm); r.afunda = Math.max(0, r.afunda - dm); }
        const fundo = r.fundo = lim(m0 - (barro - r.afunda), 0, 1.2);

        // aderência
        const liso = lim(mole * 1.1, 0, 1), atola = lim(fundo / 0.3, 0, 1) * mole;
        const pedra = s.p > 0.5 || s.duro; let mu = (0.95 - 0.36 * liso) * (pedra ? 0.88 * e.pn.pedra : e.pn.chao * (1 - liso + liso * e.pn.barro)); mu = mu * (1 - atola) + (murcho ? e.bead ? 0.64 : 0.6 : 0.47) * e.pn.barro * atola;
        if (murcho) mu += e.bead ? 0.1 : 0.07; if (barro < 0.06 && fundo > 0.2) mu += 0.08; // achou o chão firme
        const queima = Math.abs(desl) > 3.5 ? 0.88 : 1, maxF = mu * N * queima; r.agarra = mu * N;
        Fx = desl * Math.min(9000, 0.8 / (dt * (R * R / I + 4 / e.massa)));
        let Fs = -vs * Math.min(9000, 0.5 * e.massa / 4 / dt);
        const ld = maxF * (pedra ? 1 : 1 + ((e.pn.lado || 1) - 1) * Math.max(liso, atola)); Fs = lim(Fs, -ld, ld); // garra de lado no barro
        const tot = Math.hypot(Fx, Fs); if (tot > maxF) { Fx *= maxF / tot; Fs *= maxF / tot; }
        r.w -= Fx * R * dt / I;
        r.cansa = Math.max(0, r.cansa - 0.03 * dt); // semieixo cansa quando a roda agarra com força demais
        r.carga += (Math.abs(Fx) * R / ((r.frente ? e.capD : e.capT) * 0.34) - r.carga) * Math.min(1, dt * 25);
        if (r.carga > 1 && !r.quebrou && this.acel > 0.2) { r.cansa += (r.carga - 1) * dt * 2.6; if (r.cansa > 1) { r.quebrou = true; this.quebras.push('semieixo ' + (r.frente ? 'dianteiro' : 'traseiro')); } }
        // o barro segura a roda
        const arr = fundo * mole * (e.massa * ARR * (0.8 + e.pn.larg * 0.9) + anda * 210) * Math.min(1, anda / 0.35) + (murcho ? 0.062 : 0.042) * N * Math.min(1, anda), ia = anda > 0.01 ? 1 / anda : 0;
        this.forca(P, nx * N + ax * Fx + bx * Fs - V[0] * ia * arr, ny * N + ay * Fx + by * Fs, nz * N + az * Fx + bz * Fs - V[2] * ia * arr);
        r.px = P[0]; r.py = P[1]; r.pz = P[2];
      } else { r.desliza = 0; r.agarra = 0; r.carga *= 1 - 5 * dt; r.cedeu = 0; r.afunda = Math.max(0, r.afunda - dt); r.fundo = 0; r.w *= 1 - 0.6 * dt; }
      r.N = N; r.giro += r.w * dt;
    }
    // bloqueios de cada eixo e, no 4x4, cardã dianteiro preso ao traseiro
    const [a1, a2, b1, b2] = this.rodas, junta = (x, y, k) => { if (k <= 0 || x.quebrou || y.quebrou) return; const md = (x.w + y.w) / 2, q = Math.min(1, dt * 60 * k * k); x.w += (md - x.w) * q; y.w += (md - y.w) * q; };
    junta(a1, a2, e.blD.liga && !this.trava ? 0 : e.blD.trava); junta(b1, b2, e.blT.liga && !this.trava ? 0 : e.blT.trava);
    const solto = (x, y, bl) => (x.quebrou || y.quebrou) && (bl.liga && !this.trava ? 0 : bl.trava) < 0.9;
    if (!solto(a1, a2, e.blD) && !solto(b1, b2, e.blT)) { const d = ((b1.w + b2.w) - (a1.w + a2.w)) / 4 * Math.min(1, dt * 60); a1.w += d; a2.w += d; b1.w -= d; b2.w -= d; }
    this.patina = somaDesl / 4;

    // assoalho e carroceria no chão
    let pan = 0;
    for (const b of this.chassi) {
      const P = this.mundo(b[0], b[1], b[2]); t.amostra(P[0], P[2], s, P[1] + 0.25);
      const topo = s.h + s.m, pm = topo - P[1]; if (pm <= 0) continue;
      const V = this.velEm(P), ph = s.h - P[1]; let fy = 0, at = 0;
      if (ph > 0) { fy += lim(52000 * ph - 1900 * V[1], 0, 60000); at = e.atrito; if (V[1] < -1.2) this.batida = Math.max(this.batida, -V[1]); }
      const lama = Math.min(pm, s.m); fy += Math.max(0, 6500 * lama * (1.25 - s.w * 0.5) - 260 * V[1]); 
      const vh = Math.hypot(V[0], V[2]), k = vh > 0.01 ? Math.min(1, vh / 0.25) / vh : 0;
      const arr = at * fy + lama * e.massa * (0.9 + e.atrito) * (1 + vh * 0.25);
      this.forca(P, -V[0] * k * arr, fy, -V[2] * k * arr);
      if (b[3] && fy > 0) pan += fy;
    }
    for (let k = 0; k < 2; k++) {
      const A = this.rodas[k * 2], B = this.rodas[k * 2 + 1], y = !k && e.ifs ? e.raio + e.alto - this.cg - e.bolaD : -(this.solta - (A.comp + B.comp) / 2) - (k ? e.bolaT : e.bolaD), P = this.mundo(0.14, y, A.z); t.amostra(P[0], P[2], s, P[1] + 0.3);
      const ph = s.h - P[1], pm = s.h + s.m - P[1]; if (pm <= 0) continue; const V = this.velEm(P), vh = Math.hypot(V[0], V[2]), q = vh > 0.01 ? Math.min(1, vh / 0.25) / vh : 0;
      const fy = ph > 0 ? lim(38000 * ph - 1500 * V[1], 0, 26000) : 0, arr = fy * 0.55 + Math.min(pm, s.m) * e.massa * 0.9; this.forca(P, -V[0] * q * arr, fy, -V[2] * q * arr); pan += fy * 0.6;
    }
    this.pancou += (lim(pan / (e.massa * G) * 1.6, 0, 1) - this.pancou) * Math.min(1, dt * 6);

    // água
    const nv = t.nivelAgua(p[0], p[2]); this.agua = 0;
    if (nv > -1e6) {
      for (const b of this.chassi) if (b[3]) {
        const P = this.mundo(b[0], b[1], b[2]), d = lim(nv - P[1], 0, 0.9); if (!d) continue;
        const V = this.velEm(P); this.forca(P, -V[0] * d * 190, 1100 * d - V[1] * 120 * d, -V[2] * d * 190);
        this.agua = Math.max(this.agua, d);
      }
      for (const r of this.rodas) if (r.chao) this.agua = Math.max(this.agua, 0.01 + lim(nv - r.py, 0, 1) * 0.3);
      const boca = this.mundo(0, e.boca - this.cg, e.comp * 0.28)[1];
      this.afogando = lim(this.afogando + (nv > boca ? dt : -dt * 0.6), 0, 2.5);
      if (this.afogando > 1.2) this.motor = 0; else if (this.afogando < 0.05) this.motor = 1;
    } else { this.afogando = Math.max(0, this.afogando - dt); if (!this.afogando) this.motor = 1; }

    // árvores
    for (const a of t.arvores) {
      if (a.z < p[2] - 4) continue; if (a.z > p[2] + 4) break;
      const dx = a.x - p[0], dz = a.z - p[2], nz = Math.hypot(Z[0], Z[2]) || 1, zx = Z[0] / nz, zz = Z[2] / nz;
      const lz = dx * zx + dz * zz, lx = dx * zz - dz * zx, mx = e.larg / 2, mz = e.comp / 2;
      const cx = lim(lx, -mx, mx), cz = lim(lz, -mz, mz); let ex = lx - cx, ez = lz - cz, d = Math.hypot(ex, ez), pen;
      if (d > a.r) continue;
      if (d < 1e-4) { if (mx - Math.abs(lx) < mz - Math.abs(lz)) { ex = Math.sign(lx); ez = 0; pen = a.r + mx - Math.abs(lx); } else { ex = 0; ez = Math.sign(lz); pen = a.r + mz - Math.abs(lz); } }
      else { ex /= d; ez /= d; pen = a.r - d; }
      const wx = ex * zz + ez * zx, wz = -ex * zx + ez * zz, P = [p[0] + cx * zz + cz * zx, p[1] - 0.15, p[2] - cx * zx + cz * zz], V = this.velEm(P);
      const vn = V[0] * wx + V[2] * wz, f = lim(70000 * pen + 4000 * vn, 0, 90000);
      this.forca(P, -wx * f, 0, -wz * f); if (vn > 0.8) this.batida = Math.max(this.batida, vn);
    }

    // guincho
    if (this.guincho) {
      const g = this.guincho, P = this.mundo(0, -0.1, e.comp / 2 + 0.1);
      const dx = g.A[0] - P[0], dy = g.A[1] - P[1], dz = g.A[2] - P[2], d = Math.hypot(dx, dy, dz);
      if (d < 2.6) this.guincho = null;
      else {
        g.L = Math.max(d - 0.35, Math.min(d, g.L - e.guincho.vel * 1.5 * dt));
        const V = this.velEm(P), vn = (V[0] * dx + V[1] * dy + V[2] * dz) / d;
        const f = g.tensao = lim((d - g.L) * e.massa * 38 - vn * e.massa * 1.2, 0, Math.min(e.guincho.forca, e.massa * 13));
        this.forca(P, dx / d * f, dy / d * f, dz / d * f);
      }
    }

    // integra
    const im = 1 / e.massa; for (let k = 0; k < 3; k++) v[k] += F[k] * im * dt;
    const tx = (T[0] * X[0] + T[1] * X[1] + T[2] * X[2]) / this.Ix, ty = (T[0] * Y[0] + T[1] * Y[1] + T[2] * Y[2]) / this.Iy, tz = (T[0] * Z[0] + T[1] * Z[1] + T[2] * Z[2]) / this.Iz;
    const am = 1 - 0.7 * dt; for (let k = 0; k < 3; k++) o[k] = lim((o[k] + (X[k] * tx + Y[k] * ty + Z[k] * tz) * dt) * am, -7, 7);
    // parado é parado: segura o jipe em ladeira sem gás
    if (parado && encosta >= 3 && !this.guincho && Math.hypot(v[0], v[1], v[2]) < 0.22 && Y[1] > 0.8) for (let k = 0; k < 3; k++) { v[k] *= 1 - 9 * dt; o[k] *= 1 - 9 * dt; }
    for (let k = 0; k < 3; k++) p[k] += v[k] * dt;
    const q = this.q, [x, y, z, w] = q, h = dt / 2;
    q[0] += h * (o[0] * w + o[1] * z - o[2] * y); q[1] += h * (o[1] * w + o[2] * x - o[0] * z); q[2] += h * (o[2] * w + o[0] * y - o[1] * x); q[3] += h * (-o[0] * x - o[1] * y - o[2] * z);
    const nq = 1 / Math.hypot(...q); for (let k = 0; k < 4; k++) q[k] *= nq;
  }
}
