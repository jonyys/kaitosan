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
  .replace('const sePremia', 'globalThis.__t = () => ({S, TAMA, NUEVA, pasaDia, premia, nivel, propina, dificil, CUIDADOS, leccion, ganancia, cinco, sabe, GANADO, GOSHUIN, COSAS, anotaJuego, PAPELETAS, saca, traza, mapas, agenda, amistadDePaseo, atrapa, altura, choca}); const sePremia');
// dos funciones con el mismo nombre se pisan sin avisar (así se atascó el gachapón); tarea y viste se pisan a propósito
const nombres = [...src.matchAll(/^(?:async )?function ([\w$]+)/gm)].map(m => m[1]);
const repes = [...new Set(nombres.filter((n, k) => nombres.indexOf(n) !== k))].filter(n => !['tarea', 'viste'].includes(n));
if (repes.length) throw new Error('funciones repetidas: ' + repes.join(', '));
vm.createContext(ctx);
vm.runInContext(src, ctx);

setImmediate(() => setImmediate(() => {
  const {S, TAMA, NUEVA, pasaDia, premia, nivel, propina, dificil, CUIDADOS, leccion, ganancia, cinco, sabe, PAPELETAS, saca} = ctx.__t();
  // omikuji: 30 distintas, repartidas como las probabilidades, y no se repiten hasta salir todas
  assert.deepStrictEqual([0, 1, 2, 3].map(i => PAPELETAS.filter(p => p[0] === i).length), [5, 8, 9, 8]);
  assert.strictEqual(new Set(PAPELETAS.map(p => p.slice(1).join())).size, 30);
  assert.ok(PAPELETAS.every(p => p.slice(1).every(x => x.length <= 20)), 'texto demasiado largo');
  S.bolsa = []; delete S.atada;
  assert.strictEqual(new Set(Array.from({length: 30}, saca)).size, 30, 'repite antes de acabar la bolsa');
  for (let k = 0; k < 60; k++) { S.atada = 1; assert.notStrictEqual(PAPELETAS[saca()][0], 3, 'mala suerte tras atar'); }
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

  // trucos: 30 % al día cada uno, sin límite de cuántos, y cuatro días hasta el 100
  S.pet = NUEVA('A'); TAMA.libre = false;
  while (leccion('sienta'));
  assert.strictEqual(sabe('sienta'), 30);
  leccion('pata'); leccion('gira'); leccion('rueda'); assert.strictEqual(ganancia('salta'), 8, 'todos los que se quiera');
  for (let d = 2; d <= 4; d++) { S.pet.clase.dia = 'otro'; while (leccion('sienta')); }
  assert.strictEqual(sabe('sienta'), 100);

  // ×5: siempre cae algo raro
  for (let i = 0; i < 300; i++) assert.ok(cinco().some(p => p.r >= 1));

  S.dorada = 2; cinco();
  assert.strictEqual(S.dorada, 2, 'el ×5 no gasta las doradas');

  // pelota y paseo: 60 ¥ al día
  S.propina = null; TAMA.libre = false;
  assert.strictEqual([25, 25, 25, 25].reduce((t, n) => t + propina(n), 0), 60);
  // goshuin: 20 hojas, ninguna ganada de cero, y cada una cae con lo suyo
  const {GANADO, GOSHUIN, COSAS, anotaJuego} = ctx.__t();
  assert.strictEqual(GOSHUIN('令和').length, 20);
  assert.strictEqual(GANADO.length, 20);
  Object.assign(S, {pet: NUEVA('A'), n: {}, goshuin: [], omikuji: null, mascotas: {}, tengo: {}, stats: {comida: 0, juego: 0, estudio: 0}});
  TAMA.estudios = ['2026-01-01', '2026-01-02', '2026-01-04', '2026-01-05', '2026-01-06'];
  const nuevoAnio = new Date().getMonth() === 0 && new Date().getDate() <= 3;
  GANADO.forEach((ya, i) => assert.ok(!ya() || (i === 11 && nuevoAnio), 'sello ' + (i + 1) + ' ganado sin hacer nada'));
  S.pet.hoy = {bebida: 1, juego: 1, estudio: 1}; S.stats = {comida: 30, juego: 0, estudio: 10};
  TAMA.estudios = [1, 2, 3, 4, 5].map(d => '2026-03-0' + d);
  Object.assign(S.n, {paseos: 5, gasto: 1000, daikichi: 1, banos: 10, mimos: 30});
  for (const j of ['karuta', 'kingyo', 'taiko', 'ufo']) anotaJuego(j, 3);
  for (let i = 0; i < 10; i++) anotaJuego('janken', 1);
  anotaJuego('hanabi', 0);
  premia(500); S.mascotas = {A2: 1}; COSAS.slice(0, 20).forEach(c => S.tengo[c.id] = 1);
  GANADO.forEach((ya, i) => i !== 11 && assert.ok(ya(), 'sello ' + (i + 1) + ' no cae'));
  // paseo: la ruta no pasa del aguante, apunta los sitios en orden y los mapas abiertos no se pierden
  const {traza, mapas} = ctx.__t(), a = {x: 100, y: 0}, b = {x: 300, y: 0}, lejos = {x: 900, y: 0}, ruta = {pts: [[0, 0]], largo: 0, visto: []};
  traza(ruta, 1000, 0, [b, lejos, a], 400);
  assert.ok(ruta.largo >= 400 && ruta.largo < 408);
  assert.deepStrictEqual(ruta.visto, [a, b]);
  assert.ok(a.en < b.en, 'cada sitio sabe a qué altura de la ruta está');
  const {agenda} = ctx.__t();
  const p = agenda([{lugar: 'santuario', en: 100}, {lugar: 'duda', en: 200}, {lugar: 'duda', en: 300}], 400);
  assert.strictEqual(String(p.map(x => x.que).slice(0, 2)), 'santuario,regalo');
  assert.ok(['caca', 'hueso'].includes(p[2].que));
  assert.strictEqual(String(agenda([], 100).map(x => x.que)), 'regalo');
  assert.strictEqual(String(agenda(['estanque', 'playa', 'montana', 'festival'].map((lugar, i) => ({lugar, en: i})), 4).map(x => x.que)), 'patos,conchas,eco,takoyaki');
  delete S.mapas; S.pet = {...NUEVA('A'), paseos: 16}; assert.strictEqual(mapas(), 2, 'conserva los mapas de antes');
  premia(500); assert.strictEqual(mapas(), 3); S.pet = NUEVA('M'); assert.strictEqual(mapas(), 3);
  const {amistadDePaseo} = ctx.__t();
  S.pet = NUEVA('A');
  assert.strictEqual(String([amistadDePaseo(), amistadDePaseo(), amistadDePaseo(), S.pet.amistad]), '5,2,2,9', '5 el primero y 2 los demás');
  const {atrapa, altura, choca} = ctx.__t();
  assert.strictEqual(String([atrapa(1150, 0, .3), atrapa(1400, 0, .3), atrapa(1400, 100, .3), atrapa(1150, 0, .8), atrapa(1150, 75, .8), atrapa(null, 100, .1)]), 'true,false,true,false,true,false', 'a tiempo y dentro del alcance');
  // un aro se pasa si el salto aguanta por encima lo que tarda en cruzarlo (36 px) en su categoría
  const encima = (agi, pide) => { let n = 0, mejor = 0; for (let ms = 0; ms < 1000; ms++) { n = altura(ms, agi) >= pide ? n + 1 : 0; mejor = Math.max(mejor, n); } return mejor; };
  [[46, 0, .17], [76, 25, .2], [99, 50, .23], [120, 75, .26]].forEach(([pide, agi, vel]) => assert.ok(encima(agi, pide) > 36 / vel + 40, `aro ${pide} posible con agilidad ${agi}`));
  [76, 99, 120].forEach((pide, i) => assert.ok(encima([0, 25, 50][i], pide) < 36 / [.2, .23, .26][i], `aro ${pide} imposible sin entrenar`));
  assert.strictEqual(String([choca(0, 0, 46), choca(30, 0, 46), choca(0, 50, 46)]), 'true,false,false');
  console.log('equilibrio ok');
}));
