// Desafio da semana: a mesma trilha, o mesmo carro emprestado e o mesmo tempo para todo mundo. Sem servidor: o calendário diz a semana, a semana diz o desafio, e o tempo de cada pessoa viaja num código que ela manda para quem quiser.
import { dado } from './encontro.js';
import { doDia } from './eventos.js';
import { JIPES } from './jipes.js';
import { montagemOriginal } from './pecas.js';
import { TRILHAS } from './trilhas.js';
import { TABELA } from './semanas.js';
const HORA = 3600e3, DIA = 24 * HORA, ZERO = 2974; // semana de 28 de dezembro de 2026 é a número 1
// a semana vira na segunda-feira, à meia-noite de Brasília, no mundo todo junto
const dias = ms => Math.floor((ms - 3 * HORA) / DIA) + 3;
export const semanaDe = (ms = Date.now()) => Math.max(1, Math.floor(dias(ms) / 7) - ZERO + 1);
export const faltam = (ms = Date.now()) => 7 - ((dias(ms) % 7) + 7) % 7; // dias até trocar, contando hoje
// como a estrada está: os números que estrada.js usa, iguais para todo mundo
export const TEMPO = {
  seco: { nome: 'Tempo firme, estrada seca', molha: 0.05, rastro: 0.15, hoje: false },
  mole: { nome: 'Parou de chover, mas o barro está mole', molha: 0.55, rastro: 0.4, hoje: false },
  chuva: { nome: 'Chuva, com o barro fundo', molha: 0.85, rastro: 0.5, hoje: true },
  noite: { nome: 'De noite, no farol', molha: 0.3, rastro: 0.3, hoje: false, clima: 'noite' },
  cerracao: { nome: 'Cerração, com a estrada úmida', molha: 0.4, rastro: 0.3, hoje: false, clima: 'neblina' },
};
// cada linha da tabela: trilha, carro, peças trocadas, tempo e os segundos que o piloto de teste levou
export function desafio(n) {
  const [t, jipe, pecas, tempo, T] = TABELA[(n - 1) % TABELA.length], j = JIPES.find(q => q.id === jipe), m = montagemOriginal(j); for (const p of pecas.split(' ').filter(Boolean)) { const [c, v] = p.split('='); m[c] = isNaN(v) ? v : +v; } m.cor = j.cores?.[n % j.cores.length] || m.cor;
  return { n, t: TRILHAS.find(q => q.id === t), j, m, tempo, T };
}
export function pista(D) {
  const { nome, clima, ...st } = TEMPO[D.tempo], d = doDia(D.t, { sorte: dado(D.n * 7919 + 13), estrada: { ...st, ponte: 0, temPonte: false, choveu: 0, ruim: 0, paga: 0, firma: 0 } }); d.estrada = undefined; if (clima) d.clima = clima; { const nu = doDia(D.t, { sorte: dado(1), forca: [] }), mais = Math.max(0, d.medalhas[0] - nu.medalhas[0]); d.medalhas = metas(D).map(m => m + mais); } d.semana = D.n; return d;
}
// meta pelo piloto de teste neste carro, e não pela trilha: carro fraco tem meta de carro fraco
export const metas = D => [1.1, 1.4, 2].map(k => Math.round(D.T * k / 5) * 5);
export const PREMIO = { ouro: 9000, prata: 6000, bronze: 4000, nada: 2500 };

// ---- o código: semana, tempo em décimos, medalha e apelido, com conferência. Letras que se confundem ficam de fora
const L = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', soma = b => b.reduce((s, x) => Math.imul(s ^ x, 16777619) >>> 0, 2166136261 ^ 0xba770); export const MED = ['ouro', 'prata', 'bronze', null];
export const apelido = s => { let r = ''; for (const c of String(s || '').replace(/[^\p{L}\p{N} .\-]/gu, '').replace(/\s+/g, ' ').trim()) { if (new TextEncoder().encode(r + c).length > 16) break; r += c; } return r.trim(); };
export function codigo({ n, t, m, nome }) {
  const d = Math.min(65535, Math.round(t * 10)), b = [n >> 8 & 63 | Math.max(0, m ? MED.indexOf(m) : 3) << 6, n & 255, d >> 8, d & 255, ...new TextEncoder().encode(apelido(nome))], h = soma(b); b.push(h & 255, h >>> 8 & 255);
  let bits = 0, k = 0, s = ''; for (const x of b) { bits = bits << 8 | x; k += 8; while (k >= 5) { s += L[bits >>> k - 5 & 31]; k -= 5; } bits &= (1 << k) - 1; } if (k) s += L[bits << 5 - k & 31]; return 'BC-' + s;
}
// aceita a mensagem inteira colada; devolve null se não houver código bom
export function leCodigo(texto) {
  const s = /BC-\s*([2-9A-HJ-NP-Z]{9,40})/i.exec(String(texto))?.[1].toUpperCase(); if (!s) return null; const b = []; let bits = 0, k = 0; for (const c of s) { bits = bits << 5 | L.indexOf(c); k += 5; if (k >= 8) { b.push(bits >>> k - 8 & 255); k -= 8; } bits &= (1 << k) - 1; }
  const c = b.splice(-2), h = soma(b); if (b.length < 4 || c[0] !== (h & 255) || c[1] !== (h >>> 8 & 255)) return null; const t = (b[2] << 8 | b[3]) / 10; if (!(t > 5)) return null;
  return { n: (b[0] & 63) << 8 | b[1], m: MED[b[0] >> 6], t, nome: apelido(new TextDecoder().decode(new Uint8Array(b.slice(4)))) || 'Sem nome' };
}

// ---- o que fica guardado: g = { n, nome, eu: { t, m }, vezes, pago, amigos: [{ nome, t, m }], antes: [{ n, t, m }] }
export function vira(g, n) { g ||= {}; if (g.n === n) return g; const antes = g.eu ? [{ n: g.n, ...g.eu }, ...(g.antes || [])].slice(0, 12) : g.antes || []; return { n, nome: g.nome || '', eu: null, vezes: 0, pago: 0, amigos: [], antes }; }
// guarda o tempo; devolve { melhor, ganho } (ganho = o que falta pagar do prêmio desta medalha)
export function marca(g, t, m, paga = true) { t = Math.round(t * 10) / 10; g.vezes++; const melhor = !g.eu || t < g.eu.t, ordem = x => x ? MED.indexOf(x) : 3; if (melhor) g.eu = { t, m: !g.eu || ordem(m) <= ordem(g.eu.m) ? m : g.eu.m }; else if (ordem(m) < ordem(g.eu.m)) g.eu.m = m; const vale = paga ? PREMIO[m || 'nada'] : 0, ganho = Math.max(0, vale - g.pago); g.pago += ganho; return { melhor, ganho }; }
export function junta(g, x) { if (x.n !== g.n) return x.n < g.n ? 'velho' : 'adiante'; if (g.nome && x.nome === g.nome && g.eu && x.t === g.eu.t) return 'seu'; const a = g.amigos.find(q => q.nome === x.nome); if (a) { if (x.t >= a.t) return 'igual'; a.t = x.t; a.m = x.m; return 'melhorou'; } if (g.amigos.length >= 40) return 'cheio'; g.amigos.push({ nome: x.nome, t: x.t, m: x.m }); return 'entrou'; }
export const placar = g => [...(g.eu ? [{ ...g.eu, nome: g.nome || 'Você', eu: 1 }] : []), ...g.amigos].sort((a, b) => a.t - b.t);
export const diz = t => `${Math.floor(Math.round(t * 10) / 600)}:${(Math.round(t * 10) % 600 / 10).toFixed(1).padStart(4, '0').replace('.', ',')}`;
