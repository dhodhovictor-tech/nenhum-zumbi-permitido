// Desgaste: o que cansa num carro que roda, só na carreira. d.gasto[carro] = { oleo, pneu, freio, embreagem, rolamento, suspensao }, de 0 (novo) a 1 (vencido), e passa disso se ninguém arruma.
// Até a metade não muda nada. Daí para a frente o carro vai perdendo, e o que quebra na trilha é a peça que já estava cansada: aqui só mudam os números que a física já usa.
// Sem tela: só contas, para dar para testar fora do navegador. `uso` é o que a física contou na trilha (fisica.js).
import { peca } from './pecas.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), a10 = v => Math.round(v / 10) * 10;
const F = e => Math.sqrt(e.massa / 1500), eixos = e => (e.eixos?.length || 2) / 2;
// gasta(uso, km, tempo): quanto uma trilha come. custo(esp): mão de obra e peça. dias: 0 sai na hora
export const ITENS = [
  { id: 'oleo', nome: 'Óleo e filtros', diz: 'Vencido, o motor esquenta e perde força', dias: 0, gasta: (u, km, T) => 0.065 + Math.min(0.06, T / 60 * 0.006), custo: e => 320 * F(e) },
  { id: 'pneu', nome: 'Pneus', diz: 'Careca agarra menos e corta fácil', dias: 0, gasta: (u, km) => 0.018 + km * 0.00012 + Math.min(0.09, u.pat * 0.00025), custo: e => Math.max(900 * F(e) * eixos(e), peca('pneu', e.m.pneu).preco * 0.3) },
  { id: 'freio', nome: 'Freios', diz: 'Gasto, demora a segurar na descida', dias: 0, gasta: (u, km) => 0.02 + km * 0.00006 + Math.min(0.06, u.fre * 0.0014) + Math.min(0.05, u.lama * 0.00016), custo: e => 480 * F(e) * eixos(e) },
  { id: 'embreagem', nome: 'Embreagem', diz: 'Cansada, patina quando o motor faz força', dias: 2, so: e => !e.auto, gasta: u => 0.012 + Math.min(0.25, u.emb * 0.008), custo: e => Math.max(850 * F(e), peca('embreagem', e.m.embreagem).preco * 0.3) },
  { id: 'rolamento', nome: 'Rolamentos e cruzetas', diz: 'Com barro dentro, a ponta de eixo e o semieixo quebram antes', dias: 1, gasta: u => 0.02 + Math.min(0.08, u.lama * 0.0002), custo: e => 520 * F(e) * eixos(e) },
  { id: 'suspensao', nome: 'Suspensão', diz: 'Bucha e amortecedor vencidos entregam a pancada para a mola', dias: 1, gasta: u => 0.02 + Math.min(0.2, u.sur * 0.008), custo: e => Math.max(650 * F(e) * eixos(e), peca('amortecedor', e.m.amortecedor).preco * 0.3) },
];
const TABELA = 2.2; // quanto a oficina cobra: uma trilha dura gasta uns 10% do que ela paga
export const itensDe = e => ITENS.filter(i => !i.so || i.so(e)), item = id => ITENS.find(i => i.id === id), custo = (id, e) => a10(item(id).custo(e) * TABELA);
export const peso = g => lim(((g || 0) - 0.5) / 0.5, 0, 1.5);
export const estadoDe = g => g >= 1 ? 'vencido' : g > 0.75 ? 'no fim' : g > 0.5 ? 'começa a pesar' : g > 0.25 ? 'bom' : 'novo';
// põe o cansaço no carro montado
export function cansa(esp, G) {
  if (!G) return esp; const k = i => peso(G[i]), o = k('oleo'), p = k('pneu'), r = k('rolamento'), s = k('suspensao');
  if (p) esp.pn = { ...esp.pn, barro: esp.pn.barro * (1 - 0.09 * p), pedra: esp.pn.pedra * (1 - 0.08 * p), areia: esp.pn.areia * (1 - 0.04 * p), chao: esp.pn.chao * (1 - 0.1 * p), furo: esp.pn.furo - 30 * p };
  if (o) { esp.cansado = (esp.cansado || 1) * (1 - 0.1 * o); esp.frio *= 1 - 0.14 * o; } if (G.freio) esp.freia = (esp.freia || 1) * (1 - 0.4 * k('freio')); if (!esp.auto) esp.segEmb *= 1 - 0.3 * k('embreagem');
  if (r) { esp.capD *= 1 - 0.2 * r; esp.capT *= 1 - 0.2 * r; } if (s) { esp.aguenta *= 1 - 0.4 * s; esp.amort *= 1 - 0.2 * s; } return esp;
}
// terminou uma trilha: soma, e devolve o que venceu agora. Peça que quebrou e foi trocada volta mais nova
const TROCOU = [[/semieixo|homocin|ponta de eixo/, 'rolamento'], [/amortecedor|coilover|mola|bra/, 'suspensao']];
export function roda(G, esp, uso, km, tempo, quebras = []) { const venceu = []; for (const [r, i] of TROCOU) if (G[i] && quebras.some(q => r.test(q))) G[i] = Math.round(G[i] * 400) / 1000; for (const i of itensDe(esp)) { const a = G[i.id] || 0, b = G[i.id] = Math.round(Math.min(1.5, a + i.gasta(uso, km, tempo)) * 1000) / 1000; if (a < 1 && b >= 1) venceu.push(i); } return venceu; }
// revisão: preço de um item ou de vários (três ou mais juntos têm 10% de desconto) e quantos dias o carro fica
export const orca = (ids, e, urgente) => { const c = ids.reduce((s, i) => s + custo(i, e), 0) * (ids.length > 2 ? 0.9 : 1), dias = Math.max(0, ...ids.map(i => item(i).dias)); return urgente && dias ? { custo: a10(c * 1.2), dias: 0, urgente: true } : { custo: a10(c), dias }; };
export const POR_FAZER = 0.3, porFazer = (G, e) => itensDe(e).filter(i => (G?.[i.id] || 0) >= POR_FAZER).map(i => i.id);
// o cansaço é da peça: pneu, embreagem e amortecedor levam o deles para a prateleira
export const DA_PECA = { pneu: 'pneu', embreagem: 'embreagem', amortecedor: 'suspensao' };
