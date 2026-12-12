/* ---------- el panel de mascotas (la web, /mascotas): pruebas y trampas que llegan por el socket ---------- */
// ruta = «pet.amistad», «casa.1.trucos.salta», «dorada»…; solo se toca lo de la mascota y los contadores
const RUTA_TRAMPA = /^(pet|casa\.\d+)(\.[A-Za-z_]\w*|\.\d+)+$|^(n|stats)\.[A-Za-z_]\w*$|^(dorada|rep|dia|sucio)$/;
function ponRuta(ruta, valor) {
  if (!RUTA_TRAMPA.test(ruta) || ruta.split('.').some(p => ['__proto__', 'constructor', 'prototype'].includes(p))) return false;
  const buena = v => v === null || ['number', 'boolean', 'string'].includes(typeof v) || (Array.isArray(v) && v.every(x => typeof x === 'number'));
  if (!buena(valor)) return false;
  const k = ruta.split('.'); let o = S;
  for (let i = 0; i < k.length - 1; i++) { o[k[i]] ??= /^\d+$/.test(k[i + 1]) ? [] : {}; o = o[k[i]]; if (typeof o !== 'object' || !o) return false; }
  const ult = k[k.length - 1];
  if (valor === null && !/^(pet|casa\.\d+)\.forma$/.test(ruta)) delete o[ult]; else o[ult] = valor; // vacío = borrar (menos la forma, que null es «creciendo»)
  return true;
}
// un día de verdad: lo mismo que cuando pasa la medianoche (y con «perfecto», cumpliendo antes todos los cuidados)
function unDiaMas(perfecto) {
  if (!S.pet) return null;
  if (perfecto && S.pet.nace) { CUIDADOS.forEach(([k]) => cuida(k)); S.sucio = 0; }
  const paso = pasaDia();
  S.dia++; S.hechas = {}; S.omikuji = null; S.antojo = azar(['ramen', 'onigiri', 'dango', 'takoyaki', 'ocha', 'ramune']);
  return paso;
}
const AVISO_PASO = {nace: 'うまれた！ (¡Ha nacido!)', crece: '¡Ha crecido!', adulto: m => m.forma === 4 ? '★ ¡FORMA ÉPICA! ★' : m.forma === 3 ? '¡Forma rara!' : '¡Ya es adulto!'};
const ADULTA = (fam, forma, extra = {}) => ({...NUEVA(fam), nace: true, forma, dias: Array(10).fill(6), amistad: 30, ...extra});
const TRAMPAS = {
  // los botones de hambre, sed, yenes y comida cambian el servidor: se relee y se repinta
  refresco: async () => sincroniza(await fetch('/tamagotchi/estado').then(r => r.json())),
  recarga: async () => { const n = await fetch('/mascota/guardado').then(r => r.json()); Object.keys(S).forEach(k => delete S[k]); Object.assign(S, n); },
  set: d => (d.cambios || []).forEach(([r, v]) => ponRuta(r, v)),
  dia: d => { let paso = null; for (let i = 0; i < Math.min(60, +d.n || 1); i++) paso = unDiaMas(d.perfecto) || paso; return paso; },
  forma: d => { // adulta ya: normal (2), rara (3) o épica (4)
    const m = S.pet; if (!m || ![2, 3, 4].includes(+d.forma)) return;
    m.nace = true; m.dias = Array(10).fill(6); m.forma = +d.forma; (S.mascotas ||= {})[m.fam + m.forma] = 1; m.parte = !!d.despedida;
  },
  nueva: d => { // huevo de una familia (con «enviar», la que había se va a Japón)
    if (!PETS[d.fam]) return; if (d.enviar) jubila();
    S.pet = NUEVA(d.fam); if (d.nace) S.pet.nace = true;
  },
  quitar: () => { S.pet = null; },
  mandar: () => { jubila(); S.pet = null; },
  traer: d => { if (S.casa?.[+d.i]) { trae(+d.i); return 'aparte'; } },
  despedir: d => { S.casa?.splice(+d.i, 1); },
  agregar: d => { // una mascota nueva directamente en Japón (forma: 2/3/4 adulta, vacío creciendo)
    if (!PETS[d.fam]) return;
    const m = d.forma ? ADULTA(d.fam, +d.forma) : {...NUEVA(d.fam), nace: true, dias: [6, 6, 3]};
    if (d.nombre) m.nombre = String(d.nombre).slice(0, 10);
    m.ciudad = azar(CIUDADES); m.guardada = ''; (S.casa ||= []).push(m);
    if (d.forma) (S.mascotas ||= {})[d.fam + d.forma] = 1;
  },
  parte: () => { if (S.pet && S.pet.forma !== null) S.pet.parte = true; }, // vuelve a salir «ya es mayor»
  coleccion: d => { // d.claves: {A2: true, B4: false…}; «todo» y «nada» marcan o limpian las 42
    if (d.modo === 'todo') S.mascotas = Object.fromEntries(Object.keys(PETS).flatMap(f => [2, 3, 4].map(i => [f + i, 1])));
    else if (d.modo === 'nada') S.mascotas = {};
    else Object.entries(d.claves || {}).forEach(([k, v]) => { if (v) (S.mascotas ||= {})[k] = 1; else delete S.mascotas?.[k]; });
  },
  objetos: () => COSAS.forEach(c => S.tengo[c.id] = 1),
  sellos: d => { // como la colección: claves {número: sí/no}, o todo / nada
    const claves = d.modo ? Object.fromEntries(GANADO.map((_, k) => [k, d.modo === 'todo'])) : d.claves || {}, nuevos = [];
    Object.entries(claves).forEach(([k, v]) => {
      const i = mios().findIndex(g => g.i === +k);
      if (v && i < 0 && GANADO[k]) { mios().push({i: +k, f: hoy()}); nuevos.push(+k); } else if (!v && i >= 0) mios().splice(i, 1);
    });
    // uno solo se enseña como ganado de verdad, con su anuncio
    if (!d.modo && nuevos.length === 1) { ir('sellos', {n: mios().length - 1, anuncia: true}); return 'aparte'; }
  },
  cosas: d => {
    const claves = d.modo ? Object.fromEntries(COSAS.map(c => [c.id, d.modo === 'todo'])) : d.claves || {};
    Object.entries(claves).forEach(([id, v]) => {
      if (DE_SERIE.includes(id) || !COSAS.some(c => c.id === id)) return;
      if (v) { S.tengo[id] = 1; return; }
      delete S.tengo[id]; delete S.muebles[id]; Object.keys(S.puesto).forEach(k => { if (S.puesto[k] === id) S.puesto[k] = null; });
      if (S.anunciadas) S.anunciadas = S.anunciadas.filter(x => x !== id);
    });
    if (d.modo) S.anunciadas = Object.keys(EXCLUSIVOS).filter(id => S.tengo[id]); // «todas» no encadena un aviso por cosa
  },
  limites: () => { // quita los topes del día: paseo, pelota, concurso, propinas y juegos elegidos
    ['paseoDia', 'concursoDia', 'pelotaAmistad', 'paseoAmistad'].forEach(k => { if (S.pet) delete S.pet[k]; }); delete S.propina; delete S.juegos; delete S.gratisDia; S.hechas = {};
  },
  trucos: () => { if (S.pet) { S.pet.trucos ||= {}; ['sienta', 'salta', 'pata', 'gira', 'rueda', 'baila'].forEach(t => S.pet.trucos[t] = 100); } },
};
socket.on('mascota_cmd', async d => {
  const f = TRAMPAS[d?.cmd]; if (!f) return;
  try {
    const r = await f(d);
    guardar();
    if (r !== 'aparte') {
      const abierto = document.querySelector('#demo .cajon.abierto');
      ir(pantalla === 'cara' ? 'cara' : pantalla); // se vuelve a pintar con lo nuevo
      // si el cajón estaba abierto, sigue abierto (con su velo, que va justo delante)
      const c = abierto && document.querySelector('#demo .cajon');
      if (c) { c.classList.add('abierto'); c.previousElementSibling.style.display = ''; }
    }
    if (d.cmd === 'dia' && r) { destello(); aviso(typeof AVISO_PASO[r] === 'function' ? AVISO_PASO[r](S.pet) : AVISO_PASO[r], 3200); }
  } catch (e) { console.warn('mascota_cmd', d.cmd, e); }
});
