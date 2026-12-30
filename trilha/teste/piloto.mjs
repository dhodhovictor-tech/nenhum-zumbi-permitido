// Piloto automático: roda as trilhas sem tela para conferir se dá para completar.
//   node trilha/teste/piloto.mjs [id da trilha]
import { TRILHAS } from '../js/trilhas.js';
import { JIPES } from '../js/jipes.js';
import { monta, montagemOriginal } from '../js/pecas.js';
import { Terreno } from '../js/terreno.js';
import { Jipe } from '../js/fisica.js';
import { reboca, engancha } from '../js/reboque.js';

export function pilota(def, esp, { marcha = 'baixa', murcho = true, guincho = true, embalo = 1, log = false, umavez = false, trator = 0, marca = null, reb = null, z0 = 0 } = {}) { // reb: { esp, z } = carro que vai no cambão a partir de z // trator: quantos resgates valem, e o trator devolve para antes do obstáculo
  const emb0 = embalo;
  const t = new Terreno(def), j = new Jipe(esp, t); j.poe(z0 || t.largada - 6);
  for (let k = 0; k < 200; k++) j.anda(1 / 60, { gas: 0, re: 0, vira: 0 });
  j.marcha = marcha; j.libras = !murcho ? 32 : esp.bead ? 10 : 18;
  let re = 0, manobras = 0, T = 0, preso = 0, usos = 0, resets = 0, nq = 0, solto = 0, zmax = 0, parou = 0, livre = 0; const onde = [];
  let R = null, tombou = 0, barra = 0, Tr = 0; const anda = c => { j.anda(1 / 60, c); if (reb && !R && j.p[2] > reb.z) { R = new Jipe(reb.esp, t); engancha(R, j); Tr = T; } if (R) { barra = Math.max(barra, Math.abs(reboca(R, j, 1 / 60))); if (R.capotado) { tombou++; engancha(R, j); } } };
  while (T < 900 && j.p[2] < t.chegada) {
    const cot = [-2, 0, 5].some(d => t.trecho(j.p[2] + d).curvas); let alvo = j.p[2] + 4 + Math.abs(j.frente) * 0.5; if (cot) { let L = 3.6 + Math.abs(j.frente) * 0.4 + (esp.cam ? 1.4 : 0); alvo = j.p[2]; while (L > 0) { L -= Math.hypot(0.25, t.linha(alvo + 0.25) - t.linha(alvo)); alvo += 0.25; } } // cotovelo: mira pela distância na estrada
    const dx = t.linha(alvo) - j.p[0], dz = alvo - j.p[2];
    const l = dx * j.X[0] + dz * j.X[2], f = dx * j.Z[0] + dz * j.Z[2];
    const tr = [3, t.areia ? 3 + j.frente * 1.6 : 3].map(d => t.trecho(j.p[2] + d).t).reduce((a, b) => b === 'rio' || b === 'lagoa' ? b : a), sg = t.trecho(j.p[2] + 3), v0 = tr === 'melado' ? (sg.sobe > 0 ? 7.5 : 2.6) * embalo : t.areia && (tr === 'livre' || tr === 'lateral') ? 12 :  { livre: 6.5, atoleiro: 7.5, rio: 3.2, pedras: 2.2, valeta: 3.4, lateral: 4, troncos: 3, pinguela: 3, ovos: 2, gelo: 2.6, concreto: 6, degraus: 2.2, duna: 13, areiao: 11, lagoa: 5, lajedo: 3.4, matacoes: 1.7, laje: 2.6, leito: 2.6, banhado: 7.5, cascalho: 4.2, vocoroca: 2.6, calcada: 3.2, tocos: 2.4, cava: 5, facao: 4.2, lamacal: 7.5, ponte: 2.6, asfalto: 4.5, costela: 3, ...(t.arenal ? { areiao: 6.5, banhado: 6 } : {}) }[tr] * embalo;
    const vq = esp.cam && cot ? Math.min(v0, 1.9) : v0; // caminhão faz cotovelo devagar
    const gas = Math.max(0, Math.min(1, (vq - j.frente) * 0.7));
    // cotovelo apertado para caminhão, ou 8x8 atravessado na estrada: ré com o volante ao contrário e tenta de novo
    if (esp.cam && (cot || esp.eixos && Math.abs(l) > f * 0.25) && preso > 1.2 && !re && manobras < 24) { re = 2.6; manobras++; } if (re > 0) { re -= 1 / 60; anda({ gas: 0, re: j.frente < -1.6 ? 0 : 0.8, vira: Math.atan2(l, f) > 0 ? -1 : 1 }); T += 1 / 60; if (re <= 0) { re = 0; preso = -4; } continue; }
    anda({ gas, re: j.frente > vq + 1.2 && (!t.areia || tr === 'rio' || tr === 'lagoa') ? 0.6 : 0, vira: Math.max(-1, Math.min(1, Math.atan2(l, f) * 2.2)) }); T += 1 / 60;
    if (marca && j.p[2] > (marca.at(-1)?.[0] ?? 0) + 1) marca.push([j.p[2], T]);
    if (!j.p.every(Number.isFinite)) throw Error('NaN em ' + T);
    if (j.p[2] > zmax + 0.4) { zmax = j.p[2]; preso = 0; } else preso += 1 / 60;
    if (j.pneuFora) { onde.push('P' + j.pneus.at(-1)[0]); j.arrumaPneu(); T += 8; } if (!j.motor) parou = (parou || 0) + 1 / 60;
    if (preso > 1.5) { j.trava = true; solto = 0; } else if ((solto += 1 / 60) > 5) j.trava = false; if (f < 0) preso += 1 / 20; // de costas para a trilha
    if (j.quebras.length > nq) { nq = j.quebras.length; onde.push('!' + j.quebras.at(-1)); if (nq > 1) preso = 13; }
    if (j.guincho && j.frente > 1.8 && t.trecho(j.p[2] - 2).t === 'livre') { if ((livre += 1 / 60) > 1) { j.guincho = null; livre = 0; } } else livre = 0; // saiu do barro: solta o cabo
    if (preso > 3 && guincho && !j.guincho && usos < 60) { if (j.engata()) { usos++; onde.push(tr[0] + Math.round(j.p[2])); preso = 0; } }
    if (preso > 12 && trator) { resets++; const s = t.trecho(j.p[2]); onde.push('R' + tr[0] + Math.round(j.p[2])); if (resets > trator) break; const z = s.t === 'livre' ? j.p[2] - 4 : s.z0 - 7; j.poe(Math.max(t.largada, z)); if (R) engancha(R, j); zmax = z; preso = 0; nq = 0; j.conserta(); T += 60; embalo = emb0 * [1, 1.25, 0.8, 1.5][resets % 4]; }
    if (preso > 12) { resets++; onde.push('R' + tr[0] + Math.round(j.p[2])); j.poe(j.p[2] + (resets > 2 ? 6 : 3)); if (R) engancha(R, j); preso = 0; j.conserta(); if (umavez || resets > 14) break; }
    if (log && Math.round(T * 60) % 60 === 0) console.log(T.toFixed(0), tr, 'z', j.p[2].toFixed(1), 'v', j.frente.toFixed(1), 'fundo', j.rodas.map(r => r.fundo.toFixed(2)).join(' '), 'pan', j.pancou.toFixed(2), 'g', j.g, 'rpm', j.giro.toFixed(0), 'T', j.temp.toFixed(0), 'x', (j.p[0]-t.centro(j.p[2])).toFixed(1), 'pat', j.patina.toFixed(1), 'up', j.Y[1].toFixed(2), 'y', (j.p[1] - t.altura(j.p[0], j.p[2])).toFixed(2));
  }
  return { fim: j.p[2] >= t.chegada, T: Math.round(T), z: Math.round(j.p[2]), de: Math.round(t.chegada), guincho: usos, resets, parou: Math.round(parou), bat: +j.bat.toFixed(2), onde: onde.join(' '), ...(reb ? { tombou, barra: Math.round(barra), Tr: Math.round(Tr), longe: R ? +Math.hypot(R.p[0] - j.p[0], R.p[2] - j.p[2]).toFixed(1) : 0 } : {}) };
}
if (process.argv[1]?.endsWith('piloto.mjs')) {
  const so = process.argv[2]; // opcional: id de uma trilha só, para rodar em paralelo
  const forte = { hilux: { motor: 't5l', turbo: 'tb1', intercooler: 'ic1', bicos: 'bc1', dianteiro: 'etoy8', altura: 'al4', pneu: 'mamute-33', bloqD: 'bl2', bloqT: 'bl2', embreagem: 'emb1', amortecedor: 'am2', assoalho: 'as3', guincho: 'gu2', parachoque: 'pc1', snorkel: 'sn1', relacao: 5.29, rodas: 'ro3', compressor: 'co1' }, l200: { altura: 'al4', pneu: 'at33', bloqD: 'bl2', bloqT: 'bl2', semieixo: 'se1', amortecedor: 'am3', assoalho: 'as3', guincho: 'gu2', parachoque: 'pc1', snorkel: 'sn1', relacao: 5.29, rodas: 'ro3', compressor: 'co1' }, engesa: { motor: 'gm250s', bloqD: 'bl5', bloqT: 'bl2', pneu: 'mamute-35', altura: 'al4', caixa: 'dana300', embreagem: 'emb1', assoalho: 'as3', guincho: 'gu6', snorkel: 'sn1', rodas: 'ro3', compressor: 'co1' }, marrua: { motor: 'isf28', bloqD: 'bl2', bloqT: 'bl2', pneu: 'm8060r-368', altura: 'al4', embreagem: 'emb1', guincho: 'gu5', semieixo: 'se1', amortecedor: 'am3', direcao: 'di1' }, f75: { motor: 'ohc23', cambio: 'clark260', dianteiro: 'dana44', bloqD: 'bl2', bloqT: 'bl2', pneu: 'ogro-35', altura: 'al4', embreagem: 'emb1', guincho: 'gu4', assoalho: 'as1' }, cinquentao: { motor: 'gm41', cambio: 'clark240', caixa: 'dana300', dianteiro: 'dana44', relacao: 4.88, bloqD: 'bl2', bloqT: 'bl2', pneu: 'km3-348', altura: 'al6', amortecedor: 'am2', embreagem: 'emb1', assoalho: 'as1', guincho: 'gu2', snorkel: 'sn1' }, bandeira: { turbo: 'tb1', bicos: 'bc1', intercooler: 'ic1', caixa: 'atlas38', bloqD: 'bl2', bloqT: 'bl2', pneu: 'mamute-37', altura: 'al6', amortecedor: 'am2', embreagem: 'emb1', cambio: 'eaton4405', assoalho: 'as1', guincho: 'gu3', snorkel: 'sn1', radiador: 'ra2' }, troller: { motor: "ngd30", dianteiro: "dana60", traseiro: "dana60", relacao: 4.88, caixa: "atlas38", bloqD: "bl2", bloqT: "bl2", pneu: "mt35", altura: "al4", amortecedor: "am2", embreagem: "emb1", assoalho: "as1", guincho: "gu3", snorkel: "sn1" }, defender: { motor: "hs28", semieixo: "se1", relacao: 4.56, bloqD: "bl2", bloqT: "bl2", pneu: "mt35", altura: "al4", amortecedor: "am2", embreagem: "emb1", assoalho: "as1", guincho: "gu3", snorkel: "sn1" }, jimny: { motor: "g16", caixa: "suz416", dianteiro: "dana30", traseiro: "dana30", relacao: 4.88, bloqD: "bl2", bloqT: "bl2", pneu: "mt33", altura: "al6", amortecedor: "am2", guincho: "gu2", snorkel: "sn1", assoalho: "as1" }, samuca: { motor: 'ap20', cambio: 'clark2615', caixa: 'suz416', dianteiro: 'dana30', traseiro: 'dana44', relacao: 4.56, bloqD: 'bl2', bloqT: 'bl4', pneu: 'insano-33', altura: 'al6', amortecedor: 'am2', embreagem: 'emb1', guincho: 'gu2', snorkel: 'sn1' } };
  // caminhonetes novas: receita comum, trocando o que cada uma pede
  const pica = { altura: 'al4', pneu: 'mamute-33', bloqD: 'bl2', bloqT: 'bl2', semieixo: 'se1', amortecedor: 'am3', assoalho: 'as3', guincho: 'gu2', parachoque: 'pc1', snorkel: 'sn1', rodas: 'ro3', compressor: 'co1' };
  for (const b of ['ranger', 'ranger30', 's10v', 's10n', 'hilux30', 'triton', 'tritonS', 'frontier40', 'frontier23']) forte[b] = { ...pica, ...{ ranger: { relacao: 4.56 }, ranger30: { relacao: 4.56, embreagem: 'emb1' }, s10v: { relacao: 4.56, embreagem: 'emb1' }, s10n: { relacao: 4.56 }, hilux30: { relacao: 4.56 }, triton: { relacao: 4.56 }, tritonS: { relacao: 4.56 }, frontier40: { relacao: 4.56 }, frontier23: { relacao: 4.56 } }[b] };
  forte.troller30 = { ...pica, altura: 'al6', pneu: 'mamute-37', embreagem: 'emb1', relacao: 4.88 }; forte.troller32 = { ...pica, pneu: 'mamute-37', embreagem: 'emb2', relacao: 4.88 };
  forte.tr4 = { altura: 'al2', pneu: 'mamute2-31', bloqT: 'bl2', semieixo: 'se1', assoalho: 'as2', guincho: 'gu1', snorkel: 'sn1', relacao: 5.29 }; forte.carajas = { motor: 'ap20', altura: 'al2', pneu: 'mamute2-31', embreagem: 'emb1', assoalho: 'as1', guincho: 'gu1', snorkel: 'sn1' };
  forte.javali = { turbo: 'tb1', altura: 'al4', bloqD: 'bl2', bloqT: 'bl2', pneu: 'mamute-37', amortecedor: 'am3', embreagem: 'emb1', assoalho: 'as3', guincho: 'gu2', snorkel: 'sn1', rodas: 'ro3', compressor: 'co1' }; forte.montez = { altura: 'al2', bloqD: 'bl9', pneu: 'mamute-33', semieixo: 'se1', relacao: 5.38, amortecedor: 'am2', assoalho: 'as3', guincho: 'gu1', snorkel: 'sn1', rodas: 'ro3', compressor: 'co1' };
  forte.cherokee = { ...pica, pneu: 'mamute-33', relacao: 4.56 }; forte.f1000 = { ...pica, motor: 'mwm410', pneu: 'mamute-37', relacao: 4.56 }; forte.d20 = { ...pica, motor: 's4tp', pneu: 'mamute-37', relacao: 4.56 }; forte.gaiola = { snorkel: 'sn1' };
  const peso = { pneu: 'xzl-43', bloqD: 'bl2', bloqT: 'bl2', guincho: 'gu7', snorkel: 'sn1', assoalho: 'as3', motor: 'om366a', embreagem: 'emb3' }; forte.u406 = { ...peso, motor: 'om352', embreagem: 'emb1', bloqD: 'bl7', bloqT: 'bl7' }; forte.u1300 = { ...peso, bloqD: 'bl7', bloqT: 'bl7' }; forte.la1113 = forte.ee15 = peso;
  const gr = { altura: 'al4', bloqD: 'bl2', bloqT: 'bl2', amortecedor: 'am3', assoalho: 'as3', guincho: 'gu2', snorkel: 'sn1', rodas: 'ro3', compressor: 'co1' }; for (const [b, pneu, relacao] of [['f4000', 'mamute-37', 4.88], ['f250', 'mamute-37', 4.56], ['marrua300', 'mamute-37', 4.88], ['ram2500', 'm8060r-368', 4.56], ['daily', 'mamute-37', 4.88]]) forte[b] = { ...gr, pneu, relacao };
  forte.daily.bloqD = forte.daily.bloqT = 'bl5'; forte.c303 = { ...gr, motor: 'gm250s', cambio: 'eaton2305a', altura: 'al2', pneu: 'mamute-37', relacao: 7.1, bloqD: 'bl8', bloqT: 'bl8' };
  const quais = process.argv[3]?.split(','); // opcional: só estes jipes, separados por vírgula
  for (const d of TRILHAS) if (!so || d.id === so) for (const b of JIPES) if (!quais || quais.includes(b.id)) for (const f of [0, 1]) {
    const e = monta(b, { ...montagemOriginal(b), ...(f ? forte[b.id] : {}) }), seco = !f && d.estrelas < 5, r = pilota(d, e, { guincho: !seco }); // trilha de entrada: jipe original, sem guincho
    if (seco) r.passou = r.fim && !r.resets;
    console.log(d.id.padEnd(8), b.id.padEnd(10), f ? 'preparado' : 'original ', JSON.stringify(r));
  }
}
