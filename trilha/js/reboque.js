// Puxar quem está atolado: a cinta entre os dois carros, ou o cabo do guincho passado para trás. Sem tela: só física, para dar para testar fora do navegador.
//   e = evento 'atolado' ou 'socorro' (e.j = o carro atolado, com física própria); J = o carro do jogador
import { puxada } from './servicos.js';
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const ganchos = (e, J) => [J.mundo(0, -0.15, -J.e.comp / 2 - 0.05), e.j.mundo(0, -0.15, e.j.e.comp / 2 + 0.05)];
export const vao = (e, J) => J.p[2] - e.j.p[2] - J.e.comp / 2 - e.j.e.comp / 2;
export function amarra(e, J, cabo = false) {
  const [A, B] = ganchos(e, J), d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); e.presa = true; e.cabo = cabo; e.L = cabo ? d + 0.05 : Math.max(e.forca ? 7 : 3.2, d + 0.15); e.ancora = null;
  if (cabo) e.ancora = [J.p[0], J.p[2]]; // com a frente presa na árvore, ou no estepe enterrado, o carro que puxa não sai do lugar
}
export function acerta(e) { const j = e.j; for (const c of e.corpo) { c.x = j.p[0] + j.Z[0] * c.d; c.z = j.p[2] + j.Z[2] * c.d; } }
// devolve { A, B, d, F }; e.F fica com a força no cabo
export function puxa(e, J, dt) {
  const j = e.j, [A, B] = ganchos(e, J), D = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], d = Math.hypot(...D) || 1, vr = ((J.v[0] - j.v[0]) * D[0] + (J.v[1] - j.v[1]) * D[1] + (J.v[2] - j.v[2]) * D[2]) / d; let F = 0;
  if (e.cabo) {
    const g = J.e.guincho, el = g.tipo === 'e', dupla = J.e.patesca, max = puxada(J.e), roda = el ? !J.semBat : J.motor;
    e.L = Math.max(d - 0.3, Math.min(d, e.L - (roda ? g.vel * 0.7 * dt * (dupla ? 0.5 : 1) : 0))); F = max * lim((d - e.L) / 0.3, 0, 1) * lim((1.4 + vr) / 0.7, 0, 1);
    if (el && !J.semBat) { J.bat = Math.max(0, J.bat - dt * (0.014 + 0.034 * F / max) / J.e.carga); if (J.bat <= 0.02) J.semBat = true; }
  } else if (d > e.L) F = lim((d - e.L) * 26000 + vr * 2600, 0, Math.min(J.e.massa, j.e.massa) * 9);
  if (F) for (let k = 0; k < 3; k++) { if (!e.ancora) J.v[k] -= D[k] / d * F / J.e.massa * dt; j.v[k] += D[k] / d * F / j.e.massa * dt; }
  if (e.ancora) { J.v[0] = J.v[2] = 0; J.p[0] = e.ancora[0]; J.p[2] = e.ancora[1]; }
  // quem está atolado ajuda no motor quando sente o tranco
  const lx = D[0] * j.X[0] + D[2] * j.X[2], lz = D[0] * j.Z[0] + D[2] * j.Z[2], andou = Math.max(0, j.p[2] - e.z0), forca = e.forca || 0; j.marcha = 'baixa'; j.solto = !!forca; // chamou socorro: está em ponto morto, só rolando
  j.anda(dt, { gas: F > 500 && j.frente < (e.cabo ? 0.8 : J.frente + 0.6) ? 0.55 : 0, re: 0, vira: lim(Math.atan2(lx, lz) * 2, -1, 1), mao: d < e.L - 0.5 && j.frente > 1 });
  if (forca) { // o brejo segura até a força passar do ponto; depois vai soltando
    const vh = Math.hypot(j.v[0], j.v[2]), f = Math.min(vh, forca * lim(1.1 - andou / 3.5, 0, 1) / j.e.massa * dt); if (vh > 1e-6) { j.v[0] -= j.v[0] / vh * f; j.v[2] -= j.v[2] / vh * f; }
  } else { const preso = Math.max(0, 1 - andou / 4); if (preso) { const f = Math.exp(-dt * 2.6 * preso); j.v[0] *= f; j.v[2] *= f; } }
  acerta(e); e.F = F; e.d = d; return { A, B, D, d, F };
}
export const saiu = (e, t) => e.j.p[2] - e.z0 > (e.cabo ? 3.8 : 6.5) && Math.abs(e.j.p[0] - t.centro(e.j.p[2])) < e.hw + (e.larg || 1.2) / 2;
