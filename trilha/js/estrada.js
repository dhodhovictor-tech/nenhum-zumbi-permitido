// A estrada guarda o que aconteceu nela. Um dia de jogo é uma volta para casa (d.n). Sem tela: só contas, para dar para testar fora do navegador.
//   chuva: cada estado tem o seu tempo, em ondas de alguns dias. O barro incha na chuva e leva dias para firmar; na areia é o contrário, a chuva assenta
//   rastro: o que já passou por ali cava a rodeira. Uma parte é o movimento da região, a outra é você (caminhão no molhado estraga muito mais). A máquina da prefeitura alisa de tempos em tempos
//   ponte: cai com chuva forte ou com caminhão pesado, e só volta quando refazem
// O desenho das trilhas é o piso: estrada boa é a trilha como ela sempre foi, e daí só piora. Estrada ruim paga mais e dá mais tempo.
import { ANDA } from './alonga.js';
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), c2 = v => Math.round(v * 100) / 100;
const semente = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const dado = (s, n) => { let t = (semente(s) + Math.imul(n | 0, 0x9e3779b1)) | 0; t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d); t = Math.imul(t ^ (t >>> 12), 0x297a2d39); return ((t ^ (t >>> 15)) >>> 0) / 4294967296; };
const onda = (s, x) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return dado(s, i) * (1 - k) + dado(s, i + 1) * k; };
// quanto do tempo chove em cada estado
export const CHOVE = { SC: 0.34, PR: 0.34, RS: 0.3, SP: 0.34, RJ: 0.34, MG: 0.3, ES: 0.3, GO: 0.28, DF: 0.28, MT: 0.34, MS: 0.27, TO: 0.28, BA: 0.27, SE: 0.27, AL: 0.29, PE: 0.24, PB: 0.22, RN: 0.18, CE: 0.18, PI: 0.2, MA: 0.33, PA: 0.45, AM: 0.47, AC: 0.46, RO: 0.4, RR: 0.33, AP: 0.46 };
const corte = p => 0.5 + (0.5 - p) * 0.62; // a soma das duas ondas fica mais junta do meio
// chuva do dia: 0 seco, 1 temporal
export const chuva = (uf, n) => n < 0 ? 0 : lim((0.7 * onda('ceu' + uf, n / 3.2) + 0.3 * dado('dia' + uf, n) - corte(CHOVE[uf] ?? 0.3)) / 0.2 + 0.25, 0, 1) * (0.7 * onda('ceu' + uf, n / 3.2) + 0.3 * dado('dia' + uf, n) > corte(CHOVE[uf] ?? 0.3));
// quanto o chão ainda guarda: cada dia seco leva embora um terço
export const molha = (uf, n) => { let m = 0; for (let k = 9; k >= 0; k--) m = Math.min(1, m * 0.68 + chuva(uf, n - k) * 0.55); return m; };
const SECA = 0.12; // abaixo disto a estrada está firme
export const firmaEm = (uf, n) => { for (let k = 0; k < 15; k++) if (molha(uf, n + k) < SECA) return k; return 15; };
export const chovendoHa = (uf, n) => { let k = 0; while (k < 12 && chuva(uf, n - k)) k++; return k; };

const temPonte = t => t.secoes.some(s => s.desvio), MAQUINA = 26; // de quantos em quantos dias a máquina passa
const ultimaMaquina = (t, n) => { const f = Math.floor(dado('maq' + t.id, 1) * MAQUINA), k = (n + f) % MAQUINA; return n - k; };
const movimento = (t, n) => lim((onda('mov' + t.id, n / 9) - 0.45) * 1.7, 0, 0.7); // safra, obra, tora: a região trabalha em ondas
// a ponte caiu numa chuvarada de um destes últimos dias? devolve até que dia ela fica no chão
const cheiaLevou = (t, n) => { let ate = 0; for (let k = 12; k >= 0; k--) { const q = n - k; if (q >= 0 && molha(t.uf, q) > 0.75 && dado('ponte' + t.id, q) < 0.2) ate = Math.max(ate, q + 5 + Math.floor(dado('refaz' + t.id, q) * 6)); } return ate; };
const daAreia = t => !!(t.areia || t.arenal), monstro = t => t.monstro ? 0.5 : 1;

// como a trilha amanheceu. E = d.estrada[id] = { n, c: quanto você cavou, p: dia em que a ponte volta }
export function estadoDa(t, n, E) {
  const maq = ultimaMaquina(t, n), dias = E ? n - E.n : 0, seu = E && !(maq > E.n && !t.monstro) ? E.c * Math.max(0, 1 - dias * 0.045) : 0, mov = daAreia(t) || t.monstro ? 0 : movimento(t, n) * lim((n - maq) / 6, 0.2, 1);
  const m = molha(t.uf, n), ate = temPonte(t) ? Math.max(E?.p || 0, cheiaLevou(t, n)) : 0, r = { molha: m, hoje: chuva(t.uf, n) > 0, choveu: chovendoHa(t.uf, n) || chovendoHa(t.uf, n - 1), rastro: lim(mov + seu), seu: seu > mov, ponte: ate > n ? ate - n : 0, temPonte: temPonte(t), firma: firmaEm(t.uf, n), maquina: maq === n && !t.monstro && !daAreia(t) };
  r.ruim = daAreia(t) ? lim((1 - lim(m * 3)) * 0.35 + r.rastro * 0.35) : lim(m * 0.6 + r.rastro * 0.4 + (r.ponte ? 0.15 : 0)); r.paga = Math.round(r.ruim * 25) / 100; return r;
}
// você passou: a rodeira afunda conforme o peso e o molhado. Devolve se a ponte caiu atrás de você, e por quantos dias
export function passou(d, t, n, massa) {
  const st = estadoDa(t, n, d.estrada[t.id]), E = d.estrada[t.id] || {}, cava = lim(0.05 * Math.sqrt(massa / 1500) * (massa > 6000 ? 1.7 : 1) * (1 + 1.5 * st.molha), 0, 0.5), antes = E.n != null && st.rastro ? (E.c || 0) * Math.max(0, 1 - (n - E.n) * 0.045) : 0; let caiu = 0;
  if (st.temPonte && !st.ponte && massa > 7000 && dado('peso' + t.id, n) < lim((massa - 7000) / 12000, 0.15, 0.7)) caiu = 7 + Math.floor(dado('refaz' + t.id, n) * 5);
  d.estrada[t.id] = { n, c: c2(lim(antes + cava)), ...(caiu ? { p: n + 1 + caiu } : E.p > n ? { p: E.p } : {}) };
  for (const i of Object.keys(d.estrada)) { const q = d.estrada[i]; if (n - q.n > 23 && !(q.p > n)) delete d.estrada[i]; } return caiu;
}
const BARRO = { atoleiro: 1, ovos: 0.7, melado: 0.8, lamacal: 0.9, cava: 0.9, facao: 0.5, banhado: 0.8 }, RODEIRA = { facao: 1, cava: 1, atoleiro: 0.45, ovos: 0.6, melado: 0.6, lamacal: 0.5, vocoroca: 0.4 };
const CEU_ABERTO = ['sol', 'tarde', 'serra', 'cerrado', 'pantanal', 'amazonia', 'sertao', 'neblina'];
// a mesma trilha, do jeito que está hoje
export function aplica(def, st) {
  if (!st) return def; const M = monstro(def), q = st.molha * M, c = st.rastro * M, areia = daAreia(def); let folga = 0;
  const secoes = def.secoes.map(s => {
    const n = { ...s }, T = s.len / (ANDA[s.t] || 3.5);
    if (s.t === 'areiao') { n.fundo = c2((s.fundo || 0) * (1 + 0.1 * (1 - lim(st.molha * 3)) * M - 0.12 * st.molha + 0.12 * c)); return n; } // areia molhada firma, areia seca solta
    if (s.t === 'rio' || s.t === 'lagoa' || s.t === 'leito') { if (s.fundo && !s.varia) { n.fundo = c2(Math.min(s.fundo * (1 + 0.22 * q), Math.max(s.fundo * 1.05, 0.62))); folga += T * 0.4 * q; } return n; }
    const a = (BARRO[s.t] || 0) * q, b = (RODEIRA[s.t] || 0) * c; if (!a && !b || !s.fundo) return n;
    n.fundo = c2(s.fundo * (1 + 0.055 * a + 0.05 * b)); if (n.w && a) n.w = c2(Math.min(0.97, Math.max(n.w, n.w + (1 - n.w) * 0.15 * a))); if (s.sabao != null) n.sabao = c2(Math.min(0.95, s.sabao + 0.07 * a)); if (s.torto) n.torto = c2(s.torto * (1 + 0.2 * b)); if (s.t === 'atoleiro' && b) n.caldeirao = c2((s.caldeirao || 0) + 0.03 * b);
    folga += T * (0.5 * a + 0.3 * b); return n;
  });
  const n = { ...def, secoes, estrada: st, cheia: q, medalhas: def.medalhas.map(m => Math.round(m + folga + m * 0.02 * st.ruim)) }; if (st.temPonte) n.ponteCaida = st.ponte > 0;
  if (!areia) { n.molhado = c2(Math.min(0.62, def.molhado + 0.14 * st.molha)); if (def.pocas != null) n.pocas = c2(def.pocas + 0.6 * st.molha); if (def.regos) n.fundoRego = c2((def.fundoRego || 0.2) * (1 + 0.2 * c + 0.05 * q)); }
  // o céu acompanha: chove onde está chovendo, e trilha de barro também tem dia de sol (o chão continua mole)
  if (st.hoje && CEU_ABERTO.includes(def.clima)) n.clima = 'chuva'; else if (!st.hoje && def.clima === 'chuva' && !/chuva/i.test(def.desc)) n.clima = st.molha > 0.35 ? 'neblina' : 'sol';
  return n;
}
const dias = n => n === 1 ? '1 dia' : n + ' dias', maiusc = s => s && s[0].toUpperCase() + s.slice(1);
// o tempo no estado, para o alto do painel do mapa
export function tempo(uf, n) {
  const m = molha(uf, n), h = chovendoHa(uf, n), f = firmaEm(uf, n), firma = f < 15 ? ` O chão firma em ${dias(Math.max(1, f))}.` : '';
  if (h) return `${h > 1 ? `Chove há ${dias(h)}` : 'Está chovendo'}: barro mais fundo.${firma}`; if (m >= SECA) return `Choveu e ainda não secou.${firma}`;
  let k = 1; while (k < 5 && !chuva(uf, n + k)) k++; return k < 5 ? `Tempo firme. Chuva prevista para daqui a ${dias(k)}.` : 'Tempo firme, sem chuva por perto.';
}
// o que é só desta trilha: rodeira e ponte. Nada para contar devolve vazio
export function conta(t, st) {
  const L = []; if (!st) return ''; if (st.rastro > 0.55) L.push(st.seu ? 'as suas passadas cavaram a estrada' : 'caminhão cavou a estrada'); else if (st.rastro > 0.3) L.push('rodeira marcada'); else if (st.maquina) L.push('a máquina da prefeitura acabou de alisar');
  if (daAreia(t)) L.push(st.molha > 0.24 ? 'areia mais firme da chuva' : 'areia seca e solta'); if (st.ponte) L.push(`a ponte caiu e volta em ${dias(st.ponte)}`); return L.length ? maiusc(L.join(', ')) + '.' : '';
}
