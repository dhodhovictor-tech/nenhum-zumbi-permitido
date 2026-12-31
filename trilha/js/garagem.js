// O que é seu: dinheiro, jipes e peças. Sem tela, roda no Node.
// Peça não pertence a jipe nenhum: ou está montada em um deles, ou está na prateleira do galpão. Montar tira da prateleira e devolve a que saiu.
// Peça de preço zero ("sem turbo", "original") é a ausência de peça: não ocupa prateleira.
import { trouxe } from './buscas.js';
import { GRUPOS, listaDe, nomeLista, camposDe, peca, acerta, montagemOriginal, monta } from './pecas.js';
import { JIPES } from './jipes.js';
import { PNEU_ANTIGO } from './pneus.js';
import { encaixa } from './encaixe.js';
import { AJUDAS, INICIO, LEI } from './carreira.js';
import * as DG from './desgaste.js';
import { comeca, lembra, travaCarro, travaPeca } from './nivel.js';
import { etapasDe, naOficina, manco, crua, desconto, anda, temMotor, falta, foraDaPlaca, antigo, VISTORIA, valePlaca } from './antigos.js';
const CAMPOS = GRUPOS.flatMap(g => g.campos.map(c => c[0])), cem = v => Math.round(v / 10) * 10;

export class Garagem {
  constructor(guarda) {
    this.g = guarda; const s = guarda.le('oficina', null), d = s || {};
    this.d = { clube: d.clube && typeof d.clube === 'object' ? { moral: 0, sede: 0, caixa: 0, vai: [], passeio: null, foi: 0, feitos: 0, ...d.clube, gente: d.clube.gente || {} } : undefined, clubeL: d.clubeL, livre: !!s && d.livre !== false, din: Number.isFinite(d.din) ? d.din : INICIO, meus: d.meus, galpao: d.galpao, est: d.est || {}, n: d.n || 0, feitas: d.feitas || {}, m: { livre: d.m?.livre || {}, carreira: d.m?.carreira || {} }, tem: d.tem || {}, ajuda: d.ajuda || 0, quadro: d.quadro || null, serie: d.serie || 0, enc: d.enc || null, rest: d.rest || {}, obra: d.obra || {}, placa: d.placa || {}, ritmo: d.ritmo || {}, achado: d.achado || null, leilao: d.leilao ? { n: d.leilao.n || 0, volta: d.leilao.volta || 0 } : undefined, defeitos: d.defeitos || undefined, acervo: d.acervo ? 1 : undefined, perdidos: d.perdidos || {}, pedacos: d.pedacos || {}, favor: d.favor ? { n: d.favor.n || 0 } : undefined, ultimoEm: d.ultimoEm || 0, foto: d.foto ? { leva: !!d.foto.leva, vistos: d.foto.vistos || [], achou: !!d.foto.achou } : undefined, trouxe: d.trouxe || {}, achadoEm: d.achadoEm || 0, exped: d.exped || {}, selos: d.selos || {}, turma: d.turma || {}, melhor3: d.melhor3 || null, rival: d.rival || null, rivalEm: d.rivalEm || 0, rivalUlt: d.rivalUlt || '', defesa: d.defesa || null, defesaEm: d.defesaEm || 0, salvos: d.salvos || null, estrada: d.estrada || {}, gasto: d.gasto || {}, gastoP: d.gastoP || {}, serv: d.serv || {}, xp: Number.isFinite(d.xp) ? d.xp : undefined, ja: d.ja, cart: d.cart, pistas: d.pistas, fez: d.fez, mon: d.mon };
    this.confereSalvos(); this.migra(!!s); this.veioDeAntes = comeca(this.d, !!s); if (this.veioDeAntes) this.salva(); // o nível chegou depois: a história de quem já jogava vira experiência
    // reforço de caixa, uma vez só, para quem já vinha jogando (garagem nova começa com o INICIO de sempre)
    if (this.d.ajuda < AJUDAS.length) { if (s && (this.d.meus.length || this.d.n)) this.d.din += this.ganhou = AJUDAS.slice(this.d.ajuda).reduce((a, b) => a + b, 0); this.d.ajuda = AJUDAS.length; if (s) this.salva(); }
  }
  salva() { lembra(this.d); this.g.poe('oficina', this.d); }
  // Montagem salva antes das regras de encaixe: tira o que não cabe na vida real e, na carreira, devolve o dinheiro
  confereSalvos() {
    this.voltou = {}; let volta = 0, mudou = false;
    for (const modo of ['livre', 'carreira']) for (const j of JIPES) {
      const a = this.d.m[modo][j.id]; if (!a || a.v >= 5) continue; const b = acerta(j, a), tem = this.d.tem[j.id] || {}; mudou = true;
      if (PNEU_ANTIGO[a.pneu]) a.pneu = PNEU_ANTIGO[a.pneu]; for (const [x, y] of Object.entries(PNEU_ANTIGO)) if (tem['pneu:' + x]) { delete tem['pneu:' + x]; tem['pneu:' + y] = 1; }
      if (tem['relacao:4.89']) { delete tem['relacao:4.89']; tem['relacao:4.88'] = 1; }
      for (const g of GRUPOS) for (const [c] of g.campos) if (a[c] !== undefined && a[c] !== b[c] && a[c] !== 4.89 && c !== 'frente' && listaDe(c).some(q => q.id === a[c])) { (this.voltou[j.id] ||= new Set()).add(peca(c, a[c]).nome); if (modo === 'carreira' && tem[c + ':' + a[c]]) { delete tem[c + ':' + a[c]]; volta += peca(c, a[c]).preco; } }
      this.d.m[modo][j.id] = b;
    }
    this.d.din += volta; this.devolvido = volta; if (mudou) this.salva();
  }
  // saves antigos: primeiro ganham a lista de jipes, depois as peças compradas por jipe viram peças soltas
  migra(havia) {
    const d = this.d, eu = d.livre; d.livre = false;
    if (Array.isArray(d.meus)) d.meus = d.meus.filter(i => JIPES.some(j => j.id === i));
    else {
      d.meus = JIPES.filter(j => Object.keys(d.tem[j.id] || {}).length).map(j => j.id); for (const i of d.meus) d.tem[i]['guincho:gu1'] = 1;
      for (const i of Object.keys(d.m.carreira)) if (!d.meus.includes(i)) delete d.m.carreira[i];
      if (!d.meus.length && havia) d.din = Math.max(INICIO, INICIO + d.din - 8000);
    }
    if (!d.galpao) {
      d.galpao = {};
      for (const i of d.meus) {
        const j = JIPES.find(q => q.id === i), m = this.montagem(j), o = this.original(j), tem = d.tem[i] || {};
        for (const k of Object.keys(tem)) { if (k === 'kit' || k.startsWith('ad:')) continue; const [c, x] = k.split(':'), id = c === 'relacao' ? +x : x; delete tem[k]; if (nomeLista(c) && listaDe(c).some(p => p.id === id) && m[c] !== id && o[c] !== id) this.guardaPeca(this.chave(c, id), 1); }
        for (const c of CAMPOS) if (m[c] !== o[c]) this.guardaPeca(this.chave(c, o[c]), 1);
      }
    }
    d.livre = eu;
  }

  // ---- jipes
  get modo() { return this.d.livre ? 'livre' : 'carreira'; }
  get jipes() { return this.d.livre ? JIPES : JIPES.filter(j => this.d.meus.includes(j.id)); }
  meu(j) { return this.d.livre || this.d.meus.includes(j.id); }
  // na carreira o jipe vem pelado: sem guincho
  original(j = this.j) { return { ...montagemOriginal(j), ...(this.d.livre ? {} : { guincho: 'gu0' }) }; }
  montagem(j = this.j) { return acerta(j, (this.meu(j) && this.d.m[this.modo][j.id]) || this.original(j)); }
  recebe(v) { this.d.din = Math.max(0, this.d.din + Math.round(v)); this.salva(); }
  compraJipe(j) { if (j.resgate || travaCarro(this.d, j.id) || this.meu(j) || this.d.din < j.preco) return false; this.d.din -= j.preco; this.d.meus.push(j.id); this.#limpa(j); this.salva(); return true; }
  #limpa(j) { for (const o of [this.d.m.carreira, this.d.tem, this.d.rest, this.d.obra, this.d.placa, this.d.trouxe, this.d.gasto, this.d.serv, this.d.defeitos || {}]) delete o[j.id]; }
  // o jipe vai embora com o que estiver montado: peça melhor que a de fábrica soma, pior desconta
  // carro ganho em duelo, em favor ou no martelo não tem preço de loja: quem compra só paga parte da obra
  basePreco(j) { return ['duelo', 'favores', 'bombeiros', 'leilao'].includes(j.resgate?.jeito) ? etapasDe(j).reduce((s, e) => s + e.custo, 0) * 0.75 : j.preco * LEI.revendeJipe; }
  valeJipe(j) { const m = this.montagem(j), o = this.original(j); return Math.max(0, Math.round((this.basePreco(j) * (this.placaPreta(j) ? 1 + valePlaca(j) : 1) - desconto(this.d, j) - this.cansaco(j) + CAMPOS.reduce((s, c) => s + (this.preco(c, m[c]) - this.preco(c, o[c])) * LEI.revendePeca, 0)) / 50) * 50); }
  podeVender(j) { return !this.d.livre && this.meu(j) && this.d.meus.some(i => i !== j.id && anda(this.d, i)); } // sempre sobra um que ande
  vendeJipe(j) { if (!this.podeVender(j)) return 0; const v = this.valeJipe(j); this.d.din += v; this.d.meus = this.d.meus.filter(i => i !== j.id); this.#limpa(j); this.salva(); return v; }

  // ---- antigos: restauração por etapas e placa preta. As regras estão em antigos.js
  anda(j) { return anda(this.d, j.id); }
  mexe(j) { return temMotor(this.d, j.id); } // com o motor feito já dá para trocar peça, mesmo sem poder sair
  emObra(j) { return !!j.resgate && !this.anda(j); }
  porFazer(j) { return this.d.livre ? [] : falta(this.d.rest[j.id]); }
  placaPreta(j) { return !this.d.livre && !!this.d.placa[j.id]; }
  // o que o desenho do carro precisa saber
  estado(j) { const r = this.d.livre ? null : this.d.rest[j.id] || null; return { velho: r, placaP: this.placaPreta(j), ...manco(j, r), nome: this.nome(j) }; }
  nome(j) { return j.resgate?.antes && !this.d.livre && this.d.rest[j.id] ? j.resgate.antes : j.nome; } // o Brucutu só ganha o nome quando a obra acaba
  naOficina(j) { return naOficina(this.d, j.id); }
  // ---- desgaste (desgaste.js): o que cansou, a revisão e os dias dela
  gastoDe(j) { return this.d.livre ? null : this.d.gasto[j.id] || {}; }
  // o carro montado como ele está hoje, cansado
  cansado(j, esp) { return this.d.livre ? esp : DG.cansa(esp, this.d.gasto[j.id]); }
  rodou(j, esp, uso, km, tempo, quebras) { return this.d.livre || !this.d.meus.includes(j.id) ? [] : DG.roda(this.d.gasto[j.id] ||= {}, esp, uso, km, tempo, quebras); }
  // quem compra desconta a revisão que falta
  cansaco(j) { const G = this.d.gasto[j.id]; if (!G || this.d.livre) return 0; const e = monta(j, this.montagem(j)); return DG.itensDe(e).reduce((s, i) => s + DG.custo(i.id, e) * Math.min(1, G[i.id] || 0) * 0.6, 0); }
  emRevisao(j) { return this.d.livre ? null : this.d.serv[j.id] || null; }
  // sem outro carro que ande, a oficina passa você na frente e cobra por isso
  orcamento(j, ids) { const o = DG.orca(ids, monta(j, this.montagem(j)), !this.d.meus.some(i => i !== j.id && anda(this.d, i) && !this.d.serv[i])); if ((this.d.clube?.sede || 0) >= 2) { o.custo = Math.round(o.custo * 0.08) * 10; o.dias = Math.max(0, o.dias - 1); o.mutirao = 1; } return o; }
  revisa(j, ids) {
    const o = this.orcamento(j, ids), G = this.d.gasto[j.id] ||= {}; if (this.d.livre || !ids.length || this.emRevisao(j) || this.naOficina(j)) return { ok: false }; if (this.d.din < o.custo) return { ok: false, t: `Faltam R$ ${(o.custo - this.d.din).toLocaleString('pt-BR')}.` };
    this.d.din -= o.custo; if (o.dias) this.d.serv[j.id] = { falta: o.dias, dias: o.dias, ids }; else for (const i of ids) G[i] = 0; this.salva(); return { ok: true, ...o };
  }
  // paga e começa a etapa: ela só fica pronta quando passam os dias de oficina
  restaura(j, et) {
    const o = this.naOficina(j); if (o) return { ok: false, t: `A oficina faz uma etapa por vez: esta espera ${o.falta > 1 ? o.falta + ' dias' : '1 dia'}.` };
    const r = this.d.rest[j.id], E = etapasDe(j, this.d), q = E.find(q => q.id === et); if (!r || r[et] || !q) return { ok: false }; const c = q.custo - (q.busca?.preco || 0); if (q.busca && !trouxe(this.d, j.id, et)) return { ok: false, t: `Falta a peça: ${q.busca.peca}. Ela só existe a ${q.busca.dias} dias daqui.` };
    if (q.depois && !r[q.depois]) return { ok: false, t: q.depois === 'lataria' ? 'Primeiro a lataria: tinta em cima de ferrugem não dura um inverno.' : `Primeiro: ${E.find(e => e.id === q.depois).nome.toLowerCase()}.` }; if (this.d.din < c) return { ok: false, t: `Faltam R$ ${(c - this.d.din).toLocaleString('pt-BR')}.` };
    this.d.din -= c; if (q.busca) delete this.d.trouxe[j.id][et]; this.d.obra[j.id] = { et, falta: q.dias }; this.salva(); return { ok: true, dias: q.dias, nome: q.nome };
  }
  // mais uma volta para casa: a oficina trabalhou n dias em cada carro. Devolve o que ficou pronto
  passaDia(n = 1) {
    this.d.n++; const L = []; for (const [i, o] of Object.entries(this.d.obra)) { const j = JIPES.find(q => q.id === i); if (!j || !this.d.rest[i]) { delete this.d.obra[i]; continue; } o.falta -= n; if (o.falta <= 0) { delete this.d.obra[i]; L.push({ j, ...this.termina(j, o.et) }); } }
    for (const [i, o] of Object.entries(this.d.serv)) { const j = JIPES.find(q => q.id === i); o.falta -= n; if (!j || o.falta <= 0) { delete this.d.serv[i]; if (j) { for (const k of o.ids) (this.d.gasto[i] ||= {})[k] = 0; L.push({ j, nome: 'Revisão' }); } } } this.salva(); return L;
  }
  termina(j, et) {
    const r = this.d.rest[j.id], q = etapasDe(j).find(q => q.id === et); r[et] = 1;
    // a obra já vem com as peças: elas entram no lugar das que estavam no mato, e o que você tinha posto por conta própria vai para a prateleira
    if (q.poe) { const m = this.montagem(j), o = montagemOriginal(j), c0 = crua(j); for (const k of q.poe) { if (listaDe(k) && m[k] !== c0[k]) this.guardaPeca(this.chave(k, m[k]), 1); m[k] = o[k]; } this.d.m.carreira[j.id] = m; }
    const fim = !falta(r).length; if (fim) delete this.d.rest[j.id]; this.salva(); return { fim, nome: q.nome };
  }
  // vistoria da placa preta: o que ainda impede, ou nada
  impede(j) { return !antigo(j) ? ['não tem 30 anos'] : [...(this.porFazer(j).length ? ['falta restaurar ' + this.porFazer(j).map(e => etapasDe(j).find(q => q.id === e).nome.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' e $1')] : []), ...foraDaPlaca(j, this.montagem(j))]; }
  vistoria(j) { if (this.d.livre || this.placaPreta(j) || this.d.din < VISTORIA || this.impede(j).length) return false; this.d.din -= VISTORIA; this.d.placa[j.id] = 1; this.salva(); return true; }
  confereA(j) { if (this.placaPreta(j) && foraDaPlaca(j, this.montagem(j)).length) { delete this.d.placa[j.id]; this.semPlaca = j; } } // mexeu na originalidade: a placa vai embora
  // trocar para esta montagem faria perder a placa?
  perderia(j, m) { return this.placaPreta(j) && foraDaPlaca(j, m).length > 0; }

  // ---- peças soltas. chave = 'lista:id'
  preco(c, id) { return id === 'gu1' && !this.d.livre ? LEI.guincho : peca(c, id).preco; }
  chave(c, id) { return nomeLista(c) + ':' + id; }
  abreChave(k) { const [l, x] = k.split(':'), c = camposDe(l)[0], id = l === 'relacao' ? +x : x; return { k, l, c, id, p: peca(c, id), preco: this.preco(c, id) }; }
  guardaPeca(k, n) { const q = this.abreChave(k); if (!q.preco) return; const v = (this.d.galpao[k] || 0) + n; if (v > 0) this.d.galpao[k] = v; else delete this.d.galpao[k]; }
  soltas(lista) { return Object.keys(this.d.galpao).map(k => ({ ...this.abreChave(k), n: this.d.galpao[k] })).filter(q => !lista || q.l === lista); }
  compraPeca(k) { const q = this.abreChave(k); if (this.d.livre || !q.preco || this.d.din < q.preco || travaPeca(this.d, q.l, q.p)) return false; this.d.din -= q.preco; this.guardaPeca(k, 1); delete this.d.gastoP[k]; this.salva(); return true; }
  vale(k) { return cem(this.abreChave(k).preco * LEI.revendePeca); }
  vendePeca(k) { if (this.d.livre || !this.d.galpao[k]) return 0; const v = this.vale(k); this.guardaPeca(k, -1); this.d.din += v; this.salva(); return v; }
  quemUsa(k) { const r = []; if (!this.d.livre) for (const j of this.jipes) { if (!this.mexe(j)) continue; const m = this.montagem(j); for (const c of camposDe(k.split(':')[0])) if (this.chave(c, m[c]) === k) r.push({ j, c }); } return r; }

  // ---- montar
  temAd(j) { return k => this.d.livre || !!this.d.tem[j.id]?.['ad:' + k]; }
  // o que falta na prateleira para o jipe sair de A e ficar em B
  falta(A, B) {
    const dif = {}; if (this.d.livre) return [];
    for (const c of CAMPOS) if (A[c] !== B[c]) { const a = this.chave(c, A[c]), b = this.chave(c, B[c]); dif[a] = (dif[a] || 0) + 1; dif[b] = (dif[b] || 0) - 1; }
    return Object.keys(dif).map(k => ({ ...this.abreChave(k), n: -(dif[k] + (this.d.galpao[k] || 0)) })).filter(q => q.preco && q.n > 0 && dif[q.k] < 0);
  }
  // e se eu montar? n: 0 encaixa, 1 com adaptação, 2 não cabe; custo = mão de obra da adaptação; faltam = peças que não estão no galpão
  plano(j, campo, id) { const m = this.montagem(j), x = encaixa(j, m, campo, id, this.temAd(j)); if (x.n === 2) return x; x.faltam = this.falta(m, x.m); if (this.d.livre) x.custo = 0; return x; }
  // a peça gasta vai gasta para a prateleira, e a que entra traz o cansaço dela
  #levaGasto(j, A, N) { const P = this.d.gastoP, G = this.d.gasto[j.id] ||= {}; for (const [c, i] of Object.entries(DG.DA_PECA)) if (A[c] !== N[c]) { const k = id => this.preco(c, id) ? this.chave(c, id) : j.id + ':' + this.chave(c, id); if (G[i]) P[k(A[c])] = Math.max(P[k(A[c])] || 0, G[i]); else delete P[k(A[c])]; G[i] = P[k(N[c])] || 0; delete P[k(N[c])]; } }
  poe(j, N, itens = []) {
    const A = this.montagem(j); if (!this.d.livre) { this.#levaGasto(j, A, N); for (const c of CAMPOS) if (A[c] !== N[c]) { this.guardaPeca(this.chave(c, A[c]), 1); } for (const c of CAMPOS) if (A[c] !== N[c]) this.guardaPeca(this.chave(c, N[c]), -1); const t = this.d.tem[j.id] ||= {}; for (const a of itens) t['ad:' + a.k] = 1; }
    if (A.cambio !== N.cambio) N.marchas = null; if (A.caixa !== N.caixa) N.reduzida = null; if (A.turbo !== N.turbo) { const b = peca('turbo', N.turbo).bar; N.pressao = Math.min(b || 0.7, Math.max(0.5, (b || 1) * 0.7, (peca('motor', N.motor).fab?.bar || 0) + 0.3)); }
    this.d.m[this.modo][j.id] = N; this.confereA(j);
  }
  instala(j, campo, id) { const x = this.plano(j, campo, id); x.ok = x.n < 2 && !x.faltam.length && x.custo <= this.d.din; if (x.ok) { this.d.din -= x.custo; this.poe(j, x.m, x.itens); this.salva(); } return x; }
  // tira a peça e põe no lugar a de fábrica ou outra que esteja guardada, sem gastar nada
  tira(j, campo) {
    const m = this.montagem(j), l = nomeLista(campo), ids = [this.original(j)[campo], ...listaDe(campo).filter(p => !this.preco(campo, p.id)).map(p => p.id), ...this.soltas(l).sort((a, b) => b.preco - a.preco).map(q => q.id)];
    for (const id of ids) { if (id === m[campo]) continue; const x = this.plano(j, campo, id); if (x.n < 2 && !x.faltam.length && !x.custo) { this.poe(j, x.m, x.itens); return { id, x }; } } return null;
  }
  // a peça está em outro jipe: tira de lá e monta aqui. Se o outro ficar sem, os dois trocam entre si
  puxa(j, campo, id) {
    const k = this.chave(campo, id), antes = JSON.stringify(this.d), minha = this.chave(campo, this.montagem(j)[campo]); let preso = null, x = null;
    for (const u of this.quemUsa(k).filter(u => u.j !== j)) {
      this.guardaPeca(minha, 1); const t = this.tira(u.j, u.c);
      if (t) { x = this.instala(j, campo, id); if (x.ok) { this.guardaPeca(minha, -1); this.salva(); return { ...x, de: u.j, ficou: peca(u.c, t.id) }; } } else preso ||= u.j;
      this.d = JSON.parse(antes);
    }
    this.salva(); return { ok: false, preso, ...(x || {}) , ...(x ? { ok: false } : {}) };
  }
  // tudo de fábrica outra vez, se as peças ainda forem suas
  volta(j) { const N = this.original(j), f = this.falta(this.montagem(j), N); if (!f.length) { this.poe(j, N); this.salva(); } return f; }
}
