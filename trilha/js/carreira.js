// Regras do dinheiro na carreira. Sem tela: só contas, para dar para testar fora do navegador.
export const INICIO = 25000; // com quanto se começa, para comprar o primeiro jipe
export const LEI = { litro: 6.2, furo: 180, trator: 220, kit: 3500, guincho: 1900, revendeJipe: 0.7, revendePeca: 0.6 };
const CONSERTO = [[/amortecedor/, 380], [/molas?/, 520], [/direção/, 450], [/ponta de eixo/, 950], [/radiador/, 600], [/cárter/, 700], [/homocin/, 650], [/semieixo/, 550], [/biela|pist/, 1800], [/junta/, 900], [/marcha/, 700]];
export const conserto = q => (CONSERTO.find(c => c[0].test(q)) || [0, 450])[1];
const BONUS = { ouro: 0.5, prata: 0.25, bronze: 0.1 }, a50 = v => Math.round(v / 50) * 50;

// ---- estrelas: chegar vale 1, prata 2, ouro 3
// o tempo dá a medalha, mas ouro só com o jipe inteiro e prata só sem trator
export const MED = ['ouro', 'prata', 'bronze'];
export const medalhaDe = (t, s, resgates = 0, quebras = 0) => { const i = t.medalhas.findIndex(m => s <= m); return i < 0 ? null : MED[Math.max(i, resgates ? 2 : quebras ? 1 : 0)]; };
export const estrelasDe = m => m === 'ouro' ? 3 : m === 'prata' ? 2 : 1;
export const total = est => Object.values(est).reduce((s, v) => s + v, 0);
export const aberta = (t, est) => total(est) >= (t.estrelas || 0);

// ---- encomendas: a cada trilha feita trocam. ok(corrida, trilha, jipe) diz se cumpriu
export const PEDIDOS = [
  { id: 'remedio', t: 'levar remédio sem precisar de resgate', p: 0.35, ok: c => !c.resgates },
  { id: 'fotos', t: 'guiar os fotógrafos sem usar o guincho', p: 0.45, ok: c => !c.guinchos && !c.resgates },
  { id: 'leite', t: 'entregar o leite no tempo de prata', p: 0.5, ok: (c, t) => c.tempo <= t.medalhas[1] },
  { id: 'ovos', t: 'levar ovos sem passar de 25° de tombo', p: 0.45, ok: c => c.tombo <= 25 },
  { id: 'pecas', t: 'levar peças e não quebrar nem furar nada', p: 0.35, ok: c => !c.quebras.length && !c.furos },
  { id: 'classico', t: 'desfilar com jipe clássico (Cinquentão, F-75 ou Bandeirante)', p: 0.5, so: ['cinquentao', 'f75', 'bandeira'], ok: (c, t, j) => ['cinquentao', 'f75', 'bandeira'].includes(j) },
];
const mistura = n => { n = Math.imul(n ^ n >>> 15, 2246822519); n = Math.imul(n ^ n >>> 13, 3266489917); return (n ^ n >>> 16) >>> 0; };
// até duas trilhas abertas têm encomenda por vez; devolve { idTrilha: pedido }
export function encomendas(trilhas, est, n, meus) {
  const l = trilhas.filter(t => aberta(t, est)), r = {}; if (!l.length) return r;
  for (let k = 0; k < Math.min(2, l.length); k++) {
    const t = l[(mistura(n * 7 + 3) + k * (1 + mistura(n + 99) % Math.max(1, l.length - 1))) % l.length], ps = PEDIDOS.filter(p => !p.so || p.so.some(j => meus.includes(j))), p = ps[mistura(n * 31 + k * 17 + 5) % ps.length];
    r[t.id] = { ...p, valor: a50(t.premio * p.p) };
  }
  return r;
}

// ---- acerto de contas no fim da trilha
// c: { tempo, medalha, guinchos, resgates, quebras: [nomes], furos, tombo }; e: jipe montado (cavalos e peso dão o consumo)
export function recibo(t, c, e, primeira, pedido) {
  const l = [['Prêmio da trilha', t.premio]], so = v => v && l.push(v);
  so(c.medalha && [`Medalha de ${c.medalha}`, a50(t.premio * BONUS[c.medalha])]);
  so(primeira && ['Primeira vez nesta trilha', t.premio]);
  so(!c.resgates && !c.guinchos && !c.quebras.length && ['Passou sem guincho, resgate ou quebra', a50(t.premio * 0.15)]);
  const fez = !!pedido && pedido.ok(c, t, e.id); so(fez && ['Encomenda cumprida', pedido.valor]);
  for (const q of c.extras || []) l.push(q); // o que os eventos renderam no caminho
  const km = t.km * 2, litros = km / Math.max(3.5, 11 - e.numeros.massa / 500 - e.numeros.cv / 60) + c.tempo / 60 * 0.4; l.push([`Combustível (${Math.round(litros)} litros, ida e volta)`, -Math.round(litros * LEI.litro / 5) * 5]);
  so(c.resgates && [`Trator do resgate (${c.resgates}x)`, -LEI.trator * c.resgates]); so(c.furos && [`Conserto de pneu (${c.furos}x)`, -LEI.furo * c.furos]);
  for (const q of new Set(c.quebras)) { const n = c.quebras.filter(x => x === q).length; l.push([`Conserto: ${q.replace(/^[oa]s? |[,:].*$/g, '')}${n > 1 ? ` (${n}x)` : ''}`, -conserto(q) * n]); }
  // ninguém volta devendo: sobra sempre pelo menos um quarto do prêmio
  const soma = l.reduce((s, x) => s + x[1], 0), piso = a50(t.premio / 4); if (soma < piso) l.push(['O jipe clube ajudou no conserto', piso - soma]);
  return { linhas: l, total: Math.max(soma, piso), fez };
}
