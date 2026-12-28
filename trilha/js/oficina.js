// Tela da oficina: escolhe peça, regula, mostra ficha e dinamômetro.
import { PECAS, GRUPOS, CORES, NOMES_COR, listaDe, peca, acerta, montagemOriginal, monta, curva } from './pecas.js';
import { JIPES } from './jipes.js';
import { MODELOS, TIPOS, PNEU_ANTIGO } from './pneus.js';
import { encaixa, carda } from './encaixe.js';
import { INICIO, LEI } from './carreira.js';
const $ = i => document.getElementById(i), nf = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }), real = v => 'R$ ' + nf(v);
const NOME = Object.fromEntries(GRUPOS.flatMap(g => g.campos.map(c => [c[0], c[1]])));
const KIT = LEI.kit; // engrenagem sob medida na carreira
const RODAS = [['#d9d0b4', 'creme'], ['#f0eee6', 'branca'], ['#1c1c1a', 'preta'], ['#9aa0a2', 'cinza'], ['#a5281e', 'vermelha'], ['#c9a227', 'dourada']];

export class Oficina {
  // guarda: {le, poe}; aoMudar(): remonta o jipe na cena
  constructor(guarda, aoMudar, som) {
    this.g = guarda; this.aoMudar = aoMudar; this.som = som; this.grupo = 'Ficha'; this.aberto = null;
    const d = guarda.le('oficina', null) || {}; this.d = { livre: !!guarda.le('oficina', null) && d.livre !== false, din: Number.isFinite(d.din) ? d.din : INICIO, meus: d.meus, est: d.est || {}, n: d.n || 0, feitas: d.feitas || {}, m: { livre: d.m?.livre || {}, carreira: d.m?.carreira || {} }, tem: d.tem || {} };
    this.confereSalvos(); this.migra();
    $('oficina').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.clique(b); });
    $('oficina').addEventListener('input', e => this.regula(e.target)); $('oficina').addEventListener('change', e => { if (e.target.type === 'range') { this.salva(); this.aoMudar(); } });
  }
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
  // carreira de antes da compra de jipes: quem já tinha peça comprada fica com o jipe e com o guincho; quem não tinha começa do início
  migra() {
    if (Array.isArray(this.d.meus)) { this.d.meus = this.d.meus.filter(i => JIPES.some(j => j.id === i)); return; }
    const m = this.d.meus = JIPES.filter(j => Object.keys(this.d.tem[j.id] || {}).length).map(j => j.id); for (const i of m) this.d.tem[i]['guincho:gu1'] = 1;
    for (const i of Object.keys(this.d.m.carreira)) if (!m.includes(i)) delete this.d.m.carreira[i];
    if (!m.length && this.g.le('oficina', null)) this.d.din = Math.max(INICIO, INICIO + this.d.din - 8000);
  }
  meu(j) { return this.d.livre || this.d.meus.includes(j.id); }
  // na carreira o jipe vem pelado: sem guincho
  original(j = this.j) { return { ...montagemOriginal(j), ...(this.d.livre ? {} : { guincho: 'gu0' }) }; }
  preco(c, id) { return c === 'guincho' && id === 'gu1' && !this.d.livre ? LEI.guincho : peca(c, id).preco; }
  compra(j) { if (this.meu(j) || this.d.din < j.preco) return false; this.d.din -= j.preco; this.d.meus.push(j.id); delete this.d.m.carreira[j.id]; delete this.d.tem[j.id]; this.salva(); return true; }
  revenda(k) { const [c, id] = k.split(':'); return Math.round((k === 'kit' ? 0 : c === 'ad' ? 0 : this.preco(c, c === 'relacao' ? +id : id)) * LEI.revendePeca / 10) * 10; }
  valeJipe(j) { return Math.round((j.preco * LEI.revendeJipe + Object.keys(this.d.tem[j.id] || {}).reduce((s, k) => s + this.revenda(k), 0)) / 50) * 50; }
  vende(j) { if (this.d.livre || this.d.meus.length < 2 || !this.meu(j)) return 0; const v = this.valeJipe(j); this.d.din += v; this.d.meus = this.d.meus.filter(i => i !== j.id); delete this.d.m.carreira[j.id]; delete this.d.tem[j.id]; this.salva(); return v; }
  // peças compradas que estão fora do jipe
  soltas(m = this.montagem()) { return this.d.livre ? [] : Object.keys(this.d.tem[this.j.id] || {}).filter(k => k !== 'kit' && !k.startsWith('ad:')).map(k => { const [c, i] = k.split(':'), id = c === 'relacao' ? +i : i; return { k, c, id, nome: peca(c, id).nome, vale: this.revenda(k) }; }).filter(p => m[p.c] !== p.id && p.vale); }
  temAd = k => this.d.livre || !!this.d.tem[this.j.id]?.['ad:' + k];
  // conta completa de montar a peça: ela, o que vai junto e as adaptações
  conta(campo, id, m = this.montagem()) {
    const x = encaixa(this.j, m, campo, id, this.temAd); if (x.n === 2) return x; x.total = x.custo + [[campo, id], ...x.foi.map(c => [c, x.m[c]])].reduce((s, [c, i]) => s + (this.tem(c, i) ? 0 : this.preco(c, i)), 0); return x;
  }
  get modo() { return this.d.livre ? 'livre' : 'carreira'; }
  montagem(j = this.j) { return acerta(j, (this.meu(j) && this.d.m[this.modo][j.id]) || this.original(j)); }
  salva() { this.g.poe('oficina', this.d); }
  tem(campo, id) { if (this.d.livre || this.original()[campo] === id || !this.preco(campo, id)) return true; return !!this.d.tem[this.j.id]?.[campo + ':' + id]; }
  recebe(v) { this.d.din = Math.max(0, this.d.din + Math.round(v)); this.salva(); }
  troca(campo, v, base) { const m = base || this.montagem(); m[campo] = v; if (campo === 'cambio') m.marchas = null; if (campo === 'caixa') m.reduzida = null; if (campo === 'turbo') m.pressao = Math.min(peca('turbo', v).bar || 0.7, Math.max(0.5, (peca('turbo', v).bar || 1) * 0.7)); this.d.m[this.modo][this.j.id] = m; this.salva(); this.aoMudar(); this.desenha(); }
  abre(j) { this.j = j; this.desenha(); const v = this.voltou[j.id]; if (v) { delete this.voltou[j.id]; this.recado(`Agora só monta o que cabe de verdade. Voltou para o original: ${[...v].join(', ')}.` + (this.devolvido && !this.d.livre ? ` Devolvemos ${real(this.devolvido)}.` : ''), 12000); } }

  clique(b) {
    const d = b.dataset;
    if (d.g) { this.grupo = d.g; this.aberto = null; this.desenha(); $('ofCorpo').scrollTop = 0; document.querySelector(`#ofAbas [data-g="${d.g}"]`)?.focus({ preventScroll: true }); return; }
    if (d.mod) { this.mod = this.mod === d.mod ? null : d.mod; this.desenha(); document.querySelector(`#ofCorpo [data-mod="${d.mod}"]`)?.focus({ preventScroll: true }); return; }
    if (d.campo && !d.p) { this.mod = d.campo === 'pneu' ? peca('pneu', this.montagem().pneu).mod : null; this.aberto = this.aberto === d.campo ? null : d.campo; this.desenha(); if (this.aberto) this.aoVer?.(d.campo); document.querySelector(`#ofCorpo [data-campo="${d.campo}"]:not([data-p])`)?.focus({ preventScroll: true }); return; }
    if (d.p) {
      const id = d.campo === 'relacao' ? +d.p : d.p, p = peca(d.campo, id);
      const x = this.conta(d.campo, id); if (x.n === 2) return this.recado(`${p.nome} não cabe. ${x.t}`, 7000);
      if (x.total > this.d.din && !this.d.livre) return this.recado(`Faltam ${real(x.total - this.d.din)}. Ganhe na trilha ou venda uma peça guardada.`);
      if (!this.d.livre) { const tem = this.d.tem[this.j.id] ||= {}; this.d.din -= x.total; for (const [c, i] of [[d.campo, id], ...x.foi.map(c => [c, x.m[c]])]) if (!this.tem(c, i)) tem[c + ':' + i] = 1; for (const a of x.itens) tem['ad:' + a.k] = 1; }
      this.som.x && this.som.pancada(0.4); this.troca(d.campo, id, x.m); if (x.foi.length) this.recado('Foi junto: ' + x.foi.map(c => peca(c, x.m[c]).nome).join(', ') + '.', 6000); document.querySelector(`#ofCorpo [data-p="${d.p}"]`)?.focus({ preventScroll: true }); return;
    }
    if (d.cor) this.troca('cor', d.cor); if (d.roda) this.troca('corRoda', d.roda);
    if (d.vende) { const p = this.soltas().find(q => q.k === d.vende); if (p) { delete this.d.tem[this.j.id][p.k]; this.d.din += p.vale; this.salva(); this.desenha(); this.recado(`Vendeu ${p.nome} por ${real(p.vale)}.`); } return; }
    if (d.a === 'original') { const m = this.original(); this.d.m[this.modo][this.j.id] = m; this.salva(); this.aoMudar(); this.desenha(); this.recado('Voltou tudo para o original de fábrica.'); }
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
    $('ofNome').textContent = this.j.nome; $('ofBase').textContent = 'Base: ' + this.j.base;
    $('ofModo').innerHTML = this.d.livre ? 'Modo livre: todas as peças sem pagar' : `Em caixa <b>${real(this.d.din)}</b>`;
    const nomes = ['Ficha', ...GRUPOS.map(g => g.nome), 'Pintura']; $('ofAbas').innerHTML = nomes.map(n => { const g = GRUPOS.find(q => q.nome === n), ruim = g && g.campos.some(c => av[c[0]] || (c[0] === 'dianteiro' && av.eixo)); return `<button data-g="${n}" aria-pressed="${n === this.grupo}">${n}${ruim ? ' <em aria-label="tem aviso">!</em>' : ''}</button>`; }).join('');
    $('ofCorpo').innerHTML = this.grupo === 'Ficha' ? this.ficha(e, m) : this.grupo === 'Pintura' ? this.pintura(m) : this.pecas(GRUPOS.find(g => g.nome === this.grupo), m, e, av);
    if (this.grupo === 'Ficha') this.graficos(e, m); this.faixa(e);
  }
  pecas(g, m, e, av) {
    const linhas = g.campos.filter(c => !c[3] || c[3] === this.j.carroceria).map(([campo, nome]) => {
      const at = peca(campo, m[campo]), ab = this.aberto === campo;
      const linha = p => {
        const x = this.conta(campo, p.id, m), usa = p.id === m[campo], orig = this.original()[campo] === p.id, nao = x.n === 2 && !usa;
        const nota = nao ? `<em class="nao">Não cabe. ${x.t}</em>` : x.n === 1 ? `<em class="ad">Com adaptação: ${x.itens.map(a => a.t).join('; ')}.</em>` : '', junto = !nao && !usa && x.foi.length ? `<em class="ad">Vai junto: ${x.foi.map(c => peca(c, x.m[c]).nome).join(', ')}.</em>` : '';
        return [nao, `<button data-campo="${campo}" data-p="${p.id}" aria-pressed="${usa}"${nao ? ' aria-disabled="true"' : ''}><b>${p.medida || p.nome}</b><span>${this.dado(campo, p)}</span>${nota}${junto}<i>${usa ? 'Montado' : nao ? 'Não cabe' : x.total && !this.d.livre ? real(x.total) : 'Montar'}${orig ? ', original' : ''}</i></button>`];
      };
      const li = ab && campo !== 'pneu' ? listaDe(campo).filter(p => !p.so || p.so === campo).map(linha) : [], lista = !ab ? '' : campo === 'pneu' ? this.pneus(m, linha) : `<div class="lista">${li.filter(q => !q[0]).map(q => q[1]).join('')}${li.filter(q => q[0]).map(q => q[1]).join('')}</div>`;
      return `<div class="campo"><button class="cab" data-campo="${campo}" aria-expanded="${ab}"><span>${nome}</span><b>${at.nome}</b></button>${av[campo] ? `<p class="aviso">${av[campo]}</p>` : ''}${lista}</div>`;
    }).join('');
    let extra = ''; const kit = this.d.livre || this.d.tem[this.j.id]?.kit;
    if (g.nome === 'Câmbio') { const cx = peca('cambio', m.cambio); extra = `<p class="nota">Cardã traseiro com esta montagem: ${carda(this.j, m)} cm. Abaixo de 30 pede junta dupla, abaixo de 16 não dá.</p><h3>Relação de marcha sob medida</h3>` + (kit ? e.marchas.map((v, k) => this.barra('marcha', (k + 1) + 'ª', v, 0.5, 9, 0.01, e, k)).join('') + this.barra('reduzida', 'Reduzida', e.baixa, 1.2, 7, 0.01, e) + `<p class="nota">Entre parênteses, a velocidade no giro máximo em alta.</p><div class="linha">${m.marchas ? `<button data-a="medida" data-q="marchas">Voltar marchas do ${cx.nome.split(',')[0]}</button>` : ''}${m.reduzida ? '<button data-a="medida" data-q="reduzida">Voltar reduzida da caixa</button>' : ''}</div>` : `<p class="nota">Manda cortar engrenagem na medida que quiser, em qualquer câmbio deste jipe.</p><button data-a="kit" class="forte">Liberar por ${real(KIT)}</button>`); }
    if (g.nome === 'Turbo' && peca('turbo', m.turbo).bar) extra = `<h3>Regulagem</h3>` + this.barra('pressao', 'Pressão', Math.min(m.pressao, peca('turbo', m.turbo).bar), 0.3, peca('turbo', m.turbo).bar, 0.1, e) + (av.bicos ? `<p class="aviso">${av.bicos}</p>` : '') + (av.miolo ? `<p class="aviso">${av.miolo}</p>` : '');
    if (g.nome === 'Rodas e suspensão') extra = `<h3>Regulagem</h3>` + this.barra('mola', 'Dureza da mola', m.mola, 0.75, 1.35, 0.05, e);
    if (g.nome === 'Diferencial' && av.eixo) extra = `<p class="aviso">${av.eixo}</p>`;
    return linhas + extra;
  }
  // pneus: por tipo, depois marca e modelo, e só então as medidas
  pneus(m, linha) {
    const usa = peca('pneu', m.pneu), nota = q => ['Barro', 'pedra', 'areia', 'asfalto', 'contra furo', 'inércia'].map((n, i) => `${n} ${q.notas[i]}`).join(', ');
    return '<div class="lista">' + TIPOS.map(([tipo, nome]) => `<h4>${nome}</h4>` + (tipo === 'fabrica' ? [{ id: 'fabrica', nome: 'Medidas originais', info: 'Os pneus que vieram nos jipes' }] : MODELOS.filter(q => q.tipo === tipo)).map(q => {
      const ps = listaDe('pneu').filter(p => p.mod === q.id), ab = this.mod === q.id, li = ab ? ps.map(linha) : [], cabe = ps.some(p => p.id === m.pneu || this.conta('pneu', p.id, m).n < 2);
      return `<button class="mod" data-mod="${q.id}" aria-expanded="${ab}"><b>${q.nome}</b><span>${q.info}${q.barro ? '. ' + nota(q) : ''}</span><i>${usa.mod === q.id ? 'Montado' : cabe ? ps.length + (ps.length > 1 ? ' medidas' : ' medida') : 'Não cabe agora'}</i></button>` + (ab ? `<div class="medidas">${li.map(x => x[1]).join('')}</div>` : '');
    }).join('')).join('') + '</div>';
  }
  dado(c, p) {
    const ap = 'ok' in p || !['motor', 'cambio', 'caixa'].includes(c) ? '' : ', aproximado';
    if (c === 'motor') return `${p.info}. ${p.cv} cv a ${nf(p.rCv)} rpm, ${nf(p.kgfm, 1)} kgfm a ${nf(p.rT)} rpm, ${p.massa} kg${ap}`;
    if (c === 'cambio') return `${p.info}. ${p.m.map(v => nf(v, 2)).join(' / ')}. Aguenta ${nf(p.seg)} kgfm${ap}`;
    if (c === 'caixa') return `${p.info}. Alta ${nf(p.alta, 2)}, reduzida ${nf(p.baixa, 2)}${ap}`;
    if (c === 'dianteiro' || c === 'traseiro') return `${p.info}. Pneu até ${p.pn}"${p.hd && p.hd > p.pn ? ` (${p.hd}" com cromo-moly)` : ''}. Resistência ${nf(p.cap / 1000, 1)} de 26, ${p.massa} kg`;
    if (c === 'pneu') return `${p.medida ? '' : p.info + '. '}${nf(p.d, 1)}" de altura, aro ${p.aro}, ${nf(p.massa, 1)} kg cada`;
    return p.info || '';
  }
  pintura(m) {
    return `<h3>Lataria</h3><div class="cores">${CORES.map((c, i) => `<button data-cor="${c}" aria-label="${NOMES_COR[i]}" aria-pressed="${c === m.cor}"><i style="background:${c}"></i></button>`).join('')}</div><h3>Rodas</h3><div class="cores">${RODAS.map(([c, n]) => `<button data-roda="${c}" aria-label="roda ${n}" aria-pressed="${c === m.corRoda}"><i style="background:${c}"></i></button>`).join('')}</div>`;
  }
  faixa(e) { const n = e.numeros; $('ofFaixa').innerHTML = [['Potência', nf(n.cv), 'cv'], ['Torque', nf(n.kgfm, 1), 'kgfm'], ['Peso', nf(n.massa), 'kg'], ['Redução total', nf(n.crawl), ':1'], ['Vão livre', nf(n.livre * 100), 'cm']].map(([a, b, c]) => `<div><span>${a}</span><b>${b}</b> <small>${c}</small></div>`).join(''); }
  ficha(e, m) {
    const n = e.numeros, o = monta(this.j, this.original()).numeros, dif = (a, b, d = 0) => { const v = a - b; return Math.abs(v) < 0.5 / 10 ** d ? 'original' : (v > 0 ? '+' : '−') + nf(Math.abs(v), d); };
    const L = [['Potência', nf(n.cv) + ' cv', dif(n.cv, o.cv)], ['Torque', nf(n.kgfm, 1) + ' kgfm', dif(n.kgfm, o.kgfm, 1)], ['Peso', nf(n.massa) + ' kg', dif(n.massa, o.massa)], ['Peso por cavalo', nf(n.massa / n.cv, 1) + ' kg/cv', dif(n.massa / n.cv, o.massa / o.cv, 1)], ['Redução total', nf(n.crawl) + ':1', dif(n.crawl, o.crawl)], ['Final no asfalto', nf(n.final) + ' km/h', dif(n.final, o.final)], ['Vão livre no eixo', nf(n.livre * 100) + ' cm', dif(n.livre * 100, o.livre * 100)]];
    const mx = Math.max(...n.vel.map(v => v[0]));
    return (e.avisos.length ? e.avisos.map(a => `<p class="aviso">${a[1]}</p>`).join('') : '') +
      `<h3>Dinamômetro</h3><div class="graf" id="gCv"></div><div class="graf" id="gKg"></div><p class="legenda"><i></i>Sua montagem <i class="o"></i>Original de fábrica</p>` +
      `<h3>Ficha</h3><table class="ficha"><tbody>${L.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table>` +
      (e.adapta.length ? `<h3>Adaptações deste jipe</h3><ul class="adapta">${e.adapta.map(a => `<li><b>${NOME[a.campo]}, ${peca(a.campo, m[a.campo]).nome}</b>: ${a.t}</li>`).join('')}</ul>` : '') +
      `<h3>Velocidade máxima por marcha</h3><table class="ficha marchas"><thead><tr><th></th><th>Relação</th><th>Alta</th><th>Reduzida</th></tr></thead><tbody>${n.vel.map((v, k) => `<tr><th scope="row">${k + 1}ª</th><td>${nf(e.marchas[k], 2)}</td><td>${nf(v[0])} km/h</td><td>${nf(v[1])} km/h</td></tr>`).join('')}</tbody></table>` +
      (this.d.livre ? '' : `<h3>Peças guardadas</h3>` + (this.soltas(m).map(p => `<div class="solta"><span>${NOME[p.c]}<b>${p.nome}</b></span><button data-vende="${p.k}">Vender por ${real(p.vale)}</button></div>`).join('') || '<p class="nota">Peça comprada que sai do jipe fica guardada aqui, e dá para vender.</p>')) +
      `<div class="linha"><button data-a="original">Voltar tudo ao original</button></div>`;
  }
  graficos(e, m) {
    const a = e.curva, b = curva(montagemOriginal(this.j));
    for (const [id, nome, un, f, d] of [['gCv', 'Potência', 'cv', (c, n) => c.T(n) * n / 716.2, 0], ['gKg', 'Torque', 'kgfm', (c, n) => c.T(n), 1]]) {
      const el = $(id), W = Math.max(220, el.clientWidth), H = 132, l = 34, r = 10, t = 26, bx = 20, x1 = Math.max(a.corte, b.corte), x0 = 500, serie = c => { const p = []; for (let n = c.lenta; n <= c.corte; n += 50) p.push([n, f(c, n)]); return p; };
      const A = serie(a), B = serie(b), top = Math.max(...A.map(p => p[1]), ...B.map(p => p[1])), ps = [5, 10, 20, 25, 50, 100, 200, 250].find(s => top / s <= 3.6) || 500, my = Math.ceil(top / ps) * ps;
      const X = n => l + (n - x0) / (x1 - x0) * (W - l - r), Y = v => H - bx - v / my * (H - bx - t), path = p => 'M' + p.map(q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('L'), pico = A.reduce((q, p) => p[1] > q[1] ? p : q);
      const gx = []; for (let n = 1000; n <= x1; n += x1 > 4500 ? 2000 : 1000) gx.push(n); const gy = []; for (let v = 0; v <= my; v += ps) gy.push(v);
      el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${nome}: pico de ${nf(pico[1], d)} ${un} a ${nf(pico[0])} rpm"><text x="0" y="13" class="tit">${nome}: ${nf(pico[1], d)} ${un} a ${nf(pico[0])} rpm</text>${gy.map(v => `<path class="gr" d="M${l} ${Y(v)}H${W - r}"/><text x="${l - 5}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${gx.map(n => `<text x="${X(n)}" y="${H - 4}" text-anchor="middle">${nf(n)}</text>`).join('')}<path class="lo" d="${path(B)}"/><path class="la" d="${path(A)}"/><circle class="pi" cx="${X(pico[0])}" cy="${Y(pico[1])}" r="4.500"/><g class="mira" visibility="hidden"><path d="M0 ${t}V${H - bx}"/></g></svg><div class="dica" hidden></div>`;
      const mira = el.querySelector('.mira'), dica = el.querySelector('.dica'), mv = ev => { const q = el.getBoundingClientRect(), n = Math.max(600, Math.min(x1, Math.round((x0 + (ev.clientX - q.left - l) / (W - l - r) * (x1 - x0)) / 50) * 50)), v = c => n < c.lenta || n > c.corte ? '–' : nf(f(c, n), d) + ' ' + un; mira.setAttribute('visibility', 'visible'); mira.setAttribute('transform', `translate(${X(n)} 0)`); dica.hidden = false; dica.textContent = `${nf(n)} rpm: ${v(a)} (original ${v(b)})`; dica.style.left = Math.max(0, Math.min(W - 210, X(n) - 105)) + 'px'; };
      el.onpointermove = el.onpointerdown = mv; el.onpointerleave = () => { mira.setAttribute('visibility', 'hidden'); dica.hidden = true; };
    }
  }
}
