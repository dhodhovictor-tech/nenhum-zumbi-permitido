// Loja: jipes de um lado, peças e acessórios do outro. O que se compra vai para o galpão, sem dono.
import { FAVORES, FAZENDA, conversou, feitos, trilhaDoFavor, trilhaDoUltimo } from './favores.js';
import { TRILHAS } from './trilhas.js';
import { ESTADOS as UFS } from './estados.js';
import { aberta } from './carreira.js';
import { NIVEIS, cacada, diz, especial, facanhas, nivel, nivelDoCarro, solto, travaCarro, travaPeca } from './nivel.js';
import { etapasDe } from './antigos.js';
import { ABRE, faltaVoltar, patio } from './leilao.js';
import { SERIE, quem } from './turma.js';
import { faltaLer, fotoDe, quantos, verso } from './colecao.js';
import { RETRATO } from './retrato.js';
import { GRUPOS, listaDe, nomeLista, camposDe, temCampo } from './pecas.js';
import { JIPES, marcaDe } from './jipes.js';
import { nomeDe, nomePneu, dadoPneu, pneusPorMedida, carrosPorMarca } from './oficina.js';
const $ = i => document.getElementById(i), real = v => 'R$ ' + v.toLocaleString('pt-BR');
const CADEADO = '<svg class="cadeado" viewBox="0 0 16 16" role="img" aria-label="Trancado:"><path d="M4.6 7V5a3.4 3.4 0 0 1 6.8 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="2.6" y="7" width="10.8" height="7.6" rx="1.6" fill="currentColor"/></svg>';
// prateleiras de cada seção, sem repetir a que serve para frente e trás
const SECOES = GRUPOS.map(g => ({ nome: g.nome, listas: [...new Set(g.campos.map(c => nomeLista(c[0])))] }));

export class Loja {
  // of: a oficina (que é também a garagem); prova(jipe, montagem, campo): mostra no galpão da direita
  constructor(of, prova, aoComprar) {
    this.of = of; this.prova = prova; this.aoComprar = aoComprar; this.ala = 'jipes'; this.secao = SECOES[0].nome; this.lista = null; this.item = null; this.med = 0; this.jipe = null; this.marca = null;
    $('loja').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.clique(b); });
  }
  abre(j, onde) {
    this.j = j; this.item = null; this.jipe = null; this.marca = null;
    if (onde && onde !== 'pecas' && onde !== 'jipes') { this.ala = 'pecas'; this.secao = SECOES.find(s => s.listas.includes(onde)).nome; this.lista = onde; } else if (onde) this.ala = onde;
    this.desenha(); this.mostra();
  }
  recado(t, ms = 5000) { $('ljRecado').textContent = t; clearTimeout(this.tr); this.tr = setTimeout(() => { $('ljRecado').textContent = ''; }, ms); }
  mostra() {
    if (this.ala === 'jipes') { const j = JIPES.find(q => q.id === this.jipe); if (j) this.prova(j, this.of.meu(j) ? this.of.montagem(j) : this.of.original(j), null); else this.prova(this.j, this.of.montagem(this.j), null); return; }
    if (!this.item) return this.prova(this.j, this.of.montagem(this.j), this.lista && camposDe(this.lista)[0]);
    const q = this.of.abreChave(this.item), a = this.of.meu(this.j) && this.serve(this.j, q); const cabe = a && a.x.n < 2; this.prova(this.j, cabe ? a.x.m : this.of.montagem(this.j), cabe ? a.c : q.l === 'motor' ? 'motor' : null, cabe || q.l !== 'motor' ? null : q.id); // motor que não cabe neste carro aparece no cavalete do mesmo jeito
  }
  // melhor lugar para a peça neste jipe
  serve(j, q) {
    let r = null; for (const c of camposDe(q.l)) { const g = GRUPOS.flatMap(g => g.campos).find(f => f[0] === c); if ((q.p.so && q.p.so !== c) || !temCampo(g, j)) continue; const x = this.of.montagem(j)[c] === q.id ? { n: -1, m: this.of.montagem(j) } : this.of.plano(j, c, q.id); if (!r || x.n < r.x.n) r = { c, x }; }
    return r;
  }
  clique(b) {
    const d = b.dataset, foco = s => document.querySelector('#loja ' + s)?.focus({ preventScroll: true });
    if (d.ala) { this.ala = d.ala; this.item = null; this.jipe = this.marca = null; this.desenha(); this.mostra(); foco(`[data-ala="${d.ala}"]`); $('ljCorpo').scrollTop = 0; }
    else if (d.sec) { this.secao = d.sec; this.lista = null; this.item = null; this.desenha(); this.mostra(); foco(`[data-sec="${d.sec}"]`); $('ljCorpo').scrollTop = 0; }
    else if (d.lista) { this.lista = this.lista === d.lista ? null : d.lista; this.item = null; this.med = 0; this.desenha(); this.mostra(); foco(`[data-lista="${d.lista}"]`); }
    else if (d.med) { this.med = +d.med; this.item = null; this.desenha(); this.mostra(); const v = document.querySelector('#loja .outra') || document.querySelector('#loja [data-med]'); v?.focus({ preventScroll: true }); v?.closest('.campo').scrollIntoView({ block: 'start' }); }
    else if (d.item) { this.item = this.item === d.item ? null : d.item; this.desenha(); this.mostra(); foco(`[data-item="${d.item}"]`); }
    // marca de um carro só já abre com ele no galpão
    else if (d.marca) { this.marca = d.marca === '-' ? null : d.marca; const l = JIPES.filter(j => marcaDe(j) === this.marca); this.jipe = l.length === 1 ? l[0].id : null; this.desenha(); this.mostra(); foco('.outra') ; if (!this.marca) foco('[data-marca]'); $('ljCorpo').scrollTop = 0; }
    else if (d.jipe) { this.jipe = this.jipe === d.jipe ? null : d.jipe; this.desenha(); this.mostra(); foco(`[data-jipe="${d.jipe}"]`); }
    else if (d.compra) { const q = this.of.abreChave(d.compra); if (!this.of.compraPeca(d.compra)) return; this.som?.(); this.desenha(); this.recado(`${q.p.nome} foi para o galpão. Monte na oficina.`); foco(`[data-compra="${d.compra}"]`); }
    else if (d.foto) { const f = fotoDe(this.of.d); f.leva = !f.leva; this.of.salva(); this.desenha(); this.mostra(); foco('[data-foto]'); this.recado(f.leva ? 'A foto está no porta-luvas. Pare em qualquer trilha para comparar.' : 'Foto guardada na gaveta.'); }
    else if (d.leva) { const j = JIPES.find(q => q.id === d.leva); if (!this.of.compraJipe(j)) return; this.som?.(); this.j = j; this.aoComprar(j); this.desenha(); this.mostra(); this.recado(`O ${j.nome} é seu.`); foco(`[data-jipe="${d.leva}"]`); }
  }
  desenha() {
    const din = this.of.d.din; $('ljCaixa').innerHTML = `Em caixa <b>${real(din)}</b>`;
    $('ljAlas').innerHTML = [['jipes', 'Veículos'], ['pecas', 'Peças e acessórios']].map(([i, n]) => `<button data-ala="${i}" aria-pressed="${this.ala === i}">${n}</button>`).join('');
    $('ljAbas').hidden = this.ala === 'jipes'; $('ljAbas').innerHTML = SECOES.map(s => `<button data-sec="${s.nome}" aria-pressed="${s.nome === this.secao}">${s.nome}</button>`).join('');
    $('ljCorpo').innerHTML = this.ala === 'jipes' ? this.jipes() : this.pecas();
  }
  botao(preco, atr, texto) { const f = preco - this.of.d.din; return `<button class="forte" ${atr}${f > 0 ? ' disabled' : ''}>${f > 0 ? 'Faltam ' + real(f) : texto + ' por ' + real(preco)}</button>`; }
  // abandonado: não tem preço de loja, tem lugar para ir buscar
  perdido(j) {
    if (!solto(this.of.d, j.id)) return this.trancado(j);
    const J = j.resgate.jeito; if (J === 'favores') return this.dosFavores(j); if (J === 'bombeiros') return this.dosBombeiros(j); if (J === 'leilao') return this.doLeilao(j);
    if (j.resgate.pedacos) return this.empedacos(j); if (j.resgate.jeito === 'foto' && !this.of.d.foto?.achou) return this.dafoto(j);
    const obra = `A reforma inteira sai por ${real(etapasDe(j).reduce((s, e) => s + e.custo, 0))}.`; if (j.resgate.jeito === 'duelo') { const r = quem(j.resgate.dono), falta = SERIE.trilhas.map(([id]) => TRILHAS.find(q => q.id === id)).filter(q => !aberta(q, this.of.d.est)); return `<p>Não está à venda. É do ${r.nome}. ${j.resgate.onde}</p><p><b>Ganhe dele em duas de três: ${SERIE.trilhas.map(q => q[1]).join(', ').replace(/, ([^,]*)$/, ' e $1')}.</b> ${falta.length ? `Ele aparece em Encontros quando você abrir ${falta.map(q => q.nome).join(', ').replace(/, ([^,]*)$/, ' e $1')}.` : 'Ele está em Encontros.'} Se ele ganhar, leva ${real(SERIE.din)}. ${obra}</p>`; }
    const t = TRILHAS.find(t => t.id === j.resgate.t), uf = UFS.find(u => u.uf === t.uf).nome, pago = this.of.d.perdidos?.[j.id], ab = aberta(t, this.of.d.est); return `<p>Não está à venda. ${j.resgate.onde} ${j.resgate.antes ? `Hoje é um ${j.resgate.antes} no osso, e vira ${j.nome} conforme a obra anda.` : ''}</p><p><b>${t.nome}, ${uf}.</b> ${ab ? 'Largue nessa trilha para achar.' : `A trilha abre com ${t.estrelas} estrela${t.estrelas > 1 ? "s" : ""}.`} ${pago ? 'Já está pago: falta trazer.' : `Tirar de lá custa ${real(j.resgate.preco)}.`} ${obra} ${j.resgate.jeito === 'acude' ? 'Só o cabo de um caminhão gigante arranca do fundo, e depois vai no cambão até o fim da trilha.' : j.resgate.jeito === 'roda' ? 'Pesado demais para o cambão: sai rodando, manco e quase sem freio.' : 'Vem no cambão, atrás de um carro pesado.'}</p>`; }
  // ninguém conta onde ele está enquanto falta façanha, nível ou carteira
  trancado(j) {
    const d = this.of.d, E = especial(j.id), T = travaCarro(d, j.id); if (!E) return `<p>Não está à venda: está largado no mato, e só sai de lá com quem sabe levar. <b>${diz(T)}.</b>${T.carta ? ' A prova é com Dona Jurema, em Serviços.' : ''}</p>`;
    const F = facanhas(d, j.id), n = nivelDoCarro(j.id), nv = nivel(d), outra = cacada(d)[0], pronto = nv >= n && F.every(q => q.ok);
    return `<p>Não está à venda. Dizem que ainda existe um, mas ninguém conta onde.</p><ol class="pedacos"><li class="${nv >= n ? 'ok' : 'vez'}">Chegar ao nível ${n}, ${NIVEIS[n - 1].nome}</li>${F.map(q => `<li class="${q.ok ? 'ok' : 'vez'}">${q.t}${q.n > 1 ? `: ${q.q} de ${q.n}` : ''}</li>`).join('')}</ol><p>${pronto ? outra ? `Uma caçada de cada vez: termine primeiro a do ${JIPES.find(q => q.id === outra.v).nome}.` : 'Você já fez por merecer. Volte ao menu: tem alguém querendo falar com você.' : 'Quando você tiver feito isso, alguém do clube vai lembrar de uma história.'}</p>`;
  }
  // não se compra: seu Osório conta quem ajudou
  dosFavores(j) {
    const d = this.of.d, n = feitos(d), t = TRILHAS.find(q => q.id === (trilhaDoFavor(d) || FAZENDA)), ab = aberta(t, d.est) ? '' : `A trilha abre com ${t.estrelas} estrelas.`, obra = `A reforma inteira sai por ${real(etapasDe(j).reduce((s, e) => s + e.custo, 0))}.`;
    if (!conversou(d)) return `<p>Não está à venda. ${j.resgate.onde}</p><p><b>${t.nome}, ${UFS.find(u => u.uf === t.uf).nome}.</b> ${ab || 'Largue nessa trilha, pare no galpão e puxe conversa.'} ${obra}</p>`;
    return `<p>Não está à venda, mas seu Osório anda precisando de ajuda.</p><ol class="pedacos">${FAVORES.map((q, i) => `<li class="${i < n ? 'ok' : i === n ? 'vez' : ''}">${i < n ? `${q.tit}: feito` : i === n ? `${q.tit}, em ${t.nome}` : 'Ele ainda não pediu'}</li>`).join('')}</ol><p>O pedido da vez está em Serviços. ${ab} ${obra}</p>`;
  }
  dosBombeiros(j) {
    const t = trilhaDoUltimo();
    return `<p>Não está à venda. ${j.resgate.onde}</p><p><b>Os bombeiros estão esperando você em Serviços.</b> É um último chamado na trilha ${t.nome}, dirigindo ela. A reforma inteira sai por ${real(etapasDe(j).reduce((s, e) => s + e.custo, 0))}.</p>`;
  }
  // vai a leilão no fim de uma trilha
  doLeilao(j) {
    const d = this.of.d, t = patio(), n = faltaVoltar(d);
    return `<p>Não está à venda. ${j.resgate.onde}</p><p><b>Vai a leilão no fim da trilha ${t.nome}, ${UFS.find(u => u.uf === t.uf).nome}.</b> ${aberta(t, d.est) ? n ? `Alguém levou, mas ele volta para o pátio em ${n} ${n > 1 ? 'corridas' : 'corrida'}.` : 'Termine a trilha com dinheiro no bolso: o lance começa em ' + real(ABRE) + '.' : `A trilha abre com ${t.estrelas} estrelas.`} Quem chega antes tem mais tempo de olhar o carro. A reforma sai por ${real(etapasDe(j).reduce((s, e) => s + e.custo, 0))}, fora os defeitos que ele esconde.</p>`;
  }
  // três pedaços em três estados: só o da vez tem endereço
  empedacos(j) {
    const d = this.of.d, n = quantos(d, j.id), L = j.resgate.pedacos, p = L[n], t = TRILHAS.find(t => t.id === p.t), uf = UFS.find(u => u.uf === t.uf).nome, pago = d.perdidos?.[j.id], obra = etapasDe(j).reduce((s, e) => s + e.custo, 0);
    return `<p>Não está à venda. ${j.resgate.onde}</p><ol class="pedacos">${L.map((q, i) => `<li class="${i < n ? 'ok' : i === n ? 'vez' : ''}">${i < n ? `${q.nome}: na sua oficina` : i === n ? `${q.nome}: ${pago ? 'já pago, falta trazer' : real(q.preco)}` : `${q.nome}: ninguém sabe onde`}</li>`).join('')}</ol>${n ? `<p>${L[n - 1].pista}.</p>` : ''}<p><b>${t.nome}, ${uf}.</b> ${p.dica} ${aberta(t, d.est) ? '' : `A trilha abre com ${t.estrelas} estrela${t.estrelas > 1 ? 's' : ''}.`} ${p.item ? `Pesa ${p.kg} quilos${p.item === 'capota' ? ' e é larga: só na caçamba de picape grande ou de caminhão' : ': só vai em caçamba'}.` : 'Vem no cambão, atrás de um carro pesado.'} A reforma inteira sai por ${real(obra)}.</p>`;
  }
  // só uma foto: o endereço está nela
  dafoto(j) {
    const d = this.of.d, f = fotoDe(d), q = faltaLer(d);
    return `<p>Não está à venda. ${j.resgate.onde}</p><img class="retrato" src="${RETRATO}" alt="Foto antiga: um Cherokee Chief branco na frente de uma casa de pedra"><p class="verso">${verso(d).join(' ')}${q ? ' <i>O resto está apagado.</i>' : ''}</p><p>Leve a foto, pare numa trilha e compare: a pedra, o mato e o morro dizem se está perto.${q ? ` Comparando em mais ${q} ${q > 1 ? 'trilhas diferentes' : 'trilha diferente'} dá para ler outra linha.` : ''} A reforma inteira sai por ${real(etapasDe(j).reduce((s, e) => s + e.custo, 0))}.</p><button class="forte" data-foto="1" aria-pressed="${f.leva}">${f.leva ? 'Guardar a foto' : 'Levar a foto'}</button>`;
  }
  jipes() {
    const meu = j => this.of.meu(j), din = this.of.d.din, trava = j => meu(j) ? null : j.resgate ? solto(this.of.d, j.id) ? null : travaCarro(this.of.d, j.id) || { missao: 1 } : travaCarro(this.of.d, j.id);
    return carrosPorMarca(JIPES, this.marca, 'Escolha a marca. As mais claras têm veículo que você já pode comprar.', l => l.some(j => !meu(j) && !j.resgate && !trava(j) && j.preco <= din), l => l.every(meu) ? l.length > 1 ? 'todos são seus' : 'é seu' : '', j => { const ab = this.jipe === j.id; const tr = trava(j); return `<div class="item${tr ? ' tranca' : ''}"><button data-jipe="${j.id}" aria-expanded="${ab}"><b>${j.nome}</b><span>${j.base}</span><i>${meu(j) ? 'É seu' : tr ? CADEADO + (tr.nivel ? `Nível ${tr.nivel}` : tr.carta ? 'Carteira' : 'Façanha') : j.resgate ? j.resgate.jeito === 'duelo' ? 'Só no duelo' : j.resgate.jeito === 'pedacos' ? 'Em três pedaços' : j.resgate.jeito === 'foto' ? 'Só pela foto' : j.resgate.jeito === 'favores' ? 'O dono não vende' : j.resgate.jeito === 'bombeiros' ? 'É dos bombeiros' : j.resgate.jeito === 'leilao' ? 'Só no leilão' : 'Só por resgate' : real(j.preco)}</i></button>${ab ? `<div class="det"><p>${j.desc}</p>${meu(j) ? '' : j.resgate ? this.perdido(j) : `<p>Vem original de fábrica, sem guincho.${tr?.carta ? ' A prova da carteira é com Dona Jurema, em Serviços.' : ''}</p>` + (tr ? `<p class="preco">${real(j.preco)}</p><button class="forte" disabled>${diz(tr)}</button>` : this.botao(j.preco, `data-leva="${j.id}"`, 'Comprar'))}</div>` : ''}</div>`; });
  }
  pecas() {
    const s = SECOES.find(q => q.nome === this.secao);
    return s.listas.map(l => { const ab = this.lista === l, c = camposDe(l)[0], ps = listaDe(c).filter(p => this.of.preco(c, p.id)), mi = Math.min(...ps.map(p => this.of.preco(c, p.id))); return `<div class="campo"><button class="cab" data-lista="${l}" aria-expanded="${ab}"><span>${nomeDe(l)}</span><b>desde ${real(mi)}</b></button>${ab ? `<div class="lista">${l === 'pneu' ? this.pneus(ps) : ps.map(p => this.peca(l, c, p)).join('')}</div>` : ''}</div>`; }).join('');
  }
  pneus(ps) {
    const tem = this.of.meu(this.j), m = tem && this.of.montagem(this.j).pneu;
    return pneusPorMedida(ps, this.med, this.j.nome, tem && listaDe('pneu').find(p => p.id === m), tem ? p => this.of.plano(this.j, 'pneu', p.id).n < 2 : null, p => this.peca('pneu', 'pneu', p));
  }
  peca(l, c, p) {
    const k = this.of.chave(c, p.id), ab = this.item === k, v = this.of.preco(c, p.id), n = this.of.d.galpao[k] || 0, us = this.of.quemUsa(k), tr = travaPeca(this.of.d, l, p);
    let det = ''; if (ab) {
      const q = this.of.abreChave(k), tem = [n && `${n} no galpão`, ...us.map(u => `montado no ${u.j.nome}`)].filter(Boolean).join(', ');
      const cabe = this.of.jipes.map(j => { const a = this.serve(j, q), x = a?.x, ex = x?.faltam?.map(f => ({ ...f, n: f.n - (f.k === k ? 1 : 0) })).filter(f => f.n > 0) || []; return `<li><b>${j.nome}</b>: ${!x ? 'não é deste jipe' : x.n < 0 ? 'já está nele' : x.n === 2 ? `<em class="nao">não cabe. ${x.t}</em>` : (x.n ? `cabe com adaptação${x.custo ? ` de ${real(x.custo)}` : ''}` : 'encaixa direto') + (ex.length ? `, e pede também ${ex.map(f => f.n > 1 || f.k === k ? `mais ${f.n} × ${f.p.nome}` : f.p.nome).join(' e ')}` : '')}</li>`; }).join('');
      det = `<div class="det"><ul>${cabe || '<li>Compre um jipe para ver se cabe.</li>'}</ul>${tem ? `<p>Você já tem: ${tem}.</p>` : ''}${tr ? `<button class="forte" disabled>${diz(tr)}</button>` : this.botao(v, `data-compra="${k}"`, l === 'pneu' ? 'Comprar o jogo' : 'Comprar')}</div>`;
    }
    return `<div class="item${tr ? ' tranca' : ''}"><button data-item="${k}" aria-expanded="${ab}"><b>${l === 'pneu' ? nomePneu(p) : p.nome}</b><span>${l === 'pneu' ? dadoPneu(p) : this.of.dado(l === 'eixo' ? 'dianteiro' : c, p)}</span><i>${tr ? CADEADO : ''}${real(v)}${n || us.length ? ', você tem' : tr ? `, nível ${tr.nivel}` : ''}</i></button>${det}</div>`;
  }
}
