// Comprueba las reglas de equilibrio sobre static/mascota.js, con un DOM de mentira.  node tools/mascota/prueba.js
const vm = require('vm'), fs = require('fs'), assert = require('assert');
const any = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : k === 'then' ? undefined : (t[k] ??= any()), set: (t, k, v) => (t[k] = v, true), apply: () => any(), construct: () => any()});
const R = {activo: true, catalogo: [], objetos: {}, yenes: 0, espera: {}, estudios: []};
const ctx = {console, Math, Object, Array, JSON, Date, Set, Map, String, Number, Proxy, Symbol, Promise, URLSearchParams};
for (const k of ['document', 'socket', 'navigator', 'AudioContext', 'KaitoSonido', 'KaitoJuegos', 'matchMedia', 'requestAnimationFrame', 'performance', 'location', 'CSS', 'Image']) ctx[k] = any();
Object.assign(ctx, {setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, clearInterval() {}, addEventListener() {}, localStorage: {getItem: () => null, setItem() {}}});
ctx.fetch = () => Promise.resolve({ok: true, json: () => Promise.resolve(R), text: () => Promise.resolve('{}')});
ctx.window = ctx.globalThis = ctx;
const src = fs.readFileSync(__dirname + '/../../static/mascota.js', 'utf8')
  .replace(/\nalDia\(\);\s*\nenciende\(\);/, '\n') // sin pintar pantallas
  .replace('const sePremia', 'globalThis.__t = () => ({S, TAMA, NUEVA, pasaDia, premia, nivel, propina, dificil, CUIDADOS, leccion, ganancia, cinco, sabe}); const sePremia');
vm.createContext(ctx);
vm.runInContext(src, ctx);

setImmediate(() => setImmediate(() => {
  const {S, TAMA, NUEVA, pasaDia, premia, nivel, propina, dificil, CUIDADOS, leccion, ganancia, cinco, sabe} = ctx.__t();
  // vida: diez días con `cuidados` cada uno; devuelve la forma de adulta
  const vida = (fam, cuidados, extra = {}) => {
    S.pet = {...NUEVA(fam), nace: true, ...extra}; S.sucio = 1;
    cuidados.forEach((n, i) => {
      assert.strictEqual(S.pet.forma, null, 'adulta antes del día 10');
      CUIDADOS.slice(0, n).forEach(([k]) => S.pet.hoy[k] = 1);
      S.sucio = n === 6 ? 0 : 1; pasaDia();
    });
    return S.pet.forma;
  };
  const dias = (a, x, b = 10 - a, y = 0) => [...Array(a).fill(x), ...Array(b).fill(y)];
  assert.strictEqual(vida('E', dias(8, 6), {visto: {omikuji: 1}}), 4, '8 perfectos: épica');
  assert.strictEqual(vida('E', dias(7, 6, 3, 5), {visto: {omikuji: 1}}), 3, '7 perfectos: rara');
  assert.strictEqual(vida('E', dias(7, 5)), 3, '7 días buenos: rara');
  assert.strictEqual(vida('E', dias(6, 5)), 2, '6 días buenos: normal');

  // la amistad es de cada una y se para en el nivel 10
  S.pet = NUEVA('A'); assert.strictEqual(nivel(), 1);
  premia(500); assert.strictEqual(nivel(), 10);
  S.pet = NUEVA('M'); assert.strictEqual(nivel(), 1, 'la nueva empieza de cero');

  assert.strictEqual(dificil('baila'), false, 'Bumble baila desde el principio');
  assert.strictEqual(dificil('rueda'), true);
  S.pet = NUEVA('A'); assert.strictEqual(dificil('baila'), true);

  // amistad: haciéndolo todo se llega al 10 el día 9; con cinco cuidados, el 12
  const diaMaximo = n => { S.pet = {...NUEVA('E'), nace: true}; for (let d = 1; d <= 30; d++) { premia(n); if (nivel() === 10) return d; S.pet.forma = 2; CUIDADOS.slice(0, n).forEach(([k]) => S.pet.hoy[k] = 1); S.sucio = 1; pasaDia(); if (nivel() === 10) return d; } };
  assert.strictEqual(diaMaximo(6), 9);
  assert.strictEqual(diaMaximo(5), 12);

  // trucos: 30 % al día, dos distintos al día y cuatro días hasta el 100
  S.pet = NUEVA('A'); TAMA.libre = false;
  while (leccion('sienta'));
  assert.strictEqual(sabe('sienta'), 30);
  leccion('pata'); assert.strictEqual(ganancia('salta'), null, 'solo dos al día');
  for (let d = 2; d <= 4; d++) { S.pet.clase.dia = 'otro'; while (leccion('sienta')); }
  assert.strictEqual(sabe('sienta'), 100);

  // ×5: siempre cae algo raro
  for (let i = 0; i < 300; i++) assert.ok(cinco().some(p => p.r >= 1));

  S.dorada = 2; cinco();
  assert.strictEqual(S.dorada, 2, 'el ×5 no gasta las doradas');

  // pelota y paseo: 60 ¥ al día
  S.propina = null; TAMA.libre = false;
  assert.strictEqual([25, 25, 25, 25].reduce((t, n) => t + propina(n), 0), 60);
  console.log('equilibrio ok');
}));
