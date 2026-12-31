// Trial de pedra: o piloto passa devagar no meio das portas e o juiz conta.   node trilha/teste/trial.mjs [k/n]
import { JIPES } from '../js/jipes.js'; import { monta, montagemOriginal } from '../js/pecas.js'; import { Terreno } from '../js/terreno.js'; import { Jipe } from '../js/fisica.js'; import { receita, epoca } from './receitas.mjs'; import * as E from '../js/encontro.js'; import { Juiz, linhaDe, VALE, zonas } from '../js/trial.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)); let ruins = 0; const ok = (n, v, x = '') => { if (!v) ruins++; console.log(v ? 'ok   ' : 'FALHA', n, v ? '' : x); }, [k, n] = (process.argv[2] || '0/1').split('/').map(Number);
export function anda(esp, cat, ed, { vel = 1.5, conta = [] } = {}) {
  const T = new Terreno(E.arena('trial', cat, E.edicao('trial', ed, 30), esp)), j = new Jipe(esp, T), J = new Juiz(T, esp); j.marcha = 'baixa'; j.libras = esp.cam ? 24 : 16; if ('trava' in j) j.trava = 0; j.poe(J.comeco(0)); let t = 0, preso = 0, re = 0, zt = 0;
  while (!J.acabou && t < 600) {
    const a = 1.6 + esp.entre * 0.55, az = j.p[2] + a, dx = linhaDe(J, az) - j.p[0], l = dx * j.X[0] + a * j.X[2], f = dx * j.Z[0] + a * j.Z[2]; const c = re > 0 ? { gas: 0, re: 0.6, vira: -lim(Math.atan2(l, f) * 3, -1, 1) } : { gas: lim((vel - j.frente) * 0.9 + 0.12 + preso * 0.5, 0, 1), re: j.frente > vel + 0.8 ? 0.4 : 0, vira: lim(Math.atan2(l, f) * 3, -1, 1) }; re -= 1 / 60;
    j.anda(1 / 60, c); t += 1 / 60; zt += 1 / 60; if (Math.abs(j.frente) < 0.25) preso += 1 / 60; else preso = Math.max(0, preso - 1 / 20); if (preso > 2.5 && re <= 0) { re = 1.6; preso = 0; }
    for (const q of J.passo(1 / 60, j)) if (q.n) conta.push(q.k); else if (q.k === 'saiu') zt = 0; if (j.capotado || zt > 90 || j.pneuFora) { conta.push(j.capotado ? 'CAPOTOU' : j.pneuFora ? 'PNEU' : 'preso'); if (j.pneuFora) j.arrumaPneu(); J.larga(); j.conserta?.(); j.poe(J.comeco(J.i)); zt = 0; }
  }
  return { J, t, conta };
}
const L = [['original', ['f75', 'jimny', 'troller', 'hilux', 'd20']], ['preparado', ['troller', 'bandeira', 'l200', 'f1000']], ['monstro', ['troller', 'gaiola', 'marrua', 'f250']], ['caminhao', ['u406', 'la1113', 'tatra813', 'ee15']], ['classico', ['cinquentao', 'bandeira', 'rural']]].flatMap(([c, l]) => l.map(i => [c, i])), V = {};
L.forEach(([cat, id], i) => { if (i % n !== k) return; const j = JIPES.find(q => q.id === id), m = cat === 'original' || cat === 'caminhao' || j.gaiola ? montagemOriginal(j) : cat === 'classico' ? epoca(j) : receita(j, cat === 'monstro' ? 3 : 2), esp = monta(j, m), s = [];
  for (const ed of [1, 2]) { const r = anda(esp, cat, ed); s.push(r.J.total); (V[cat] ||= []).push(r.J.total); console.log('     ', cat, id, 'ed', ed, 'perdeu', r.J.total, r.J.z.map(q => q.s.t.slice(0, 3) + q.pts).join(' '), Math.round(r.t) + ' s', Object.entries(r.conta.reduce((a, c) => (a[c] = (a[c] || 0) + 1, a), {})).map(q => q.join(' ')).join(', ')); } });
for (const c in V) console.log(c, V[c].sort((a, b) => a - b).join(' '));
ok('ninguém passa de 30 por zona', Object.values(V).flat().every(v => v <= VALE.zona * 5));
console.log(ruins ? ruins + ' falhas' : 'tudo certo'); process.exitCode = ruins ? 1 : 0;
