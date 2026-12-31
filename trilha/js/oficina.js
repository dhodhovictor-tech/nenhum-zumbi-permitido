// Tela da oficina: galpão, montagem, regulagem, ficha e dinamômetro. As regras do que é seu ficam em garagem.js.
import { trouxe } from './buscas.js';
import { vista, GRUPOS, CORES, NOMES_COR, listaDe, nomeLista, peca, monta, curva, temCampo } from './pecas.js';
import { JIPES, marcaDe } from './jipes.js';
import { MODELOS, TIPOS } from './pneus.js';
import { carda } from './encaixe.js';
import { LEI } from './carreira.js';
import { Garagem } from './garagem.js';
import * as DG from './desgaste.js';
import { ANO, etapasDe, coresDe, FAIXAS, CORES_FAIXA, VISTORIA, valePlaca } from './antigos.js';
const $ = i => document.getElementById(i), nf = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }), real = v => 'R$ ' + nf(v);
export const NOTAS = q => ['Barro', 'pedra', 'areia', 'asfalto', 'contra furo', 'inércia'].map((n, i) => `${n} ${q.notas[i]}`).join(', ');
// altura do pneu em polegadas cheias, como se fala na trilha: 265/75 R16 é um "32" e o 38,5 fica com os 38. Os de fábrica têm a medida na descrição
export const alturaDe = p => Math.ceil(p.d - 0.5), nomePneu = p => p.medida ? MODELOS.find(q => q.id === p.mod).nome : p.nome;
const medidaDe = p => p.medida || (p.mod === 'fabrica' && p.info.match(/^[\dx,./-]+( R[\d.]+)?/)?.[0]) || p.nome;
export function dadoPneu(p) { const q = MODELOS.find(q => q.id === p.mod), n = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }); return `${(TIPOS.find(t => t[0] === p.tipo) || TIPOS.at(-1))[1]}. ${q ? q.info + '. ' : ''}${n(p.d)}" de altura por ${nf(p.larg * 100)} cm de largura, ${n(p.massa)} kg cada${q?.notas ? '. ' + NOTAS(q) : ''}`; }
// veículos, na loja e na oficina: primeiro as marcas, depois os carros da marca escolhida. claro = diz se a marca fica acesa, conta = o que vai embaixo do nome
export function carrosPorMarca(js, marca, nota, claro, conta, item) {
  const l = js.filter(j => marcaDe(j) === marca); if (l.length) return `<div class="lista"><button class="outra" data-marca="-"><b>${marca}</b><i>Ver outra marca</i></button>${l.sort((a, b) => a.preco - b.preco).map(item).join('')}</div>`;
  const g = {}; for (const j of js) (g[marcaDe(j)] ||= []).push(j);
  return `<p class="nota">${nota}</p><div class="alturas marcas">${Object.keys(g).sort((a, b) => (a === 'Artesanal') - (b === 'Artesanal') || a.localeCompare(b, 'pt-BR')).map(m => `<button data-marca="${m}"${claro(g[m]) ? ' class="da"' : ''}><b>${m}</b><span>${conta(g[m]) || g[m].length + (g[m].length > 1 ? ' veículos' : ' veículo')}</span></button>`).join('')}</div>`;
}
// pneus, na loja e na oficina: primeiro as alturas, e ao tocar numa vêm todos os pneus dela, separados pela medida exata. usa = o que está no carro, cabe = diz se um pneu serve (nulo quando não há carro)
export function pneusPorMedida(ps, med, nome, usa, cabe, item) {
  if (!med) {
    const g = {}; for (const p of ps) (g[alturaDe(p)] ||= []).push(p);
    return `<p class="nota">Escolha a medida.${cabe ? ` As mais claras cabem no ${nome} do jeito que ele está.` : ''}</p><div class="alturas">${Object.keys(g).map(Number).sort((a, b) => a - b).map(a => { const l = g[a]; return `<button data-med="${a}"${!cabe || l.some(cabe) ? ' class="da"' : ''}><b>${a}"</b><span>${usa && alturaDe(usa) === a ? 'no carro' : l.length + (l.length > 1 ? ' pneus' : ' pneu')}</span></button>`; }).join('')}</div>`;
  }
  const g = new Map(); for (const p of ps.filter(p => alturaDe(p) === med).sort((a, b) => a.d - b.d || a.larg - b.larg || a.preco - b.preco)) { const m = medidaDe(p); if (!g.has(m)) g.set(m, []); g.get(m).push(p); }
  return `<button class="outra" data-med="0"><b>Pneus de ${med}"</b><i>Ver outra medida</i></button>` + [...g].map(([m, q]) => `<h4>${m}</h4>` + q.map(item).join('')).join('');
}
export const PRATELEIRA = { eixo: 'Eixo', bloqueio: 'Bloqueio', guincho: 'Guincho' }, nomeDe = l => PRATELEIRA[l] || NOME[l];
const NOME = Object.fromEntries(GRUPOS.flatMap(g => g.campos.map(c => [c[0], c[1]])));
const KIT = LEI.kit; // engrenagem sob medida na carreira
const RODAS = [['#d9d0b4', 'creme'], ['#f0eee6', 'branca'], ['#1c1c1a', 'preta'], ['#9aa0a2', 'cinza'], ['#a5281e', 'vermelha'], ['#c9a227', 'dourada']];

const dias = n => n > 1 ? n + ' dias' : '1 dia';
export class Oficina extends Garagem {
  // guarda: {le, poe}; aoMudar(): remonta o jipe na cena
  constructor(guarda, aoMudar, som) {
    super(guarda); this.aoMudar = aoMudar; this.som = som; this.grupo = 'Galpão'; this.aberto = null; this.med = 0; this.marca = null;
    $('oficina').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.clique(b); });
    $('oficina').addEventListener('input', e => this.regula(e.target)); $('oficina').addEventListener('change', e => { if (e.target.type === 'range') { this.salva(); this.aoMudar(); } });
  }
  pinta(campo, v) {
    const m = this.montagem(); if (m[campo] === v) return; m[campo] = v; if (!this.d.livre && ['cor', 'faixa', 'corF'].includes(campo) && this.d.rest[this.j.id] && !this.d.rest[this.j.id].pintura) this.recado('A cor nova aparece quando você fizer a etapa da pintura.', 5000);
    if (this.avisaPlaca(m, campo + v)) return; this.d.m[this.modo][this.j.id] = m; this.confereA(this.j); this.salva(); this.aoMudar(); this.desenha();
  }
  // carro de placa preta: avisa antes, e só troca no segundo toque
  avisaPlaca(m, qual) { if (!this.perderia(this.j, m) || this.certeza === qual) { this.certeza = null; return false; } this.certeza = qual; this.recado('Isso tira a placa preta: deixa de ser original. Toque de novo se quiser mesmo assim.', 7000); return true; }
  abre(j) { this.j = j; this.desenha(); const v = this.voltou[j.id]; if (v) { delete this.voltou[j.id]; this.recado(`Agora só monta o que cabe de verdade. Voltou para o original: ${[...v].join(', ')}.` + (this.devolvido && !this.d.livre ? ` Devolvemos ${real(this.devolvido)}.` : ''), 12000); } }

  clique(b) {
    const d = b.dataset;
    if (d.g) { this.grupo = d.g; this.aberto = null; this.marca = null; this.desenha(); $('ofCorpo').scrollTop = 0; document.querySelector(`#ofAbas [data-g="${d.g}"]`)?.focus({ preventScroll: true }); return; }
    if (d.marca) { this.marca = d.marca === '-' ? null : d.marca; this.desenha(); $('ofCorpo').scrollTop = 0; (document.querySelector('#ofCorpo .outra') || document.querySelector('#ofCorpo [data-marca]'))?.focus({ preventScroll: true }); return; }
    if (d.med) { this.med = +d.med; this.desenha(); const v = document.querySelector('#ofCorpo .outra') || document.querySelector('#ofCorpo [data-med]'); v?.focus({ preventScroll: true }); v?.closest('.campo').scrollIntoView({ block: 'start' }); return; }
    if (d.campo && !d.p) { this.med = 0; this.aberto = this.aberto === d.campo ? null : d.campo; this.desenha(); if (this.aberto) this.aoVer?.(d.campo); document.querySelector(`#ofCorpo [data-campo="${d.campo}"]:not([data-p])`)?.focus({ preventScroll: true }); return; }
    if (d.p) {
      const c = d.campo, id = c === 'relacao' ? +d.p : d.p, p = peca(c, id); if (this.montagem()[c] === id) return;
      if (!this.mexe(this.j)) return this.recado(`Este ainda é achado de ${this.j.resgate ? 'mato: primeiro faça o motor, na aba Obra' : 'rancho: primeiro faça o motor, na aba Antigo'}.`, 6000);
      { const q = this.plano(this.j, c, id); if (q.n < 2 && this.avisaPlaca(q.m, c + id)) return; }
      let x = this.instala(this.j, c, id);
      if (x.n === 2) return this.recado(`${p.nome} não cabe. ${x.t}`, 7000);
      if (!x.ok && x.faltam.length) {
        if (x.faltam.some(q => q.k !== this.chave(c, id))) return this.recado(`Precisa também de ${x.faltam.map(q => (q.n > 1 ? q.n + ' × ' : '') + q.p.nome).join(' e ')}. Não está no galpão.`, 7000);
        x = this.puxa(this.j, c, id); if (x.preso) return this.recado(`O ${x.preso.nome} ficaria sem essa peça. Ponha outra nele antes.`, 7000);
      }
      if (!x.ok) return this.recado(`A adaptação custa ${real(x.custo)}. Faltam ${real(x.custo - this.d.din)}.`, 6000);
      this.som.x && this.som.pancada(0.4); this.aoMudar(); this.desenha();
      const t = (x.de ? `Saiu do ${x.de.nome}, que ficou com ${x.ficou.nome}. ` : '') + (x.foi.length ? 'Foi junto: ' + x.foi.map(c => vista(c, peca(c, x.m[c]), x.m.motor, peca('cambio', x.m.cambio).auto).nome).join(', ') + '.' : ''); if (t) this.recado(t, 6000); document.querySelector(`#ofCorpo [data-p="${d.p}"]`)?.focus({ preventScroll: true }); return;
    }
    if (d.cor) this.pinta('cor', d.cor); if (d.roda) this.pinta('corRoda', d.roda);
    if (d.faixa) this.pinta('faixa', d.faixa); if (d.corf) { const m = this.montagem(); if (m.faixa === 'fx0') return this.recado('Escolha primeiro o desenho da faixa.'); this.pinta('corF', d.corf); }
    if (d.etapa) { const x = this.restaura(this.j, d.etapa); if (!x.ok) return x.t && this.recado(x.t, 6000); this.som.x && this.som.nota([523, 659]); this.desenha(); this.recado(`${x.nome}: a oficina começou e entrega em ${dias(x.dias)}.`, 6000); return; }
    if (d.rev) { const x = this.revisa(this.j, d.rev.split(',')); if (!x.ok) return x.t && this.recado(x.t, 6000); this.som.x && this.som.nota([523, 659]); this.aoMudar(); this.desenha(); this.recado(x.dias ? `Ficou na oficina: pronto em ${dias(x.dias)}.` : 'Feito, está em dia.', 5000); return; }
    if (d.busca) return this.aoBuscar?.(this.j, d.busca);
    if (d.a === 'vistoria') { if (this.vistoria(this.j)) { this.som.x && this.som.nota([523, 659, 784, 1047]); this.aoMudar(); this.desenha(); this.recado(`Aprovado! O ${this.j.nome} agora roda de placa preta.`, 6000); } return; }
    if (d.loja) { this.aoLoja?.(d.loja); return; }
    if (d.jipe) { this.vendendo = null; const j = JIPES.find(q => q.id === d.jipe); if (j !== this.j) this.aoTrocar(j); this.desenha(); document.querySelector(`#ofCorpo [data-jipe="${d.jipe}"]`)?.focus({ preventScroll: true }); return; }
    if (d.monta) { const q = this.abreChave(d.monta), cs = GRUPOS.flatMap(g => g.campos.map(c => [g.nome, c[0]])).filter(c => nomeLista(c[1]) === q.l && (!q.p.so || q.p.so === c[1])), c = cs.find(c => this.plano(this.j, c[1], q.id).n < 2) || cs[0]; this.grupo = c[0]; this.aberto = c[1]; this.med = q.l === 'pneu' ? alturaDe(q.p) : 0; this.desenha(); this.aoVer?.(c[1]); document.querySelector(`#ofCorpo [data-p="${q.id}"]`)?.scrollIntoView({ block: 'center' }); return; }
    if (d.vende) { const q = this.abreChave(d.vende), v = this.vendePeca(d.vende); if (v) { this.desenha(); this.recado(`Vendeu ${q.p.nome} por ${real(v)}.`); } return; }
    if (d.a === 'vendeJipe') { if (this.vendendo !== this.j.id) { this.vendendo = this.j.id; this.desenha(); return; } this.vendendo = null; const n = this.j.nome, v = this.vendeJipe(this.j); this.aoTrocar(this.jipes[0]); this.desenha(); this.recado(`Vendeu o ${n} por ${real(v)}.`); return; }
    if (d.a === 'original') { if (!this.mexe(this.j)) return this.recado(`Primeiro o motor, na aba ${this.j.resgate ? 'Obra' : 'Antigo'}.`); const f = this.volta(this.j); if (f.length) return this.recado(`Não dá para voltar tudo: ${f.map(q => q.p.nome).join(', ')} não está no galpão.`, 7000); this.aoMudar(); this.desenha(); this.recado('Voltou tudo para o original de fábrica.'); }
    if (d.a === 'medida') { const m = this.montagem(); m[d.q] = d.q === 'marchas' ? null : null; this.d.m[this.modo][this.j.id] = m; this.salva(); this.aoMudar(); this.desenha(); }
    if (d.a === 'kit') { if (this.d.din < KIT) return this.recado(`Faltam ${real(KIT - this.d.din)}.`); this.d.din -= KIT; (this.d.tem[this.j.id] ||= {}).kit = 1; this.salva(); this.desenha(); }
  }
  recado(t, ms = 4000) { $('ofRecado').textContent = t; clearTimeout(this.tr); this.tr = setTimeout(() => { $('ofRecado').textContent = ''; }, ms); }
  regula(i) {
    if (i.type !== 'range') return; const m = this.montagem(), v = +i.value;
    if (i.dataset.r === 'marcha') { const l = [...(m.marchas || peca('cambio', m.cambio).m)], k = +i.dataset.k; l[k] = v; for (let q = k - 1; q >= 0; q--) l[q] = Math.min(9, Math.max(l[q], l[q + 1] + 0.05)); for (let q = k + 1; q < l.length; q++) l[q] = Math.max(0.5, Math.min(l[q], l[q - 1] - 0.05)); m.marchas = l.map(x => +x.toFixed(3)); }
    else m[i.dataset.r] = v;
    this.d.m[this.modo][this.j.id] = m; const e = monta(this.j, m);
    const l = e.marchas; document.querySelectorAll('#ofCorpo input[type=range]').forEach(q => { const r = q.dataset.r, val = r === 'marcha' ? l[+q.dataset.k] : m[r] ?? e.baixa; if (q !== i) q.value = val; q.nextElementSibling.textContent = this.rotulo(r, val, e, +q.dataset.k); });
    this.faixa(e);
  }
  rotulo(r, v, e, k) { return r === 'marcha' ? `${nf(v, 2)} (${nf(e.numeros.vel[k][0])} km/h)` : r === 'reduzida' ? nf(v, 2) : r === 'pressao' ? nf(v, 1) + ' bar' : nf(v * 100) + '%'; }
  barra(r, nome, v, a, b, p, e, k = '') { return `<label class="reg"><b>${nome}</b><input type="range" id="reg-${r}${k}" data-r="${r}" data-k="${k}" min="${a}" max="${b}" step="${p}" value="${v}"><output>${this.rotulo(r, v, e, k)}</output></label>`; }

  desenha() {
    const m = this.montagem(), e = monta(this.j, m), av = Object.fromEntries(e.avisos.map(a => [a[0], a[1]]));
    $('ofNome').textContent = this.nome(this.j); $('ofBase').textContent = 'Base: ' + this.j.base;
    if (this.grupo === 'Antigo' && !this.temAntigo()) this.grupo = 'Galpão'; $('ofModo').innerHTML = this.d.livre ? 'Modo livre: todas as peças sem pagar' : `Em caixa <b>${real(this.d.din)}</b>`;
    const temRev = !this.d.livre && this.mexe(this.j); if (this.grupo === 'Revisão' && !temRev) this.grupo = 'Galpão'; const nomes = ['Galpão', ...(temRev ? ['Revisão'] : []), ...(this.temAntigo() ? ['Antigo'] : []), 'Ficha', ...GRUPOS.map(g => g.nome), 'Pintura']; $('ofAbas').innerHTML = nomes.map(n => { const g = GRUPOS.find(q => q.nome === n), ruim = g && g.campos.some(c => av[c[0]] || (c[0] === 'dianteiro' && av.eixo)); return `<button data-g="${n}" aria-pressed="${n === this.grupo}">${n === 'Antigo' && this.j.resgate ? 'Obra' : n}${ruim || n === 'Antigo' && this.porFazer(this.j).length || n === 'Revisão' && !this.emRevisao(this.j) && DG.itensDe(e).some(i => (this.gastoDe(this.j)[i.id] || 0) >= 1) ? ' <em aria-label="tem aviso">!</em>' : ''}</button>`; }).join('');
    $('ofCorpo').innerHTML = this.grupo === 'Galpão' ? this.galpao() : this.grupo === 'Antigo' ? this.antigo() : this.grupo === 'Revisão' ? this.revisao(e) : this.grupo === 'Ficha' ? this.ficha(e, m) : this.grupo === 'Pintura' ? this.pintura(m) : this.pecas(GRUPOS.find(g => g.nome === this.grupo), m, e, av);
    if (this.grupo === 'Ficha') this.graficos(e, m); this.faixa(e);
  }
  // o que cansou neste carro, e quanto custa deixar em dia
  revisao(e) {
    const j = this.j, G = this.gastoDe(j), S = this.emRevisao(j), ob = this.naOficina(j), L = DG.itensDe(e), din = this.d.din, faz = DG.porFazer(G, e), tudo = faz.length > 1 ? this.orcamento(j, faz) : null, so = this.orcamento(j, ['rolamento']).urgente, leva = o => o.dias ? `, ${dias(o.dias)}` : '';
    return `<h3>Revisão</h3><p class="nota">${S ? `Na oficina: fica pronto em ${dias(S.falta)}. Enquanto isso, vá com outro carro.` : `Cada trilha gasta um pouco, e barro, pedra e patinada gastam mais. Você decide se arruma agora ou arrisca mais uma.${so ? ` Como ${this.d.meus.length > 1 ? 'nenhum outro seu está andando' : 'ele é o único'}, a oficina faz na hora e cobra 20% a mais no que levaria dias.` : ''}`}</p>`
      + (tudo && !S && !ob ? `<button data-rev="${faz.join(',')}" class="forte"${din < tudo.custo ? ' disabled' : ''}>${din < tudo.custo ? `Tudo por ${real(tudo.custo)}: faltam ${real(tudo.custo - din)}` : `Fazer tudo por ${real(tudo.custo)}${leva(tudo)}`}</button>` : '')
      + L.map(i => { const g = G[i.id] || 0, o = this.orcamento(j, [i.id]), na = S?.ids.includes(i.id), n = DG.estadoDe(g); return `<div class="solta"><span><b>${i.nome}<em class="gasto g${g >= 1 ? 3 : g > 0.75 ? 2 : g > 0.5 ? 1 : 0}">${n}</em></b>${i.diz}.<progress max="1" value="${Math.max(0, 1 - g)}" aria-label="${i.nome}: resta ${Math.round(Math.max(0, 1 - g) * 100)}%"></progress></span><button data-rev="${i.id}"${S || ob || g < 0.1 || din < o.custo ? ' disabled' : ''}>${na ? 'Na oficina' : g < 0.1 ? 'Em dia' : real(o.custo) + leva(o)}</button></div>`; }).join('');
  }
  temAntigo() { return !this.d.livre && !!(ANO[this.j.id] || this.d.rest[this.j.id]); }
  // carro com mais de 30 anos: o que falta restaurar e a vistoria da placa preta
  antigo() {
    const j = this.j, f = this.porFazer(j), ob = this.naOficina(j), r = this.d.rest[j.id], pp = this.placaPreta(j), no = this.impede(j), din = this.d.din;
    const E = etapasDe(j, this.d), pode = e => !e.depois || r[e.depois], rg = j.resgate, soma = E.reduce((s, e) => s + (r?.[e.id] || ob?.et === e.id ? 0 : e.custo - (e.busca && trouxe(this.d, j.id, e.id) ? e.busca.preco : 0)), 0), resta = E.reduce((s, e) => s + (r?.[e.id] ? 0 : ob?.et === e.id ? ob.falta : e.dias), 0);
    const et = r ? `<h3>${rg?.antes ? 'A obra do Brucutu' : 'Restauração'}</h3><p class="nota">Veio d${!rg ? 'o rancho' : { leilao: 'o pátio da Receita', duelo: 'a mão do antigo dono', favores: 'o galpão da fazenda', bombeiros: 'o quartel' }[j.resgate.jeito] || 'o mato'} do jeito que estava. ${rg ? this.anda(j) ? 'Como é o único que você tem, já pode sair antes de ficar pronto.' : `Só sai da oficina com a obra inteira: ${f.length > 1 ? `faltam ${f.length} etapas` : 'falta 1 etapa'}.` : ob ? 'Enquanto a oficina mexe, ele fica parado aqui.' : r.motor ? 'Já anda: o resto dá para fazer aos poucos.' : 'Sem o motor ele não sai da oficina.'}${rg ? ` Falta gastar ${real(soma)}.${E.some(e => e.busca) ? ' Peça boa não se acha na cidade: tem que ir buscar, e a viagem não paga nada além dela.' : ''}` : ''}${resta ? ` Trabalho que falta: ${dias(resta)} de oficina. Cada corrida terminada conta um dia, e viagem conta os dias dela.` : ''}</p>` + E.map(e => { const { id, nome, diz, busca: b } = e, c = e.custo - (b?.preco || 0), trava = !pode(e), tem = b && trouxe(this.d, j.id, id), x = this.d.exped.carreira, indo = x?.busca && x.busca.v === j.id && x.busca.et === id;
      if (ob?.et === id) return `<div class="solta"><span><b>${nome}</b>${diz}. Fica pronto em ${dias(ob.falta)}.<progress max="${e.dias}" value="${e.dias - ob.falta}"></progress></span><button disabled>Na oficina</button></div>`;
      if (b && !tem && !r[id]) return `<div class="solta"><span><b>${nome}</b>${diz}. <i>${b.quem}.</i> ${b.peca}: ${real(b.preco)} e ${b.kg} kg. Montar: ${real(c)} e ${dias(e.dias)}.</span><button data-busca="${id}"${id === f.find(i => pode(E.find(q => q.id === i))) && !x ? ' class="forte"' : ''}${x && !indo ? ' disabled' : ''}>${indo ? 'Na estrada' : x ? 'Já está viajando' : `Buscar, ${b.dias} dias`}</button></div>`;
      return `<div class="solta"><span><b>${nome}</b>${r[id] ? 'Pronto' : (tem ? 'A peça já está aqui. ' : '') + (trava ? 'Depois de: ' + E.find(q => q.id === e.depois).nome.toLowerCase() : diz)}${r[id] ? '' : `. Leva ${dias(e.dias)}.`}</span>${r[id] ? '' : `<button data-etapa="${id}"${!ob && id === f.find(i => pode(E.find(q => q.id === i))) ? ' class="forte"' : ''}${ob || trava || c > din ? ' disabled' : ''}>${ob && !trava ? 'Espera a vez' : c > din && !trava ? 'Faltam ' + real(c - din) : (b ? 'Montar por ' : 'Fazer por ') + real(c)}</button>`}</div>`; }).join('') : '';
    if (!ANO[j.id]) return et;
    return et + `<h3>Placa preta</h3>` + (pp ? `<p class="nota">O ${j.nome}, ${ANO[j.id]}, tem placa de coleção. Frete feito com ele paga 30% a mais, e na venda vale ${valePlaca(j) * 100}% a mais. Peça ou cor que não é de época tira a placa.</p>` : `<p class="nota">Para carro com mais de 30 anos, inteiro e original. Este é ${ANO[j.id]}. Com ela o frete paga 30% a mais e o carro vale ${valePlaca(j) * 100}% a mais. Farol de milha, bagageiro, galão, calota, ferramenta e o guincho pequeno não atrapalham.</p>` + (no.length ? `<p class="aviso">Não passa ainda: ${no.join(', ')}.</p>` : `<button data-a="vistoria" class="forte"${din < VISTORIA ? ' disabled' : ''}>${din < VISTORIA ? 'Faltam ' + real(VISTORIA - din) : 'Fazer a vistoria por ' + real(VISTORIA)}</button>`));
  }
  // tudo o que é seu num lugar só: jipes e prateleiras
  galpao() {
    const L = this.d.livre, pr = this.soltas(), js = this.jipes;
    const onde = j => j === this.j ? 'na oficina' : 'trazer', titulo = `<h3>${L ? 'Veículos' : js.length > 1 ? 'Seus veículos' : 'Seu veículo'}</h3>`;
    // até oito cabem todos na tela, separados pela marca; com mais, primeiro se escolhe a marca
    const jipes = titulo + (js.length > 8 ? carrosPorMarca(js, this.marca, 'Escolha a marca.', () => true, l => l.includes(this.j) ? 'na oficina' : '', j => `<button data-jipe="${j.id}" aria-pressed="${j === this.j}"><b>${j.nome}</b><span>${j.base}</span><i>${onde(j)}</i></button>`)
      : [...new Set(js.map(marcaDe))].sort((a, b) => a.localeCompare(b, 'pt-BR')).map(m => `<h4>${m}</h4><div class="vagas">${js.filter(j => marcaDe(j) === m).map(j => `<button data-jipe="${j.id}" aria-pressed="${j === this.j}"><b>${j.nome}</b><span>${onde(j)}</span></button>`).join('')}</div>`).join(''));
    if (L) return jipes + '<p class="nota">No modo livre a prateleira tem tudo: abra uma parte do jipe e monte o que quiser.</p>';
    const venda = this.podeVender(this.j) ? `<button data-a="vendeJipe"${this.vendendo ? ' class="forte"' : ''}>${this.vendendo ? 'Confirmar: vender' : 'Vender'} o ${this.j.nome} por ${real(this.valeJipe(this.j))}</button>` : '';
    const listas = [...new Set(GRUPOS.flatMap(g => g.campos.map(c => nomeLista(c[0]))))];
    return jipes + venda + `<h3>Prateleiras</h3>` + (pr.length ? listas.map(l => { const q = pr.filter(p => p.l === l); return q.length ? `<h4>${nomeDe(l)}</h4>` + q.map(p => `<div class="solta"><span><b>${p.n > 1 ? p.n + ' × ' : ''}${p.p.nome}</b>${this.dado(l === 'eixo' ? 'dianteiro' : p.c, p.p)}</span><button data-monta="${p.k}" aria-label="Montar ${p.p.nome}">Montar</button><button data-vende="${p.k}" aria-label="Vender ${p.p.nome}">Vender ${real(this.vale(p.k))}</button></div>`).join('') : ''; }).join('') : '<p class="nota">Vazias. O que você comprar na loja chega aqui, e a peça que sair de um jipe também. Tudo serve para qualquer jipe em que caiba.</p>') + '<div class="linha"><button data-loja="pecas">Ir à loja</button></div>';
  }
  pecas(g, m, e, av) {
    const linhas = g.campos.filter(c => temCampo(c, this.j)).map(([campo, nome]) => {
      const at = vista(campo, peca(campo, m[campo]), m.motor, peca('cambio', m.cambio).auto), ab = this.aberto === campo, L = this.d.livre;
      const linha = q => {
        const p = vista(campo, q, m.motor, peca('cambio', m.cambio).auto);
        const x = this.plano(this.j, campo, p.id), usa = p.id === m[campo], orig = this.original()[campo] === p.id, nao = x.n === 2 && !usa, k = this.chave(campo, p.id), n = this.d.galpao[k] || 0, fora = !L && !usa && !n && this.preco(campo, p.id) ? this.quemUsa(k).find(u => u.j !== this.j) : null, outras = !L && !nao && !usa ? x.faltam.filter(q => q.k !== k || (n && q.n)) : [];
        const nota = nao ? `<em class="nao">Não cabe. ${x.t}</em>` : x.n === 1 && !usa ? `<em class="ad">Com adaptação: ${x.itens.map(a => a.t).join('; ')}.</em>` : '', junto = !nao && !usa && x.foi.length ? `<em class="ad">Vai junto: ${x.foi.map(c => vista(c, peca(c, x.m[c]), x.m.motor, peca('cambio', x.m.cambio).auto).nome).join(', ')}.</em>` : '', falta = outras.length ? `<em class="nao">Falta no galpão: ${outras.map(q => q.p.nome).join(', ')}.</em>` : '';
        return [nao, `<button data-campo="${campo}" data-p="${p.id}" aria-pressed="${usa}"${nao ? ' aria-disabled="true"' : ''}><b>${campo === 'pneu' && muitos ? nomePneu(p) : p.nome}</b><span>${campo === 'pneu' && muitos ? dadoPneu(p) : this.dado(campo, p)}</span>${nota}${junto}${falta}<i>${usa ? 'Montado' : nao ? 'Não cabe' : fora ? 'No ' + fora.j.nome : x.custo ? 'Adaptar ' + real(x.custo) : 'Montar'}${n > 1 ? `, tem ${n}` : ''}${orig ? ', original' : ''}</i></button>`];
      };
      // na carreira só aparece o que é seu: na prateleira, neste jipe ou em outro
      const meu = p => L || p.id === m[campo] || !this.preco(campo, p.id) || this.d.galpao[this.chave(campo, p.id)] || this.quemUsa(this.chave(campo, p.id)).length;
      const ps = ab ? listaDe(campo).filter(p => (!p.so || p.so === campo) && (!p.tras || this.j.tras) && meu(p)) : [], muitos = campo === 'pneu' && ps.length > 8, li = muitos ? [] : ps.map(linha);
      const itens = muitos ? pneusPorMedida(ps, this.med, this.j.nome, peca('pneu', m.pneu), p => p.id === m.pneu || this.plano(this.j, 'pneu', p.id).n < 2, p => linha(p)[1]) : li.filter(q => !q[0]).map(q => q[1]).join('') + li.filter(q => q[0]).map(q => q[1]).join('');
      const lista = ab ? `<div class="lista">${itens}${L ? '' : `<button class="ir" data-loja="${nomeLista(campo)}">Ver ${nomeDe(nomeLista(campo)).toLowerCase()} na loja</button>`}</div>` : '';
      return `<div class="campo"><button class="cab" data-campo="${campo}" aria-expanded="${ab}"><span>${nome}</span><b>${at.nome}</b></button>${av[campo] ? `<p class="aviso">${av[campo]}</p>` : ''}${lista}</div>`;
    }).join('');
    let extra = ''; const kit = this.d.livre || this.d.tem[this.j.id]?.kit;
    if (g.nome === 'Câmbio') { const cx = peca('cambio', m.cambio); extra = `<p class="nota">Cardã traseiro com esta montagem: ${carda(this.j, m)} cm. Abaixo de 30 pede junta dupla, abaixo de 16 não dá.</p><h3>Relação de marcha sob medida</h3>` + (kit ? e.marchas.map((v, k) => this.barra('marcha', (k + 1) + 'ª', v, 0.5, 9, 0.01, e, k)).join('') + (e.so2 ? '' : this.barra('reduzida', 'Reduzida', e.baixa, 1.2, 7, 0.01, e)) + `<p class="nota">Entre parênteses, a velocidade no giro máximo em alta.</p><div class="linha">${m.marchas ? `<button data-a="medida" data-q="marchas">Voltar marchas do ${cx.nome.split(',')[0]}</button>` : ''}${m.reduzida ? '<button data-a="medida" data-q="reduzida">Voltar reduzida da caixa</button>' : ''}</div>` : `<p class="nota">Manda cortar engrenagem na medida que quiser, em qualquer câmbio que estiver neste jipe.</p><button data-a="kit" class="forte">Liberar por ${real(KIT)}</button>`); }
    if (g.nome === 'Turbo' && peca('turbo', m.turbo).bar) extra = `<h3>Regulagem</h3>` + this.barra('pressao', 'Pressão', Math.min(m.pressao, peca('turbo', m.turbo).bar), 0.3, peca('turbo', m.turbo).bar, 0.1, e) + (av.bicos ? `<p class="aviso">${av.bicos}</p>` : '') + (av.miolo ? `<p class="aviso">${av.miolo}</p>` : '');
    if (g.nome === 'Rodas e suspensão') extra = `<h3>Regulagem</h3>` + this.barra('mola', 'Dureza da mola', m.mola, 0.75, 1.35, 0.05, e);
    if (g.nome === 'Diferencial' && av.eixo) extra = `<p class="aviso">${av.eixo}</p>`;
    return linhas + extra;
  }
  dado(c, p) {
    const ap = 'ok' in p || !['motor', 'cambio', 'caixa'].includes(c) ? '' : ', aproximado';
    if (c === 'motor') return `${p.info}. ${p.cv} cv a ${nf(p.rCv)} rpm, ${nf(p.kgfm, 1)} kgfm ${p.pl ? `de ${nf(p.rT)} a ${nf(p.pl)}` : 'a ' + nf(p.rT)} rpm, ${p.fab ? `turbo de fábrica com ${nf(p.fab.bar, 1)} bar, ` : ''}${p.massa} kg${ap}`;
    if (c === 'cambio') return `${p.info}. ${p.m.map(v => nf(v, 2)).join(' / ')}. Aguenta ${nf(p.seg)} kgfm${ap}`;
    if (c === 'caixa' && p.tras) return p.info + '.'; if (c === 'caixa') return `${p.info}. Alta ${nf(p.alta, 2)}, reduzida ${nf(p.baixa, 2)}${ap}`;
    if (p.livre) return `${p.info}. ${p.massa} kg`; if (c === 'dianteiro' || c === 'traseiro') return `${p.info}. Pneu até ${p.pn}"${p.hd && p.hd > p.pn ? ` (${p.hd}" com cromo-moly)` : ''}. Resistência ${nf(p.cap / 1000, 1)} de 26, ${p.massa} kg`;
    if (c === 'pneu') return `${p.medida ? '' : p.info + '. '}${nf(p.d, 1)}" de altura, aro ${p.aro}, ${nf(p.massa, 1)} kg cada`;
    return p.info || '';
  }
  pintura(m) {
    const bola = (a, c, n, on) => `<button data-${a}="${c}" aria-label="${n}" title="${n}" aria-pressed="${on}"><i style="background:${c}"></i></button>`, ant = ANO[this.j.id] ? `<h3>Cores de época</h3><div class="cores">${coresDe(this.j).map(([c, n]) => bola('cor', c, n, c === m.cor)).join('')}</div><h3>Faixa de época</h3><div class="vagas">${FAIXAS.filter(f => !f[2] || f[2] === this.j.id).map(([i, n]) => `<button data-faixa="${i}" aria-pressed="${i === m.faixa}"><b>${n}</b></button>`).join('')}</div><div class="cores"${m.faixa === 'fx0' ? ' hidden' : ''}>${CORES_FAIXA.map(([c, n]) => bola('corf', c, 'faixa ' + n, c === m.corF)).join('')}</div>` : '';
    return ant + `<h3>${ant ? 'Outras cores' : 'Lataria'}</h3><div class="cores">${CORES.map((c, i) => `<button data-cor="${c}" aria-label="${NOMES_COR[i]}" aria-pressed="${c === m.cor}"><i style="background:${c}"></i></button>`).join('')}</div><h3>Rodas</h3><div class="cores">${RODAS.map(([c, n]) => `<button data-roda="${c}" aria-label="roda ${n}" aria-pressed="${c === m.corRoda}"><i style="background:${c}"></i></button>`).join('')}</div>`;
  }
  faixa(e) { const n = e.numeros; $('ofFaixa').innerHTML = [['Potência', nf(n.cv), 'cv'], ['Torque', nf(n.kgfm, 1), 'kgfm'], ['Peso', nf(n.massa), 'kg'], ['Redução total', nf(n.crawl), ':1'], ['Vão livre', nf(n.livre * 100), 'cm']].map(([a, b, c]) => `<div><span>${a}</span><b>${b}</b> <small>${c}</small></div>`).join(''); }
  ficha(e, m) {
    const n = e.numeros, o = monta(this.j, this.original()).numeros, dif = (a, b, d = 0) => { const v = a - b; return Math.abs(v) < 0.5 / 10 ** d ? 'original' : (v > 0 ? '+' : '−') + nf(Math.abs(v), d); };
    const L = [['Potência', nf(n.cv) + ' cv', dif(n.cv, o.cv)], ['Torque', nf(n.kgfm, 1) + ' kgfm', dif(n.kgfm, o.kgfm, 1)], ['Peso', nf(n.massa) + ' kg', dif(n.massa, o.massa)], ['Peso por cavalo', nf(n.massa / n.cv, 1) + ' kg/cv', dif(n.massa / n.cv, o.massa / o.cv, 1)], ['Redução total', nf(n.crawl) + ':1', dif(n.crawl, o.crawl)], ['Final no asfalto', nf(n.final) + ' km/h', dif(n.final, o.final)], ['Vão livre no eixo', nf(n.livre * 100) + ' cm', dif(n.livre * 100, o.livre * 100)]];
    const mx = Math.max(...n.vel.map(v => v[0]));
    return (e.avisos.length ? e.avisos.map(a => `<p class="aviso">${a[1]}</p>`).join('') : '') +
      `<h3>Dinamômetro</h3><div class="graf" id="gCv"></div><div class="graf" id="gKg"></div>${e.curva.bar ? '<div class="graf" id="gBar"></div>' : ''}<p class="legenda"><i></i>Sua montagem <i class="o"></i>Original de fábrica</p>` +
      `<h3>Ficha</h3><table class="ficha"><tbody>${L.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table>` +
      (e.adapta.length ? `<h3>Adaptações deste jipe</h3><ul class="adapta">${e.adapta.map(a => `<li><b>${NOME[a.campo]}, ${peca(a.campo, m[a.campo]).nome}</b>: ${a.t}</li>`).join('')}</ul>` : '') +
      `<h3>Velocidade máxima por marcha</h3><table class="ficha marchas"><thead><tr><th></th><th>Relação</th><th>Alta</th><th>Reduzida</th></tr></thead><tbody>${n.vel.map((v, k) => `<tr><th scope="row">${k + 1}ª</th><td>${nf(e.marchas[k], 2)}</td><td>${nf(v[0])} km/h</td><td>${nf(v[1])} km/h</td></tr>`).join('')}</tbody></table>` +
      `<div class="linha"><button data-a="original">Voltar tudo ao original</button></div>`;
  }
  graficos(e, m) {
    const a = e.curva, b = curva(this.original());
    for (const [id, nome, un, f, d] of [['gCv', 'Potência', 'cv', (c, n) => c.T(n) * n / 716.2, 0], ['gKg', 'Torque', 'kgfm', (c, n) => c.T(n), 1], ['gBar', 'Pressão do turbo', 'bar', (c, n) => c.pressao(n), 1]]) {
      const el = $(id); if (!el) continue; const W = Math.max(220, el.clientWidth), H = 132, l = 34, r = 10, t = 26, bx = 20, x1 = Math.max(a.corte, b.corte), x0 = 500, serie = c => { const p = []; for (let n = c.lenta; n <= c.corte; n += 50) p.push([n, f(c, n)]); return p; };
      const A = serie(a), B = serie(b), top = Math.max(...A.map(p => p[1]), ...B.map(p => p[1])), ps = [0.5, 1, 5, 10, 20, 25, 50, 100, 200, 250].find(s => top / s <= 3.6) || 500, my = Math.ceil(top / ps) * ps;
      const X = n => l + (n - x0) / (x1 - x0) * (W - l - r), Y = v => H - bx - v / my * (H - bx - t), path = p => 'M' + p.map(q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('L'), pico = A.reduce((q, p) => p[1] > q[1] ? p : q);
      const gx = []; for (let n = 1000; n <= x1; n += x1 > 4500 ? 2000 : 1000) gx.push(n); const gy = []; for (let v = 0; v <= my; v += ps) gy.push(v);
      el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${nome}: pico de ${nf(pico[1], d)} ${un} a ${nf(pico[0])} rpm"><text x="0" y="13" class="tit">${nome}: ${nf(pico[1], d)} ${un} a ${nf(pico[0])} rpm</text>${gy.map(v => `<path class="gr" d="M${l} ${Y(v)}H${W - r}"/><text x="${l - 5}" y="${Y(v) + 4}" text-anchor="end">${nf(v, ps < 1 ? 1 : 0)}</text>`).join('')}${gx.map(n => `<text x="${X(n)}" y="${H - 4}" text-anchor="middle">${nf(n)}</text>`).join('')}<path class="lo" d="${path(B)}"/><path class="la" d="${path(A)}"/><circle class="pi" cx="${X(pico[0])}" cy="${Y(pico[1])}" r="4.500"/><g class="mira" visibility="hidden"><path d="M0 ${t}V${H - bx}"/></g></svg><div class="dica" hidden></div>`;
      const mira = el.querySelector('.mira'), dica = el.querySelector('.dica'), mv = ev => { const q = el.getBoundingClientRect(), n = Math.max(600, Math.min(x1, Math.round((x0 + (ev.clientX - q.left - l) / (W - l - r) * (x1 - x0)) / 50) * 50)), v = c => n < c.lenta || n > c.corte ? '–' : nf(f(c, n), d) + ' ' + un; mira.setAttribute('visibility', 'visible'); mira.setAttribute('transform', `translate(${X(n)} 0)`); dica.hidden = false; dica.textContent = `${nf(n)} rpm: ${v(a)} (original ${v(b)})`; dica.style.left = Math.max(0, Math.min(W - 210, X(n) - 105)) + 'px'; };
      el.onpointermove = el.onpointerdown = mv; el.onpointerleave = () => { mira.setAttribute('visibility', 'hidden'); dica.hidden = true; };
    }
  }
}
