// Defesa Civil: depois da enchente, levar remédio ao posto, tirar gente ilhada e abrir caminho, com a água subindo até fechar a estrada.
// Sem tela: só regras, para dar para testar fora do navegador. O que se vê está em salvamento.js, e o chão e a água em terreno.js.
//   Na carreira o chamado aparece de vez em quando (d.defesa = { t, ate }) e some depois de umas corridas. d.salvos guarda { n: chamados feitos, g: gente salva, c: chamados completos }
import { TRILHAS } from './trilhas.js';
import { aberta } from './carreira.js';
import { CARGAS, cabeNo, deCarga } from './fretes.js';
import { FOLGA, LUGAR, doRio } from './eventos.js';
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), a50 = v => Math.round(v / 50) * 50;

export const VALE = 50, duro = t => !!t.preparo; // quanto do remédio tem de chegar inteiro; trilha que pede carro preparado
export const DURA = 3, FECHOU = 0.6; // corridas que o chamado espera; parte que se recebe quando a água fecha a estrada antes
// só onde tem rio de verdade para encher e chão que aguente a cena: fora da areia, dos aterros e da beira do cânion
export const serveTrilha = t => !t.monstro && !['aterro', 'canion', 'paredao', 'taipa', 'areia', 'arenal', 'varzea'].some(k => t[k]) && t.secoes.some(s => s.t === 'rio' && !s.varia) && t.secoes.every(s => s.t !== 'rio' || s.varia || s.fundo <= 0.9) && vagas(t).length >= 4;
export const ONDE = () => TRILHAS.filter(serveTrilha);
export const serveCarro = id => cabeNo(id).lugares >= 2; // gaiola e Fusca Baja não têm onde levar ninguém
export const lugares = id => Math.min(10, cabeNo(id).lugares);

// trechos livres onde cabe uma parada: [z do meio, comprimento, inclinação]
export function vagas(t) { let z = 24; const l = []; t.secoes.forEach((s, k) => { if (k && k < t.secoes.length - 1 && s.t === 'livre' && !s.curvas && !s.corte && s.len >= 18 && Math.abs(s.sobe || 0) < s.len * 0.32) l.push([z + s.len / 2, s.len, Math.abs(s.sobe || 0) / s.len]); z += s.len; }); return l; }

// o plano do dia: um posto no começo, a gente espalhada pelo resto, e árvore no caminho
//   parada: { tipo: 'posto' | 'casa' | 'beira' | 'abrigo', z, fundo, boca, n: pessoas }
const TAM = { posto: { fundo: 6, boca: 8 }, casa: { fundo: 7.6, boca: 8.4 }, beira: { fundo: 3, boca: 5.5 }, abrigo: { fundo: 7, boca: 10 } };
export const PARADA = { posto: 7, casa: n => 5 + 2 * n, beira: n => 2.5 + 1.3 * n }; // segundos parado em cada uma
export const CALMA = { jipe: 0.92, camionete: 0.92, caminhao: 1.38, dodge: 1.2 }; // quanto do tempo de bronze a água dá: o caminhão leva muito mais gente, mas anda devagar. A Dodge está cansada, e o quartel sai mais cedo com ela
export function planeja(t, cabe, sorte = Math.random, calma = CALMA.jipe) {
  const V = vagas(t), nv = V.length, grupos = cabe >= 3 && nv >= 5 ? 3 : 2, iP = nv >= 6 ? Math.round(sorte() * (nv > 8 ? 2 : 1)) : 0, resto = V.map((_, i) => i).filter(i => i > iP);
  let ant = -1; const pega = Array.from({ length: grupos }, (_, k) => resto[ant = lim(Math.floor((k + 0.25 + sorte() * 0.5) * resto.length / grupos), ant + 1, resto.length - grupos + k)]), plano = pega.slice().sort((a, b) => V[a][2] - V[b][2]), casas = new Set(plano.slice(0, grupos === 3 && sorte() < 0.6 ? 2 : 1)); // casa ilhada vai no chão mais plano
  const N = Array.from({ length: grupos }, (_, k) => Math.floor(cabe / grupos) + (k < cabe % grupos ? 1 : 0)), ev = [{ t: 'parada', tipo: 'posto', z: V[iP][0], l: 1, n: 0, ...TAM.posto }];
  pega.forEach((i, k) => { const tipo = casas.has(i) ? 'casa' : 'beira'; ev.push({ t: 'parada', tipo, z: V[i][0], l: 1, n: N[k], cao: k === grupos - 1 ? 1 : 0, s: sorte() * 99 | 0, ...TAM[tipo] }); });
  const usadas = new Set([iP, ...pega]), sobra = V.map((_, i) => i).filter(i => !usadas.has(i)), pode = (LUGAR[t.id] || '').split(' '), quais = [pode.includes('gigante') && sorte() < 0.8 ? 'gigante' : 'arvore', 'arvore', ...(pode.includes('barreira') ? ['barreira'] : [])].slice(0, nv >= 7 ? 3 : 2);
  for (const q of quais) { if (!sobra.length) break; const i = sobra.splice(sorte() * sobra.length | 0, 1)[0]; ev.push({ t: q, z: V[i][0] + 1, l: sorte() < 0.5 ? -1 : 1 }); }
  const L = t.secoes.reduce((s, q) => s + q.len, 24); ev.push({ t: 'parada', tipo: 'abrigo', z: L + 2, l: 1, n: 0, ...TAM.abrigo }); ev.sort((a, b) => a.z - b.z);
  const fecham = ev.filter(e => e.t === 'arvore' || e.t === 'gigante'), folga = PARADA.posto + 5 + ev.reduce((s, e) => s + (e.tipo === 'casa' || e.tipo === 'beira' ? PARADA[e.tipo](e.n) + 6 : FOLGA[e.t] || 0), 0);
  return { eventos: ev, folga: Math.round(folga), T: Math.round(t.medalhas[2] * calma + folga), gente: cabe, arvores: fecham.length };
}
// a trilha do dia do chamado: chuva forte, rio enchendo, e a meta das medalhas já com as paradas
export function diaDaDefesa(t, id, sorte = Math.random) { const p = planeja(t, lugares(id), sorte, id === 'w200' ? CALMA.dodge : CALMA[cabeNo(id).classe]); return { ...t, clima: 'chuva', molhado: Math.max(t.molhado || 0, 0.5), secoes: doRio(t, { sorte }), eventos: p.eventos, medalhas: t.medalhas.map(m => m + p.folga), defesa: p }; }
// quanto a água já subiu (0 a 1) no segundo s: devagar no começo, depressa no fim
export const cheia = (s, T) => lim(s / T, 0, 1) ** 1.3;

// ---- a carga
export function remedios(t, id) { const c = CARGAS.find(q => q.id === 'remedio'), classe = cabeNo(id).classe, n = { jipe: 3, camionete: 7, caminhao: 14 }[classe]; return { ...deCarga({ ...t, estrelas: 0 }, { ...c, classe, t: 'caixas de remédio', n: [n, n] }, id, 1, false, 'defesa'), q: 'defesa' }; }
export const passageiros = n => ({ id: 'ilhados', tipo: 'pessoas', t: 'gente ilhada', item: 'gente', un: 75, n, kg: 75 * n, sens: 0.8, tom: 32, traje: 'roca' });

// ---- o andamento
export class Missao {
  constructor(t, plano) { this.t = t; this.plano = plano; this.T = plano.T; this.entregou = 0; this.vida = 0; this.salvos = 0; this.abriu = 0; this.cao = 0; }
  sobra(s) { return Math.max(0, this.T - s); }
  entrega(vida) { this.entregou = 1; this.vida = Math.round(lim(vida, 0, 100)); }
  pega(e) { this.salvos += e.n; if (e.cao) this.cao = 1; }
  get completo() { return !!this.entregou && this.vida >= VALE && this.salvos >= this.plano.gente && this.abriu >= this.plano.arvores; }
}
// a conta no fim. chegou: 1 no abrigo com o carro; 0 a água fechou (ou o carro ficou) e o resto foi de helicóptero
export function conta(M, { chegou = 1, tempo = 0 } = {}) {
  const P = M.t.premio, G = M.plano.gente, l = [], k = chegou ? 1 : FECHOU, junta = (a, v) => { const x = a50(v * k); l.push([a, x]); };
  if (M.entregou) junta(M.vida < VALE ? `Remédio estragado: só ${M.vida}% prestou` : `Remédio no posto${M.vida >= 88 ? '' : ` (${M.vida}% inteiro)`}`, M.vida < VALE ? 0 : P * 0.35 * (M.vida >= 88 ? 1 : M.vida / 100));
  if (M.salvos) junta(`${M.salvos} de ${G} pessoas tiradas da água`, P * (0.3 + 0.17 * G ** 0.65) * M.salvos / G); if (M.abriu) junta(M.abriu > 1 ? `${M.abriu} árvores fora da estrada` : 'Árvore fora da estrada', P * 0.09 * M.abriu);
  if (chegou && M.completo) junta('Chamado completo, com sobra de tempo', P * (0.15 + 0.35 * M.sobra(tempo) / M.T));
  return { linhas: l, total: l.reduce((s, q) => s + q[1], 0), completo: !!chegou && M.completo };
}
// guarda no histórico. Só conta gente e chamado de quem está na carreira
export function anota(d, M, fim) { const s = d.salvos = { n: 0, g: 0, c: 0, ...(d.salvos || {}) }; s.n++; s.g += M.salvos; if (fim.completo) { s.c++; if (duro(M.t)) s.p = (s.p || 0) + 1; } d.defesa = null; d.defesaEm = d.n + 4; return s; }

// ---- quando chama: na carreira, de quatro em quatro corridas mais ou menos. Santa Catarina e Rio Grande do Sul chamam mais, e de preferência onde a pessoa já andou
export function renovaDefesa(d, meus, sorte = Math.random) {
  if (d.defesa && (d.n >= d.defesa.ate || !ONDE().some(t => t.id === d.defesa.t))) { d.defesa = null; d.defesaEm = d.n + 2; }
  // enchente de verdade é em estrada ruim: com quatro delas abertas, as leves saem da lista
  if (!d.defesa && d.n >= 4 && d.n >= (d.defesaEm || 0) && meus.some(serveCarro) && sorte() < 0.6) { const A = ONDE().filter(t => aberta(t, d.est)), firme = A.filter(t => t.nivel !== 'Leve'), l = (firme.length >= 4 ? firme : A).flatMap(t => Array(1 + (t.uf === 'SC' || t.uf === 'RS') + 2 * !!d.feitas?.[t.id] + 2 * duro(t)).fill(t)); if (l.length) d.defesa = { t: l[Math.min(l.length - 1, sorte() * l.length | 0)].id, ate: d.n + DURA }; }
  return d.defesa;
}
export const treino = (id, sorte = Math.random) => { const l = ONDE(); return l[Math.min(l.length - 1, sorte() * l.length | 0)].id; }; // modo livre
// quanto pode render, para o cartão
export const rende = (t, id) => { const n = lugares(id), M = Object.assign(new Missao(t, { T: 1, gente: n, arvores: 2 }), { entregou: 1, vida: 100, salvos: n, abriu: 2 }); return conta(M, { tempo: 0.8 }).total; };
