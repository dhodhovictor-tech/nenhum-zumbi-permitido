// Regras do dinheiro na carreira. Sem tela: só contas, para dar para testar fora do navegador.
export const AJUDAS = [100000, 30000]; // reforços de caixa: cada um entra uma vez só nas garagens já começadas
export const INICIO = 25000; // com quanto se começa, para comprar o primeiro jipe
export const LEI = { litro: 6.2, furo: 180, trator: 220, kit: 3500, guincho: 1900, revendeJipe: 0.7, revendePeca: 0.6 };
const CONSERTO = [[/coilover/, 1400], [/braço/, 900], [/amortecedor/, 380], [/molas?/, 520], [/direção/, 450], [/ponta de eixo/, 950], [/radiador/, 600], [/cárter/, 700], [/homocin/, 650], [/semieixo/, 550], [/biela|pist/, 1800], [/junta/, 900], [/marcha/, 700]];
export const conserto = q => (CONSERTO.find(c => c[0].test(q)) || [0, 450])[1];
const BONUS = { ouro: 0.5, prata: 0.25, bronze: 0.1 }, a50 = v => Math.round(v / 50) * 50;
export const ESTREIA = 0.6, daEstreia = t => a50(t.premio * ESTREIA); // quanto a primeira vez numa trilha paga a mais

// ---- estrelas: chegar vale 1, prata 2, ouro 3
// o tempo dá a medalha, mas ouro só com o jipe inteiro e prata só sem trator
export const MED = ['ouro', 'prata', 'bronze'];
export const medalhaDe = (t, s, resgates = 0, quebras = 0) => { const i = t.medalhas.findIndex(m => s <= m); return i < 0 ? null : MED[Math.max(i, resgates ? 2 : quebras ? 1 : 0)]; };
export const estrelasDe = m => m === 'ouro' ? 3 : m === 'prata' ? 2 : 1;
export const total = est => Object.values(est).reduce((s, v) => s + v, 0);
export const aberta = (t, est) => total(est) >= (t.estrelas || 0);

// ---- acerto de contas no fim da trilha
// c: { tempo, medalha, guinchos, resgates, quebras: [nomes], furos }; e: jipe montado (cavalos e peso dão o consumo)
// frete: { valor, texto } do acerto() de fretes.js, ou nada
export function recibo(t, c, e, primeira, frete) {
  const l = [['Prêmio da trilha', t.premio]], so = v => v && l.push(v);
  so(c.medalha && [`Medalha de ${c.medalha}`, a50(t.premio * BONUS[c.medalha])]);
  so(primeira && ['Primeira vez nesta trilha', daEstreia(t)]);
  so(!c.resgates && !c.guinchos && !c.quebras.length && ['Passou sem guincho, resgate ou quebra', a50(t.premio * 0.15)]);
  so(frete && [frete.texto, frete.valor]);
  for (const q of c.extras || []) l.push(q); // o que os eventos renderam no caminho
  const km = t.km * 2, litros = km / Math.max(3.5, 11 - e.numeros.massa / 500 - e.numeros.cv / 60) + c.tempo / 60 * 0.4; l.push([`Combustível (${Math.round(litros)} litros, ida e volta)`, -Math.round(litros * LEI.litro / 5) * 5]);
  so(c.resgates && [`Trator do resgate (${c.resgates}x)`, -LEI.trator * c.resgates]); so(c.furos && [`Conserto de pneu (${c.furos}x)`, -LEI.furo * c.furos]);
  for (const q of new Set(c.quebras)) { const n = c.quebras.filter(x => x === q).length; l.push([`Conserto: ${q.replace(/^[oa]s? |[,:].*$/g, '')}${n > 1 ? ` (${n}x)` : ''}`, -conserto(q) * n]); }
  // ninguém volta devendo: sobra sempre pelo menos um quarto do prêmio
  const soma = l.reduce((s, x) => s + x[1], 0), piso = a50(t.premio / 4); if (soma < piso) l.push(['O jipe clube ajudou no conserto', piso - soma]);
  return { linhas: l, total: Math.max(soma, piso) };
}
