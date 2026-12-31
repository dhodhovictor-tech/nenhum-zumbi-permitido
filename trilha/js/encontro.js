// Encontro de jipeiros: cinco provas com data marcada, em cinco categorias. Sem tela: só regras, para dar para testar no Node.
//   trilhao   três trilhas seguidas sem passar na oficina: vale a soma dos tempos, e o que quebrar segue quebrado
//   atoleiro  poço comprido que vai afundando: duas tentativas, vale o metro mais longe, sem guincho
//   subida    rampa que vai ficando em pé: três tentativas, vale a maior altura
//   raid      regularidade: em cada ponto escondido perde 1 ponto por segundo atrasado e 2 por segundo adiantado
//   trial     cinco zonas de pedra entre estacas, sem relógio: perde ponto quem encosta, para ou dá ré (trial.js)
// Na carreira cada prova abre por 4 corridas e fecha por outras 4, sempre com duas ou três abertas. Cada categoria corre uma vez por edição.
import { ANDA } from './alonga.js'; import { TRILHAS } from './trilhas.js';
import { montagemOriginal } from './pecas.js';
import { deEpoca, antigo } from './antigos.js';
import { secoesDe } from './trial.js';

export const PROVAS = ['trilhao', 'atoleiro', 'subida', 'raid', 'trial'], CATS = ['original', 'preparado', 'monstro', 'caminhao', 'classico'], TENTA = { atoleiro: 2, subida: 3 };
export const PROVA = {
  trilhao: { nome: 'Trilhão de fim de semana', diz: 'Três trilhas seguidas, sem passar na oficina. Ganha a menor soma de tempo, e o que quebrar na primeira segue quebrado até o fim.' },
  atoleiro: { nome: 'Prova de atoleiro', diz: 'Um poço comprido que vai ficando mais fundo. Duas tentativas, sem guincho: vale até onde você chegar.' },
  subida: { nome: 'Subida impossível', diz: 'Uma rampa que vai ficando em pé. Três tentativas: vale a maior altura.' },
  raid: { nome: 'Raid de regularidade', diz: 'Não é corrida: ganha quem passar mais perto do tempo certo em cada ponto escondido. Adiantado perde o dobro.' },
  trial: { nome: 'Trial de pedra', diz: 'Cinco zonas de pedra entre estacas, sem relógio. Encostar na estaca perde 5 pontos, dar ré 3, parar 1. Ganha quem perder menos.' },
};
export const CAT = { original: 'Original', preparado: 'Preparado', monstro: 'Monstro', caminhao: 'Caminhão', classico: 'Clássicos' }, DIZCAT = { original: 'peças de fábrica', preparado: 'mexido, com pneu menor que 37"', monstro: 'pneu de 37" ou mais', caminhao: 'todos os caminhões', classico: 'mais de 30 anos, preparo de época e pneu até 33" ou o de fábrica' };
const JANELA = 4, CICLO = 8, a50 = v => Math.round(v / 50) * 50, lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const dado = s => { let x = (s * 2654435761 ^ 0x9e3779b9) >>> 0; return () => { x = (x + 0x6d2b79f5) >>> 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// ---- categoria sai do veículo montado: acessório, guincho e cor não tiram ninguém da original
const LIVRES = ['guincho', 'guinchoT', 'cinta', 'patesca', 'bateria', 'prancha', 'hilift', 'compressor', 'luz', 'teto', 'bagageiro', 'frente', 'rodas', 'parachoque', 'marchas', 'reduzida', 'pressao', 'mola', 'v', 'cor', 'corRoda', 'galao', 'faixa', 'corF', 'quebra', 'faixaP', 'retro', 'volante', 'banco', 'adesivo'];
export function categoria(j, esp) { if (esp.cam) return 'caminhao'; const o = montagemOriginal(j); if (esp.pn.d >= 36.6 && (j.gaiola || esp.m.pneu !== o.pneu)) return 'monstro'; return Object.keys(o).every(c => LIVRES.includes(c) || esp.m[c] === undefined || esp.m[c] === o[c]) ? 'original' : 'preparado'; }

// antigo com preparo de época corre também na Clássicos, à escolha de quem se inscreve
export const categorias = (j, esp) => [categoria(j, esp), ...(antigo(j) && deEpoca(j, esp.m) ? ['classico'] : [])];

// ---- datas: n = corridas já feitas
const FASE = { trilhao: 0, atoleiro: 2, subida: 4, raid: 6, trial: 1 }; // meio ciclo de diferença entre trilhao e subida, e entre atoleiro e raid
export function data(tipo, n) { const k = n + CICLO - FASE[tipo] + (tipo === 'atoleiro' ? 4 : tipo === 'raid' ? 4 : 0), f = k % CICLO; return { ed: Math.floor(k / CICLO), aberta: f < JANELA, faltam: f < JANELA ? JANELA - f : CICLO - f }; }
// que trilhas servem para cada categoria, conforme as estrelas que a pessoa já tem
export const serve = { original: (t, T) => !t.preparo && !t.monstro && !t.areia && t.estrelas <= lim(T, 4, 14), preparado: (t, T) => (t.preparo || 0) < 2 && !t.monstro && t.estrelas <= lim(T, 6, 30), monstro: (t, T) => !t.monstro && t.estrelas >= Math.min(8, T) && t.estrelas <= Math.max(12, T), caminhao: (t, T) => !t.preparo && !t.monstro && !t.areia && (t.fechada || 0) < 0.6 && t.estrelas <= lim(T, 4, 16), classico: (t, T) => (t.preparo || 0) < 1 && !t.monstro && !t.areia && t.estrelas <= lim(T, 4, 18) };
export const SOLTAS = ['atoleiro', 'subida', 'trial']; // provas com pista própria
export const poolDe = (cat, T) => TRILHAS.filter(t => serve[cat](t, T));
const BASES = TRILHAS.filter(t => !t.areia && !t.canion && !t.paredao && !t.aterro && !t.taipa && !t.concreto && !t.asfalto && !t.amazonia && !t.arenal && !t.varzea && t.clima !== 'noite' && !t.gelo && !t.costao && !t.tepui);
// uma edição: onde é, quais trilhas e quanto paga, por categoria. Guarda no save para não mudar no meio
export function edicao(tipo, ed, T) {
  const r = dado(ed * 97 + PROVAS.indexOf(tipo) * 13 + 5), base = BASES[r() * BASES.length | 0], e = { ed, base: base.id, uf: base.uf, cats: {} };
  for (const c of CATS) {
    let p = poolDe(c, T); const n = tipo === 'trilhao' ? 3 : 1; let ts;
    if (SOLTAS.includes(tipo)) ts = []; else {
      const uf = {}; for (const t of p) (uf[t.uf] ||= []).push(t); const bons = Object.values(uf).filter(l => l.length >= n); let l = bons.length && tipo === 'trilhao' ? bons[r() * bons.length | 0] : p; l = l.slice().sort((a, b) => b.estrelas - a.estrelas || b.premio - a.premio).slice(0, tipo === 'trilhao' ? 5 : 14);
      while (l.length > n) l.splice(r() * l.length | 0, 1); ts = l.sort((a, b) => a.premio - b.premio);
    }
    const P = ts.length ? ts.reduce((s, t) => s + t.premio, 0) : p.reduce((s, t) => s + t.premio, 0) / p.length, K = { trilhao: [2.2, 1.3, 0.8, 0.15], raid: [2.4, 1.4, 0.8, 0.2], atoleiro: [2, 1.1, 0.6, 0.2], subida: [2, 1.1, 0.6, 0.2], trial: [2.2, 1.2, 0.7, 0.2] }[tipo];
    e.cats[c] = { t: ts.map(t => t.id), paga: K.slice(0, 3).map(k => a50(P * k)), taxa: a50(P * K[3]) };
  }
  return e;
}
// põe em dia as edições guardadas em d.enc
// até a v62 quem demorava 3,5 s para chegar no obstáculo era eliminado com 0 m: devolve a inscrição e reabre essas provas, uma vez só
function refaz(d) { const E = d.enc; if (E.refeito) return; E.refeito = 1; for (const p of ['atoleiro', 'subida']) for (const c of CATS) { const k = p + ':' + c, e = E.ed[p]; if (e && E.foi[k] === e.ed && !E.tro[k]) { delete E.foi[k]; d.din += e.cats[c].taxa; } } }
// edição guardada antes da Clássicos existir ganha só essa categoria
export function agenda(d, T) { const E = d.enc ||= { ed: {}, foi: {}, tro: {}, refeito: 1 }; refaz(d); for (const p of PROVAS) { const q = data(p, d.n); if (E.ed[p]?.ed !== q.ed) E.ed[p] = edicao(p, q.ed, T); else if (!E.ed[p].cats.classico) E.ed[p].cats.classico = edicao(p, q.ed, T).cats.classico; } return E; }
export const jaFoi = (d, p, c) => !d.livre && d.enc.foi[p + ':' + c] === d.enc.ed[p].ed;

// ---- arenas: a prova de barro e a rampa são pistas montadas na terra do estado que recebe o encontro
export const POCO = { original: [0.1, 0.6, 70], preparado: [0.22, 1.35, 120], monstro: [0.3, 1.6, 130], caminhao: [0.2, 1.05, 100], classico: [0.24, 1.6, 130] }; // fundo na entrada, no fim, e comprimento
export const RAMPA = { original: [54, 32, 2.2], preparado: [56, 36, 2.2], monstro: [60, 42, 2.2], caminhao: [58, 32, 2.2], classico: [56, 38, 2.3] }; // comprimento, altura e quanto a inclinação cresce
export function arena(tipo, cat, e, esp) { // esp: só o trial precisa, a porta é na medida do carro
  const b = TRILHAS.find(t => t.id === e.base), livre = (len, x) => ({ t: 'livre', len, sobe: 0, ...x }); let secoes;
  if (tipo === 'atoleiro') { const [f0, f1, len] = POCO[cat]; secoes = [livre(30), { t: 'atoleiro', len, fundo: f1, cresce: f0 / f1, w: 0.9, larg: 18.5, clareira: true }, livre(26)]; }
  else if (tipo === 'trial') secoes = secoesDe(cat, e.ed, esp);
  else { const [len, sobe, arco] = RAMPA[cat]; secoes = [livre(26), livre(len, { sobe, arco, clareira: true, rampa: true }), livre(30)]; }
  return { ...b, id: 'arena-' + tipo, nome: PROVA[tipo].nome, fim: 'Fim', arena: tipo, prova: tipo, monstro: undefined, preparo: undefined, desc: '', curva: 0, lados: [0.05, 0.05], secoes, eventos: [], regos: 0, pocas: 0, raizes: 0, pedra: 0.1, capim: 0, fechada: 0, fauna: [], bichos: undefined, medalhas: [60, 90, 120], ...Object.fromEntries(['pontoes', 'granito', 'blocos', 'orgaos', 'chapada', 'arenito', 'quartzito', 'marcos', 'pico', 'basalto', 'trilhos', 'saca'].map(k => [k, undefined])), fervedouros: undefined, clima: ['noite', 'neblina'].includes(b.clima) ? 'serra' : b.clima, semente: b.semente + e.ed * 7 };
}

// ---- adversários: apelido, carro da categoria e quanto anda bem (0 = o melhor)
const APELIDOS = ['Barriga', 'Teco', 'Alemão', 'Cabeça', 'Mineiro', 'Parafuso', 'Pastel', 'Gordo', 'Canela', 'Toco', 'Pardal', 'Bigode', 'Jacaré', 'Gavião', 'Coruja', 'Bagre', 'Graxa', 'Formiga', 'Trovão', 'Sabiá', 'Cascudo', 'Bigorna', 'Chimarrão', 'Pinhão', 'Biela', 'Capivara'];
const CARROS = { original: ['cinquentao', 'bandeira', 'samuca', 'troller', 'defender', 'jimny', 'f75', 'hilux', 'l200', 'tr4', 'ranger', 'triton', 'javali', 'montez', 'cherokee', 'd20', 'rural', 'bandpic', 'niva', 'rubicon'], preparado: ['troller', 'samuca', 'bandeira', 'defender', 'l200', 'hilux30', 'engesa', 'troller32', 'frontier40', 'carajas', 'cherokee', 'montez', 'f1000', 'rubicon', 'bandpic'], monstro: ['troller', 'bandeira', 'marrua', 'f75', 'engesa', 'c303', 'f250', 'defender', 'troller32', 'gaiola', 'gaiola'], caminhao: ['u406', 'u1300', 'la1113', 'ee15'], classico: ['cinquentao', 'cinquentao', 'f75', 'f75', 'bandeira', 'bandeira', 'samuca', 'engesa', 'javali', 'carajas', 'f1000', 'd20', 'defender', 'c303', 'rural', 'rural', 'bandpic', 'niva', 'baja'] };
export function rivais(tipo, cat, e, N = 7) {
  const r = dado(e.ed * 31 + PROVAS.indexOf(tipo) * 7 + CATS.indexOf(cat) * 3 + 77), A = APELIDOS.slice(), C = CARROS[cat]; return Array.from({ length: N }, (_, k) => ({ nome: A.splice(r() * A.length | 0, 1)[0], jipe: C[r() * C.length | 0], q: lim((k + r() * 0.9) / N, 0, 1), s: r() * 1e6 | 0 }));
}
// quanto cada um fez. trilhao: segundos da etapa; raid: pontos perdidos; atoleiro e subida: metros
export const NIVEL = { atoleiro: { original: [46, 20], preparado: [88, 30], monstro: [97, 40], caminhao: [58, 25], classico: [82, 26] }, subida: { original: [11, 5.5], preparado: [11.5, 5.5], monstro: [18.5, 7.5], caminhao: [9, 3.5], classico: [11.2, 5.4] },
  trial: { original: [1, 40], preparado: [9, 60], monstro: [16, 85], caminhao: [9, 70], classico: [4, 45] } }; // pontos perdidos, medido com o piloto automático (teste/trial.mjs)
// ritmo do trilhão, em partes da medalha de ouro: [quem anda melhor, quem anda pior]. Medido com o piloto automático em cada categoria: carro monstro bem tocado faz metade do ouro
export const RITMO = { original: [0.82, 1.4], preparado: [0.66, 1.25], monstro: [0.47, 1.05], caminhao: [0.85, 1.5], classico: [0.8, 1.4] };
export function resultado(tipo, cat, rv, op = {}) {
  const r = dado(rv.s + (op.etapa || 0) * 101), x = (r() - 0.5) * 0.14;
  if (tipo === 'trilhao') { const [a, b] = RITMO[cat]; return Math.round(op.medalhas[0] * (a + (b - a) * lim(rv.q + x * 2, 0, 1.1)) + (r() < 0.12 ? 60 : 0)); }
  if (tipo === 'raid') return Math.max(3, Math.round((op.pcs || 8) * (0.9 + 5.2 * rv.q ** 1.3 + x * 4)));
  if (tipo === 'trial') { const [m, p] = NIVEL.trial[cat]; return Math.max(0, Math.round(m + (p - m) * lim(rv.q ** 1.2 + x, 0, 1.05))); }
  const [m, p] = NIVEL[tipo][cat]; return +(m + (p - m) * lim(rv.q + x, 0, 1.05)).toFixed(1);
}
export const maior = tipo => tipo === 'atoleiro' || tipo === 'subida'; // ganha o número maior
// classificação: lista [{ nome, jipe, v, eu }] em ordem
export const classifica = (tipo, l) => l.slice().sort((a, b) => (maior(tipo) ? b.v - a.v : a.v - b.v) || (b.eu ? 1 : 0) - (a.eu ? 1 : 0));

// ---- tentativa no poço e na rampa: q = metros além da entrada, t = relógio. Só conta tempo parado depois de entrar: a chegada até lá não gasta nada
export const PARADO = 3.5;
export function zeraTentativa(p) { p.dentro = false; p.ult = 0; p.quando = 0; }
export function segueTentativa(p, q, t) {
  if (!p.dentro) { if (q <= 0) return ''; p.dentro = true; p.ult = q; p.quando = t; } else if (q > p.ult + 0.3) { p.ult = q; p.quando = t; }
  return t - p.quando > PARADO ? 'parou' : p.ult - q > 2.5 ? 're' : '';
}

// ---- raid: tempo certo em cada ponto da trilha, e onde ficam os pontos escondidos
export { ANDA };
export function livroDeBordo(T, cat) { // T = Terreno montado
  const a = T.largada + 3, passo = 2, L = [0]; for (let z = a; z < T.chegada; z += passo) L.push(L.at(-1) + passo / (ANDA[T.trecho(z).t] || 3.5)); const k = (T.def.medalhas[0] * 0.45 + T.def.medalhas[1] * 0.55) * { original: 1.05, preparado: 0.98, monstro: 0.94, caminhao: 1.2, classico: 1.04 }[cat] / L.at(-1);
  const certo = z => { const q = lim((z - a) / passo, 0, L.length - 1), i = Math.min(L.length - 2, q | 0); return k * (L[i] + (L[i + 1] - L[i]) * (q - i)); }, n = lim(Math.round((T.chegada - a) / 55), 5, 9), r = dado(T.def.semente), pcs = Array.from({ length: n }, (_, i) => i === n - 1 ? T.chegada - 0.5 : a + (T.chegada - a) * (i + 0.75 + (r() - 0.5) * 0.4) / n); return { certo, pcs };
}
export const perde = dif => Math.round(dif > 0 ? dif : -dif * 2); // dif = passou − certo
