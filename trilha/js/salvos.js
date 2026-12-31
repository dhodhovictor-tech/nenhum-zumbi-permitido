// Cópia de segurança e segunda carreira. g = guarda (le e poe) do main. O que é de cada carreira fica em DELA; imagem, câmbio e semana são do aparelho.
//   'antes99': o progresso como estava na véspera do nível, com a carreira de que ele é. 'vaga': carreira em uso (1 ou 2). 'carreira1' e 'carreira2': a que está guardada
import { INICIO, AJUDAS } from './carreira.js';
import { andamento } from './nivel.js';
const DELA = ['oficina', 'escolha', 'recordes4'], igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const foto = g => Object.fromEntries(DELA.map(k => [k, g.le(k, null)])), poe = (g, f) => { for (const k of DELA) g.poe(k, f[k] ?? null); };
// só troca se a cópia ficou mesmo guardada: aparelho sem espaço não pode custar o progresso de ninguém
const certo = (g, k, v) => { g.poe(k, v); return igual(g.le(k, null), v); };
export const vaga = g => g.le('vaga', 1) === 2 ? 2 : 1;

// antes de a garagem abrir: progresso de antes do nível ganha uma cópia, uma vez só
export function copia(g, em) { const o = g.le('oficina', null); if (!o || o.xp !== undefined || g.le('antes99', null)) return false; return certo(g, 'antes99', { ...foto(g), em, vaga: vaga(g) }); }
export const temCopia = g => { const c = g.le('antes99', null); return c?.oficina ? { em: c.em, din: c.oficina.din || 0, carros: c.oficina.meus?.length || 0, daqui: (c.vaga || 1) === vaga(g), virou: !!c.virou } : null; };
// volta para a cópia, e o que estava em uso vira a cópia: dá para desfazer
export function volta(g, em) { const c = g.le('antes99', null); if (!c?.oficina || (c.vaga || 1) !== vaga(g)) return false; if (!certo(g, 'antes99', { ...foto(g), em, vaga: vaga(g), virou: !c.virou })) return false; poe(g, c); return true; }

// ---- as duas carreiras
const NOVA = velha => ({ oficina: { livre: false, din: INICIO, meus: [], galpao: {}, ajuda: AJUDAS.length, xp: 0, m: { livre: velha?.m?.livre || {}, carreira: {} } }, escolha: null, recordes4: {} });
export function troca(g) {
  const de = vaga(g), para = 3 - de, agora = foto(g); if (!certo(g, 'carreira' + de, agora)) return false; poe(g, g.le('carreira' + para, null) || NOVA(agora.oficina)); g.poe('vaga', para); return true;
}
export const outra = g => { const f = g.le('carreira' + (3 - vaga(g)), null), o = f?.oficina; return o ? { din: o.din || 0, carros: o.meus?.length || 0, nivel: Number.isFinite(o.xp) ? andamento(o.xp).n : 1 } : null; };
