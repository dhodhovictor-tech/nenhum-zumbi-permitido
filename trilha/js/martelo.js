// A tela do leilão: primeiro o pátio, com o carro de lado e os pontos para olhar; depois o pregão, com o leiloeiro, os rivais e os lances. As regras ficam em leilao.js.
import { DEFEITOS } from './defeitos.js';
import { ABRE, FALAS, LEILOEIRO } from './leilao.js';
import { retrato } from './turma.js';

// nome com artigo: “do Doutor”, “da Dona Jurema”
const fem = s => s.id === 'jurema', o = s => (fem(s) ? 'a ' : 'o ') + s.nome;
const real = v => 'R$\u00a0' + Math.round(v).toLocaleString('pt-BR'), X = z => ((z + 2.3) * 100).toFixed(1), Y = y => ((2.12 - y) * 100).toFixed(1), d = L => 'M' + L.map(([z, y]) => X(z) + ' ' + Y(y)).join('L') + 'Z';
// o carro do lote, de lado e do jeito que está: poeira, folha de mangueira e pneu murcho
const roda = z => `<g transform="translate(${X(z)} ${Y(0.37)})"><ellipse cy="2" rx="39" ry="37" fill="#2a2825"/><circle r="22" fill="#8d8878"/><circle r="16" fill="#7d7869"/><circle r="6" fill="#57534a"/>${[...Array(14)].map((_, i) => `<circle cx="${(Math.cos(i / 7 * Math.PI) * 18.5).toFixed(1)}" cy="${(Math.sin(i / 7 * Math.PI) * 18.5).toFixed(1)}" r="1.5" fill="#3a3732"/>`).join('')}</g>`;
const CARRO = `<rect width="440" height="222" fill="#3b4a3a"/><path d="M0 0H440V60Q380 90 330 62T220 58 110 66 0 52Z" fill="#2c3b2c"/><rect y="196" width="440" height="26" fill="#6b5b43"/><path d="M0 60H440M0 92H440" stroke="#52604f" stroke-width="2"/>`
  + `<path d="${d([[-1.92, 0.6], [-1.92, 1.24], [-1.79, 1.95], [-1.55, 2.0], [-0.7, 2.03], [0.05, 1.98], [0.28, 1.92], [0.63, 1.33], [1.6, 1.18], [1.8, 1.12], [1.8, 0.66], [1.72, 0.55], [-1.7, 0.55]])}" fill="#b9b5a2" stroke="#4b483d" stroke-width="2"/>`
  + `<path d="${d([[-1.7, 1.35], [-0.53, 1.35], [-0.53, 1.83], [-1.65, 1.83]])}${d([[-0.38, 1.35], [0.4, 1.35], [0.17, 1.83], [-0.38, 1.83]])}" fill="#39443f" stroke="#26282a" stroke-width="4" stroke-linejoin="round"/><path d="M${X(-1.78)} ${Y(1.94)}L${X(-1.6)} ${Y(1.915)}H${X(0.27)}L${X(0.62)} ${Y(1.24)}" fill="none" stroke="#26282a" stroke-width="3.5"/>`
  + `<path d="M${X(-0.45)} ${Y(1.9)}V${Y(0.56)}H${X(0.53)}V${Y(1.3)}" fill="none" stroke="#5c584b" stroke-width="1.6"/><path d="M${X(-1.84)} ${Y(1.05)}H${X(1.72)}" stroke="#2e3032" stroke-width="5"/><path d="M${X(-1.99)} ${Y(0.67)}h34v17h-34zM${X(1.72)} ${Y(0.69)}h22v14h-22z" fill="#2e3032"/><rect x="${X(1.76)}" y="${Y(1.13)}" width="11" height="38" rx="2" fill="#26282a"/><path d="M${X(1.57)} ${Y(1.19)}l4 -6h7l4 6z" fill="#c98a35"/>`
  + [-1.2, 1.2].map(z => `<path d="${d([[-0.57, 0.5], [-0.32, 0.94], [-0.2, 1.0], [0.2, 1.0], [0.33, 0.94], [0.53, 0.5]].map(([a, b]) => [z + a, b]))}" fill="#26282a"/>${roda(z)}`).join('') + `<ellipse cx="${X(-2.03)}" cy="${Y(1.16)}" rx="13" ry="39" fill="#2a2825"/><path d="M${X(-0.45)} ${Y(0.55)}H${X(0.68)}" stroke="#2e3032" stroke-width="9"/>`
  + `<path d="M${X(1.1)} ${Y(0.98)}q-18 18 -36 8M${X(-1.6)} ${Y(1.2)}q20 12 44 2M${X(0)} ${Y(0.7)}q22 10 42 2" stroke="#8f5a34" stroke-width="5" opacity=".55" fill="none" stroke-linecap="round"/>` + [[-1.5, 2.0], [-1.1, 2.03], [-0.6, 2.04], [-0.2, 2.02], [0.9, 1.31], [1.3, 1.25], [-1.9, 0.12], [0.1, 0.1], [2.0, 0.11]].map(([z, y], i) => `<ellipse cx="${X(z)}" cy="${Y(y)}" rx="11" ry="2.6" fill="${i % 2 ? '#7d6a2c' : '#8f4f27'}" transform="rotate(${i * 37 % 50 - 25} ${X(z)} ${Y(y)})"/>`).join('')
  + `<g transform="translate(${X(0.02)} ${Y(1.72)}) rotate(-4)"><rect width="44" height="24" rx="2" fill="#efe8d2"/><text x="22" y="18" text-anchor="middle" font-size="17" font-weight="800" fill="#7a1f14" font-family="Arial">47</text></g>`;
const pino = (P, q, i) => { const v = P.vistos[q.id]; return `<g transform="translate(${X(q.p[0])} ${Y(q.p[1])})"><circle r="11" fill="${v === undefined ? '#f4b84a' : v ? '#d6452c' : '#4f9a5c'}" stroke="#161b18" stroke-width="2"/><text y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#161b18" font-family="Arial">${i + 1}</text></g>`; };

export class Martelo {
  // comeca = na hora em que o pregão abre: quem sai no meio perdeu esta edição
  // fecha(P) = chamado quando o martelo bate e a pessoa sai da tela
  constructor(el, som, { comeca, bateu, fecha }) { Object.assign(this, { el, som, comeca, bateu, fecha }); el.addEventListener('cancel', e => e.preventDefault()); el.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.#toca(b.dataset); }); }
  abre(P) { this.P = P; this.diz = ''; this.#patio(); this.el.showModal(); this.el.scrollTop = 0; }
  #patio(foco) {
    const P = this.P, n = P.olha; this.el.innerHTML = `<h2>Lote 47: Mercedes 280 GE, 1980</h2><p>${n ? `Dá tempo de olhar ${n === 1 ? 'mais uma coisa' : `${n} coisas`} antes do martelo. O que você achar, pode falar em voz alta no pregão.` : 'Acabou o tempo de olhar: o leiloeiro está chamando.'}</p><div class="lpatio"><svg viewBox="0 0 440 222" role="img" aria-label="O Classe G no pátio, de lado, coberto de folha e poeira, com o número 47 no vidro">${CARRO}${DEFEITOS.map((q, i) => pino(P, q, i)).join('')}</svg>`
      + `<div class="lpontos">${DEFEITOS.map((q, i) => { const v = P.vistos[q.id]; return v === undefined ? `<button data-olha="${q.id}"${n ? '' : ' disabled'}><b>${i + 1}. ${q.nome}</b><span>${q.olha}</span></button>` : `<p class="${v ? 'mal' : 'bem'}"><b>${i + 1}. ${q.nome}</b><span>${v ? `${q.ruim}. Conserto: ${real(q.custo)}.` : q.bom}</span></p>`; }).join('')}</div></div><div class="linha"><button data-pregao class="${n ? '' : 'forte'}">Ir para o pregão</button></div>`;
    (foco ? this.el.querySelector('[data-olha]:not(:disabled)') || this.el.querySelector('[data-pregao]') : this.el.querySelector('[data-olha]:not(:disabled)'))?.focus();
  }
  #toca(b) {
    const P = this.P; if (b.olha) { const v = P.olhaPonto(b.olha); if (v === null) return; this.som.nota(v ? [330, 262] : [523, 659]); return this.#patio(1); }
    if ('pregao' in b) { P.abre(); this.comeca(P); this.#fala(`Lote quarenta e sete! Quem me dá ${real(ABRE)} para começar?`); this.#pregao(); let t0 = performance.now(); this.rel = setInterval(() => { const t = performance.now(), dt = Math.min(0.3, (t - t0) / 1000); t0 = t; if (!document.hidden) this.#anda(dt); }, 100); return; }
    if (b.lance) { if (P.lance(+b.lance)) { this.som.nota([659]); this.quem = null; this.#fala(`${real(P.preco)} para quem chegou de barro até o joelho! Quem dá mais?`); this.#mostra(); } return; }
    if (b.diz) { const q = DEFEITOS.find(q => q.id === b.diz); if (P.comenta(b.diz)) { this.som.nota([392, 330]); this.#fala(`Você fala alto: “${q.ruim}.” O pátio inteiro cochicha.`); this.#mostra(); } return; }
    if ('sai' in b) { P.sai(); this.#mostra(); return; } if ('leva' in b) { this.el.close(); this.fecha(P); }
  }
  #fala(t) { this.diz = t; const e = this.el.querySelector('#leDiz'); if (e) e.textContent = t; }
  #anda(dt) {
    const P = this.P, L = P.passo(P.saiu ? dt * 2.5 : dt); if (!L.length) return;
    for (const x of L) {
      if (x.q === 'lance') { this.som.nota([440]); this.quem = [x.s.id, x.voz]; this.#fala(`${real(x.v)} para ${o(x.s)}! Quem dá mais?`); } if (x.q === 'desiste') this.quem = [x.s.id, x.voz];
      if (x.q === 'uma' || x.q === 'duas') { this.som.nota([x.q === 'uma' ? 294 : 262]); this.#fala(`Dou-lhe ${x.q}… ${real(P.preco)}, ${P.dono === 'eu' ? 'com você' : 'com ' + o(P.rivais.find(s => s.id === P.dono))}.`); }
      if (x.q === 'vendido') { clearInterval(this.rel); this.som.nota(x.meu ? [196, 523, 659, 784, 1047] : [196, 330, 262]); this.res = this.bateu(P); return this.#fim(); }
    }
    this.#mostra();
  }
  #pregao() {
    const P = this.P; this.el.innerHTML = `<div class="lpregao"><div class="lpulpito">${retrato(LEILOEIRO)}<div><p id="leDiz" aria-live="polite">${this.diz}</p><p id="lePreco"></p><p id="leDono"></p><div id="leConta" aria-hidden="true"><i></i><i></i><i></i></div></div></div><div class="lrivais">${P.rivais.map(s => `<div data-r="${s.id}">${retrato(s)}<b>${s.nome}</b><span></span></div>`).join('')}</div>`
      + `<div class="lbots"><button data-lance="5000" class="forte"></button><button data-lance="10000"></button>${P.achados.map(i => { const q = DEFEITOS.find(q => q.id === i); return `<button data-diz="${i}" class="lfala">Falar do defeito: ${q.nome.toLowerCase()}</button>`; }).join('')}<button data-sai>Parar por aqui</button></div><p id="leCaixa"></p></div>`; this.#mostra(); this.el.querySelector('[data-lance]').focus(); this.el.scrollTop = 0;
  }
  #mostra() {
    const P = this.P, $ = s => this.el.querySelector(s); if (!$('#lePreco')) return; $('#lePreco').textContent = P.dono === null ? `Abre em ${real(ABRE)}` : real(P.preco); $('#leDono').textContent = P.dono === null ? 'Ninguém deu lance ainda' : P.dono === 'eu' ? 'O lance é seu' : `O lance é d${o(P.rivais.find(s => s.id === P.dono))}`; $('#leDono').className = P.dono === 'eu' ? 'meu' : '';
    [...$('#leConta').children].forEach((e, i) => e.className = i < P.conta ? 'on' : ''); for (const b of this.el.querySelectorAll('[data-lance]')) { const v = P.minimo(+b.dataset.lance), falta = v > P.din; b.disabled = P.saiu || !P.pode(+b.dataset.lance); b.textContent = falta ? `${real(v)}: não alcança` : `Dar ${real(v)}`; }
    for (const s of P.rivais) { const e = $(`[data-r=${s.id}]`); e.className = s.fora ? 'fora' : s.id === P.dono ? 'dono' : ''; e.lastElementChild.textContent = this.quem?.[0] === s.id ? `“${this.quem[1]}”` : s.fora ? 'Parou' : s.id === P.dono ? 'Com o lance' : 'Na disputa'; }
    for (const b of this.el.querySelectorAll('[data-diz]')) b.disabled = P.saiu || P.ditos.includes(b.dataset.diz) || P.ditos.length >= FALAS; const sai = $('[data-sai]'); sai.disabled = P.saiu || P.dono === 'eu'; sai.textContent = P.saiu ? 'Você parou' : 'Parar por aqui'; $('#leCaixa').textContent = `Em caixa: ${real(P.din)}. A reforma ainda vem depois.`;
  }
  #fim() {
    const P = this.P, f = P.fim, r = this.res, it = i => DEFEITOS.find(q => q.id === i), l = (t, ids) => ids.length ? `<h3>${t}</h3><ul>${ids.map(i => `<li>${it(i).ruim}: ${real(it(i).custo)}</li>`).join('')}</ul>` : '';
    this.el.innerHTML = f.meu ? `<h2>Vendido! O Classe G é seu</h2><p>Arrematado por ${real(f.preco)}. A prancha deixou ele na sua oficina, e o mecânico já abriu.</p>${l('O que você já sabia', P.achados)}${l('O que ninguém tinha visto', P.escondidos)}${P.escondidos.length ? '' : '<p>Nenhuma surpresa: você tinha olhado tudo o que importava.</p>'}<p>A reforma inteira sai por <b>${real(r.obra)}</b>, em cinco etapas, na oficina.</p>${r.sete ? '<p><b>É o sétimo do acervo.</b> Quando a reforma acabar, tem prêmio esperando em Serviços.</p>' : ''}<div class="linha"><button class="forte" data-leva>Voltar ao menu</button></div>`
      : `<h2>Vendido para ${o(f.s)}</h2><div class="prosa">${retrato(f.s)}<div><div id="prVozL"><p>“${f.voz}”</p></div><p>Saiu por ${real(f.preco)}. Carro de leilão vem com muita papelada, e ${o(f.s)} não tem paciência para isso: ele volta para o pátio em ${r.volta} corridas, com outras histórias escondidas.</p></div></div><div class="linha"><button class="forte" data-leva>Voltar ao menu</button></div>`;
    this.el.querySelector('[data-leva]').focus(); this.el.scrollTop = 0;
  }
}
