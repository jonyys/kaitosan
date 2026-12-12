V_ = lambda p, w, h: f'<svg viewBox="0 0 {w} {h}" width="1em" height="{h/w}em" style="vertical-align:middle">{p}</svg>'
oreja = '<path d="M8 58L20 6l28 40zM92 58L80 6L52 46z" fill="#f6c063"/><path d="M18 44l5-24 14 22zM82 44l-5-24-14 22z" fill="#ff8080"/>'
ACC = {
 'hachimaki': V_('<path d="M6 44Q50 24 94 44L94 56Q50 38 6 56Z" fill="#fff3da"/><circle cx="50" cy="40" r="7" fill="#d9583f"/>',100,60),
 'gorra': V_('<path d="M16 52q4-42 38-42t32 42z" fill="#4f93a8"/><path d="M60 52q30-8 40 2q-12 10-40 4z" fill="#33687a"/><circle cx="52" cy="10" r="5" fill="#33687a"/>',100,60),
 'flor': V_('<g transform="translate(76 34)" fill="#ff9db5">'+''.join(f'<ellipse cy="-12" rx="9" ry="13" transform="rotate({a})"/>' for a in range(0,360,72))+'<circle r="7" fill="#f6c063"/></g>',100,60),
 'lazo': V_('<path d="M50 40L18 20v40zM50 40l32-20v40z" fill="#d9583f"/><circle cx="50" cy="40" r="9" fill="#b53f2a"/>',100,60),
 'gato': V_(oreja,100,60),
 'kasa': V_('<path d="M2 50L50 6l48 44q-48 16-96 0z" fill="#e8c27a"/><path d="M50 6L26 54M50 6v52M50 6l24 48" stroke="#a87c3e" stroke-width="2" fill="none"/>',100,60),
 'corona': V_('<path d="M18 54L14 12l20 20L50 4l16 28 20-20-4 42z" fill="#f6c063"/><circle cx="50" cy="40" r="6" fill="#d9583f"/><circle cx="30" cy="43" r="4" fill="#4f93a8"/><circle cx="70" cy="43" r="4" fill="#4f93a8"/>',100,60),
 'gafas': V_('<g fill="none" stroke="#c9567a" stroke-width="9"><circle cx="75" cy="75" r="66"/><circle cx="295" cy="75" r="66"/><path d="M141 70q44-24 88 0"/></g>',370,150),
 'sol': V_('<path d="M6 30h140q4 100-68 100T6 30zM224 30h140q4 100-72 100T224 30z" fill="#1a1006"/><path d="M146 44q39-18 78 0M6 34h358" stroke="#f6c063" stroke-width="9" fill="none"/><path d="M30 46l40 0-34 40z M248 46l40 0-34 40z" fill="#fff3da55"/>',370,150),
}
cambia("].map(([id,ic,jp,tipo,r,f]) => ({id,ic,jp,tipo,r,f}));",
       "].map(([id,ic,jp,tipo,r,f]) => ({id,ic,jp,tipo,r,f}));\nconst ACC = " + json.dumps(ACC) + ";\nCOSAS.forEach(c => { if (ACC[c.id]) c.ic = ACC[c.id]; });")

# la capa vive dentro de la cara
cambia("const $ = s => document.querySelector(s), P = $('#p');", "const $ = s => document.querySelector(s), P = $('#demo');\nfor (const t of ['pointerdown','pointermove','pointerup','click']) P.addEventListener(t, e => e.stopPropagation());\nwindow.kaitoDormirse = () => {}; window.kaitoIrAlReloj = () => {};\nconst gesto = (n) => window.kaitoGesto?.(n, true);")
# un solo monedero con el cajón real
cambia("const guardar = () => { try {", "Object.defineProperty(S, 'yen', {get: () => TAMA.yen, set: v => { TAMA.yen = v; }, enumerable: false});\nconst guardar = () => { try { localStorage.setItem('kaitoTama', JSON.stringify(TAMA));")
cambia("const NUEVO = () => ({yen:600,", "const NUEVO = () => ({")
cambia("try { S = {...S, ...JSON.parse", "try { Object.assign(S, JSON.parse"); cambia("|| '{}')}; } catch {}", "|| '{}')); } catch {}")
cambia("noche = false, pantalla", "noche = false, tNoche, pantalla")

corta("/* ---------- la cara ---------- */", "/* ---------- pantallas ---------- */", r'''
/* ---------- lo que se pone encima de la cara real ---------- */
const FONDOS = {fuji:'#14233f', sakura:'#3a1c28', mar:'#0f2e38'};
function viste() {
  document.querySelectorAll('.acc').forEach(n => n.remove());
  const g = ACC[S.puesto.gorro], o = ACC[S.puesto.gafas];
  if (g) document.querySelector('#face .eyebrows').insertAdjacentHTML('beforeend', `<div class="acc acc-g">${g}</div>`);
  if (o) document.querySelector('#face .eyes').insertAdjacentHTML('beforeend', `<div class="acc acc-o">${o}</div>`);
  const f = FONDOS[S.puesto.fondo];
  document.documentElement.style.setProperty('--cara-fondo', f || '#15100a');
  document.body.style.background = f || '';
}
function abreCajon() {
  const ev = (t, y) => document.body.dispatchEvent(new PointerEvent(t, {bubbles:true, clientX:240, clientY:y, pointerId:7}));
  ev('pointerdown', innerHeight - 20); ev('pointermove', innerHeight - 120); ev('pointerup', innerHeight - 120);
}
''')

corta("function ir(nombre, arg) {", "function cabecera(", r'''// pantallas por las que se ha pasado, para que la ✕ deshaga el camino; las de paso no se apuntan
const rastro = [], DE_PASO = ['paseando'];
function ir(nombre, arg) {
  if (volviendo) {
    volviendo = false;
    const i = rastro.findIndex(r => r[0] === pantalla);
    if (i > 0 && nombre !== pantalla) [nombre, arg] = rastro[i - 1]; // si la ✕ sube un nivel dentro de la misma, se respeta
  }
  const k = rastro.findIndex(r => r[0] === nombre);
  if (k >= 0) rastro.length = k;
  if (!DE_PASO.includes(nombre)) rastro.push([nombre, arg]);
  vivo++; timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = [];
  pantalla = nombre; P.innerHTML = ''; P.onpointerdown = P.onpointermove = P.onpointerup = null; P.style.background = '';
  P.className = nombre === 'cara' ? '' : ['armario','bano'].includes(nombre) ? 'sobre' : 'llena';
  viste(); window.kaitoMascotaRefrescar?.();
  V[nombre][1](arg);
  parent.postMessage({pantalla: nombre, pista: `${V[nombre][0]}: ${V[nombre][2]}`}, '*');
}
''')

corta("V.cara = ", "V.menu = ", r'''V.cara = ['Cara de Kaito', () => {
  boton('', '', () => ir('menu'), 'perla').setAttribute('aria-label', 'Menú');
  if (noche) { const duerme = () => gesto('dormirse'); duerme(); cada(duerme, 28000); cada(() => aviso(azar(['むにゃむにゃ… ラーメン…','すし… もっと…','ぐー… ぐー…'])), 7000); return; }
  if (S.antojo !== null) { const o = CAT.find(c => c.id === S.antojo); el(`<div class="c" style="top:22px"><span class="chip">💭 ${o.jp} たべたい！</span></div>`); }
  if (S.sucio) { [[120,150],[345,300],[270,115],[160,345]].forEach(([x, y]) => el(`<div class="a" style="left:${x}px;top:${y}px;font-size:30px">🟤</div>`)); boton('🛁 Bañar', 'left:185px;top:388px;width:110px', () => ir('bano')); }
  cada(() => {
    if (document.querySelector('#mascotaDrawer.abierto') || window.kaitoJugando) return;
    const k = Math.random();
    if (k < .25) { gesto('saltito'); aviso('はくしょん！ (¡Achís!)'); }
    else if (k < .5) { gesto('silbar'); aviso('ふんふん♪'); }
    else if (k < .75) gesto(azar(['guino','ladeo','estrellitas']));
    else { const b = boton('🎁', 'left:130px;top:392px;font-size:30px', () => { b.remove(); gana(30, 2); gesto('corazones'); aviso('プレゼント！ +30 ¥'); window.kaitoMascotaRefrescar?.(); }); }
  }, 12000);
}, 'La cara real del robot. Acaríciala o mantén el dedo (cosquillas). Desliza desde abajo para el cajón de comida y juegos; desde arriba, el de ajustes. La perla abre el menú.'];

''')

cambia("['comida','🍙','Comida']", "['comida','🍙','Comida']")
corta("V.comida = ", "V.bano = ", r'''V.comida = ['Comida', () => { ir('cara'); abreCajon(); }, 'Es el cajón real del robot.'];
window.demoDado = (o) => {
  S.stats.comida++;
  if (S.antojo === o.id) { S.antojo = null; setTimeout(() => { gana(50, 6); gesto('corazones'); aviso('¡Me encanta! +50 ¥'); if (pantalla === 'cara') ir('cara'); }, 3200); } else gana(0, 2);

};
window.demoJugado = () => { S.stats.juego++; gana(0, 2); tarea('juego'); };

''')

# armario y baño dejan ver la cara de verdad
cambia("P.innerHTML = caraSVG('feliz') + '<div class=\"a\" style=\"left:0;top:0;width:480px;height:480px\"></div>';", "P.innerHTML = ''; viste();")
cambia("cabecera('きがえ');", "cabecera('きがえ'); P.querySelector('h2').hidden = true;")
cambia("guardar(); pop(); const s", "guardar(); pop(); gesto('feliz'); const s")
cambia("  P.insertAdjacentHTML('afterbegin', caraSVG('normal'));\n  const manchas", "  const manchas")
cambia("P.querySelector('svg').outerHTML = caraSVG('feliz'); aviso", "gesto('rubor'); aviso")
# coordenadas: la capa mide 480 px, sin escalar
corta("function dedo(", "function gana(", r'''function dedo(nodo, baja, mueve, sube) {
  let abajo = false;
  nodo.onpointerdown = e => { const bt = e.target.closest('button'); if (bt && bt !== nodo) return; abajo = true; try { nodo.setPointerCapture(e.pointerId); } catch {} baja?.(...xy(e), e); };
  nodo.onpointermove = e => { if (abajo) mueve?.(...xy(e), e); };
  nodo.onpointerup = nodo.onpointercancel = e => { if (abajo) { abajo = false; sube?.(...xy(e), e); } };
}
''')

corta("/* ---------- mandos de la demo ---------- */", "ir('cara');\n" if False else "const ajusta = ", r'''/* ---------- mandos (llegan del marco) ---------- */
addEventListener('message', ({data}) => {
  const c = data && data.cmd;
  if (!c) return;
  if (c === 'menu') return ir('menu');
  if (c === 'sello' || c === 'todo') return;
  if (c === 'noche') { noche = !noche; if (!noche) window.kaitoGesto?.('despertando', true); return ir('cara'); }
  if (c === 'yen') S.yen += 500;
  if (c === 'sucio') { S.sucio = 1; S.antojo = null; }
  if (c === 'antojo') S.antojo = azar(['ramen','onigiri','dango','takoyaki','ocha','ramune']);
  if (c === 'dia') { S.dia++; S.hechas = {}; S.omikuji = null; aviso(`Día ${S.dia}`); }
  if (c === 'reset') { try { localStorage.removeItem('kaitoTama'); localStorage.removeItem('kaitoDemo2'); } catch {} return location.reload ? location.reload() : null; }
  guardar(); ir(['yen','dia'].includes(c) ? pantalla : 'cara');
});
''')
corta("const ajusta = ", "ir('cara');", "") if False else None
i = js.index("const ajusta = "); js = js[:i] + "ir('cara');\n"
js = js.replace("COMIDAS = [", "COMIDAS_ = [")
