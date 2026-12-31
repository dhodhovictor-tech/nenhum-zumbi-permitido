// Fretes: o que cada veículo pode levar, quanto pesa, quanto paga e como a carga sofre no caminho. Sem tela: só regras, para dar para testar fora do navegador.
//   Na carreira os fretes aparecem só em algumas trilhas: quem escolhe onde e quais é servicos.js.
//   O peso entra de verdade na física: carrega() devolve o jipe montado mais pesado, mais alto de centro e com a mola mais baixa.
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), a50 = v => Math.round(v / 50) * 50, G = 9.81;

// ---- quem leva: classe, carga útil na trilha (kg), lugares para passageiro e o espaço da caçamba em metros
//   leito: a = frente, b = traseira, y = assoalho, hw = meia largura, borda = topo da lateral, arco = [meia largura entre as caixas de roda, altura delas, onde começam, onde acabam]
const L = (a, b, y, hw, borda, arco) => ({ a, b, y, hw, borda, arco }), CAB = (zc, zt, hw, borda, eixo) => L(zc - 0.14, zt + 0.1, 0.692, hw, borda, [0.5, 0.875, -eixo + 0.36, -eixo - 0.36]);
export const VEICULOS = {
  cinquentao: ['jipe', 350, 2], bandeira: ['jipe', 450, 2], samuca: ['jipe', 280, 2], troller: ['jipe', 400, 2], defender: ['jipe', 600, 2], jimny: ['jipe', 300, 2], engesa: ['jipe', 450, 2], troller30: ['jipe', 400, 2], troller32: ['jipe', 450, 2], tr4: ['jipe', 400, 2], carajas: ['jipe', 450, 2], c303: ['jipe', 900, 4], javali: ['jipe', 600, 2], montez: ['jipe', 450, 2], cherokee: ['jipe', 480, 4], gaiola: ['jipe', 250, 0], rural: ['jipe', 550, 4], niva: ['jipe', 340, 2], rubicon: ['jipe', 480, 4], baja: ['jipe', 220, 1],
  bandpic: ['camionete', 1000, 6, L(-0.53, -2.62, 0.75, 0.79, 1.27, [0.55, 0.97, -0.97, -1.98])],
  f75: ['camionete', 750, 4, L(-0.8, -2.16, 0.735, 0.72, 1.12, [0.42, 0.98, -1.0, -1.76])], marrua: ['camionete', 750, 4, L(-0.92, -2.38, 0.825, 0.78, 1.3, [0.52, 1.03, -1.07, -1.83])],
  hilux: ['camionete', 900, 4, CAB(-1.06, -2.5, 0.72, 1.12, 1.43)], l200: ['camionete', 900, 4, CAB(-1.05, -2.54, 0.74, 1.18, 1.48)], ranger: ['camionete', 1000, 4, CAB(-1.13, -2.74, 0.8, 1.36, 1.61)], ranger30: ['camionete', 1000, 4, CAB(-1.06, -2.66, 0.77, 1.21, 1.6)], s10v: ['camionete', 1000, 4, CAB(-1.0, -2.7, 0.76, 1.17, 1.56)], s10n: ['camionete', 1050, 4, CAB(-1.09, -2.76, 0.8, 1.38, 1.55)],
  hilux30: ['camionete', 1000, 4, CAB(-1.05, -2.72, 0.79, 1.27, 1.54)], triton: ['camionete', 1000, 4, CAB(-1.17, -2.66, 0.78, 1.24, 1.5)], tritonS: ['camionete', 1000, 4, CAB(-1.16, -2.72, 0.78, 1.33, 1.5)], frontier40: ['camionete', 1000, 4, CAB(-1.08, -2.65, 0.79, 1.3, 1.6)], frontier23: ['camionete', 1000, 4, CAB(-1.08, -2.67, 0.8, 1.32, 1.57)],
  f350: ['camionete', 1300, 3, L(-0.55, -2.76, 0.88, 0.84, 1.36, [0.5, 1.0, -1.2, -2.18])], bronco: ['jipe', 380, 2], blazer: ['jipe', 560, 4], chief: ['jipe', 520, 4], scout: ['jipe', 480, 4], classeg: ['jipe', 560, 4], w200: ['camionete', 1150, 3, L(-0.56, -2.73, 1.005, 0.84, 1.38, [0.5, 1.0, -1.2, -2.15])],
  f1000: ['camionete', 1020, 4, L(-0.62, -2.58, 0.835, 0.82, 1.36, [0.5, 0.93, -1.06, -2.04])], d20: ['camionete', 1050, 4, L(-0.6, -2.74, 0.785, 0.82, 1.305, [0.5, 0.88, -1.13, -2.1])],
  f250: ['camionete', 1400, 6, L(-0.5, -2.92, 0.885, 0.84, 1.36)], marrua300: ['camionete', 1500, 6, L(-1.12, -2.6, 0.83, 0.82, 1.32, [0.66, 1.05, -1.3, -2.06])], ram2500: ['camionete', 1300, 4, L(-1.6, -3.02, 0.885, 0.82, 1.4)],
  f4000: ['caminhao', 2800, 10, L(-0.98, -2.92, 1.15, 0.94, 1.5)], daily: ['caminhao', 2200, 10, L(-0.54, -2.82, 1.18, 0.93, 1.55)], u406: ['caminhao', 2000, 8, L(-0.34, -1.92, 1.25, 0.92, 1.6)],
  tatra805: ['caminhao', 2000, 8, L(-0.02, -2.2, 1.16, 0.88, 1.56)], brucutu: ['caminhao', 4500, 8, L(0.66, -3.2, 1.62, 1.12, 2.0)], lmtv: ['caminhao', 3000, 12, L(0.2, -2.98, 1.42, 1.08, 1.95)], tatra813: ['caminhao', 8000, 20, L(0.74, -3.82, 1.5, 1.08, 2.14)], hemtt: ['caminhao', 9000, 16, L(1.1, -3.9, 1.6, 1.08, 2.28)],
  u1300: ['caminhao', 3500, 12, L(-0.2, -2.86, 1.27, 1.03, 1.75)], la1113: ['caminhao', 4500, 12, L(-0.16, -3.26, 1.39, 1.06, 1.88)], ee15: ['caminhao', 2500, 12, L(-0.2, -2.86, 1.32, 0.66, 1.7)],
};
export const CLASSE = { jipe: 'jipe', camionete: 'camionete', caminhao: 'caminhão' };
export const classeDe = id => VEICULOS[id][0], cabeNo = id => ({ classe: VEICULOS[id][0], cap: VEICULOS[id][1], lugares: VEICULOS[id][2], leito: VEICULOS[id][3] });

// ---- o que se leva
//   item: forma desenhada em cargas.js; un = kg de cada; tam = [largura, altura, comprimento]; n = [de, até] quantos
//   sens: quanto sente pancada; tom: inclinação que aguenta em graus; agua: estraga molhado; prazo: tem de chegar no tempo de prata; b: quanto o cuidado paga a mais
const P = (id, classe, t, n, o) => ({ id, classe, tipo: 'pessoas', t, item: 'gente', un: 80, n, sens: 0.8, tom: 32, b: 0, ...o });
const C = (id, classe, tipo, t, item, un, tam, n, o) => ({ id, classe, tipo, t, item, un, tam, n, sens: 1, tom: 34, b: 0, ...o });
export const CARGAS = [
  P('turistas', 'jipe', 'turistas com mochila', [2, 2], { mala: 1, traje: 'passeio' }),
  P('medica', 'jipe', 'a médica do posto', [1, 1], { prazo: 1, b: 0.35, um: 1, traje: 'saude' }),
  P('fotos', 'jipe', 'fotógrafos com o equipamento', [2, 2], { sens: 1.3, tom: 28, b: 0.25, mala: 1, traje: 'passeio' }),
  P('noivos', 'jipe', 'os noivos num jipe clássico', [2, 2], { sn: 1, sens: 1.2, tom: 26, b: 0.4, so: ['cinquentao', 'bandeira', 'rural'], traje: 'festa' }),
  C('remedio', 'jipe', 'leve', 'caixas de vacina no gelo', 'isopor', 9, [0.46, 0.34, 0.36], [2, 4], { prazo: 1, agua: 1, b: 0.35 }),
  C('ovos', 'jipe', 'leve', 'caixas de ovos', 'ovos', 13, [0.4, 0.3, 0.36], [3, 5], { sens: 1.7, tom: 25, b: 0.35 }),
  C('correio', 'jipe', 'leve', 'malotes do correio', 'malote', 12, [0.5, 0.26, 0.34], [3, 5], { agua: 1, b: 0.15 }),
  C('queijo', 'jipe', 'leve', 'caixas de queijo colonial', 'caixote', 15, [0.42, 0.22, 0.34], [3, 5], { b: 0.05 }),
  C('racao', 'jipe', 'pesada', 'sacos de ração', 'saco', 25, [0.44, 0.15, 0.66], [7, 12], { agua: 1, b: 0.1, pano: '#c9a13a' }),
  C('gas', 'jipe', 'pesada', 'botijões de gás', 'botijao', 28, [0.37, 0.48, 0.37], [5, 9], { pilha: 2, sens: 1.1, tom: 28, b: 0.15 }),
  C('gerador', 'jipe', 'pesada', 'o gerador da escola', 'gerador', 210, [0.62, 0.56, 0.8], [1, 1], { um: 1, sens: 1.2, agua: 1, b: 0.2 }),
  C('ferragem', 'jipe', 'pesada', 'caixas de peça de trator', 'ferro', 45, [0.46, 0.26, 0.36], [4, 7]),

  P('safra', 'camionete', 'trabalhadores da colheita', [3, 4], { traje: 'roca' }),
  P('luz', 'camionete', 'eletricistas para religar a vila', [3, 4], { prazo: 1, b: 0.3, traje: 'obra' }),
  P('musica', 'camionete', 'a banda da festa', [4, 4], { sn: 1, sens: 1.2, tom: 28, b: 0.25, traje: 'festa' }),
  C('leite', 'camionete', 'leve', 'latões de leite', 'latao', 55, [0.36, 0.64, 0.36], [5, 8], { pilha: 1, prazo: 1, tom: 27, b: 0.3 }),
  C('fruta', 'camionete', 'leve', 'engradados de fruta', 'fruta', 22, [0.5, 0.26, 0.34], [10, 18], { sens: 1.3, b: 0.15 }),
  C('peixe', 'camionete', 'leve', 'caixas de peixe no gelo', 'isopor', 32, [0.6, 0.36, 0.42], [6, 10], { prazo: 1, b: 0.25 }),
  C('mel', 'camionete', 'leve', 'caixas de abelha', 'colmeia', 30, [0.44, 0.42, 0.5], [5, 9], { sens: 1.7, tom: 25, b: 0.4 }),
  C('cimento', 'camionete', 'pesada', 'sacos de cimento', 'saco', 50, [0.44, 0.14, 0.62], [13, 20], { agua: 1, b: 0.15, pano: '#b9b3a4' }),
  C('diesel', 'camionete', 'pesada', 'tambores de diesel', 'tambor', 190, [0.58, 0.88, 0.58], [3, 5], { pilha: 1, sens: 1.1, tom: 27, b: 0.2 }),
  C('lenha', 'camionete', 'pesada', 'mourões de cerca', 'mourao', 24, [0.14, 0.14, 1.3], [26, 42]),
  C('tijolo', 'camionete', 'pesada', 'cargas de tijolo', 'tijolo', 230, [0.6, 0.44, 0.6], [3, 5], { sens: 1.4, b: 0.15 }),

  P('escola', 'caminhao', 'alunos da escola da serra', [8, 12], { un: 55, sens: 1.2, tom: 27, b: 0.4, traje: 'escola' }),
  P('romeiros', 'caminhao', 'romeiros para a festa', [8, 12], { traje: 'roca' }),
  P('brigada', 'caminhao', 'brigadistas para o incêndio', [8, 10], { prazo: 1, b: 0.35, traje: 'fogo' }),
  C('mudanca', 'caminhao', 'leve', 'a mudança de uma família', 'mudanca', 60, [0.8, 0.8, 0.62], [6, 9], { um: 1, sens: 1.4, agua: 1, b: 0.3 }),
  C('feno', 'caminhao', 'leve', 'fardos de feno', 'feno', 16, [0.5, 0.4, 0.9], [24, 44], { agua: 1, b: 0.1 }),
  C('mudas', 'caminhao', 'leve', 'mudas de araucária', 'muda', 7, [0.3, 0.8, 0.3], [24, 44], { pilha: 1, sens: 1.4, tom: 27, b: 0.3 }),
  C('toras', 'caminhao', 'pesada', 'toras de eucalipto', 'tora', 300, [0.36, 0.36, 1], [6, 13], { tom: 28 }),
  C('adubo', 'caminhao', 'pesada', 'bolsas de adubo', 'bolsa', 500, [0.86, 0.8, 0.86], [3, 6], { agua: 1, b: 0.1 }),
  C('telha', 'caminhao', 'pesada', 'paletes de telha', 'telha', 480, [0.86, 0.66, 0.86], [3, 6], { sens: 1.6, b: 0.25 }),
  C('agua', 'caminhao', 'pesada', 'caixas d’água cheias', 'agua', 520, [0.88, 0.78, 0.88], [2, 4], { pilha: 1, tom: 26, b: 0.2 }),
];
// ---- carga especial: uma peça só, que pede peso ou caçamba que caminhão comum não tem. Quem leva sai da conta, não de uma lista: cabe no comprimento, na largura e no peso
const E = (id, t, item, un, tam, o) => ({ ...C(id, 'caminhao', 'pesada', t, item, un, tam, [1, 1], { um: 1, especial: 1, b: 0.2, ...o }) });
export const ESPECIAIS = [
  E('abrigo', 'o posto de saúde móvel', 'abrigo', 2800, [2.12, 1.95, 3.14], { sens: 1.25, tom: 25, agua: 1, b: 0.5 }),
  E('usina', 'o gerador do hospital', 'usina', 4300, [2, 1.7, 3.3], { sens: 1.25, tom: 25, agua: 1, b: 0.4 }),
  E('vigas', 'as vigas da ponte nova', 'vigas', 6200, [1.7, 0.72, 4.4], { tom: 28 }),
  E('trafo', 'o transformador da subestação', 'trafo', 7200, [1.8, 1.9, 2.7], { sens: 1.4, tom: 23, b: 0.4 }),
  E('escava', 'uma escavadeira', 'escava', 7900, [2.1, 2.3, 4.4], { tom: 25 }),
  E('esteira', 'um trator de esteira', 'esteira', 8800, [2.1, 2.2, 3.9], { tom: 25, b: 0.25 }),
];
export const levaEspecial = (id, c) => { const { classe, cap, leito: q } = cabeNo(id); return classe === 'caminhao' && cap >= c.un && q.a - q.b >= c.tam[2] - 0.02 && q.hw * 2 >= c.tam[0]; };
export const GIGANTES = Object.keys(VEICULOS).filter(id => ESPECIAIS.some(c => levaEspecial(id, c)));
// modo livre: uma peça por trilha, a maior das que o caminhão leva reveza com as outras
export function especiaisDe(t, id) { const l = ESPECIAIS.filter(c => levaEspecial(id, c)), c = l[(t.id.length + (t.premio / 100 | 0)) % l.length]; return { ...deCarga(t, c, id, 1, 0, 'E' + t.id), q: 'frete', g: 1 }; }
export const acheCarga = id => CARGAS.find(c => c.id === id) || ESPECIAIS.find(c => c.id === id);
export const TIPO = { pessoas: 'Gente', leve: 'Carga leve', pesada: 'Carga pesada' };

// ---- arrumação: onde vai cada volume dentro de um espaço. Enche da frente para trás, camada por camada; ao lado das caixas de roda a fileira é mais estreita
export function arruma(v, tam, n, camadas = 9) {
  const [w, h, d0] = tam, sai = [], comp = v.a - v.b, d = d0 >= 1 ? Math.min(comp - 0.04, d0 >= 1.3 ? d0 : 9) : d0; let y = v.y; // tora e mourão deitam no comprimento
  const fil = Math.max(1, Math.floor((comp + 0.02) / (d + 0.02))), dz = Math.min((comp - d) / Math.max(1, fil - 1), d + 0.05);
  if (d > comp + 0.05) return sai;
  for (let c = 0; c < camadas && sai.length < n; c++, y += h) for (let f = 0; f < fil && sai.length < n; f++) {
    const z = v.a - d / 2 - f * dz, aperta = v.arco && y < v.arco[1] - 0.02 && z + d / 2 > v.arco[3] && z - d / 2 < v.arco[2], hw = aperta ? v.arco[0] : v.hw, col = Math.floor((2 * hw + 0.02) / (w + 0.015)), dx = Math.min((2 * hw - w) / Math.max(1, col - 1), w + 0.06);
    for (let k = 0; k < col && sai.length < n; k++) sai.push({ x: (k - (col - 1) / 2) * dx, y, z, d, c });
  }
  return sai;
}
// a mudança tem jeito próprio: geladeira, cômoda, caixas e mesa no chão; colchão, poltrona e caixa só em cima do que é chato
const ALTO = [0, 0.84, 0, 0.76];
export function arrumaMudanca(v, tam, n) {
  const chao = arruma(v, tam, 99, 1), sai = [], cima = []; chao.forEach((p, i) => { const m = i % 4; sai.push({ ...p, movel: ['geladeira', 'comoda', 'caixas', 'mesa'][m] }); if (ALTO[m]) cima.push({ ...p, y: p.y + ALTO[m], c: 1, movel: ['colchao', 'poltrona', 'caixas'][cima.length % 3] }); });
  return [...sai, ...cima].slice(0, n);
}
export const poe = (v, c, n, camadas = 20) => c.item === 'mudanca' ? arrumaMudanca(v, c.tam, n) : arruma(v, c.tam, n, Math.min(camadas, c.pilha || 99));
const TOPO = { jipe: 9, camionete: 1.95, caminhao: 2.75 };
const cabem = (id, c) => { const { classe, leito } = cabeNo(id); return !leito || !c.tam ? 99 : poe(leito, c, 99, Math.max(1, Math.floor((TOPO[classe] - leito.y) / c.tam[1]))).length; };

// ---- preço e sorteio
// na trilha mais dura ninguém carrega o caminhão até a boca
export const folgaPeso = t => t.monstro ? 0.35 : (t.estrelas || 0) >= 12 ? 0.55 : (t.estrelas || 0) >= 8 ? 0.7 : (t.estrelas || 0) >= 4 ? 0.85 : 1;
export function preco(t, c, n, urgente) {
  const kg = c.un * n, base = c.tipo === 'pessoas' ? 0.3 + 0.2 * n ** 0.7 : 0.3 + 0.78 * (kg / 1000) ** 0.7 + (c.tipo === 'leve' ? 0.08 : 0);
  return a50(t.premio * base * (1 + c.b) * (urgente ? 1.5 : 1));
}
const mistura = n => { n = Math.imul(n ^ n >>> 15, 2246822519); n = Math.imul(n ^ n >>> 13, 3266489917); return (n ^ n >>> 16) >>> 0; };
const letras = s => [...s].reduce((a, q) => Math.imul(a, 31) + q.charCodeAt(0) | 0, 7);
// uma carga do catálogo pronta para este veículo: quantos volumes cabem, quanto pesa e quanto paga. s = semente
export function deCarga(t, c, id, s, urgente, chave) {
  const v = cabeNo(id), q = c.n[0] + (mistura(s + 5) % 1000) / 1000 * (c.n[1] - c.n[0]), max = c.tipo === 'pessoas' ? v.lugares : Math.min(cabem(id, c), Math.floor(v.cap / c.un)), nq = c.um && c.item !== 'mudanca' ? 1 : lim(Math.round(q * (c.tipo === 'pessoas' ? 1 : folgaPeso(t))), 1, Math.max(1, max));
  return { ...c, chave, n: nq, kg: c.un * nq, nome: c.um || c.sn ? c.t : `${nq} ${c.t}`, urgente: !!urgente, valor: preco(t, c, nq, urgente) };
}
// modo livre: três fretes em toda trilha, só por diversão. Na carreira quem manda é o quadro de servicos.js
export const fretesDe = (t, n, id) => ['pessoas', 'leve', 'pesada'].map(tipo => { const classe = classeDe(id), l = CARGAS.filter(c => c.classe === classe && c.tipo === tipo && (!c.so || c.so.includes(id))), s = mistura(letras(t.id) + n * 101 + letras(tipo)), c = l[s % l.length]; return { ...deCarga(t, c, id, s, false, `${n}:${t.id}:${c.id}`), q: 'frete' }; });
// o que o dono do frete exige, em palavras
// ficha curta do cartão: peso ou gente
export const peso = kg => kg >= 1000 ? (kg / 1000).toFixed(1).replace('.', ',') + ' t' : kg + ' kg';
// avisos no caminho: [gente, carga]
export const AVISO = { pancada: ['Devagar! O pessoal está pulando aí atrás.', 'A carga está apanhando. Vai mais devagar.'], tombo: ['Está inclinando demais, o pessoal está com medo!', 'Muito inclinado: a carga está correndo na cinta.'], agua: ['Entrou água nos pés do pessoal.', 'Está entrando água na carga!'], capotou: ['Capotou com gente a bordo! Vão reclamar com o dono do frete.', 'Capotou! Boa parte da carga foi para o chão.'], caiu: ['', 'Caiu carga na trilha!'] };
export const exige = f => [f.prazo && 'chegar no tempo de prata', f.agua && 'não molhar', f.sens >= 1.3 && 'nada de pancada', f.tom <= 28 && `não passar de ${f.tom}° de tombo`].filter(Boolean);

// ---- peso na física. e = jipe montado
export function carrega(e, f) {
  if (!f) return e; const v = cabeNo(e.id), kg = f.kg, m = e.massa + kg, dy = e.dy || 0, alto = f.tipo === 'pessoas' ? 0.55 : f.especial ? f.tam[1] * 0.34 : Math.min(0.6, (f.tam?.[1] || 0.4) * Math.ceil(f.n / 6) * 0.5);
  const piso = v.leito ? v.leito.y : f.tipo === 'pessoas' ? 0.65 : f.tipo === 'leve' ? 1.75 : 0.95, hc = piso + dy + alto, folga0 = e.massa * G / 4 / e.mola;
  return { ...e, frete: f, vazio: e.massa, massa: m, cg: (e.massa * e.cg + kg * hc) / m, folga0, mola: Math.max(e.mola * (1 + 0.55 * kg / e.massa), m * G / 4 / (folga0 + 0.055)), hc, pisoC: piso + dy, numeros: { ...e.numeros, massa: e.numeros.massa + kg } };
}

// ---- a carga no caminho: vida de 100 a 0. passo() devolve o motivo quando acontece algo que vale avisar
// TRANCO: aceleração (m/s²) que a carga aguenta sem sentir; andando com jeito na estrada fica abaixo disso
const TRANCO = 10, PESO_TRANCO = 1.6;
export class Carga {
  constructor(f) { this.f = f; this.vida = 100; this.a = 0; this.v = null; this.solta = 0; this.capotou = false; this.falou = {}; this.caiu = 0; }
  perde(q, por) { const a = this.vida; this.vida = Math.max(0, this.vida - q); if (por === 'pancada' || por === 'tombo') this.solta += a - this.vida; this.conta = (this.conta || {}); this.conta[por] = (this.conta[por] || 0) + a - this.vida; }
  passo(j, dt) {
    const f = this.f, P = j.mundo(0, Math.min(j.e.hc, j.cg + 0.35) - j.cg, -j.e.entre * (f.classe === 'jipe' ? 0.15 : 0.3)), V = j.velEm(P); if (!this.v || Math.hypot(P[0] - this.p[0], P[2] - this.p[2]) > 2.5) { this.v = V; this.a = 0; } this.p = P; // o trator repõe o carro: isso não é pancada
   
    const t = Math.hypot(V[0] - this.v[0], V[1] - this.v[1], V[2] - this.v[2]) / Math.max(dt, 1 / 120); this.v = V; this.a += (t - this.a) * Math.min(1, dt * 25);
    const antes = this.vida; const x = Math.max(0, this.a - TRANCO); let q = x * (0.55 + x / 9) * dt * PESO_TRANCO * f.sens; // pancada forte dói bem mais que tremida
    if (q) this.perde(Math.min(q, 9), 'pancada');
    const g = Math.max(Math.abs(Math.asin(lim(j.X[1], -1, 1))), Math.abs(Math.asin(lim(j.Z[1], -1, 1))) * 0.7) * 57.3; if (!j.capotado && g > f.tom) this.perde(Math.min(16, g - f.tom) * dt * 0.45, 'tombo');
    if (j.capotado && !this.capotou) { this.capotou = true; this.perde(42, 'tombo'); return 'capotou'; } if (!j.capotado) this.capotou = false;
    if (f.agua && j.agua > 0 && P[1] - (Math.min(j.e.hc, j.cg + 0.35) - j.e.pisoC) < j.t.nivelAgua(j.p[0], j.p[2])) this.perde(dt * 9, 'agua');
    if (f.tipo !== 'pessoas' && Math.floor(this.solta / 22) > this.caiu && this.caiu < 3) { this.caiu++; return 'caiu'; }
    const d = antes - this.vida, k = this.soma = (this.soma || 0) * Math.exp(-dt * 0.8) + d; if (k > 4) { this.soma = 0; return g > f.tom ? 'tombo' : (this.conta.agua || 0) > (this.agua0 || 0) ? (this.agua0 = this.conta.agua, 'agua') : 'pancada'; }
    return null;
  }
  resgate() { this.perde(12, 'resgate'); }
}
// acerto na chegada: abaixo de 35 o dono recusa; fora do prazo paga pouco mais da metade
export function acerto(f, vida, noPrazo) {
  const v = Math.round(vida); if (v < 35) return { valor: 0, v, texto: `Frete recusado: só ${v}% chegou inteiro`, fez: false };
  const k = (v >= 88 ? 1 : v / 100) * (f.prazo && !noPrazo ? 0.6 : 1); return { valor: a50(f.valor * k), v, texto: `Frete: ${f.nome}${v >= 88 ? '' : ` (${v}% inteiro)`}${f.prazo && !noPrazo ? ', fora do prazo' : ''}`, fez: true };
}
