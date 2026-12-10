
/* ============ enganche con el robot ============ */
const pide = (ruta, datos) => fetch(ruta, {method: 'POST', body: new URLSearchParams(datos)}).then(r => r.json());
function mueveYenes(n) { if (n) pide('/mascota/yenes', {n}).catch(() => {}); }
function sincroniza(e) {
  if (e.objetos) TAMA.objetos = e.objetos;
  if (e.yenes !== undefined) TAMA.yen = e.yenes;
  if (e.espera) TAMA.espera = e.espera;
  for (const k of ['hambre', 'sed', 'animo', 'libre', 'estudios']) if (e[k] !== undefined) TAMA[k] = e[k];
  if (e.activo !== undefined && !!e.activo !== activo) { activo = !!e.activo; enciende(); }
}
function enciende() {
  document.documentElement.classList.toggle('mascota-on', activo);
  P.style.display = activo ? '' : 'none';
  ir('cara');
}
// caricias, trucos y paseos le suben el ánimo (como mucho una vez cada pocos segundos)
let ultMimo = 0;
function mimo() { if (Date.now() - ultMimo < 4000) return; ultMimo = Date.now(); pide('/tamagotchi/mimo', {}).then(sincroniza).catch(() => {}); }
// cada día la mascota elige a qué quiere jugar: 3 juegos (4 desde amistad nivel 8)
function juegosHoy() {
  const hoy = new Date().toDateString(), todos = CAT.filter(o => o.mini).map(o => o.id);
  if (S.juegos?.dia !== hoy) { S.juegos = {dia: hoy, ids: todos.sort(() => Math.random() - .5)}; guardar(); }
  return S.juegos.ids.slice(0, nivel() >= 8 ? 4 : 3);
}
document.addEventListener('kaito-tama', e => sincroniza(e.detail)); // lo lanza _mascota.html al leer el estado

// la cara de Kaito ya vive sola: la capa no le añade nada
V.cara[1] = () => { if (activo) window.kaitoNecesidad = {tipo: null, nivel: 0, gesto: null}; };

// ── al desplegar el menú, la mascota salta al hueco de abajo y saluda ──
V.menu[1] = (base => () => {
  base();
  const m = S.pet, entra = n => n.animate([{translate: '0 190px'}, {translate: '0 -34px', offset: .65}, {translate: '0 6px', offset: .85}, {translate: '0 0'}], {duration: 520, delay: 450, easing: 'ease-out', fill: 'backwards'});
  const mueve = (n, g) => n.animate([{rotate: '0deg'}, {rotate: `${-g}deg`}, {rotate: `${g}deg`}, {rotate: `${-g / 2}deg`}, {rotate: '0deg'}], {duration: 700});
  if (m?.nace && (m.forma !== null || etapa(m) === 2)) {
    const b = muneco(231, 300, 160);
    entra(P.lastElementChild);
    luego(() => b.hace('saluda'), 930);
    return cada(() => b.hace(azar(['saluda', 'salta', 'baila'])), 6000);
  }
  // huevo o bebé: no tienen patas que mover, botan y se menean
  const n = el(`<div class="a" style="left:276px;top:344px;line-height:0;pointer-events:none;transform-origin:50% 90%">${dibujo(m?.fam || 'A', m?.nace ? 1 : 0, 94)}</div>`);
  entra(n);
  luego(() => mueve(n, 16), 970);
  cada(() => mueve(n, 12), 2600);
})(V.menu[1]);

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
  if (TAMA.espera?.[id]) return aviso(`さっきやった！ (en ${TAMA.espera[id]} min)`), true;
  return false;
}
V.juegos[1] = () => {
  cabecera('あそぶ');
  const hoy = TAMA.libre ? null : juegosHoy();
  if (hoy) el(`<div class="c" style="top:60px;font-size:14px">Hoy quiere jugar a ${hoy.length === 4 ? 'estos cuatro' : 'estos tres'}</div>`);
  const r = el(`<div class="a" style="left:52px;top:${hoy ? 170 : 86}px;width:376px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div>`);
  CAT.filter(o => o.mini && (!hoy || hoy.includes(o.id))).forEach(o => {
    const nuevo = NUEVOS.includes(o.id);
    const ic = o.id === 'janken' ? `<span style="line-height:0">${mano(1, 46)}</span>` : DIBUJO[o.id] ? `<svg viewBox="0 0 64 64" width="46" height="46">${DIBUJO[o.id]}</svg>` : nuevo ? `<span style="font-size:32px;line-height:1">${ICONO[o.id]}</span>` : `<svg viewBox="0 0 64 64" width="38" height="38"><use href="#o-${o.id}"/></svg>`;
    el(`<button class="it" style="width:88px;height:90px;flex-direction:column;gap:2px;padding:2px;line-height:1.1;${TAMA.espera?.[o.id] ? 'opacity:.4' : ''}">${ic}<span style="font-size:10px">${o.jp}</span></button>`, r).onclick = () => {
      if (descansa(o.id)) return;
      // el mismo sonido de entrada en los once (los de la cara ya lo tocan al empezar)
      if (nuevo) { window.KaitoSonido?.play('juegoInicio'); return ir(o.id); }
      ir('cara');
      // al acabar o salir con la ✕, de vuelta al menú de juegos (salvo que haya entrado la clase)
      // en el mismo instante: así la tarjeta tapa antes de que llegue a verse la cara. Al volver, el menú sin subir desde abajo
      KaitoJuegos.jugar(o.id, e => { window.kaitoFinJuego(o, e, () => window.demoJugado()); if (!document.querySelector('.face.sensei')) { pantalla = 'juegos'; ir('juegos'); } });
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
    luego(() => { P.innerHTML = ''; juego(arg); }, 3200);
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
let acabada = -1;
fin = async (juego, puntos, texto) => {
  if (acabada === vivo) return; // una partida acaba una sola vez: arrastrando, la red rota volvía a llamar aquí
  acabada = ++vivo; timers.forEach(clearTimeout);
  P.onpointerdown = P.onpointermove = P.onpointerup = null;
  const yo = vivo, estrellas = Math.max(0, Math.min(3, puntos));
  const d = await pide('/tamagotchi/jugar', {juego, estrellas}).catch(() => ({}));
  sincroniza(d);
  if (d.ok) window.demoJugado(); // ya suma la amistad y lo apunta: aquí se sumaba otra vez
  if (yo !== vivo) return;
  estrellas ? bien() : mal();
  const v = el(`<div class="a" style="left:0;top:0;width:480px;height:480px;background:#15100a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:30"><div style="font-size:50px">${'⭐'.repeat(estrellas) + '☆'.repeat(3 - estrellas)}</div><div style="font-size:24px;text-align:center;width:340px">${texto}</div><div class="chip">+${d.premio || 0} ¥</div></div>`);
  el('<button class="big">Juegos</button>', v).onclick = () => ir('juegos');
  luego(() => ir('juegos'), 4000);
};

// ── el paso de los días: un día nuevo hace crecer a la mascota; a las 8 h sin baño hay caca ──
// El reloj de la mascota va por la hora, esté la cara delante o no (en el reloj esta pantalla no está
// cargada): al volver se calcula todo lo que ha pasado, día por día.
function alDia() {
  const ahora = Date.now(), hoy = new Date().toDateString();
  const estudiado = f => { if ((TAMA.estudios || []).includes(new Date(f).toLocaleDateString('sv'))) cuida('estudio'); };
  let cambia = false;
  // se ensucia 8 h después de quedar limpia
  const ensucia = hasta => { if (!S.sucio && S.limpio && S.limpio + 8 * 3600e3 <= hasta) { S.sucio = 1; S.limpio = 0; cambia = true; } };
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
  if (d.motivo === 'clase') { S.stats.estudio++; tarea('estudio'); guardar(); } else if (d.motivo === 'practica') cuida('estudio');
});
// si Kaito escucha, habla o da clase, se vuelve a la cara
socket.on('estado', d => { if (d.estado !== 'idle' && pantalla !== 'cara') ir('cara'); });
socket.on('modo_sensei', d => { if (d.activo && pantalla !== 'cara') ir('cara'); });
// tocar la capa también cuenta para no dormirse
P.addEventListener('pointerdown', () => document.dispatchEvent(new Event('keydown')));
const dormirse = window.kaitoDormirse;
if (dormirse) window.kaitoDormirse = f => { if (pantalla !== 'cara') ir('cara'); dormirse(f); };

// ── la amistad, con lo que de verdad da ──
V.amistad[1] = () => {
  cabecera('なかよし');
  el(`<div class="c" style="top:60px;font-size:34px">💗 ${nivel()}</div>`);
  el(`<div class="a" style="left:130px;top:112px;width:220px;height:12px;border-radius:6px;background:#4a3518"><div style="width:${S.amistad % 20 * 5}%;height:100%;border-radius:6px;background:#f6c063"></div></div>`);
  el(`<div class="c" style="top:130px;font-size:12px;opacity:.8">Faltan ${20 - S.amistad % 20} puntos · cada nivel, una tirada dorada</div>`);
  const r = el('<div class="a" style="left:72px;top:160px;width:336px;display:flex;flex-direction:column;gap:5px"></div>');
  Object.entries(PREMIOS).forEach(([n, t]) => el(`<div class="chip" style="font-size:13px;text-align:left;${nivel() >= n ? '' : 'opacity:.55'}">${nivel() >= n ? '✅' : '🔒'} <b>${n}</b> · ${t}</div>`, r));
};
alDia();
enciende();
