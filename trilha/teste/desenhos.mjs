// Todo motor da lista tem o seu desenho, e nenhum desenho sobra sem motor.
import fs from 'fs';
import { listaDe } from '../js/pecas.js';
const t = fs.readFileSync(new URL('../js/motores3d.js', import.meta.url), 'utf8'), F = t.slice(t.indexOf('const F = {'), t.indexOf('export const temDesenho')), tem = new Set([...F.matchAll(/(?:^|[\s{,])'?([a-z0-9]+)'?: \{/g)].map(m => m[1])), ids = listaDe('motor').map(m => m.id);
const falta = ids.filter(i => !tem.has(i)), sobra = [...tem].filter(i => !ids.includes(i)); if (falta.length) console.log('sem desenho:', falta.join()); if (sobra.length) console.log('desenho sem motor:', sobra.join());
console.log(falta.length || sobra.length ? 'ERRO' : `${ids.length} motores desenhados. tudo certo`); process.exitCode = falta.length || sobra.length ? 1 : 0;
