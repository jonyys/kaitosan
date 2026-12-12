
/* ============ enganche con el robot ============ */
const pide = (ruta, datos) => fetch(ruta, {method: 'POST', body: new URLSearchParams(datos)}).then(r => r.json());
function mueveYenes(n) { if (n < 0) N().gasto = (N().gasto || 0) - n; if (n) pide('/mascota/yenes', {n}).catch(() => {}); }
function sincroniza(e) {
  if (e.objetos) TAMA.objetos = e.objetos;
  if (e.yenes !== undefined) TAMA.yen = e.yenes;
  if (e.espera) TAMA.espera = e.espera;
  for (const k of ['hambre', 'sed', 'libre', 'estudios']) if (e[k] !== undefined) TAMA[k] = e[k];
  if (e.activo !== undefined && !!e.activo !== activo) { activo = !!e.activo; enciende(); }
}
function enciende() {
  document.documentElement.classList.toggle('mascota-on', activo);
  P.style.display = activo ? '' : 'none';
  ir('cara');
}
// cada día la mascota elige a qué quiere jugar: 3 juegos (4 desde amistad nivel 8)
function juegosHoy() {
  const hoy = new Date().toDateString(), todos = CAT.filter(o => o.mini).map(o => o.id);
  if (S.juegos?.dia !== hoy) { S.juegos = {dia: hoy, ids: todos.sort(() => Math.random() - .5)}; guardar(); }
  return S.juegos.ids.slice(0, nivel() >= 8 ? 4 : 3);
}
document.addEventListener('kaito-tama', e => sincroniza(e.detail)); // lo lanza _mascota.html al leer el estado

// la cara de Kaito ya vive sola: la capa no le añade nada
V.cara[1] = () => { if (activo) window.kaitoNecesidad = {tipo: null, nivel: 0, gesto: null}; };


// ── el altavoz solo admite un abridor y la voz es de Python: tras cada sonido se suelta, y mientras Kaito escucha o habla no suena nada
let calla, hablando = false;
son = (notas, tipo = 'sine') => {
  if (hablando) return;
  try {
    ac ||= new AudioContext(); ac.resume();
    notas.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .2); });
    clearTimeout(calla); calla = setTimeout(() => ac.suspend(), notas.length * 90 + 500);
  } catch {}
};
socket.on('estado', d => { hablando = d.estado !== 'idle'; if (hablando) ac?.suspend(); });

// ── juegos: los cinco de la cara y los seis nuevos, con las mismas pilas ──
const NUEVOS = ['kingyo', 'ufo', 'hanabi', 'taiko', 'janken', 'karuta'];
const ICONO = {kingyo: '🐠', ufo: '🕹️', hanabi: '🎆', taiko: '🥁', janken: '✊', karuta: '🎴'};
// iconos del menú dibujados como lo que se ve dentro del juego (el resto conserva el suyo)
const DIBUJO = {
kingyo: '<circle cx="32" cy="32" r="30" fill="#2f7189"/><g transform="translate(25 40)"><path d="M10 0l12-8v16z" fill="#ff8a70"/><ellipse rx="13" ry="8" fill="#ef7a3c"/><circle cx="-7" cy="-2" r="1.8" fill="#201008"/></g><circle cx="40" cy="24" r="15" fill="#ffffff22" stroke="#e0654b" stroke-width="4"/><path d="M33 12v24M40 9v30M47 12v24M28 18h24M25 24h30M28 30h24" stroke="#fff" stroke-width="1" opacity=".85"/><path d="M50 35l9 17" stroke="#e0654b" stroke-width="5" stroke-linecap="round"/>',
ufo: '<rect x="4" y="3" width="56" height="58" rx="12" fill="#3a2350"/><rect x="9" y="8" width="46" height="38" rx="6" fill="#bfe4f2" opacity=".35"/><rect x="30.5" y="8" width="3" height="11" fill="#c9c9d4"/><rect x="25" y="18" width="14" height="6" rx="3" fill="#e8e8f0"/><path d="M27 23c-7 4-8 11-4 15M37 23c7 4 8 11 4 15M32 23v7" stroke="#e8e8f0" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="21" cy="42" r="6" fill="#e0483a"/><circle cx="34" cy="43" r="6" fill="#ffc94a"/><circle cx="45" cy="41" r="6" fill="#6fbf73"/><rect x="12" y="50" width="40" height="6" rx="3" fill="#e0654b"/>',
taiko: '<path d="M6 26v16c0 9 12 16 26 16s26-7 26-16V26z" fill="#a8452c"/><ellipse cx="32" cy="26" rx="29" ry="17" fill="#2f7ba8"/><ellipse cx="32" cy="25" rx="20" ry="11.5" fill="#f7e8c8"/><ellipse cx="32" cy="25" rx="13" ry="7.5" fill="none" stroke="#d9583f" stroke-width="1.8"/><g fill="#d9583f"><ellipse cx="32" cy="22" rx="4" ry="2.4"/><ellipse cx="27" cy="27" rx="4" ry="2.4"/><ellipse cx="37" cy="27" rx="4" ry="2.4"/></g><g fill="#ffd97a"><circle cx="9" cy="40" r="2"/><circle cx="19" cy="48" r="2"/><circle cx="32" cy="51" r="2"/><circle cx="45" cy="48" r="2"/><circle cx="55" cy="40" r="2"/></g>',
karuta: '<g transform="rotate(-12 22 34)"><rect x="9" y="12" width="28" height="40" rx="5" fill="#fff3da" stroke="#b8372c" stroke-width="4"/><text x="23" y="39" font-size="18" font-weight="800" text-anchor="middle" fill="#2a1a0e">あ</text></g><g transform="rotate(10 42 34)"><rect x="28" y="12" width="28" height="40" rx="5" fill="#b8372c"/><rect x="32" y="16" width="20" height="32" rx="3" fill="none" stroke="#ffd97a" stroke-width="1.6"/><g fill="#f4a6b8" transform="translate(42 32)">' + [0,72,144,216,288].map(a => `<ellipse cy="-5" rx="3.2" ry="5" transform="rotate(${a})"/>`).join('') + '<circle r="2.2" fill="#ffd97a"/></g></g>',
kendama: '<path d="M44 12C30 10 22 20 22 32" stroke="#fff3da" stroke-width="2" fill="none"/><circle cx="44" cy="16" r="12" fill="#e0483a"/><circle cx="40" cy="12" r="3.5" fill="#fff" opacity=".55"/><path d="M8 34h28c0 11-6 16-14 16S8 45 8 34z" fill="#d9a35a"/><rect x="6" y="31" width="32" height="6" rx="3" fill="#c0392b"/><rect x="19" y="49" width="6" height="13" rx="2" fill="#b97f3e"/><rect x="18" y="49" width="8" height="4" fill="#c0392b"/>',
koma: '<rect x="29" y="4" width="6" height="14" rx="3" fill="#b97f3e"/><path d="M8 26c0-6 11-10 24-10s24 4 24 10c0 10-14 18-22 30q-2 3-4 0C22 44 8 36 8 26z" fill="#c0392b"/><ellipse cx="32" cy="26" rx="24" ry="9" fill="#f2c14e"/><ellipse cx="32" cy="25" rx="16" ry="6" fill="#2f4a3a"/><ellipse cx="32" cy="24" rx="8" ry="3" fill="#fff3da"/><path d="M14 37q18 10 36 0" stroke="#fff3da" stroke-width="3" fill="none"/>',
};
function descansa(id) {
  if (TAMA.espera?.[id]) return aviso(`Acabas de jugar: vuelve en ${TAMA.espera[id]} min`), true;
  return false;
}
V.juegos[1] = () => {
  cabecera('あそぶ');
  const hoy = TAMA.libre ? null : juegosHoy();
  if (hoy) el(`<div class="c" style="top:60px;font-size:14px">Hoy quiere jugar a ${hoy.length === 4 ? 'estos cuatro' : 'estos tres'}</div>`);
  // las mismas casillas de cristal que el menú principal; con pocos juegos, a su tamaño
  const lista = CAT.filter(o => o.mini && (!hoy || hoy.includes(o.id))), pocos = lista.length <= 4, lado = pocos ? 100 : 90;
  const ancho = !pocos ? 378 : lista.length === 4 ? 206 : 312;
  el('<div class="a menu-fondo" style="z-index:-1"></div>');
  const r = el(`<div class="a" style="left:${240 - ancho / 2}px;top:${!pocos ? 250 - Math.ceil(lista.length / 4) * 48 : lista.length === 4 ? 136 : 170}px;width:${ancho}px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div>`);
  lista.forEach(o => {
    const nuevo = NUEVOS.includes(o.id);
    const ic = o.id === 'janken' ? `<span style="line-height:0">${mano(1, 46)}</span>` : DIBUJO[o.id] ? `<svg viewBox="0 0 64 64" width="46" height="46">${DIBUJO[o.id]}</svg>` : nuevo ? `<span style="font-size:32px;line-height:1">${ICONO[o.id]}</span>` : `<svg viewBox="0 0 64 64" width="38" height="38"><use href="#o-${o.id}"/></svg>`;
    el(`<button class="menu-it" style="width:${lado}px;height:${lado}px;${TAMA.espera?.[o.id] ? 'opacity:.4' : ''}">${ic}<span style="white-space:nowrap;font-size:${Math.min(12, 86 / o.jp.length)}px">${o.jp}</span></button>`, r).onclick = () => {
      if (descansa(o.id)) return;
      // el mismo sonido de entrada en los once (los de la cara ya lo tocan al empezar)
      if (nuevo) { window.KaitoSonido?.play('juegoInicio'); return ir(o.id); }
      ir('cara');
      // al acabar o salir con la ✕, de vuelta al menú de juegos (salvo que haya entrado la clase)
      // en el mismo instante: así la tarjeta tapa antes de que llegue a verse la cara. Al volver, el menú sin subir desde abajo
      KaitoJuegos.jugar(o.id, e => { window.kaitoFinJuego(o, e, () => window.demoJugado()); if (e != null && !TAMA.libre) TAMA.espera = {...TAMA.espera, [o.id]: 60}; // ya sale apagado, sin esperar al servidor
      if (!document.querySelector('.face.sensei')) { pantalla = 'juegos'; ir('juegos'); } });
    };
  });
};
const IDS_NUEVOS = new Set(NUEVOS);
// como los cinco de la cara: antes de empezar, tarjeta con el nombre y qué hay que hacer
const COMO = {
  kingyo: 'Pesca 5 peces en 35 segundos arrastrando la red. ¡Los negros no!',
  ufo: 'Mueve la palanca para llevar la garra y pulsa el botón de la flecha',
  hanabi: 'Toca cuando el cohete pase por el óvalo. Los de humo gris, ni tocarlos',
  taiko: 'Toca el tambor del color de la bola cuando llegue al círculo. Las bombas, déjalas pasar',
  janken: 'Kaito saca una mano y pide gana, pierde o empata. ¡Responde rápido!',
  karuta: 'Busca la palabra en japonés y recuerda dónde está: las cartas se dan la vuelta',
};
NUEVOS.forEach(id => {
  const juego = V[id][1];
  V[id][1] = arg => {
    cabecera('', 'juegos');
    el(`<div class="a" style="left:80px;top:150px;width:320px;text-align:center"><div style="font-size:38px;font-weight:800;line-height:1.1;color:#ffe58f">${V[id][0]}</div><div style="margin-top:14px;font-size:18px;line-height:1.35">${COMO[id]}</div></div>`);
    let ya = false;
    const empieza = () => { if (ya) return; ya = true; P.onpointerdown = null; P.innerHTML = ''; juego(arg); };
    P.onpointerdown = e => { if (!e.target.closest('button')) empieza(); }; // con un toque se entra ya
    luego(empieza, 3200);
  };
});
const irJuego = ir;
ir = (n, a) => {
  if (IDS_NUEVOS.has(n) && descansa(n)) n = 'juegos';
  const desdeCara = pantalla === 'cara' && n === 'menu';
  irJuego(n, a);
  window.kaitoTapada = n !== 'cara';
  // el menú sube entero desde abajo, tapando la cara (sin fill forwards: falla en la Pi)
  const borde = '0 0 0 4px #aa8d5f, 0 -14px 40px #000';
  if (desdeCara) P.animate([{translate: '0 100%', boxShadow: borde}, {translate: '0 0', boxShadow: borde}], {duration: 480, easing: 'cubic-bezier(.2,.8,.25,1)'});
};
const irArmario = ir;
ir = (n, a) => { document.documentElement.classList.toggle('en-armario', n === 'armario'); irArmario(n, a); };
let acabada = -1;
fin = async (juego, puntos, texto) => {
  if (acabada === vivo) return; // una partida acaba una sola vez: arrastrando, la red rota volvía a llamar aquí
  acabada = ++vivo; timers.forEach(clearTimeout);
  P.onpointerdown = P.onpointermove = P.onpointerup = null;
  const yo = vivo, estrellas = Math.max(0, Math.min(3, puntos));
  const d = await pide('/tamagotchi/jugar', {juego, estrellas}).catch(() => ({}));
  sincroniza(d);
  if (d.ok) { anotaJuego(juego, estrellas); window.demoJugado(); } // ya suma la amistad y lo apunta: aquí se sumaba otra vez
  if (yo !== vivo) return;
  // el mismo final que los juegos de la cara: las estrellas salen de una en una, con su musiquita
  const estrella = llena => `<svg viewBox="0 0 64 64" width="68" height="68" style="opacity:0"><path d="M32 5l8 18 20 2-15 13 5 20-18-10-18 10 5-20L4 25l20-2z" fill="${llena ? '#ffd45e' : '#fff3da29'}" stroke="${llena ? '#e0a82b' : '#fff3da66'}" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const v = el(`<div class="a" style="left:0;top:0;width:480px;height:480px;background:#15100a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:30"><div style="display:flex;gap:8px">${[0, 1, 2].map(k => estrella(k < estrellas)).join('')}</div><div style="font-size:24px;text-align:center;width:340px">${texto}</div><div class="chip">+${d.premio || 0} ¥</div></div>`);
  // si la partida acabó con su propio aviso (tiempo, red rota), se le deja sonar antes
  luego(() => {
    window.KaitoSonido?.play('juegoResultado', estrellas);
    v.querySelectorAll('svg').forEach((s, k) => luego(() => { s.style.opacity = 1; s.animate([{opacity: 0, scale: .2, rotate: '-40deg'}, {opacity: 1, scale: 1.2, offset: .7}, {opacity: 1, scale: 1, rotate: '0deg'}], {duration: 550}); }, k * 260));
  }, 700);
  el('<button class="big">Juegos</button>', v).onclick = () => ir('juegos');
  luego(() => ir('juegos'), 5000);
};

// ── el paso de los días: un día nuevo hace crecer a la mascota; a las 8 h sin baño hay caca ──
// El reloj de la mascota va por la hora, esté la cara delante o no (en el reloj esta pantalla no está
// cargada): al volver se calcula todo lo que ha pasado, día por día.
function alDia() {
  const ahora = Date.now(), hoy = new Date().toDateString();
  const estudiado = f => { if ((TAMA.estudios || []).includes(new Date(f).toLocaleDateString('sv'))) cuida('estudio'); };
  let cambia = false;
  // se ensucia 20 h después de quedar limpia
  const ensucia = hasta => { if (!S.sucio && S.limpio && S.limpio + 20 * 3600e3 <= hasta) { S.sucio = 1; S.limpio = 0; cambia = true; } };
  // la amistad era una para todas: la que había se queda con la mascota de ahora
  if (S.pet && S.pet.amistad === undefined) { S.pet.amistad = S.amistad || 0; cambia = true; }
  if (S.pet && nivel() >= NIVEL_MAX && !S.tengo['gx-coronita']) { S.tengo['gx-coronita'] = 1; cambia = true; } // por si ya llegaba con los puntos de antes
  // los días contados sobre 4 cuidados pasan a la escala de 6
  if (!S.v2) { S.v2 = 1; if (S.pet?.dias) S.pet.dias = S.pet.dias.map(n => n >= 4 ? 6 : n >= 3 ? 5 : n); cambia = true; }
  // restos de viaje, diario y fiestas, que ya no existen
  if ('km' in S || 'diario' in S || 'fiesta' in S) {
    delete S.km; delete S.diario; delete S.fiesta;
    for (const id of ['kadomatsu', 'tana', 'hina', 'hanami']) { delete S.tengo[id]; delete S.muebles[id]; Object.keys(S.puesto).forEach(k => { if (S.puesto[k] === id) S.puesto[k] = null; }); }
    cambia = true;
  }
  if (S.fecha !== hoy) {
    if (S.fecha && activo) {
      // ponytail: como mucho una semana atrasada, que ya es una cría entera
      for (let d = new Date(S.fecha), i = 0; i < 7 && d < new Date(hoy); i++) {
        estudiado(d);
        d.setDate(d.getDate() + 1); // d: la medianoche en la que se cierra el día
        ensucia(d.getTime());
        if (S.pet?.nace) pasaDia();
      }
      S.dia++; S.hechas = {}; S.omikuji = null;
      S.antojo = azar(['ramen', 'onigiri', 'dango', 'takoyaki', 'ocha', 'ramune']);
    }
    S.fecha = hoy; cambia = true;
  }
  if (!activo) S.limpio = 0; // apagada, no corre el tiempo
  else if (S.pet?.nace) {
    estudiado(ahora);
    ensucia(ahora);
    if (!S.sucio && !S.limpio) { S.limpio = ahora; cambia = true; }
  }
  if (cambia) guardar();
}
setInterval(() => fetch('/tamagotchi/estado').then(r => r.json()).then(sincroniza).catch(() => {}).finally(alDia), 60000);

const ganaAntes = gana;
gana = (yen, amistad) => { if (yen > 0) window.KaitoSonido?.play('yen'); ganaAntes(yen, amistad); };

// ── lo que pasa en el robot ──
socket.on('yenes', d => { // clase terminada o práctica: la mascota ha estudiado
  TAMA.yen += d.cantidad || 0;
  if (!activo) return;
  if (d.motivo === 'clase') { S.stats.estudio++; tarea('estudio'); guardar(); } else if (d.motivo === 'practica') tareaClase('estudio'); // cuenta para el sello, sin premio de clase por cada tarjeta
});
// si Kaito escucha, habla o da clase, se vuelve a la cara
socket.on('estado', d => { if (d.estado !== 'idle' && pantalla !== 'cara') ir('cara'); });
socket.on('modo_sensei', d => { if (d.activo && pantalla !== 'cara') ir('cara'); });
// tocar la capa también cuenta para no dormirse
P.addEventListener('pointerdown', () => document.dispatchEvent(new Event('keydown')));
const dormirse = window.kaitoDormirse;
if (dormirse) window.kaitoDormirse = f => { if (pantalla !== 'cara') ir('cara'); dormirse(f); };

// ── la amistad, con lo que de verdad da ──
Object.assign(ICO, {
  saludo: '<g fill="#f4c9a0"><rect x="13" y="10" width="6" height="18" rx="3"/><rect x="20" y="6" width="6" height="20" rx="3"/><rect x="27" y="8" width="6" height="19" rx="3"/><rect x="34" y="13" width="6" height="16" rx="3"/><path d="M13 22h27v10c0 7-5 12-12 12h-2c-6 0-9-3-12-8l-8-11c-2-3 2-6 5-3l2 3z"/></g><path d="M4 10q3-5 8-6M5 17q1-2 3-3" fill="none" stroke="#f6c063" stroke-width="3" stroke-linecap="round"/>',
  regalo: '<rect x="8" y="20" width="32" height="22" rx="3" fill="#d9583f"/><rect x="5" y="14" width="38" height="9" rx="3" fill="#f07a8a"/><rect x="21" y="14" width="6" height="28" fill="#ffd45e"/><path d="M24 14c-3-9-14-9-11-3 2 3 7 3 11 3zm0 0c3-9 14-9 11-3-2 3-7 3-11 3z" fill="#ffd45e"/>',
  corona: '<path d="M6 36L4 14l11 9 9-15 9 15 11-9-2 22z" fill="#ffd45e" stroke="#c8861a" stroke-width="2" stroke-linejoin="round"/><rect x="6" y="37" width="36" height="6" rx="2" fill="#c8861a"/><circle cx="24" cy="29" r="3.5" fill="#d9583f"/>',
});
const NIVELES = {2: ['saludo', 'Saludo'], 3: ['regalo', 'Caprichos'], 5: ['truco', 'Trucos difíciles'], 8: ['juego', 'Cuarto juego'], 10: ['corona', 'La corona']};
const DETALLE = {2: 'Te saluda al entrar', 3: 'Bogavante y matcha', 5: 'Rueda y baila', 8: 'Un juego más al día', 10: 'Solo se consigue así'};
V.amistad[1] = () => {
  cabecera('なかよし');
  const n = nivel(), tope = n >= NIVEL_MAX;
  el(`<div class="c" style="top:56px;display:flex;justify-content:center;align-items:center;gap:8px;font-size:24px;font-weight:800">${ico('amistad', 34)} Nivel ${n}</div>`);
  el(`<div class="a" style="left:140px;top:98px;width:200px;height:10px;border-radius:5px;background:#4a3518"><div style="width:${tope ? 100 : amistad() % 10 * 10}%;height:100%;border-radius:5px;background:#f6c063"></div></div>`);
  el(`<div class="c" style="top:112px;font-size:12px;opacity:.75">${tope ? 'Nivel máximo' : `Faltan ${10 - amistad() % 10} para el nivel ${n + 1}${n % 2 ? ' · con tirada dorada' : ''}`}</div>`);
  Object.entries(NIVELES).forEach(([k, [ic, titulo]], i) => {
    const si = n >= k;
    el(`<div class="a" style="left:84px;top:${136 + i * 56}px;width:312px;height:51px;box-sizing:border-box;border-radius:99px;display:flex;align-items:center;gap:12px;padding:0 14px;background:${si ? '#2a2014' : '#1e170f'};border:2px solid ${si ? '#aa8d5f' : '#3a2e1c'}">
      <span style="line-height:0;${si ? '' : 'filter:grayscale(1);opacity:.45'}">${ico(ic, 32)}</span>
      <span style="flex:1;line-height:1.2;${si ? '' : 'opacity:.55'}"><b style="font-size:15px">${titulo}</b><br><small style="font-size:12px;opacity:.75">${DETALLE[k]}</small></span>
      <span style="line-height:0;text-align:center">${si ? ico('hecho', 22) : `${ico('candado', 18)}<br><small style="font-size:10px;line-height:1.4;opacity:.7">Nivel ${k}</small>`}</span></div>`);
  });
};
// ── la suerte: papeleta de santuario, y el premio que anuncia se da de verdad ──
const SUERTES = [['大吉','だいきち','Gran suerte'],['吉','きち','Buena suerte'],['小吉','しょうきち','Pequeña suerte'],['凶','きょう','Mala suerte']];
// 30 papeletas: [tipo, ねがい, まなび, ともだち]. Hay 5, 8, 9 y 8 de cada tipo (la mala sale casi tanto como la pequeña) y salen
// de una bolsa: ninguna se repite hasta haber salido las 30. Cada texto, 17 letras como mucho (ancho del papel).
const PAPELETAS = [
  [0,'Se cumplirá','Hoy se te queda','Alguien te busca'],
  [0,'Pídelo sin miedo','Todo encaja','Risas aseguradas'],
  [0,'Llega antes','Memoria de oro','Gran compañía'],
  [0,'El cielo ayuda','Hablarás de corrido','Te dan las gracias'],
  [0,'Más de lo pedido','Oído muy fino','Reencuentro feliz'],
  [1,'Va por buen camino','Una palabra nueva','Una buena charla'],
  [1,'Llega pronto','Habla sin miedo','Saluda tú primero'],
  [1,'Con ganas, sí','Repasar da fruto','Sonrisas en casa'],
  [1,'Se abre una puerta','Pregunta y sabrás','Un plan entre dos'],
  [1,'Buenas noticias','Hoy toca leer','Noticias de lejos'],
  [1,'Confía en ti','Canta en japonés','Comparte la merienda'],
  [1,'Sigue adelante','El kana sale solo','Te echan de menos'],
  [1,'Un paso más','Escucha y repite','Un favor devuelto'],
  [3,'Cambia de plan','Mañana saldrá','Mejor escuchar'],
  [3,'No tengas prisa','Hoy cuesta más','Dale su espacio'],
  [2,'Poco a poco','Una frase corta','Un mensaje amable'],
  [2,'Casi lo tienes','Repasa lo de ayer','Un rato tranquilo'],
  [2,'Algo pequeñito','Mira un cartel','Sonríe al vecino'],
  [2,'Espera un poco','Di おはよう','Un té compartido'],
  [2,'Si insistes, sí','Diez minutos bastan','Llama a casa'],
  [2,'Una señal asoma','Lee despacio','Un cumplido tuyo'],
  [2,'Mejor sencillo','Cuenta hasta diez','Kaito te mira'],
  [2,'Paso corto, firme','Nombra lo que ves','Juega un rato'],
  [2,'Llega sin prisa','Un error enseña','Da las gracias'],
  [3,'Aplázalo un día','Apunta y repasa','Un rato a solas'],
  [3,'Hoy no, mañana','Paso a paso','Escucha más'],
  [3,'Con paciencia','Repite despacio','No discutas'],
  [3,'Pide más pequeño','Descansa un poco','Un mimo ayuda'],
  [3,'Aún está verde','Vuelve a lo básico','Pide perdón'],
  [3,'Guarda fuerzas','Sin agobios','Habla bajito'],
];
const baraja = () => PAPELETAS.map((_, k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// saca la siguiente de la bolsa; tras atar una mala suerte, la siguiente que no sea mala
function saca() {
  const vale = k => !S.atada || PAPELETAS[k][0] !== 3;
  if (!S.bolsa?.length) S.bolsa = baraja();
  if (!S.bolsa.some(vale)) S.bolsa.push(...baraja());
  const k = S.bolsa.splice(S.bolsa.findIndex(vale), 1)[0];
  delete S.atada;
  return k;
}
function papeleta() {
  $('#papeleta')?.remove();
  const i = S.omikuji, o = SUERTES[i], mala = i === 3, n = S.papel ?? PAPELETAS.findIndex(p => p[0] === i);
  const [fondo, raya, tinta] = mala ? ['#efeae0','#55504a','#3d3933'] : ['#fbf3e0','#c0392b','#c0392b'];
  const t = (x, y, s, c, txt, extra = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${extra}>${txt}</text>`;
  const linea = (y, extra = '') => `<line x1="28" y1="${y}" x2="192" y2="${y}" stroke="${raya}" ${extra}/>`;
  const augurios = ['ねがい', 'まなび', 'ともだち'].map((jp, k) => t(54, 218 + k * 36, 14, '#3a2a10', jp) + t(92, 218 + k * 36, 12, '#3a2a10', PAPELETAS[n][k + 1], 'text-anchor="start" font-family="sans-serif"')).join('');
  const premio = mala ? (S.atada ? 'Atada: mañana irá mejor' : '') : S.premio || '';
  const caja = el(`<div id="papeleta" class="a" style="left:130px;top:30px;width:220px;height:420px"><svg viewBox="0 0 220 420" width="220" height="420" style="font-family:'Yu Mincho','Noto Serif CJK JP',serif;text-anchor:middle">
    <rect width="220" height="420" rx="4" fill="${fondo}"/><rect x="10" y="10" width="200" height="400" fill="none" stroke="${raya}" stroke-width="2"/><rect x="15" y="15" width="190" height="390" fill="none" stroke="${raya}" stroke-width=".7"/>
    ${t(110, 40, 13, '#6b5430', 'かいと じんじゃ', 'letter-spacing="3"')}${t(110, 60, 12, '#6b5430', `だい ${n + 1} ばん`)}${linea(70)}
    ${t(110, 130, 56, tinta, o[0], 'font-weight="700"')}${t(110, 160, 15, '#3a2a10', o[1])}${t(110, 179, 13, '#6b5430', o[2], 'font-family="sans-serif"')}${linea(190, 'stroke-dasharray="3 3"')}
    ${augurios}${linea(322)}${premio.split('\n').map((l, k) => t(110, (premio.includes('\n') ? 343 : 350) + k * 17, 12, '#3a2a10', l, 'font-family="sans-serif" font-weight="700"')).join('')}
    ${mala ? '' : `<circle cx="176" cy="381" r="17" fill="none" stroke="${raya}" stroke-width="2"/>${t(176, 387, 16, raya, '海')}`}
  </svg></div>`);
  if (mala && !S.atada) caja.append(boton('Atar al pino', 'left:35px;top:345px;width:150px;white-space:nowrap;background:#c0392b;color:#fff', () => atar(caja)));
}
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))); // cuánto va de un paso de la animación
const suaviza = p => p * p * (3 - 2 * p);
// una tira de papel que se va dibujando: el borde, el papel y la tinta
const cinta = (clase, d, ancho = 20) => `<g class="${clase}" fill="none"><path d="${d}" stroke="#8d7c5c" stroke-width="${ancho + 3}"/><path d="${d}" stroke="#f7f1e1" stroke-width="${ancho}"/><path d="${d}" stroke="#c9b98f" stroke-width="1.5"/></g>`;
const pinos = (x, y, g) => `<g transform="translate(${x} ${y}) rotate(${g})" stroke="#4f8a4c" stroke-width="3" stroke-linecap="round">${[-75,-55,-35,-15,5,25,45,65].map(a => `<path d="M0 0l${(34 * Math.sin(a / 57.3)).toFixed(1)} ${(-34 * Math.cos(a / 57.3)).toFixed(1)}"/>`).join('')}</g>`;
function atar(caja) {
  S.atada = 1; guardar(); pop();
  caja.animate([{scale: 1}, {scale: '.09 .75'}], {duration: 460, easing: 'ease-in'}); // el papel se dobla en una tira
  luego(() => {
    caja.remove();
    const otras = [[92,0],[134,6],[352,-5],[396,3]].map(([x, g]) => `<g transform="translate(${x} 178) rotate(${g})"><path d="M-6 2L-11 52M5 2L12 46" stroke="#cfc6ae" stroke-width="8" fill="none"/><ellipse rx="11" ry="13" fill="#e6dfca" stroke="#8d7c5c"/></g>`).join('');
    const e = el(`<div class="a" style="left:0;top:0;width:480px;height:480px"><svg viewBox="0 0 480 480" width="480" height="480">
      ${pinos(58,160,-60)}${pinos(120,152,-5)}${pinos(372,156,15)}${pinos(430,170,60)}${pinos(84,196,-140)}${pinos(404,200,135)}
      <path d="M30 188C130 168 220 186 300 178S410 170 452 182" fill="none" stroke="#6b4426" stroke-width="20" stroke-linecap="round"/>
      <path d="M40 183C140 165 220 181 300 173S400 166 444 176" fill="none" stroke="#8f6038" stroke-width="5" stroke-linecap="round"/>
      ${otras}
      <g class="nudo">
        <g class="colas">${cinta('s4', 'M234 232C222 262 206 296 200 350')}${cinta('s5', 'M248 232C262 262 276 292 288 338')}</g>
        ${cinta('s0', 'M104 120C150 128 200 150 224 168')}
        ${cinta('s1', 'M221 162C219 190 226 212 262 236')}
        ${cinta('s2', 'M262 162C264 190 254 214 220 236')}
        ${cinta('s3', 'M254 224C282 232 270 260 240 258C208 256 204 228 232 222', 17)}${cinta('s6', 'M212 229C232 231 250 240 270 255', 17)}
      </g></svg></div>`);
    e.querySelectorAll('g[class^=s] path').forEach(p => { p.setAttribute('pathLength', 1); p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = 1; });
    const pinta = (c, v) => e.querySelectorAll(`.${c} path`).forEach(p => { p.style.strokeDashoffset = 1 - v; p.style.opacity = v ? 1 : 0; });
    const pasos = [['s0',0,350],['s1',350,700],['s2',800,1150],['s3',1250,1650],['s6',1650,1900],['s4',1850,2200],['s5',1950,2300]];
    const suenan = [350, 1150, 1850]; let t = 0, fin_ = false;
    bucle(dt => {
      if (fin_) return;
      t += dt;
      pasos.forEach(([c, a, b]) => pinta(c, suaviza(tramo(t, a, b))));
      pinta('s0', suaviza(tramo(t, 0, 350)) * (1 - tramo(t, 700, 1100))); // la punta que traía el papel se recoge
      if (suenan.length && t > suenan[0]) { suenan.shift(); son([240, 320]); }
      const aprieta = tramo(t, 2300, 2550), k = 1 + .18 * (1 - suaviza(aprieta));
      e.querySelector('.nudo').setAttribute('transform', `translate(241 235) scale(${k}) translate(-241 -235)`);
      if (aprieta === 1) e.querySelector('.colas').setAttribute('transform', `rotate(${(7 * Math.sin((t - 2550) / 130) * Math.max(0, 1 - (t - 2550) / 1100)).toFixed(2)} 241 232)`);
      if (aprieta && !e.dataset.ya) { e.dataset.ya = 1; bien(); }
      if (t > 3900) { fin_ = true; e.remove(); papeleta(); }
    });
  }, 430);
}
V.omikuji[1] = () => {
  cabecera('おみくじ');
  const muestra = () => { const h = P.querySelector('h2'); if (h) h.hidden = true; const x = P.querySelector('.volver'); x.style.zIndex = 5; x.style.setProperty('left', '362px', 'important'); x.style.setProperty('top', '62px', 'important'); papeleta(); };
  if (S.omikuji !== null) return muestra();
  const palo = n => `<rect x="-9" y="-78" width="18" height="156" rx="6" fill="#e8c98c" stroke="#8a5a2b" stroke-width="2"/><rect x="-9" y="-78" width="18" height="22" rx="6" fill="#c0392b"/><text y="14" font-size="14" font-weight="700" fill="#4a2c12" text-anchor="middle">${[...String(n)].map((c, k, l) => `<tspan x="0" y="${(k - (l.length - 1) / 2) * 17 + 8}">${c}</tspan>`).join('')}</text>`;
  const e = el(`<button class="a" aria-label="Agitar la caja" style="left:0;top:90px;width:480px;height:370px;padding:0;background:none;border:0;border-radius:0"><svg viewBox="0 90 480 370" width="480" height="370" style="display:block">
    <ellipse class="sombra" cx="240" cy="352" rx="82" ry="12" fill="#000" opacity=".35"/>
    <g class="palo" opacity="0"></g>
    <g class="bote">
      <path d="M170 140L205 128V332L170 320Z" fill="#a8713c"/><path d="M205 128H275V332H205Z" fill="#d39a58"/><path d="M275 128L310 140V320L275 332Z" fill="#8c5a2d"/>
      <path d="M170 140L205 128H275L310 140L275 153H205Z" fill="#e6b574" stroke="#8a5a2b" stroke-width="2"/><ellipse cx="240" cy="140" rx="13" ry="6" fill="#2b1a0c"/>
      <path d="M170 164L205 153H275L310 164M170 300L205 311H275L310 300" fill="none" stroke="#c0392b" stroke-width="7"/>
      <rect x="216" y="172" width="48" height="122" rx="4" fill="#fbf3e0" stroke="#c0392b" stroke-width="2"/>
      <g font-size="22" font-weight="700" fill="#a82c1f" text-anchor="middle" style="font-family:'Yu Mincho','Noto Serif CJK JP',serif"><text x="240" y="199">お</text><text x="240" y="227">み</text><text x="240" y="255">く</text><text x="240" y="283">じ</text></g>
    </g></svg></button>`);
  const bote = e.querySelector('.bote'), p = e.querySelector('.palo'), sombra = e.querySelector('.sombra');
  aviso('Toca la caja para agitarla', 3000);
  e.onclick = () => {
    e.onclick = null; $('#aviso')?.remove();
    const golpes = [60, 260, 440, 600, 750, 880, 1000, 1110, 1210];
    let t = 0, sale = null, fin_ = false;
    // saca la papeleta cuando asoma el palito: salir antes no gasta la tirada
    const saca_ = async () => {
      const n = saca(), i = PAPELETAS[n][0];
      const mima = i === 2 && S.pet?.nace; // sin cría no hay a quién mimar: cae un regalo
      S.omikuji = i; S.papel = n; S.premio = ''; guardar(); p.innerHTML = palo(n + 1);
      if (mima) { premia(1); S.premio = 'Kaito: +1 de amistad'; gesto('corazones'); }
      else if (i < 3) {
        const r = await pide('/tamagotchi/suerte', {tipo: i && 1}).catch(() => ({}));
        sincroniza(r);
        if (i === 0) S.premio = 'Práctica: yenes dobles hoy';
        else if (r.obj) { const o = CAT.find(c => c.id === r.obj); S.premio = `Regalo: ${o?.es || r.obj}\n${o?.jp || ''}`; }
      }
      guardar();
    };
    bucle(dt => {
      if (fin_) return;
      t += dt;
      if (golpes.length && t > golpes[0]) { golpes.shift(); son([180 + Math.random() * 120, 140], 'square'); }
      // agitar cada vez más fuerte, volcar, y un par de sacudidas boca abajo
      const fuerza = tramo(t, 0, 1200) * (1 - tramo(t, 1300, 1500)), vuelco = suaviza(tramo(t, 1350, 1850)), sacude = tramo(t, 1850, 2000) * (1 - tramo(t, 2150, 2300));
      const giro = Math.sin(t / 55) * 20 * fuerza + vuelco * 180, dy = -Math.abs(Math.sin(t / 55)) * 26 * fuerza - vuelco * 46 + Math.sin(t / 30) * 7 * sacude;
      bote.setAttribute('transform', `translate(0 ${dy.toFixed(1)}) rotate(${giro.toFixed(1)} 240 230)`);
      sombra.setAttribute('rx', (82 + dy / 2).toFixed(1));
      if (t > 2000 && !sale) { sale = saca_(); son([700, 520]); }
      if (sale) { // asoma por el agujero, cae, rebota y se tumba
        const asoma = suaviza(tramo(t, 2000, 2450)), cae = tramo(t, 2550, 2950), bota = Math.sin(Math.PI * tramo(t, 2950, 3250)) * 22;
        const y = 196 + asoma * 100 + cae * cae * 100 - bota, g = suaviza(tramo(t, 2650, 3000)) * 90;
        p.setAttribute('opacity', 1); p.setAttribute('transform', `translate(240 ${y.toFixed(1)}) rotate(${g.toFixed(1)})`);
        if (cae === 1 && !e.dataset.ya) { e.dataset.ya = 1; son([300, 200]); aviso(`Número ${S.papel + 1}`, 1300); }
        const alza = suaviza(tramo(t, 3500, 4400)); // se levanta para que se lea
        if (alza) p.setAttribute('transform', `translate(240 ${396 - alza * 166}) rotate(${90 - alza * 90}) scale(${1 + alza * .7})`);
        bote.setAttribute('opacity', 1 - alza); sombra.setAttribute('opacity', .35 * (1 - alza));
      }
      e.style.opacity = 1 - tramo(t, 5100, 5700);
      if (t > 5700) {
        fin_ = true;
        sale.then(() => { if (pantalla !== 'omikuji') return; e.remove(); $('#aviso')?.remove(); S.omikuji === 3 ? mal() : bien(); muestra(); $('#papeleta').animate([{opacity: 0, translate: '0 22px'}, {opacity: 1, translate: '0 0'}], {duration: 1400, easing: 'ease-out'}); di(SUERTES[S.omikuji][1]); });
      }
    });
  };
};
// la lista del armario (nombre, tipo y cómo se gana) para elegirlas en el panel de mascotas
{
  const cat = COSAS.map(c => [c.id, c.jp, c.tipo, DE_SERIE.includes(c.id) ? 'Viene de serie' : EXCLUSIVOS[c.id] ? `Se gana ${EXCLUSIVOS[c.id]}` : `Gachapón · ${['común', 'raro', 'dorado'][c.r]}`, DE_SERIE.includes(c.id), c.r]);
  if (JSON.stringify(cat) !== JSON.stringify(S.catalogo)) { S.catalogo = cat; guardar(); }
}
alDia();
enciende();
