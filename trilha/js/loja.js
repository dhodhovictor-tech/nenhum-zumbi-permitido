// Loja: jipes de um lado, peças e acessórios do outro. O que se compra vai para o galpão, sem dono.
import { GRUPOS, listaDe, nomeLista, camposDe } from './pecas.js';
import { JIPES } from './jipes.js';
import { MODELOS, TIPOS } from './pneus.js';
import { nomeDe, NOTAS } from './oficina.js';
const $ = i => document.getElementById(i), real = v => 'R$ ' + v.toLocaleString('pt-BR');
// prateleiras de cada seção, sem repetir a que serve para frente e trás
const SECOES = GRUPOS.map(g => ({ nome: g.nome, listas: [...new Set(g.campos.map(c => nomeLista(c[0])))] }));

export class Loja {
  // of: a oficina (que é também a garagem); prova(jipe, montagem, campo): mostra no galpão da direita
  constructor(of, prova, aoComprar) {
    this.of = of; this.prova = prova; this.aoComprar = aoComprar; this.ala = 'jipes'; this.secao = SECOES[0].nome; this.lista = null; this.item = null; this.mod = null; this.jipe = null;
    $('loja').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.clique(b); });
  }
  abre(j, onde) {
    this.j = j; this.item = null; this.jipe = null;
    if (onde && onde !== 'pecas' && onde !== 'jipes') { this.ala = 'pecas'; this.secao = SECOES.find(s => s.listas.includes(onde)).nome; this.lista = onde; } else if (onde) this.ala = onde;
    if (this.ala === 'jipes') this.jipe = JIPES.find(q => !this.of.meu(q) && q.preco <= this.of.d.din)?.id || null;
    this.desenha(); this.mostra();
  }
  recado(t, ms = 5000) { $('ljRecado').textContent = t; clearTimeout(this.tr); this.tr = setTimeout(() => { $('ljRecado').textContent = ''; }, ms); }
  mostra() {
    if (this.ala === 'jipes') { const j = JIPES.find(q => q.id === this.jipe); if (j) this.prova(j, this.of.meu(j) ? this.of.montagem(j) : this.of.original(j), null); else this.prova(this.j, this.of.montagem(this.j), null); return; }
    if (!this.item) return this.prova(this.j, this.of.montagem(this.j), this.lista && camposDe(this.lista)[0]);
    const q = this.of.abreChave(this.item), a = this.of.meu(this.j) && this.serve(this.j, q); this.prova(this.j, a && a.x.n < 2 ? a.x.m : this.of.montagem(this.j), a && a.x.n < 2 ? a.c : null);
  }
  // melhor lugar para a peça neste jipe
  serve(j, q) {
    let r = null; for (const c of camposDe(q.l)) { const g = GRUPOS.flatMap(g => g.campos).find(f => f[0] === c); if ((q.p.so && q.p.so !== c) || (g[3] && g[3] !== j.carroceria)) continue; const x = this.of.montagem(j)[c] === q.id ? { n: -1, m: this.of.montagem(j) } : this.of.plano(j, c, q.id); if (!r || x.n < r.x.n) r = { c, x }; }
    return r;
  }
  clique(b) {
    const d = b.dataset, foco = s => document.querySelector('#loja ' + s)?.focus({ preventScroll: true });
    if (d.ala) { this.ala = d.ala; this.item = null; this.desenha(); this.mostra(); foco(`[data-ala="${d.ala}"]`); $('ljCorpo').scrollTop = 0; }
    else if (d.sec) { this.secao = d.sec; this.lista = null; this.item = null; this.desenha(); this.mostra(); foco(`[data-sec="${d.sec}"]`); $('ljCorpo').scrollTop = 0; }
    else if (d.lista) { this.lista = this.lista === d.lista ? null : d.lista; this.item = this.mod = null; this.desenha(); this.mostra(); foco(`[data-lista="${d.lista}"]`); }
    else if (d.mod) { this.mod = this.mod === d.mod ? null : d.mod; this.item = null; this.desenha(); foco(`[data-mod="${d.mod}"]`); }
    else if (d.item) { this.item = this.item === d.item ? null : d.item; this.desenha(); this.mostra(); foco(`[data-item="${d.item}"]`); }
    else if (d.jipe) { this.jipe = d.jipe; this.desenha(); this.mostra(); foco(`[data-jipe="${d.jipe}"]`); }
    else if (d.compra) { const q = this.of.abreChave(d.compra); if (!this.of.compraPeca(d.compra)) return; this.som?.(); this.desenha(); this.recado(`${q.p.nome} foi para o galpão. Monte na oficina.`); foco(`[data-compra="${d.compra}"]`); }
    else if (d.leva) { const j = JIPES.find(q => q.id === d.leva); if (!this.of.compraJipe(j)) return; this.som?.(); this.j = j; this.aoComprar(j); this.desenha(); this.mostra(); this.recado(`O ${j.nome} é seu.`); foco(`[data-jipe="${d.leva}"]`); }
  }
  desenha() {
    const din = this.of.d.din; $('ljCaixa').innerHTML = `Em caixa <b>${real(din)}</b>`;
    $('ljAlas').innerHTML = [['jipes', 'Veículos'], ['pecas', 'Peças e acessórios']].map(([i, n]) => `<button data-ala="${i}" aria-pressed="${this.ala === i}">${n}</button>`).join('');
    $('ljAbas').hidden = this.ala === 'jipes'; $('ljAbas').innerHTML = SECOES.map(s => `<button data-sec="${s.nome}" aria-pressed="${s.nome === this.secao}">${s.nome}</button>`).join('');
    $('ljCorpo').innerHTML = this.ala === 'jipes' ? this.jipes() : this.pecas();
  }
  botao(preco, atr, texto) { const f = preco - this.of.d.din; return `<button class="forte" ${atr}${f > 0 ? ' disabled' : ''}>${f > 0 ? 'Faltam ' + real(f) : texto + ' por ' + real(preco)}</button>`; }
  jipes() {
    return '<div class="lista solto">' + [...JIPES].sort((a, b) => a.preco - b.preco).map(j => { const ab = this.jipe === j.id, meu = this.of.meu(j); return `<div class="item"><button data-jipe="${j.id}" aria-expanded="${ab}"><b>${j.nome}</b><span>${j.base}</span><i>${meu ? 'É seu' : real(j.preco)}</i></button>${ab ? `<div class="det"><p>${j.desc}</p>${meu ? '' : `<p>Vem original de fábrica, sem guincho.</p>` + this.botao(j.preco, `data-leva="${j.id}"`, 'Comprar')}</div>` : ''}</div>`; }).join('') + '</div>';
  }
  pecas() {
    const s = SECOES.find(q => q.nome === this.secao);
    return s.listas.map(l => { const ab = this.lista === l, c = camposDe(l)[0], ps = listaDe(c).filter(p => this.of.preco(c, p.id)), mi = Math.min(...ps.map(p => this.of.preco(c, p.id))); return `<div class="campo"><button class="cab" data-lista="${l}" aria-expanded="${ab}"><span>${nomeDe(l)}</span><b>desde ${real(mi)}</b></button>${ab ? `<div class="lista">${l === 'pneu' ? this.pneus(ps) : ps.map(p => this.peca(l, c, p)).join('')}</div>` : ''}</div>`; }).join('');
  }
  pneus(ps) {
    return TIPOS.map(([t, nome]) => `<h4>${nome}</h4>` + (t === 'fabrica' ? [{ id: 'fabrica', nome: 'Medidas originais', info: 'Os pneus que vieram de fábrica' }] : MODELOS.filter(q => q.tipo === t)).map(q => { const l = ps.filter(p => p.mod === q.id), ab = this.mod === q.id; return l.length ? `<button class="mod" data-mod="${q.id}" aria-expanded="${ab}"><b>${q.nome}</b><span>${q.info}${q.notas ? '. ' + NOTAS(q) : ''}</span><i>desde ${real(Math.min(...l.map(p => p.preco)))}</i></button>${ab ? `<div class="medidas">${l.map(p => this.peca('pneu', 'pneu', p)).join('')}</div>` : ''}` : ''; }).join('')).join('');
  }
  peca(l, c, p) {
    const k = this.of.chave(c, p.id), ab = this.item === k, v = this.of.preco(c, p.id), n = this.of.d.galpao[k] || 0, us = this.of.quemUsa(k);
    let det = ''; if (ab) {
      const q = this.of.abreChave(k), tem = [n && `${n} no galpão`, ...us.map(u => `montado no ${u.j.nome}`)].filter(Boolean).join(', ');
      const cabe = this.of.jipes.map(j => { const a = this.serve(j, q), x = a?.x, ex = x?.faltam?.map(f => ({ ...f, n: f.n - (f.k === k ? 1 : 0) })).filter(f => f.n > 0) || []; return `<li><b>${j.nome}</b>: ${!x ? 'não é deste jipe' : x.n < 0 ? 'já está nele' : x.n === 2 ? `<em class="nao">não cabe. ${x.t}</em>` : (x.n ? `cabe com adaptação${x.custo ? ` de ${real(x.custo)}` : ''}` : 'encaixa direto') + (ex.length ? `, e pede também ${ex.map(f => f.n > 1 || f.k === k ? `mais ${f.n} × ${f.p.nome}` : f.p.nome).join(' e ')}` : '')}</li>`; }).join('');
      det = `<div class="det"><ul>${cabe || '<li>Compre um jipe para ver se cabe.</li>'}</ul>${tem ? `<p>Você já tem: ${tem}.</p>` : ''}${this.botao(v, `data-compra="${k}"`, l === 'pneu' ? 'Comprar o jogo' : 'Comprar')}</div>`;
    }
    return `<div class="item"><button data-item="${k}" aria-expanded="${ab}"><b>${p.medida || p.nome}</b><span>${this.of.dado(l === 'eixo' ? 'dianteiro' : c, p)}</span><i>${real(v)}${n || us.length ? ', você tem' : ''}</i></button>${det}</div>`;
  }
}
