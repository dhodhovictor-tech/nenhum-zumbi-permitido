// Peças soltas: nada some, nada se duplica e ninguém ganha dinheiro desmontando jipe. node trilha/teste/garagem.mjs
import { Garagem } from '../js/garagem.js'; import { JIPES, marcaDe } from '../js/jipes.js'; import { GRUPOS, PECAS, listaDe, peca } from '../js/pecas.js';
let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok   ' : 'FALHA', n, x); }, J = i => JIPES.find(j => j.id === i), CAMPOS = GRUPOS.flatMap(g => g.campos.map(c => c[0]));
const nova = d => { const s = { oficina: d && { ajuda: 99, ...d } }; return new Garagem({ le: (k, p) => s[k] ?? p, poe: (k, v) => { s[k] = JSON.parse(JSON.stringify(v)); } }); };
// tudo o que existe: prateleira + montado
const conta = g => { const r = { ...g.d.galpao }; for (const j of g.jipes) { const m = g.montagem(j); for (const c of CAMPOS) if (g.preco(c, m[c])) r[g.chave(c, m[c])] = (r[g.chave(c, m[c])] || 0) + 1; } return JSON.stringify(Object.entries(r).sort()); };
{ const g = nova(null); ok('começa com 25 mil, sem jipe e galpão vazio', g.d.din === 25000 && !g.d.meus.length && !g.soltas().length && !g.d.livre);
  g.d.din = 400000; const w = J('cinquentao'), a = J('marrua'); g.compraJipe(w); g.compraJipe(a); const pn = PECAS.pneu.find(p => p.mod !== 'fabrica' && [w, a].every(j => g.plano(j, 'pneu', p.id).n < 2)).id, k = 'pneu:' + pn;
  const d0 = g.d.din; ok('comprar põe na prateleira', g.compraPeca(k) && g.d.galpao[k] === 1 && g.d.din === d0 - peca('pneu', pn).preco, pn);
  const antes = conta(g); ok('monta no Cinquentão', g.instala(w, 'pneu', pn).ok && g.montagem(w).pneu === pn && !g.d.galpao[k] && g.d.galpao['pneu:mil28'] === 1);
  ok('sem outro jogo, o Marruá não monta direto', !g.instala(a, 'pneu', pn).ok); const r = g.puxa(a, 'pneu', pn); ok('puxa do Cinquentão para o Marruá', r.ok && r.de === w && g.montagem(a).pneu === pn && g.montagem(w).pneu === 'mil28' && g.d.galpao['pneu:at33'] === 1); ok('nada sumiu nem dobrou', conta(g) === antes);
  g.vendePeca('pneu:at33'); const p2 = g.puxa(w, 'pneu', pn); ok('troca direta quando o de fábrica foi vendido', p2.ok ? g.montagem(a).pneu === 'mil28' : p2.preso === a, p2.ok ? 'trocaram' : 'avisa que o Marruá ficaria sem');
}
// bagunça: mil operações ao acaso, conferindo o inventário
{ let s = 5; const r = () => (s = Math.imul(s ^ s >>> 15, s | 1) + 0x6d2b79f5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296), um = l => l[r() * l.length | 0]; const g = nova(null); g.d.din = 9e6; for (const j of JIPES) j.resgate ? g.d.meus.push(j.id) : g.compraJipe(j); let feitas = 0, erro = '';
  for (let i = 0; i < 260 && !erro; i++) { const c = um(CAMPOS), p = um(listaDe(c)); if (g.preco(c, p.id)) g.compraPeca(g.chave(c, p.id)); const a = conta(g), j = um(JIPES), t = r(), x = t < 0.6 ? g.instala(j, c, p.id) : t < 0.9 ? g.puxa(j, c, p.id) : (g.tira(j, c), { ok: 1 }); if (x.ok) feitas++; if (conta(g) !== a) erro = [i, j.id, c, p.id].join(); if (Object.values(g.d.galpao).some(v => v < 1)) erro = 'negativo'; }
  ok('260 montagens ao acaso sem perder peça', !erro && feitas > 60, erro || feitas + ' deram certo'); }
// desmanche: vender as peças de fábrica e depois o jipe não rende mais do que vender inteiro
for (const j of JIPES) { const g = nova(null); g.d.din = 9e6; g.compraJipe(j); g.compraJipe(JIPES.find(q => q !== j)); const inteiro = g.valeJipe(j), d0 = g.d.din; let gasto = 0; for (const c of CAMPOS) { const b = [...listaDe(c)].filter(p => !p.so || p.so === c).sort((x, y) => g.preco(c, x.id) - g.preco(c, y.id))[0]; const k = g.chave(c, b.id); if (g.preco(c, b.id) && g.preco(c, b.id) < g.preco(c, g.montagem(j)[c])) { g.compraPeca(k); if (!g.instala(j, c, b.id).ok) g.vendePeca(k); } } for (const q of g.soltas()) for (let n = 0; n < q.n; n++) g.vendePeca(q.k); g.vendeJipe(j); ok('desmanche não dá lucro: ' + j.id, g.d.din - d0 <= inteiro, `${g.d.din - d0} contra ${inteiro}`); }
// save da versão anterior: peça comprada por jipe vira peça solta
{ const g = nova({ livre: false, din: 900, meus: ['samuca'], m: { livre: {}, carreira: { samuca: { ...nova(null).original(J('samuca')), guincho: 'gu4' } } }, tem: { samuca: { 'guincho:gu1': 1, 'guincho:gu4': 1, 'pneu:insano-33': 1, kit: 1, 'ad:x': 1 } } });
  ok('save antigo vira galpão', g.d.din === 900 && g.montagem(J('samuca')).guincho === 'gu4' && g.d.galpao['guincho:gu1'] === 1 && g.d.galpao['pneu:insano-33'] === 1 && !g.d.galpao['guincho:gu4'] && g.d.tem.samuca.kit && !g.d.livre, JSON.stringify(g.d.galpao)); }
{ const g = nova({ livre: true, din: 8000, m: { livre: {}, carreira: {} }, tem: {} }); ok('modo livre monta sem comprar', g.d.livre && g.instala(J('troller'), 'pneu', PECAS.pneu.find(p => g.plano(J('troller'), 'pneu', p.id).n === 0 && p.id !== 'at30').id).ok && !Object.keys(g.d.galpao).length); }
for (const [a, v] of [[0, 130000], [1, 30000], [2, 0]]) { const g = nova({ livre: false, din: 500, meus: ['samuca'], n: 3, ajuda: a, galpao: {} }), d = g.d.din; ok(`reforço de caixa vindo de ${a}`, d === 500 + v && g.d.ajuda === 2, d); }
{ const l = JIPES.filter(j => marcaDe(j) === 'Outras').map(j => j.id); ok('todo veículo tem marca na loja', !l.length, l.join(', ')); }
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
