// Defesa Civil: node trilha/teste/defesa.mjs
import assert from 'assert'; import * as D from '../js/defesa.js'; import { TRILHAS } from '../js/trilhas.js'; import { JIPES } from '../js/jipes.js'; import { Terreno } from '../js/terreno.js'; import { cabeNo } from '../js/fretes.js';
let sem = 7; const sorte = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const L = D.ONDE(); assert(L.length >= 20, 'trilhas ' + L.length); assert(L.some(t => t.uf === 'SC')); assert(!L.some(t => t.monstro)); console.log(L.length, 'trilhas:', L.map(t => t.uf + ' ' + t.id).join(', '));
for (const t of L) for (const cabe of [2, 4, 6, 10]) for (let k = 0; k < 40; k++) {
  const p = D.planeja(t, cabe, sorte), par = p.eventos.filter(e => e.t === 'parada'), g = par.filter(e => e.n); assert.equal(g.reduce((s, e) => s + e.n, 0), cabe); assert(g.length >= 2); assert(g.some(e => e.tipo === 'casa'), 'sem casa'); assert.equal(par.filter(e => e.tipo === 'posto').length, 1); assert.equal(par.at(-1).tipo, 'abrigo'); assert(par[0].tipo === 'posto', t.id + ' gente antes do posto');
  for (let i = 1; i < p.eventos.length; i++) assert(p.eventos[i].z - p.eventos[i - 1].z >= 17, `${t.id} paradas grudadas ${p.eventos[i].z - p.eventos[i - 1].z}`); assert(p.arvores >= 1, t.id + ' sem árvore'); assert(p.T > t.medalhas[1]);
}
for (const j of JIPES) assert.equal(D.serveCarro(j.id), cabeNo(j.id).lugares >= 2); assert(!D.serveCarro('gaiola'));
// chão e água de cada trilha: o carro passa ao lado sem entrar no terreiro, a casa fica com água e a estrada não
const so = process.argv[2]; for (const t of so ? L.filter(q => q.id === so) : L.filter((_, i) => i % 4 === 0)) {
  const T = new Terreno(D.diaDaDefesa(t, 'la1113', sorte)); assert(T.aguas.filter(a => a.sobe).length >= 2, 'água que sobe');
  for (const e of T.eventos) if (e.t === 'parada') { const c = T.centro(e.z), f = (u, d = 0) => T.altura(T.centro(e.z + d) + e.l * u, e.z + d), hw = e.meio0, piso = [[hw + 2.4, 0], [hw + e.fundo, 0], [hw + 3, 2], [hw + 3, -2]].map(q => f(...q)); assert(Math.max(...piso) - Math.min(...piso) < 0.8, `${t.id} ${e.tipo} torto ${piso.map(v => v.toFixed(2))}`);
    if (e.tipo === 'casa') { const a = e.agua, est = [-6, -3, 0, 3, 6].map(d => T.altura(T.centro(e.z + d), e.z + d)); assert(a.y1 < Math.min(...est) + 0.02, `${t.id} água na estrada ${a.y1.toFixed(2)} ${Math.min(...est).toFixed(2)}`); assert(a.y - piso[1] > 0.15 && a.y1 - piso[1] > 0.6, `${t.id} casa seca ${(a.y - piso[1]).toFixed(2)} ${(a.y1 - piso[1]).toFixed(2)}`); } }
  for (const a of T.aguas) if (a.sobe) assert(a.y1 > a.y && a.y1 - a.y <= 1.3, 'sobe ' + (a.y1 - a.y));
}
// conta
{ const t = TRILHAS.find(q => q.id === 'rio'), p = D.planeja(t, 4, sorte), M = new D.Missao(t, p); assert.equal(D.conta(M).total, 0); M.entrega(100); for (const e of p.eventos) if (e.n) M.pega(e); M.abriu = p.arvores; const a = D.conta(M, { tempo: p.T * 0.7 }), b = D.conta(M, { chegou: 0 }); assert(a.completo && !b.completo && b.total < a.total * 0.7); assert(a.total > t.premio * 0.8 && a.total < t.premio * 2.2, a.total + ''); assert.equal(D.cheia(0, 100), 0); assert.equal(D.cheia(500, 100), 1); M.vida = 20; assert(!M.completo);
  for (const id of ['troller', 'hilux30', 'la1113']) console.log(id, D.remedios(t, id).nome, D.remedios(t, id).kg + ' kg', 'rende', D.rende(t, id), 'de prêmio', t.premio); }
// carreira
{ const d = { n: 0, est: {} }; let v = 0, some = 0; for (d.n = 0; d.n < 400; d.n++) { const a = d.defesa; D.renovaDefesa(d, ['bandeira'], sorte); if (d.n < 4) assert(!d.defesa); if (d.defesa && d.defesa !== a) { v++; assert(D.ONDE().find(t => t.id === d.defesa.t).estrelas === 0); } if (a && !d.defesa) some++; } assert(v > 50 && v < 110, 'chamados ' + v); assert(some > 40); const e = { n: 50, est: {} }; for (let k = 0; k < 60; k++) D.renovaDefesa(e, ['gaiola'], sorte); assert(!e.defesa); d.defesa = { t: 'rancho', ate: 999 }; const M = new D.Missao(L[0], { T: 100, gente: 2, arvores: 1 }); M.salvos = 2; assert.equal(D.anota(d, M, { completo: false }).g, 2); assert(!d.defesa); }
console.log('tudo certo');
