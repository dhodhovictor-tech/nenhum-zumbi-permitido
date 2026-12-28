// Regras da areia: pressão, largura do pneu, embalo e patinada têm de valer como na duna de verdade.
//   node trilha/teste/areia.mjs
import { JIPES } from '../js/jipes.js'; import { monta, montagemOriginal } from '../js/pecas.js'; import { Terreno } from '../js/terreno.js'; import { Jipe } from '../js/fisica.js';
let ruins = 0; const ok = (n, v, x = '') => { if (!v) ruins++; console.log(v ? 'ok   ' : 'FALHA', n, x); };
const pista = (alt, fofo = 0.6) => new Terreno({ semente: 5, areia: true, fofo, curva: 0, molhado: 0, largura: 6, clima: 'praia', lados: [0, 0], secoes: [{ t: 'livre', len: 60 }, { t: 'duna', len: 60, alt }, { t: 'livre', len: 40 }] });
// até onde sobe, em metros de trilha
const sobe = (mt, libras, alt, v0 = 0, id = 'cinquentao', umaVez = false) => { const t = pista(alt), b = JIPES.find(j => j.id === id), j = new Jipe(monta(b, { ...montagemOriginal(b), ...mt }), t), z0 = t.trechos[1].z0; j.poe(v0 ? z0 - 44 : z0 + 1); j.libras = libras; j.marcha = 'baixa'; j.trava = true;
  let mx = 0; for (let k = 0; k < 60 * 25 && j.p[2] < z0 + 50; k++) { j.anda(1 / 60, { gas: v0 && j.p[2] < z0 ? Math.min(1, Math.max(0, v0 - j.frente)) : 1, re: 0, vira: Math.max(-1, Math.min(1, -j.Z[0] * 2 - (j.p[0] - t.centro(j.p[2])) * 0.1)) }); mx = Math.max(mx, j.p[2] - z0); if (umaVez && mx > 2 && j.p[2] - z0 < mx - 0.5) break; } return { mx, fundo: j.rodas.reduce((s, r) => s + r.fundo, 0) / 4 }; };
const f = l => l.map(q => q.mx.toFixed(0) + ' m').join(', ');
{ const l = [32, 18, 10].map(p => ({ mx: [10, 12, 14, 16, 18].reduce((m, alt) => m + sobe({ rodas: 'ro3' }, p, alt).mx / 5, 0) })); ok('murchar sobe mais, na média de cinco dunas', l[0].mx < l[1].mx && l[1].mx < l[2].mx && l[0].mx < 40, f(l)); }
// primeira tentativa, sem voltar de ré e insistir, na média de várias alturas e de dois jipes
{ const l = [0, 10].map(v => { let m = 0, n = 0; for (const id of ['cinquentao', 'troller']) for (const alt of [12, 14, 16, 18, 20]) { m += sobe({}, 18, alt, v, id, true).mx; n++; } return { mx: m / n }; }); ok('embalo leva mais alto na primeira tentativa', l[1].mx > l[0].mx * 1.25, f(l)); }
{ const m = { altura: 'al4' }, l = [sobe({ ...m, pneu: 'ogro-35' }, 18, 15), sobe({ ...m, pneu: 'ko2-348' }, 18, 15)]; ok('uso misto largo passa o recapado cravudo', l[1].mx > l[0].mx, f(l)); }
{ const t = pista(0.01, 0.9), b = JIPES.find(j => j.id === 'cinquentao'), j = new Jipe(monta(b, montagemOriginal(b)), t); j.poe(150); j.marcha = 'baixa'; for (let k = 0; k < 60 * 5; k++) { j.anda(1 / 60, { gas: 1, re: 0, vira: 0 }); j.p[2] = 150; j.v[2] = 0; } const a = j.rodas.reduce((s, r) => s + r.fundo, 0) / 4; const q = new Jipe(j.e, pista(0.01, 0.9)); q.poe(150); for (let k = 0; k < 300; k++) q.anda(1 / 60, { gas: 0, re: 0, vira: 0 }); const b0 = q.rodas.reduce((s, r) => s + r.fundo, 0) / 4; ok('patinar parado cava', a > b0 * 1.25, `${b0.toFixed(2)} parado, ${a.toFixed(2)} m patinando`); }
console.log(ruins ? ruins + ' falhas' : 'tudo certo'); process.exitCode = ruins ? 1 : 0;
