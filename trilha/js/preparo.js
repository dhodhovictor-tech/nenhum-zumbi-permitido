// Trilha que não é para qualquer jipe: o que cada degrau pede e quanto o trator ajuda. Sem tela: só regras, para dar para testar fora do navegador.
//   sem preparo: o trator resgata sempre e, na terceira vez no mesmo lugar, atravessa o jipe
//   preparo 1 e 2: três resgates, sempre de volta para antes do obstáculo
//   monstro: trator nenhum
import { peca } from './pecas.js';
export const degrau = t => t.monstro ? 3 : t.preparo || 0;
export const TRATOR = [Infinity, 3, 3, 0], limite = t => TRATOR[degrau(t)];
const PEDE = [null, { pneu: 33, sobe: 2, trava: 1 }, { pneu: 35, sobe: 4, trava: 1, kgfm: 28, guincho: 1 }, { pneu: 38, sobe: 4, trava: 2, kgfm: 45, eixo: 38 }];
const RECEITA = ['', 'pneu 33 lameiro, suspensão erguida e bloqueio', 'pneu 35 a 37 lameiro, suspensão de 4", bloqueio, guincho e motor mexido', 'pneu 38 a 42 lameiro, eixo pesado, suspensão de 4" ou mais, bloqueio nos dois eixos e motor forte'];
export const pede = t => t.areia ? 'pneu 33 todo-terreno (lameiro cava a duna), murcho, suspensão erguida e bloqueio' : RECEITA[degrau(t)];
// o que ainda falta no jipe montado (e = o que monta() devolve); lista vazia quer dizer pronto
export function falta(t, e) {
  const p = PEDE[degrau(t)], l = []; if (!p) return l;
  if (e.pn.d < p.pneu - 0.6) l.push(`pneu de ${p.pneu}" (está com ${Math.round(e.pn.d)}")`); else if (t.areia ? e.pn.barro > 1.2 : e.pn.barro < 1.25) l.push(t.areia ? 'pneu todo-terreno no lugar do lameiro, que cava a duna' : 'pneu lameiro');
  if (peca('altura', e.m.altura).sobe < p.sobe && !((e.cam && e.livreEixo > 0.3) || e.gaiola)) l.push(`suspensão de ${p.sobe}"`);
  const tr = [e.blD, e.blT].filter(b => (b?.trava || 0) >= 0.7).length; if (tr < p.trava && !(e.so2 && tr)) l.push(p.trava > 1 ? 'bloqueio nos dois eixos' : 'bloqueio');
  if (p.guincho && !e.guincho.forca) l.push('guincho');
  if (p.kgfm && e.curva.kgfm < p.kgfm) l.push('motor mais forte');
  if (p.eixo && Math.min(peca('dianteiro', e.m.dianteiro).pn, peca('traseiro', e.m.traseiro).pn) < p.eixo) l.push('eixo pesado');
  return l;
}
// rebocado para casa: paga o guincheiro e cada puxada do trator, mas nunca mais da metade do que tem no bolso
export const REBOQUE = 450, contaReboque = (resgates, trator, din) => Math.min(Math.floor(din / 2), REBOQUE + resgates * trator);
