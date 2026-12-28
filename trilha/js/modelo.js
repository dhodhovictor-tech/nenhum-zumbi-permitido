// Os jipes, montados peça por peça. Medidas em metros a partir do chão; +z é a frente e +x a esquerda.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';

export class ModeloJipe {
  constructor(e, cor, cg) {
    this.e = e; this.grupo = new THREE.Group(); this.corpo = new THREE.Group(); this.grupo.add(this.corpo);
    this.suj = { value: 0 }; this.sujRoda = { value: 0 }; this.lixo = [];
    const mt = (o, suj = this.suj) => { const m = new THREE.MeshStandardMaterial(o); this.lixo.push(m); return suj ? this.#enlameia(m, suj) : m; };
    const M = this.M = {
      lata: mt({ color: cor, roughness: 0.42, metalness: 0.15 }), preto: mt({ color: '#23211e', roughness: 0.8 }), ferro: mt({ color: '#5b5a55', roughness: 0.5, metalness: 0.6 }),
      lona: mt({ color: e.tipo === 'leve' ? '#26261f' : '#7a6f55', roughness: 0.95 }), creme: mt({ color: '#e8dfc4', roughness: 0.55 }), couro: mt({ color: '#4a3323', roughness: 0.8 }),
      vidro: mt({ color: '#a8c2c0', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.28 }, null), farol: mt({ color: '#fff6dc', emissive: '#ffe9b0', emissiveIntensity: 0.5, roughness: 0.2 }, null),
      freio: mt({ color: '#8c1a12', emissive: '#ff2a12', emissiveIntensity: 0.15, roughness: 0.4 }, null), pele: mt({ color: '#c08a63', roughness: 0.8 }, null), xadrez: mt({ color: '#a63a24', roughness: 0.9 }, null), jeans: mt({ color: '#3b4d63', roughness: 0.95 }, null), verde: mt({ color: '#33583a', roughness: 0.9 }, null), palha: mt({ color: '#cfae6c', roughness: 0.95 }, null),
    };
    const P = this.P = {}; for (const k in M) P[k] = [];
    this.cg = cg; const cgm = cg - e.dy, mt0 = e.m; const cx = this.caixa.bind(this), tb = this.tubo.bind(this);
    const B = e.larg, hx = B / 2, ez = e.entre / 2, F = e.comp / 2, R = e.r0, y0 = e.livre - e.dy + 0.02, longo = e.tipo === 'longo', leve = e.tipo === 'leve';
    const cint = longo ? 1.2 : leve ? 1.06 : 1.02, capo = longo ? 1.24 : leve ? 1.08 : 1.05, zp = longo ? 0.55 : 0.32; // linha da cintura, altura do capô, para-brisa
    const tetoT = mt0.teto === 'te0' ? (longo ? 'rigido' : leve ? 'lona' : 'nada') : { te1: 'nada', te2: 'lona', te3: 'rigido' }[mt0.teto], rack = tetoT === 'rigido' && (mt0.bagageiro === 'ba2' || (mt0.bagageiro === 'ba0' && longo));
    const zt = -F + 0.08, arco = R + 0.13;

    // chassi e para-choques
    for (const s of [-1, 1]) cx('preto', 0.09, 0.12, e.comp - 0.15, s * 0.36, y0, 0, 0.01);
    if (mt0.parachoque === 'pc1') { cx('preto', B * 0.62, 0.2, 0.16, 0, y0 + 0.13, F + 0.04, 0.03); for (const s of [-1, 1]) { const g = new RoundedBoxGeometry(B * 0.26, 0.14, 0.14, 2, 0.03); g.rotateY(s * 0.35); g.rotateZ(s * 0.28); g.translate(s * B * 0.41, y0 + 0.17, F - 0.02); this.bota('preto', g); cx('xadrez', 0.05, 0.1, 0.09, s * 0.3, y0 + 0.13, F + 0.14, 0.02); } }
    else if (mt0.parachoque === 'pc2') { for (const h of [0.06, 0.22]) tb('preto', [-B * 0.46, y0 + h, F], [B * 0.46, y0 + h, F], 0.035); for (const s of [-1, 1]) { tb('preto', [s * 0.3, y0 + 0.06, F], [s * 0.3, y0 + 0.62, F + 0.03], 0.03); tb('preto', [s * B * 0.46, y0 + 0.06, F], [s * B * 0.46, y0 + 0.22, F], 0.035); } tb('preto', [-0.3, y0 + 0.62, F + 0.03], [0.3, y0 + 0.62, F + 0.03], 0.03); }
    else cx('preto', B * 0.98, 0.15, 0.13, 0, y0 + 0.1, F + 0.02, 0.03);
    if (mt0.luz === 'lu1') for (const s of [-1, 1]) { tb('preto', [s * 0.42, y0 + 0.36, F], [s * 0.42, y0 + 0.36, F + 0.08], 0.085, 16); tb('farol', [s * 0.42, y0 + 0.36, F + 0.07], [s * 0.42, y0 + 0.36, F + 0.095], 0.072, 16); }
    if (mt0.assoalho !== 'as0') { const g = new RoundedBoxGeometry(0.8, 0.02, 0.55, 1, 0.008); g.rotateX(-0.5); g.translate(0, y0 - 0.02, F - 0.25); this.bota('ferro', g); if (mt0.assoalho === 'as2') cx('ferro', 0.8, 0.02, e.comp - 0.9, 0, y0 - 0.07, -0.1, 0.005); }
    cx('preto', B * 0.9, 0.12, 0.1, 0, y0 + 0.08, -F, 0.02);
    // guincho no para-choque
    if (e.guincho.forca) cx('ferro', 0.62, 0.08, 0.2, 0, y0 + 0.21, F - 0.02, 0.01); if (e.guincho.forca) tb('ferro', [-0.2, y0 + 0.31, F - 0.02], [0.2, y0 + 0.31, F - 0.02], 0.075); if (e.guincho.forca) for (const s of [-1, 1]) cx('preto', 0.12, 0.2, 0.2, s * 0.26, y0 + 0.31, F - 0.02, 0.03);
    // assoalho
    cx('preto', B - 0.1, 0.05, zp - zt, 0, y0 + 0.09, (zp + zt) / 2, 0.01);

    // laterais com recorte de porta e arco de roda
    const porta = longo ? cint : leve ? cint - 0.16 : cint - 0.3, z1 = zp - 0.06, z2 = z1 - 0.62;
    const S = new THREE.Shape(); S.moveTo(zp + 0.12, y0 + 0.05); S.lineTo(zp + 0.12, cint); S.lineTo(z1, cint);
    S.bezierCurveTo(z1 - 0.06, cint, z1 - 0.04, porta, z1 - 0.14, porta); S.lineTo(z2 + 0.14, porta); S.bezierCurveTo(z2 + 0.04, porta, z2 + 0.06, cint, z2, cint); S.lineTo(zt, cint); S.lineTo(zt, y0 + 0.1);
    const ya = R + 0.02, dy = y0 + 0.06 - ya, da = Math.acos(Math.min(1, Math.abs(dy) / arco)); S.lineTo(Math.max(zt, -ez - Math.sqrt(arco * arco - dy * dy)), y0 + 0.06);
    const a0 = Math.asin(dy / arco); S.absarc(-ez, ya, arco, Math.PI - a0, a0, true); S.lineTo(zp + 0.12, y0 + 0.05);
    for (const s of [-1, 1]) { const g = new THREE.ExtrudeGeometry(S, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 14 }); g.rotateY(-Math.PI / 2); g.translate(s * (hx - 0.02) + 0.018, 0, 0); this.bota('lata', g); }
    if (longo) for (const s of [-1, 1]) { cx('preto', 0.012, cint - y0 - 0.2, 0.012, s * (hx + 0.008), (cint + y0) / 2 + 0.05, z2 + 0.02, 0); cx('ferro', 0.03, 0.03, 0.12, s * (hx + 0.02), cint - 0.12, z2 + 0.14, 0.01); }
    cx('lata', B - 0.04, cint - y0 - 0.06, 0.05, 0, (cint + y0) / 2 + 0.03, zt, 0.015); // tampa traseira
    for (const s of [-1, 1]) { cx('lata', 0.24, 0.05, arco * 2 + 0.05, s * (hx - 0.14), Math.min(cint - 0.03, ya + arco + 0.02), -ez, 0.015); cx('freio', 0.1, 0.1, 0.03, s * (hx - 0.13), cint - 0.18, zt - 0.03, 0.01); }

    // capô, grade, para-lamas
    const zg = F - 0.17, lc = longo ? 1.14 : 0.98, lf = longo ? 1.06 : 0.86, hb = longo ? 0.98 : 0.92;
    this.bota('lata', this.#cunha(lc, lf, y0 + 0.12, hb, capo, capo - 0.05, zp + 0.08, zg)); cx('lata', B - 0.03, cint - y0 - 0.1, 0.06, 0, (cint + y0) / 2 + 0.04, zp + 0.08, 0.02);
    const yg = (y0 + capo) / 2 + 0.02, hg = capo - y0 - 0.06; cx(longo ? 'creme' : 'lata', lf + 0.06, hg, 0.05, 0, yg, zg + 0.02, 0.025);
    if (longo) for (let k = 0; k < 5; k++) cx('preto', 0.44, 0.035, 0.02, 0, yg - 0.13 + k * 0.075, zg + 0.045, 0); else for (let k = 0; k < (leve ? 5 : 6); k++) cx('preto', 0.035, hg * 0.55, 0.02, (k - (leve ? 2 : 2.5)) * 0.076, yg + 0.02, zg + 0.045, 0.008);
    this.luzes = []; for (const s of [-1, 1]) { const x = s * (lf / 2 - 0.095); tb('ferro', [x, yg + 0.06, zg + 0.02], [x, yg + 0.06, zg + 0.07], 0.095, 18); tb('farol', [x, yg + 0.06, zg + 0.06], [x, yg + 0.06, zg + 0.082], 0.08, 18); this.luzes.push([x, yg + 0.06 - cgm, zg + 0.1]); }
    const yf = ya + arco + 0.03;
    for (const s of [-1, 1]) {
      const x = s * (hx - 0.16), w = 0.42;
      if (longo) { cx('lata', w, 0.09, arco * 2 + 0.1, x, yf, ez, 0.03); cx('lata', w, 0.3, 0.06, x, yf - 0.12, ez + arco + 0.02, 0.02); }
      else { cx('lata', w, 0.035, arco * 2 - 0.02, x, yf, ez + 0.02, 0.012); const g = new RoundedBoxGeometry(w, 0.035, 0.36, 2, 0.012); g.rotateX(-0.85); g.translate(x, yf - 0.13, ez - arco - 0.09); this.bota('lata', g); const f = new RoundedBoxGeometry(w, 0.035, 0.12, 2, 0.012); f.rotateX(0.7); f.translate(x, yf - 0.035, ez + arco + 0.04); this.bota('lata', f); }
      cx('preto', 0.05, 0.05, 0.05, s * (hx - 0.1), yf + 0.05, ez + arco - 0.06, 0.02);
    }
    for (const s of [-1, 1]) cx('preto', 0.03, 0.035, 0.1, s * (lc / 2 - 0.02), capo - 0.1, zp + 0.5, 0.008); // presilhas do capô

    // para-brisa
    const yt = longo ? 1.86 : 1.62, zi = zp + 0.02, zs = longo ? zp - 0.05 : zp - 0.1, lb = B - 0.14;
    for (const s of [-1, 1]) tb('lata', [s * lb / 2, cint - 0.02, zi], [s * lb / 2, yt - 0.05, zs], 0.028); tb('lata', [-lb / 2, yt - 0.05, zs], [lb / 2, yt - 0.05, zs], 0.028); tb('lata', [-lb / 2, cint + 0.03, zi], [lb / 2, cint + 0.03, zi], 0.024); tb('lata', [0, cint, zi], [0, yt - 0.05, zs], 0.016);
    { const g = new THREE.PlaneGeometry(lb, yt - 0.05 - cint); g.rotateX(-Math.atan2(zi - zs, yt - cint)); g.translate(0, (yt + cint) / 2 - 0.02, (zi + zs) / 2); this.bota('vidro', g); }

    // teto
    const zr = zt + 0.05;
    if (mt0.luz === 'lu2') { cx('preto', lb * 0.86, 0.09, 0.08, 0, yt + 0.07, zs + 0.06, 0.02); cx('farol', lb * 0.8, 0.055, 0.02, 0, yt + 0.07, zs + 0.105, 0); }
    if (mt0.snorkel === 'sn1') { const xs = -(lc / 2 + 0.06); tb('preto', [xs, capo - 0.15, zp + 0.3], [xs, yt + 0.02, zs + 0.06], 0.045); cx('preto', 0.12, 0.12, 0.16, xs, yt + 0.06, zs + 0.08, 0.03); }
    if (tetoT === 'rigido') {
      cx('creme', B - 0.04, 0.07, zs - zr + 0.12, 0, yt, (zs + zr) / 2, 0.03);
      for (const s of [-1, 1]) { for (const z of [z2 + 0.02, zr]) cx('lata', 0.05, yt - cint, 0.09, s * (hx - 0.05), (yt + cint) / 2, z, 0.01); cx('vidro', 0.01, yt - cint - 0.1, z2 - zr - 0.12, s * (hx - 0.05), (yt + cint) / 2, (z2 + zr) / 2, 0); cx('lata', 0.04, 0.06, z2 - zr, s * (hx - 0.05), cint + 0.03, (z2 + zr) / 2, 0.01); }
      // bagageiro com pneu de lona e galão
      if (rack) { for (const s of [-1, 1]) tb('preto', [s * 0.62, yt + 0.14, zs - 0.15], [s * 0.62, yt + 0.14, zr + 0.1], 0.018); for (let k = 0; k < 6; k++) { const z = zs - 0.15 - k * (zs - zr - 0.25) / 5; tb('preto', [-0.62, yt + 0.13, z], [0.62, yt + 0.13, z], 0.014); for (const s of [-1, 1]) tb('preto', [s * 0.62, yt + 0.02, z], [s * 0.62, yt + 0.14, z], 0.014); }
      cx('lona', 0.8, 0.22, 0.7, -0.1, yt + 0.26, zr + 0.75, 0.08); cx('verde', 0.18, 0.3, 0.42, 0.46, yt + 0.29, zr + 0.8, 0.03); }
    } else {
      const zb = z2 - 0.14; for (const s of [-1, 1]) { tb('preto', [s * (hx - 0.1), cint - 0.05, zb], [s * (hx - 0.13), yt - 0.06, zb], 0.03); tb('preto', [s * (hx - 0.13), yt - 0.06, zb], [s * (hx - 0.15), cint - 0.05, zt + 0.1], 0.026); } tb('preto', [-(hx - 0.13), yt - 0.06, zb], [hx - 0.13, yt - 0.06, zb], 0.03);
      if (tetoT === 'lona') { cx('lona', B - 0.1, 0.045, zs - zr + 0.04, 0, yt + 0.0, (zs + zr) / 2, 0.02); cx('lona', B - 0.12, yt - cint - 0.32, 0.03, 0, yt - (yt - cint - 0.32) / 2, zr, 0.01); for (const s of [-1, 1]) cx('lona', 0.03, yt - cint, zb - zr, s * (hx - 0.07), (yt + cint) / 2, (zb + zr) / 2, 0.01); }
      else { cx('verde', 0.17, 0.42, 0.3, -hx + 0.2, cint - 0.1, zt + 0.22, 0.03); cx('lona', 0.7, 0.3, 0.42, 0.12, cint - 0.18, zt + 0.32, 0.09); }
    }
    // estepe
    { const g = this.#pneu(Math.min(e.raio, 0.46) * 0.97, e.pn.larg * 0.95); g.rotateY(Math.PI / 2); g.translate(longo ? 0 : -0.12, cint - 0.05, zt - 0.05 - e.pn.larg / 2); this.estepe = g; }

    // bancos, volante, turma
    for (const s of [-1, 1]) { cx('couro', 0.42, 0.12, 0.42, s * 0.34, y0 + 0.3, zp - 0.62, 0.04); const g = new RoundedBoxGeometry(0.42, 0.5, 0.1, 2, 0.04); g.rotateX(-0.2); g.translate(s * 0.34, y0 + 0.58, zp - 0.88); this.bota('couro', g); }
    { const g = new THREE.TorusGeometry(0.17, 0.016, 6, 20); g.rotateX(-0.5 + Math.PI); g.translate(0.34, cint + 0.02, zp - 0.24); this.bota('preto', g); }
    this.#gente(0.34, y0 + 0.34, zp - 0.66, 'xadrez', 'verde', true); 
    for (const k in P) if (P[k].length) { const g = mergeGeometries(P[k].map(x => { const y = x.index ? x.toNonIndexed() : x; for (const a of Object.keys(y.attributes)) if (!['position', 'normal'].includes(a)) y.deleteAttribute(a); return y; })); g.translate(0, -cgm, 0); this.lixo.push(g); const m = new THREE.Mesh(g, M[k]); m.castShadow = k !== 'vidro'; m.receiveShadow = true; if (k === 'vidro') m.renderOrder = 3; this.corpo.add(m); P[k] = []; }
    // o Zequinha é separado para se segurar no balanço
    this.zeca = new THREE.Group(); this.zeca.position.set(-0.34, y0 + 0.34 - cgm, zp - 0.66); this.corpo.add(this.zeca); this.#gente(0, 0, 0, 'verde', 'palha', false); this.#fecha(this.zeca);

    // rodas e eixos
    const borracha = mt({ vertexColors: true, roughness: 0.92 }, this.sujRoda); this.rodas = [];
    const gr = this.#pneu(e.raio, e.pn.larg); this.lixo.push(gr); this.estepe.translate(0, -cgm, 0); this.lixo.push(this.estepe); const es = new THREE.Mesh(this.estepe, borracha); es.castShadow = true; this.corpo.add(es);
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(), m = new THREE.Mesh(gr, borracha); if (i % 2) m.rotation.y = Math.PI; m.castShadow = m.receiveShadow = true; g.add(m); g.roda = m; this.corpo.add(g); this.rodas.push(g); }
    const ge = mergeGeometries([(() => { const g = new THREE.CylinderGeometry(0.045, 0.045, 1, 8); g.rotateZ(Math.PI / 2); return g; })(), (() => { const g = new THREE.SphereGeometry(0.13, 12, 8); g.scale(1 / e.bitola * 1.1, 1, 1); g.translate(0.14, 0, 0); return g; })()]); this.lixo.push(ge);
    this.eixos = [0, 1].map(() => { const m = new THREE.Mesh(ge, M.preto); m.scale.x = e.bitola; m.castShadow = true; this.corpo.add(m); return m; });
    // amortecedor e feixe de mola de cada roda, para o lift não deixar buraco
    const fx = mergeGeometries([0, 1, 2].map(k => { const g = new THREE.BoxGeometry(0.06, 0.014, 0.95 - k * 0.24); g.translate(0, 0.075 - k * 0.016, 0); return g; })), am = new THREE.CylinderGeometry(0.024, 0.03, 1, 8); this.lixo.push(fx, am);
    const mAm = mt({ color: e.m.amortecedor === 'am0' ? '#2b2a27' : e.m.amortecedor === 'am1' ? '#d9a514' : '#b3261c', roughness: 0.45 }, null);
    this.susp = [0, 1, 2, 3].map(i => { const f = new THREE.Mesh(fx, M.preto), a = new THREE.Mesh(am, mAm), s = i % 2 ? -1 : 1; a.castShadow = true; this.corpo.add(f, a); return { f, a, x: s * 0.4, topo: y0 + 0.16 - cgm }; });
    const alarga = e.pn.larg / 2 + e.bitola / 2 - hx; if (alarga > 0.02) for (const s of [-1, 1]) for (const z of [-ez, ez]) { const g = new THREE.TorusGeometry(arco - 0.01, 0.035, 6, 18, Math.PI * 0.86); g.rotateZ(Math.PI * 0.07); g.rotateY(Math.PI / 2); g.scale(Math.max(1, alarga / 0.045), 1, 1); g.translate(s * (hx + alarga * 0.4), ya - cgm, z); this.lixo.push(g); const m = new THREE.Mesh(g, M.preto); m.castShadow = true; this.corpo.add(m); }
    // farol de verdade para a noite
    this.farol = new THREE.SpotLight('#fff0cf', 0, 75, 0.62, 0.7, 1.1); this.farol.position.set(0, 0.35, F + 0.1); this.farol.target.position.set(0, -0.6, F + 12); this.corpo.add(this.farol, this.farol.target);
    // cabo do guincho
    this.cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 5), new THREE.MeshStandardMaterial({ color: '#d8d4c8', roughness: 0.4, metalness: 0.5 })); this.cabo.visible = false; this.cabo.frustumCulled = false;
    this.cinta = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.1, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#ffb020', roughness: 0.8, side: THREE.DoubleSide })); this.cinta.visible = false;
    this.lixo.push(this.cabo.geometry, this.cabo.material, this.cinta.geometry, this.cinta.material);
  }
  descarta() { this.lixo.forEach(x => x.dispose()); }
  pinta(cor) { this.M.lata.color.set(cor); }

  bota(m, g) { this.P[m].push(g); }
  caixa(m, w, h, d, x, y, z, r = 0.02) { const g = r > 0.002 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); this.bota(m, g); }
  tubo(m, a, b, r, N = 10) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), N); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...A.add(B).multiplyScalar(0.5).toArray()); this.bota(m, g); }
  // capô: mais estreito e baixo na frente, com quina arredondada
  #cunha(wa, wb, y, ya, yb, yc, za, zb) {
    const perfil = (w, base, topo) => { const h = w / 2, r = 0.09, p = [[h, base]]; for (let k = 0; k <= 5; k++) { const a = k / 5 * Math.PI / 2; p.push([h - r + Math.cos(a) * r, topo - 0.03 - r + Math.sin(a) * r]); } p.push([0, topo]); return [...p, ...p.slice(0, -1).reverse().map(([x, q]) => [-x, q])]; };
    const pos = [], A = perfil(wa, y, yb), B = perfil(wb, y, yc); for (let i = 0; i < A.length - 1; i++) { const a = [...A[i], za], b = [...A[i + 1], za], c = [...B[i], zb], d = [...B[i + 1], zb]; pos.push(...a, ...b, ...c, ...b, ...d, ...c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    return g;
  }
  #pneu(R, L) {
    const cor = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
    const l = L / 2, r = R - 0.022, ps = [[0.5 * R, l * 0.7], [0.62 * R, l], [0.86 * R, l * 1.02], [r, l * 0.82], [r, -l * 0.82], [0.86 * R, -l * 1.02], [0.62 * R, -l], [0.5 * R, -l * 0.7]].map(([x, y]) => new THREE.Vector2(x, y));
    const pn = new THREE.LatheGeometry(ps.reverse(), 28); pn.rotateZ(-Math.PI / 2); const t = [cor(pn, '#1d1b19')];
    const N = 20; for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(l * 0.92, 0.05, R * 0.17); g.rotateY(s * 0.42); g.translate(s * l * 0.5, r + 0.004, 0); g.rotateX((i + (s > 0 ? 0.5 : 0)) / N * Math.PI * 2); t.push(cor(g, '#171513')); }
    const ar = new THREE.CylinderGeometry(R * 0.53, R * 0.53, L * 0.6, 20); ar.rotateZ(Math.PI / 2); t.push(cor(ar, this.e.m.corRoda));
    const cb = new THREE.CylinderGeometry(R * 0.17, R * 0.2, 0.09, 12); cb.rotateZ(-Math.PI / 2); cb.translate(L * 0.34, 0, 0); t.push(cor(cb, '#4b4a45'));
    for (let i = 0; i < 5; i++) { const g = new THREE.CylinderGeometry(R * 0.085, R * 0.085, 0.012, 10); g.rotateZ(Math.PI / 2); g.translate(L * 0.303, R * 0.36, 0); g.rotateX(i / 5 * Math.PI * 2); t.push(cor(g, '#33302b')); }
    return mergeGeometries(t);
  }
  #gente(x, y, z, camisa, chapeu, volante) {
    const cx = this.caixa.bind(this), tb = this.tubo.bind(this);
    cx(camisa, 0.36, 0.48, 0.22, x, y + 0.28, z - 0.05, 0.09); for (const s of [-1, 1]) { tb('jeans', [x + s * 0.09, y + 0.08, z], [x + s * 0.1, y + 0.1, z + 0.36], 0.075); tb('jeans', [x + s * 0.1, y + 0.1, z + 0.36], [x + s * 0.1, y - 0.22, z + 0.44], 0.06); }
    const mao = volante ? [[-0.14, 0.4, 0.4], [0.14, 0.4, 0.4]] : [[-0.26, 0.38, 0.32], [0.2, 0.34, 0.42]];
    mao.forEach((m, k) => { const s = k ? 1 : -1, c = [x + s * 0.24, y + 0.2, z + 0.12]; tb(camisa, [x + s * 0.18, y + 0.44, z - 0.05], c, 0.05); tb('pele', c, [x + m[0], y + m[1], z + m[2]], 0.036); });
    const h = new THREE.SphereGeometry(0.115, 16, 12); h.scale(0.92, 1.12, 1); h.translate(x, y + 0.67, z); this.bota('pele', h); tb('pele', [x, y + 0.5, z - 0.02], [x, y + 0.6, z], 0.05);
    const b = new THREE.SphereGeometry(0.112, 14, 10, 0, 6.3, 1.75, 1.4); b.translate(x, y + 0.665, z + 0.012); this.bota('couro', b); // barba
    const c = new THREE.SphereGeometry(0.128, 16, 8, 0, 6.3, 0, 1.45); c.translate(x, y + 0.7, z); this.bota(chapeu, c);
    if (chapeu === 'palha') { const a = new THREE.CylinderGeometry(0.25, 0.26, 0.018, 22); a.translate(x, y + 0.725, z); this.bota(chapeu, a); } else cx(chapeu, 0.18, 0.018, 0.15, x, y + 0.72, z + 0.16, 0.008);
  }
  #fecha(G) { for (const k in this.P) if (this.P[k].length) { const g = mergeGeometries(this.P[k].map(x => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; })); this.lixo.push(g); const m = new THREE.Mesh(g, this.M[k]); m.castShadow = true; G.add(m); this.P[k] = []; } }

  // a lama sobe pela lataria conforme uSuj cresce
  #enlameia(m, suj) {
    const roda = suj === this.sujRoda;
    m.onBeforeCompile = s => {
      s.uniforms.uSuj = suj;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vL; uniform float uSuj; float lama;
        float hh(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float rr(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float nl=rr(vL*5.)*.5+rr(vL*17.)*.3+rr(vL*48.)*.2;
        ${roda ? 'lama=smoothstep(.0,.16,uSuj*1.15-nl*.95);' : 'lama=smoothstep(0.,.13,uSuj*1.9-max(vL.y+.35,0.)*1.15-nl*.85);'}
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.13,.058,.028),vec3(.19,.09,.043),nl),lama*.96);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.62+nl*.3,lama);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metalness*(1.-lama);');
    };
    m.customProgramCacheKey = () => 'lama' + roda; return m;
  }

  // copia o estado da física
  mostra(j, dt) {
    this.grupo.position.set(...j.p); this.grupo.quaternion.set(...j.q);
    j.rodas.forEach((r, i) => { const g = this.rodas[i], y = -(j.solta - r.comp); g.position.y += (y - g.position.y) * Math.min(1, dt * 45); if (dt === 0) g.position.y = y; g.position.x = r.x; g.position.z = r.z; g.rotation.y = r.frente ? j.vira : 0; g.roda.rotation.x = i % 2 ? -r.giro : r.giro; const m = j.libras < 0.6; g.roda.scale.set(m ? 1.08 : 1, 1, 1); });
    this.susp.forEach((s, i) => { const r = this.rodas[i].position, y = r.y; s.f.position.set(s.x, y, r.z); s.a.position.set(s.x * 1.18, (y + s.topo + 0.12) / 2, r.z - Math.sign(r.z) * 0.12); s.a.scale.y = Math.max(0.1, s.topo + 0.12 - y); });
    this.eixos.forEach((m, k) => { const a = this.rodas[k * 2].position, b = this.rodas[k * 2 + 1].position; m.position.set(0, (a.y + b.y) / 2, a.z); m.rotation.z = Math.atan2(a.y - b.y, a.x - b.x); });
    const rol = -j.X[1]; this.zeca.rotation.z += (rol * 0.8 - this.zeca.rotation.z) * Math.min(1, dt * 5); this.zeca.rotation.x += (-j.Z[1] * 0.35 - this.zeca.rotation.x) * Math.min(1, dt * 5);
    const g = j.guincho; this.cabo.visible = this.cinta.visible = !!g;
    if (g) { const P = new THREE.Vector3(...j.mundo(0, -0.12, this.e.comp / 2 + 0.05)), A = new THREE.Vector3(...g.A), d = A.clone().sub(P), l = d.length(); this.cabo.position.copy(P).addScaledVector(d, 0.5); this.cabo.scale.y = l; this.cabo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); this.cinta.position.copy(A); this.cinta.scale.set(g.raio || 0.33, 1, g.raio || 0.33); }
  }
}
