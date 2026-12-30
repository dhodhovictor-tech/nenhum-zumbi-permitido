// Loja: jipes de um lado, peças e acessórios do outro. O que se compra vai para o galpão, sem dono.
import { GRUPOS, listaDe, nomeLista, camposDe, temCampo } from './pecas.js';
import { JIPES } from './jipes.js';
import { MODELOS, TIPOS } from './pneus.js';
import { nomeDe, NOTAS } from './oficina.js';
// altura do pneu em polegadas cheias, como se fala na trilha: 265/75 R16 é um "32" e o 38,5 fica com os 38. Os de fábrica têm a medida na descrição
const alt = p => Math.ceil(p.d - 0.5), medida = p => p.medida || (p.mod === 'fabrica' && p.info.match(/^[\dx,./-]+( R[\d.]+)?/)?.[0]) || p.nome;
const $ = i => document.getElementById(i), real = v => 'R$ ' + v.toLocaleString('pt-BR');
// prateleiras de cada seção, sem repetir a que serve para frente e trás
const SECOES = GRUPOS.map(g => ({ nome: g.nome, listas: [...new Set(g.campos.map(c => nomeLista(c[0])))] }));

export class Loja {
  // of: a oficina (que é também a garagem); prova(jipe, montagem, campo): mostra no galpão da direita
  constructor(of, prova, aoComprar) {
    this.of = of; this.prova = prova; this.aoComprar = aoComprar; this.ala = 'jipes'; this.secao = SECOES[0].nome; this.lista = null; this.item = null; this.med = 0; this.jipe = null;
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
    let r = null; for (const c of camposDe(q.l)) { const g = GRUPOS.flatMap(g => g.campos).find(f => f[0] === c); if ((q.p.so && q.p.so !== c) || !temCampo(g, j)) continue; const x = this.of.montagem(j)[c] === q.id ? { n: -1, m: this.of.montagem(j) } : this.of.plano(j, c, q.id); if (!r || x.n < r.x.n) r = { c, x }; }
    return r;
  }
  clique(b) {
    const d = b.dataset, foco = s => document.querySelector('#loja ' + s)?.focus({ preventScroll: true });
    if (d.ala) { this.ala = d.ala; this.item = null; this.desenha(); this.mostra(); foco(`[data-ala="${d.ala}"]`); $('ljCorpo').scrollTop = 0; }
    else if (d.sec) { this.secao = d.sec; this.lista = null; this.item = null; this.desenha(); this.mostra(); foco(`[data-sec="${d.sec}"]`); $('ljCorpo').scrollTop = 0; }
    else if (d.lista) { this.lista = this.lista === d.lista ? null : d.lista; this.item = null; this.med = 0; this.desenha(); this.mostra(); foco(`[data-lista="${d.lista}"]`); }
    else if (d.med) { this.med = +d.med; this.item = null; this.desenha(); this.mostra(); const v = document.querySelector('#loja .outra') || document.querySelector('#loja [data-med]'); v?.focus({ preventScroll: true }); v?.closest('.campo').scrollIntoView({ block: 'start' }); }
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
  // pneus: primeiro as alturas, e ao tocar numa vêm todos os pneus dela, separados pela medida exata
  pneus(ps) {
    const tem = this.of.meu(this.j), cabe = l => tem && l.some(p => this.of.plano(this.j, 'pneu', p.id).n < 2), usa = tem && listaDe('pneu').find(p => p.id === this.of.montagem(this.j).pneu);
    if (!this.med) {
      const g = {}; for (const p of ps) (g[alt(p)] ||= []).push(p);
      return `<p class="nota">Escolha a medida.${tem ? ` As mais claras cabem no ${this.j.nome} do jeito que ele está.` : ''}</p><div class="alturas">${Object.keys(g).map(Number).sort((a, b) => a - b).map(a => { const l = g[a], meu = usa && alt(usa) === a, da = cabe(l); return `<button data-med="${a}"${da || !tem ? ' class="da"' : ''}><b>${a}"</b><span>${meu ? 'no carro' : l.length + (l.length > 1 ? ' pneus' : ' pneu')}</span></button>`; }).join('')}</div>`;
    }
    const l = ps.filter(p => alt(p) === this.med), g = new Map(); for (const p of l.sort((a, b) => a.d - b.d || a.larg - b.larg || a.preco - b.preco)) { const m = medida(p); if (!g.has(m)) g.set(m, []); g.get(m).push(p); }
    return `<button class="outra" data-med="0"><b>Pneus de ${this.med}"</b><i>Ver outra medida</i></button>` + [...g].map(([m, q]) => `<h4>${m}</h4>` + q.map(p => this.peca('pneu', 'pneu', p)).join('')).join('');
  }
  pneu(p) { const q = MODELOS.find(q => q.id === p.mod), n = (v, d) => v.toLocaleString('pt-BR', { maximumFractionDigits: d }); return `${(TIPOS.find(t => t[0] === p.tipo) || TIPOS.at(-1))[1]}. ${q ? q.info + '. ' : ''}${n(p.d, 1)}" de altura por ${n(p.larg * 100, 0)} cm de largura, ${n(p.massa, 1)} kg cada${q?.notas ? '. ' + NOTAS(q) : ''}`; }
  peca(l, c, p) {
    const k = this.of.chave(c, p.id), ab = this.item === k, v = this.of.preco(c, p.id), n = this.of.d.galpao[k] || 0, us = this.of.quemUsa(k);
    let det = ''; if (ab) {
      const q = this.of.abreChave(k), tem = [n && `${n} no galpão`, ...us.map(u => `montado no ${u.j.nome}`)].filter(Boolean).join(', ');
      const cabe = this.of.jipes.map(j => { const a = this.serve(j, q), x = a?.x, ex = x?.faltam?.map(f => ({ ...f, n: f.n - (f.k === k ? 1 : 0) })).filter(f => f.n > 0) || []; return `<li><b>${j.nome}</b>: ${!x ? 'não é deste jipe' : x.n < 0 ? 'já está nele' : x.n === 2 ? `<em class="nao">não cabe. ${x.t}</em>` : (x.n ? `cabe com adaptação${x.custo ? ` de ${real(x.custo)}` : ''}` : 'encaixa direto') + (ex.length ? `, e pede também ${ex.map(f => f.n > 1 || f.k === k ? `mais ${f.n} × ${f.p.nome}` : f.p.nome).join(' e ')}` : '')}</li>`; }).join('');
      det = `<div class="det"><ul>${cabe || '<li>Compre um jipe para ver se cabe.</li>'}</ul>${tem ? `<p>Você já tem: ${tem}.</p>` : ''}${this.botao(v, `data-compra="${k}"`, l === 'pneu' ? 'Comprar o jogo' : 'Comprar')}</div>`;
    }
    return `<div class="item"><button data-item="${k}" aria-expanded="${ab}"><b>${p.medida ? MODELOS.find(q => q.id === p.mod).nome : p.nome}</b><span>${l === 'pneu' ? this.pneu(p) : this.of.dado(l === 'eixo' ? 'dianteiro' : c, p)}</span><i>${real(v)}${n || us.length ? ', você tem' : ''}</i></button>${det}</div>`;
  }
}
