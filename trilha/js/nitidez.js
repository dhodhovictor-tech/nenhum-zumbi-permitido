// Quanto capricho o aparelho aguenta na trilha. Sem tela: só a conta, para dar para testar no Node.
//   escala = pontos desenhados por ponto da tela; leveza: 0 = tudo, 1 = sombra a cada dois quadros e sem folha larga, 2 = sem relva e sombra menor
// Primeiro abre mão de sombra e mato, e só depois da nitidez. Baixou e não ficou mais rápido? O gargalo não é o desenho (ou o aparelho trava em 30 quadros): devolve a imagem.
// Sobrou folga, volta a subir. Antes só descia, e um engasgo ao abrir a trilha deixava o jogo granulado até o fim.
export const MODOS = ['auto', 'nitida', 'leve'], DIZ = { auto: 'automática', nitida: 'nítida', leve: 'leve' };
const FLUIDO = 27, ACEITA = 36, FOLGA = 19; // ms por quadro: acima de FLUIDO tira enfeite; só acima de ACEITA (menos de 28 por segundo) perde nitidez de verdade; abaixo de FOLGA pode subir
export function degraus(dpr, cel) {
  const m = v => Math.min(dpr, v), l = cel ? [[m(2.5), 0], [m(2), 0], [m(2), 1], [m(1.7), 1], [m(1.7), 2], [m(1.35), 2], [m(1.1), 2]] : dpr <= 1.2 ? [[1.5, 0], [1.25, 0], [1, 0], [1, 1], [1, 2], [0.85, 2]] : [[m(2), 0], [m(1.75), 0], [m(1.5), 0], [m(1.5), 1], [m(1.25), 2], [1, 2]];
  return l.filter((q, i) => !i || q[0] !== l[i - 1][0] || q[1] !== l[i - 1][1]).map(([escala, leveza]) => ({ escala, leveza }));
}
export class Nitidez {
  constructor(dpr, cel, modo = 'auto') { this.l = degraus(dpr, cel); this.cel = cel; this.i = Math.min(1, this.l.length - 1); this.media = 16; this.lentos = 0; this.ate = 0; this.volta = 8000; this.preso = 0; this.prova = null; this.bom = 0; this.troca(modo); }
  troca(modo) { this.modo = MODOS.includes(modo) ? modo : 'auto'; this.prova = null; return this.modo; }
  get agora() { return this.modo === 'nitida' ? this.l[0] : this.modo === 'leve' ? this.l.find(q => q.leveza && q.escala <= 1.7) || this.l.at(-1) : this.l[this.i]; }
  // trilha nova ou volta da oficina: os primeiros segundos montam a cena e não contam
  larga(t) { this.media = 16; this.lentos = 0; this.ate = t + 4000; this.prova = null; this.bom = 0; }
  // real = ms do último quadro, t = relógio em ms. Devolve true quando é para redesenhar em outro degrau
  quadro(real, t) {
    if (real < 200) { this.media += (real - this.media) * 0.04; this.lentos = 0; } else if (++this.lentos > 2) this.media = Math.max(this.media, 45);
    if (this.modo !== 'auto' || t < this.ate) return false; const { l, media } = this, p = this.prova;
    if (p) { this.prova = null; if (p.desceu && media > p.media * 0.93) { this.i = p.de; this.preso = t + 60000; this.ate = t + 2500; return true; } if (!p.desceu && media > FLUIDO) { this.i = p.de; this.volta = Math.min(120000, this.volta * 2); this.ate = t + 2500; return true; } }
    const pior = l[this.i + 1], lim = pior && pior.escala < 1.7 && this.cel ? ACEITA : FLUIDO;
    if (pior && media > lim && t > this.preso) { this.prova = pior.escala < l[this.i].escala ? { desceu: true, de: this.i, media } : null; this.i++; this.ate = t + 2500; this.bom = 0; return true; }
    if (this.i && media < FOLGA) { this.bom ||= t; if (t - this.bom > this.volta) { this.prova = { de: this.i, media }; this.i--; this.ate = t + 2500; this.bom = 0; return true; } } else this.bom = 0;
    return false;
  }
}
