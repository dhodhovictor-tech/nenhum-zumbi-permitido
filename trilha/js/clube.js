// Jipe clube: gente que anda junto com você, cada pessoa com o seu carro. Sem tela: quem é quem, a sede, os passeios, e em que atoleiro cada carro fica. O comboio andando está em comboio.js.
//   d.clube = { moral, sede, caixa, gente: { id: { p: passeios juntos, u: puxões que deu, r: puxões que levou } }, vai: [ids], passeio: { t, ate }, foi, feitos }
import { JIPES } from './jipes.js';
import { montagemOriginal, peca } from './pecas.js';
import { encaixa } from './encaixe.js';
const G = 9.81, lim = (v, a, b) => Math.max(a, Math.min(b, v)), a50 = v => Math.round(v / 50) * 50, J = i => JIPES.find(j => j.id === i);
const dado = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// pede: moral que o clube precisa ter para a pessoa se interessar; base: preparo com que o carro chega
export const SOCIOS = [
  { id: 'nico', nome: 'Nico', jipe: 'jimny', cor: '#c9d2d6', pede: 0, base: 0, jeito: 'Tirou o carro da loja faz um mês. Filma tudo, até o que dá errado.',
    cara: { pele: '#d9a986', cabelo: '#3b2417', chapeu: 'bone', corH: '#2f6fd0', camisa: '#d8d2c2', olho: '#2d2018', sorriso: 1 }, f: { atola: 'Gente? Acho que parei de andar. Está gravando!', solto: 'Saiu! Esse vídeo vai ficar bom.', puxa: 'Eu? Puxar você? Deixa comigo!', fica: 'Tudo bem, eu tenho lanche.' } },
  { id: 'cida', nome: 'Cida', jipe: 'f75', cor: '#7a3b2a', pede: 0, base: 1, jeito: 'Herdou a F-75 do pai e conhece cada parafuso dela.',
    cara: { pele: '#a9714d', cabelo: '#2a1d16', chapeu: 'lenco', corH: '#c7792c', camisa: '#3c5a7d', olho: '#2d2018' }, f: { atola: 'Ficou. Vem de ré, que a cinta está na mão.', solto: 'Boa. Agora vai na frente que eu sigo.', puxa: 'Engata aí atrás e solta o freio.', fica: 'Ia ser bonito me buscar, viu.' } },
  { id: 'beto', nome: 'Beto Graxa', jipe: 'samuca', cor: '#4f6a45', pede: 2, base: 1, jeito: 'Mecânico de bairro. Leva mais ferramenta do que roupa.',
    cara: { pele: '#8f5f41', cabelo: '#17120f', bigode: 1, chapeu: 'bone', corH: '#22262b', camisa: '#4a5560', olho: '#1d1512' }, f: { atola: 'Afundou até o cubo. Puxa que é leve!', solto: 'Leve que é, saiu fácil.', puxa: 'O Samuca é pequeno mas é teimoso. Vamos ver.', fica: 'Eu arrumo alguma coisa enquanto espero.' } },
  { id: 'ines', nome: 'Inês', jipe: 'tr4', cor: '#8a2f22', pede: 4, base: 0, jeito: 'Professora de geografia. Sabe o nome de todo rio que atravessa.',
    cara: { pele: '#dcae8d', cabelo: '#6b3f22', chapeu: 'nada', oculos: 2, topete: 1, camisa: '#33583a', olho: '#3c5a3c' }, f: { atola: 'Solo hidromórfico. Quer dizer: atolei.', solto: 'Obrigada! Aula prática concluída.', puxa: 'Calma, eu li o manual da cinta.', fica: 'Vou anotar isso no relatório.' } },
  { id: 'alema', nome: 'Alemã', jipe: 'bandeira', cor: '#d8d2c2', pede: 7, base: 1, jeito: 'Planta fumo em Santa Cruz e nunca vendeu um carro na vida.',
    cara: { pele: '#e8c1a2', cabelo: '#d9b45c', chapeu: 'palha', corH: '#c9a45a', camisa: '#a63a24', olho: '#5b86a8', grosso: 1 }, f: { atola: 'Hum. Esse barro é mais fundo que o meu.', solto: 'Bandeirante não quebra. Descansa.', puxa: 'Segura firme. Eu puxo boi, puxo você.', fica: 'Tenho cuca no porta-luvas. Espero.' } },
  { id: 'davi', nome: 'Davi', jipe: 'niva', cor: '#3f5a86', pede: 11, base: 1, jeito: 'Comprou o Niva num leilão, sem ver. Defende o Niva até o fim.',
    cara: { pele: '#7d523a', cabelo: '#111111', barba: 1, chapeu: 'nada', camisa: '#c9932f', olho: '#111111', sorriso: 1 }, f: { atola: 'O Niva não atolou, ele está pensando.', solto: 'Eu disse que ele sabia sair.', puxa: 'Preparem-se para ver um Niva em ação!', fica: 'Não falem mal do Niva sem mim.' } },
  { id: 'rosa', nome: 'Rosa', jipe: 'hilux', cor: '#b8b4aa', pede: 16, base: 1, jeito: 'Veterinária. Já fez parto de vaca no meio do atoleiro.',
    cara: { pele: '#b77f58', cabelo: '#1d1410', coque: 1, brinco: 1, chapeu: 'nada', camisa: '#d8d2c2', olho: '#2d2018' }, f: { atola: 'Paciente imobilizado no barro. Traz a cinta!', solto: 'Paciente liberado.', puxa: 'Vou puxar com jeito, igual bezerro.', fica: 'Se tiver uma vaca por perto, eu me ocupo.' } },
  { id: 'gringo', nome: 'Gringo', jipe: 'defender', cor: '#5d6b3a', pede: 22, base: 2, jeito: 'Veio da Argentina para um fim de semana, faz nove anos.',
    cara: { pele: '#d3a27e', cabelo: '#5a3a20', barba: 1, chapeu: 'bone', corH: '#5d6b3a', camisa: '#7d8a5a', olho: '#5b86a8' }, f: { atola: 'Che, me quedé. Dá uma mão?', solto: 'Gracias, hermano. Digo: valeu!', puxa: 'Tranquilo. La Defender te saca.', fica: 'Eu faço um mate e espero.' } },
  { id: 'marli', nome: 'Marli', jipe: 'l200', cor: '#2f4f6b', pede: 28, base: 2, jeito: 'Correu rali nos anos 90 e guarda os troféus no banheiro.',
    cara: { pele: '#c98f66', cabelo: '#8d8880', oculos: 1, chapeu: 'nada', topete: 1, camisa: '#1f2a26', olho: '#3a2c24' }, f: { atola: 'Freei onde não devia. Culpa minha.', solto: 'Agora sem frear.', puxa: 'Neutro, volante reto, e não me atrapalha.', fica: 'No meu tempo ninguém ficava para trás.' } },
  { id: 'tonho', nome: 'Tonho', jipe: 'troller', cor: '#d8842a', pede: 35, base: 2, jeito: 'Abre trilha com facão e chama tronco de lombada.',
    cara: { pele: '#8a5a3c', cabelo: '#17120f', bigode: 1, cicatriz: 1, chapeu: 'palha', corH: '#8a6a3a', camisa: '#5e3b28', olho: '#111111', grosso: 1 }, f: { atola: 'Rapaz. Esse me pegou.', solto: 'Eita! Bora que tem mais.', puxa: 'Pode deixar que esse vem.', fica: 'Eu saio no facão.' } },
  { id: 'lia', nome: 'Lia', jipe: 'marrua', cor: '#54613a', pede: 44, base: 2, jeito: 'Ex-sargento de engenharia. Desmonta uma ponte antes do café.',
    cara: { pele: '#9a6644', cabelo: '#15100d', coque: 1, chapeu: 'nada', camisa: '#54613a', olho: '#1d1512', grosso: 1 }, f: { atola: 'Viatura imobilizada. Solicito apoio.', solto: 'Viatura em condições. Prossiga.', puxa: 'Ponto de ancoragem pronto. Puxando.', fica: 'Permaneço na posição.' } },
  { id: 'zeze', nome: 'Seu Zezé', jipe: 'u1300', cor: '#8a7a4a', pede: 55, base: 2, jeito: 'Bombeiro de folga eterna. O Unimog tem cafeteira.',
    cara: { pele: '#c08a63', cabelo: '#d9d5cc', bigode: 1, oculos: 2, chapeu: 'nada', camisa: '#c8452a', olho: '#3b2719', sorriso: 1 }, f: { atola: 'Quando esse aqui atola, meu amigo, é porque é fundo.', solto: 'Café para todo mundo!', puxa: 'Cinco toneladas a seu dispor.', fica: 'Não tem pressa, passo outro café.' } },
];
export const socio = id => SOCIOS.find(s => s.id === id);
export const SEDES = [
  { nome: 'Debaixo da figueira', cabe: 3, vagas: 1, preco: 0, da: 'Uma pessoa vai junto em cada trilha.' },
  { nome: 'Garagem alugada', cabe: 6, vagas: 2, preco: 12000, da: 'Vão duas pessoas junto, e cabem seis no clube.' },
  { nome: 'Galpão com oficina', cabe: 9, vagas: 2, preco: 45000, da: 'Mutirão: a revisão sai 20% mais barata e um dia mais cedo. Cabem nove.' },
  { nome: 'Sede própria', cabe: 12, vagas: 2, preco: 120000, da: 'O trator do clube: um resgate a mais por trilha. Cabe todo mundo.' },
];
export const MENSAL = 45, JANELA = 6; // R$ que cada pessoa põe na caixa por corrida sua; corridas até trocar o passeio
const VAZIO = () => ({ moral: 0, sede: 0, caixa: 0, gente: {}, vai: [], passeio: null, foi: 0, feitos: 0 });
// no modo livre o clube já está completo, e nada se guarda além de quem vai
export function clubeDe(d) { if (!d.livre) return d.clube ||= VAZIO(); const v = d.clubeL ||= { vai: [] }; return { ...VAZIO(), sede: 3, moral: 99, gente: Object.fromEntries(SOCIOS.map(s => [s.id, { p: 9, u: 0, r: 0 }])), vai: v.vai }; }
export const sede = C => SEDES[C.sede];
export const nivel = (C, s) => Math.min(3, s.base + Math.floor((C.gente[s.id]?.p || 0) / 4));
export const NIVEL = ['carro de fábrica', 'pouco preparo', 'bem preparado', 'preparado até o teto'];
// o carro cresce com a pessoa: altura, pneu e bloqueio do que couber
const ALT = [[], ['al2'], ['al4', 'al2'], ['al6', 'al4', 'al2']], PN = [[], ['mamute2-31'], ['mamute-33', 'mamute2-31'], ['mamute-35', 'mamute-33', 'mamute2-31']], medida = id => peca('pneu', id).d || 0;
export function montagemDe(s, n) {
  const j = J(s.jipe); let m = { ...montagemOriginal(j), cor: s.cor }; if (j.cam) return m; const poe = (c, l) => { for (const id of l) { const x = encaixa(j, m, c, id); if (x.n < 2) { m = x.m; return; } } };
  poe('altura', ALT[n]); poe('pneu', PN[n].filter(id => medida(id) > medida(m.pneu))); if (n > 1) poe('bloqT', ['bl2']); return { ...m, cor: s.cor };
}

// ---- quem chega e quem vai
export const interessados = C => SOCIOS.filter(s => !C.gente[s.id] && C.moral >= s.pede);
export const proximo = C => SOCIOS.find(s => !C.gente[s.id] && C.moral < s.pede);
export function chama(C, id) { const s = socio(id); if (!s || C.gente[id] || C.moral < s.pede || Object.keys(C.gente).length >= sede(C).cabe) return false; C.gente[id] = { p: 0, u: 0, r: 0 }; if (C.vai.length < sede(C).vagas) C.vai.push(id); return true; }
export function troca(d, id) { const C = clubeDe(d), l = C.vai.filter(i => C.gente[i]); const n = l.includes(id) ? l.filter(i => i !== id) : [...l, id].slice(-sede(C).vagas); (d.livre ? d.clubeL : C).vai = n; return n; }
// em trilha Só Monstro só entra quem já preparou tudo; o próprio carro da pessoa não vira o seu
export const quemVai = (C, t) => C.vai.filter(i => C.gente[i] && (!t.monstro || nivel(C, socio(i)) === 3)).slice(0, sede(C).vagas).map(socio);
export function obra(C, bolso) { const p = SEDES[C.sede + 1]; if (!p) return null; const caixa = Math.min(C.caixa, p.preco); return { ...p, caixa, falta: p.preco - caixa, pode: bolso >= p.preco - caixa }; }
export function ergue(C, din) { const o = obra(C, din); if (!o?.pode) return null; C.caixa -= o.caixa; C.sede++; C.moral += 3; return o; }

// ---- passeio do clube: uma trilha que você já fez, por uns dias. Paga por quem chega
export function renova(d, trilhas, sorte = Math.random) {
  if (d.livre) return; const C = clubeDe(d), T = trilhas.filter(t => d.feitas?.[t.id] && !t.monstro); if (C.passeio && (C.passeio.ate <= d.n || !trilhas.some(t => t.id === C.passeio.t))) { C.passeio = null; C.foi = d.n; }
  if (C.passeio || !Object.keys(C.gente).length || T.length < 2 || C.foi && d.n < C.foi + 2) return; C.passeio = { t: T[Math.min(T.length - 1, sorte() * T.length | 0)].id, ate: d.n + JANELA };
}
export const paga = (t, n) => a50(t.premio * (0.3 + 0.2 * n));
// fim da corrida: chegaram = ids; ficaram = ids; puxou = { id: vezes que você puxou }; ajudou = { id: vezes que puxou você }
export function acerta(C, { t, chegaram, ficaram, puxou = {}, ajudou = {} }) {
  const passeio = C.passeio?.t === t.id && chegaram.length > 0, linhas = []; C.caixa += MENSAL * Object.keys(C.gente).length;
  for (const i of [...chegaram, ...ficaram]) { const g = C.gente[i]; if (!g) continue; g.u += ajudou[i] || 0; g.r += puxou[i] || 0; } const antes = Object.fromEntries(chegaram.map(i => [i, nivel(C, socio(i))])); for (const i of chegaram) C.gente[i].p++;
  const m0 = C.moral; C.moral = Math.max(0, C.moral + chegaram.length + (passeio ? 3 : 0) - 2 * ficaram.length); if (passeio) { linhas.push([`Passeio do clube, ${chegaram.length + 1} carros na chegada`, paga(t, chegaram.length)]); C.caixa += 300 * chegaram.length; C.passeio = null; C.feitos++; }
  return { linhas, passeio, moral: C.moral - m0, subiu: chegaram.filter(i => nivel(C, socio(i)) > antes[i]) };
}

// ---- onde cada carro fica: só no barro e na areia, no fim do trecho, já quase saindo. Preparo segura
const AGUENTA = [0.42, 0.56, 0.74, 0.95], PESA = { atoleiro: [1, 0], lamacal: [1, 0.12], melado: [1.2, 0.2], banhado: [0.9, 0.05], areiao: [1, 0.1], facao: [0.8, 0.1] };
export function atolam(trechos, gente, semente) { // gente = [{ nivel, massa }]; devolve [{ k: qual, z, s: trecho, forca }]
  const r = dado(semente), l = []; for (const s of trechos) { const p = PESA[s.t]; if (!p || s.len < 10) continue; const dem = (s.fundo || 0.3) * p[0] + p[1]; gente.forEach((g, k) => { const c = lim(0.1 + (dem - AGUENTA[g.nivel]) * 1.7, 0.02, 0.7), x = r(), f = r(); if (x < c && !l.some(q => q.s === s)) l.push({ k, s, z: s.z1 - 4.5, forca: Math.round(g.massa * G * (0.24 + 0.16 * f)), c }); }); }
  while (l.length > 3) l.splice(r() * l.length | 0, 1); return l;
}
// força (N) com que um carro puxa o outro de ré, no chão firme: peso, tração e o pneu
export const puxaoDe = e => e.massa * G * (0.82 + (e.blT?.liga || e.blT?.trava ? 0.06 : 0));
