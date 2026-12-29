// Confere o ronco: todo motor tem voz própria, emenda sem estalo, explode no ritmo certo, e o diesel bate. node trilha/teste/ronco.mjs
import { PECAS } from '../js/pecas.js';
import { batida } from '../js/batidas.js';
import { RONCO, ajusta, giros, volta } from '../js/motores.js';
let ruim = 0; const ok = (n, c, x = '') => { if (!c) ruim++; console.log(c ? 'ok   ' : 'FALHOU', n, x); }, TX = 32000;
const parcela = (y, f) => { let a = 0, b = 0; const w = Math.PI * 2 * f / TX; for (let i = 0; i < y.length; i++) { a += y[i] * Math.cos(w * i); b += y[i] * Math.sin(w * i); } return Math.hypot(a, b) / y.length; };
const agudo = y => { let l = 0, m = 0, l2 = 0, m2 = 0, s = 0, t = 0; // só o que passa de 1,2 kHz: metal batendo, sem o rouco do escape
  const o = new Float32Array(y.length); for (let i = 0; i < y.length; i++) { l += (y[i] - l) * 0.21; const h1 = y[i] - l; m += (h1 - m) * 0.21; const h2 = h1 - m; l2 += (h2 - l2) * 0.21; const h3 = h2 - l2; m2 += (h3 - m2) * 0.21; const h = h3 - m2; o[i] = h * h; s += h * h; t += y[i] * y[i]; } return { o, f: Math.sqrt(s / t) }; };
// quanto o metal cai entre uma batida e outra: no motor de verdade ele nunca some
const vale = (o, passo) => { const e = [], N = passo | 0; for (let i = 0; i + N < o.length; i += N) { let s = 0; for (let k = 0; k < N; k++) s += o[i + k]; e.push(Math.sqrt(s / N)); } e.sort((a, b) => a - b); return e[e.length * 0.95 | 0] / (e[e.length * 0.2 | 0] + 1e-9); };
const real = ['van', 'furgao', 'v8', 'seco', 'onibus', 'obra'].map(k => vale(agudo(batida(k).x).o, 44)), quieto = [];
const voz = {}, linhas = []; let lento = 0, vazio = [], estalo = [], ritmo = [], estouro = [];
for (const M of PECAS.motor) {
  if (!RONCO[M.id]) { vazio.push(M.id); continue; } const p = ajusta(M.id), G = giros(M, M.corte), t0 = performance.now(), V = G.flatMap(g => [0, 1].map(c => volta(M, p, g, c, M.corte, TX))); const ms = performance.now() - t0; lento = Math.max(lento, ms);
  for (const v of V) { const y = v.y, n = y.length; let md = 0, mx = 0; for (let i = 1; i < n; i++) { md = Math.max(md, Math.abs(y[i] - y[i - 1])); mx = Math.max(mx, Math.abs(y[i])); } if (Math.abs(y[0] - y[n - 1]) > md) estalo.push(M.id); if (!(mx > 0.2 && mx < 0.96)) estouro.push(`${M.id} ${mx}`); }
  const a = V[0], q = a.giro / 120, f = q * M.cil, y = a.y; let fundo = 0; for (const k of [0.37, 0.61, 1.43]) fundo += parcela(y, f * k + q * 0.31) / 3; let forte = 0; for (const h of [1, 2, 3, 4]) forte = Math.max(forte, parcela(y, f * h)); if (forte < fundo * 6) ritmo.push(M.id);
  // batida: energia aguda concentrada na hora da explosão
  const h = agudo(y); const B = new Float32Array(24); for (let i = 0; i < y.length; i++) B[Math.floor(i / y.length * a.ciclos * M.cil * 24) % 24] += h.o[i]; const s = [...B].sort((a, b) => a - b), pulo = s[22] / (s[8] + 1e-9);
  const faixas = v => [40, 80, 125, 200, 315, 500, 800, 1250, 2000, 3150, 5000].map(fr => { let e = 0; for (let d = 0; d < 14; d++) e += parcela(v.y, fr * (0.82 + d * 0.027)) ** 2; return 10 * Math.log10(e + 1e-12); }); voz[M.id] = [...faixas(V[0]), ...faixas(V[V.length >> 1 | 1])].map(v => v); linhas.push([M.id, M.comb, p.inj || '-', f.toFixed(0) + 'Hz', 'agudo', h.f.toFixed(3), 'batida', pulo.toFixed(1), ms.toFixed(0) + 'ms'].join(' ')); M._ = { pulo, f: h.f }; if (M.comb === 'd') { const v = vale(h.o, 64); M._.vale = v; if (v < Math.min(...real) * 0.75 || v > Math.max(...real) * 1.35) quieto.push(`${M.id} ${v.toFixed(1)}`); }
}
console.log(linhas.join('\n'));
ok('todo motor tem ronco', !vazio.length, vazio); ok('emenda sem estalo', !estalo.length, [...new Set(estalo)]); ok('volume sem estourar', !estouro.length, estouro.slice(0, 4)); ok('explode no ritmo do giro', !ritmo.length, ritmo);
const med = (c, k) => { const l = PECAS.motor.filter(c).map(m => m._[k]).sort((a, b) => a - b); return [l[0], l[l.length >> 1], l.at(-1)]; }, D = med(m => m.comb === 'd', 'f'), Ga = med(m => m.comb === 'g', 'f');
ok('todo diesel tem mais metal que qualquer motor a gasolina', D[0] > Ga[2], `${D.map(v => v.toFixed(2))} x ${Ga.map(v => v.toFixed(2))}`); ok('e o metal vem em batidas', med(m => m.comb === 'd', 'pulo')[0] > 2, med(m => m.comb === 'd', 'pulo').map(v => v.toFixed(1)));
ok('metal contínuo como nas gravações reais', !quieto.length, `reais ${real.map(v => v.toFixed(1))} · jogo ${med(m => m.comb === 'd', 'vale').map(v => v.toFixed(1))} ${quieto}`); let perto = [99]; const ids = Object.keys(voz); for (let i = 0; i < ids.length; i++) for (let j = 0; j < i; j++) { const a = voz[ids[i]], b = voz[ids[j]], d = Math.sqrt(a.reduce((s, v, k) => s + (v - b[k]) ** 2, 0) / a.length); if (d < perto[0]) perto = [d, ids[i], ids[j]]; } ok('nenhum motor igual a outro', perto[0] > 2, `mais parecidos: ${perto[1]} e ${perto[2]}, ${perto[0].toFixed(1)} dB`);
ok('cálculo rápido', lento < 900, lento.toFixed(0) + ' ms'); console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
