// Física do jipe: corpo rígido com as rodas em mola, atrito por roda e afundamento no barro. Dois eixos, ou quatro nos 8x8 (e.eixos = z de cada eixo).
// Eixos do carro: +z frente, +y cima, +x esquerda. Sem dependência de desenho.
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const ARR = 5.2; // quanto o barro segura a roda: é o botão geral de dificuldade
const ARA = 230; // barro empurrado pela frente da roda: cresce com o quadrado da velocidade, então entrar voando não atravessa
export const PRESSOES = [32, 18, 10]; // libras: asfalto, trilha, barro extremo (10 só é seguro com beadlock)
const LIMPA = 9; // m/s de banda de rodagem para o pneu jogar o barro fora
const CUBO = 3; // barro acima do cubo da roda: o eixo vira arado. É o que faz o pneu grande valer no atoleiro fundo
const CARTER = 1; // idem para o assoalho batendo na pedra
const BATE = 1.8; // bater a roda de frente em pedra ou degrau acima de 3 m/s: o que entorta suspensão, direção e manga de eixo
const BOIA = 0.35; // m/s: quanto a roda consegue subir de volta para cima da lama funda enquanto anda
const SURRA = 0.2; // quanto cada pancada em velocidade cansa a suspensão
const ARRANCA = 0.75; // caminhão na areia sai na marcha mais alta que ainda puxa isto do peso
const TROCA = 0.55; // segundos sem força em cada troca de marcha do caminhão
const TOMBA = 0.44; // seno da inclinação (26 graus) em que o barranco começa a ceder debaixo da roda de cima
const PEDRA = 1.15; // altura da pedra solta, em vezes o tamanho dela
const TRILHO = 0.6; // no 8x8 só o primeiro eixo abre barro novo: os outros três rodam no sulco dele e fazem menos força
const PISADA = 0.35; // quanto do peso acima do de um jipe ainda afunda na areia
const G = 9.81, NS = 7, RAD = 60 / (2 * Math.PI);
const DS = [], RS = []; for (let k = 0; k < NS; k++) { const d = (k / (NS - 1) * 2 - 1) * 0.92; DS.push(d); RS.push(Math.sqrt(1 - d * d)); }

export class Jipe {
  constructor(esp, terreno) {
    this.e = esp; this.t = terreno;
    const m = esp.massa, L = esp.comp, B = esp.larg;
    const zs = esp.eixos || [esp.entre / 2, -esp.entre / 2], nr = this.nr = zs.length * 2; this.ne = zs.length; this.m4 = m * 4 / nr; // m4: o peso que uma roda carrega, contado como se fossem quatro
    const zt = zs.length > 2 ? (zs.at(-1) + zs.at(-2)) / 2 : zs[1]; this.volta = zs[0] - zt; // o 8x8 gira em torno do meio dos dois eixos de trás
    this.alcance = zs.length > 2 ? L / 2 + 1.5 : 4;
    this.Ix = m * (L * L + 1.1) / 12 * 1.05; this.Iy = m * (L * L + B * B) / 12; this.Iz = m * (B * B + 1.3) / 12 * 1.15;
    { const c = m * G / nr / 2900 * 0.21 / esp.pn.larg * 0.4 / esp.raio; this.pisada = c > 1.75 ? (1.75 + (c - 1.75) * PISADA) / c : 1; } // na areia o pneu grande espalha a carga: o dobro do peso não afunda o dobro
    this.dy = esp.dy || 0; this.cg = esp.cg ?? 0.76 + (esp.raio0 - 0.39) + this.dy * 0.9; this.ferro = esp.cam || esp.gr ? m / 2200 : 1; // altura do centro de massa em relação ao chão
    this.p = [0, 0, 0]; this.q = [0, 0, 0, 1]; this.v = [0, 0, 0]; this.o = [0, 0, 0];
    this.X = [1, 0, 0]; this.Y = [0, 1, 0]; this.Z = [0, 0, 1];
    this.F = [0, 0, 0]; this.T = [0, 0, 0];
    const peso = m * G / nr; this.peso = peso;
    // em repouso a mola cede peso/mola; o cubo fica na altura do raio
    this.solta = this.cg - esp.raio + (esp.folga0 ?? peso / esp.mola); // comprimento com a roda pendurada. Carregado (folga0 = a folga vazio) o carro assenta
    this.rodas = zs.flatMap((z, i) => [[1, z, i], [-1, z, i]]).map(([sx, z, i]) => ({
      x: sx * esp.bitola / 2, z, eixo: i, frente: z > 0, esterca: i ? (z - zt) / (zs[0] - zt) : 1, w: 0, giro: 0, bal: 0, dbal: 0, comp: 0, afunda: 0, cedeu: 0, N: 0, desliza: 0, cansa: 0, quebrou: false, agarra: 0, carga: 0, chao: false, barro: 0, fora: '', talao: 0, corte: 0, calor: 0, d0: 0, px: 0, py: 0, pz: 0, fundo: 0,
    }));
    this.chassi = [];
    const by = -(this.cg - esp.livre), hx = B / 2 - 0.12, hz = L / 2;
    for (const z of [-0.8, 0, 0.8]) for (const x of [-1, 1].map(q => q * (esp.cam ? 0.48 : hx * 0.75))) this.chassi.push([x, by + (Math.abs(z) > 0.5 ? 0.05 : 0), z * esp.entre / 2, 1]);
    const q = by + 0.2 + (esp.quina || 0), sb = this.dy - (this.cg - 0.76 - (esp.raio0 - 0.39)), at = (esp.teto || 0); // teto: quanto a cabine passa da altura de um jipe
    for (const x of [-hx, hx]) { this.chassi.push([x, q, hz, 0], [x, q, -hz, 0], [x * 0.8, 1.0 + sb + at, -0.6, 0], [x * 0.8, 0.95 + sb + at, 0.35, 0], [x, 0.38 + sb, hz * 0.8, 0]); }
    this.g = 1; this.giro = esp.curva.lenta; this.troca = 0; this.espera = 0; this.manual = false; this.trava = false; this.acel = 0; this.temp = 82; this.turbo = 0; this.junta = 0; this.fritou = 0; this.quebras = []; this.mv = 0;
    this.vira = 0; this.marcha = 'alta'; this.libras = PRESSOES[0]; this.bat = 1; this.semBat = false; this.egt = 250; this.molhou = 0; this.calco = false; this.pneus = []; this.freioMao = false;
    this.guincho = null; this.motor = 1; this.afogando = 0; this.rpm = 0.2; this.pancou = 0; this.agua = 0; this.batida = 0;
    this.sons = { batente: 0, estica: 0, mola: 0, chao: 0, lama: 0, diff: 0, casca: 0, raspa: 0 }; // força de cada pancada desde a última vez que o som olhou (0 a 1)
    this.uso = { m: 0, pat: 0, emb: 0, fre: 0, lama: 0, sur: 0 }; // o que se gastou nesta trilha: metros, patinada, embreagem, freio, segundos no barro e na água, pancada (desgaste.js)
    this.torta = 0; this.furouRad = this.furouOleo = false; this.amassou = this.raspou = 0; this.dano = [0, 0]; this.cedeu = [0, 0]; this.caiu = null; this.s = {}; this.s2 = {};
  }

  poe(z, recuo = 0) {
    const t = this.t, x = t.centro(z), dx = t.centro(z + 1.5) - t.centro(z - 1.5), a = Math.atan2(dx, 3);
    let y = -1e9; for (const [ox, oz] of [[0, 0], [.7, 1], [-.7, 1], [.7, -1], [-.7, -1]]) y = Math.max(y, t.altura(x + ox, z + oz));
    this.p = [x, y + this.cg + 0.12, z]; this.q = [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
    if (this.ne > 2) { // comprido demais para largar no nível: já desce inclinado como o chão
      const sa = Math.sin(a), ca = Math.cos(a), h = this.rodas.map(r => t.altura(x + ca * r.x + sa * r.z, z - sa * r.x + ca * r.z)); let n = 0, d = 0; const m = h.reduce((q, v) => q + v, 0) / h.length; this.rodas.forEach((r, i) => { n += r.z * (h[i] - m); d += r.z * r.z; });
      const k = n / d, f = -Math.atan(k) / 2; y = Math.max(...this.rodas.map((r, i) => h[i] - k * r.z)); this.p[1] = y + this.cg + 0.12; this.q = [Math.cos(a / 2) * Math.sin(f), Math.sin(a / 2) * Math.cos(f), -Math.sin(a / 2) * Math.sin(f), Math.cos(a / 2) * Math.cos(f)];
    }
    this.v = [0, 0, 0]; this.o = [0, 0, 0]; this.guincho = null; this.motor = 1; this.afogando = 0; this.vira = 0;
    this.g = this.saida; this.troca = 0; this.acel = 0;
    for (const r of this.rodas) { r.w = 0; r.bal = r.dbal = 0; r.comp = 0; r.afunda = 0; r.esb = r.lt = 0; r.bruto = undefined; }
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
  // marcha de sair: na reduzida muito curta (e em caminhão de cascata) o piloto pula as primeiras
  get saida() { if (this.marcha !== 'baixa') return 1; if (!this.e.cam && !this.e.gr) return this.reducao(0) > 48 ? 2 : 1; let k = 0; if (this.t.fofa) { const cv = this.e.curva; k = this.e.marchas.length - 1; while (k > 0 && cv.T(cv.rkg) * this.reducao(k) * 0.76 / this.e.raio < this.e.massa * ARRANCA) k--; return k + 1; } while (k < this.e.marchas.length - 1 && this.reducao(k) > 82 * Math.max(1, this.e.raio / 0.61)) k++; return k + 1; }
  arrumaPneu() { for (const r of this.rodas) { r.fora = ''; r.talao = r.corte = r.calor = 0; } this.pneus = []; }
  get pneuFora() { return this.rodas.some(r => r.fora); }
  conserta() { this.arrumaPneu(); this.calco = false; this.molhou = 0; this.egt = Math.min(this.egt, 400); this.bat = Math.max(this.bat, 0.5); this.semBat = false; this.quebras = []; this.torta = 0; this.furouRad = this.furouOleo = false; this.amassou = this.raspou = 0; this.dano = [0, 0]; this.cedeu = [0, 0]; this.caiu = null; this.junta = 0; this.fritou = 0; this.temp = Math.min(this.temp, 88); for (const r of this.rodas) { r.quebrou = false; r.cansa = 0; } }
  // estrago que segue de uma trilha para a outra (encontro.js)
  estrago() { const { quebras, torta, furouRad, furouOleo, amassou, raspou, dano, cedeu, junta, fritou } = this; return structuredClone({ quebras, torta, furouRad, furouOleo, amassou, raspou, dano, cedeu, junta, fritou, rodas: this.rodas.map(r => [r.quebrou, r.cansa]) }); }
  leva(s) { const { rodas, ...o } = structuredClone(s); Object.assign(this, o); this.rodas.forEach((r, i) => { [r.quebrou, r.cansa] = rodas[i] || [false, 0]; }); }
  // remendo de beira de estrada: anda de novo, mas só o motor e o pneu voltam; o resto fica quebrado
  remenda() { const s = this.estrago(); this.conserta(); Object.assign(s, { furouRad: false, furouOleo: false, junta: 0, dano: s.dano.map(v => v * 0.6) }); this.leva(s); }
  // troca na mão: vale também no meio de outra troca (dois toques seguidos pulam uma marcha). Devolve se trocou
  sobe() { return this.g > 0 && this.g < this.e.marchas.length && this.naMao(this.g + 1); }
  desce() { return this.g > 1 && this.naMao(this.g - 1); }
  naMao(g) { const t = this.e.cam || this.e.gr ? 0.75 : 0.5, q = this.troca; this.engrena(g); this.troca = q > 0 ? Math.max(q, 0.25) : t; return true; }
  engrena(g) { this.g = g; this.troca = 0.9; this.espera = 1.4; }
  get frente() { const { v, Z } = this; return v[0] * Z[0] + v[1] * Z[1] + v[2] * Z[2]; }
  get capotado() { return this.Y[1] < 0.35; }

  // árvore mais jeitosa na frente do para-choque
  achaArvore(alcance = 30, tras = false) {
    const s = tras ? -1 : 1, P = this.mundo(0, 0, s * this.e.comp / 2); let melhor = null, nota = 0;
    const n = Math.hypot(this.Z[0], this.Z[2]) || 1, fx = s * this.Z[0] / n, fz = s * this.Z[2] / n;
    for (const a of this.t.arvores) {
      if (a.z < P[2] - alcance || a.z > P[2] + alcance || a.tipo === 'xaxim') continue;
      const dx = a.x - P[0], dz = a.z - P[2], d = Math.hypot(dx, dz); if (d < 4 || d > alcance) continue;
      const cos = (dx * fx + dz * fz) / d; if (cos < 0.6) continue;
      if (Math.abs(a.u) > 9) continue;
      const q = (cos - 0.5) * 2 * (0.4 + Math.min(d, 20) / 20); if (q > nota) { nota = q; melhor = a; }
    }
    return melhor;
  }
  engata(tras = false) {
    if (!(tras ? this.e.guinchoT : this.e.guincho).forca) return 0;
    if (this.guincho && !!this.guincho.tras !== tras) this.guincho = null; // um de cada vez
    if (this.guincho) { if (this.e.patesca && !this.guincho.dupla) { this.guincho.dupla = true; return 'dupla'; } this.guincho = null; return false; }
    const a = this.achaArvore(30, tras); if (!a) return null;
    const P = this.mundo(0, -0.1, (this.e.comp / 2 + 0.1) * (tras ? -1 : 1)), A = [a.x, a.y + 0.9, a.z];
    this.guincho = { A, L: Math.hypot(A[0] - P[0], A[1] - P[1], A[2] - P[2]) + 0.05, tensao: 0, raio: a.r * 1.12, tras }; return true;
  }

  // uma prancha de desatolar na frente de cada roda; devolve onde ficaram
  poePranchas(re = false) {
    const n = Math.hypot(this.Z[0], this.Z[2]) || 1, s = re ? -1 : 1, fx = this.Z[0] / n * s, fz = this.Z[2] / n * s;
    const L = this.rodas.map(r => { const x = r.px + fx * 0.6, z = r.pz + fz * 0.6, y0 = r.py - 0.02; return { x, z, fx, fz, k: 0, y0, y1: Math.min(y0 + 0.2, this.t.altura(x + fx * 0.62, z + fz * 0.62) - 0.02) }; }); // rampa do fundo do buraco até a tona
    for (const q of L) this.t.abre(q); return this.t.tapetes = L;
  }
  // Hi-Lift: ergue e calça as quatro rodas
  calca() { for (const r of this.rodas) { if (r.chao) this.t.calca(r.px, r.pz); r.afunda = 0; r.w = 0; } this.p[1] += 0.25; this.v = [0, 0, 0]; this.o = [0, 0, 0]; }

  // c: { gas 0..1, re 0..1, vira -1..1 (positivo = esquerda), mao }
  anda(dt, c) {
    const n = Math.max(1, Math.ceil(dt / 0.005));
    this.batida = 0; for (const t of this.t.tapetes) t.k = Math.min(1, t.k + dt * 1.2); // a prancha entra aos poucos, sem coice
    for (let k = 0; k < n; k++) this.#passo(dt / n, c);
  }

  // Pancada com o carro andando cansa amortecedor, mola e direção, nessa ordem; devagar a mesma pedra não faz mal
  #surra(r, k, seco) { // seco = batida de frente: o amortecedor ajuda menos, e a trilha de entrada perdoa mais
    const ei = r.frente ? 0 : 1, D = this.dano; if (this.ne > 2) k *= 2 / this.ne; this.uso.sur += k; if ((D[ei] += seco ? k * BATE * (this.t.def.preparo || this.t.def.monstro ? 1 : 0.6) / Math.sqrt(this.e.aguenta || 1) : k * SURRA / (this.e.aguenta || 1)) < this.cedeu[ei] + 1) return; const n = ++this.cedeu[ei], lado = ei ? 'traseir' : 'dianteir';
    if (n === 1) this.quebras.push(`o ${this.e.gaiola ? 'coilover' : 'amortecedor'} ${lado}o`); else if (n === 2) this.quebras.push(this.e.gaiola ? `o braço da suspensão ${lado}a: soltou o terminal` : this.e.ifs && !ei ? 'a mola dianteira' : `o feixe de molas ${lado}o`); else if (n === 3 && !ei) { this.torta = r.x > 0 ? 0.3 : -0.3; this.quebras.push('a barra de direção: entortou e o jipe puxa de lado'); }
    else if (n === 4 && !this.caiu) { this.caiu = r; this.quebras.push(`a ponta de eixo: a roda ${lado}a arrancou e o jipe não anda mais`); }
  }
  #passo(dt, c) {
    const { e, t, F, T, X, Y, Z, p, v, o, s, s2 } = this;
    this.eixos();
    F[0] = 0; F[1] = -e.massa * G; F[2] = 0; T[0] = T[1] = T[2] = 0; if (e.peso) { const d = (2 * e.peso - 1) * e.entre / 2 * e.massa * G; T[0] += this.Z[2] * d; T[2] -= this.Z[0] * d; } // motor atrás: o peso puxa para o lado dele
    const vf = this.frente, baixa = this.marcha === 'baixa', mur = lim((32 - this.libras) / 22, 0, 1); // mur: 0 = cheio, 1 = 10 libras
    const maxV = lim(0.62 - Math.abs(vf) * 0.03, 0.2, 0.62);
    this.vira += lim((c.vira + this.torta * Math.min(1, Math.abs(vf) / 3)) * maxV * (e.esterco || 1) * (this.torta ? 0.75 : 1) - this.vira, -2.2 * dt, 2.2 * dt);

    // pedal: gás para frente; o outro freia e, parado, engata a ré
    let gas = c.gas, freio = 0;
    this.cortando = !!e.corta && Math.abs(c.vira) > 0.85 && Math.abs(vf) < 4 && c.gas > 0.1 && this.g > 0; // freio direcional: trava a roda de trás do lado de dentro
    if (c.re > 0.05) { if (vf > 0.6 && this.g > 0) { freio = c.re; gas = 0; } else { gas = c.re * 0.8; if (this.g > 0) this.engrena(-1); } }
    else if (c.gas > 0.05 && this.g < 0) { if (vf < -0.6) { freio = c.gas; gas = 0; } else this.engrena(this.saida); }
    this.freando = freio; // acende a luz de freio
    const parado = c.gas < 0.05 && c.re < 0.05 && !c.livre, cv = e.curva;
    this.acel += lim(gas - this.acel, -6 * dt, (cv.M.elet ? e.pedal : 1.4) * dt); // o pé e o motor não respondem na hora
    this.troca = Math.max(0, this.troca - dt); this.espera = Math.max(0, this.espera - dt);

    // giro do motor preso às rodas; abaixo da lenta a embreagem escorrega
    const nr = this.nr, m4 = this.m4, nt = e.so2 ? 2 : nr; let wm = 0; for (const r of this.rodas) if (!e.so2 || !r.frente) wm += r.w / nt; // rodas que puxam: no 4x2 só as de trás
    const sinal = this.g < 0 ? -1 : 1; let red = this.reducao(this.g < 0 ? -1 : this.g - 1), preso = wm * sinal * red * RAD;
    const arranca = cv.lenta + (Math.max(cv.lenta * 1.15, cv.rkg * 0.62, cv.acorda) - cv.lenta) * this.acel, neutro = this.solto || c.gas > 0.05 && Math.abs(vf) < 1 && (c.mao || (this.guincho && this.semBat)), engatado = this.troca <= 0 && !neutro;
    let alvo = engatado ? Math.max(preso, arranca) : neutro ? cv.lenta + (cv.corte * 0.75 - cv.lenta) * this.acel : cv.lenta + (this.giro - cv.lenta) * 0.9;
    this.giro += (lim(alvo, cv.lenta * 0.9, cv.corte * 1.04) - this.giro) * Math.min(1, dt * (engatado ? 18 : 5)); if (!this.motor) this.giro *= 1 - 3 * dt;
    // câmbio automático na cabeça do piloto (ou manual)
    if (!this.manual && engatado && this.g > 0 && !this.espera) {
      const n = e.marchas.length, sobeEm = (cv.rkg + (cv.rcv - cv.rkg) * (0.25 + 0.7 * this.acel)), queda = this.g < n ? preso * e.marchas[this.g] / e.marchas[this.g - 1] : 0;
      const forca = this.g < n && this.acel > 0.5 && (this.patina > 1.8 || this.rodas.some(r => r.fundo > 0.12)); // no barro não se troca marcha à toa
      // na ladeira só sobe marcha se a próxima ainda vencer o morro; senão fica trocando e desce de ré (na areia marcha curta só cava: lá vale o embalo)
      const cai = queda * (1 - G * Z[1] * 0.7 / Math.max(vf, 0.1)); // giro depois da troca, já com a velocidade que o morro come
      const segura = Z[1] < 0.08 || t.fofa || (cai > Math.max(cv.acorda, cv.lenta * 1.5) && cv.T(cai) * this.acel * this.reducao(this.g) * 0.76 / e.raio > e.massa * (Z[1] + 0.06) * 1.1);
      // caminhão na areia: a troca demora e o peso para na hora; só sobe se sobrar embalo e se a próxima marcha vencer a areia
      let areia = true; if (t.fofa && (e.cam || e.gr) && this.g < n) { const f = this.rodas.reduce((q, r) => q + r.fundo, 0) / nr, seg = Math.min(0.62, f * 2.3) * 0.85 + 0.05 + Z[1], c = queda * (1 - G * seg * TROCA / Math.max(vf, 0.3)); areia = f < 0.02 || (c > Math.max(cv.lenta * 1.4, cv.acorda * 0.9) && cv.T(c) * 0.85 * this.acel * this.reducao(this.g) * 0.76 / e.raio > e.massa * seg); }
      if (this.g < n && segura && areia && !((e.cam || e.gr) && forca && queda * (1 - G * 0.12 / Math.max(vf, 0.3)) < cv.lenta * 1.5) && preso > (forca ? cv.corte * 0.97 : sobeEm) && queda > cv.lenta * 1.35) this.engrena(this.g + 1);
      else if (t.fofa && (e.cam || e.gr) && this.g < this.saida) this.engrena(this.saida);
      else if (this.g > (t.fofa && (e.cam || e.gr) ? this.saida : 1) && preso < Math.max(cv.lenta * 1.25, cv.rkg * (0.42 + 0.22 * this.acel), cv.acorda * (0.55 + 0.35 * this.acel)) && !(this.g > 1 && this.g === this.saida && preso > cv.lenta * 0.9)) { let k = this.g - 1; if (Z[1] > 0.3 && this.rodas.filter(r => r.pedra).length > 2) while (k > 1 && preso * e.marchas[k - 1] / e.marchas[this.g - 1] < cv.rkg * 0.9) k--; this.engrena(k); } // rampa de pedra em pé: vai direto para a marcha que puxa, senão volta de ré
    }
    // torque na roda
    const tb = cv.bar ? cv.pressao(this.giro) * (0.25 + 0.75 * this.acel) : 0; this.turbo += (tb - this.turbo) * Math.min(1, dt * (cv.kit ? 2.6 : 4.5) * e.turboRapido);
    let kg = cv.T(this.giro); if (cv.bar) { const cheio = cv.pressao(this.giro); if (cheio > 0.05) kg *= (1 + 0.7 * Math.min(this.turbo, cheio)) / (1 + 0.7 * cheio); }
    const doente = (e.cansado || 1) * (this.junta >= 1 ? 0.45 : 1) * (this.furouOleo ? 0.6 : 1) * (this.temp > 108 ? lim(1 - (this.temp - 108) / 30, 0.35, 1) : 1);
    kg *= this.acel * doente * this.motor * (neutro ? 0 : 1);
    // embreagem: patina acima do que segura e esquenta sempre que o motor gira solto da roda
    // no automático quem escorrega é o conversor: multiplica a força na arrancada e só esquenta o óleo
    if (e.auto && engatado && this.giro > 200) { const s = lim(1 - Math.max(0, preso) / this.giro, 0, 1); kg *= 1 + 0.75 * Math.max(0, s - 0.12); }
    const seg = e.segEmb * (1 - 0.35 * this.fritou), patinaEmb = engatado && !e.auto ? Math.max(0, this.giro - Math.max(0, preso)) / RAD * Math.min(kg, seg) * G : 0;
    this.fritou = lim(this.fritou + dt * ((kg > seg ? 0.12 : 0) + patinaEmb / (9000 * e.segEmb) - 0.035), 0, 1); if (kg > seg) kg = seg; if (this.fritou > 0.75) kg *= 1 - (this.fritou - 0.75) * 1.2;
    // gases do escape: bomba aberta sem ar derrete pistão
    if (e.egt) { this.egt += (230 + 540 * e.egt * this.acel * this.motor * lim(0.45 + 0.6 * this.giro / cv.rCvRef, 0, 1) - this.egt) * Math.min(1, dt * 0.16); if (this.egt > 800 && this.junta < 1) { this.junta += dt * (this.egt - 800) * 0.0006; if (this.junta >= 1) this.quebras.push('pistão, derretido pelo escape quente'); } }
    if (kg > cv.limite && this.junta < 1) { this.junta += dt * (kg / cv.limite - 1) * 0.35; if (this.junta >= 1) this.quebras.push('junta do cabeçote'); }
    const cx = kg / e.segCambio; if (cx > 1.05 && !this.semCambio) { this.cansaCx = (this.cansaCx || 0) + dt * (cx - 1.05) * 0.25; if (this.cansaCx > 1) { this.cansaCx = 0; if (e.marchas.length > 1 && this.g > 0) { this.quebras.push('dente da ' + this.g + 'ª marcha'); this.engrena(Math.min(e.marchas.length, this.g + 1)); } } }
    let Tq = engatado && !this.caiu ? sinal * kg * G * red * 0.76 / nt : 0;
    if (engatado && preso > cv.corte) Tq = Math.min(0, Tq);
    // freio motor
    if (engatado && this.acel < 0.05 && Math.abs(wm) > 0.3) Tq -= Math.sign(wm) * cv.M.kgfm * G * (cv.M.comb === 'd' ? 0.2 : 0.13) * lim(preso / cv.rCvRef, 0.2, 1) * red / nt;
    this.rpm = this.motor ? lim(this.giro / cv.corte, 0, 1.05) : 0;
    // temperatura: potência esquenta, radiador e vento esfriam; barro no radiador atrapalha
    const pot = kg * this.giro / 716.2, sai = e.frio * (0.55 + Math.min(1, Math.abs(vf) / 9) * 0.6) * (this.agua > 0.1 && !this.furouRad ? 1.5 : 1) * (this.furouRad ? 0.22 : 1) * (e.ic || !cv.bar ? 1 : 0.88), vento = (cv.M.sopro || 0) * lim(this.giro / cv.rCvRef, 0, 1) * (e.seco || !this.furouRad ? 1 : 0.22); // motor de caminhão de trabalho tem ventoinha própria: esfria mesmo parado, no giro
    this.temp += dt * (pot * 0.0175 * (0.6 + 0.4 * 90 / cv.M.cv) + 0.12 - Math.max(0, this.temp - 72) * 0.045 * Math.max(sai, vento));
    let encosta = 0, somaDesl = 0, sobra = 0; // sobra = atrito que as rodas ainda têm para dar, em N
    const inercia = cv.M.comb === 'd' ? 0.5 : 0.22, I = 6 + e.pn.massa * (0.29 + 0.0014 * e.pn.inercia) * e.raio * e.raio * 4 + (engatado ? Math.min(70, inercia * red * red / nt) : 0);
    for (const r of this.rodas) {
      const a = !r.frente ? 0 : r.esterca === 1 ? this.vira : Math.atan(Math.tan(this.vira) * r.esterca), ca = Math.cos(a), sa = Math.sin(a);
      const fx = Z[0] * ca + X[0] * sa, fy = Z[1] * ca + X[1] * sa, fz = Z[2] * ca + X[2] * sa;
      const sol = this.solta - r.bal, hx = p[0] + X[0] * r.x + Z[0] * r.z - Y[0] * sol, hy = p[1] + X[1] * r.x + Z[1] * r.z - Y[1] * sol, hz = p[2] + X[2] * r.x + Z[2] * r.z - Y[2] * sol;
      const nh = Math.hypot(fx, fz) || 1, qx = fx / nh, qz = fz / nh, R = r === this.caiu ? e.raio * 0.72 : r.fora ? e.raio * 0.86 : e.raio, yr = hy + r.comp;
      // topo do contato: várias amostras debaixo do pneu, com média puxada para a mais alta
      let sw = 0, st = 0, sd = 0, max = -1e9; const tops = this.tops || (this.tops = new Float64Array(NS)), chao = this.chaoR || (this.chaoR = new Float64Array(NS));
      for (let k = 0; k < NS; k++) {
        t.amostra(hx + qx * DS[k] * R, hz + qz * DS[k] * R, s, yr);
        chao[k] = s.h; tops[k] = s.h + Math.max(s.m - r.afunda, 0) + RS[k] * R; if (tops[k] > max) max = tops[k];
      }
      for (let k = 0; k < NS; k++) { const g = Math.exp((tops[k] - max) / 0.012); sw += g; st += g * tops[k]; sd += g * DS[k]; }
      // Barranco íngreme ao lado da roda é parede, não rampa. Entrando na diagonal, a subida parece suave na direção em que a roda anda, e o carro escalava 1,5 m de terra em pé.
      // Aqui a roda fica na altura em que estava (esb = quanto do barranco ela não subiu) e quem responde é o empurrão de lado, mais abaixo. Degrau de frente e buraco continuam valendo
      const la = Math.sign(r.x), bruto = st / sw, lt0 = (r.lt || 0) * la, ls = Math.abs(chao[NS - 2] - chao[1]) / (R * (DS[NS - 2] - DS[1])), muro = lim((lt0 - 1.1 * ls - 0.35) / 0.4, 0, 1), sobeu = bruto - (r.bruto ?? bruto); r.bruto = bruto;
      r.esb = r.esb || 0; if (sobeu > 0) r.esb += Math.min(sobeu, 0.2) * muro; else r.esb += sobeu; if (muro < 0.3 && X[1] * la < TOMBA - 0.08) r.esb -= 0.8 * dt; else r.esb -= 0.08 * dt; const enfia = chao[3] + 0.1 * R - bruto + r.esb; if (X[1] * la > TOMBA && r.comp > 0) r.esb += dt * lim((X[1] * la - TOMBA) / 0.12, 0, 1) * 2; if (enfia > 0) r.esb -= Math.min(enfia, 1.2 * dt); r.esb = lim(r.esb, 0, 2); // com o miolo da roda na terra, ela sobe devagar
      const topo = bruto - r.esb, dd = sd / sw;
      const comp0 = r.comp; r.comp = Y[1] > 0.15 ? (topo - hy) / Math.max(0.4, Y[1]) : 0; const cru0 = comp0 > 0 ? r.cru : 0; r.cru = r.comp; // cru = sem o limite do batente: é ele que diz se a mola ainda está fechando
      t.amostra(hx, hz, s, yr);
      const barro = s.m, mole = s.w, m0 = s.m0, tap = s.tap, naPedra = s.p > 0.5 || s.duro; r.pedra = s.p > 0.5;
      r.barro = barro; let Fx = 0, N = 0, vl = 0;
      if (r.comp > 0) {
        const curso = r.frente ? e.cursoD ?? e.curso : e.cursoT ?? e.curso, comp = Math.min(r.comp, curso + 0.12), dc = lim((r.comp - cru0 + r.cedeu + r.dbal) / dt, -3, 3);
        const mola = e.mola * (e.peso ? 2 * (r.frente ? e.peso : 1 - e.peso) : 1) * (this.cedeu[r.frente ? 0 : 1] > 1 ? 0.62 : 1); N = mola * comp + lim(m4 * 2.1 * e.amort * (this.cedeu[r.frente ? 0 : 1] ? 0.35 : 1) * dc, -this.peso * 2.2, this.peso * 2.2) + (comp > curso - 0.06 ? (comp - curso + 0.06) * e.mola * 5 * lim(1 + dc * 1.6, 0.1, 1) : 0); // a borracha do batente come a pancada, não devolve
        if (r.frente ? e.barra : e.irs) N += (e.barra || 9000) * lim(comp - this.rodas[this.rodas.indexOf(r) ^ 1].comp, -0.2, 0.2); // barra estabilizadora
        N = lim(N, 0, this.peso * 5); r.comp = comp;
        const enterra = s.h - (hy + comp - R * 0.35); if (enterra > 0 && !tap) { // terra acima do meio da roda: é parede. O lado do pneu esbarra e escora, em vez de a suspensão erguer o jipe
          const a = 0.18, h = (x, z) => t.amostra(x, z, s2, yr).h, gx = lim((h(hx + a, hz) - h(hx - a, hz)) / a / 2, -9, 9), gz = lim((h(hx, hz + a) - h(hx, hz - a)) / a / 2, -9, 9), gg = Math.hypot(gx, gz);
          if (gg > 0.7) { const ex = -gx / gg, ez = -gz / gg, H = [hx, hy + comp, hz], V = this.velEm(H), vn = V[0] * ex + V[2] * ez, f = lim(140000 * this.ferro * Math.min(enterra / gg, 0.25) * lim((0.7 - vn) / 0.6, 0, 1) - 4000 * vn, 0, this.peso * 4), k = lim(enterra / (R * 0.5), 0, 1) * lim((gg - 0.7) / 0.8, 0, 1); N *= 1 - 0.85 * k; this.forca(H, ex * f, 0, ez * f); } }
         if (N > this.peso * 3 && vf > 5) this.#surra(r, (N / this.peso - 3) * dt * (vf - 5) * (this.t.areia ? 0.35 : 1)); // areia amortece
        const S = this.sons; if (comp > curso - 0.05 && comp0 <= curso - 0.05 && dc > 0.3) S.batente = Math.max(S.batente, lim((dc - 0.2) / 1.8, 0.15, 1)); // fim de curso fechando: a borracha do batente
        else if (dc > 1.1 && r.firme > 0.05) S.mola = Math.max(S.mola, lim((dc - 1) / 1.9, 0.08, 1)); r.firme = (r.firme || 0) + dt; r.ar = 0;
      } else { r.ar = (r.ar || 0) + dt; if (r.ar > 0.07 && r.firme > 0.25) { this.sons.estica = Math.max(this.sons.estica, lim(0.2 + Math.abs(vf) * 0.07, 0, 1)); r.firme = 0; } r.comp = 0; } // roda despencou: amortecedor aberto até o fim
      r.chao = N > 0;
      // tração
      const outra = this.rodas[this.rodas.indexOf(r) ^ 1];
      const bl = r.frente ? e.blD : e.blT, tv = bl.liga && !this.trava ? 0 : bl.trava;
      let Td = 0; if (!(e.so2 && r.frente) && !r.quebrou && !(outra.quebrou && tv < 0.9)) { const lm = outra.agarra * R + 90, ab = lim(Tq, -lm, lm); Td = ab + (Tq - ab) * tv; } // diferencial aberto entrega só o que a roda mais solta segura
      r.w += Td * dt / I;
      const corta = this.cortando && !r.frente && r.x * this.vira > 0 ? 9000 : 0, mao = c.mao && !r.frente ? 1 : 0, bf = corta + Math.max(freio * (e.freia || 1), mao, r === this.caiu ? 1 : 0, parado && Math.abs(vf) < 0.7 ? 1 : 0) * 2600 * this.ferro * Math.max(1, I / 30) + 6;
      const dw = bf * dt / I; r.w = Math.abs(r.w) <= dw ? 0 : r.w - Math.sign(r.w) * dw;
      if (N > 0) {
        encosta++;
        // normal do contato
        t.amostra(hx - qz * -0.18, hz + qx * -0.18, s, yr); const ga = s.h + Math.max(s.m - r.afunda, 0);
        t.amostra(hx + qz * -0.18, hz - qx * -0.18, s2, yr); const gb = s2.h + Math.max(s2.m - r.afunda, 0);
        const lt = r.lt = tap ? 0 : lim((s.h - s2.h) / 0.36, -6, 6), lat = (tap ? 0 : lim((ga - gb) / 0.36, -0.9, 0.9)) + (Math.abs(lt) > 0.9 ? // só terra firme conta como parede; beira de vala na lama ou na areia cede
          (lt - Math.sign(lt) * 0.9) * lim(Math.abs(lt) - 0.9, 0, 1) : 0), sen = lim(dd, -0.9, 0.9), cos = Math.sqrt(1 - sen * sen);
        // (qz, -qx) aponta para a esquerda da roda
        const lx = qz, lz = -qx;
        let nx = -qx * sen + lx * lat, ny = cos, nz = -qz * sen + lz * lat; 
        const nn = Math.hypot(nx, ny, nz); nx /= nn; ny /= nn; nz /= nn;
        if (Math.abs(lat) > 0.9) N *= lim(1.345 / Math.hypot(1, lat), 0.12, 1); // barranco em pé: a roda encosta de lado e escora, não é erguida por ele
        const P = [hx + Y[0] * r.comp - nx * R, hy + Y[1] * r.comp - ny * R, hz + Y[2] * r.comp - nz * R], V = this.velEm(P);
        const pino = lim((0.86 - ny) / 0.2, 0, 1); N *= lim(((s.a ? 2.4 : 2.1) - pino - V[0] * nx - V[1] * ny - V[2] * nz) / (1.15 - 0.35 * pino), 0, 1); // a mola não abre mais depressa que o amortecedor deixa: devolve a altura, não atira o jipe
        // degrau quase em pé: roda que já sobe depressa não é chutada para cima; o que sobra de embalo bate na pedra e se perde ali
        const coice = s.a || tap ? 0 : lim((Math.abs(sen) - 0.55) / 0.2, 0, 1) * lim((V[1] - 1.1) / 0.9, 0, 1); if (coice) { N *= 1 - coice * 0.9; const vh = V[0] * qx + V[2] * qz; if (vh * sen > 0) { const f = lim(Math.abs(vh) * 2600 * this.ferro, 0, this.peso * 3) * coice * Math.sign(vh); this.forca([P[0], hy + Y[1] * r.comp, P[2]], -qx * f, 0, -qz * f); } }
        if (barro < 0.12 && !s.a && !tap) { const b = -(V[0] * nx + V[2] * nz) - 3; if (b > 0) this.#surra(r, b * b * dt * Math.sqrt(Math.max(1, e.pn.massa / 30 / this.ferro)), true); } // roda pesada bate com mais força
        const fn = fx * nx + fy * ny + fz * nz; let ax = fx - nx * fn, ay = fy - ny * fn, az = fz - nz * fn; const an = Math.hypot(ax, ay, az) || 1; ax /= an; ay /= an; az /= an;
        const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax;
        vl = V[0] * ax + V[1] * ay + V[2] * az; const vs = V[0] * bx + V[1] * by + V[2] * bz;
        const desl = r.w * R - vl; r.desliza = desl; somaDesl += Math.abs(desl);

        // quanto afunda: peso, moleza, pressão do pneu, patinada; velocidade ajuda a flutuar
        const anda = Math.hypot(V[0], V[2]);
        const flut = 1 / (1 + (Math.min(anda, 7.5) / 6) ** 2 * 0.5), carga = N / 2900 * (1 - 0.7 * mur + 0.19 * mur * mur - (e.pn.diag ? 0.05 * mur : 0)) * 0.21 / e.pn.larg * (0.4 / R);
        // areia não tem fundo: afunda pelo peso em cada palmo de borracha, e roda que patina cava (pneu cravudo cava mais)
        const cavado = Math.max(0, m0 - barro), quer = s.a ? lim(mole * (0.17 * carga * this.pisada * (0.35 + 0.65 * flut) + lim(Math.abs(desl) - 0.8, 0, 5) * 0.085 * (1.75 - e.pn.areia)) - cavado, 0, barro)
          : barro * lim(mole * (0.75 * carga * flut + 0.25) * 1.15 + lim(Math.abs(desl) - 0.8, 0, 7) / 7 * 0.6, 0, 1) * (tap ? 0.12 : 1);
        // sulco cavado fica para trás, mas a roda não: em poço fundo ela segue na mesma altura e empurra o barro novo, em vez de renascer em cima dele
        const poco = s.a || tap ? 0 : lim((m0 - 0.6) / 0.35, 0, 1), piso = poco ? lim(Math.min(r.prof || 0, m0) * poco - BOIA * dt - cavado, 0, barro) : 0; r.afunda = Math.max(r.afunda, piso);
        const af0 = r.afunda; r.afunda += lim(quer - r.afunda, -0.7 * dt, (0.7 + anda * 0.42) * dt); r.afunda = lim(r.afunda, piso, barro);
        r.cedeu = r.afunda - af0; // o chão cedeu: não conta como amortecedor abrindo
        const mexe = Math.abs(r.w * R) + anda; r.prof = m0 - (barro - r.afunda); // altura da roda antes de o barro cavado ir para o lado
        if (!tap && r.afunda > 0.008 && mexe > 0.15) { const dm = r.afunda * Math.min(0.5, dt * (0.8 + mexe * 0.9)); t.cava(P[0], P[2], dm); r.afunda = Math.max(0, r.afunda - dm); }
        const fundo = r.fundo = lim(m0 - (barro - r.afunda), 0, 1.8);

        // aderência
        const liso = lim(mole * 1.1, 0, 1), atola = lim(fundo / 0.3, 0, 1) * mole;
        const pedra = s.p > 0.5 || s.duro; let mu = (0.95 - 0.36 * liso) * (pedra ? 0.88 * e.pn.pedra : e.pn.chao * (1 - liso + liso * e.pn.barro)); mu = mu * (1 - atola) + (0.47 + 0.19 * mur) * e.pn.barro * atola; mu *= 1 - 0.65 * lim((fundo / R - 2.05) / 0.5, 0, 1); // pneu enterrado até o topo não limpa a garra: gira em falso
        { const k = lim((fundo / R - 0.95) / 0.35, 0, 1); if (k) mu *= 1 - k + k * (0.62 + 0.5 * lim(Math.abs(r.w * R) / LIMPA, 0, 1)); } // no barro fundo quem limpa a garra é o giro: motor fraco não segura a roda rodando
        if (s.p < 0 && !tap) mu *= 1 + s.p * (1 - 0.35 * mur); // argila escorrida na ladeira: P negativo diz quanto é sabão
        const seco = 1 - lim(fundo / 0.12, 0, 1); mu *= 1 - 0.5 * seco * lim((Math.abs(lat) - 0.55) / 0.6, 0, 1); if (!pedra) mu *= 1 - 0.35 * seco * lim((Math.abs(sen) - 0.6) / 0.25, 0, 1); // de lado no barranco o pneu raspa e escorrega, não escala
        mu += 0.11 * mur; if (barro < 0.06 && fundo > 0.2) mu += 0.08; // achou o chão firme
        if (s.a) { const f = lim(mole * 1.6, 0, 1); mu = 0.86 * e.pn.chao * (1 - f) + 0.62 * e.pn.areia * f + 0.15 * mur; }
        if (tap) mu = Math.max(mu, 1.05); if (r.fora) mu *= 0.62;
        const queima = Math.abs(desl) > 3.5 ? 0.88 : 1, Nt = s.a ? N : Math.min(N, this.peso * 2.6), maxF = mu * Nt * queima; r.agarra = mu * Nt; // a pancada do fim de curso não vira tração
        Fx = desl * Math.min(9000, 0.8 / (dt * (R * R / I + nr / e.massa)));
        let Fs = -vs * Math.min(9000, 0.5 * e.massa / nr / dt);
        const ld = maxF * (pedra ? 1 : 1 + ((e.pn.lado || 1) - 1) * Math.max(liso, atola)); Fs = lim(Fs, -ld, ld); // garra de lado no barro
        const tot = Math.hypot(Fx, Fs); if (tot > maxF) { Fx *= maxF / tot; Fs *= maxF / tot; }
        r.w -= Fx * R * dt / I; if (parado) sobra += Math.max(0, maxF - tot) + (tap ? 0 : fundo * mole * m4 * ARR * 0.8 * (1 - Math.min(1, anda / 0.35)));
        // pneu: sai da roda se murcho e empurrado de lado, corta na pedra e cozinha em alta murcho
        if (!r.fora) {
          const lado = Math.abs(Fs) / this.peso * (r.frente ? 1 + 0.3 * Math.abs(this.vira) : 1);
          r.talao = e.bead || this.libras >= 15 ? 0 : lim(r.talao + dt * (lado > 0.62 && anda > 0.5 ? (lado - 0.55) * 1.8 : -0.25), 0, 1.01);
          if (naPedra && !tap) r.corte += dt * lim(Math.abs(desl) - 1, 0, 5) * N / this.peso * (1 - e.pn.furo / 100) * (1 + mur * 0.5) * 0.028;
          r.calor = lim(r.calor + dt * (anda > 15 ? (anda - 15) * mur * 0.016 : -0.05), 0, 1.01);
          const q = r.talao > 1 ? 'destalonou' : r.corte > 1 ? 'cortou na pedra' : r.calor > 1 ? 'estourou de rodar murcho' : ''; if (q) { r.fora = q; this.pneus.push(q); }
        }
        r.cansa = Math.max(0, r.cansa - 0.03 * dt); // semieixo cansa quando a roda agarra com força demais
        // junta torta aguenta menos, e a homocinética da frente independente sofre mais; roda pesada que patina e agarra dá pancada (wheel hop)
        const torto = r.frente ? 1 + Math.abs(this.vira) * (e.ifs ? 1.3 : 0.55) : 1, tranco = r.d0 > 2.5 ? e.pn.massa * R * R * lim((r.d0 - Math.abs(desl)) / dt / R, 0, 110) : 0; r.d0 = Math.abs(desl);
        r.carga += ((Math.abs(Fx) * R + tranco) * torto / ((r.frente ? e.capD : e.capT) * 0.34) - r.carga) * Math.min(1, dt * 25);
        if (r.carga > 1 && !r.quebrou && this.acel > 0.2) { r.cansa += (r.carga - 1) * dt * 2.6; if (r.cansa > 1) { r.quebrou = true; this.quebras.push(!r.frente ? 'o semieixo traseiro' : e.ifs ? 'a homocinética dianteira' : 'o semieixo dianteiro'); } }
        // o barro segura a roda
        const arr = s.a ? N * (lim(fundo * 2.3, 0, 0.62) * (0.35 + 0.65 * mole) + 0.035 + 0.02 * mur + (r.fora ? 0.14 : 0)) * Math.min(1, anda / 0.35) : (tap ? 0.2 : 1) * (nr > 4 && r.eixo ? TRILHO : 1) * fundo * mole * (m4 * ARR * (0.8 + e.pn.larg * 0.9) * (R > 0.61 ? 0.61 / R : 1) + anda * 210 + Math.max(0, anda - 4) ** 2 * ARA) * (1 + CUBO * Math.max(0, fundo / R - 1.15)) * Math.min(1, anda / 0.35) + (0.042 + 0.031 * mur + (r.fora ? 0.14 : 0)) * N * Math.min(1, anda), ia = anda > 0.01 ? 1 / anda : 0;
        this.forca(P, nx * N + ax * Fx + bx * Fs - V[0] * ia * arr, ny * N + ay * Fx + by * Fs, nz * N + az * Fx + bz * Fs - V[2] * ia * arr);
        r.px = P[0]; r.py = P[1]; r.pz = P[2];
      } else { r.desliza = 0; r.agarra = 0; r.carga *= 1 - 5 * dt; r.cedeu = 0;
        // descarregou dentro do poço: a roda continua lá embaixo até onde o curso deixa. Lama não é trampolim
        const poco = s.a || tap ? 0 : lim((m0 - 0.6) / 0.35, 0, 1); r.afunda = Math.max(0, r.afunda - dt, poco * lim(Math.min((r.prof || 0) - Math.max(0, m0 - barro), s.h + s.m - (hy - R)), 0, barro)); r.fundo = poco ? lim(m0 - (barro - r.afunda), 0, 1.8) * poco : 0; r.prof = r.fundo; r.w *= 1 - 0.6 * dt; }
      r.N = N; r.giro += r.w * dt;
    }
    // balancim do 8x8: os dois eixos de cada ponta gangorram, e a roda mais carregada sobe enquanto a vizinha desce até o buraco
    if (e.balanca) for (const i of [0, 1, 4, 5]) { const a = this.rodas[i], b = this.rodas[i + 2], M = e.balanca[i >> 2], n = lim(a.bal + lim((a.N - b.N) / this.peso * 0.9, -0.8, 0.8) * dt, -M, M); a.dbal = n - a.bal; b.dbal = -a.dbal; a.bal = n; b.bal = -n; }
    // bloqueios de cada eixo e, com tração em todas, os eixos presos entre si pelo cardã
    const W4 = this.rodas, trava = bl => bl.liga && !this.trava ? 0 : bl.trava, junta = (x, y, k) => { if (k <= 0 || x.quebrou || y.quebrou) return; const md = (x.w + y.w) / 2, q = Math.min(1, dt * 60 * k * k); x.w += (md - x.w) * q; y.w += (md - y.w) * q; };
    for (let i = 0; i < nr; i += 2) junta(W4[i], W4[i + 1], trava(W4[i].frente ? e.blD : e.blT));
    const solto = (x, y) => (x.quebrou || y.quebrou) && trava(x.frente ? e.blD : e.blT) < 0.9;
    if (nr === 4) { const [a1, a2, b1, b2] = W4; if (!e.so2 && !solto(a1, a2) && !solto(b1, b2)) { const d = ((b1.w + b2.w) - (a1.w + a2.w)) / 4 * Math.min(1, dt * 60); a1.w += d; a2.w += d; b1.w -= d; b2.w -= d; } }
    else { let md = 0, n = 0; for (let i = 0; i < nr; i += 2) if (!solto(W4[i], W4[i + 1])) { md += (W4[i].w + W4[i + 1].w) / 2; n++; } // eixo quebrado sai da conta, os outros continuam juntos
      if (n > 1) { md /= n; for (let i = 0; i < nr; i += 2) if (!solto(W4[i], W4[i + 1])) { const d = (md - (W4[i].w + W4[i + 1].w) / 2) * Math.min(1, dt * 60); W4[i].w += d; W4[i + 1].w += d; } } }
    this.patina = somaDesl / nr; { const u = this.uso, V = Math.abs(vf); u.m += V * dt; u.pat += Math.max(0, this.patina - 0.4) * dt; u.emb += patinaEmb / (9000 * e.segEmb) * dt; u.fre += freio * V * dt; if (this.agua > 0.1 || this.rodas[0].fundo > 0.2) u.lama += dt; }

    // assoalho e carroceria no chão
    let pan = 0, rala = 0; const S = this.sons, toca = this.toca || (this.toca = []); let nb = -1;
    for (const b of this.chassi) { nb++;
      const P = this.mundo(b[0], b[1], b[2]); t.amostra(P[0], P[2], s, P[1] + 0.25);
      const topo = s.h + s.m, pm = topo - P[1]; if (pm <= 0) { toca[nb] = 0; continue; }
      const V = this.velEm(P), ph = s.h - P[1]; let fy = 0, at = 0; const era = toca[nb] || 0; toca[nb] = ph > 0 ? 2 : Math.max(1, era);
      if (ph > 0 && era < 2 && Math.hypot(V[0], V[2]) * 0.4 - V[1] > 0.3) S[b[3] ? 'chao' : 'casca'] = Math.max(S[b[3] ? 'chao' : 'casca'], lim((Math.hypot(V[0], V[2]) * 0.25 - V[1]) / 2.2, 0.12, 1)); else if (!era && V[1] < -0.6) S.lama = Math.max(S.lama, lim(-V[1] / 2.5, 0.15, 1));
      if (ph > 0 && s.a !== 1) rala += Math.min(1, Math.hypot(V[0], V[2]) / 1.5) * lim(ph * 30, 0, 1);
      let nx = 0, ny = 1, nz = 0; if (ph > 0) { // empurra na direção do barranco: no chão é para cima, na parede é para longe dela
        const a = 0.16, h = (x, z) => t.amostra(x, z, this.s2, P[1] + 0.25).h, gx = lim((h(P[0] + a, P[2]) - h(P[0] - a, P[2])) / a / 2, -9, 9), gz = lim((h(P[0], P[2] + a) - h(P[0], P[2] - a)) / a / 2, -9, 9); ny = 1 / Math.hypot(1, gx, gz); nx = -gx * ny; nz = -gz * ny; }
      if (ph > 0) { const vn = V[0] * nx + V[1] * ny + V[2] * nz; fy += lim((52000 * Math.min(ph * ny, 0.3) * lim((0.9 - vn) / 0.8, 0, 1) - 1900 * vn) * this.ferro, 0, 40000 * this.ferro); at = e.atrito; if (V[1] < -1.2) this.batida = Math.max(this.batida, -V[1]); if (b[3] && b[2] > 0 && s.a !== 1 && fy > e.massa * 4) { this.raspou += dt * (fy / (e.massa * G)) * Math.max(0, Math.hypot(V[0], V[2]) + Math.max(0, -V[1]) * 2 - 2.5) * CARTER / this.ferro * e.atrito; if (this.raspou > 1 && !this.furouOleo) { this.furouOleo = true; this.quebras.push('o cárter: furou na pedra e vazou óleo'); } } }
      const duro = fy, lama = Math.min(pm, s.m); fy += Math.max(0, (s.a ? 24000 : 6500) * lama * (1.25 - s.w * 0.5) - 260 * V[1]); 
      const vh = Math.hypot(V[0], V[2]), k = vh > 0.01 ? Math.min(1, vh / 0.25) / vh : 0;
      const arr = at * fy + lama * e.massa * ((0.9 + e.atrito) * (1 + vh * 0.25) + (b[2] > 0 && s.a !== 1 ? 0.25 * Math.max(0, vh - 4) ** 2 : 0)); // entrou correndo: a frente vira lâmina de trator
      this.forca(P, duro * nx - V[0] * k * arr, fy - duro * (1 - ny), duro * nz - V[2] * k * arr);
      if (b[3] && fy > 0) pan += fy;
    }
    const fe = 2 / this.ne; for (let k = 0; k < this.ne; k++) {
      const A = this.rodas[k * 2], B = this.rodas[k * 2 + 1], tr = !A.frente, y = (tr ? e.irs : e.ifs) ? e.raio + e.alto - this.cg - (tr ? e.bolaT : e.bolaD) : -(this.solta - (A.comp + B.comp) / 2) - (tr ? e.bolaT : e.bolaD), P = this.mundo(0.14, y, A.z); t.amostra(P[0], P[2], s, P[1] + 0.3);
      const ph = s.h - P[1], pm = s.h + s.m - P[1], era = toca[90 + k]; toca[90 + k] = ph > 0; if (pm <= 0) continue; const V = this.velEm(P), vh = Math.hypot(V[0], V[2]), q = vh > 0.01 ? Math.min(1, vh / 0.25) / vh : 0;
      const fy = ph > 0 ? lim((38000 * Math.min(ph, 0.3) * lim(1.6 - V[1], 0, 1) - 1500 * V[1]) * this.ferro, 0, 26000 * this.ferro) : 0; if (ph > 0) { if (!era) S.diff = Math.max(S.diff, lim((Math.max(0, -V[1]) + vh * 0.35) / 2, 0.15, 1)); rala += Math.min(1, vh / 1.5) * 0.6; } const arr = fy * 0.55 + Math.min(pm, s.m) * e.massa * 0.9 * fe; this.forca(P, -V[0] * q * arr, fy, -V[2] * q * arr); pan += fy * 0.6;
    }
    S.raspa = Math.max(S.raspa, lim(rala, 0, 1));
    this.pancou += (lim(pan / (e.massa * G) * 1.6, 0, 1) - this.pancou) * Math.min(1, dt * 6);

    // água
    const nv = t.nivelAgua(p[0], p[2]); this.agua = 0;
    if (nv > -1e6) {
      for (const b of this.chassi) if (b[3]) {
        const P = this.mundo(b[0], b[1], b[2]), d = lim(nv - P[1], 0, 0.9); if (!d) continue;
        const V = this.velEm(P); this.forca(P, -V[0] * d * 190, 1100 * d - V[1] * 120 * d, -V[2] * d * 190);
        this.agua = Math.max(this.agua, d);
        if (b[2] > 0) { const h = Math.hypot(V[0], V[2]), f = Math.min(e.massa * 9, 480 * e.larg / 2 * d * h * h) / (h || 1); this.forca(P, -V[0] * f, 0, -V[2] * f); }
      }
      let fw = 0; for (const r of this.rodas) if (r.chao) { const d = lim(nv - r.py, 0, 1); this.agua = Math.max(this.agua, 0.01 + d * 0.3); if (r.frente) fw = Math.max(fw, d); const h = Math.hypot(v[0], v[2]), f = Math.min(e.massa * 4, 430 * e.pn.larg * d * h * h) / (h || 1); this.forca([r.px, r.py + d / 2, r.pz], -v[0] * f, 0, -v[2] * f); }
      // entrar correndo joga a onda por cima do capô: molha a ignição, e a hélice entorta e fura o radiador
      const onda = Math.max(0, Math.abs(vf) - 5) * lim(fw - 0.1, 0, 0.5); if (e.distribuidor) this.molhou = lim(this.molhou + onda * dt * 2.2, 0, 1.3); else this.amassou = this.amassou > 1 ? this.amassou : Math.max(0, this.amassou + dt * (onda * 0.8 - 0.01));
      const alto = h => this.mundo(0, h - this.cg, e.comp * 0.28)[1];
      this.afogando = lim(this.afogando + (nv > alto(e.boca) ? dt : -dt * 0.6), 0, 2.5);
      if (this.afogando > 0.5 && this.motor && !this.calco) { this.calco = true; this.quebras.push('a biela: entrou água na admissão, calço hidráulico'); }
      this.molhou = lim(this.molhou + (e.distribuidor && nv > alto(e.distribuidor) ? dt * 0.7 : -dt * 0.22), 0, 1.3);
    } else { this.afogando = Math.max(0, this.afogando - dt); this.molhou = Math.max(0, this.molhou - dt * 0.22); }
    if (this.calco || this.molhou > 1 || this.seco) this.motor = 0; else if (this.molhou < 0.4) this.motor = 1;

    // árvores
    for (const L of [t.arvores, t.obst]) for (const a of L) { // obst = o que os eventos puseram no caminho
      if (a.z < p[2] - this.alcance || a.dono === this) continue; if (a.z > p[2] + this.alcance) { if (L === t.obst) continue; break; }
      const dx = a.x - p[0], dz = a.z - p[2], nz = Math.hypot(Z[0], Z[2]) || 1, zx = Z[0] / nz, zz = Z[2] / nz;
      const lz = dx * zx + dz * zz, lx = dx * zz - dz * zx, mx = e.larg / 2, mz = e.comp / 2;
      const cx = lim(lx, -mx, mx), cz = lim(lz, -mz, mz); let ex = lx - cx, ez = lz - cz, d = Math.hypot(ex, ez), pen;
      if (d > a.r) continue;
      if (d < 1e-4) { if (mx - Math.abs(lx) < mz - Math.abs(lz)) { ex = Math.sign(lx); ez = 0; pen = a.r + mx - Math.abs(lx); } else { ex = 0; ez = Math.sign(lz); pen = a.r + mz - Math.abs(lz); } }
      else { ex /= d; ez /= d; pen = a.r - d; }
      const wx = ex * zz + ez * zx, wz = -ex * zx + ez * zz, P = [p[0] + cx * zz + cz * zx, p[1] - 0.15, p[2] - cx * zx + cz * zz];
      // pedra tem topo e árvore tem pé: o carro que está por cima da pedra, ou o tronco que nasce acima do teto, não se tocam
      const incl = X[1] * cx + Z[1] * cz, topo = a.tipo === 'matacao' && !a.pilha ? a.y + PEDRA * a.esc : 1e9, alt = lim((topo - (p[1] + incl - (this.cg - e.livre))) / 0.25, 0, 1) * lim((p[1] + incl + 1.1 + (e.teto || 0) - (a.y ?? -1e9)) / 0.25, 0, 1); if (!alt) continue;
      P[1] = Math.min(P[1] + incl * 0.5, topo); const V = this.velEm(P);
      const vn = V[0] * wx + V[2] * wz, f = alt * lim((70000 * Math.min(pen, 0.5) * lim(1 + vn / 0.4, 0, 1) + 8000 * vn) * this.ferro, 0, 70000 * this.ferro); // lata não é mola: segura o carro, mas não o cospe de volta
      const vt = V[0] * wz - V[2] * wx, at = f / Math.max(0.3, Math.hypot(vt, V[1])), ft = vt * at * 0.25; this.forca(P, -wx * f - wz * ft, -V[1] * at * 0.6, -wz * f + wx * ft); // casca raspa: o para-choque não sobe pelo tronco
      if (vn > 0.8) { this.batida = Math.max(this.batida, vn); S.casca = Math.max(S.casca, lim(vn / 4, 0.2, 1)); } if (vn > 3 && Math.abs(cz) > mz * 0.7) this.amassou += dt * f / 9000 * (vn - 3) / (e.aguentaFrente || 1);
    }

    if (this.amassou > 1 && !this.furouRad && !e.seco) { this.furouRad = true; this.quebras.push('o radiador: furou e o motor vai ferver'); }

    // guincho
    const W = this.guincho?.tras ? e.guinchoT : e.guincho, eletrico = W.tipo === 'e', puxa = this.guincho ? (this.guincho.tensao || 0) / (W.forca || 1) : 0;
    this.bat = lim(this.bat + dt * ((this.motor ? 0.004 + 0.03 * lim((this.giro - cv.lenta) / (cv.corte - cv.lenta), 0, 1) : 0) - (this.guincho && eletrico && !this.semBat ? (0.014 + 0.034 * puxa) : 0) / e.carga), 0, 1);
    if (this.bat <= 0.02) this.semBat = true; else if (this.bat > 0.2) this.semBat = false;
    if (this.guincho) {
      const g = this.guincho, P = this.mundo(0, -0.1, (e.comp / 2 + 0.1) * (g.tras ? -1 : 1));
      const dx = g.A[0] - P[0], dy = g.A[1] - P[1], dz = g.A[2] - P[2], d = Math.hypot(dx, dy, dz);
      if (d < 2.6) this.guincho = null;
      else {
        g.L = Math.max(d - 0.35, Math.min(d, g.L - W.vel * 1.5 * dt * (g.dupla ? 0.5 : 1) * ((eletrico ? this.semBat : !this.motor) ? 0 : 1)));
        const V = this.velEm(P), vn = (V[0] * dx + V[1] * dy + V[2] * dz) / d;
        const f = g.tensao = lim((d - g.L) * e.massa * 38 - vn * e.massa * 1.2, 0, (g.dupla ? Math.min(W.forca * 1.9, e.massa * 19) : Math.min(W.forca, e.massa * 13)) * lim((Y[1] - 0.6) / 0.2, 0.15, 1) * lim((1.3 - vn) / 0.7, 0, 1)); // o cabo não puxa mais depressa que o tambor enrola: não chicoteia a frente quando ela solta; tombando de lado, quem está no guincho alivia o cabo
        this.forca(P, dx / d * f, dy / d * f, dz / d * f);
      }
    }

    // integra
    const im = 1 / e.massa; for (let k = 0; k < 3; k++) v[k] += F[k] * im * dt;
    const tx = (T[0] * X[0] + T[1] * X[1] + T[2] * X[2]) / this.Ix, ty = (T[0] * Y[0] + T[1] * Y[1] + T[2] * Y[2]) / this.Iy, tz = (T[0] * Z[0] + T[1] * Z[1] + T[2] * Z[2]) / this.Iz;
    if (encosta || pan > 0 || this.toca.some(q => q)) { // com o carro no chão, atrito e lataria comem o giro que passa do que volante e barranco explicam
      // devagar, o carro só vira o que o volante e o quanto andou explicam: patinando no lugar ele não roda feito pião, e roda enterrada ainda tem parede de lama dos dois lados. Puxado por cabo ou cambão, segue quem puxa
      const vh = Math.hypot(v[0], v[2]), enc = this.rodas.reduce((q, r) => q + lim((r.fundo - 0.04) / 0.14, 0, 1), 0) / nr, corre = t.fofa ? 1 : lim((vh - 0.5) / 0.7, 0, 1), curva = 0.05 - 0.04 * enc + Math.abs(this.frente) * (0.12 - 0.06 * enc + Math.tan(Math.abs(this.vira)) / this.volta) * (this.cortando ? 1.8 : 1), livreY = this.guincho || this.solto ? 0.5 + 0.35 * vh : curva + (0.5 + 0.35 * vh - curva) * corre;
      for (const [E, livre, k] of [[Y, livreY, 7 + (this.guincho || this.solto ? 0 : (12 + 45 * enc) * (1 - corre))], [Z, 1.4, 8], [X, 1.8, 4]]) { const w = o[0] * E[0] + o[1] * E[1] + o[2] * E[2], a = Math.abs(w) - livre; if (a > 0) { const d = Math.sign(w) * a * Math.min(1, k * dt); o[0] -= E[0] * d; o[1] -= E[1] * d; o[2] -= E[2] * d; } }
    }
    const am = 1 - 0.7 * dt; for (let k = 0; k < 3; k++) o[k] = lim((o[k] + (X[k] * tx + Y[k] * ty + Z[k] * tz) * dt) * am, -7, 7);
    // parado é parado: segura o jipe em ladeira sem gás
    if (parado && encosta >= 3 && !this.guincho && Math.hypot(v[0], v[1], v[2]) < 0.22 && Y[1] > 0.8) for (let k = 0; k < 3; k++) { v[k] *= 1 - 9 * dt; o[k] *= 1 - 9 * dt; }
    // e com as rodas travadas o atrito que sobra segura de vez: sem isto o carro escorregava e ia girando devagarinho, para sempre
    this.quieto = parado && encosta >= 2 && !this.guincho && !this.solto && Math.hypot(v[0], v[2]) < 0.35 && Y[1] > 0.8 ? (this.quieto || 0) + dt : 0;
    if (this.quieto > 0.5) { const J = sobra * 0.6 * dt, vh = Math.hypot(v[0], v[2]), w = o[0] * Y[0] + o[1] * Y[1] + o[2] * Y[2]; if (vh > 1e-9) { const f = Math.min(1, J * im / vh); v[0] -= v[0] * f; v[2] -= v[2] * f; } const g = Math.sign(w) * Math.min(Math.abs(w), J * e.entre * 0.5 / this.Iy); for (let k = 0; k < 3; k++) o[k] -= Y[k] * g; }
    for (let k = 0; k < 3; k++) p[k] += v[k] * dt;
    const q = this.q, [x, y, z, w] = q, h = dt / 2;
    q[0] += h * (o[0] * w + o[1] * z - o[2] * y); q[1] += h * (o[1] * w + o[2] * x - o[0] * z); q[2] += h * (o[2] * w + o[0] * y - o[1] * x); q[3] += h * (-o[0] * x - o[1] * y - o[2] * z);
    const nq = 1 / Math.hypot(...q); for (let k = 0; k < 4; k++) q[k] *= nq;
  }
}
