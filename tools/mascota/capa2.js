
/* ============ dibujos aprobados ============ */
COSAS.length = 0; COSAS.push(...%COSAS%);
const MENU = %MENU%, EXTRA = %EXTRA%;
// lo que viene de serie no toca nunca, y lo exclusivo se gana haciendo algo
const DE_SERIE = ['hachimaki', 'gorra', 'bonsai', 'tapiz-sakura', 'tapiz-crema', 'solado-tatami', 'solado-madera', 'moqueta-nada', 'moqueta-rosa', 'puerta-madera'];
const sePremia = c => !EXCLUSIVOS[c.id] && !DE_SERIE.includes(c.id);
const EXCLUSIVOS = {corona: 'con amistad nivel 10', flor: 'paseando por el parque', sol: 'paseando por la playa', kasa: 'paseando por el santuario', gato: 'paseando por el festival', 'moqueta-estrella': 'ganando el concurso maestro de trucos', 'tapiz-arcoiris': 'ganando el concurso maestro de pelota'};
document.body.insertAdjacentHTML('beforeend', %DEFS%);
document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yuji+Boku&display=swap">');
const art = id => cosa(id)?.ic || '';

/* ---------- ropa sobre la cara real ---------- */
const lentes = (lente, puente, c) => `<svg viewBox="0 0 370 150" width="370" height="150">${[75, 295].map(x => `<g transform="translate(${x} 75)">${lente}</g>`).join('')}<path d="${puente}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/></svg>`;
const GAFAS = {
  gafas: lentes('<circle r="66" fill="#bfe6f533" stroke="#c9567a" stroke-width="10"/><path d="M-44-12q8-26 34-32" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>', 'M141 70q44-24 88 0', '#c9567a'),
  sol: lentes('<path d="M-70-40h140q4 96-70 96T-70-40z" fill="#1a1420ee" stroke="#f3b93c" stroke-width="8" stroke-linejoin="round"/><path d="M-48-26h36l-34 40z" fill="#fff5"/>', 'M145 44q40-18 80 0', '#f3b93c'),
  gcorazon: lentes('<path d="M0 62C-84 12-80-62-34-62q24 0 34 26 10-26 34-26C80-62 84 12 0 62z" fill="#ffb7ce88" stroke="#ff5c8a" stroke-width="10" stroke-linejoin="round"/><path d="M-50-26q6-20 26-18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>', 'M141 60q44-26 88 0', '#ff5c8a'),
  gestrella: lentes('<path d="M0-72L22-24 74-18 36 18 46 70 0 44-46 70-36 18-74-18-22-24z" fill="#ffe9a077" stroke="#f2a93b" stroke-width="10" stroke-linejoin="round"/><path d="M-30-12l6-18 6 18 18 6-18 6-6 18-6-18-18-6z" fill="#fff"/>', 'M145 66q40-20 80 0', '#f2a93b'),
};
// los objetos con dibujo vectorial (v) van a tamaño de la cara, sujetos a la pieza que se mueve: [pieza, su centro en y]
const ANCLA = {gorro: ['.eyebrows', 105], gafas: ['.eyes', 228], boca: ['', 239], cuello: ['', 239]};
function viste() {
  document.querySelectorAll('.acc').forEach(n => n.remove());
  const face = document.getElementById('face');
  const pon = (donde, estilo, svg) => svg && face.querySelector(donde)?.insertAdjacentHTML('beforeend', `<div class="acc" style="${estilo}">${svg}</div>`);
  face.style.position = 'relative';
  const viejo = id => cosa(id)?.v ? '' : art(id);
  Object.entries(ANCLA).forEach(([tipo, [donde, cy]]) => {
    const v = cosa(S.puesto[tipo])?.v; if (!v) return;
    const [x, y, w, h] = v.caja;
    (donde ? face.querySelector(donde) : face)?.insertAdjacentHTML('beforeend', `<div class="acc acc-${tipo}" style="left:50%;top:50%;margin:${y - cy}px 0 0 ${x - 242}px"><svg viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${v.s}</svg></div>`);
  });
  pon('.eyebrows', 'left:50%;bottom:calc(100% - 46px);margin-left:-65px;font-size:130px', viejo(S.puesto.gorro));
  pon('.eyes', 'left:50%;top:50%;transform:translate(-50%,-50%);width:370px', GAFAS[S.puesto.gafas]);
  const extra = (estilo, svg) => svg && face.insertAdjacentHTML('beforeend', `<div class="acc" style="${estilo}">${svg}</div>`);
  extra('left:50%;bottom:18px;margin-left:-55px;font-size:110px', viejo(S.puesto.boca));
  extra('left:50%;top:calc(100% - 34px);margin-left:-50px;font-size:100px', viejo(S.puesto.cuello));
  const f = FONDOS[S.puesto.fondo];
  document.documentElement.style.setProperty('--cara-fondo', f || '#15100a');
  document.body.style.background = f || '';
}
const manchasEn = (puntos) => puntos.map(([x, y], i) => el(`<div class="a" style="left:${x - 28}px;top:${y - 30}px;font-size:56px;line-height:1;pointer-events:none">${EXTRA.caca[i % 4]}</div>`));

V.cara[1] = (orig => () => { orig(); if (S.sucio) { P.querySelectorAll('div.a').forEach(n => n.textContent === '🟤' && n.remove()); manchasEn([[110,150],[380,300],[290,105],[120,360]]); } })(V.cara[1]);

V.bano[1] = () => {
  cabecera('おふろ');
  const m = manchasEn([[120,160],[345,300],[270,130],[170,350],[110,260],[345,190]]).map((n, i) => ({n, v: 8, x: [120,345,270,170,110,345][i], y: [160,300,130,350,260,190][i]}));
  let ult = 0, fin_ = false;
  aviso('Frota para limpiar');
  const frota = (x, y) => {
    if (fin_ || performance.now() - ult < 60) return; ult = performance.now();
    const s = 22 + Math.random() * 30, b = el(`<div class="a" style="left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#bfe6f588 55%,#8fd3ee55);border:1px solid #fff8;pointer-events:none;transition:transform .9s,opacity .9s"></div>`);
    b.getBoundingClientRect(); b.style.transform = 'translateY(-40px) scale(1.3)'; b.style.opacity = 0; luego(() => b.remove(), 900); son([900 + Math.random() * 600]);
    m.forEach(k => { if (k.v > 0 && Math.hypot(x - k.x, y - k.y) < 50) { k.v--; k.n.style.opacity = k.v / 8; } });
    if (m.every(k => k.v <= 0)) { fin_ = true; S.sucio = 0; S.limpio = Date.now(); cuida('limpio'); gana(10, 4); bien(); gesto('rubor'); aviso('¡Qué limpio! ✨', 3000); }
  };
  dedo(P, frota, frota);
};

/* ---------- menú, álbum y armario ---------- */
MENU.tienda = '<svg viewBox="0 0 64 64" width="1em" height="1em" style="vertical-align:middle"><rect x="10" y="26" width="44" height="30" rx="4" fill="#fff3da"/><rect x="26" y="36" width="12" height="20" rx="2" fill="#8a5a2b"/><path d="M6 14h52v12a6.5 6.5 0 0 1-13 0 6.5 6.5 0 0 1-13 0 6.5 6.5 0 0 1-13 0 6.5 6.5 0 0 1-13 0z" fill="#d9583f"/><path d="M19 14h13v12a6.5 6.5 0 0 1-13 0zm26 0h13v12a6.5 6.5 0 0 1-13 0z" fill="#fffaf0"/></svg>';
// calcado del inicio de Ajustes (templates/ajustes.html): mismo fondo, casillas de cristal y flecha de volver
V.menu[1] = () => {
  const op = [['mascota','Mascota'],['juegos','Juegos'],['coleccion','Colección'],['tienda','Tienda'],['gacha','Gachapón'],['omikuji','Suerte'],['album','Álbum'],['armario','Armario'],['sellos','Sellos']];
  el('<div class="a menu-fondo"></div>');
  const r = el('<div class="a" style="left:84px;top:74px;width:312px;display:grid;grid-template-columns:repeat(3,100px);gap:6px"></div>');
  op.forEach(([id, n]) => el(`<button class="menu-it">${MENU[id]}<span>${n}</span></button>`, r).onclick = () => { pop(); ir(id); });
  const v = boton('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>', '', () => ir('cara'));
  v.className = 'menu-atras';
  v.setAttribute('aria-label', 'Volver');
};

// arrastrar con el dedo una lista (en la Pi el táctil llega como ratón); un arrastre no cuenta como toque
function arrastra(r, vertical) {
  const eje = vertical ? 'clientY' : 'clientX', donde = vertical ? 'scrollTop' : 'scrollLeft';
  let p0 = null, s0 = 0, movido = false;
  r.addEventListener('pointerdown', e => { p0 = e[eje]; s0 = r[donde]; movido = false; });
  r.addEventListener('pointermove', e => {
    if (p0 === null || (!movido && Math.abs(e[eje] - p0) < 10)) return;
    if (!movido) { movido = true; try { r.setPointerCapture(e.pointerId); } catch {} }
    r[donde] = s0 - (e[eje] - p0);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => r.addEventListener(t, () => p0 = null));
  r.addEventListener('click', e => { if (movido) { movido = false; e.stopPropagation(); } }, true);
  return r;
}

// el álbum, por clases: arriba cara o cuarto, debajo las mismas pestañas que el armario y que Decorar, y la lista se desliza
V.album[1] = arg => {
  const {s = 'cara', t = 0, y = 0} = arg || {};
  const SECCIONES = {cara: ['Cara', ROPA], cuarto: ['Cuarto', [[['mueble', 'figura'], 'Muebles'], ['pared', 'Adornos'], ['tapiz', 'Paredes'], ['solado', 'Suelo'], ['moqueta', 'Alfombra'], ['puerta', 'Puerta']]]};
  cabecera('ずかん');
  const pestanas = (estilo, lista, on, f) => {
    const n = el(`<div class="arm-tabs" style="${estilo}"></div>`);
    lista.forEach(([k, nombre]) => el(`<button class="${k === on ? 'on' : ''}">${nombre}</button>`, n).onclick = () => { pop(); f(k); });
  };
  pestanas('left:160px;top:62px;width:160px', Object.entries(SECCIONES).map(([k, v]) => [k, v[0]]), s, k => ir('album', {s: k}));
  const clases = SECCIONES[s][1];
  pestanas('left:54px;top:102px;width:372px', clases.map(([, n], i) => [i, n]), t, i => ir('album', {s, t: i}));
  const tipos = [clases[t][0]].flat(), todos = COSAS.filter(c => tipos.includes(c.tipo)), mios = todos.filter(c => S.tengo[c.id]).length;
  el(`<div class="c" style="top:142px;font-size:13px">${mios} de ${todos.length} · ${S.rep} fichas</div>`);
  const r = arrastra(el('<div class="a alb-rej"></div>'), true);
  // primero lo conseguido
  [...todos].sort((a, b) => !S.tengo[a.id] - !S.tengo[b.id]).forEach(c => {
    const b = el(`<button class="arm-obj ${c.r === 2 ? 'oro' : ''}"><span class="${S.tengo[c.id] ? '' : 'sombra'}">${c.ic}</span></button>`, r);
    [b, ...b.querySelectorAll('*')].forEach(n => n.style.touchAction = 'none');
    b.onclick = () => {
      if (S.tengo[c.id]) aviso(c.jp);
      else if (EXCLUSIVOS[c.id]) aviso(`Se consigue ${EXCLUSIVOS[c.id]}`);
      else if (S.rep >= 3) { S.rep -= 3; S.tengo[c.id] = 1; guardar(); bien(); ir('album', {s, t, y: r.scrollTop}); aviso(`¡${c.jp} conseguido!`); }
      else aviso('Sale en el gachapón');
    };
  });
  r.scrollTop = y;
};

// fila que se desliza con el dedo encima de los objetos, sin barra del navegador
const fila = (top, alto) => {
  const r = el(`<div class="a fila" style="left:88px;top:${top}px;width:304px;height:${alto}px;display:flex;flex-wrap:nowrap;justify-content:safe center;gap:6px;overflow:hidden;pointer-events:auto;touch-action:none"></div>`);
  return arrastra(r); // arrastrar no pone el objeto
};
const ROPA = [['gorro','Gorros'],['gafas','Gafas'],['cuello','Cuello'],['boca','Bigote'],['fondo','Fondo']];
// el armario es un cajón como el de la comida: la cara sube y se encoge para que se vea todo lo puesto
V.armario[1] = (tab = 'gorro', scroll = 0, entra = true) => {
  viste();
  const c = el('<div class="a arm-cajon"><i></i></div>'), tabs = el('<div class="arm-tabs"></div>', c);
  ROPA.forEach(([t, n]) => el(`<button class="${t === tab ? 'on' : ''}">${n}</button>`, tabs).onclick = () => { pop(); ir('armario', [t, 0]); });
  const r = fila(376, 72), lista = COSAS.filter(x => S.tengo[x.id] && x.tipo === tab);
  r.classList.add('arm-fila');
  if (!lista.length) el('<div class="c" style="top:394px"><span class="chip">Aún no tienes: prueba el gachapón</span></div>');
  lista.forEach(x => {
    const b = el(`<button class="arm-obj ${S.puesto[tab] === x.id ? 'on' : ''}">${x.ic}</button>`, r);
    [b, ...b.querySelectorAll('*')].forEach(n => n.style.touchAction = 'none');
    b.onclick = () => { S.puesto[tab] = S.puesto[tab] === x.id ? null : x.id; guardar(); pop(); gesto('feliz'); ir('armario', [tab, r.scrollLeft]); };
  });
  r.scrollLeft = scroll;
  boton('', '', () => ir('menu'), 'volver');
  if (entra) [c, r].forEach(n => n.animate([{translate: '0 170px'}, {translate: '0 0'}], {duration: 420, easing: 'cubic-bezier(.2,1.2,.35,1)'}));
};
V.armario[1] = (base => a => Array.isArray(a) ? base(a[0], a[1], false) : base(a))(V.armario[1]);

/* ---------- habitación decorable ---------- */
const pat = (id, w, h, dentro, tr = '') => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${tr}>${dentro}</pattern>`;
const caja = (w, h, c) => `<rect width="${w}" height="${h}" fill="${c}"/>`;
const PAREDES = {
  crema: ['Crema', 40, 40, caja(40,40,'#f6e6c4')],
  rayas: ['Rayas', 32, 32, caja(32,32,'#ffe3ec') + '<rect width="14" height="32" fill="#ffc6d8"/>'],
  sakura: ['Sakura', 48, 48, caja(48,48,'#ffeef2') + [[12,12],[36,36]].map(([x,y]) => `<g transform="translate(${x} ${y})" fill="#ffadc4">${[0,72,144,216,288].map(a => `<ellipse cy="-6" rx="3.5" ry="6" transform="rotate(${a})"/>`).join('')}<circle r="2.5" fill="#ffd45e"/></g>`).join('')],
  noche: ['Noche', 46, 46, caja(46,46,'#2c2f5e') + '<path d="M12 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffe27a"/><circle cx="34" cy="32" r="2" fill="#fff"/><circle cx="30" cy="9" r="1.2" fill="#fff"/>'],
  lunares: ['Lunares', 28, 28, caja(28,28,'#b8ecd7') + '<circle cx="7" cy="7" r="4" fill="#fff"/><circle cx="21" cy="21" r="4" fill="#fff"/>'],
  madera: ['Madera', 24, 60, caja(24,60,'#c99a66') + '<path d="M0 0v60M12 8v30" stroke="#9c6f43" stroke-width="2"/>'],
  nubes: ['Cielo', 70, 50, caja(70,50,'#bfe3ff') + '<path d="M12 30a9 9 0 019-11 11 11 0 0120 2 8 8 0 011 16H16a7 7 0 01-4-7z" fill="#fff"/>'],
  bambu: ['Bambú', 30, 44, caja(30,44,'#e5f2c8') + '<path d="M9 0v44" stroke="#8fc46a" stroke-width="7"/><path d="M5 20h8M5 42h8" stroke="#6a9e4c" stroke-width="2"/><path d="M12 16q10-6 14-2-7 8-14 2z" fill="#8fc46a"/>'],
};
const SUELOS = {
  tatami: ['Tatami', 60, 30, caja(60,30,'#cfc27a') + '<path d="M0 0h60v30H0zM30 0v30" fill="none" stroke="#6f7a3a" stroke-width="3"/><path d="M4 8h22M4 16h22M4 24h22M34 8h22M34 16h22M34 24h22" stroke="#b8ab66"/>'],
  madera: ['Madera', 64, 18, caja(64,18,'#b57f4c') + '<path d="M0 0h64M20 0v18" stroke="#8a5a30" stroke-width="2"/><path d="M28 9h24" stroke="#c9955f" stroke-width="2"/>'],
  damero: ['Damero', 40, 40, caja(40,40,'#fff3e4') + '<path d="M0 0h20v20H0zM20 20h20v20H20z" fill="#ffadc4"/>'],
  cesped: ['Césped', 30, 30, caja(30,30,'#8fc46a') + '<path d="M5 12l3-7 3 7M19 25l3-7 3 7" fill="none" stroke="#6a9e4c" stroke-width="2"/><circle cx="22" cy="8" r="2.5" fill="#fff"/>'],
  piedra: ['Piedra', 46, 34, caja(46,34,'#9a9890') + '<ellipse cx="13" cy="10" rx="12" ry="8" fill="#b9b7ad"/><ellipse cx="34" cy="24" rx="11" ry="8" fill="#c9c6bb"/>'],
  nube: ['Nube', 40, 26, caja(40,26,'#d9c6ff') + '<circle cx="10" cy="13" r="9" fill="#e9ddff"/><circle cx="30" cy="2" r="8" fill="#e9ddff"/><circle cx="30" cy="26" r="8" fill="#e9ddff"/>'],
};
const ALFOMBRAS = {
  nada: ['Sin alfombra', ''],
  rosa: ['Rosa', '<ellipse rx="92" ry="46" fill="#ffadc4"/><ellipse rx="70" ry="35" fill="none" stroke="#fff3e4" stroke-width="6" stroke-dasharray="10 8"/>'],
  sakura: ['Flor', '<g transform="scale(2 1)" fill="#ffc6d8">' + [0,72,144,216,288].map(a => `<ellipse cy="-26" rx="19" ry="24" transform="rotate(${a})"/>`).join('') + '<circle r="16" fill="#ffd45e"/></g>'],
  daruma: ['Daruma', '<ellipse rx="90" ry="45" fill="#e04b32"/><ellipse rx="56" ry="28" fill="#fff3e4"/><ellipse cx="-20" cy="-2" rx="9" ry="6" fill="#2a1a0e"/><ellipse cx="20" cy="-2" rx="9" ry="6" fill="#2a1a0e"/>'],
  rayas: ['Azul', '<path d="M0-48L96 0 0 48-96 0z" fill="#4f93c0"/><path d="M0-34L68 0 0 34-68 0z" fill="none" stroke="#fff3da" stroke-width="7"/><path d="M0-17L34 0 0 17-34 0z" fill="#fff3da"/>'],
};
let elegido = null, entraDeco = false; // entraDeco: el cajón de decorar sube solo al llegar, no en cada toque
const SALA0 = () => ({pared:'sakura', suelo:'tatami', alfombra:'rosa', cosas:[{id:'bonsai', i:0, j:4}, {id:'ventana', x:150, y:150}]});
const TW = 190 / 6, TH = 95 / 6;
const celdaXY = (i, j) => [240 + (i - j) * TW, 185 + (i + j + 1) * TH];
const aCelda = (x, y) => { const a = (x - 240) / TW, b = (y - 185) / TH, c = v => Math.max(0, Math.min(5, Math.round(v))); return [c((a + b - 1) / 2), c((b - 1 - a) / 2)]; };
const DESPL = {}; // hasta dónde se había corrido cada lista de decorar
// la puerta de salida, en la pared derecha: shōji de madera con su cartel 出口
const PUERTA = `<g transform="matrix(1 .5 0 1 332 231)"><rect x="-5" y="-93" width="62" height="93" rx="3" fill="#6b4528"/><rect width="52" height="88" y="-88" fill="#a8743f"/><rect x="6" y="-82" width="40" height="52" fill="#fff6dc"/><path d="M19-82v52M33-82v52M6-65h40M6-47h40" stroke="#a8743f" stroke-width="3"/><path d="M6-22h40v16H6z" fill="#8a5a30"/><circle cx="8" cy="-34" r="3.5" fill="#ffd45e"/><rect x="-1" y="-122" width="54" height="25" rx="5" fill="#2f7a4a" stroke="#fff3da" stroke-width="2"/><g text-anchor="middle" fill="#fff" font-weight="800" font-family="'M PLUS Rounded 1c',sans-serif"><text x="26" y="-112" font-size="7">でぐち</text><text x="26" y="-100" font-size="13">出口</text></g></g>`;
const PUERTAS = {madera: ['Madera', PUERTA]}; // las demás llegan en capa10
V.cuarto[1] = (estado, fondo) => {
  if (!estado && !fondo) return ir('mascota');
  S.sala ||= SALA0();
  const sala = S.sala, edita = !!estado, tab = estado || 'muebles';
  P.style.background = '#241a10';
  const d = new Date(), h = noche ? 23 : d.getHours();
  const PA = PAREDES[sala.pared], SU = SUELOS[sala.suelo];
  const patron = (id, def, tr) => pat(id, def[1], def[2], def[3], tr);
  el(`<svg class="a" width="480" height="480" style="left:0;top:0;pointer-events:none"><defs>${patron('p-izq', PA, 'patternTransform="matrix(1 -.5 0 1 0 0)"')}${patron('p-der', PA, 'patternTransform="matrix(1 .5 0 1 0 0)"')}${patron('p-suelo', SU, 'patternTransform="matrix(.894 .447 -.894 .447 240 185)"')}</defs>
    <path d="M50 280L240 185V55L50 150z" fill="url(#p-izq)"/><path d="M240 185L430 280V150L240 55z" fill="url(#p-der)"/><path d="M240 185L430 280V150L240 55z" fill="#0002"/>
    <path d="M240 185L430 280 240 375 50 280z" fill="url(#p-suelo)"/>
    <path d="M50 280L240 185 430 280M240 185V55" fill="none" stroke="#7a5430" stroke-width="5"/><path d="M50 280v10L240 385l190-95v-10L240 375z" fill="#6b4528"/>
    <g transform="translate(240 280)">${ALFOMBRAS[sala.alfombra][1]}</g>${(PUERTAS[sala.puerta] || PUERTAS.madera)[1]}
    ${h < 6 || h >= 20 ? '<path d="M240 185L430 280 240 375 50 280zM50 280V150L240 55l190 95v130L240 185z" fill="#10184055"/>' : ''}</svg>`);
  // al decorar, el cuarto sube y se encoge como la cara en el armario; sala = coordenadas de dentro
  const K = .8, DX = 48, DY = 8, aSala = (x, y) => edita ? [(x - DX) / K, (y - DY) / K] : [x, y];
  let capa = null;
  const pinta = (k) => {
    const c = cosa(k.id); if (!c) return;
    const pared = c.tipo === 'pared';
    const n = el(`<div class="a" style="font-size:${pared ? 68 : 72}px;line-height:1;pointer-events:auto;cursor:grab">${c.ic}</div>`);
    const coloca = () => {
      if (pared) { n.style.left = k.x - 34 + 'px'; n.style.top = k.y - 34 + 'px'; n.style.transform = `skewY(${k.x < 240 ? -26.5 : 26.5}deg)`; n.style.zIndex = 1; }
      else { const [x, y] = celdaXY(k.i, k.j); n.style.left = x - 36 + 'px'; n.style.top = y - 58 + 'px'; n.style.transform = k.flip ? 'scaleX(-1)' : ''; n.style.zIndex = Math.round(y); }
    };
    coloca();
    if (!edita) { n.onclick = () => { n.animate([{translate: '0 0'}, {translate: '0 -14px'}, {translate: '0 0'}], 350); pop(); aviso(c.jp, 1200); }; return; }
    let ini, movido;
    dedo(n, (x, y) => { ini = [x, y]; movido = false; n.style.zIndex = 900; capa.style.zIndex = 960; }, (px, py) => { const [x, y] = [px, py];
      if (Math.hypot(x - ini[0], y - ini[1]) < 6 && !movido) return; movido = true;
      const [sx, sy] = aSala(x, y); n.style.left = sx - 36 + 'px'; n.style.top = sy - 40 + 'px';
    }, (px, py) => { const [x, y] = aSala(px, py); capa.style.zIndex = 0;
      if (movido && py > 322) { sala.cosas.splice(sala.cosas.indexOf(k), 1); guardar(); mal(); ir('cuarto', 'muebles'); return; }
      else if (movido) {
        if (pared) { k.x = Math.max(85, Math.min(395, x)); const base = 185 + Math.abs(k.x - 240) * .5; k.y = Math.max(base - 100, Math.min(base - 30, y)); }
        else [k.i, k.j] = aCelda(x, y + 18);
        coloca(); pop();
      } else { if (!pared) { k.flip = !k.flip; pop(); } coloca(); }
      guardar();
    });
  };
  sala.cosas.forEach(pinta);
  if (!edita) return;
  capa = el(`<div class="a" style="left:0;top:0;width:480px;height:480px;pointer-events:none;z-index:0;transform-origin:0 0;transform:translate(${DX}px,${DY}px) scale(${K})"></div>`);
  capa.append(...[...P.children].filter(n => n !== capa));
  const c = el('<div class="a arm-cajon" style="z-index:900"><i></i></div>'), tabs = el('<div class="arm-tabs"></div>', c);
  [['muebles','Muebles'],['pared','Paredes'],['suelo','Suelo'],['alfombra','Alfombra'],['puerta','Puerta']].forEach(([t, n]) =>
    el(`<button class="${t === tab ? 'on' : ''}">${n}</button>`, tabs).onclick = () => { pop(); ir('cuarto', t); });
  const r = fila(376, 72); r.classList.add('arm-fila'); r.style.zIndex = 950;
  const mini = (html, sel, f) => {
    const b = el(`<button class="arm-obj ${sel ? 'on' : ''}">${html}</button>`, r);
    [b, ...b.querySelectorAll('*')].forEach(n => n.style.touchAction = 'none');
    b.onclick = f;
  };
  if (tab === 'muebles') {
    const libres = COSAS.filter(c => S.tengo[c.id] && ['mueble','figura','pared'].includes(c.tipo) && !sala.cosas.some(k => k.id === c.id));
    if (!libres.length) el('<div class="c" style="top:394px;z-index:950"><span class="chip">Todo puesto · gana más en el gachapón</span></div>');
    libres.forEach(c => mini(c.ic, elegido === c.id, () => { elegido = c.id; pop(); ir('cuarto', 'muebles'); aviso(c.tipo === 'pared' ? 'Toca la pared donde lo quieres' : 'Toca el suelo donde lo quieres', 2500); }));
    // el mueble elegido se coloca donde toques
    P.onpointerdown = e => {
      if (!elegido || e.target !== P) return;
      const c = cosa(elegido), [px, py] = xy(e), [x, y] = aSala(px, py);
      if (py > 320 || y < 55) return;
      if (c.tipo === 'pared') { const k = {id: c.id, x: Math.max(85, Math.min(395, x))}, base = 185 + Math.abs(k.x - 240) * .5; k.y = Math.max(base - 100, Math.min(base - 30, y)); sala.cosas.push(k); }
      else { const [i, j] = aCelda(x, y); sala.cosas.push({id: c.id, i, j}); }
      elegido = null; guardar(); pop(); ir('cuarto', 'muebles');
    };
  } else {
    const grupo = {pared: PAREDES, suelo: SUELOS, alfombra: ALFOMBRAS, puerta: PUERTAS}[tab];
    Object.entries(grupo).forEach(([id, def]) => {
      const muestra = tab === 'puerta' ? cosa('puerta-' + id).ic : tab === 'alfombra' ? `<svg viewBox="-100 -60 200 120" width="1em" height="1em">${def[1] || '<path d="M-60-40L60 40M60-40L-60 40" stroke="#888" stroke-width="12"/>'}</svg>`
        : `<svg viewBox="0 0 60 60" width="1em" height="1em"><defs>${pat('m-' + tab + id, def[1], def[2], def[3])}</defs><rect width="60" height="60" rx="10" fill="url(#m-${tab + id})"/></svg>`;
      const si = S.tengo[GRUPOS[tab][0] + '-' + id];
      mini(si ? muestra : `<span style="position:relative;line-height:1"><span style="opacity:.3">${muestra}</span><span style="position:absolute;left:0;right:0;top:6px;font-size:22px;text-align:center">🔒</span></span>`, (sala[tab] || 'madera') === id, () => { if (!si) return aviso('Se gana en el gachapón o en las clases', 2600); sala[tab] = id; guardar(); pop(); ir('cuarto', tab); });
    });
  }
  // la lista sigue donde estaba al elegir o colocar algo
  r.scrollLeft = DESPL[tab] || 0; r.addEventListener('scroll', () => DESPL[tab] = r.scrollLeft);
  boton('', '', () => ir('mascota'), 'volver');
  if (entraDeco) [c, r].forEach(n => n.animate([{translate: '0 170px'}, {translate: '0 0'}], {duration: 420, easing: 'cubic-bezier(.2,1.2,.35,1)'}));
  entraDeco = false;
};
V.cuarto[2] = 'Pulsa Decorar: toca un mueble de la fila y luego el sitio donde lo quieres. Arrastra los puestos por la cuadrícula, tócalos para girarlos y bájalos al cajón para guardarlos.';

/* ---------- fuegos artificiales de verdad ---------- */
V.hanabi[1] = () => {
  cabecera('はなび', 'juegos');
  const cv = el('<canvas class="a" width="240" height="240" style="left:0;top:0;width:480px;height:480px;background:linear-gradient(#050818,#1d1c44);pointer-events:none"></canvas>'); P.prepend(cv);
  const casa = (x, y, w, h) => `<path d="M${x - 8} ${y}l${w / 2 + 8} -16 ${w / 2 + 8} 16z" fill="#161233"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0d0b22"/>`
    + [...Array(Math.floor(w / 18))].map((_, i) => `<rect x="${x + 6 + i * 18}" y="${y + 8}" width="9" height="11" rx="1" fill="#ffcf6a" opacity="${i % 2 ? .55 : .9}"/>`).join('');
  const piso = (y, w) => `<path d="M${112 - w} ${y}q${w} -14 ${w * 2} 0l-8 5H${120 - w}z" fill="#161233"/><rect x="${112 - w * .55}" y="${y + 4}" width="${w * 1.1}" height="18" fill="#0d0b22"/><rect x="108" y="${y + 9}" width="8" height="8" fill="#ffcf6a" opacity=".8"/>`;
  const farol = (x, y) => `<path d="M${x} ${y - 12}v6" stroke="#8a6a3e" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="8" ry="9" fill="#e0483a"/><ellipse cx="${x}" cy="${y}" rx="3" ry="7" fill="#ffb070" opacity=".7"/><path d="M${x - 5} ${y - 8}h10M${x - 5} ${y + 8}h10" stroke="#3a1420" stroke-width="3"/>`;
  cv.after(el(`<svg class="a" width="480" height="480" viewBox="0 0 480 480" style="left:0;top:0;pointer-events:none">
    <circle cx="106" cy="128" r="22" fill="#ffe9a8"/><circle cx="97" cy="122" r="19" fill="#0c0e24"/><g transform="translate(0 -34)">
    <path d="M0 404q70-44 150-12t150 4 180-20v104H0z" fill="#141138"/>
    ${piso(330, 28)}${piso(356, 36)}${piso(382, 44)}<path d="M112 330v-20" stroke="#161233" stroke-width="4"/>
    ${casa(160, 404, 56, 34)}${casa(262, 410, 42, 30)}${casa(316, 398, 72, 42)}${casa(46, 412, 50, 30)}
    <g stroke="#a8362c" stroke-width="7" stroke-linecap="round" fill="none"><path d="M398 438v-52M434 438v-52M386 384q30 8 60 0M394 398h44"/></g>
    <rect y="438" width="480" height="80" fill="#0a0f2a"/>
    <g stroke="#ffcf6a" stroke-width="3" stroke-linecap="round" opacity=".35"><path d="M176 448h22M184 458h10M330 446h30M340 458h16M276 450h14M104 452h18M410 448h14"/></g>
    <path d="M30 372q90 26 175 20M300 390q80 8 150-26" stroke="#8a6a3e" stroke-width="1.5" fill="none" opacity=".7"/>
    ${[[30, 372], [205, 392], [300, 390], [450, 364]].map(([px, py]) => `<rect x="${px - 3.5}" y="${py - 6}" width="7" height="${448 - py}" rx="2" fill="#7a5530"/><rect x="${px - 6}" y="${py - 11}" width="12" height="6" rx="2" fill="#a8362c"/><ellipse cx="${px}" cy="443" rx="9" ry="3" fill="#000" opacity=".35"/>`).join('')}
    ${farol(58, 391)}${farol(104, 401)}${farol(160, 404)}${farol(352, 402)}${farol(402, 390)}</g>
  </svg>`));
  const x = cv.getContext('2d'); x.scale(.5, .5); const az = Math.random, estrellas = [...Array(60)].map(() => [az() * 480, az() * 330, az() * 1.2 + .4]);
  const TIPOS = [['peonia','#ff5c7a','#ffb3c1'], ['crisantemo','#ffc24a','#fff1b8'], ['anillo','#5ad1ff','#9cff8a'], ['sauce','#ffd27a','#fff6d8']];
  // entre 7 y 10 fuegos buenos, más 2 o 3 de humo (el primero nunca lo es)
  const buenos = 7 + (az() * 4 | 0), total = buenos + 2 + (az() * 2 | 0);
  let humo = false; const humos = Array.from({length: total - 1}, (_, i) => i + 1).sort(() => az() - .5).slice(0, total - buenos);
  let Pt = [], tiro = 0, puntos = 0, t = 0, dura = 1400, vuelo = false, flash = null, q = 0;
  el('<div class="a" style="left:190px;top:110px;width:100px;height:60px;border:3px dashed #fff3da66;border-radius:30px;pointer-events:none"></div>');
  const info = el('<div class="c" style="top:64px;pointer-events:none"></div>');
  const marca = () => info.innerHTML = `<span class="chip">Fuegos ${puntos} / ${buenos}</span>`;
  const estalla = (cx, cy) => {
    const [tp, c1, c2] = TIPOS[(tiro - 1) % 4], sauce = tp === 'sauce', N = {peonia:48, crisantemo:54, anillo:48, sauce:40}[tp];
    for (let i = 0; i < N; i++) {
      let vx, vy, c = az() < .75 ? c1 : c2;
      if (tp === 'anillo') { const e = i < 32, a = (i % (e ? 32 : 16)) / (e ? 32 : 16) * 6.283, v = e ? 4.6 : 2.3; vx = Math.cos(a) * v; vy = Math.sin(a) * v; c = e ? c1 : c2; }
      else { const a = az() * 6.283, z = az() * 2 - 1, s = Math.sqrt(1 - z * z), v = sauce ? 3.6 * (.55 + az() * .45) : 5.4 * (.9 + az() * .15); vx = Math.cos(a) * s * v; vy = Math.sin(a) * s * v; }
      Pt.push({x:cx, y:cy, vx, vy, l:1, d:sauce ? .009 + az() * .004 : .017 + az() * .006, g:sauce ? .05 : .04, k:sauce ? .965 : .95, c, tp, h:[]});
    }
    flash = {x:cx, y:cy, c:c1, v:1};
  };
  const lanza = () => { if (tiro === total) return fin('hanabi', Math.max(0, puntos - (buenos - 3)), `Fuegos perfectos: ${puntos} de ${buenos}`); humo = humos.includes(tiro); tiro++; t = 0; dura = 520 + az() * 380; vuelo = true; marca(); window.KaitoSonido?.play('cohete', dura / 1000); };
  const cartel = (grande, pequeno, color) => {
    const v = el(`<div class="c" style="top:250px;display:flex;justify-content:center;pointer-events:none;z-index:40"><div style="position:relative;padding:8px 26px 10px;border-radius:22px;background:${color};border:4px solid #fff3da;box-shadow:0 0 22px ${color},0 6px 0 #0006;color:#fff3da;line-height:1.15"><b style="display:block;font-size:28px;white-space:nowrap">${grande}</b><span style="display:block;font-size:14px;white-space:nowrap">${pequeno}</span>${[[-14, -12, 20], [100, -6, 14], [92, 88, 18], [-10, 80, 12]].map(([x, y, t]) => `<svg viewBox="-10 -10 20 20" width="${t}" height="${t}" style="position:absolute;left:${x}%;top:${y}%"><path d="M0-10L2.5-2.5 10 0 2.5 2.5 0 10-2.5 2.5-10 0-2.5-2.5z" fill="#ffd45e"/></svg>`).join('')}</div></div>`);
    v.firstChild.animate([{scale: .3, rotate: '-10deg'}, {scale: 1.15, rotate: '3deg', offset: .6}, {scale: 1, rotate: '-2deg'}], {duration: 380});
    v.firstChild.style.rotate = '-2deg';
    luego(() => v.remove(), 950);
  };
  const boom = ok => {
    vuelo = false; const y = 410 - t * 330;
    if (humo) { if (ok === null) cartel('¡Bien visto!', 'Era de humo', '#3f86a8'); else { puntos = Math.max(0, puntos - 1); mal(); cartel('¡Humo!', '−1 punto', '#6a5a78'); } }
    else if (ok) { puntos++; estalla(240, y); window.KaitoSonido?.play('petardo'); cartel('¡Precioso!', '+1', '#d9583f'); } else { mal(); cartel('¡Uy!', 'Se te ha escapado', '#6a5a48'); }
    marca();
    luego(lanza, ok && !humo ? 1900 : 1000);
  };
  dedo(P, (a, b, e) => { if (vuelo && !e.target.closest('button')) { const h = 410 - t * 330; boom(humo ? true : h > 112 && h < 170); } });
  const circulo = (a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  bucle(dt => {
    q++;
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 480, 480);
    x.fillStyle = '#fff'; estrellas.forEach(([a, b, s]) => { x.globalAlpha = .25 + .2 * Math.sin(q / 18 + a); x.fillRect(a, b, s, s); });
    x.globalCompositeOperation = 'lighter';
    if (vuelo) {
      t += dt / dura; const y = 410 - t * 330;
      for (let i = 0; i < 14; i++) { x.globalAlpha = (1 - i / 14) * .9; x.fillStyle = humo ? '#6f7078' : '#ffd9a0'; circulo(240 + Math.sin(i + q) * (humo ? 6 : 1.4), y + i * 5, humo ? 8 - i * .3 : 3.4 - i * .2); }
      if (t >= 1) boom(humo ? null : false);
    }
    if (flash && flash.v > 0) { const g = x.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, 190); g.addColorStop(0, flash.c); g.addColorStop(1, 'transparent'); x.globalAlpha = flash.v * .45; x.fillStyle = g; x.fillRect(flash.x - 190, flash.y - 190, 380, 380); flash.v -= .05; }
    const f = Math.min(2, dt / 16.7); // a 60 fps cada paso es uno
    Pt.forEach(p => {
      p.h.push([p.x, p.y]); if (p.h.length > ({sauce:10, crisantemo:7}[p.tp] || 4)) p.h.shift();
      p.x += p.vx * f * .7; p.y += p.vy * f * .7; p.vx *= p.k ** (f * .7); p.vy = p.vy * p.k ** (f * .7) + p.g * f * .7; p.l -= p.d * f * .7;
      x.strokeStyle = p.c; x.lineCap = 'round';
      // la estela, de un solo trazo
      x.globalAlpha = Math.max(0, p.l) * .5; x.lineWidth = 2; x.beginPath(); x.moveTo(...p.h[0]); p.h.forEach(q => x.lineTo(...q)); x.lineTo(p.x, p.y); x.stroke();
      const chispa = p.tp === 'crisantemo' && p.l < .45 ? (az() < .5 ? 2.2 : 0) : 1;
      if (p.l > 0 && chispa) { x.globalAlpha = Math.min(1, p.l * 1.3) * .18; x.fillStyle = p.c; circulo(p.x, p.y, 7); x.globalAlpha = Math.min(1, p.l * 1.4); x.fillStyle = '#fff'; circulo(p.x, p.y, 1.5 * chispa); }
    });
    Pt = Pt.filter(p => p.l > 0);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; 
  });
  luego(lanza, 700);
};

/* ---------- libreta de sellos ---------- */
const KN = ['','一','二','三','四','五','六','七','八','九'];
const kn = n => n < 10 ? KN[n] : (n < 20 ? '' : KN[n / 10 | 0]) + '十' + KN[n % 10];
const hoy = () => { const d = new Date(); return `令和${kn(d.getFullYear() - 2018)}年${kn(d.getMonth() + 1)}月${kn(d.getDate())}日`; };
function tarea() { guardar(); }
addEventListener('message', ({data}) => {
  if (data?.cmd === 'sello') { const k = GANADO.findIndex((_, j) => !mios().some(g => g.i === j)); if (k >= 0) { mios().push({i: k, f: hoy()}); ir('sellos', {n: mios().length - 1}); } }
  if (data?.cmd === 'todo') { COSAS.forEach(c => S.tengo[c.id] = 1); guardar(); ir(pantalla); aviso('¡Tienes todo!'); }
});
document.fonts?.load('60px "Yuji Boku"', '奉拝浅草寺');
