// Motorista desleixado em todo trecho com barranco, parede, vala ou buraco: conta quantas vezes o carro é jogado (sobe, gira ou tomba mais depressa do que a física permite).
//   node trilha/teste/arremesso.mjs parte/partes [pasta do jogo] [tipos] [veiculos] [trilhas] [quantos piores mostrar]
const [,, pp = '0/1', pasta, tipos, veics = 'f75:0,troller:2,hilux30:2,f4000:1,u1300:2,engesa:3', trs, top = '8'] = process.argv, R = (pasta || new URL('..', import.meta.url).pathname) + '/', [parte, partes] = pp.split('/').map(Number);
const { JIPES } = await import(R + 'js/jipes.js'), { monta, montagemOriginal } = await import(R + 'js/pecas.js'), { Terreno } = await import(R + 'js/terreno.js'), { Jipe } = await import(R + 'js/fisica.js'), { TRILHAS } = await import(R + 'js/trilhas.js'), { receita } = await import('./receitas.mjs');
const T0 = Date.now(), LIM = +(process.env.LIM || 100) * 1000, QUAIS = (tipos || 'ovos,cava,facao,lamacal,corte,barreira,paredao,degraus,valeta,vocoroca,matacoes,lateral,pedras').split(','), soma = {}, piores = []; let casos = 0, faltou = 0, k = 0;
const V = veics.split(',').map(q => { const [id, n, pn] = q.split(':'), b = JIPES.find(j => j.id === id), m = +n ? receita(b, +n) : montagemOriginal(b); if (pn) Object.assign(m, { pneu: pn }, b.gaiola ? {} : { altura: 'al6', dianteiro: 'dana70', traseiro: 'dana70', semieixo: 'se1' }); return { id: q, e: monta(b, m) }; }); // veículo: id:nível ou id:nível:pneu
for (const def of TRILHAS) {
  if (trs && !trs.split(',').includes(def.id)) continue; if (k++ % partes !== parte) continue;
  const ev = []; if (QUAIS.includes('barreira')) { let z = 24; for (const s of def.secoes) { if (s.t === 'livre' && s.len >= 20 && z > 40 && ev.length < 2) ev.push({ t: 'barreira', z: z + s.len / 2, l: 1 }); z += s.len; } }
  const d = { ...def, eventos: ev }, t = new Terreno(d), M = t.M.slice(), H = t.H.slice(), pts = [], vistos = {};
  for (const s of t.trechos) { const q = s.corte ? 'corte' : QUAIS.includes(s.t) ? s.t : null; if (q && QUAIS.includes(q) && (vistos[q] = (vistos[q] || 0) + 1) < 3) pts.push([q, s.z0, s.z1]); } for (const e of ev) pts.push(['barreira', e.z - 3, e.z + 3]); if (def.paredao && QUAIS.includes('paredao')) pts.push(['paredao', t.largada + 40, t.largada + 60]);
  for (const [tipo, z0, z1] of pts) for (const { id, e } of V) for (const lado of [-1, 1]) for (const [v, jeito] of [[2.2, 'reto'], [3.5, 'encosta'], [6, 'encosta'], ...(e.guincho.forca ? [[2.5, 'guincho']] : [])]) {
    if (Date.now() - T0 > LIM) { faltou++; continue; }
    t.M.set(M); t.H.set(H); t.tapetes.length = 0; const j = new Jipe(e, t); j.poe(Math.max(3, z0 - 7)); j.marcha = 'baixa'; j.libras = 18; j.trava = true; for (let i = 0; i < 40; i++) j.anda(1 / 60, { gas: 0, re: 0, vira: 0, mao: true });
    let pior = 0, oque = '', de = null, n = 0, cap = 0; const hist = []; casos++;
    for (let i = 0; i < 60 * 9 && j.p[2] < z1 + 5; i++) {
      const alvo = j.p[2] + 4, meta = jeito === 'reto' ? lado * 0.35 : lado * (i % 150 < 95 ? 2.1 : 0.3), dx = t.linha(alvo) + meta - j.p[0], dz = 4, l = dx * j.X[0] + dz * j.X[2], f = dx * j.Z[0] + dz * j.Z[2], c = { gas: Math.max(0, Math.min(1, (v - j.frente) * 0.7)), re: 0, vira: Math.max(-1, Math.min(1, Math.atan2(l, f) * 2.2)) };
      if (jeito === 'guincho' && i > 60 && !j.guincho && i % 90 === 0) j.engata(); const vy0 = j.v[1], Y0 = j.Y[1]; j.anda(1 / 60, c); const w = Math.hypot(j.o[0] * j.Z[0] + j.o[1] * j.Z[1] + j.o[2] * j.Z[2]), yw = Math.abs(j.o[0] * j.Y[0] + j.o[1] * j.Y[1] + j.o[2] * j.Y[2]), g = (j.v[1] - vy0) * 60 / 9.81, vh = Math.hypot(j.v[0], j.v[2]);
      hist.push([j.p[2], j.p[0] - t.centro(j.p[2]), j.v[1], vh, w, yw, j.Y[1], j.frente]); if (hist.length > 60) hist.shift();
      // nota: 1 = no limite do que um carro de verdade faria nessa velocidade
      const N = { sobe: (j.v[1] - 0.25 * vh) / 1.6, rola: Y0 > 0.5 ? w / 2.6 : w / 5, roda: Y0 > 0.5 ? yw / (0.9 + 0.35 * vh) : 0, puxa: (vh - Math.max(v, 3) - 1.5 - Math.max(0, hist[0][3] - v)) / 2, soco: g / 3.2 }; for (const q in N) if (N[q] > pior) { pior = N[q]; oque = q; de = [j.p[2].toFixed(1), (j.p[0] - t.centro(j.p[2])).toFixed(1), 'vy' + j.v[1].toFixed(1), 'vh' + vh.toFixed(1), 'w' + w.toFixed(1), 'yw' + yw.toFixed(1), 'g' + g.toFixed(1), 'Y' + j.Y[1].toFixed(2)].join(' '); }
      if (j.Y[1] < 0.35) { cap = 1; if (++n > 60) break; }
    }
    if (cap && process.env.CAP) console.log('cap', tipo, def.id, id, lado, v, jeito, 'z0', z0.toFixed(0), j.p[2].toFixed(0), 'u', (j.p[0] - t.centro(j.p[2])).toFixed(1));
    const s = soma[tipo] ||= { casos: 0, jogado: 0, muito: 0, capotou: 0, sobe: 0, rola: 0, roda: 0, puxa: 0, soco: 0 }; s.casos++; s.capotou += cap; if (pior > 1) { s.jogado++; s[oque]++; } if (pior > 1.6) s.muito++; piores.push([pior, tipo, def.id, id, lado, v, jeito, oque, de, cap ? 'CAPOTOU' : ''].join(' | '));
  }
}
console.log(JSON.stringify({ parte: pp, casos, faltou, soma })); console.log(piores.sort((a, b) => parseFloat(b) - parseFloat(a)).slice(0, +top).join('\n'));
