// Quadro de serviços: aparece em algumas trilhas, renova, vence e paga.   node trilha/teste/servicos.mjs
import { renova, servicoDe, feito, quemFaz, quantos, puxada } from '../js/servicos.js'; import { TRILHAS } from '../js/trilhas.js'; import { JIPES } from '../js/jipes.js'; import { aberta, estrelasDe } from '../js/carreira.js'; import { classeDe, cabeNo, poe } from '../js/fretes.js';
let ruins = 0; const ok = (n, v, x = '') => { if (!v) ruins++; console.log(v ? 'ok   ' : 'FALHA', n, v ? '' : x); };
let s = 7; const sorte = () => (s = s * 16807 % 2147483647) / 2147483647;
for (const [nome, meus, est] of [['começo', ['cinquentao'], 2], ['meio', ['cinquentao', 'hilux'], 12], ['fim', ['troller', 'hilux30', 'la1113'], 99]]) {
  const d = { n: 0, est: { x: est }, feitas: {} }, ab = TRILHAS.filter(t => aberta(t, d.est) && !t.monstro); ab.forEach((t, k) => { if (k % 2) d.feitas[t.id] = 1; });
  const er = [], pr = { frete: [], resgate: [] }; let velhas = 0, tot = 0, minhas = 0, fr = 0, max = 0, min = 99, trocou = 0, antes = '';
  for (; d.n < 200; d.n++) { const Q = renova(d, TRILHAS, meus, sorte), ch = Q.map(i => i.k).join(); trocou += ch !== antes; antes = ch; max = Math.max(max, Q.length); min = Math.min(min, Q.length); if (new Set(Q.map(i => i.t)).size !== Q.length) er.push('duas na mesma');
    for (const i of Q) { const t = TRILHAS.find(q => q.id === i.t); tot++; velhas += !!d.feitas[i.t]; if (!aberta(t, d.est) || t.monstro) er.push('fechada ' + i.t); if (i.ate - d.n < 1 || i.ate - d.n > 9) er.push('prazo');
      const f = servicoDe(d, t, meus[0]); pr[f.q].push(f.valor / t.premio); if (!Number.isFinite(f.valor) || f.valor < 100) er.push('valor ' + f.nome); if (f.q === 'frete') { fr++; const q = quemFaz(d, f, meus); minhas += !!q.length; for (const id of q) { const g = servicoDe(d, t, id), v = cabeNo(id); if (!g.serve || g.kg > v.cap || v.leito && g.tam && poe(v.leito, g, g.n).length < g.n) er.push(`${id} não leva ${g.nome}`); } } }
    if (d.n % 3 === 0) feito(d, 'q' + Q[0].k); }
  const M = l => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(2); console.log(`      ${nome}: ${ab.length} trilhas abertas, ${min} a ${max} serviços, ${Math.round(velhas / tot * 100)}% em trilha já feita, ${Math.round(minhas / fr * 100)}% dos fretes servem; frete paga ${M(pr.frete)} e resgate ${M(pr.resgate)} do prêmio`);
  ok(`${nome}: quadro certo`, !er.length, [...new Set(er)].slice(0, 5).join('; ')); ok(`${nome}: não está em toda trilha`, max < ab.length * 0.7); ok(`${nome}: metade ou mais em trilha feita`, velhas / tot > 0.5); ok(`${nome}: a maioria dos fretes serve`, minhas / fr > 0.5); ok(`${nome}: o quadro muda`, trocou > 100); }
console.log(ruins ? ruins + ' falhas' : 'tudo certo'); process.exitCode = ruins ? 1 : 0;
