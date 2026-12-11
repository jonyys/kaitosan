/* ============ doce familias ============ */
Object.assign(PIDE, {
  F: ['5 trofeos o paseos: salir a pasear 5 veces', m => (m.paseos || 0) >= 5],
  G: ['un conejo muy mimado: 7 mimos', m => m.mimos >= 7],
  H: ['tener 1000 yenes ahorrados', () => S.yen >= 1000],
  I: ['paciencia: aprender un truco al máximo', m => Object.values(m.trucos || {}).some(v => v >= 100)],
  J: ['ganar un concurso de trucos (oro)', m => m.oro],
  L: ['jugar a la pelota 5 veces', m => (m.pelotas || 0) >= 5],
});
PIDE.F[0] = 'salir a pasear 5 veces'; PIDE.G[0] = 'acariciarle 7 veces';

V.huevos[1] = () => {
  cabecera('たまご', S.pet ? 'mascota' : 'menu');
  const r = el('<div class="a" style="left:65px;top:96px;width:350px;display:grid;grid-template-columns:repeat(5,1fr);gap:5px"></div>');
  Object.keys(PETS).forEach(f => el(`<button class="it" style="width:66px;height:86px;flex-direction:column;line-height:1;padding:0">${dibujo(f, 0, 56)}<span style="font-size:10px">${PETS[f].n[2].replace('Ciervo de Nara', 'Ciervo')}</span></button>`, r).onclick = () => { S.pet = NUEVA(f); guardar(); pop(); ir('mascota'); });
};
V.coleccion[1] = (pag = 0) => {
  cabecera('ずかん', 'mascota');
  const fams = Object.keys(PETS), hay = Object.keys(S.mascotas || {}).length;
  el(`<div class="c" style="top:60px;font-size:14px">${hay} de ${fams.length * 3}</div>`);
  const r = el('<div class="a" style="left:105px;top:88px;width:270px;display:grid;grid-template-columns:repeat(3,1fr);gap:2px;justify-items:center"></div>');
  fams.slice(pag * 6, pag * 6 + 6).forEach(f => [2, 3, 4].forEach(i => {
    const si = S.mascotas?.[f + i];
    el(`<button class="it" style="width:62px;height:52px;padding:0;${i === 4 ? 'box-shadow:0 0 0 2px #ffcf4a' : ''}"><span style="display:block;line-height:0;${si ? '' : 'filter:brightness(0) invert(.35)'}">${dibujo(f, i, 50)}</span></button>`, r).onclick = () => aviso(si ? PETS[f].n[i] : i === 4 ? `★ Épica: 8 días perfectos de 10 y ${PIDE[f][0]}` : i === 3 ? 'Rara: cuídale bien 7 de los 10 días' : 'Normal: cuídale a ratos', 3200);
  }));
  boton('▶', 'left:398px;top:215px;width:48px;height:48px;padding:0', () => ir('coleccion', (pag + 1) % Math.ceil(fams.length / 6)));
};

/* ============ juntos: como en Nintendogs ============ */
const TRUCOS = {
  sienta: ['おすわり', 'Siéntate', '⬇️', 'Desliza hacia abajo'], salta: ['ジャンプ', 'Salta', '⬆️', 'Desliza hacia arriba'],
  pata: ['おて', 'La pata', '👆', 'Da un toque'], gira: ['まわれ', 'Gira', '🔄', 'Dibuja un círculo'],
  rueda: ['ごろん', 'Rueda', '↔️', 'Desliza de lado'], baila: ['おどって', 'Baila', '〰️', 'Zigzag de lado a lado'],
};
const carino = n => { S.pet.carino = Math.min(100, (S.pet.carino || 0) + n); guardar(); };
const sabe = id => S.pet.trucos?.[id] || 0;
const nacido = () => { if (S.pet?.nace) return true; ir('mascota'); if (S.pet) aviso('Primero tiene que nacer'); return false; };
const alJugar = () => { carino(4); mimo(); };
// la pelota y el paseo no tienen fin: entre los dos pagan como mucho TOPE_PROPINA al día. Devuelve lo cobrado
const TOPE_PROPINA = 60;
function propina(n) {
  const dia = new Date().toDateString();
  if (S.propina?.dia !== dia) S.propina = {dia, n: 0};
  const x = TAMA.libre ? n : Math.max(0, Math.min(n, TOPE_PROPINA - S.propina.n));
  S.propina.n += x; if (x) gana(x); else guardar();
  return x;
}
// rueda y baila se aprenden con amistad nivel 5 (lo ya aprendido se queda)
const dificil = id => ['rueda', 'baila'].includes(id) && !(id === 'baila' && S.pet.fam === 'M') && nivel() < 5 && !sabe(id);

// una lección es obedecer y darle premio. Las de un truco rinden cada vez menos: 30 % al día como mucho
// (cuatro días de práctica), y solo se aprenden dos trucos distintos al día, tres desde amistad 5
const PASOS = [8, 7, 6, 4, 3, 2];
const clase = () => { const dia = new Date().toDateString(); if (S.pet.clase?.dia !== dia) S.pet.clase = {dia, n: {}}; return S.pet.clase.n; };
const trucosDia = () => nivel() >= 5 ? 3 : 2;
// lo que subiría la siguiente lección: 0 = ya está por hoy, null = hoy ya está con otros trucos
function ganancia(id) {
  const n = clase();
  if (!TAMA.libre && !(id in n) && Object.keys(n).length >= trucosDia()) return null;
  return Math.min(TAMA.libre ? PASOS[0] : PASOS[n[id] || 0] || 0, 100 - sabe(id));
}
function leccion(id) {
  const g = ganancia(id);
  if (g) { const n = clase(); n[id] = (n[id] || 0) + 1; (S.pet.trucos ||= {})[id] = sabe(id) + g; guardar(); }
  return g;
}

function hace(b, id) {
  const T = {
    sienta: [[{}, {translate: '0 26px', scale: '1.1 .76', offset: .25}, {translate: '0 26px', scale: '1.1 .76', offset: .85}, {}], 1500],
    salta: [[{}, {translate: '0 -90px', scale: '.94 1.08'}, {scale: '1.1 .9'}, {translate: '0 -60px'}, {}], 900],
    pata: [[{}, {rotate: '-16deg', translate: '-8px -8px', offset: .3}, {rotate: '-10deg', offset: .5}, {rotate: '-16deg', offset: .7}, {}], 1100],
    gira: [[{transform: 'rotateY(0deg)'}, {transform: 'rotateY(1080deg)'}], 1100],
    rueda: [[{}, {translate: '-80px 10px', rotate: '-360deg'}, {translate: '0 0', rotate: '0deg'}], 1300],
    baila: [[{}, {translate: '-34px -12px', rotate: '-14deg'}, {translate: '34px -12px', rotate: '14deg'}, {translate: '-34px -12px', rotate: '-14deg'}, {translate: '34px -12px', rotate: '14deg'}, {}], 1600],
  }[id];
  b.animate(T[0], {duration: T[1], easing: 'ease-in-out'});
  if (id === 'pata') { const h = el('<div class="a" style="left:150px;top:290px;font-size:54px;pointer-events:none">🐾</div>'); h.animate([{scale: .2, opacity: 0}, {scale: 1.2, opacity: 1}, {scale: 1, opacity: 0}], {duration: 1100}).onfinish = () => h.remove(); }
}
const duda = b => { b.animate([{}, {rotate: '14deg', offset: .3}, {rotate: '14deg', offset: .8}, {}], {duration: 1100}); vuela('❓', 300, 130); son([300, 240]); };

// qué gesto se ha dibujado
function gestoDe(p) {
  const xs = p.map(a => a[0]), ys = p.map(a => a[1]), ancho = Math.max(...xs) - Math.min(...xs), alto = Math.max(...ys) - Math.min(...ys);
  if (ancho < 25 && alto < 25) return 'pata';
  let giro = 0, ant = null, cambios = 0, sentido = 0, ux = p[0], base = p[0][0];
  for (const q of p) {
    if (Math.hypot(q[0] - ux[0], q[1] - ux[1]) > 14) { const a = Math.atan2(q[1] - ux[1], q[0] - ux[0]) * 180 / Math.PI; if (ant !== null) giro += ((a - ant + 540) % 360) - 180; ant = a; ux = q; }
    if (Math.abs(q[0] - base) > 30) { const s = Math.sign(q[0] - base); if (sentido && s !== sentido) cambios++; sentido = s; base = q[0]; }
  }
  if (cambios >= 2 && alto < ancho * .55) return 'baila';
  if (Math.abs(giro) > 250 && alto > ancho * .4) return 'gira';
  const dx = p.at(-1)[0] - p[0][0], dy = p.at(-1)[1] - p[0][1];
  return Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 'sienta' : 'salta') : 'rueda';
}
function zonaGestos(alHacer) {
  const z = el('<div class="a" style="left:70px;top:96px;width:340px;height:250px;touch-action:none;z-index:40"></div>');
  const trazo = el('<svg class="a" width="480" height="480" style="left:0;top:0;pointer-events:none;z-index:39"><polyline fill="none" stroke="#ffe98a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/></svg>').firstChild;
  let pts = [];
  const pinta = () => trazo.setAttribute('points', pts.join(' '));
  dedo(z, (x, y) => { pts = [[x, y]]; pinta(); }, (x, y) => { pts.push([x, y]); pinta(); }, () => { const g = gestoDe(pts); pts = []; pinta(); alHacer(g); });
  return z;
}

Object.assign(ICO, {
  paseo: '<path d="M6 12l12-5 12 5 12-5v29l-12 5-12-5-12 5z" fill="#e9dfc2"/><path d="M12 34c4-12 12 2 16-8s6-6 8-10" fill="none" stroke="#d6453c" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><circle cx="37" cy="14" r="4" fill="#d6453c"/>',
  pelota: '<circle cx="24" cy="24" r="18" fill="#e0342c"/><path d="M6 24q18-11 36 0q-18 11-36 0M24 6q-11 18 0 36q11-18 0-36" fill="none" stroke="#ffd45e" stroke-width="2.5"/><circle cx="17" cy="16" r="3.5" fill="#fff3da"/>',
  copa: '<path d="M14 8h20v10c0 8-4 13-10 13s-10-5-10-13z" fill="#ffd45e"/><path d="M14 12H7c0 8 4 11 9 11M34 12h7c0 8-4 11-9 11" fill="none" stroke="#ffd45e" stroke-width="3"/><path d="M24 30v7M15 41h18" stroke="#c8861a" stroke-width="5" stroke-linecap="round"/>',
});
// una fila de menú: icono propio, nombre y cómo está hoy
const filaMenu = (icono, titulo, nota, top, f) => boton(`${ico(icono, 46)}<span style="line-height:1.2">${titulo}<br><small style="opacity:.75">${nota}</small></span>`, `left:70px;top:${top}px;width:340px;height:66px;display:flex;align-items:center;gap:14px;text-align:left;padding:0 22px;border:2px solid #aa8d5f;background:#2a2014;font-size:19px`, f);

V.juntos = ['Jugar juntos', () => {
  if (!nacido()) return;
  cabecera('いっしょに', 'mascota');
  const quedan = Math.max(0, trucosDia() - Object.keys(clase()).length);
  filaMenu('paseo', 'Paseo', SITIOS[sitioDe(S.pet.paseos || 0)][2], 74, () => ir('paseo'));
  filaMenu('pelota', 'Pelota', `agilidad ${S.pet.agilidad || 0}`, 148, () => ir('pelota'));
  filaMenu('truco', 'Trucos', quedan ? `hoy puede aprender ${quedan}` : 'hoy ya ha dado clase', 222, () => ir('trucos'));
  filaMenu('copa', 'Concursos', haCompetido() ? 'hoy solo ensayos' : 'puede competir hoy', 296, () => ir('concurso'));
  boton('Minijuegos', 'left:116px;top:376px;width:120px;font-size:14px', () => ir('juegos'));
  boton('Ficha', 'left:244px;top:376px;width:120px;font-size:14px', () => ir('ficha'));
}, 'Enséñale trucos, tírale la pelota, sácale de paseo o llévale a un concurso.'];

V.trucos = ['Enseñar trucos', () => {
  if (!nacido()) return;
  cabecera('げい', 'juntos');
  const b = muneco(90, 78, 300);
  const fila = el('<div class="a" style="left:62px;top:352px;width:356px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;z-index:50"></div>');
  const dibuja = () => { fila.innerHTML = ''; Object.entries(TRUCOS).forEach(([id, [jp, es, ic, como]]) => el(`<button class="it" style="width:112px;height:34px;font-size:12px;border-radius:12px;padding:0;${sabe(id) >= 100 ? 'background:#7a5a10' : ''}">${dificil(id) ? '🔒' : ic} ${jp} ${sabe(id)}%</button>`, fila).onclick = () => { di(jp); dice(`${es}: ${como.toLowerCase()}`); }); };
  dibuja();
  const letrero = el('<div class="c" style="top:80px;pointer-events:none;z-index:45"><span class="chip" style="font-size:14px">Haz un gesto sobre tu mascota</span></div>').firstChild;
  const dice = t => letrero.textContent = t;
  let ocupado = false;
  zonaGestos(id => {
    if (ocupado) return;
    if (dificil(id)) return dice('🔒 Truco difícil: amistad nivel 5');
    ocupado = true;
    const [jp, es] = TRUCOS[id]; di(jp);
    el(`<div class="c" style="top:100px;font-size:34px;pointer-events:none;animation:bote .5s 1">${jp}！</div>`).animate([{opacity: 1}, {opacity: 1, offset: .7}, {opacity: 0}], {duration: 1400, fill: 'forwards'}).onfinish = e => e.target.effect.target.remove();
    if (Math.random() > .35 + sabe(id) / 160 + (S.pet.carino || 0) / 500) return b.duda(), luego(() => ocupado = false, 1500), dice('？ Aún no lo entiende. ¡Insiste!');
    b.hace(id); bien(); alJugar(); cuida('truco'); luego(() => ocupado = false, b.dura(id));
    const g = ganancia(id);
    if (!g) return dice(sabe(id) >= 100 ? `★ «${es}» ya lo domina` : g === null ? `Hoy ya aprende otros ${trucosDia()}: mañana este` : 'Por hoy ya ha aprendido bastante de este');
    dice('¡Muy bien! Dale su premio para que aprenda');
    const premio = boton('🍡 Premio', 'left:350px;top:200px;width:96px;z-index:60;background:#ffc6d8;color:#3a1020;font-size:13px', () => {
      premio.remove(); b.come(); const sube = leccion(id); if (!sube) return; carino(3); gana(2, 1); dibuja(); vuela('💗', 240, 160); pop();
      const queda = ganancia(id);
      dice(sabe(id) >= 100 ? `★ ¡Ha dominado «${es}»!` : `もぐもぐ… +${sube} %${queda ? '' : ' · por hoy ya está'}`);
    });
    luego(() => premio.remove(), b.dura(id) + 2500);
  });
}, 'Dibuja el gesto sobre la mascota. Solo aprende si al obedecer le das premio. Cada día, hasta un 30 % por truco y dos trucos distintos (tres desde amistad 5).'];

const LIGAS = ['Principiante', 'Intermedio', 'Experto', 'Maestro'], PREMIO_LIGA = [40, 80, 150, 300];
const LIGA_MIN = {trucos: [18, 22, 25, 28], pelota: [1, 2, 3, 4]}; // puntos de 30 y pelotas al vuelo de 5
const PREMIO_MAESTRO = {trucos: 'moqueta-estrella', pelota: 'tapiz-arcoiris'};
const ganadas = tipo => S.pet.copa?.[tipo] || 0, liga = tipo => Math.min(3, ganadas(tipo));
let ensayo = false; // se compite sin premio y sin gastar el turno del día
const haCompetido = () => !ensayo && !TAMA.libre && S.pet.concursoDia === new Date().toDateString();
const compite = () => { if (ensayo) return; S.pet.concursoDia = new Date().toDateString(); guardar(); };
// cómo ha ido (concurso o paseo), a pantalla completa; al tocar se vuelve a jugar juntos
function tarjeta(icono, titulo, texto, chip, nota) {
  el(`<button class="a" style="left:0;top:0;width:480px;height:480px;border:0;background:#1a0c18;color:#fff3da;z-index:970;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px"><span style="font-size:130px;line-height:1">${icono}</span><span style="font-size:24px">${titulo}</span><span>${texto}</span><span class="chip">${chip}</span><small>${nota}</small><small style="opacity:.6">Toca para seguir</small></button>`).onclick = () => ir('juntos');
}
function resultado(tipo, puntos, texto) {
  const k = liga(tipo), gana_ = puntos >= LIGA_MIN[tipo][k], premio = gana_ ? PREMIO_LIGA[k] : 10;
  if (ensayo) { gana_ ? bien() : mal(); return tarjeta(gana_ ? '👏' : '💪', 'Ensayo', texto, gana_ ? 'Así habría ganado' : 'Aún no llega', 'Sin premio y sin gastar el turno de hoy'); }
  let extra = '';
  if (gana_ && ganadas(tipo) < 4) {
    (S.pet.copa ||= {})[tipo] = k + 1;
    if (k === 3) { S.tengo[PREMIO_MAESTRO[tipo]] = 1; extra = `¡Premio de maestro: ${cosa(PREMIO_MAESTRO[tipo]).jp}!`; }
    else extra = `Se abre la categoría ${LIGAS[k + 1]}`;
  }
  alJugar(); gana(premio, 0); gana_ ? bien() : mal(); guardar();
  tarjeta(gana_ ? '🏆' : '🎀', gana_ ? `¡Gana ${LIGAS[k]}!` : 'Casi…', texto, `+${premio} ¥`, extra);
}

V.pelota = ['Tirar la pelota', concurso => {
  if (!nacido()) return;
  if (concurso && haCompetido()) return ir('concurso');
  if (concurso) compite();
  cabecera('ボールあそび', concurso ? 'concurso' : 'juntos');
  P.style.background = 'linear-gradient(#8fd0ff 0 42%,#7fc46a 42%)';
  const b = bichito(190, 145, 120, null);
  const pelota = el('<div class="a" style="left:210px;top:350px;width:60px;height:60px;line-height:0;touch-action:none;z-index:50"><svg viewBox="-30 -30 60 60" width="60" height="60"><circle r="28" fill="#e0342c" stroke="#8f1420" stroke-width="2"/><path d="M-28 0Q0-16 28 0Q0 16-28 0M0-28Q-16 0 0 28Q16 0 0-28" fill="none" stroke="#ffd45e" stroke-width="3"/><circle r="5" fill="#fff3da"/><circle cx="-11" cy="-13" r="5" fill="#fff" opacity=".6"/></svg></div>');
  const marca = el('<div class="c" style="top:84px;pointer-events:none"><span class="chip" style="font-size:14px"></span></div>').firstChild;
  const diana = el('<div class="a" style="top:130px;font-size:40px;pointer-events:none">🚩</div>');
  let ini, vuela_ = false, n = 0, cogidas = 0, objetivo = 0;
  const pinta = () => {
    marca.textContent = concurso ? `${ensayo ? 'Ensayo' : LIGAS[liga('pelota')]} · tiro ${Math.min(5, n + 1)} de 5 · al vuelo ${cogidas} (hacen falta ${LIGA_MIN.pelota[liga('pelota')]})` : `Lánzala hacia arriba · ${n}/5 · agilidad ${S.pet.agilidad || 0}`;
    objetivo = Math.random() * 220 - 110; diana.style.left = `${220 + objetivo}px`; diana.style.display = concurso ? '' : 'none';
  };
  pinta();
  dedo(pelota, (x, y) => ini = [x, y], null, (x, y) => {
    if (vuela_ || !ini || ini[1] - y < 30) return;
    vuela_ = true; son([400, 600, 900]);
    const dx = Math.max(-150, Math.min(150, (x - ini[0]) * 1.8)), lejos = Math.min(1, (ini[1] - y) / 250), alto = -160 - lejos * 60, alVuelo = Math.random() < .15 + (S.pet.agilidad || 0) * .006 + (concurso && Math.abs(dx - objetivo) < 55 ? .2 : 0);
    pelota.animate([{translate: '0 0', scale: 1, rotate: '0deg'}, {translate: `${dx * .6}px ${alto - 70}px`, scale: .7, offset: .55}, {translate: `${dx}px ${alto + (alVuelo ? -30 : 0)}px`, scale: .45, rotate: '720deg'}], {duration: 800, easing: 'ease-out', fill: 'forwards'});
    const meta = {translate: `${dx}px ${alVuelo ? -80 : -25}px`, scale: .6};
    luego(() => b.animate([{translate: '0 0', scale: 1}, meta], {duration: 600, fill: 'forwards'}), 250);
    luego(() => {
      if (alVuelo) { cogidas++; const y = concurso ? 0 : propina(10); aviso(y ? `¡Al vuelo! +${y} ¥` : '¡Al vuelo!'); bien(); }
      if (!concurso) S.pet.agilidad = Math.min(100, (S.pet.agilidad || 0) + (alVuelo ? 3 : 1));
      pelota.animate([{translate: `${dx}px ${alto}px`, scale: .45}, {translate: '0 -40px', scale: .8}], {duration: 700, fill: 'forwards'});
      b.animate([meta, {translate: `${dx / 2}px 10px`, scale: .9}, {translate: '0 40px', scale: 1.15}], {duration: 700, fill: 'forwards'});
    }, 900);
    luego(() => {
      pelota.getAnimations().forEach(a => a.cancel()); b.getAnimations().forEach(a => a.cancel()); salta(); pop();
      n++; vuela_ = false;
      if (concurso && n === 5) return resultado('pelota', cogidas, `${cogidas} de 5 al vuelo`);
      if (n === 5) { n = 0; S.pet.pelotas = (S.pet.pelotas || 0) + 1; alJugar(); const y = propina(25); aviso(y ? `たのしかった！ +${y} ¥ (¡Qué divertido!)` : 'たのしかった！ (Hoy ya no da más monedas)', 3000); }
      guardar(); pinta();
    }, 1750);
  });
}, 'Arrastra la pelota hacia arriba y suelta. Cada tiro entrena su agilidad: cuanta más tenga, más veces la coge al vuelo.'];

const SITIOS = [ // los paseos que hacen falta, nombre, cielo y suelo, y lo que se ve (el parque usa su dibujo)
  [0, 'こうえん', 'Parque', 'linear-gradient(#ffd0a8 0,#ffe9d0 55%,#8fc46a 55% 70%,#d9b98a 70%)', null, 'flor'],
  [5, 'うみ', 'Playa', 'linear-gradient(#8fd0ff 0,#d8f2ff 45%,#3f9ac8 45% 55%,#f6dca0 55%)', ['🌴', '⛱️', '🐚', '🦀'], 'sol'],
  [15, 'じんじゃ', 'Santuario', 'linear-gradient(#cfe0c0 0,#eef5e0 55%,#6a9a5a 55% 70%,#b9b0a4 70%)', ['⛩️', '🌲', '🏮', '🌲'], 'kasa'],
  [30, 'おまつり', 'Festival', 'linear-gradient(#141a48 0,#3a2a60 55%,#5a3a2a 55%)', ['🏮', '🍧', '🎐', '🎆'], 'gato']];
const sitioDe = p => SITIOS.filter(x => p >= x[0]).length - 1; // ponytail: se pasea por el último abierto, sin elegir
const premiosHoy = () => S.pet.paseoDia?.dia === new Date().toDateString() ? S.pet.paseoDia.n : 0;
async function vuelve(yen) {
  const antes = S.pet.paseos || 0, sitio = sitioDe(antes), hechos = premiosHoy(), premio = TAMA.libre || hechos < 2;
  const ropa = premio && !S.tengo[SITIOS[sitio][5]] && Math.random() < .25 ? SITIOS[sitio][5] : null;
  S.pet.paseos = antes + 1; N().paseos++; if (premio) S.pet.paseoDia = {dia: new Date().toDateString(), n: hechos + 1};
  if (ropa) S.tengo[ropa] = 1;
  alJugar(); guardar();
  const e = await pide('/tamagotchi/paseo', {sitio, premio: premio && !ropa ? 1 : 0}).catch(() => ({}));
  sincroniza(e); bien();
  const hallado = CAT.find(c => c.id === e.hallazgo);
  const icono = ropa ? cosa(ropa).ic : hallado ? `<svg width="130" height="130" viewBox="0 0 64 64"><use href="#o-${hallado.id}"/></svg>` : '🌸';
  const trae = ropa ? `Está en el armario: ${cosa(ropa).jp}` : hallado ? `Ha encontrado ${hallado.jp}` : premio ? 'Vuelve muy contenta' : 'Hoy ya no encuentra nada más';
  tarjeta(icono, 'ただいま！', trae, `+${yen} ¥`, sitioDe(antes + 1) > sitio ? `¡Sitio nuevo: ${SITIOS[sitio + 1][2]}!` : '');
}

V.paseo = ['Paseo', () => {
  if (!nacido()) return;
  cabecera('さんぽ', 'juntos');
  const [, jp, , fondo, cosas_] = SITIOS[sitioDe(S.pet.paseos || 0)];
  P.style.background = fondo;
  el(`<div class="c" style="top:84px;pointer-events:none"><span class="chip" style="font-size:14px">${jp}</span></div>`);
  if (!cosas_) el('<svg class="a" width="480" height="480" style="left:0;top:0;pointer-events:none"><circle cx="360" cy="130" r="34" fill="#ff8a6a"/><path d="M40 265L180 120q20-14 40 0l140 145z" fill="#6a70b0"/><path d="M148 154L180 120q20-14 40 0l32 33-18-6-16 14-18-14-20 14z" fill="#fff"/></svg>');
  const trozo = x => cosas_ ? `<g transform="translate(${x} 0)" font-size="64">${cosas_.map((c, i) => `<text x="${i * 120 + 20}" y="${i % 2 ? 255 : 275}">${c}</text>`).join('')}</g>` : `<g transform="translate(${x} 0)"><path d="M40 265v-80M100 265v-80M26 185h88M34 204h72" stroke="#e0342c" stroke-width="10" fill="none"/><path d="M214 265v-60" stroke="#6a4428" stroke-width="10"/><circle cx="214" cy="190" r="32" fill="#ffadc4"/><circle cx="192" cy="204" r="22" fill="#ffc6d8"/><circle cx="238" cy="204" r="22" fill="#ffc6d8"/><path d="M360 265v-70" stroke="#33294f" stroke-width="5"/><ellipse cx="360" cy="190" rx="15" ry="19" fill="#ff6a4a"/></g>`;
  const calle = el(`<svg class="a" width="960" height="480" style="left:0;top:0;pointer-events:none">${trozo(0)}${trozo(480)}</svg>`);
  calle.animate([{translate: '0 0'}, {translate: '-480px 0'}], {duration: 7000, iterations: Infinity});
  const b = bichito(180, 80, 215, () => salta());
  b.animate([{translate: '0 0', rotate: '-4deg'}, {translate: '0 -14px', rotate: '4deg'}], {duration: 260, iterations: Infinity, direction: 'alternate'});
  const barra = el('<div class="a" style="left:140px;top:66px;width:200px;height:12px;border-radius:6px;background:#0004;overflow:hidden"><div style="height:100%;width:100%;background:#e0342c;transform-origin:left"></div></div>').firstChild;
  barra.animate([{scale: '0 1'}, {scale: '1 1'}], {duration: 24000, fill: 'forwards'});
  let yen = 0;
  const OTROS = Object.keys(PETS).filter(f => f !== S.pet.fam);
  const suelta = () => {
    const k = Math.random(), tipo = k < .35 ? ['🪙', 5, '+5 ¥'] : k < .5 ? ['🎁', 20, '¡Un regalo! +20 ¥'] : k < .65 ? ['🌸', 0, 'いいにおい！ (¡Qué bien huele!)'] : k < .8 ? [EXTRA.caca[0], 2, 'Recogida. えらい！ +2 ¥'] : k < .9 ? ['🦋', 0, 'ちょうちょ！ (¡Una mariposa!)'] : [dibujo(azar(OTROS), 2, 90), 0, 'ともだち！ (¡Un amigo nuevo!)'];
    const o = el(`<button class="a" style="left:480px;top:${tipo[0].startsWith('<svg viewBox="-18') ? 270 : 300 + Math.random() * 50}px;font-size:46px;line-height:1;padding:0;border:0;background:none;z-index:45">${tipo[0]}</button>`);
    o.animate([{translate: '0 0'}, {translate: '-540px 0'}], {duration: 4200, fill: 'forwards'}).onfinish = () => o.remove();
    o.onpointerdown = () => { o.remove(); const y = tipo[1] ? propina(tipo[1]) : 0; yen += y; if (!tipo[1]) { carino(6); salta(); } pop(); aviso(tipo[1] && !y ? 'Hoy ya no hay más monedas' : tipo[2], 1500); };
  };
  cada(suelta, 1500);
  luego(() => vuelve(yen), 24000);
}, 'Un paseo de 24 segundos. Toca lo que aparece. Vuelve con sed y, los dos primeros del día, con algo que ha encontrado. Cuantos más paseos, más sitios.'];

const PRUEBAS = {
  trucos: ['truco', 'Obediencia', k => ['Los jueces piden 3 trucos', 'Dibuja cada gesto antes de 6 s', `Gana con ${LIGA_MIN.trucos[k]} puntos de 30`]],
  pelota: ['pelota', 'Pelota', k => ['5 lanzamientos', 'Apunta a la bandera', `Gana si atrapa ${LIGA_MIN.pelota[k]} al vuelo`]],
};
V.concurso = ['Concurso', tipo => {
  if (!nacido()) return;
  cabecera('コンテスト', !tipo ? 'juntos' : 'concurso');
  P.style.background = 'radial-gradient(circle at 50% 30%,#7a1c3a,#1a0c18 75%)';
  const categoria = id => ganadas(id) === 4 ? 'Maestro' : LIGAS[liga(id)];
  if (!tipo) {
    ensayo = false;
    Object.entries(PRUEBAS).forEach(([id, [ic, t]], i) => filaMenu(ic, t, `${categoria(id)} ${'🏆'.repeat(ganadas(id))}`, 130 + i * 84, () => ir('concurso', {id})));
    el(`<div class="c" style="top:320px"><span class="chip" style="font-size:14px">${haCompetido() ? 'Hoy ya ha competido: puedes ensayar' : 'Una competición al día'}</span></div>`);
    return;
  }
  if (tipo.id) {
    ensayo = false;
    const {id} = tipo, [ic, t, reglas] = PRUEBAS[id], ya = haCompetido(), k = liga(id);
    el(`<div class="c" style="top:76px">${ico(ic, 64)}<div style="font-size:20px">${t} · ${categoria(id)}</div></div>`);
    el(`<div class="c" style="top:184px;font-size:15px;line-height:1.7">${reglas(k).join('<br>')}<br><span style="color:#ffd45e">Premio ${PREMIO_LIGA[k]} ¥</span></div>`);
    const juega = e => { ensayo = e; id === 'pelota' ? ir('pelota', true) : ir('concurso', id); };
    boton('Ensayar', 'left:104px;top:330px;width:128px;height:54px', () => juega(true));
    boton(ya ? 'Mañana' : 'Competir', `left:248px;top:330px;width:128px;height:54px;background:#f6c063;color:#3a1020;${ya ? 'opacity:.45' : ''}`, () => ya ? aviso('Hoy ya ha competido: vuelve mañana') : juega(false));
    return;
  }
  if (haCompetido()) return ir('concurso');
  const buenos = Object.keys(TRUCOS).filter(id => sabe(id) >= 20);
  if (!buenos.length && ensayo) buenos.push(...Object.keys(TRUCOS).filter(id => !dificil(id)));
  if (!buenos.length) { el('<div class="c" style="top:200px"><span class="chip">Enséñale antes algún truco (20 %)</span></div>'); return boton('Ir a Trucos', 'left:170px;top:260px;width:140px', () => ir('trucos')); }
  const b = muneco(110, 120, 260);
  const orden = el('<div class="c" style="top:92px;font-size:36px;pointer-events:none"></div>'), reloj = el('<div class="a" style="left:140px;top:68px;width:200px;height:10px;border-radius:5px;background:#ffd45e;transform-origin:left"></div>');
  let ronda = 0, total = 0, pide = null, anim;
  const siguiente = () => {
    if (ronda === 3) {
      if (total >= 25 && !ensayo) S.pet.oro = 1; // lo pide la forma épica de alguna especie
      return resultado('trucos', total, `${total} de 30 puntos (hacían falta ${LIGA_MIN.trucos[liga('trucos')]})`);
    }
    pide = azar(buenos); orden.textContent = TRUCOS[pide][0] + '！'; di(TRUCOS[pide][0]);
    anim = reloj.animate([{scale: '1 1'}, {scale: '0 1'}], {duration: 6000, fill: 'forwards'}); const yo = ronda;
    luego(() => { if (pide && ronda === yo) juzga(null); }, 6000);
  };
  const juzga = id => {
    if (!pide) return;
    const bienHecho = id === pide && Math.random() < .5 + sabe(pide) / 200;
    const nota = bienHecho ? Math.min(10, 6 + Math.round(sabe(pide) / 25)) : 2; pide = null; ronda++; total += nota; anim.pause();
    if (bienHecho) { b.hace(id); bien(); } else b.duda();
    [-1, 0, 1].forEach((k, i) => luego(() => { const c = el(`<div class="a" style="left:${218 + k * 78}px;top:352px;width:44px;height:56px;border-radius:8px;background:#fff3da;color:#3a1020;font-size:26px;line-height:56px;text-align:center">${Math.max(1, Math.min(10, nota + k * (i % 2 ? 0 : 1)))}</div>`); c.animate([{translate: '0 60px', opacity: 0}, {translate: '0 0', opacity: 1}], {duration: 250}); pop(); luego(() => c.remove(), 1400); }, 600 + i * 200));
    luego(siguiente, bienHecho ? b.dura(id) + 200 : 2600);
  };
  zonaGestos(juzga);
  compite();
  luego(siguiente, 700);
}, 'Cuatro categorías: ganar una abre la siguiente. En trucos los jueces piden 3. Haz el gesto de cada uno antes de que se acabe el tiempo. Cuanto mejor lo sepa, más nota.'];

V.ficha = ['Ficha', () => {
  if (!nacido()) return;
  cabecera('きろく', 'juntos');
  const p = S.pet.paseos || 0, sig = SITIOS[sitioDe(p) + 1];
  const barra = v => `<span style="display:inline-block;width:110px;height:9px;border-radius:5px;background:#4a3518;vertical-align:middle"><span style="display:block;width:${v}%;height:100%;border-radius:5px;background:#f6c063"></span></span>`;
  const copas = t => '🏆'.repeat(ganadas(t)) || '—';
  const r = el('<div class="a" style="left:72px;top:72px;width:336px;display:flex;flex-direction:column;gap:6px"></div>');
  [`💗 Cariño ${barra(S.pet.carino || 0)}<br><small>aprende antes los trucos</small>`,
    `🎾 Agilidad ${barra(S.pet.agilidad || 0)}<br><small>coge más pelotas al vuelo</small>`,
    `🌸 Paseos: ${p} · ${SITIOS[sitioDe(p)][2]}<br><small>${sig ? `${sig[2]} en ${sig[0] - p} paseos más` : 'todos los sitios abiertos'} · premios hoy ${TAMA.libre ? '∞' : `${Math.min(2, premiosHoy())} de 2`}</small>`,
    `🎓 Concurso de trucos: ${copas('trucos')}<br><small>${ganadas('trucos') === 4 ? 'maestro' : `toca ${LIGAS[liga('trucos')]}: ${LIGA_MIN.trucos[liga('trucos')]} puntos`}</small>`,
    `🏅 Concurso de pelota: ${copas('pelota')}<br><small>${ganadas('pelota') === 4 ? 'maestro' : `toca ${LIGAS[liga('pelota')]}: ${LIGA_MIN.pelota[liga('pelota')]} al vuelo de 5`}</small>`,
  ].forEach(t => el(`<div class="chip" style="font-size:14px;text-align:left;line-height:1.35">${t}</div>`, r));
}, 'Para qué sirve cada cosa y qué falta para lo siguiente.'];

// acariciar de verdad: frotar con el dedo
V.mascota[1] = (base => () => {
  base();
  if (!S.pet?.nace) return;
  const b = $('#bicho');
  if (!b) return;
  b.style.touchAction = 'none';
  let ult = null, andado = 0;
  b.addEventListener('pointerdown', e => { if (xy(e)[1] > 340) return; ult = xy(e); try { b.setPointerCapture(e.pointerId); } catch {} });
  b.addEventListener('pointerup', () => ult = null);
  b.addEventListener('pointermove', e => {
    if (!ult) return; const q = xy(e); andado += Math.hypot(q[0] - ult[0], q[1] - ult[1]); ult = q;
    if (andado > 70) { andado = 0; S.pet.mimos++; N().mimos++; carino(2); mimo(); vuela('💗', q[0], q[1]); son([520, 620]); b.animate([{scale: 1}, {scale: '1.05 .96'}, {scale: 1}], {duration: 200}); }
  });
})(V.mascota[1]);
