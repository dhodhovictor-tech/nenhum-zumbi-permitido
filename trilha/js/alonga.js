// Toda trilha é escrita curta em trilhas.js, picadas.js e largas.js, e cresce METADE a mais aqui: passagens novas entram no meio, feitas com os obstáculos da própria trilha,
// em outra ordem, espelhados e com outra medida. Nenhuma sai mais funda que a original, então quem passava continua passando; o que muda é aguentar o caminho todo.
// O começo e o último obstáculo ficam onde estavam. As medalhas crescem na conta do tempo que cada trecho leva. Sem sorte: a mesma trilha sai sempre igual.
export const METADE = 0.5;
export const ANDA = { livre: 6.5, atoleiro: 5.5, rio: 3.2, pedras: 2.4, valeta: 3.4, lateral: 4, troncos: 3, pinguela: 3, ovos: 2.2, gelo: 2.6, concreto: 6, degraus: 2.2, melado: 3.6, lajedo: 3.4, matacoes: 1.8, laje: 2.6, leito: 2.6, banhado: 5.5, cascalho: 4.2, vocoroca: 2.6, calcada: 3.2, tocos: 2.4, cava: 4, facao: 3.6, lamacal: 5, ponte: 2.6, asfalto: 5, costela: 3, areiao: 6, duna: 9, lagoa: 4 };
const UNICO = { rio: ['pinguela'] }; // o que a descrição promete que é um só
const SAL = { canion: 1, mirim: 2, rolante: 1, itupava: 1, careiro: 2, altamira: 1, soja: 3, lameirao: 1, escadaria: 2, perdida: 4, viana: 1, graciosa: 35, serrapelada: 3 }; // outra combinação para as trilhas em que a primeira saiu dura ou mole demais (medido com o piloto automático)
const PLANA = ['praia', 'areia', 'aterro', 'varzea', 'plano', 'arenal'], ESPELHA = ['lado', 'torta', 'desvio', 'falha', 'tomba'], FIXO = ['duna', 'ponte', 'concreto', 'gelo', 'degraus', 'lagoa', 'troncos', 'pinguela']; // FIXO: comprimento que não se mexe
const soma = (l, k = 'len') => l.reduce((s, q) => s + (q[k] || 0), 0), c2 = v => Math.round(v * 100) / 100;
export const tempoDe = l => l.reduce((s, q) => s + q.len / (ANDA[q.t] || 3.5), 0);
const dado = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const solto = s => s.t === 'livre' && !s.curvas;

// passagem = o embalo (trechos livres) e o obstáculo que vem depois dele, sempre juntos: duna sem embalo não sobe
function passagens(secoes) {
  const P = []; let p = { l: [], o: [] };
  for (const s of secoes) { if (solto(s) && p.o.length) { P.push(p); p = { l: [], o: [] }; } p[solto(s) ? 'l' : 'o'].push(s); }
  if (p.o.length) { P.push(p); p = { l: [], o: [] }; } return { P, resto: p.l };
}
function varia(p, r, manso) {
  const e = r() < 0.75 ? -1 : 1, novo = s => { const { corte, passo, ...n } = s; for (const k of ESPELHA) if (n[k] != null) n[k] *= e; if (n.fundo && !n.varia) n.fundo = c2(n.fundo * (0.94 + r() * 0.06) * manso); if (manso < 1 && n.alt) n.alt = c2(n.alt * manso); if (n.parede) n.parede = c2(n.parede * (0.92 + r() * 0.1)); if (!FIXO.includes(n.t) && !n.curvas) n.len = Math.round(n.len * (0.92 + r() * 0.08)); return n; };
  return { l: p.l.map(({ corte, ...s }) => ({ ...s })), o: p.o.map(novo) };
}
// onde o trator não vai (Só Monstro) a passagem nova é um pouco mais mansa: é uma tentativa só, e o caminho ficou mais comprido
export function alonga(def, mais = METADE, sal = SAL[def.id] || 0) {
  const { P, resto } = passagens(def.secoes), L = soma(def.secoes), alvo = Math.round(L * mais), n = P.length, r = dado(def.semente * 31 + 7 + sal * 1009), fora = UNICO[def.id] || [];
  const F = P.flatMap((p, i) => p.l.length ? p.o.filter(s => !fora.includes(s.t) && !s.passo).map(s => ({ l: p.l, o: [s], i })) : []), fontes = F.map((_, i) => i); if (!fontes.length || n < 2) return def;
  let bom = null, nota = Infinity;
  for (let v = 0; v < 500 && nota > 1; v++) { // sorteia combinações e fica com a que menos repete e melhor fecha a conta do comprimento
    const saco = fontes.slice(), usa = [], cabe = Array.from({ length: n - 1 }, (_, k) => k + 1); let ob = 0, li = 0;
    while (ob + li < alvo) { if (!saco.length) saco.push(...fontes); const i = saco.splice(r() * saco.length | 0, 1)[0]; if (!cabe.length) for (let k = 1; k < n; k++) cabe.push(k); const onde = cabe.splice(r() * cabe.length | 0, 1)[0]; usa.push({ i, onde }); ob += soma(F[i].o); li += soma(F[i].l); }
    if (r() < 0.5 && usa.length > 1) { const x = usa.pop(); ob -= soma(F[x.i].o); li -= soma(F[x.i].l); }
    const k = (alvo - ob) / li, ord = []; for (let j = 0; j < n; j++) { for (const u of usa) if (u.onde === j) ord.push([F[u.i].o[0].t, F[u.i].i]); for (const s of P[j].o) ord.push([s.t, j]); }
    let q = k < 0.95 ? (0.95 - k) * 90 : k > 1.3 ? (k - 1.3) * 60 : Math.abs(k - 1.08) * 2; if (!(k > 0.7)) q += 50;
    for (let a = 1; a < ord.length; a++) { if (ord[a][0] === ord[a - 1][0]) q += 9; if (a > 1 && ord[a][0] === ord[a - 2][0]) q += 1.2; for (let b = Math.max(0, a - 3); b < a; b++) if (ord[a][1] === ord[b][1] && ord[a][0] === ord[b][0]) q += 2; }
    const c = {}; for (const u of usa) { const t = F[u.i].o[0].t; c[t] = (c[t] || 0) + 1; q += (c[t] - 1) * 1.5; }
    if (q < nota) { nota = q; bom = { usa, k }; }
  }
  const novas = bom.usa.map(u => ({ ...varia(F[u.i], r, def.monstro ? 0.88 : 1), onde: u.onde })), livres = novas.flatMap(p => p.l), falta = alvo - novas.reduce((s, p) => s + soma(p.o), 0), k = falta / soma(livres);
  for (const s of livres) s.len = Math.round(s.len * k);
  livres.sort((a, b) => b.len - a.len)[0].len += falta - soma(livres); // o arredondamento fica no mais comprido
  if (PLANA.some(q => def[q])) { const h = novas.reduce((s, p) => s + soma(p.l, 'sobe') + soma(p.o, 'sobe'), 0), T = soma(livres); for (const s of livres) s.sobe = c2((s.sobe || 0) - h * s.len / T); } // estrada plana continua plana
  const secoes = []; for (let j = 0; j < n; j++) { for (const p of novas) if (p.onde === j) secoes.push(...p.l, ...p.o); secoes.push(...P[j].l, ...P[j].o); } secoes.push(...resto);
  const f = tempoDe(secoes) / tempoDe(def.secoes); def.medalhas = def.medalhas.map(m => Math.round(m * f / 5) * 5); def.secoes = secoes; return def;
}
