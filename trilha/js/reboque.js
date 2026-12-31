// Puxar quem está atolado: a cinta entre os dois carros, ou o cabo do guincho passado para trás. Sem tela: só física, para dar para testar fora do navegador.
//   e = evento 'atolado' ou 'socorro' (e.j = o carro atolado, com física própria); J = o carro do jogador
//   A lama segura com e.forca (N). Cavar em volta das rodas, dar tranco na cinta e puxar o cabo em pulsos vão soltando (e.solto); forçar errado arrebenta, desarma ou arranca a âncora.
import { puxada, doResgate, guinchoDe } from './servicos.js';
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), G = 9.81;
export const TRANCO = [1.2, 4.2]; // m/s com que a cinta estica: menos não solta nada, mais arrebenta (4 a 15 km/h)
const CAVA = [0.13, 0.21], PAS = 3; // quanto cada cavada solta, e a primeira com prancha debaixo da roda
export const LONGE = 6.5; // m que o atolado precisa andar para estar salvo
const ESQUENTA = { e: 1, h: 0.35, m: 0.2 }; // motor elétrico não aguenta puxar direto
// e.g = socorro pesado: o atolado fecha a estrada, então quem puxa fica atrás dele, de frente, e o caminhão sai de ré
// e.acude = afundado num açude do lado da estrada: sai de frente e de lado, barranco acima, e só no cabo
export const lado = e => e.g ? -1 : 1;
const pesado = e => e.g || e.acude;
const ganchos = (e, J) => [J.mundo(0, -0.15, -lado(e) * (J.e.comp / 2 + 0.05)), e.j.mundo(0, -0.15, lado(e) * (e.j.e.comp / 2 + 0.05))];
export const PERTO = 8.5; // m entre os carros para o cabo ter espaço de trabalhar
export const perto = (e, g) => g ? 9.5 : doResgate(e) === e.guinchoT ? 5 : PERTO; // com guincho atrás sobra cabo solto: dá para parar mais perto
export const vao = (e, J) => lado(e) * (J.p[2] - e.j.p[2]) - J.e.comp / 2 - e.j.e.comp / 2;
export function amarra(e, J, cabo = false) {
  const [A, B] = ganchos(e, J), d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); e.presa = true; e.cabo = cabo; e.L = cabo ? d + 0.05 : Math.max(7, d + 0.15); e.ancora = null; e.talo = e.escorregou = 0; e.frouxa = true;
  if (cabo) { e.arvore = !!J.achaArvore(16, !!e.g); e.ancora = [J.p[0], J.p[2]]; e.segura = e.arvore ? Infinity : J.e.massa * G * 0.95 + (pesado(e) ? 62000 : 9000); } // presa na árvore a frente não sai do lugar; no estepe enterrado, só até certo ponto
}
export const cavadas = e => PAS - (e.cavou || 0);
export function cava(e, prancha) { e.solto = (e.solto || 0) + CAVA[prancha && !e.cavou ? 1 : 0]; e.cavou = (e.cavou || 0) + 1; }
export const andou = e => e.acude ? Math.max(0, e.u9 - e.doMeio()) : lado(e) * (e.j.p[2] - e.z0);
// quanto a lama ainda segura (N): cai com o que já foi solto e com o que ele já andou
export const gruda = e => (e.forca || 0) * Math.max(0.35, 1 - (e.solto || 0)) * lim(1.05 - Math.max(0, andou(e)) * 0.12, 0.3, 1);
export function acerta(e) { const j = e.j; for (const c of e.corpo) { c.x = j.p[0] + j.Z[0] * c.d; c.z = j.p[2] + j.Z[2] * c.d; } }
// gas = o pé do jogador, que no cabo liga o guincho. Devolve { A, B, D, d, F, aviso }; aviso: 'cinta' e 'cabo' arrebentaram, 'ancora' soltou, 'desarme', 'talo', 'escorrega', 'tranco'
export function puxa(e, J, dt, gas = 0) {
  const j = e.j, [A, B] = ganchos(e, J), D = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], d = Math.hypot(...D) || 1, vr = ((J.v[0] - j.v[0]) * D[0] + (J.v[1] - j.v[1]) * D[1] + (J.v[2] - j.v[2]) * D[2]) / d, preso = gruda(e); let F = 0, aviso = ''; e.solto ||= 0; e.calor ||= 0; e.puxoes ||= 0;
  const solta = (k, max) => { const q = Math.min(k, max - e.puxoes); if (q > 0) { e.puxoes += q; e.solto += q; } };
  if (e.cabo) {
    const g = guinchoDe(J.e, e.g), el = g.tipo === 'e', dupla = J.e.patesca, max = puxada(J.e, e.g), liga = gas > 0.15 && !e.desarme && (el ? !J.semBat : J.motor); e.liga = liga;
    e.L = liga ? Math.max(d - 0.3, Math.min(d, e.L - g.vel * 0.7 * dt * (dupla ? 0.5 : 1))) : Math.min(d, e.L + 0.22 * dt); F = max * lim((d - e.L) / 0.3, 0, 1) * lim((1.4 + vr) / 0.7, 0, 1);
    if (F > e.segura) { if (!e.escorregou) aviso = 'escorrega'; F = e.segura; const n = Math.hypot(D[0], D[2]) || 1, s = 0.3 * dt; e.ancora[0] -= D[0] / n * s; e.ancora[1] -= D[2] / n * s; if ((e.escorregou += s) > 1.6) aviso = 'ancora'; } else if (F < e.segura * 0.6) e.escorregou = Math.max(0, e.escorregou - 0.15 * dt); // aliviou, o estepe assenta de novo
    const f = F / max; if (liga) e.calor += dt * (0.02 + 0.085 * f * f) * ESQUENTA[g.tipo]; else e.calor = Math.max(0, e.calor - 0.07 * dt); if (e.calor >= 1) { e.desarme = true; aviso ||= 'desarme'; } else if (e.calor < 0.45) e.desarme = false;
    const t = e.talo; e.talo = f > 0.92 && Math.hypot(...j.v) < 0.05 ? t + dt : Math.max(0, t - dt * 2); if (e.talo > 6.5) aviso = 'cabo'; else if (t <= 3 && e.talo > 3) aviso ||= 'talo';
    if (F > Math.min(preso, max) * 0.8 && e.frouxa) { e.frouxa = false; solta(0.03, e.acude ? 0.07 : e.g ? 0.12 : 0.25); } else if (F < Math.min(preso, max) * 0.35) e.frouxa = true; // cada puxão novo solta um pouco
    if (el && liga) { J.bat = Math.max(0, J.bat - dt * (0.014 + 0.034 * f) / J.e.carga); if (J.bat <= 0.02) J.semBat = true; }
  } else if (d > e.L) {
    F = lim((d - e.L) * 26000 + vr * 2600, 0, Math.min(J.e.massa, j.e.massa) * G * 1.8);
    if (e.frouxa) { e.frouxa = false; if (vr > TRANCO[1]) aviso = 'cinta'; else if (vr > TRANCO[0]) { solta(0.12 * lim(J.e.massa / j.e.massa, 0.2, 1.4) * lim(vr / 3, 0.5, 1), 0.45); aviso = 'tranco'; } }
  } else if (d < e.L - 0.8) e.frouxa = true;
  if (aviso === 'cinta' || aviso === 'cabo') F = 0;
  const colado = pesado(e) && F < preso && Math.hypot(j.v[0], j.v[2]) < 0.06, px = j.p[0], pz = j.p[2], pose = colado && e.acude && [j.p.slice(), j.q.slice()]; // enterrado de verdade: enquanto o cabo não vence a lama, não anda nem um dedo
  if (F) for (let k = 0; k < 3; k++) { if (!e.ancora) J.v[k] -= D[k] / d * F / J.e.massa * dt; j.v[k] += D[k] / d * F / j.e.massa * dt; }
  if (e.ancora) { J.v[0] = J.v[2] = 0; J.p[0] = e.ancora[0]; J.p[2] = e.ancora[1]; }
  // quem está atolado fica em ponto morto, só rolando e apontando para onde a cinta puxa
  const lx = D[0] * j.X[0] + D[2] * j.X[2], lz = D[0] * j.Z[0] + D[2] * j.Z[2]; j.marcha = 'baixa'; const junto = e.socio && d > e.L - 0.4; j.solto = !junto; // gente do clube está no volante e acelera junto quando a cinta estica
  j.anda(dt, { gas: junto ? 0.8 : 0, re: 0, vira: e.g ? 0 : lim(Math.atan2(lx, lz) * 2, -1, 1), mao: d < e.L - 0.5 && j.frente > 1 });
  const vh = Math.hypot(j.v[0], j.v[2]), f = Math.min(vh, preso / j.e.massa * dt); if (vh > 1e-6) { j.v[0] -= j.v[0] / vh * f; j.v[2] -= j.v[2] / vh * f; }
  if (pose) { [j.p, j.q] = pose; j.v = [0, 0, 0]; j.o = [0, 0, 0]; j.eixos(); } else if (colado) { j.p[0] = px; j.p[2] = pz; j.v[0] = j.v[2] = 0; }
  acerta(e); e.F = F; e.d = d; return { A, B, D, d, F, aviso };
}
export const saiu = (e, t) => { const a = andou(e); return pesado(e) ? a > LONGE : a > LONGE + 5 || a > LONGE && Math.abs(e.j.p[0] - t.centro(e.j.p[2])) < e.hw + (e.larg || 1.2) / 2; };

// ---- cambão: barra rígida entre os dois carros. Puxa e também segura, então na descida o de trás não bate
export const CAMBAO = 2.1; // m entre um para-choque e o outro
const empurra = (c, P, x, y, z, dt) => { // impulso num ponto do carro, fora do passo da física dele
  const { p, v, o, X, Y, Z } = c, m = dt / c.e.massa, a = P[0] - p[0], b = P[1] - p[1], q = P[2] - p[2], T = [b * z - q * y, q * x - a * z, a * y - b * x], em = (E, I) => (T[0] * E[0] + T[1] * E[1] + T[2] * E[2]) / I * dt, tx = em(X, c.Ix), ty = em(Y, c.Iy), tz = em(Z, c.Iz);
  v[0] += x * m; v[1] += y * m; v[2] += z * m; for (let k = 0; k < 3; k++) o[k] += X[k] * tx + Y[k] * ty + Z[k] * tz;
};
export const pontas = (j, J) => [J.mundo(0, -0.12, -J.e.comp / 2), j.mundo(0, -0.12, j.e.comp / 2)];
// j = o carro rebocado, em ponto morto, com a roda da frente seguindo a barra. Devolve a força na barra
export function reboca(j, J, dt) {
  const [A, B] = pontas(j, J), D = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], d = Math.hypot(...D) || 1, n = D.map(q => q / d), a = J.velEm(A), b = j.velEm(B), vr = (a[0] - b[0]) * n[0] + (a[1] - b[1]) * n[1] + (a[2] - b[2]) * n[2], M = 1 / (1 / J.e.massa + 1 / j.e.massa);
  const F = lim((d - CAMBAO) * Math.min(160000, 0.1 * M / dt / dt) + vr * Math.min(12000, 0.3 * M / dt), -M * 30, M * 30); empurra(J, A, -n[0] * F, -n[1] * F, -n[2] * F, dt); empurra(j, B, n[0] * F, n[1] * F, n[2] * F, dt);
  const lx = n[0] * j.X[0] + n[2] * j.X[2], lz = n[0] * j.Z[0] + n[2] * j.Z[2]; j.solto = true; j.marcha = 'baixa'; j.anda(dt, { gas: 0, re: 0, vira: lim(Math.atan2(lx, lz) * 1.9, -1, 1), mao: false, livre: true }); return F;
}
// põe o rebocado atrás do outro, alinhado com a estrada
export function engancha(j, J) { j.conserta(); j.poe(J.p[2] - J.e.comp / 2 - j.e.comp / 2 - CAMBAO); j.solto = true; j.libras = 18; }
