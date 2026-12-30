// Resolução automática: node trilha/teste/nitidez.mjs
import { Nitidez, degraus } from '../js/nitidez.js';
let er = 0; const ok = (v, n, x = '') => { if (!v) er++; console.log(v ? 'ok   ' : 'FALHA', n, x); };
// aparelho de mentira: custo fixo + custo por ponto + enfeite, preso no passo da tela
const roda = (n, { fixo, ponto, mato = 2, hz = 60, tranco = 0 }, seg, t0 = 0) => { let t = t0, trocas = 0; n.larga(t); for (let k = 0; t < t0 + seg * 1000; k++) { const q = n.agora, bruto = fixo + ponto * q.escala ** 2 + mato * (2 - q.leveza), passo = 1000 / hz, real = k < tranco ? 400 : Math.max(passo, Math.ceil(bruto / passo - 0.05) * passo); t += real; if (n.quadro(real, t)) trocas++; } return { ...n.agora, t, trocas }; };
{ const r = roda(new Nitidez(2.6, true), { fixo: 5, ponto: 1 }, 60); ok(r.escala >= 2.4, 'celular bom sobe até o máximo', JSON.stringify(r)); }
{ const r = roda(new Nitidez(2.6, true), { fixo: 5, ponto: 1.5, tranco: 12 }, 60); ok(r.escala >= 2, 'engasgo ao abrir a trilha não estraga a imagem', JSON.stringify(r)); }
{ const r = roda(new Nitidez(2.6, true), { fixo: 5, ponto: 1, hz: 30 }, 60); ok(r.escala >= 2, 'aparelho travado em 30 quadros fica nítido', JSON.stringify(r)); }
{ const r = roda(new Nitidez(2.6, true), { fixo: 45, ponto: 0.5 }, 120); ok(r.escala >= 1.7, 'gargalo fora do desenho não derruba a imagem', JSON.stringify(r)); }
{ const n = new Nitidez(2.6, true), r = roda(n, { fixo: 6, ponto: 14 }, 90); ok(r.escala < 2 && r.escala >= 1.1, 'celular fraco baixa', JSON.stringify(r)); const v = roda(n, { fixo: 5, ponto: 1.5 }, 200, r.t); ok(v.escala >= 2, 'e volta a subir quando sobra folga', JSON.stringify(v)); }
{ const n = new Nitidez(3, true, 'nitida'), r = roda(n, { fixo: 6, ponto: 30 }, 60); ok(r.escala === 2.5 && !r.trocas, 'nítida não baixa', JSON.stringify(r)); n.troca('leve'); ok(n.agora.escala <= 1.7 && n.agora.leveza, 'leve alivia', JSON.stringify(n.agora)); }
{ const r = roda(new Nitidez(2.6, true), { fixo: 6, ponto: 4.2 }, 300); ok(r.trocas < 20, 'não fica pulando de um lado para o outro', JSON.stringify(r)); }
for (const [d, c] of [[1, 0], [1, 1], [1.5, 0], [2, 1], [3, 1]]) ok(degraus(d, !!c).every((q, i, a) => !i || q.escala <= a[i - 1].escala && q.leveza >= a[i - 1].leveza), `degraus de tela ${d}x`, degraus(d, !!c).map(q => q.escala + '/' + q.leveza).join(' '));
console.log(er ? er + ' falhas' : 'tudo certo'); process.exitCode = er ? 1 : 0;
