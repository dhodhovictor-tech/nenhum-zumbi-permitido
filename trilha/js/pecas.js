// Catálogo de peças e a conta que transforma uma montagem em um jipe. Sem desenho: roda no Node.
// ok: 1  = número conferido em ficha técnica ou catálogo; sem ok = aproximado (a oficina mostra isso).
// Unidades: cv, kgfm, rpm, kg, metros. preco em R$ do jogo.
import { PNEUS, PNEU_ANTIGO } from './pneus.js';
import { confere, ajusta, repara } from './encaixe.js';
import { ANO } from './jipes.js';
const pol = v => v * 0.0254;
export const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

export const PECAS = {
  motor: [
    { id: 'bf161', nome: 'Willys BF-161 2.6', info: '6 cilindros, gasolina', comb: 'g', cil: 6, cv: 90, rCv: 4400, kgfm: 18.67, rT: 2000, corte: 4800, lenta: 600, massa: 215, preco: 4500, ok: 1, c: 78, carb: 1, casa: ['t90', 't90l'] },
    { id: 'ohc23', nome: 'Ford 2.3 OHC', info: '4 cilindros, gasolina (Jeep Ford)', comb: 'g', cil: 4, cv: 91, rCv: 5000, kgfm: 16.9, rT: 3000, corte: 5600, lenta: 750, massa: 170, preco: 5500, c: 58, carb: 1, casa: ['clark260'] },
    { id: 'g13', nome: 'Suzuki G13 1.3', info: '4 cilindros, gasolina', comb: 'g', cil: 4, cv: 64, rCv: 6000, kgfm: 10.2, rT: 3500, corte: 6600, lenta: 850, massa: 85, preco: 4000, ok: 1, c: 46, carb: 1, casa: ['suz5'] },
    { id: 'g16', nome: 'Suzuki G16 1.6', info: '4 cilindros, gasolina (Vitara)', comb: 'g', cil: 4, cv: 95, rCv: 5600, kgfm: 13.8, rT: 4000, corte: 6700, lenta: 850, massa: 95, preco: 7000, c: 49, casa: ['suz5'] },
    { id: 'm13a', nome: 'Suzuki M13A 1.3 16V', info: '4 cilindros de alumínio, gasolina (Jimny)', comb: 'g', cil: 4, cv: 85, rCv: 6000, kgfm: 11.2, rT: 4100, corte: 6500, lenta: 800, massa: 82, preco: 8000, ok: 1, c: 46, casa: ['r72'] },
    { id: 'ap20', nome: 'VW AP 2.0', info: '4 cilindros, gasolina', comb: 'g', cil: 4, cv: 112, rCv: 5600, kgfm: 17.6, rT: 3000, corte: 6400, lenta: 850, massa: 130, preco: 6500, ok: 1, c: 52, casa: ['tork5'] },
    { id: 'gm41', nome: 'GM 4.1 Opala', info: '6 cilindros, gasolina', comb: 'g', cil: 6, cv: 118, rCv: 4000, kgfm: 28, rT: 2000, corte: 4900, lenta: 650, massa: 220, preco: 11000, ok: 1, c: 84, carb: 1, casa: ['clark260', 'clark240', 'clark2615'] },
    { id: 'gm151', nome: 'GM 151 2.5', info: '4 cilindros, gasolina (Engesa 4, Opala)', comb: 'g', cil: 4, cv: 88, rCv: 4400, kgfm: 19.2, rT: 2400, corte: 5000, lenta: 700, massa: 165, preco: 5800, ok: 1, c: 62, carb: 1, casa: ['clark260', 'clark240', 'clark2615'] },
    { id: 'gm250s', nome: 'GM 250-S 4.1', info: '6 cilindros, gasolina (Engesa 4, Opala SS)', comb: 'g', cil: 6, cv: 138, rCv: 4000, kgfm: 29.5, rT: 2000, corte: 4900, lenta: 700, massa: 222, preco: 14500, ok: 1, c: 84, carb: 1, casa: ['clark260', 'clark240', 'clark2615'] },
    { id: 'v8302', nome: 'Ford 302 V8', info: '8 cilindros, gasolina (Maverick)', comb: 'g', cil: 8, cv: 199, rCv: 4600, kgfm: 39.5, rT: 2400, corte: 5400, lenta: 650, massa: 235, preco: 26000, c: 68, largo: 64, carb: 1, casa: ['clark240'] },
    { id: 'apt', elet: 1, nome: 'VW AP 2.0 turbo forjado', info: '4 cilindros, gasolina, injeção programável (gaiola)', comb: 'g', cil: 4, cv: 260, rCv: 5800, kgfm: 39, rT: 3500, pl: 4300, corte: 7000, lenta: 950, massa: 148, preco: 34000, fab: { bar: 1.2, a: 1900, b: 3300, ic: 1 }, ok: 1, c: 54, casa: ['clark2615o', 'tork5'] },
    { id: 'v643', nome: 'GM V6 4.3 Vortec', info: '6 cilindros em V, gasolina (S10 e Blazer)', comb: 'g', cil: 6, cv: 180, rCv: 4200, kgfm: 34.7, rT: 2600, corte: 5600, lenta: 650, massa: 212, preco: 19500, c: 60, largo: 62, casa: ['eaton2405', 'clark2615o'] },
    { id: 'amc40', nome: 'Jeep 4.0 High Output', info: '6 cilindros em linha, gasolina (Cherokee)', comb: 'g', cil: 6, cv: 190, rCv: 4600, kgfm: 31.1, rT: 3000, corte: 5300, lenta: 700, massa: 234, preco: 18500, ok: 1, c: 80, casa: ['aw4', 'ax15'] },
    { id: 'v302w', nome: 'Ford 302 Windsor V8', info: '8 cilindros, gasolina (Bronco dos anos 70): menos cavalo que o do Maverick', comb: 'g', cil: 8, cv: 141, rCv: 4000, kgfm: 31.8, rT: 2200, corte: 4900, lenta: 620, massa: 228, preco: 19500, c: 68, largo: 62, carb: 1, casa: ['ford303', 'clark240'] },
    { id: 'gm350', nome: 'Chevrolet 350 Small Block V8', info: '8 cilindros, gasolina (Blazer K5): 5,7 litros com o Quadrajet de quatro bocas', comb: 'g', cil: 8, cv: 162, rCv: 3800, kgfm: 35.2, rT: 2400, corte: 4800, lenta: 600, massa: 261, preco: 23500, c: 71, largo: 66, carb: 1, casa: ['sm465', 'th400', 'clark240'] },
    { id: 'amc360', nome: 'AMC 360 V8', info: '8 cilindros, gasolina (Cherokee Chief): 5,9 litros de torque baixo', comb: 'g', cil: 8, cv: 177, rCv: 4000, kgfm: 39.4, rT: 2500, corte: 4900, lenta: 620, massa: 268, preco: 26500, c: 72, largo: 66, carb: 1, casa: ['th400', 'clark240'] },
    { id: 'ih345', nome: 'International 345 V8', info: '8 cilindros, gasolina (Scout II): 5,7 litros de caminhão, com distribuição por engrenagem', comb: 'g', cil: 8, cv: 165, rCv: 3600, kgfm: 40.4, rT: 2000, corte: 4300, lenta: 580, massa: 305, preco: 25500, c: 74, largo: 68, carb: 1, casa: ['t19', 'np435', 'clark240'] },
    { id: 'la360', nome: 'Chrysler LA 360 V8', info: '8 cilindros, gasolina (Dodge W200): 5,9 litros, o Magnum antes de virar Magnum', comb: 'g', cil: 8, cv: 172, rCv: 4000, kgfm: 39.4, rT: 2400, corte: 4900, lenta: 620, massa: 252, preco: 26000, c: 73, largo: 65, carb: 1, casa: ['np435', 'clark240'] },
    { id: 'fe360', nome: 'Ford FE 360 V8', info: '8 cilindros, 5.9, gasolina (F-350 e F-250 americanas de 1975): força de baixo, sem pressa e com sede', comb: 'g', cil: 8, cv: 147, rCv: 3800, kgfm: 36.6, rT: 2400, corte: 4500, lenta: 600, massa: 295, preco: 27000, c: 74, largo: 70, carb: 1, casa: ['np435'] },
    { id: 'god73', elet: 1, nome: 'Ford 7.3 V8 Godzilla', info: '8 cilindros, 7.3, gasolina (Super Duty): bloco de ferro, comando no bloco e coletor alto de plástico', comb: 'g', cil: 8, cv: 436, rCv: 5500, kgfm: 65.7, rT: 4000, corte: 5900, lenta: 650, massa: 263, preco: 82000, ok: 1, c: 82, largo: 80, casa: ['10r140', 'np435'] },
    { id: 'ford49', nome: 'Ford 4.9i', info: '6 cilindros em linha, gasolina (F-1000)', comb: 'g', cil: 6, cv: 148, rCv: 3400, kgfm: 36.6, rT: 2000, corte: 4300, lenta: 650, massa: 248, preco: 15500, ok: 1, c: 86, casa: ['clark2615o', 'zf542', 'clark240'] },
    { id: 'om324', nome: 'Mercedes OM-324 3.4', info: '4 cilindros, diesel aspirado', comb: 'd', cil: 4, cv: 78, rCv: 3000, kgfm: 21, rT: 1700, corte: 3200, lenta: 600, massa: 310, preco: 7000, c: 84, casa: ['band4'] },
    { id: 'om314', nome: 'Mercedes OM-314 3.8', info: '4 cilindros, diesel aspirado', comb: 'd', cil: 4, cv: 85, rCv: 2800, kgfm: 24, rT: 1800, corte: 3100, lenta: 600, massa: 320, preco: 9000, ok: 1, c: 84, casa: ['band4'] },
    { id: 'om364', nome: 'Mercedes OM-364 4.0', info: '4 cilindros, diesel aspirado', comb: 'd', cil: 4, cv: 90, rCv: 2800, kgfm: 27, rT: 1500, corte: 3100, lenta: 600, massa: 325, preco: 12000, c: 84, casa: ['band4', 'band5'] },
    { id: 't14b', nome: 'Toyota 14B 3.7', info: '4 cilindros, diesel aspirado', comb: 'd', cil: 4, cv: 96, rCv: 3400, kgfm: 24.4, rT: 2200, corte: 3800, lenta: 650, massa: 290, preco: 16000, ok: 1, c: 80, casa: ['band5', 'band4'] },
    { id: 'mwm229', nome: 'MWM D229-4 3.9', info: '4 cilindros, diesel aspirado (F1000)', comb: 'd', cil: 4, cv: 83, rCv: 3000, kgfm: 25.3, rT: 1600, corte: 3200, lenta: 650, massa: 360, preco: 9500, ok: 1, c: 84, casa: ['clark240', 'clark2615', 'eaton2305a', 'eaton2305c'] },
    { id: 'q20b', nome: 'Perkins Q20B 3.9', info: '4 cilindros, diesel aspirado (D20, Engesa)', comb: 'd', cil: 4, cv: 86, rCv: 2800, kgfm: 27.5, rT: 1500, corte: 3100, lenta: 650, massa: 330, preco: 10500, ok: 1, c: 82, casa: ['clark240', 'clark2615', 'clark260'] },
    { id: 'cbt301', nome: 'CBT DM-301 3.0 turbo', info: '3 cilindros de trator, turbodiesel (Javali)', comb: 'd', cil: 3, cv: 84, rCv: 3000, kgfm: 28, rT: 1600, corte: 3250, lenta: 650, massa: 285, preco: 11500, fab: { bar: 0.6, a: 600, b: 1200, ic: 0 }, ok: 1, c: 66, casa: ['clark2205'] },
    { id: 'xud9', nome: 'Peugeot XUD9 1.9 turbo', info: '4 cilindros, turbodiesel (JPX Montez)', comb: 'd', cil: 4, cv: 90.5, rCv: 4000, kgfm: 20, rT: 2250, corte: 4800, lenta: 800, massa: 158, preco: 9800, fab: { bar: 0.8, a: 900, b: 1650, ic: 1 }, ok: 1, c: 56, casa: ['ba75'] },
    { id: 'mwm229t', nome: 'MWM D229-4 turbo 3.9', info: '4 cilindros, turbodiesel (F-1000 até 1995)', comb: 'd', cil: 4, cv: 119, rCv: 2800, kgfm: 38.5, rT: 1600, corte: 3150, lenta: 650, massa: 372, preco: 17500, fab: { bar: 0.7, a: 650, b: 1400, ic: 0 }, ok: 1, c: 84, casa: ['clark2615o', 'clark240', 'clark2615', 'zf542'] },
    { id: 'mwm410', nome: 'MWM X10 4.10T 4.3', info: '4 cilindros, turbodiesel (F-1000 de 1996 a 1998)', comb: 'd', cil: 4, cv: 135, rCv: 2600, kgfm: 43, rT: 1600, corte: 3000, lenta: 650, massa: 365, preco: 24500, fab: { bar: 0.9, a: 650, b: 1400, ic: 0 }, ok: 1, c: 84, casa: ['clark2615o', 'zf542', 'clark240'] },
    { id: 's4t', nome: 'Maxion S4T 4.0', info: '4 cilindros, turbodiesel (D-20)', comb: 'd', cil: 4, cv: 125, rCv: 2800, kgfm: 38.2, rT: 1600, corte: 3150, lenta: 650, massa: 345, preco: 18500, fab: { bar: 0.8, a: 650, b: 1400, ic: 0 }, ok: 1, c: 82, casa: ['zf542', 'clark2615o', 'clark240', 'clark2615'] },
    { id: 's4tp', nome: 'Maxion S4T Plus 4.0', info: '4 cilindros, turbodiesel com wastegate (D-20 Conquest)', comb: 'd', cil: 4, cv: 150, rCv: 2800, kgfm: 44.5, rT: 1600, corte: 3200, lenta: 650, massa: 350, preco: 26500, fab: { bar: 1.1, a: 650, b: 1400, ic: 1 }, ok: 1, c: 82, casa: ['zf542', 'clark2615o', 'clark240', 'clark2615'] },
    { id: 'hs28', nome: 'Maxion HS 2.8 turbo', info: '4 cilindros, turbodiesel', comb: 'd', cil: 4, cv: 132, rCv: 3800, kgfm: 34, rT: 1800, corte: 4200, lenta: 750, massa: 230, preco: 22000, fab: { bar: 1.1, a: 700, b: 1550, ic: 1 }, c: 68, casa: ['r380', 'eaton2405'] },
    { id: 'tdi300', nome: 'Land Rover 300Tdi 2.5', info: '4 cilindros, turbodiesel (Defender)', comb: 'd', cil: 4, cv: 113, rCv: 4000, kgfm: 27, rT: 1800, corte: 4500, lenta: 750, massa: 205, preco: 17000, fab: { bar: 0.9, a: 750, b: 1600, ic: 1 }, ok: 1, c: 68, casa: ['r380'] },
    { id: 'mwm28', nome: 'MWM Sprint 2.8 (4.07 TCA)', info: '4 cilindros, turbodiesel (Troller, S10)', comb: 'd', cil: 4, cv: 132, rCv: 3600, kgfm: 34.7, rT: 1800, corte: 4200, lenta: 750, massa: 235, preco: 21000, fab: { bar: 1.1, a: 700, b: 1550, ic: 1 }, ok: 1, c: 70, casa: ['eaton2405', 'eaton2305c'] },
    { id: 'mwm28e', elet: 1, nome: 'MWM Sprint 2.8 eletrônico (4.07 TCE)', info: '4 cilindros, turbodiesel (Marruá, S10)', comb: 'd', cil: 4, cv: 140, rCv: 3500, kgfm: 34.7, rT: 1800, pl: 2400, corte: 4200, lenta: 750, massa: 235, preco: 23500, fab: { bar: 1.2, a: 700, b: 1500, ic: 1 }, ok: 1, c: 70, casa: ['eaton2405', 'eaton2305c', 'eaton2305m'] },
    { id: 'isf28', elet: 1, nome: 'Cummins ISF 2.8', info: '4 cilindros, turbodiesel (Marruá)', comb: 'd', cil: 4, cv: 150, rCv: 3200, kgfm: 36.7, rT: 1800, pl: 2700, corte: 3900, lenta: 750, massa: 214, preco: 27500, fab: { bar: 1.4, a: 700, b: 1500, ic: 1 }, ok: 1, c: 70, casa: ['eaton2305m', 'eaton2405'] },
    { id: 'ngd30', elet: 1, nome: 'MWM NGD 3.0 eletrônico', info: '4 cilindros, turbodiesel (Troller, Ranger)', comb: 'd', cil: 4, cv: 163, rCv: 3800, kgfm: 38.8, rT: 1600, pl: 2200, corte: 4400, lenta: 750, massa: 245, preco: 27000, fab: { bar: 1.4, a: 650, b: 1400, ic: 1 }, ok: 1, c: 72, casa: ['eaton2405'] },
    { id: 't3l', nome: 'Toyota 3L 2.8', info: '4 cilindros, diesel aspirado (Hilux)', comb: 'd', cil: 4, cv: 80, rCv: 4000, kgfm: 18.5, rT: 2400, corte: 4400, lenta: 700, massa: 215, preco: 11000, ok: 1, c: 66, casa: ['g52'] },
    { id: 't5l', nome: 'Toyota 5L 3.0', info: '4 cilindros, diesel aspirado (Hilux 1999)', comb: 'd', cil: 4, cv: 90, rCv: 4000, kgfm: 19.6, rT: 2400, corte: 4400, lenta: 700, massa: 218, preco: 13500, ok: 1, c: 66, casa: ['g52'] },
    { id: '4d56', nome: 'Mitsubishi 4D56-T 2.5', info: '4 cilindros, turbodiesel (L200, Pajero)', comb: 'd', cil: 4, cv: 141, rCv: 4000, kgfm: 30.6, rT: 2000, corte: 4500, lenta: 750, massa: 205, preco: 19500, fab: { bar: 1.1, a: 750, b: 1700, ic: 1 }, ok: 1, c: 66, casa: ['v5mt1'] },
    { id: 'p5at', elet: 1, nome: 'Ford Duratorq 3.2 (P5AT)', info: '5 cilindros, turbodiesel (Troller novo, Ranger)', comb: 'd', cil: 5, cv: 200, rCv: 3000, kgfm: 47.9, rT: 1750, pl: 2500, corte: 3900, lenta: 750, massa: 250, preco: 39000, fab: { bar: 1.6, a: 600, b: 1400, ic: 1 }, ok: 1, c: 80, casa: ['mt82', '6r80'] },
    { id: 'dura28', elet: 1, nome: 'GM Duramax 2.8 (LWN)', info: '4 cilindros, turbodiesel (S10, Trailblazer)', comb: 'd', cil: 4, cv: 200, rCv: 3600, kgfm: 51, rT: 2000, pl: 2400, corte: 4300, lenta: 750, massa: 222, preco: 41000, fab: { bar: 1.8, a: 700, b: 1500, ic: 1 }, ok: 1, c: 70, casa: ['6l50'] },
    { id: '4m41', elet: 1, nome: 'Mitsubishi 4M41 3.2', info: '4 cilindros grandes, turbodiesel (Triton, Pajero Full)', comb: 'd', cil: 4, cv: 170, rCv: 3500, kgfm: 35, rT: 2000, pl: 2700, corte: 4100, lenta: 700, massa: 248, preco: 30000, fab: { bar: 1.3, a: 750, b: 1650, ic: 1 }, ok: 1, c: 76, casa: ['v4a5a', 'v5m31'] },
    { id: '4n15', elet: 1, nome: 'Mitsubishi 4N15 2.4 MIVEC', info: '4 cilindros de alumínio, turbodiesel (L200 Savana)', comb: 'd', cil: 4, cv: 190, rCv: 3500, kgfm: 43.9, rT: 2500, pl: 2700, corte: 4300, lenta: 750, massa: 178, preco: 43000, fab: { bar: 1.7, a: 800, b: 1800, ic: 1 }, ok: 1, c: 68, casa: ['v6awh'] },
    { id: '1kd', elet: 1, nome: 'Toyota 1KD-FTV 3.0', info: '4 cilindros, turbodiesel (Hilux 2005 a 2015)', comb: 'd', cil: 4, cv: 171, rCv: 3600, kgfm: 36.7, rT: 1400, pl: 3200, corte: 4300, lenta: 700, massa: 238, preco: 34000, fab: { bar: 1.4, a: 550, b: 1200, ic: 1 }, ok: 1, c: 72, casa: ['a750f', 'r151f'] },
    { id: '4g94', nome: 'Mitsubishi 4G94 2.0 16V', info: '4 cilindros, gasolina (Pajero TR4)', comb: 'g', cil: 4, cv: 131, rCv: 5500, kgfm: 18, rT: 4500, corte: 6300, lenta: 750, massa: 128, preco: 9500, ok: 1, c: 50, casa: ['r5m21'] },
    { id: 'ap18', nome: 'VW AP-1800', info: '4 cilindros, etanol (Gurgel Carajás)', comb: 'g', cil: 4, cv: 94, rCv: 5200, kgfm: 15.3, rT: 3000, corte: 6100, lenta: 850, massa: 126, preco: 4800, ok: 1, c: 52, carb: 1, casa: ['tork5'] },
    { id: 'vaz16', nome: 'Lada 1.6', info: '4 cilindros, gasolina (Niva)', comb: 'g', cil: 4, cv: 73, rCv: 5400, kgfm: 12, rT: 3000, corte: 6000, lenta: 850, massa: 114, preco: 3600, ok: 1, c: 50, carb: 1, casa: ['vaz5'] },
    { id: 'vw16', seco: 1, nome: 'VW 1600 a ar', info: '4 cilindros contrapostos, sem água nem radiador (Fusca)', comb: 'g', cil: 4, cv: 65, rCv: 4600, kgfm: 12, rT: 3200, corte: 5400, lenta: 850, massa: 108, preco: 3800, ok: 1, c: 44, carb: 1, casa: ['tork4', 'tork5'] },
    { id: 'gme20', elet: 1, nome: 'Jeep 2.0 turbo', info: '4 cilindros de alumínio, injeção direta de gasolina (Wrangler)', comb: 'g', cil: 4, cv: 272, rCv: 5250, kgfm: 40.8, rT: 3000, pl: 4500, corte: 6200, lenta: 750, massa: 152, preco: 46000, fab: { bar: 1.5, a: 1300, b: 2500, ic: 1 }, ok: 1, c: 56, casa: ['zf850'] },
    { id: 'yd25', elet: 1, nome: 'Nissan YD25 2.5 dCi', info: '4 cilindros, turbodiesel (Frontier 2012 a 2016)', comb: 'd', cil: 4, cv: 190, rCv: 3600, kgfm: 45.8, rT: 2000, pl: 2500, corte: 4300, lenta: 750, massa: 224, preco: 33000, fab: { bar: 1.7, a: 750, b: 1600, ic: 1 }, ok: 1, c: 70, casa: ['re5r05', 'fs6r31'] },
    { id: 'ys23', elet: 1, nome: 'Nissan YS23 2.3 biturbo', info: '4 cilindros, duas turbinas (Frontier 2017 em diante)', comb: 'd', cil: 4, cv: 190, rCv: 3750, kgfm: 45.9, rT: 1500, pl: 2500, corte: 4500, lenta: 750, massa: 196, preco: 42000, fab: { bar: 2, a: 550, b: 1200, ic: 1, bi: 1 }, ok: 1, c: 68, casa: ['re7r01'] },
    { id: 'cum4bt', nome: 'Cummins 4BT 3.9', info: '4 cilindros, turbodiesel', comb: 'd', cil: 4, cv: 105, rCv: 2500, kgfm: 36.6, rT: 1600, corte: 2900, lenta: 700, massa: 340, preco: 28000, fab: { bar: 0.9, a: 700, b: 1350, ic: 0 }, c: 78, casa: ['nv4500', 'eaton4405'] },
    // caminhonete pesada
    { id: 'c4btaa', nome: 'Cummins 4BTAA 3.9', info: '4 cilindros, turbodiesel com intercooler (F-4000)', comb: 'd', cil: 4, cv: 120, rCv: 2400, kgfm: 45, rT: 1500, corte: 2850, lenta: 700, massa: 345, preco: 36000, fab: { bar: 1.1, a: 650, b: 1350, ic: 1 }, ok: 1, c: 80, casa: ['fs4205', 'nv4500', 'eaton4405'] },
    { id: 'isbe39', elet: 1, nome: 'Cummins MaxPower 3.9 (ISBe)', info: '4 cilindros, turbodiesel (F-250 de 2006 em diante)', comb: 'd', cil: 4, cv: 203, rCv: 2900, kgfm: 56.1, rT: 1500, pl: 2300, corte: 3350, lenta: 700, massa: 365, preco: 62000, fab: { bar: 1.7, a: 650, b: 1400, ic: 1 }, ok: 1, c: 82, casa: ['zf420', 'fs4205'] },
    { id: 'mwm412', elet: 1, nome: 'MWM Acteon 4.12 TCE 4.8', info: '4 cilindros, turbodiesel (Marruá AM300)', comb: 'd', cil: 4, cv: 150, rCv: 2200, kgfm: 56.1, rT: 1300, pl: 1700, corte: 2700, lenta: 700, massa: 430, preco: 52000, fab: { bar: 1.5, a: 600, b: 1200, ic: 1 }, ok: 1, c: 88, casa: ['fs4205'] },
    { id: 'isb59', elet: 1, nome: 'Cummins ISB 5.9 24V', info: '6 cilindros, turbodiesel (Ram 2500 até 2009)', comb: 'd', cil: 6, cv: 330, rCv: 2900, kgfm: 83, rT: 1600, pl: 2500, corte: 3300, lenta: 750, massa: 490, preco: 98000, fab: { bar: 2, a: 750, b: 1500, ic: 1 }, ok: 1, c: 108, casa: ['re48', 'rfe68'] },
    { id: 'isb67', elet: 1, nome: 'Cummins ISB 6.7 24V', info: '6 cilindros, turbodiesel de geometria variável (Ram 2500)', comb: 'd', cil: 6, cv: 330, rCv: 2800, kgfm: 104, rT: 1600, pl: 2100, corte: 3200, lenta: 700, massa: 500, preco: 135000, fab: { bar: 2.1, a: 650, b: 1400, ic: 1 }, ok: 1, c: 110, casa: ['rfe68', 're48'] },
    { id: 'f1c', elet: 1, nome: 'FPT F1C 3.0 16V', info: '4 cilindros, turbodiesel de geometria variável (Iveco Daily)', comb: 'd', cil: 4, cv: 170, rCv: 3500, kgfm: 40.8, rT: 1250, pl: 2800, corte: 4300, lenta: 750, massa: 255, preco: 34000, fab: { bar: 1.6, a: 600, b: 1250, ic: 1 }, ok: 1, c: 72, casa: ['zf6s400'] },
    { id: 'b30', nome: 'Volvo B30A 3.0', info: '6 cilindros, gasolina, dois carburadores (C303)', comb: 'g', cil: 6, cv: 117, rCv: 4250, kgfm: 21, rT: 2500, corte: 5200, lenta: 750, massa: 190, preco: 12500, ok: 1, c: 82, carb: 1, casa: ['zfs418'] },
    // caminhão
    { id: 'm110', nome: 'Mercedes M110 2.8', info: '6 cilindros em linha, gasolina, dois comandos no cabeçote (280 GE): força lá em cima, gosta de giro', comb: 'g', cil: 6, cv: 156, rCv: 5250, kgfm: 23, rT: 4250, corte: 6000, lenta: 800, massa: 222, preco: 27000, c: 84, casa: ['g1184'] },
    { id: 'om617', nome: 'Mercedes OM-617 3.0', info: '5 cilindros, diesel aspirado (300 GD): fraco, econômico e quase eterno', comb: 'd', cil: 5, cv: 88, rCv: 4400, kgfm: 17.5, rT: 2400, corte: 4900, lenta: 700, massa: 238, preco: 16500, c: 82, casa: ['g1184'] },
    { id: 'om352u', cam: 1, nome: 'Mercedes OM-352 5.7 do Unimog', info: '6 cilindros, diesel aspirado (Unimog 406)', comb: 'd', cil: 6, cv: 110, rCv: 2550, kgfm: 36, rT: 1600, corte: 2850, lenta: 600, massa: 430, preco: 24000, ok: 1, c: 100, casa: ['ug227', 'ug340', 'g340', 'cl390'] },
    { id: 'om352', cam: 1, nome: 'Mercedes OM-352 5.7', info: '6 cilindros, diesel aspirado (LA-1113, EE-15)', comb: 'd', cil: 6, cv: 130, rCv: 2800, kgfm: 37, rT: 1700, corte: 3100, lenta: 600, massa: 430, preco: 28000, ok: 1, c: 100, casa: ['ug227', 'ug340', 'g340', 'cl390'] },
    { id: 'om352a', cam: 1, nome: 'Mercedes OM-352A 5.7 turbo', info: '6 cilindros, turbodiesel (LA-1313 em diante)', comb: 'd', cil: 6, cv: 156, rCv: 2800, kgfm: 44, rT: 1600, corte: 3100, lenta: 600, massa: 450, preco: 42000, fab: { bar: 0.7, a: 700, b: 1500, ic: 0 }, c: 102, casa: ['ug340', 'g340', 'cl390'] },
    { id: 'om366a', cam: 1, nome: 'Mercedes OM-366A 6.0 turbo', info: '6 cilindros, turbodiesel (LA-1418)', comb: 'd', cil: 6, cv: 184, rCv: 2600, kgfm: 60, rT: 1500, corte: 2900, lenta: 600, massa: 470, preco: 68000, fab: { bar: 1.1, a: 650, b: 1400, ic: 0 }, ok: 1, c: 102, casa: ['ug340', 'g340', 'cl390'] },
    { id: 'bf6l913', sopro: 1.9, cam: 1, seco: 1, nome: 'Deutz BF6L913 6.1 a ar', info: '6 cilindros, turbodiesel sem água nem radiador (Magirus 110-17)', comb: 'd', cil: 6, cv: 168, rCv: 2650, kgfm: 53, rT: 1600, corte: 2900, lenta: 650, massa: 510, preco: 72000, fab: { bar: 0.9, a: 650, b: 1400, ic: 0 }, ok: 1, c: 100, casa: ['zfs636'] },
    { id: 'c7', sopro: 2.6, cam: 1, elet: 1, nome: 'Caterpillar C7 7.2', info: '6 cilindros, turbodiesel eletrônico (LMTV M1078)', comb: 'd', cil: 6, cv: 275, rCv: 2600, kgfm: 89, rT: 1600, pl: 1900, corte: 2850, lenta: 700, massa: 588, preco: 145000, fab: { bar: 1.9, a: 700, b: 1450, ic: 1 }, ok: 1, c: 110, casa: ['md3070'] },
    { id: 't603a', sopro: 1.3, seco: 1, nome: 'Tatra T603A 2.5 V8 a ar', info: 'V8 pequeno a gasolina, sem água nem radiador (Tatra 805)', comb: 'g', cil: 8, cv: 75, rCv: 4200, kgfm: 16.3, rT: 2500, corte: 4900, lenta: 800, massa: 175, preco: 16000, ok: 1, c: 62, carb: 1, largo: 74, casa: ['tat4'] },
    { id: 't930', sopro: 2.4, cam: 1, seco: 1, nome: 'Tatra T-930-3 17.6 V12 a ar', info: '12 cilindros em V, diesel aspirado sem água nem radiador (Tatra 813)', comb: 'd', cil: 12, cv: 270, rCv: 2000, kgfm: 101, rT: 1300, corte: 2250, lenta: 550, massa: 1040, preco: 210000, ok: 1, c: 168, largo: 98, casa: ['tat10'] },
    { id: 'd8v92', sopro: 2.6, cam: 1, dois: 1, nome: 'Detroit 8V92TA 12.1 V8 dois tempos', info: '8 cilindros em V, turbodiesel de dois tempos (HEMTT)', comb: 'd', cil: 8, cv: 450, rCv: 2100, kgfm: 173, rT: 1300, corte: 2350, lenta: 600, massa: 1060, preco: 260000, fab: { bar: 1.6, a: 620, b: 1220, ic: 1 }, ok: 1, c: 142, largo: 98, casa: ['ht740'] },
  ],
  turbo: [
    { id: 'tb0', nome: 'Sem turbo', info: 'Motor aspirado', preco: 0 },
    { id: 'tb1', nome: 'Turbina pequena', info: 'Enche cedo, até 1,0 bar', bar: 1.0, a: 0.28, b: 0.5, massa: 14, preco: 4800 },
    { id: 'tb2', nome: 'Turbina média', info: 'Equilibrada, até 1,6 bar', bar: 1.6, a: 0.28, b: 0.55, massa: 18, preco: 7500 },
    { id: 'tb3', nome: 'Turbina grande', info: 'Só acorda em alta, até 2,4 bar', bar: 2.4, a: 0.42, b: 0.76, massa: 23, preco: 12500 },
    // dois estágios: a pequena enche logo acima da lenta, a grande assume no meio. ar = cavalos que o conjunto consegue alimentar
    { id: 'tb4', nome: 'Biturbo da Nissan 2.3', info: 'Duas turbinas, da Frontier de 190 cv: a pequena enche quase na lenta e a grande assume. Até 2,0 bar e uns 215 cv', bar: 2.0, a: 0.13, b: 0.27, c: 0.44, bi: 1, ar: 215, massa: 27, preco: 15800 },
    { id: 'tb5', nome: 'Biturbo da Iveco Daily 3.0', info: 'Duas turbinas, da Daily de 205 cv: demora um pouco mais que a da Nissan e respira melhor em alta. Até 2,3 bar e uns 265 cv', bar: 2.3, a: 0.15, b: 0.32, c: 0.52, bi: 1, ar: 265, massa: 34, preco: 21500 },
  ],
  bomba: [
    { id: 'bo0', nome: 'De fábrica', info: 'Injeção como saiu da concessionária', forca: 1, baixo: 1, calor: 0, preco: 0 },
    { id: 'bo1', nome: 'Bomba aberta', info: 'Abre o débito de diesel: força em baixa, fumaça preta e escape quente', forca: 1.1, baixo: 1.24, calor: 0.3, vaz: 1.3, preco: 650 },
    { id: 'bo2', nome: 'Remap Stage 1', info: 'Só no módulo, mais 15% em toda a faixa', forca: 1.15, baixo: 1.15, calor: 0.06, vaz: 1.2, preco: 2400 },
    { id: 'bo3', nome: 'Remap Stage 2', info: 'Mais 28%, pede escapamento direto', forca: 1.28, baixo: 1.26, calor: 0.16, vaz: 1.4, preco: 4200 },
  ],
  escape: [
    { id: 'es0', nome: 'Original', info: 'Com catalisador e silencioso', preco: 0 },
    { id: 'es1', nome: 'Downpipe e escape direto', info: 'Turbina enche mais rápido e o escape sai mais frio', solto: 1, massa: -7, preco: 2100 },
  ],
  pedal: [
    { id: 'pe0', nome: 'Original', info: 'O acelerador eletrônico tem atraso', preco: 0 },
    { id: 'pe1', nome: 'Pedal booster', info: 'Tira o atraso: o motor responde na hora', rapido: 1, preco: 750 },
  ],
  intercooler: [
    { id: 'ic0', nome: 'Sem intercooler', info: 'Só faz falta com turbo', preco: 0 },
    { id: 'ic1', nome: 'Intercooler frontal', info: 'Turbo rende 12% mais e esquenta menos. Com guincho na frente, fica atrás da grade', massa: 9, preco: 2600 },
  ],
  bicos: [
    { id: 'bc0', nome: 'Bicos originais', info: 'Combustível para 15% além do original', vaz: 1.15, preco: 0 },
    { id: 'bc1', nome: 'Alta vazão', info: 'Combustível para 60% além', vaz: 1.6, preco: 2200 },
    { id: 'bc2', nome: 'Alta vazão + bomba', info: 'Combustível para 120% além', vaz: 2.2, preco: 5200 },
    { id: 'bc3', nome: 'Competição', info: 'Combustível para 220% além', vaz: 3.2, preco: 9800 },
  ],
  preparo: [
    { id: 'pr0', nome: 'Original', info: 'Comando e cabeçote de fábrica', pico: 1, baixo: 1, preco: 0 },
    { id: 'pr1', nome: 'Comando de torque', info: 'Mais força em baixa, menos em alta', pico: 0.97, baixo: 1.09, preco: 2400 },
    { id: 'pr2', nome: 'Comando bravo + cabeçote', info: 'Mais giro e potência, fraco em baixa', pico: 1.17, baixo: 0.92, giro: 1.08, preco: 4600 },
    { id: 'pr3', nome: 'Preparo completo', info: 'Cabeçote, coletor, escape e taxa', pico: 1.2, baixo: 1.08, giro: 1.05, preco: 9000 },
  ],
  miolo: [
    { id: 'mi0', nome: 'Miolo original', info: 'Aguenta 45% além do torque original', forca: 1.45, preco: 0 },
    { id: 'mi1', nome: 'Miolo reforçado', info: 'Aguenta o dobro do original', forca: 2.0, preco: 5500 },
    { id: 'mi2', nome: 'Miolo forjado', info: 'Aguenta três vezes o original', forca: 3.0, preco: 12000 },
  ],
  radiador: [
    { id: 'ra0', nome: 'Radiador original', info: 'Cuidado com barro e motor forte', frio: 1, preco: 0 },
    { id: 'ra1', nome: 'Radiador de alumínio', info: 'Esfria 50% mais', frio: 1.5, massa: -2, preco: 1800 },
    { id: 'ra2', nome: 'Alumínio + ventoinhas', info: 'Dobro da troca de calor', frio: 2.1, massa: 4, preco: 3600 },
  ],
  embreagem: [
    { id: 'emb0', nome: 'Embreagem original', info: 'Segura 35% além do motor de fábrica', vezes: 1.35, preco: 0 },
    { id: 'emb1', nome: 'Platô de caminhonete', info: 'Segura até 45 kgfm; em motor forte, igual à original', seg: 45, massa: 4, preco: 1900 },
    { id: 'emb2', nome: 'Cerâmica', info: 'Segura até 75 kgfm', seg: 75, massa: 3, preco: 3900 },
    { id: 'emb3', nome: 'Multidisco', info: 'Segura até 130 kgfm', seg: 130, massa: 6, preco: 8500 },
  ],
  cambio: [
    { id: 't90', nome: 'Warner T-90, 3 marchas', info: 'Original Willys', m: [3.34, 1.84, 1], re: 4.53, seg: 29, massa: 38, preco: 1500, ok: 1, c: 38, casa: ['dana18'] },
    { id: 'suz5', nome: 'Suzuki 5 marchas', info: 'Original Samurai', m: [3.652, 1.947, 1.423, 1, 0.795], re: 3.47, seg: 17, massa: 30, preco: 2500, ok: 1, c: 46, casa: ['cxsuz', 'suz416'] },
    { id: 'r72', nome: 'Suzuki R72, 5 marchas', info: 'Original Jimny', m: [4.425, 2.304, 1.674, 1.19, 1], re: 5.151, seg: 17, massa: 33, preco: 3200, ok: 1, c: 48, casa: ['cxjim'] },
    { id: 'band4', nome: 'Bandeirante 4 marchas', info: 'Toyota até 1992', m: [4.925, 2.643, 1.519, 1], re: 4.93, seg: 40, massa: 62, preco: 4200, ok: 1, c: 50, casa: ['cxband'] },
    { id: 'band5', nome: 'Bandeirante H55F, 5 marchas', info: 'Toyota de 1994 em diante', m: [4.843, 2.619, 1.516, 1, 0.845], re: 4.843, seg: 42, massa: 68, preco: 7800, ok: 1, c: 54, casa: ['cxband'] },
    { id: 't90l', nome: 'Warner T-90 longo, 3 marchas', info: 'Rural e F-75: primeira mais comprida', m: [2.8, 1.55, 1], re: 3.8, seg: 29, massa: 38, preco: 1500, ok: 1, c: 38, casa: ['dana18'] },
    { id: 'clark260', nome: 'Clark 260F, 4 marchas', info: 'Jeep e F-75 com motor OHC, Opala, Engesa', m: [3.47, 2.16, 1.38, 1], re: 3.39, seg: 32, massa: 42, preco: 2600, ok: 1, c: 44, casa: ['dana18', 'dana20'] },
    { id: 'ford303', nome: 'Ford 3.03, 3 marchas', info: 'Bronco: alavanca na coluna de direção', m: [2.99, 1.75, 1], re: 3.17, seg: 38, massa: 46, preco: 2900, ok: 1, c: 40, casa: ['dana20b', 'dana20'] },
    { id: 't19', nome: 'BorgWarner T-19, 4 marchas', info: 'Scout II: quatro marchas sincronizadas, primeira de 4,02', m: [4.02, 2.41, 1.41, 1], re: 4.73, seg: 56, massa: 58, preco: 6900, ok: 1, c: 44, casa: ['dana20', 'np205'] },
    { id: 'np435', nome: 'New Process NP435, 4 marchas', info: 'F-350 e Dodge W200: primeira de 6,69, para arrancar na lenta com carga', m: [6.69, 3.34, 1.79, 1], re: 8.26, seg: 60, massa: 62, preco: 8200, ok: 1, c: 46, casa: ['np205'] },
    { id: 'sm465', nome: 'Muncie SM465, 4 marchas', info: 'Blazer: primeira de 6,55 e carcaça de ferro. Troca devagar e não quebra', m: [6.55, 3.58, 1.7, 1], re: 6.09, seg: 62, massa: 79, preco: 8600, ok: 1, c: 50, casa: ['np205'] },
    { id: 'clark240', nome: 'Clark 240F, 4 marchas', info: 'F1000, primeira de trator', m: [6.32, 3.09, 1.69, 1], re: 7.44, seg: 45, massa: 76, preco: 3800, ok: 1, c: 42, casa: [] },
    { id: 'clark2615', nome: 'Clark CL2615, 5 marchas', info: 'F1000 e D20', m: [5.82, 3.31, 2.14, 1.41, 1], re: 5.54, seg: 42, massa: 82, preco: 5600, ok: 1, c: 52, casa: [] },
    { id: 'clark2615o', nome: 'Clark CL-2615 com sobremarcha, 5 marchas', info: 'F-1000 e D-20 dos anos 90; também vai em gaiola', m: [5.05, 2.68, 1.64, 1, 0.78], re: 4.76, seg: 48, massa: 84, preco: 7200, ok: 1, c: 52, casa: ['bw1356', 'bw1354', 'tera'] },
    { id: 'clark2205', nome: 'Clark CL-2205, 4 marchas', info: 'CBT Javali: primeira de trator', m: [6.68, 3.34, 1.74, 1], re: 8.25, seg: 40, massa: 78, preco: 4200, ok: 1, c: 44, casa: ['cxcbt'] },
    { id: 'ba75', nome: 'Peugeot BA 7/5, 5 marchas', info: 'JPX Montez', m: [3.86, 2.18, 1.44, 1, 0.82], re: 3.59, seg: 27, massa: 40, preco: 3400, ok: 1, c: 52, casa: ['cxjpx'] },
    { id: 'ax15', nome: 'Aisin AX-15, 5 marchas', info: 'Cherokee manual', m: [3.83, 2.33, 1.44, 1, 0.79], re: 4.22, seg: 42, massa: 58, preco: 7200, ok: 1, c: 60, casa: ['np231'] },
    { id: 'zf542', nome: 'ZF S5-42, 5 marchas', info: 'D-20 de 1992 em diante: primeira curta', m: [5.72, 2.94, 1.61, 1, 0.76], re: 5.24, seg: 58, massa: 88, preco: 10500, ok: 1, c: 60, casa: ['bw1356'] },
    { id: 'eaton2305a', nome: 'Eaton FS-2305 A, 5 marchas', info: 'Primeira 6,80; até 407 Nm', m: [6.8, 3.55, 2.28, 1.5, 1], re: 5.92, seg: 41.5, massa: 84, preco: 6400, ok: 1, c: 54, casa: ['bw1354'] },
    { id: 'eaton2305c', nome: 'Eaton FS-2305 C, 5 marchas', info: 'Primeira 6,36; até 407 Nm', m: [6.36, 3.32, 2.14, 1.41, 1], re: 5.54, seg: 41.5, massa: 84, preco: 6400, ok: 1, c: 54, casa: ['bw1354'] },
    { id: 'eaton2305m', nome: 'Eaton FS-2305 do Marruá, 5 marchas', info: 'Primeira de força e quinta longa', m: [5.05, 2.6, 1.52, 1, 0.78], re: 4.76, seg: 44, massa: 84, preco: 7600, ok: 1, c: 54, casa: ['bw1354'] },
    { id: 'eaton2405', nome: 'Eaton FSO-2405A, 5 marchas', info: 'Troller, S10 e Ranger; quinta longa', m: [4.08, 2.29, 1.47, 1, 0.72], re: 3.73, seg: 43, massa: 62, preco: 6200, ok: 1, c: 56, casa: ['bw1354'] },
    { id: 'r380', nome: 'Land Rover R380, 5 marchas', info: 'Original Defender', m: [3.692, 2.132, 1.397, 1, 0.77], re: 3.429, seg: 39, massa: 60, preco: 6800, ok: 1, c: 62, casa: ['lt230'] },
    { id: 'g52', nome: 'Toyota G52, 5 marchas', info: 'Original Hilux a diesel', m: [3.928, 2.333, 1.451, 1, 0.851], re: 4.743, seg: 29, massa: 48, preco: 4600, ok: 1, c: 56, casa: ['vf1a'] },
    { id: 'v5mt1', nome: 'Mitsubishi V5MT1, 5 marchas', info: 'Original L200 e Pajero', m: [3.967, 2.136, 1.36, 1, 0.856], re: 3.578, seg: 37, massa: 56, preco: 5600, ok: 1, c: 58, casa: ['easysel'] },
    { id: 'mt82', nome: 'Getrag MT82, 6 marchas', info: 'Troller novo e Ranger 3.2: primeira curta e sexta longa', m: [5.441, 2.839, 1.721, 1.223, 1, 0.794], re: 4.935, seg: 53, massa: 72, preco: 11500, ok: 1, c: 64, casa: ['bw447'] },
    { id: 'v5m31', nome: 'Mitsubishi V5M31, 5 marchas', info: 'Triton 3.2 manual', m: [4.234, 2.238, 1.398, 1, 0.813], re: 3.814, seg: 42, massa: 62, preco: 6800, ok: 1, c: 60, casa: ['easy32'] },
    { id: 'r151f', nome: 'Toyota R151F, 5 marchas', info: 'Hilux 3.0 manual', m: [4.313, 2.33, 1.436, 1, 0.838], re: 4.22, seg: 45, massa: 60, preco: 7600, ok: 1, c: 60, casa: ['vf2a'] },
    { id: 'fs6r31', nome: 'Nissan FS6R31A, 6 marchas', info: 'Frontier manual', m: [4.691, 2.704, 1.746, 1.291, 1, 0.834], re: 4.264, seg: 50, massa: 68, preco: 9800, ok: 1, c: 62, casa: ['tx15b', 'tx15c'] },
    { id: 'r5m21', nome: 'Mitsubishi R5M21, 5 marchas', info: 'Original Pajero TR4', m: [3.967, 2.136, 1.36, 1, 0.856], re: 3.578, seg: 25, massa: 44, preco: 4200, ok: 1, c: 54, casa: ['ss4i'] },
    { id: 'tork5', nome: 'Transeixo VW, 5 marchas', info: 'Gurgel Carajás: câmbio e diferencial juntos, lá atrás', m: [3.45, 1.94, 1.29, 0.97, 0.8], re: 3.17, seg: 22, massa: 42, preco: 2600, ok: 1, c: 40, tras: 1, casa: ['semcx'] },
    { id: 'tork4', nome: 'Transeixo VW, 4 marchas', info: 'Fusca: câmbio e diferencial juntos, na frente do motor', m: [3.8, 2.06, 1.26, 0.89], re: 3.88, seg: 19, massa: 36, preco: 1900, ok: 1, c: 38, tras: 1, casa: ['semcx'] },
    { id: 'vaz5', nome: 'Lada, 5 marchas', info: 'Original Niva', m: [3.67, 2.1, 1.36, 1, 0.82], re: 3.53, seg: 19, massa: 29, preco: 2100, ok: 1, c: 46, casa: ['cxniva'] },
    // automáticos: no lugar da embreagem vai o conversor de torque, que não frita e multiplica a força na arrancada
    { id: '6r80', auto: 1, nome: 'Ford 6R80, automático de 6', info: 'Ranger 3.2: arranca macio e não tem embreagem para fritar', m: [4.171, 2.34, 1.521, 1.143, 0.867, 0.691], re: 3.403, seg: 62, massa: 96, preco: 15500, ok: 1, c: 72, casa: ['bw447'] },
    { id: '6l50', auto: 1, nome: 'GM 6L50, automático de 6', info: 'S10 e Trailblazer', m: [4.03, 2.36, 1.53, 1.15, 0.85, 0.67], re: 3.2, seg: 60, massa: 92, preco: 15000, ok: 1, c: 70, casa: ['bw4484'] },
    { id: 'aw4', auto: 1, nome: 'Aisin AW4, automático de 4', info: 'Cherokee: poucas marchas, mas não quebra', m: [2.8, 1.53, 1, 0.75], re: 2.39, seg: 48, massa: 82, preco: 8800, ok: 1, c: 68, casa: ['np231'] },
    { id: 'th400', auto: 1, nome: 'GM TH400, automático de 3', info: 'Cherokee Chief: só três marchas, e aguenta motor de ônibus', m: [2.48, 1.48, 1], re: 2.08, seg: 78, massa: 86, preco: 9800, ok: 1, c: 66, casa: ['bw1339', 'np205'] },
    { id: 'zf850', auto: 1, nome: 'ZF 850RE, automático de 8', info: 'Wrangler: primeira de trator e marcha certa para tudo', m: [4.71, 3.13, 2.1, 1.67, 1.28, 1, 0.84, 0.67], re: 3.3, seg: 66, massa: 87, preco: 24000, ok: 1, c: 72, casa: ['rocktrac'] },
    { id: 'v4a5a', auto: 1, nome: 'Mitsubishi V4A5A, automático de 4', info: 'Triton 3.2 HPE: poucas marchas e primeira longa', m: [2.842, 1.495, 1, 0.731], re: 2.72, seg: 44, massa: 84, preco: 9800, ok: 1, c: 68, casa: ['easy32'] },
    { id: 'v6awh', auto: 1, nome: 'Aisin V6AWH, automático de 6', info: 'L200 Savana', m: [3.52, 2.042, 1.4, 1, 0.716, 0.586], re: 3.224, seg: 52, massa: 88, preco: 15000, ok: 1, c: 68, casa: ['ss2'] },
    { id: 'a750f', auto: 1, nome: 'Aisin A750F, automático de 5', info: 'Hilux SRV 3.0', m: [3.52, 2.042, 1.4, 1, 0.716], re: 3.224, seg: 50, massa: 90, preco: 13500, ok: 1, c: 70, casa: ['vf2a'] },
    { id: 're5r05', auto: 1, nome: 'Jatco RE5R05A, automático de 5', info: 'Frontier até 2016', m: [3.842, 2.353, 1.529, 1, 0.839], re: 2.765, seg: 54, massa: 90, preco: 13500, ok: 1, c: 70, casa: ['tx15b'] },
    { id: 're7r01', auto: 1, nome: 'Jatco JR710E, automático de 7', info: 'Frontier 2.3: marcha para tudo', m: [4.783, 3.102, 1.984, 1.371, 1, 0.87, 0.775], re: 3.858, seg: 56, massa: 94, preco: 17500, ok: 1, c: 72, casa: ['tx15c'] },
    { id: 'eaton4405', nome: 'Eaton FSO-4405, 5 marchas', info: 'Sobremarcha, para motor forte', m: [5.99, 3.34, 1.79, 1, 0.77], re: 5.7, seg: 62, massa: 112, preco: 11500, c: 62, casa: [] },
    { id: 'nv4500', nome: 'NV4500, 5 marchas', info: 'Caminhonete americana', m: [5.61, 3.04, 1.67, 1, 0.75], re: 5.61, seg: 70, massa: 95, preco: 16500, c: 60, casa: ['np205'] },
    // caminhonete pesada
    { id: 'fs4205', nome: 'Eaton FS-4205 A, 5 marchas', info: 'F-4000 e Marruá AM300: primeira de trator', m: [8.05, 4.35, 2.45, 1.48, 1], re: 8.05, seg: 58, massa: 126, preco: 13500, ok: 1, c: 66, casa: ['bw1356'] },
    { id: 'zf420', nome: 'ZF S5-420, 5 marchas', info: 'F-250: primeira curta e quinta longa', m: [5.72, 2.94, 1.61, 1, 0.76], re: 5.24, seg: 66, massa: 98, preco: 14500, ok: 1, c: 62, casa: ['bw1356'] },
    { id: 're48', auto: 1, nome: 'Chrysler 48RE, automático de 4', info: 'Ram 5.9: forte, mas de poucas marchas', m: [2.45, 1.45, 1, 0.69], re: 2.21, seg: 105, massa: 142, preco: 24000, ok: 1, c: 76, casa: ['nv271'] },
    { id: '10r140', auto: 1, nome: 'Ford 10R140, automático de 10', info: 'O par do Godzilla nas Super Duty: dez marchas e muita folga', m: [4.615, 2.919, 2.132, 1.773, 1.519, 1.277, 1, 0.851, 0.687, 0.632], re: 4.695, seg: 138, massa: 128, preco: 41000, ok: 1, c: 84, casa: ['np205'] },
    { id: 'rfe68', auto: 1, nome: 'Chrysler 68RFE, automático de 6', info: 'Ram 2500 6.7', m: [3.231, 1.837, 1.41, 1, 0.816, 0.625], re: 4.444, seg: 125, massa: 150, preco: 32000, ok: 1, c: 78, casa: ['nv271'] },
    { id: 'zf6s400', nome: 'ZF 6S400, 6 marchas', info: 'Iveco Daily: sexta longa para a estrada', m: [5.373, 3.154, 2.041, 1.365, 1, 0.791], re: 4.838, seg: 49, massa: 62, preco: 13000, ok: 1, c: 56, casa: ['bremach'] },
    { id: 'g1184', nome: 'Mercedes G1/18-4, 4 marchas', info: 'Classe G: quatro marchas sincronizadas, primeira de 4,05', m: [4.05, 2.23, 1.4, 1], re: 3.64, seg: 40, massa: 50, preco: 6900, ok: 1, c: 44, casa: ['vg080'] },
    { id: 'zfs418', nome: 'ZF S4-18/3, 4 marchas', info: 'Volvo C303', m: [3.83, 2.17, 1.4, 1], re: 4.14, seg: 33, massa: 48, preco: 6200, ok: 1, c: 42, casa: ['fd51'] },
    // caminhão
    { id: 'ug227', cam: 1, nome: 'Mercedes UG 2/27, 6 marchas', info: 'Unimog 406', m: [6.29, 3.45, 2.21, 1.56, 1.24, 1], re: 6.0, seg: 62, massa: 150, preco: 22000, ok: 1, c: 58, casa: ['cxu406'] },
    { id: 'ug340', cam: 1, nome: 'Mercedes UG 3/40, 8 marchas', info: 'Unimog U1300L: quatro marchas em dois grupos, estrada e trabalho', m: [2.84, 1.97, 1.38, 1], re: 2.66, seg: 82, massa: 175, preco: 34000, ok: 1, c: 62, casa: ['cxu435', 'cxu435s'] },
    { id: 'g340', cam: 1, nome: 'Mercedes G3/40, 5 marchas', info: 'LA-1113: primeira de força', m: [7.5, 4.29, 2.42, 1.45, 1], re: 7.28, seg: 66, massa: 145, preco: 14500, ok: 1, c: 66, casa: ['vg500', 'et2'] },
    { id: 'cl390', cam: 1, nome: 'Clark CL-390, 5 marchas', info: 'Engesa EE-15', m: [7.28, 4.09, 2.41, 1.44, 1], re: 7.28, seg: 62, massa: 142, preco: 13500, ok: 1, c: 64, casa: ['et2', 'vg500'] },
    { id: 'zfs636', cam: 1, nome: 'ZF S6-36, 6 marchas', info: 'Magirus 110-17: primeira curtíssima, de caminhão de obra', m: [8.98, 5.02, 3.05, 1.96, 1.32, 1], re: 8.1, seg: 78, massa: 172, preco: 26000, ok: 1, c: 72, casa: ['vg750'] },
    { id: 'md3070', cam: 1, auto: 1, nome: 'Allison MD-3070PT, automático de 7', info: 'LMTV: a primeira já faz o papel da reduzida', m: [6.93, 4.18, 2.24, 1.69, 1.2, 0.9, 0.78], re: 5.55, seg: 126, massa: 260, preco: 74000, ok: 1, c: 86, casa: ['cxallison'] },
    { id: 'tat4', tubo: 1, nome: 'Tatra 4 marchas', info: 'Tatra 805: preso na ponta do tubo central', m: [5.4, 2.85, 1.62, 1], re: 6.4, seg: 30, massa: 66, preco: 9500, ok: 1, c: 48, casa: ['cxtatra'] },
    { id: 'tat10', tubo: 1, cam: 1, nome: 'Tatra 5 marchas com redutor', info: 'Tatra 813: cinco marchas vezes quatro reduções, na ponta do tubo central', m: [7.9, 4.55, 2.7, 1.6, 0.92], re: 7.4, seg: 150, massa: 310, preco: 88000, ok: 1, c: 98, casa: ['cxt813'] },
    { id: 'ht740', cam: 1, auto: 1, nome: 'Allison HT-740D, automático de 4', info: 'HEMTT: conversor de torque enorme, feito para carreta de 40 toneladas', m: [3.69, 2.02, 1.38, 1], re: 6.04, seg: 240, massa: 420, preco: 110000, ok: 1, c: 104, casa: ['oshk2'] },
  ],
  caixa: [
    { id: 'dana18', nome: 'Dana 18', info: 'Original Willys', alta: 1, baixa: 2.46, seg: 1300, massa: 38, preco: 1600, ok: 1, c: 14 },
    { id: 'dana20', nome: 'Dana 20', info: 'Forte, reduz pouco', alta: 1, baixa: 2.03, seg: 2000, massa: 42, preco: 2400, ok: 1, c: 18 },
    { id: 'dana300', nome: 'Dana 300', info: 'Ferro fundido, reduz mais', alta: 1, baixa: 2.62, seg: 2300, massa: 40, preco: 5200, c: 20 },
    { id: 'tera', nome: 'Dana 20 com Tera Low', info: 'Engrenagem curta dentro da Dana 20: a caixa de gaiola', alta: 1, baixa: 3.15, seg: 3400, massa: 43, preco: 9800, ok: 1, c: 18 },
    { id: 'cxcbt', nome: 'CBT / Engesa', info: 'Javali: ferro fundido, engrenagem helicoidal', alta: 1, baixa: 2.46, seg: 2900, massa: 52, preco: 3600, ok: 1, c: 22 },
    { id: 'cxjpx', nome: 'JPX / Auverland', info: 'Montez: por alavanca', alta: 1, baixa: 2.48, seg: 1700, massa: 34, preco: 3200, ok: 1, c: 24 },
    { id: 'dana20b', nome: 'Dana 20 do Bronco', info: 'Reduz mais que a dos Jeep, com a alavanca em T no assoalho', alta: 1, baixa: 2.34, seg: 2400, massa: 44, preco: 3600, ok: 1, c: 18 },
    { id: 'bw1339', nome: 'BorgWarner 1339 Quadra-Trac', info: 'Cherokee Chief: as quatro puxam o tempo todo, com diferencial central que se trava', alta: 1, baixa: 2.57, seg: 2700, massa: 52, preco: 5400, ok: 1, c: 26 },
    { id: 'np231', nome: 'New Process NP231J', info: 'Cherokee Command-Trac: corrente larga', alta: 1, baixa: 2.72, seg: 2600, massa: 34, preco: 4600, ok: 1, c: 28 },
    { id: 'cxband', nome: 'Toyota Bandeirante', info: 'Original Bandeirante', alta: 1, baixa: 1.96, seg: 2700, massa: 48, preco: 3800, ok: 1, c: 22 },
    { id: 'cxsuz', nome: 'Suzuki Samurai', info: 'Original, separada do câmbio', alta: 1.409, baixa: 2.268, seg: 650, massa: 22, preco: 1500, ok: 1, c: 32, solta: 1 },
    { id: 'cxjim', nome: 'Suzuki Jimny', info: 'Original Jimny, separada do câmbio', alta: 1.32, baixa: 2.643, seg: 750, massa: 24, preco: 2200, ok: 1, c: 32, solta: 1 },
    { id: 'cxniva', nome: 'Lada Niva', info: 'Original, separada do câmbio: as quatro puxam o tempo todo, com bloqueio central', alta: 1.2, baixa: 2.135, seg: 800, massa: 26, preco: 1900, ok: 1, c: 32, solta: 1 },
    { id: 'suz416', nome: 'Samurai com kit 4,16', info: 'Engrenagem de rock crawler dentro da caixa Samurai', alta: 1.409, baixa: 4.16, seg: 1100, massa: 25, preco: 6200, ok: 1, c: 32, solta: 1 },
    { id: 'np205', nome: 'NP205', info: 'Engrenagem pura, quase não quebra', alta: 1, baixa: 1.96, seg: 4500, massa: 64, preco: 5800, c: 26 },
    { id: 'bw1354', nome: 'BorgWarner 1354', info: 'Troller, Ranger e Marruá', alta: 1, baixa: 2.48, seg: 2500, massa: 36, preco: 3900, ok: 1, c: 30 },
    { id: 'lt230', nome: 'Land Rover LT230', info: 'Defender: 4x4 permanente, reduz muito', alta: 1.41, baixa: 3.32, seg: 3000, massa: 50, preco: 5200, ok: 1, c: 22 },
    { id: 'vf1a', nome: 'Toyota VF1A', info: 'Original Hilux, alavanca direta', alta: 1, baixa: 2.566, seg: 1700, massa: 34, preco: 3400, ok: 1, c: 28 },
    { id: 'easysel', nome: 'Mitsubishi Easy Select', info: 'Original L200, reduz pouco', alta: 1, baixa: 1.925, seg: 2200, massa: 36, preco: 3300, ok: 1, c: 28 },
    { id: 'bw447', nome: 'BorgWarner 4472 a 4474', info: 'Troller novo e Ranger: engate elétrico', alta: 1, baixa: 2.48, seg: 2900, massa: 38, preco: 4800, ok: 1, c: 30 },
    { id: 'bw4484', nome: 'BorgWarner 4484', info: 'S10 de 2012 em diante, engate elétrico', alta: 1, baixa: 2.62, seg: 2900, massa: 38, preco: 5200, ok: 1, c: 30 },
    { id: 'vf2a', nome: 'Toyota VF2A', info: 'Hilux 2005 a 2015, por alavanca', alta: 1, baixa: 2.566, seg: 2500, massa: 37, preco: 4400, ok: 1, c: 28 },
    { id: 'easy32', nome: 'Mitsubishi Easy Select da Triton', info: 'Alavanca, reduz pouco', alta: 1, baixa: 1.9, seg: 2500, massa: 38, preco: 3600, ok: 1, c: 28 },
    { id: 'ss2', nome: 'Mitsubishi Super Select II', info: 'L200 Savana: roda em 4x4 até no asfalto', alta: 1, baixa: 2.566, seg: 2700, massa: 42, preco: 6400, ok: 1, c: 30 },
    { id: 'ss4i', nome: 'Mitsubishi Super Select SS4-i', info: 'Pajero TR4: 4x4 integral, mas a reduzida é longa', alta: 1, baixa: 1.548, seg: 1300, massa: 34, preco: 3000, ok: 1, c: 28 },
    { id: 'tx15b', nome: 'Nissan TX15B', info: 'Frontier até 2016, botão giratório', alta: 1, baixa: 2.625, seg: 2800, massa: 38, preco: 4800, ok: 1, c: 30 },
    { id: 'tx15c', nome: 'Nissan TX15B da D23', info: 'Frontier 2017 em diante, reduz um pouco mais', alta: 1, baixa: 2.717, seg: 2900, massa: 38, preco: 5400, ok: 1, c: 30 },
    { id: 'semcx', nome: 'Sem caixa: 4x2', info: 'Tração só atrás e sem reduzida', alta: 1, baixa: 1, seg: 9999, massa: 0, preco: 0, ok: 1, c: 0, tras: 1 },
    { id: 'atlas38', nome: 'Atlas 3.8', info: 'Alumínio, redução funda', alta: 1, baixa: 3.8, seg: 4200, massa: 45, preco: 21000, c: 24 },
    { id: 'rocktrac', nome: 'NV241 Rock-Trac', info: 'Wrangler Rubicon: a reduzida mais curta que já saiu de fábrica num jipe', alta: 1, baixa: 4, seg: 4300, massa: 42, preco: 23000, ok: 1, c: 30 },
    { id: 'bw1356', nome: 'BorgWarner 1356', info: 'F-250, F-4000 e Marruá AM300: por alavanca', alta: 1, baixa: 2.69, porte: 1250, seg: 4700, massa: 42, preco: 8800, ok: 1, c: 30 },
    { id: 'nv271', nome: 'New Venture NV271', info: 'Ram 2500: engate elétrico, corrente larga', alta: 1, baixa: 2.72, porte: 1700, seg: 6200, massa: 58, preco: 14500, ok: 1, c: 32 },
    { id: 'bremach', nome: 'Iveco Daily 4x4, três velocidades', info: 'Super-reduzida de 3,86 e tração nas quatro o tempo todo', alta: 1, baixa: 3.86, porte: 1700, seg: 5600, massa: 74, preco: 21000, ok: 1, c: 34 },
    { id: 'vg080', nome: 'Mercedes VG 080', info: 'Classe G: toda sincronizada, a tração e a reduzida entram com o carro andando', alta: 1, baixa: 2.16, seg: 3200, massa: 52, preco: 8200, ok: 1, c: 24 },
    { id: 'fd51', nome: 'Volvo FD51', info: 'C303: engata a dianteira a vácuo, com o carro andando', alta: 1, baixa: 2.39, seg: 3600, massa: 46, preco: 7500, ok: 1, c: 28 },
    { id: 'cxu406', cam: 1, nome: 'Unimog 406, grupo cascata', info: 'Dentro da carcaça do câmbio: anda no passo de gente a pé', alta: 1, baixa: 5.53, seg: 9000, massa: 60, preco: 16000, ok: 1, c: 8 },
    { id: 'cxu435', cam: 1, nome: 'Unimog 435, grupo de trabalho', info: 'Junto do câmbio: dobra as quatro marchas em oito', alta: 1, baixa: 3.37, seg: 9000, massa: 60, preco: 18000, ok: 1, c: 8 },
    { id: 'cxu435s', cam: 1, nome: 'Unimog 435, super-reduzida', info: 'Grupo cascata de fábrica, opcional: reduz ainda mais', alta: 1, baixa: 5.76, seg: 9000, massa: 72, preco: 39000, ok: 1, c: 8 },
    { id: 'vg500', cam: 1, nome: 'Mercedes VG 500', info: 'LA-1113 e 1313 com tração nas quatro', alta: 1.05, baixa: 1.82, seg: 9000, massa: 130, preco: 12500, ok: 1, c: 36 },
    { id: 'et2', cam: 1, nome: 'Engesa ET-2', info: 'EE-15 e EE-25: engrenagem de tanque', alta: 1, baixa: 2.05, seg: 9500, massa: 135, preco: 15500, ok: 1, c: 34 },
    { id: 'vg750', cam: 1, nome: 'Magirus VG 750', info: 'Magirus 110-17: estrada e trabalho', alta: 1, baixa: 1.75, seg: 12000, massa: 140, preco: 21000, ok: 1, c: 38 },
    { id: 'cxallison', cam: 1, nome: 'Caixa integrada do Allison', info: 'LMTV: tração nas quatro o tempo todo. Não tem reduzida: a alavanca só trava 50/50', alta: 1, baixa: 1, seg: 12000, massa: 120, preco: 34000, ok: 1, c: 24 },
    { id: 'cxtatra', tubo: 1, nome: 'Tatra, duas velocidades', info: 'Tatra 805: dentro do tubo central', alta: 1.3, baixa: 2.62, seg: 2600, massa: 60, preco: 12000, ok: 1, c: 22 },
    { id: 'cxt813', tubo: 1, cam: 1, nome: 'Tatra, distribuição para os quatro eixos', info: 'Tatra 813: dentro do tubo central, com bloqueio entre os eixos', alta: 1, baixa: 2.3, seg: 26000, massa: 240, preco: 62000, ok: 1, c: 44 },
    { id: 'oshk2', cam: 1, nome: 'Oshkosh de duas velocidades', info: 'HEMTT: força nos oito cantos o tempo todo, com trava entre os eixos', alta: 1, baixa: 3.6, seg: 30000, massa: 330, preco: 78000, ok: 1, c: 48 },
    { id: 'atlas5', nome: 'Atlas 5.0', info: 'A mais reduzida da loja', alta: 1, baixa: 5.0, seg: 4200, massa: 46, preco: 24000, c: 24 },
  ],
  // cap: torque de quebra do eixo (Nm, game). bola: raio da bola do diferencial em metros (tira vão livre)
  eixo: [
    { id: 'dana27', nome: 'Dana 27', info: 'Dianteiro original Willys', cap: 5200, coroa: 6.9, bola: 0.125, massa: 62, preco: 1200, larg: 124, pn: 33, rel: [3.73, 5.38] },
    { id: 'esuz', nome: 'Suzuki Samurai', info: 'Leve e fino', cap: 4300, coroa: 6.7, bola: 0.115, massa: 52, preco: 1200, larg: 130, pn: 31, hd: 33, rel: [3.7, 5.86] },
    { id: 'ejim', nome: 'Suzuki Jimny', info: 'Coroa 6,9", semieixos finos', cap: 4700, coroa: 6.9, bola: 0.117, massa: 56, preco: 1700, larg: 135, pn: 31, hd: 33, rel: [3.7, 5.38] },
    { id: 'dana30', nome: 'Dana 30', info: 'Coroa 7,2", semieixo 27 estrias', cap: 6800, coroa: 7.2, bola: 0.13, massa: 70, preco: 2600, larg: 132, pn: 33, hd: 35, rel: [3.07, 5.38] },
    { id: 'dana40', nome: 'Dana 40', info: 'Meio-termo entre o 30 e o 44; medidas aproximadas', cap: 8400, coroa: 7.9, bola: 0.136, massa: 78, preco: 3600, larg: 142, pn: 33, rel: [3.54, 5.38] },
    { id: 'dana44', nome: 'Dana 44', info: 'Coroa 8,5", semieixo 30 estrias', cap: 10500, coroa: 8.5, bola: 0.142, massa: 88, preco: 4800, larg: 150, pn: 35, hd: 38, rel: [3.07, 5.86] },
    { id: 'dana44r', nome: 'Dana 44 Rubicon', info: 'Wrangler Rubicon: carcaça grossa, com bloqueio elétrico de fábrica', cap: 12200, coroa: 8.6, bola: 0.142, massa: 96, preco: 8800, ok: 1, larg: 161, pn: 37, hd: 40, rel: [3.73, 5.38] },
    { id: 'dana44hd', nome: 'Dana 44 HD', info: 'F-1000 e D-20 4x4: munhão pesado de oito furos', so: 'dianteiro', cap: 12600, coroa: 8.5, bola: 0.144, massa: 102, preco: 7800, larg: 160, pn: 37, hd: 41, ok: 1, rel: [3.54, 5.86] },
    { id: 'eford9', nome: 'Ford 9"', info: 'Traseiro do Bronco: o miolo sai inteiro pela frente', so: 'traseiro', cap: 11500, coroa: 9, bola: 0.148, massa: 86, preco: 6400, larg: 148, pn: 35, hd: 38, ok: 1, rel: [3.07, 5.86] },
    { id: 'gm12', nome: 'GM 12 parafusos', info: 'Traseiro da Blazer: coroa 8,9" e tampa de doze parafusos', so: 'traseiro', cap: 11200, coroa: 8.9, bola: 0.148, massa: 90, preco: 5600, larg: 160, pn: 35, hd: 37, ok: 1, rel: [3.07, 5.38] },
    { id: 'chr825', nome: 'Chrysler 8,25"', info: 'Traseiro da Cherokee, 29 estrias', so: 'traseiro', cap: 9200, coroa: 8.25, bola: 0.138, massa: 84, preco: 4200, larg: 145, pn: 33, hd: 35, ok: 1, rel: [3.07, 4.88] },
    { id: 'ecbt', nome: 'CBT / Engesa', info: 'Javali: eixo agrícola, com semieixo grosso', cap: 14200, coroa: 9.2, bola: 0.15, massa: 108, preco: 6200, larg: 145, pn: 38.5, hd: 40, ok: 1, rel: [4.11, 5.38] },
    { id: 'jpxd', nome: 'Carraro/GKN central, dianteiro', info: 'Montez: bola presa no chassi, homocinética de curso longo', so: 'dianteiro', ifs: 1, cap: 6900, coroa: 7.6, bola: 0.12, massa: 64, preco: 4400, larg: 144, pn: 33, hd: 35, ok: 1, rel: [4.88, 5.38] },
    { id: 'jpxt', nome: 'Carraro/GKN central, traseiro', info: 'Montez: independente também atrás, nenhuma bola pendurada', so: 'traseiro', ifs: 1, cap: 7600, coroa: 7.6, bola: 0.12, massa: 64, preco: 4400, larg: 144, pn: 33, hd: 35, ok: 1, rel: [4.88, 5.38] },
    { id: 'emerg', nome: 'Mercedes Classe G', info: 'Eixo de carro que nasceu para o exército: munhão fechado e lugar para o bloqueio de fábrica', cap: 11400, coroa: 8.6, bola: 0.144, massa: 96, preco: 7400, ok: 1, larg: 143, pn: 35, hd: 37, rel: [4.88, 6.17] },
    { id: 'rover', nome: 'Land Rover 24 estrias', info: 'Coroa 8,75", mas homocinética frágil', cap: 8300, coroa: 8.75, bola: 0.142, massa: 92, preco: 4600, larg: 149, pn: 33, hd: 37, rel: [3.54, 4.78] },
    { id: 'ifstoy', nome: 'Toyota 8" independente', info: 'Dianteiro da Hilux de 1998: bola presa no chassi, homocinética em cada roda', so: 'dianteiro', ifs: 1, cap: 7300, coroa: 8, bola: 0.125, massa: 74, preco: 5200, larg: 143, pn: 33, hd: 35, rel: [3.58, 5.29] },
    { id: 'ifsmit', nome: 'Mitsubishi 8" independente', info: 'Dianteiro da L200 e da Triton: carcaça de alumínio presa no chassi', so: 'dianteiro', ifs: 1, cap: 7300, coroa: 8, bola: 0.125, massa: 70, preco: 5400, larg: 147, pn: 33, hd: 35, rel: [3.69, 5.29] },
    { id: 'etoy8', nome: 'Toyota 8" rígido', info: 'Hilux LN106: 4 satélites, 30 estrias e junta Birfield', cap: 9800, coroa: 8, bola: 0.132, massa: 82, preco: 5600, larg: 143, pn: 35, hd: 37, rel: [3.73, 5.71] },
    { id: 'emit9', nome: 'Mitsubishi 9"', info: 'Traseiro da L200, 31 estrias, sobra para o carro', so: 'traseiro', cap: 12200, coroa: 9, bola: 0.147, massa: 98, preco: 5800, larg: 148, pn: 37, hd: 38, rel: [3.73, 5.29] },
    { id: 'aam725', nome: 'AAM 7,25" independente', info: 'Dianteiro da S10: coroa pequena, ponto fraco com pneu 33', so: 'dianteiro', ifs: 1, cap: 6500, coroa: 7.25, bola: 0.12, massa: 66, preco: 4400, larg: 150, pn: 33, rel: [3.42, 4.56] },
    { id: 'dana35i', nome: 'Dana 35 independente', info: 'Dianteiro da Ranger até 2012: rompe acima de 33"', so: 'dianteiro', ifs: 1, cap: 6700, coroa: 7.6, bola: 0.122, massa: 70, preco: 4600, larg: 150, pn: 33, rel: [3.55, 4.56] },
    { id: 'dana44i', nome: 'Dana 44-4 independente', info: 'Dianteiro da Ranger 3.2: um dos mais fortes entre as picapes médias', so: 'dianteiro', ifs: 1, cap: 8600, coroa: 8.5, bola: 0.13, massa: 80, preco: 6800, larg: 156, pn: 33, hd: 35, rel: [3.55, 4.56] },
    { id: 'r180', nome: 'Nissan R180A independente', info: 'Dianteiro da Frontier: coroa de só 7,1" em carcaça de alumínio', so: 'dianteiro', ifs: 1, cap: 6400, coroa: 7.1, bola: 0.118, massa: 64, preco: 4800, larg: 157, pn: 33, rel: [3.54, 4.56] },
    { id: 'ifsmit7', nome: 'Mitsubishi 7,25" independente', info: 'Dianteiro da TR4, com torre McPherson: não gosta de pneu acima de 31"', so: 'dianteiro', ifs: 1, cap: 5600, coroa: 7.25, bola: 0.115, massa: 56, preco: 3200, larg: 143, pn: 31, rel: [4.64, 5.29] },
    { id: 'eivaz', nome: 'Lada 6,5" independente', info: 'Dianteiro do Niva: carcaça pequena de alumínio presa no motor', so: 'dianteiro', ifs: 1, cap: 4300, coroa: 6.5, bola: 0.105, massa: 44, preco: 1500, ok: 1, larg: 143, pn: 30, hd: 31, rel: [3.92, 5.13] },
    { id: 'evw', nome: 'Eixo livre VW', info: 'Gurgel e Fusca: barra de torção e roda solta, sem diferencial', so: 'dianteiro', ifs: 1, livre: 1, cap: 30000, coroa: 0, bola: 0.04, massa: 42, preco: 1200, larg: 140, pn: 31, rel: [3.42, 5.38] },
    { id: 'aam86', nome: 'AAM 8,6"', info: 'Traseiro da S10 de 2012 em diante', so: 'traseiro', cap: 10800, coroa: 8.6, bola: 0.143, massa: 92, preco: 5200, larg: 156, pn: 33, hd: 35, rel: [3.42, 4.56] },
    { id: 'etoy82', nome: 'Toyota 8,2"', info: 'Traseiro da Hilux de 2005 a 2015', so: 'traseiro', cap: 10600, coroa: 8.2, bola: 0.136, massa: 90, preco: 5600, larg: 154, pn: 35, hd: 37, rel: [3.58, 5.29] },
    { id: 'emit95', nome: 'Mitsubishi 9,5"', info: 'Traseiro da Triton: praticamente não quebra', so: 'traseiro', cap: 13200, coroa: 9.5, bola: 0.152, massa: 102, preco: 6400, larg: 152, pn: 37, hd: 38, rel: [3.69, 5.29] },
    { id: 'emit8', nome: 'Mitsubishi 8"', info: 'Traseiro da TR4, com molas helicoidais', so: 'traseiro', cap: 7600, coroa: 8, bola: 0.13, massa: 72, preco: 3800, larg: 143, pn: 31, hd: 33, rel: [4.64, 5.29] },
    { id: 'evaz', nome: 'Lada 6,5"', info: 'Traseiro rígido do Niva, com mola helicoidal e cinco braços', so: 'traseiro', cap: 4900, coroa: 6.5, bola: 0.115, massa: 52, preco: 1500, ok: 1, larg: 141, pn: 30, hd: 32, rel: [3.92, 5.13] },
    { id: 'ford88', nome: 'Ford 8,8"', info: 'Traseiro da Ranger 3.2, 31 estrias', so: 'traseiro', cap: 11600, coroa: 8.8, bola: 0.145, massa: 95, preco: 5800, larg: 156, pn: 35, hd: 37, rel: [3.55, 5.13] },
    { id: 'm226', nome: 'Nissan M226 / Dana 44', info: 'Traseiro da Frontier, tampa de 12 parafusos', so: 'traseiro', cap: 12000, coroa: 8.9, bola: 0.146, massa: 96, preco: 5800, larg: 157, pn: 35, hd: 37, rel: [3.54, 4.56] },
    { id: 'tvw', nome: 'Transeixo VW com homocinética', info: 'Traseiro do Gurgel e do Fusca: aguenta até 31" porque o carro é leve', so: 'traseiro', cap: 5600, coroa: 7, bola: 0.105, massa: 58, preco: 2400, larg: 140, pn: 31, rel: [4.11, 4.88], tras: 1 },
    { id: 'eband', nome: 'Toyota Bandeirante', info: 'Original, coroa de 9,5"', cap: 13000, coroa: 9.5, bola: 0.152, massa: 105, preco: 6000, larg: 142, pn: 38, hd: 40, rel: [3.7, 5.38] },
    { id: 'eengesa', nome: 'Engesa / Braseixos', info: 'Especificação militar, coroa de 8,5" a 9"', cap: 12600, coroa: 8.8, bola: 0.146, massa: 100, preco: 6400, larg: 150, pn: 37, hd: 38, rel: [3.54, 5.38] },
    { id: 'ef1000', nome: 'Caminhonete F1000/D20', info: 'Original de caminhonete, flutuante', cap: 15500, coroa: 9.75, bola: 0.158, massa: 125, preco: 5500, larg: 165, pn: 39, rel: [3.54, 5.13] },
    { id: 'dana60', nome: 'Dana 60', info: 'Coroa 9,75", 30 a 35 estrias', cap: 19500, coroa: 9.75, bola: 0.16, massa: 135, preco: 11500, larg: 160, pn: 40, hd: 42, rel: [3.54, 7.17] },
    { id: 'dana70', nome: 'Dana 70', info: 'Coroa 10,5", 35 estrias', cap: 26000, coroa: 10.5, bola: 0.175, massa: 165, preco: 15000, larg: 165, pn: 42, hd: 44, rel: [3.54, 7.17] },
    { id: 'dana80', nome: 'Dana 80', info: 'Traseiro da F-4000 e da F-350: coroa 11,25", flutuante', so: 'traseiro', cap: 34000, porte: 1700, coroa: 11.25, bola: 0.188, massa: 215, preco: 19000, larg: 174, pn: 42, hd: 44, ok: 1, rel: [3.54, 5.38] },
    { id: 'aam925', nome: 'AAM 9,25" rígido', info: 'Dianteiro da Ram 2500, cruzeta 1555', so: 'dianteiro', cap: 20500, porte: 1700, coroa: 9.25, bola: 0.155, massa: 142, preco: 12500, larg: 174, pn: 37, hd: 40, rel: [3.42, 4.56] },
    { id: 'aam115', nome: 'AAM 11,5"', info: 'Traseiro da Ram 2500: coroa enorme, 30 estrias', so: 'traseiro', cap: 32000, porte: 1700, coroa: 11.5, bola: 0.184, massa: 178, preco: 15500, larg: 174, pn: 40, rel: [3.42, 4.56] },
    { id: 'carraro', nome: 'Carraro da Daily 4x4', info: 'Flutuante, feito para sete toneladas', cap: 27000, porte: 1700, coroa: 10.6, bola: 0.172, massa: 168, preco: 24000, larg: 172, pn: 38.5, hd: 40, rel: [4.88, 4.88] },
    { id: 'portal', nome: 'Pórtico (Unimog 404)', info: 'Eixo acima da roda: 13 cm a mais de vão', cap: 17500, coroa: 9.0, bola: 0.14, sobe: 0.13, massa: 180, preco: 32000, larg: 163, corte: 0, pn: 40, rel: [7.17, 7.17] },
    { id: 'portalv', nome: 'Pórtico do Volvo C303', info: 'Eixo acima da roda e leve: o preferido de quem monta protótipo', cap: 15500, coroa: 8.2, bola: 0.142, sobe: 0.085, massa: 142, preco: 38000, larg: 154, corte: 0, pn: 40, hd: 42, rel: [5.99, 7.1] },
    // caminhão
    { id: 'portal406', cam: 1, nome: 'Pórtico do Unimog 406', info: 'Redução no cubo da roda, com cardã dentro do tubo', cap: 30000, coroa: 9.5, bola: 0.155, sobe: 0.105, massa: 230, preco: 42000, larg: 156, corte: 0, pn: 44, rel: [6.53, 6.53] },
    { id: 'portal435', cam: 1, nome: 'Pórtico do Unimog 435', info: 'U1300L: cubo redutor largo, o eixo que manda nas expedições', cap: 42000, coroa: 11, bola: 0.16, sobe: 0.11, massa: 305, preco: 64000, larg: 186, corte: 0, pn: 48, rel: [6.06, 6.53] },
    { id: 'eal3', cam: 1, nome: 'Mercedes AL3', info: 'Dianteiro do LA-1113, flutuante', so: 'dianteiro', cap: 33000, coroa: 13, bola: 0.198, massa: 350, preco: 19000, larg: 180, corte: 0, pn: 46, rel: [4.88, 5.71] },
    { id: 'ehl4', cam: 1, nome: 'Mercedes HL4', info: 'Traseiro do LA-1113: coroa de caminhão, bola grande que raspa', so: 'traseiro', cap: 40000, coroa: 14, bola: 0.2, massa: 390, preco: 21000, larg: 178, corte: 0, pn: 46, rel: [4.88, 5.71] },
    { id: 'ee15', cam: 1, nome: 'Engesa pesado', info: 'EE-15: carcaça de blindado, feita no Brasil', cap: 40000, coroa: 12.5, bola: 0.174, massa: 330, preco: 28000, larg: 176, corte: 0, pn: 46, rel: [5.57, 6.14] },
    { id: 'magirus', cam: 1, nome: 'Magirus com redução no cubo', info: '110-17: a força só cresce dentro da roda, então semieixo e cardã trabalham folgados', cap: 90000, coroa: 11.5, bola: 0.168, massa: 360, preco: 46000, larg: 190, corte: 0, pn: 62, rel: [6.17, 7.17] },
    { id: 'lmtv', cam: 1, nome: 'Rockwell do LMTV', info: 'Redução no cubo e bola pequena: 47 cm de vão livre', cap: 62000, coroa: 11, bola: 0.128, massa: 340, preco: 58000, larg: 192, corte: 0, pn: 50, rel: [7.8, 7.8] },
    { id: 'tat805', tubo: 1, nome: 'Pórtico do Tatra 805', info: 'Preso no tubo central, com o eixo acima da roda', cap: 21000, coroa: 8.6, bola: 0.16, sobe: 0.09, massa: 165, preco: 42000, larg: 158, corte: 0, pn: 40, rel: [7.17, 7.17] },
    { id: 'tat813', tubo: 1, cam: 1, nome: 'Semieixos oscilantes do Tatra 813', info: 'Cada roda sobe e desce sozinha, presa no tubo central. São dois eixos deste em cada ponta', cap: 98000, coroa: 13, bola: 0.25, massa: 620, preco: 98000, larg: 196, corte: 0, pn: 54, rel: [7.8, 7.8] },
    { id: 'oshk', cam: 1, nome: 'Eixo tandem do HEMTT', info: 'Eixos rígidos de 13 toneladas o par: na frente os dois esterçam, atrás balançam juntos', cap: 120000, coroa: 15, bola: 0.255, massa: 760, preco: 112000, larg: 200, corte: 0, pn: 54, rel: [5.57, 5.57] },
  ],
  relacao: [3.08, 3.42, 3.5, 3.54, 3.69, 3.7, 3.73, 3.92, 4.09, 4.11, 4.27, 4.56, 4.64, 4.78, 4.88, 5.13, 5.29, 5.38, 5.57, 5.71, 5.86, 5.99, 6.06, 6.14, 6.17, 6.53, 7.1, 7.17, 7.8].map(r => ({ id: r, cam: [5.57, 6.06, 6.14, 6.53, 7.8].includes(r) ? 1 : 0, nome: r.toFixed(2).replace('.', ',') + ':1', info: r < 4 ? 'Longa: mais final, menos força' : r < 4.95 ? 'Média' : 'Curta: mais força, menos final', preco: 1600 })),
  semieixo: [
    { id: 'se0', nome: 'Original', info: 'Aço comum, de fábrica', preco: 0 },
    { id: 'se1', nome: 'Cromo-moly 4340', info: 'Forjado, com cruzeta reforçada: aguenta pneu maior', preco: 6800 },
  ],
  bloqueio: [
    { id: 'bl0', nome: 'Aberto', info: 'Roda no ar rouba a força da outra', trava: 0, preco: 0 },
    { id: 'bl1', nome: 'Autoblocante (LSD)', info: 'Passa parte da força para a roda firme', trava: 0.35, preco: 2400 },
    { id: 'bl2', nome: 'Bloqueio a ar (ARB)', info: 'Liga no botão: trava 100%', trava: 1, liga: 1, massa: 4, preco: 5800 },
    { id: 'bl5', nome: 'Eletrônico (E-Locker)', info: 'Liga no botão: trava 100%', trava: 1, liga: 1, massa: 3, preco: 5200 },
    { id: 'bl3', nome: 'Locker mecânico', info: 'Trava sozinho; puxa na curva', trava: 0.85, preco: 4200 },
    { id: 'bl6', nome: 'Selectraction', info: 'Gurgel e Fusca Baja: uma alavanca freia a roda que patina e a força vai para a outra', trava: 0.72, liga: 1, tras: 1, preco: 900 },
    { id: 'bl7', cam: 1, nome: 'Bloqueio do Unimog', info: 'De fábrica nos pórticos: liga no botão e trava 100%', trava: 1, liga: 1, massa: 6, preco: 9500 },
    { id: 'bl8', nome: 'Bloqueio a vácuo do C303', info: 'De fábrica no pórtico do Volvo: liga no botão e trava 100%', trava: 1, liga: 1, massa: 3, preco: 5400 },
    { id: 'bl10', nome: 'Bloqueio hidráulico da Mercedes', info: 'De fábrica no Classe G: uma alavanquinha para cada eixo, 100% travado', trava: 1, liga: 1, massa: 3, preco: 5600 },
    { id: 'bl9', nome: 'Bloqueio JPX por alavanca', info: 'De fábrica no Montez: um cabo trava o diferencial em 100%', trava: 1, liga: 1, massa: 2, preco: 2900 },
    { id: 'bl4', nome: 'Soldado', info: 'Barato e bruto: 100% travado, sempre', trava: 1, preco: 350 },
  ],
  pneu: PNEUS,
  rodas: [
    { id: 'ro0', nome: 'De fábrica', info: 'A roda original do jipe', preco: 0 },
    { id: 'ro1', nome: 'Aço reforçado', info: 'Barata e bruta: amassa, mas não trinca', massa: 1, preco: 1400 },
    { id: 'ro2', nome: 'Liga leve', info: 'Tira peso da roda: arranca melhor', massa: -2, liga: 6, preco: 3200 },
    { id: 'ro3', nome: 'Beadlock', info: 'Anel que trava o pneu: roda com 6 a 12 libras e agarra mais murcho. Nunca destalona', massa: 5, bead: 1, preco: 7800 },
    { id: 'ro4', nome: 'Calota cromada', info: 'A roda de fábrica com calota de época, polida. Só em carro com mais de 30 anos', massa: 0.6, crom: 1, preco: 950 },
  ],
  compressor: [
    { id: 'co0', nome: 'Sem compressor', info: 'Enche o pneu na bombinha', preco: 0 },
    { id: 'co1', nome: 'Compressor a bordo', info: 'Enche e murcha em menos da metade do tempo', massa: 6, preco: 1900 },
  ],
  altura: [
    { id: 'al0', nome: 'Altura original', info: '', sobe: 0, preco: 0 },
    { id: 'al2', nome: 'Lift de 2"', info: 'Algema e coxim', sobe: 2, preco: 1500, massa: 6 },
    { id: 'al4', nome: 'Lift de 4"', info: 'Feixe novo', sobe: 4, preco: 4200, massa: 14 },
    { id: 'al6', nome: 'Lift de 6"', info: 'Alto: tomba mais fácil', sobe: 6, preco: 7800, massa: 22 },
  ],
  amortecedor: [
    { id: 'am0', nome: 'Original', info: 'Curso curto', curso: 0.34, amort: 1, preco: 0 },
    { id: 'am1', nome: 'Pressurizado a gás', info: 'Segura melhor as pancadas', curso: 0.38, amort: 1.3, preco: 2200 },
    { id: 'am2', nome: 'Longo curso', info: 'Roda sempre no chão', curso: 0.5, amort: 1.25, preco: 5400 },
    { id: 'am3', nome: 'Coilover com bypass', info: 'Curso enorme, com braços 4-link', curso: 0.58, amort: 1.45, massa: 26, preco: 16500 },
  ],
  guincho: [
    { id: 'gu0', nome: 'Sem guincho', info: 'Só na coragem', forca: 0, preco: 0 },
    { id: 'gu1', nome: '8.000 lb', tipo: 'e', info: 'Baixinho e simples: dá conta de jipe leve', forca: 16500, vel: 0.55, massa: 32, preco: 0 },
    { id: 'gu4', nome: '9.500 lb', tipo: 'e', info: 'Elétrico com corda sintética, o mais comum na trilha', forca: 22500, vel: 0.58, massa: 37, preco: 2600 },
    { id: 'gu2', nome: '12.000 lb', tipo: 'e', info: 'Alumínio aletado: tira até caminhonete', forca: 30000, vel: 0.6, massa: 42, preco: 4500 },
    { id: 'gu3', nome: '15.000 lb rápido', tipo: 'e', info: 'De competição, em pé, com dois motores: forte e ligeiro', forca: 42000, vel: 1.0, massa: 48, preco: 9500 },
    { id: 'gu5', nome: 'Hidráulico', tipo: 'h', info: 'Usa a bomba da direção: força constante', forca: 37000, vel: 0.5, massa: 45, preco: 8200 },
    { id: 'gu6', nome: 'Mecânico (TDF)', tipo: 'm', info: 'Puxado pelo câmbio: o mais forte, e lento', forca: 50000, vel: 0.36, massa: 68, preco: 7400 },
    { id: 'gu10', nome: 'Mecânico de época', tipo: 'm', info: 'De engrenagem à mostra, como nos jipes dos anos 50: puxado pelo câmbio, forte e bem lento. Só em carro com mais de 30 anos', forca: 32000, vel: 0.3, massa: 60, preco: 3600 },
    { id: 'gu7', cam: 1, nome: 'Hidráulico de 18.000 lb', tipo: 'h', info: 'De caminhão, na bomba da direção: não cansa', forca: 80000, vel: 0.42, massa: 95, preco: 24000 },
    { id: 'gu8', cam: 1, nome: 'Elétrico 24 V de 20.000 lb', tipo: 'e', info: 'Dois motores: forte, mas chupa bateria', forca: 89000, vel: 0.36, massa: 78, preco: 19500 },
    { id: 'gu9', cam: 1, nome: 'Mecânico de 30.000 lb (TDF)', tipo: 'm', info: 'Tambor militar puxado pelo câmbio: arranca caminhão do brejo', forca: 133000, vel: 0.28, massa: 150, preco: 29000 },
  ],
  cinta: [
    { id: 'ci0', nome: 'Sem cinta', info: 'O cabo morde a casca: mais 5 s por árvore', preco: 0 },
    { id: 'ci1', nome: 'Cinta protetora de árvore', info: 'Abraça o tronco sem ferir, sem penalidade', massa: 1, preco: 220 },
  ],
  patesca: [
    { id: 'pt0', nome: 'Sem patesca', info: 'Cabo em linha simples', preco: 0 },
    { id: 'pt1', nome: 'Patesca (polia)', info: 'Dobra a força do guincho pela metade da velocidade', massa: 4, preco: 480 },
  ],
  prancha: [
    { id: 'pa0', nome: 'Sem prancha', info: '', preco: 0 },
    { id: 'pa1', nome: 'Quatro pranchas', info: 'Uma na frente de cada roda atolada: devolvem a tração', massa: 16, preco: 1450 },
  ],
  hilift: [
    { id: 'hi0', nome: 'Macaco comum', info: 'Não ergue jipe atolado', preco: 0 },
    { id: 'hi1', nome: 'Macaco Hi-Lift', info: 'Ergue o jipe para calçar as rodas com pedra. Agiliza o reparo de pneu', massa: 14, preco: 950 },
  ],
  bateria: [
    { id: 'bt0', nome: 'Bateria original', info: 'Uma só: o guincho elétrico esgota rápido', carga: 1, preco: 0 },
    { id: 'bt1', nome: 'Bateria dupla', info: 'Uma para o motor, outra para o guincho', carga: 2.2, massa: 19, preco: 1500 },
  ],
  vedacao: [
    { id: 'vd0', nome: 'Sem vedação', info: 'Distribuidor molhado para o motor', preco: 0 },
    { id: 'vd1', nome: 'Distribuidor vedado', info: 'Graxa, capa e cabos de silicone', preco: 180 },
  ],
  snorkel: [
    { id: 'sn0', nome: 'Admissão original', info: 'Motor bebe água cedo', boca: 0, preco: 0 },
    { id: 'sn1', nome: 'Snorkel', info: 'Admissão na altura do teto', boca: 0.75, massa: 4, preco: 1200 },
  ],
  assoalho: [
    { id: 'as0', nome: 'Sem proteção', info: 'Chassi agarra na pedra', atrito: 0.6, preco: 0 },
    { id: 'as1', nome: 'Peito de aço', info: 'Desliza na pedra', atrito: 0.32, massa: 38, preco: 1700 },
    { id: 'as3', nome: 'Peito de aço + rockslider', info: 'Protege também a soleira', atrito: 0.25, massa: 64, preco: 3300 },
    { id: 'as2', nome: 'Assoalho liso completo', info: 'Desliza em tudo', atrito: 0.18, massa: 62, preco: 4200 },
  ],
  direcao: [{ id: 'di0', nome: 'Original', info: 'Esterço de fábrica', esterco: 1, preco: 0 }, { id: 'di1', nome: 'Hidráulica total', info: 'Esterça 15% mais, sem barra de direção', esterco: 1.15, massa: 12, preco: 6200 }, { id: 'di2', nome: 'Hidráulica com freio direcional', info: 'Vire tudo, devagar e com o pé no acelerador: a roda de dentro trava e o jipe gira quase no lugar', esterco: 1.15, corta: 1, massa: 15, preco: 9800 }],
  parachoque: [{ id: 'pc0', nome: 'Original', preco: 0 }, { id: 'pc1', nome: 'Aço com gancho', info: 'Quina cortada: sobe degrau melhor', quina: 0.12, massa: 28, preco: 1900 }, { id: 'pc2', nome: 'Tubular', info: 'Leve, com quebra-mato', quina: 0.08, massa: 16, preco: 1400 }, { id: 'pc3', nome: 'Lâmina cromada de época', info: 'Curva, com duas garras de borracha. Só em carro com mais de 30 anos', massa: 4, preco: 1500 }],
  quebra: [{ id: 'qm0', nome: 'Sem quebra-mato', preco: 0 }, { id: 'qm1', nome: 'De tubo preto', info: 'Arco na frente da grade, preso no para-choque: segura galho e batida leve', massa: 13, preco: 750 }, { id: 'qm2', nome: 'De tubo cromado', info: 'O mesmo arco, polido', massa: 13, preco: 1150 }],
  faixaP: [{ id: 'fb0', nome: 'Toda preta', preco: 0 }, { id: 'fb1', nome: 'Faixa branca', info: 'Aro branco na lateral, em qualquer pneu. O barro esconde, lavou aparece', preco: 420 }],
  retro: [{ id: 're0', nome: 'De fábrica', preco: 0 }, { id: 're1', nome: 'Redondo cromado', info: 'O par, no braço fino', preco: 280 }],
  volante: [{ id: 'vo0', nome: 'De fábrica', preco: 0 }, { id: 'vo1', nome: 'Fino com aro de buzina', info: 'Grande, marfim, com o anel cromado no meio', preco: 380 }, { id: 'vo2', nome: 'De madeira', info: 'Três raios de alumínio furado', preco: 560 }],
  banco: [{ id: 'bc0', nome: 'De fábrica', preco: 0 }, { id: 'bc1', nome: 'Tecido xadrez', info: 'Na frente e atrás', preco: 480 }, { id: 'bc2', nome: 'Couro caramelo', info: 'Em gomos, costurado à mão', preco: 980 }],
  adesivo: [{ id: 'ad0', nome: 'Vidro limpo', preco: 0 }, { id: 'ad1', nome: 'Adesivos antigos', info: 'De rali, posto e jipe clube, no para-brisa e no vidro de trás. Em qualquer carro com para-brisa', preco: 60 }],
  teto: [{ id: 'te0', nome: 'De fábrica', preco: 0 }, { id: 'te1', nome: 'Sem capota', info: 'Só o santantônio', massa: -25, preco: 0 }, { id: 'te2', nome: 'Capota de lona', massa: 8, preco: 900 }, { id: 'te3', nome: 'Teto rígido', massa: 45, preco: 2800 }],
  luz: [{ id: 'lu0', nome: 'Farol original', forca: 1, preco: 0 }, { id: 'lu1', nome: 'Farol de milha', info: 'Dois faróis no para-choque', forca: 2, preco: 700 }, { id: 'lu3', nome: 'Milha amarelo de época', info: 'Par redondo e cromado, de lente amarela, em qualquer carro', forca: 1.8, preco: 650 }, { id: 'lu2', nome: 'Barra de LED', info: 'Noite vira dia', forca: 3.6, preco: 1500 }],
  frente: [{ id: 'fr0', nome: 'Farol quadrado', info: 'Bandeirante de 1990 em diante', preco: 0 }, { id: 'fr1', nome: 'Farol redondo', info: 'Bandeirante mais antiga, grade com o nome', preco: 1200 }],
  bagageiro: [{ id: 'ba0', nome: 'Sem bagageiro', preco: 0 }, { id: 'ba2', nome: 'Bagageiro de teto', info: 'Precisa de teto rígido', massa: 30, preco: 1600 }, { id: 'ba3', nome: 'Bagageiro de ripas', info: 'Madeira envernizada, com mala de couro e lona amarrada. Precisa de teto rígido', massa: 34, preco: 1300 }],
  galao: [{ id: 'gl0', nome: 'Sem galão', preco: 0 }, { id: 'gl1', nome: 'Galão de 20 litros', info: 'De chapa, no suporte da lateral, como nos antigos. Só em carro com mais de 30 anos', massa: 9, preco: 380 }],
};
export const CORES = ['#5d6b3a', '#c9c3ae', '#d8842a', '#a5281e', '#2f6f8f', '#e0b52c', '#f0eee6', '#1f2422', '#4a7a4a', '#6d3b2a', '#7d8a92', '#c65a8a', '#d9ae4a', '#c4a878', '#4b4947'];
export const NOMES_COR = ['verde oliva', 'areia', 'laranja', 'vermelho', 'azul', 'amarelo', 'branco', 'preto', 'verde', 'marrom', 'cinza', 'rosa', 'mostarda', 'bege', 'grafite'];

// Como a oficina organiza as peças. campo = nome dentro da montagem; lista = onde buscar no catálogo.
export const GRUPOS = [
  { nome: 'Motor', campos: [['motor', 'Motor'], ['preparo', 'Comando e cabeçote'], ['bicos', 'Bicos e combustível'], ['bomba', 'Bomba injetora e módulo'], ['escape', 'Escapamento'], ['pedal', 'Acelerador'], ['miolo', 'Pistão e biela'], ['radiador', 'Radiador']] },
  { nome: 'Turbo', campos: [['turbo', 'Turbina'], ['intercooler', 'Intercooler']] },
  { nome: 'Câmbio', campos: [['cambio', 'Câmbio'], ['embreagem', 'Embreagem'], ['caixa', 'Caixa de transferência']] },
  { nome: 'Diferencial', campos: [['dianteiro', 'Eixo dianteiro', 'eixo'], ['traseiro', 'Eixo traseiro', 'eixo'], ['relacao', 'Coroa e pinhão'], ['semieixo', 'Semieixos'], ['bloqD', 'Bloqueio dianteiro', 'bloqueio'], ['bloqT', 'Bloqueio traseiro', 'bloqueio']] },
  { nome: 'Rodas e suspensão', campos: [['pneu', 'Pneu'], ['rodas', 'Roda'], ['faixaP', 'Faixa do pneu', 'faixaP', 'antigo'], ['compressor', 'Compressor'], ['altura', 'Altura'], ['amortecedor', 'Amortecedor'], ['direcao', 'Direção']] },
  { nome: 'Auto-resgate', campos: [['guincho', 'Guincho dianteiro'], ['guinchoT', 'Guincho traseiro', 'guincho'], ['cinta', 'Cinta de árvore'], ['patesca', 'Patesca'], ['bateria', 'Bateria'], ['prancha', 'Pranchas'], ['hilift', 'Macaco']] },
  { nome: 'Trilha', campos: [['snorkel', 'Snorkel'], ['vedacao', 'Ignição'], ['assoalho', 'Proteção de assoalho'], ['parachoque', 'Para-choque'], ['quebra', 'Quebra-mato', 'quebra', 'antigo'], ['luz', 'Luz']] },
  { nome: 'Visual', campos: [['teto', 'Teto'], ['bagageiro', 'Bagageiro'], ['galao', 'Galão', 'galao', 'antigo'], ['retro', 'Retrovisor', 'retro', 'antigo'], ['volante', 'Volante', 'volante', 'antigo'], ['banco', 'Bancos', 'banco', 'antigo'], ['adesivo', 'Adesivos'], ['frente', 'Frente', 'frente', 'bandeirante']] },
];
const LISTA = {}; for (const g of GRUPOS) for (const [c, , l] of g.campos) LISTA[c] = l || c;
// campo que só existe em alguns carros: uma carroceria, ou jipe e caminhonete com mais de 30 anos
export const temCampo = (c, j) => !c[3] || (c[3] === 'antigo' ? !!ANO[j.id] && !j.cam : c[3] === j.carroceria || (c[3] === 'bandeirante' && j.carroceria === 'bandpic'));
export const nomeLista = campo => LISTA[campo]; // eixo da frente e de trás saem da mesma prateleira
export const camposDe = lista => Object.keys(LISTA).filter(c => LISTA[c] === lista);
export const listaDe = campo => PECAS[LISTA[campo]];
export const peca = (campo, id) => { const l = listaDe(campo); return l.find(p => p.id === id) || l[0]; };

export function montagemOriginal(j) {
  const m = {}; for (const c in LISTA) m[c] = listaDe(c)[0].id;
  return { ...m, v: 7, guincho: 'gu1', bloqD: 'bl0', bloqT: 'bl0', ...j.orig, marchas: null, reduzida: null, pressao: 0.7, mola: 1, cor: j.cor, corRoda: j.corRoda || '#d9d0b4', faixa: j.faixa || 'fx0', corF: j.corF || '#e9e4d2' };
}
// Conserta montagem salva: peça que sumiu do catálogo volta para a original
export function acerta(j, m) {
  const o = montagemOriginal(j), r = { ...o, ...(m || {}) };
  // montagem salva antes da versão 3: quem estava com o visual de fábrica ganha o novo de fábrica
  if (m && !m.v) { if (({ cinquentao: '#5d6b3a', bandeira: '#c9c3ae #4a7a4a', samuca: '#d8842a' }[j.id] || '').includes(m.cor)) r.cor = o.cor; if (['#d9d0b4', '#e4e2d8', '#dfe0dc'].includes(m.corRoda)) r.corRoda = o.corRoda; r.frente = o.frente; }
  if (j.id === 'f1000' && m && !(m.v >= 7) && r.faixa === 'fx0') { r.faixa = o.faixa; r.corF = o.corF; if (r.corRoda === '#a6aaab') r.corRoda = o.corRoda; } // a F-1000 ganhou a faixa da Super Série
  if (PNEU_ANTIGO[r.pneu]) r.pneu = PNEU_ANTIGO[r.pneu];
  if (r.relacao === 4.89) r.relacao = 4.88;
  for (const c in LISTA) if (!listaDe(c).some(p => p.id === r[c])) r[c] = o[c];
  const antes = r.cambio, cx = r.caixa; repara(j, r, o); r.v = 7; if (r.cambio !== antes) r.marchas = null; if (r.caixa !== cx) r.reduzida = null;
  const n = peca('cambio', r.cambio).m.length; if (!Array.isArray(r.marchas) || r.marchas.length !== n || !r.marchas.every(v => v >= 0.5 && v <= 9)) r.marchas = null;
  if (!(r.reduzida >= 1.2 && r.reduzida <= 7)) r.reduzida = null; r.pressao = lim(+r.pressao || 0.7, 0.2, 2.4); r.mola = lim(+r.mola || 1, 0.75, 1.35);
  // até a versão 5 o kit somava com o turbo de fábrica; agora entra no lugar dele, então sobe a pressão para ninguém perder força
  const fab = peca('motor', r.motor).fab, bar = peca('turbo', r.turbo).bar; if (m && !(m.v >= 6) && fab && bar) r.pressao = Math.max(r.pressao, Math.min(bar, fab.bar + 0.3));
  return r;
}

// "Sem peça" muda de nome conforme o motor: quem já é turbo de fábrica não aparece como aspirado
const v1 = v => v.toFixed(1).replace('.', ',');
export function vista(campo, p, motor, auto) {
  const f = peca('motor', motor).fab;
  if (campo === 'turbo' && !p.bar && f) return { ...p, nome: f.bi ? 'Biturbo de fábrica' : 'Turbina de fábrica', info: `Já vem no motor: ${v1(f.bar)} bar, cheia a ${f.b.toLocaleString('pt-BR')} rpm` };
  if (campo === 'embreagem' && p.id === 'emb0' && auto) return { ...p, nome: 'Conversor de torque', info: 'Vem com o câmbio automático: não frita e multiplica a força na arrancada' };
  if (campo === 'intercooler' && p.id === 'ic0' && f?.ic) return { ...p, nome: 'Intercooler de fábrica', info: 'Já vem com o motor turbo' };
  return p;
}
// Pressão que a turbina escolhida dá em cada rotação. A de fábrica (fab) começa a encher em a e está cheia em b
const enche = (bar, a, b) => n => bar * suave(a, b, n);
// Curva do motor: torque em kgfm para cada rotação, já com preparo, turbo e limite de combustível.
// Aspirado: sobe aos poucos até rT. Turbo de fábrica: fraco sem pressão, enche cedo e segura o torque cheio de rT até pl.
// Depois disso a potência ainda cresce, cada vez menos, e chega no número da ficha exatamente em rCv.
export function curva(m) {
  const M = peca('motor', m.motor), tb = peca('turbo', m.turbo), pr = peca('preparo', m.preparo), bc = peca('bicos', m.bicos), ic = m.intercooler === 'ic1', bo = peca('bomba', m.bomba), livre = m.escape === 'es1' ? 1.03 : 1, F = M.fab;
  const rCv = M.rCv * (pr.giro || 1), corte = M.corte * (pr.giro || 1), fim = M.pl || M.rT, cvM = M.cv * (pr.giro || 1), cvF = M.kgfm * fim / 716.2, k = M.kgfm / 716.2 * (rCv - fim) / (cvM - cvF);
  const rende = ic ? 0.78 : F?.ic ? 0.74 : 0.66, rendeF = F?.ic ? 0.74 : 0.66, pFab = F ? enche(F.bar, F.a, F.b) : () => 0;
  const kit = tb.bar ? Math.min(m.pressao, tb.bar) : 0, pressao = kit ? tb.bi ? (p => n => p[0](n) + p[1](n))([enche(kit * 0.68, tb.a * corte, tb.b * corte), enche(kit * 0.32, tb.b * corte, tb.c * corte)]) : enche(kit, tb.a * corte, tb.b * corte) : pFab, bar = kit || F?.bar || 0;
  const original = n => {
    if (n > fim) return 716.2 * (cvM - (cvM - cvF) * Math.abs(1 - (n - fim) / (rCv - fim)) ** k) / n;
    if (n >= M.rT) return M.kgfm; const x = ((M.rT - n) / M.rT) ** 1.7;
    return F ? M.kgfm * (1 - 0.25 * x) * (1 + pFab(n) * rendeF) / (1 + F.bar * rendeF) : M.kgfm * (1 - (M.comb === 'd' ? 0.42 : 0.5) * x);
  };
  const teto = n => 716.2 * M.cv * bc.vaz * (bo.vaz || 1) / Math.max(n, M.rT * 0.9), folego = n => kit && tb.ar ? 716.2 * tb.ar / n : Infinity; // combustível disponível, e o ar que cabe nas turbinas
  const T = n => {
    if (n >= corte * 1.03) return 0;
    const f = suave(M.rT * 0.6, rCv, n); let t = original(n) * (pr.baixo + (pr.pico - pr.baixo) * f) * (bo.baixo + (bo.forca - bo.baixo) * f) * livre; if (kit && !F) t *= 0.97; // contrapressão da turbina
    t *= (1 + pressao(n) * rende) / (1 + pFab(n) * rendeF); // no motor que já é turbo, a turbina nova entra no lugar da antiga
    t = Math.min(t, teto(n), folego(n)); if (n > corte) t *= Math.max(0, 1 - (n - corte) / (corte * 0.03));
    return Math.max(0, t);
  };
  let cv = 0, rcv = 0, kg = 0, rkg = 0, falta = false;
  for (let n = M.lenta; n <= corte; n += 25) { const t = T(n), c = t * n / 716.2; if (c > cv + 1e-6) { cv = c; rcv = n; } if (t > kg + 1e-6) { kg = t; rkg = n; } if (t >= teto(n) - 1e-6) falta = true; }
  let acorda = 0; if (bar) { acorda = M.lenta; while (T(acorda) < kg * 0.85) acorda += 25; acorda = Math.min(acorda, rkg * 0.85); } // giro em que a turbina já empurra: é onde o piloto segura a embreagem
  return { T, pressao, acorda, M, rCvRef: rCv, corte, lenta: M.lenta, cv, rcv, kgfm: kg, rkg, falta, bar, kit, bi: !!(kit ? tb.bi : F?.bi), curta: !!(kit && tb.ar && cv >= tb.ar * 0.985), fraca: !!(kit && F && kit * rende <= F.bar * rendeF), limite: M.kgfm * peca('miolo', m.miolo).forca };
}

// Gaiola é leve e forte de motor, mas tudo fica exposto e no limite: quanto sobra de resistência na suspensão, nos eixos e no radiador do bico
const FRAGIL = { susp: 0.25, eixo: 0.3, bico: 0.3 };
// Junta base + montagem em tudo que a física e a oficina precisam
export function monta(j, mt) {
  const m = acerta(j, mt), o = montagemOriginal(j), P = c => peca(c, m[c]), O = c => peca(c, o[c]), cv = curva(m);
  let massa = j.massa; for (const c in LISTA) if (c !== 'relacao') massa += ((P(c).massa || 0) - (O(c).massa || 0)) * (c === 'pneu' || c === 'rodas' ? 5 : 1);
  const adapta = confere(j, m).filter(a => a.n === 1); for (const a of adapta) massa += a.kg || 0; // coxim, flange e suporte também pesam
  const pn0 = P('pneu'), pn = { ...pn0, massa: pn0.massa + (P('rodas').massa || 0) }, raio = pol(pn.d) / 2, sobe = pol(P('altura').sobe), ed = P('dianteiro'), et = P('traseiro'), portal = Math.min(ed.sobe || 0, et.sobe || 0), portal0 = Math.min(O('dianteiro').sobe || 0, O('traseiro').sobe || 0);
  const ifs = !!ed.ifs, alto = ifs ? 0.03 + sobe - (P('altura').sobe > 3 ? 0.064 : 0) : 0; // independente: a bola anda com o chassi, e o kit de 4" rebaixa um pouco
  const altoT = et.ifs ? 0.03 + sobe - (P('altura').sobe > 3 ? 0.064 : 0) : 0;
  const dy = raio - pol(O('pneu').d) / 2 + sobe + portal - portal0, r0 = pol(O('pneu').d) / 2; // quanto a carroceria subiu
  const cx = P('cambio'), ct = P('caixa'), marchas = m.marchas || cx.m, baixa = ct.tras ? 1 : m.reduzida || ct.baixa, rel = +m.relacao, irs = !!et.ifs, amo = P('amortecedor'), em = P('embreagem');
  const segEmb = cx.auto ? cx.seg * 1.25 : Math.max(em.seg || 0, O('motor').kgfm * 1.35), avisos = [], sn = P('snorkel');
  const final = (n, tr) => cv.corte / 60 * 2 * Math.PI / (n * tr * rel) * raio * 3.6;
  let finalReal = 0; for (const k of marchas) for (let v = 2; v < 80; v += 0.5) { const n = v / raio * k * ct.alta * rel * 60 / 2 / Math.PI; if (n < cv.lenta || n > cv.corte) continue; if (cv.T(n) * 9.81 * k * ct.alta * rel * 0.85 / raio > massa * 9.81 * 0.016 + 1.15 * v * v) finalReal = Math.max(finalReal, v * 3.6); }
  if (cv.kgfm > cv.limite) avisos.push(['miolo', `Motor passa do limite do miolo (${cv.limite.toFixed(0)} kgfm): vai estourar junta.`]);
  if (cv.kgfm > segEmb) avisos.push(['embreagem', `Embreagem segura ${segEmb.toFixed(0)} kgfm: vai patinar.`]);
  if (cv.kgfm > cx.seg) avisos.push(['cambio', `Câmbio aguenta ${cx.seg} kgfm: risco de quebrar.`]);
  if (cv.fraca) avisos.push(['turbo', `Este motor já trabalha com ${v1(cv.M.fab.bar)} bar de fábrica: com ${v1(cv.kit)} bar nesta turbina ele perde força.`]);
  if (cv.curta) avisos.push(['turbo', `Este motor já pede mais ar do que o conjunto passa: ele amarra em ${Math.round(cv.cv)} cv. Para mais que isso, só a turbina grande.`]);
  if (cv.kit && cv.falta) avisos.push(['bicos', 'Falta combustível para a pressão do turbo: bico de maior vazão libera mais.']);
  if (ct.seg < cv.kgfm * 9.81 * marchas[0] * 1.02) avisos.push(['caixa', 'Caixa de transferência no limite com essa primeira marcha.']);
  // gases do escape: diesel aberto esquenta, turbina e intercooler dão ar e esfriam
  const egt = cv.M.comb !== 'd' ? 0 : 1 + P('bomba').calor - (cv.kit && m.bomba === 'bo1' ? 0.13 : 0) - (m.intercooler === 'ic1' ? 0.1 : 0) - (P('escape').solto ? 0.05 : 0);
  if (egt > 1.12) avisos.push(['bomba', 'Escape muito quente com o pé embaixo: turbina e intercooler dão ar para queimar esse diesel.']);
  // quanto cada eixo aguenta de pneu (tabela de limites) e que relação esse pneu pede
  const gigante = j.gaiola && pn.d > j.pneuMax + 0.6 && pn.d <= j.monstro + 0.1; // a obra do pneu gigante na gaiola já vem com semieixo de 40 estrias: fica tão frágil quanto era com o pneu 40
  const forte = e => gigante ? pn.d : m.semieixo === 'se1' && e.hd ? e.hd : e.pn, capDe = e => gigante ? e.cap * 1.24 * (pn.d / 40) ** 3 : e.cap * (1 + (forte(e) - e.pn) * 0.12) * Math.min(1, (forte(e) + 0.6) / pn.d) ** 2;
  for (const [c, e] of [['dianteiro', ed], ['traseiro', et]]) if (pn.d > forte(e) + 0.6) avisos.push([c, `${e.nome} ${c} vai bem até pneu de ${forte(e)}": com ${Math.round(pn.d)}" quebra semieixo.` + (e.hd && forte(e) < e.hd ? ' Cromo-moly ajuda.' : '')]);
  const pede = +o.relacao * (pn.d - 0.6) / j.semRel * Math.sqrt(O('motor').kgfm / Math.max(cv.kgfm, 1)); if (pn.d > O('pneu').d && rel < pede - 0.06) { const boa = PECAS.relacao.find(q => q.id >= pede - 0.06); avisos.push(['relacao', `Pneu de ${Math.round(pn.d)}" pede relação mais curta${boa ? ', ' + boa.nome + ' ou perto disso' : ''}: o motor vai ficar amarrado.`]); }
  // torque que chega em cada eixo na primeira reduzida, limitado pelo que o pneu agarra
  const trator = cv.kgfm * 9.81 * marchas[0] * baixa * rel * 0.85, agarra = massa * 9.81 * 0.95 * raio;
  for (const [c, e] of [['dianteiro', ed], ['traseiro', et]]) if (Math.min(trator, agarra) * 0.75 > capDe(e) * 0.62 && !(m[c] === o[c] && m.pneu === o.pneu && m.motor === o.motor && m.turbo === 'tb0') && !avisos.some(a => a[0] === c)) avisos.push([c, `Eixo ${c} fraco para esse pneu e essa força: pé leve na pedra.`]);
  return {
    ...j, r0, cg: 0.76 + (j.raio0 - 0.39) + dy * 0.9 + (j.alto || 0), bitola: (portal && !portal0 ? Math.max(j.bitola, 1.63) : j.bitola) + (pn.larg - O('pneu').larg) * 0.9, m, massa: Math.round(massa), raio, dy, boca: j.boca + dy + sn.boca, esterco: P('direcao').esterco * (j.esterco || 1), bead: !!P('rodas').bead, compressor: m.compressor === 'co1', roda: P('rodas').id === 'ro0' ? j.roda : P('rodas').crom ? { ...j.roda, cromada: 1 } : { ...j.roda, des: undefined, calota: undefined, liga: P('rodas').liga, bead: P('rodas').bead, janelas: 8, tam: [0.075, 0.13] }, molas: m.amortecedor === 'am3' ? 'heli' : j.molas, livreEixo: raio + portal - Math.max(ed.bola - alto, et.bola - altoT), ifs, irs, alto, corta: P('direcao').corta, livre: j.livre + dy,
    mola: j.mola * m.mola * (0.5 + 0.5 * massa / j.massa) * (P('altura').sobe > 3 ? 0.94 : 1), curso: amo.curso, cursoD: ifs ? 0.13 + amo.curso * 0.38 : amo.curso, cursoT: irs ? 0.15 + amo.curso * 0.4 : amo.curso, barra: ifs ? 9000 : 0, amort: amo.amort, aguenta: amo.amort ** 1.4 * amo.curso / 0.34 * (j.gaiola ? FRAGIL.susp : 1), seco: !!cv.M.seco, aguentaFrente: j.gaiola ? FRAGIL.bico : j.radAtras ? 4 : P('parachoque').quina ? 2.5 : m.quebra !== 'qm0' ? 1.6 : 1, curva: cv, marchas, auto: cx.auto, so2: ct.tras, re: cx.re, alta: ct.alta, baixa, rel,
    capD: capDe(ed) * (j.gaiola ? FRAGIL.eixo : 1), capT: capDe(et) * (j.gaiola ? FRAGIL.eixo : 1), bolaBD: ed.bola, bolaBT: et.bola, bolaD: ed.bola - (ed.sobe || 0), bolaT: et.bola - (et.sobe || 0), blD: P('bloqD'), blT: P('bloqT'), pn: m.faixaP === 'fb1' ? { ...pn, fb: 1 } : pn, segEmb, segCambio: cx.seg, segCaixa: ct.seg, frio: P('radiador').frio, ic: m.intercooler === 'ic1',
    guincho: P('guincho'), guinchoT: P('guinchoT'), guinchado: !!(P('guincho').forca || P('guinchoT').forca), atrito: P('assoalho').atrito, quina: P('parachoque').quina || 0, egt, fumaca: m.bomba === 'bo1' ? 1 : m.bomba === 'bo3' ? 0.35 : 0, turboRapido: P('escape').solto ? 1.6 : 1, pedal: P('pedal').rapido ? 3.2 : 1.1, carga: P('bateria').carga, cinta: m.cinta === 'ci1', patesca: m.patesca === 'pt1', prancha: m.prancha === 'pa1', hilift: m.hilift === 'hi1', distribuidor: cv.M.carb && m.vedacao === 'vd0' ? j.boca + dy - 0.2 : 0, luz: P('luz').forca, avisos, adapta,
    numeros: { cv: cv.cv, kgfm: cv.kgfm, massa, crawl: marchas[0] * baixa * rel, final: finalReal, vel: marchas.map(k => [final(k, ct.alta), final(k, baixa)]), forca: trator / raio / 9.81, livre: raio + portal - Math.max(ed.bola - alto, et.bola - altoT) },
  };
}
export const preco = (campo, id) => peca(campo, id).preco;
