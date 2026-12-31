// Conta-giros deitado, a marcha no painel e o botão que responde ao dedo na hora
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), L = 150, MARG = 6;

// escala do mostrador para um motor: fim da escala, números, risquinhos, faixa de força e faixa vermelha (tudo em rpm)
export function escala(cv) {
  const fim = Math.ceil(cv.corte * 1.04 / 500) * 500, passo = 1000, risco = fim > 5500 ? 500 : 250, nums = [], riscos = [];
  for (let n = 0; n <= fim; n += passo) nums.push(n); for (let n = 0; n <= fim; n += risco) riscos.push(n);
  const verm = Math.round(cv.corte * 0.92), a = Math.min(cv.rkg, cv.rcv), b = Math.min(Math.max(cv.rkg, cv.rcv), verm);
  return { fim, nums, riscos, verm, forca: [Math.min(a, b - 200), b] };
}
// na manual, o que o motor está pedindo: 1 = subir, -1 = reduzir, 0 = nada
export function pede(j) {
  const cv = j.e.curva; if (j.g < 0 || j.troca > 0 || !j.motor) return 0;
  if (j.giro > Math.max(cv.rcv * 0.98, cv.corte * 0.9) && j.g < j.e.marchas.length) return 1;
  return j.g > 1 && j.acel > 0.45 && j.giro < Math.max(cv.lenta * 1.3, cv.rkg * 0.68) ? -1 : 0;
}

export class Conta {
  // marcha = onde o número aparece; botao = o que troca entre automático e manual. Pedindo troca, o número acende com uma seta
  constructor(svg, marcha, botao) { Object.assign(this, { svg, marcha, botao, cv: null, txt: '' }); }
  monta(cv) {
    this.cv = cv; const q = this.q = escala(cv), x = n => (MARG + n / q.fim * (L - 2 * MARG)).toFixed(1), faixa = (a, b, y, h, c) => `<rect class="${c}" x="${x(a)}" y="${y}" width="${(x(b) - x(a)).toFixed(1)}" height="${h}"/>`;
    this.svg.innerHTML = faixa(0, q.fim, 14, 13, 'cgF') + faixa(q.verm, q.fim, 14, 13, 'cgV') + `<rect class="cgE" x="${x(0)}" y="14" width="${L - 2 * MARG}" height="13"/>` + faixa(...q.forca, 29, 3, 'cgB')
      + `<path d="${q.riscos.map(n => `M${x(n)} ${n % 1000 ? 21 : 17}V27`).join('')}"/>` + q.nums.map(n => `<text x="${x(n)}" y="11"${n >= q.verm ? ' class="v"' : ''}>${n / 1000}</text>`).join('') + '<rect class="cgA" x="-1.500" y="12" width="3" height="21" rx="1"/>';
    this.cheio = this.svg.querySelector('.cgE'); this.agulha = this.svg.querySelector('.cgA'); this.pos = -1;
  }
  mostra(j) {
    if (j.e.curva !== this.cv) this.monta(j.e.curva);
    const f = j.motor ? lim(j.giro / this.q.fim, 0, 1) : 0, p = Math.round(f * 400) / 400;
    if (p !== this.pos) { this.pos = p; this.agulha.setAttribute('transform', `translate(${MARG + p * (L - 2 * MARG)} 0)`); this.cheio.setAttribute('width', p * (L - 2 * MARG)); this.svg.classList.toggle('alto', j.giro > this.q.verm); }
    const d = this.dica = j.manual ? pede(j) : 0, m = j.g < 0 ? 'Ré' : j.g + 'ª', k = m + d + !!j.manual + (j.troca > 0);
    if (k === this.txt) return false; this.txt = k; for (const e of this.marcha) { e.textContent = m; e.classList.toggle('indo', j.troca > 0); e.classList.toggle('sobe', d > 0); e.classList.toggle('reduz', d < 0); } this.botao.classList.toggle('mao', !!j.manual); this.botao.setAttribute('aria-label', `Câmbio ${j.manual ? 'manual' : 'automático'}, ${m}. Tocar para trocar`); return true;
  }
}

// botão do painel: no celular o navegador não manda "clique" quando outro dedo já está no gás, então quem vale é o toque. ja = responde ao encostar, sem esperar soltar
export function aperta(b, f, ja = false) {
  b.addEventListener(ja ? 'touchstart' : 'touchend', e => {
    e.preventDefault(); if (b.disabled) return; const t = e.changedTouches[0], r = b.getBoundingClientRect(), M = 14;
    if (ja || (t.clientX > r.left - M && t.clientX < r.right + M && t.clientY > r.top - M && t.clientY < r.bottom + M)) f(e);
  }, { passive: false });
  if (ja) b.addEventListener('touchend', e => e.preventDefault(), { passive: false });
  b.addEventListener('click', e => { f(e); b.blur(); });
}
