/* ============ doce familias ============ */
Object.assign(PIDE, {
  F: ['5 trofeos o paseos: salir a pasear 5 veces', m => (m.paseos || 0) >= 5],
  G: ['un conejo muy mimado: 7 mimos', m => m.mimos >= 7],
  H: ['tener 1000 yenes ahorrados', () => S.yen >= 1000],
  I: ['paciencia: aprender un truco al máximo', m => Object.values(m.trucos || {}).some(v => v >= 100)],
  J: ['ganar un concurso de trucos (oro)', m => m.oro],
  L: ['jugar a la pelota 5 veces', m => (m.pelotas || 0) >= 5],
  N: ['salir de paseo 10 veces', m => (m.paseos || 0) >= 10],
});
PIDE.F[0] = 'salir a pasear 5 veces'; PIDE.G[0] = 'acariciarle 7 veces';

// no hay huevo nuevo mientras quede alguna creciendo, aquí o en Japón
const creciendo = () => [S.pet, ...(S.casa || [])].find(m => m && m.forma === null);
V.huevos[1] = () => {
  cabecera('たまご', S.pet ? 'mascota' : 'menu');
  const peque = creciendo();
  if (peque) {
    const i = (S.casa || []).indexOf(peque);
    el(`<div class="c" style="top:90px;line-height:0">${dibujo(peque.fam, forma(peque), 170)}</div>`);
    el(`<div class="c" style="top:280px"><div style="width:320px;margin:0 auto;font-size:17px;line-height:1.4">Antes del próximo huevo, ${nombreDe(peque)} tiene que hacerse mayor</div></div>`);
    boton(i < 0 ? 'Ir a su cuarto' : `Traer a ${nombreDe(peque)}`, 'left:120px;top:350px;width:240px;height:48px;font-size:16px;font-weight:800;background:#f6c063;color:#3a2a10', () => i < 0 ? ir('mascota') : trae(i));
    return;
  }
  const r = el('<div class="a" style="left:65px;top:96px;width:350px;display:grid;grid-template-columns:repeat(5,1fr);gap:5px"></div>');
  Object.keys(PETS).forEach(f => el(`<button class="it" style="width:66px;height:86px;flex-direction:column;line-height:1;padding:0">${dibujo(f, 0, 56)}<span style="font-size:10px">${PETS[f].n[2].replace('Ciervo de Nara', 'Ciervo')}</span></button>`, r).onclick = () => { jubila(); S.pet = NUEVA(f); guardar(); pop(); ir('mascota'); ponNombre(S.pet); });
};
/* ---------- los nombres y Japón: al hacerse adultas se van a vivir allí; desde la lista se las puede traer ---------- */
// el monte Fuji con el sol, para ir a Japón
ICO.japon = '<circle cx="35" cy="13" r="7" fill="#e0342c"/><path d="M3 41L19 15q5-6 10 0l16 26z" fill="#5b86c4"/><path d="M13.5 24.5L19 15q5-6 10 0l5.5 9.5-4-2.5-3.5 3-3.5-3-3.5 3-3.5-3z" fill="#fff"/><path d="M2 41h44v3q-22 4-44 0z" fill="#8fc46a"/>';
const nombreDe = m => m.nombre || PETS[m.fam].n[forma(m)];
const CIUDADES = ['Tokio', 'Kioto', 'Osaka', 'Nara', 'Hokkaidō', 'Okinawa', 'Hiroshima', 'Kamakura'];
const VIDA = ['pasea entre los templos', 'come ramen en un puesto', 'mira los cerezos', 'se baña en un onsen', 'toma el tren bala', 'saluda en el santuario', 'prueba un mochi', 'duerme en un tatami', 'va al festival', 'mira el monte Fuji'];
// lo que hace hoy: cambia cada día y no es lo mismo para todas
const hoyHace = (m, i) => VIDA[(Math.floor(Date.now() / 864e5) + m.fam.charCodeAt(0) + i * 3) % VIDA.length];
const ciudadDe = m => m.ciudad || CIUDADES[m.fam.charCodeAt(0) % CIUDADES.length];
function jubila() {
  if (!S.pet) return;
  const m = {...S.pet, guardada: new Date().toDateString(), ciudad: S.pet.ciudad || azar(CIUDADES)};
  delete m.parte; (S.casa ||= []).push(m);
}
function trae(i) {
  const [m] = S.casa.splice(i, 1); jubila();
  if (m.guardada && m.guardada !== new Date().toDateString()) m.hoy = {}; // los cuidados de otro día no cuentan hoy; sin fecha, se dejan como estaban
  delete m.guardada; S.pet = m; guardar(); ir('mascota'); aviso(`${nombreDe(m)} ha vuelto`, 3000);
}
const cortina = (html = '', z = 980) => el(`<div class="a" style="left:-30px;top:-30px;width:540px;height:540px;padding:30px;box-sizing:border-box;background:#15100af7;z-index:${z};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;pointer-events:auto;color:#fff3da;text-align:center">${html}</div>`);
const filaDe = v => el('<div style="display:flex;gap:12px;justify-content:center"></div>', v);
const tecla = (donde, t, css, f) => { const b = el(`<button style="min-width:120px;height:48px;padding:0 18px;font-size:16px;font-weight:800;${css}">${t}</button>`, donde); b.onclick = e => { e.stopPropagation(); pop(); f(); }; return b; };
const grande = (m, px) => dibujo(m.fam, forma(m), px).replace('<svg ', `<svg style="width:${px}px;height:${px}px;flex:none" `);
const ORO = 'background:#f6c063;color:#3a2a10';
function pregunta(texto, si) {
  const v = cortina(`<div style="width:340px;font-size:20px;line-height:1.4">${texto}</div>`, 995), r = filaDe(v);
  tecla(r, 'No', '', () => v.remove());
  tecla(r, 'Sí', ORO, () => { v.remove(); si(); });
}
// el robot no tiene teclado: este es el suyo
function ponNombre(m, fin) {
  let t = (m.nombre || '').toUpperCase();
  const v = cortina('', 990), bonito = () => t.trim() ? t.trim()[0] + t.trim().slice(1).toLowerCase() : '';
  v.style.justifyContent = 'flex-start';
  el('<div style="font-size:18px;margin-top:34px">¿Cómo se llama?</div>', v);
  const caja = el('<div style="width:220px;height:38px;line-height:38px;border-radius:12px;background:#2a2014;font-size:22px;font-weight:800"></div>', v);
  const pinta = () => caja.textContent = bonito() || '…';
  // como el de un móvil: QWERTY, con la Ñ y el borrar en su sitio
  const r = el('<div style="display:flex;flex-direction:column;align-items:center;gap:6px"></div>', v);
  ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM⌫'].forEach(letras => {
    const linea = el('<div style="display:flex;gap:4px"></div>', r);
    [...letras].forEach(k => el(`<button style="width:${k === '⌫' ? 60 : 37}px;height:50px;padding:0;border-radius:9px;font-size:18px;font-weight:800">${k}</button>`, linea).onclick = e => {
      e.stopPropagation(); pop();
      if (k === '⌫') t = t.slice(0, -1); else if (t.length < 10) t += k;
      pinta();
    });
  });
  const abajo = filaDe(v);
  const cierra = () => { v.remove(); fin?.(); };
  tecla(abajo, 'Ahora no', 'min-width:104px;height:42px', cierra);
  tecla(abajo, 'Vale', `min-width:104px;height:42px;${ORO}`, () => { if (bonito()) m.nombre = bonito(); else delete m.nombre; guardar(); cierra(); });
  pinta();
}
// el día que se hace adulta, se despide
function despedida() {
  const m = S.pet, v = cortina(`${grande(m, 160)}<div style="font-size:24px;font-weight:800">おめでとう！</div><div style="width:330px;font-size:16px;line-height:1.4">${nombreDe(m)} ya es mayor y puede independizarse e irse a vivir a Japón.<br><small style="opacity:.75">Si se va, podrás traerle de vuelta desde Colección.</small></div>`), r = filaDe(v);
  tecla(r, 'Seguir conmigo', ORO, () => { delete m.parte; guardar(); v.remove(); });
  tecla(r, 'Irse a Japón', '', () => { v.remove(); viajeAJapon(m); });
}
// el avión de la despedida: se despide con la mano, sube con sus maletas por la escalerilla y despega hacia Japón
const AVION = `<svg viewBox="0 0 260 110" width="220" height="93" style="display:block;overflow:visible"><defs><linearGradient id="av-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f1f5fa"/><stop offset="1" stop-color="#cfd9e6"/></linearGradient></defs>
  <ellipse cx="130" cy="106" rx="118" ry="4" fill="#0003"/>
  <path d="M120 54L150 36H170L148 56Z" fill="#bcc8d6" stroke="#9fb0c4" stroke-width="1.2"/>
  <path d="M30 48L8 8H36L62 44Z" fill="#e0342c" stroke="#a8201a" stroke-width="1.4"/><circle cx="30" cy="30" r="6" fill="#fff"/><circle cx="30" cy="30" r="3.2" fill="#e0342c"/>
  <path d="M24 56L2 50H32L44 56Z" fill="#cfd9e6" stroke="#9fb0c4" stroke-width="1.2"/>
  <path d="M14 56Q14 32 46 32H208Q250 34 257 54Q250 74 208 76H46Q14 76 14 56Z" fill="url(#av-c)" stroke="#b3c1d2" stroke-width="2"/>
  <path d="M15 60H255" stroke="#2f6fb8" stroke-width="4"/><path d="M15 54H253" stroke="#e0342c" stroke-width="2.4"/>
  ${[66, 80, 94, 108, 122, 136, 150].map(x => `<rect x="${x}" y="41" width="9" height="11" rx="4" fill="#8fc4e8" stroke="#6a96b8" stroke-width="1.2"/>`).join('')}
  <path d="M226 42H244Q252 46 254 53H226Z" fill="#7fb4dc" stroke="#5f8fb4" stroke-width="1.2"/><path d="M236 42V53" stroke="#5f8fb4" stroke-width="1.2"/>
  <rect x="176" y="38" width="22" height="34" rx="5" fill="#243b55" stroke="#8aa0b8" stroke-width="2"/><rect x="180" y="42" width="14" height="26" rx="3" fill="#3f6a9a"/>
  <path d="M104 62L176 76H156L92 66Z" fill="#dce4ee" stroke="#9fb0c4" stroke-width="1.4"/>
  <path d="M132 76Q124 84 132 92H162Q176 84 162 76Z" fill="#e6edf5" stroke="#9fb0c4" stroke-width="1.6"/><ellipse cx="132" cy="84" rx="4" ry="8" fill="#5b6b80"/><path d="M130 79l4 10M134 79l-4 10" stroke="#aebccd" stroke-width="1"/>
  <g class="tren" style="transform-box:fill-box;transform-origin:50% 0"><path d="M169 74H203V78H169Z" fill="#8a98aa"/><path d="M201 76L231 102M173 76L203 102" stroke="#8a98aa" stroke-width="2.4" stroke-linecap="round"/><path d="M191 82L217 92M182 88L207 98M197 78L226 98" stroke="#aebccd" stroke-width="1.4"/></g>
  <g class="tren" style="transform-box:fill-box;transform-origin:50% 0"><path d="M240 76V96" stroke="#6b7a8c" stroke-width="3"/><circle cx="240" cy="100" r="6" fill="#2b2f36"/><circle cx="240" cy="100" r="2.4" fill="#aab4c2"/></g>
  <g class="tren" style="transform-box:fill-box;transform-origin:50% 0"><path d="M118 76V96" stroke="#6b7a8c" stroke-width="3"/><circle cx="118" cy="100" r="7" fill="#2b2f36"/><circle cx="118" cy="100" r="2.8" fill="#aab4c2"/><circle cx="131" cy="100" r="7" fill="#2b2f36"/><circle cx="131" cy="100" r="2.8" fill="#aab4c2"/></g></svg>`;
const NUBE = '<svg viewBox="0 0 80 30" width="80" height="30"><path d="M10 26a9 9 0 019-10 12 12 0 0122 2 8 8 0 018 8z M44 26a8 8 0 018-8 10 10 0 0118 3 6 6 0 016 5z" fill="#fff" opacity=".85"/></svg>';
const MALETA = (cuerpo, banda, ancho) => `<svg viewBox="0 0 48 44" width="${ancho}" height="${ancho * 44 / 48}" style="display:block"><path d="M17 8V5Q17 2 20 2H28Q31 2 31 5V8" fill="none" stroke="#5a4020" stroke-width="3" stroke-linecap="round"/><rect x="3" y="8" width="42" height="32" rx="6" fill="${cuerpo}" stroke="#00000033" stroke-width="1.4"/><path d="M3 20H45" stroke="${banda}" stroke-width="3"/><rect x="9" y="22" width="30" height="3" rx="1.5" fill="#00000022"/><rect x="20" y="17" width="8" height="7" rx="2" fill="#f6c063" stroke="#a8700a" stroke-width="1"/><circle cx="35" cy="31" r="4" fill="#fff"/><circle cx="35" cy="31" r="2" fill="#e0342c"/><rect x="9" y="39" width="5" height="4" rx="1.5" fill="#2b2f36"/><rect x="34" y="39" width="5" height="4" rx="1.5" fill="#2b2f36"/><path d="M8 12q10-3 20-1" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35" fill="none"/></svg>`;
function viajeAJapon(m) {
  m.ciudad ||= azar(CIUDADES); // la que se dice en la escena es a la que va
  let acabado = false;
  const fondo = el(`<div class="a" style="left:-30px;top:-30px;width:540px;height:540px;z-index:985;overflow:hidden;background:linear-gradient(#ffcf9a,#9ccbf0 60%,#cfe8fa);pointer-events:auto;opacity:0"></div>`);
  const esc = el('<div class="a" style="left:30px;top:30px;width:480px;height:480px"></div>', fondo); // dentro, las mismas coordenadas de siempre
  fondo.animate([{opacity: 0}, {opacity: 1}], {duration: 500, fill: 'forwards'});
  el('<div class="a" style="left:-30px;top:366px;width:540px;height:180px;background:#6b6f78"></div>', esc);
  el('<div class="a" style="left:-30px;top:430px;width:540px;height:6px;background:repeating-linear-gradient(90deg,#fff3da 0 34px,transparent 34px 68px)"></div>', esc);
  [[30, 70, 1], [300, 120, .8], [150, 190, .6]].forEach(([x, y, k], n) => el(`<div class="a" style="left:${x}px;top:${y}px;scale:${k}">${NUBE}</div>`, esc).animate([{translate: '0 0'}, {translate: '-140px 0'}], {duration: 10000 + n * 800, fill: 'forwards'}));
  const aviso1 = el('<div class="c" style="top:64px;font-size:26px;font-weight:800;color:#3a2a10;opacity:0;text-shadow:0 0 8px #fff">いってらっしゃい！</div>', esc);
  const aviso2 = el(`<div class="c" style="top:100px;font-size:16px;color:#3a2a10;opacity:0">${nombreDe(m)} se va a vivir a ${ciudadDe(m)}</div>`, esc);
  const avion = el(`<div class="a" style="left:55px;top:302px;z-index:986">${AVION}</div>`, esc);
  // las maletas, a su lado
  const maletas = [[MALETA('#3f86a8', '#2b5a80', 36), 222, 366, 36, 33], [MALETA('#d9583f', '#a8341f', 46), 262, 354, 46, 42]].map(([svg, x, y, w, h]) => ({n: el(`<div class="a" style="left:${x}px;top:${y}px;z-index:988">${svg}</div>`, esc), c: [x + w / 2, y + h / 2]}));
  const yo = muneco(250, 239, 190); yo.n.style.zIndex = 987;
  esc.append(yo.n);
  const fin = () => {
    if (acabado) return; acabado = true;
    [...P.children].forEach(n => { if (n !== fondo) n.style.visibility = 'hidden'; }); // el cuarto, con ella dentro, ya no debe asomar
    fondo.animate([{opacity: 1}, {opacity: 0}], {duration: 400, fill: 'forwards'}).onfinish = () => { jubila(); S.pet = null; guardar(); ir('huevos'); };
  };
  fondo.onclick = fin; // tocar la pantalla salta la escena
  // 1. llega el avión y se despide con la mano, sin cortes, hasta el final
  avion.animate([{translate: '320px 0'}, {translate: '0 0'}], {duration: 1200, easing: 'ease-out', fill: 'forwards'});
  const suena = (n, a) => window.KaitoSonido?.play(n, a);
  suena('llegada'); // la musiquita de fondo, hasta que se acaba la escena (al cambiar de pantalla se corta sola)
  clearInterval(musica); let compas = 0; luego(() => { musica = setInterval(() => suena('despedida', compas++), 2000); suena('despedida', compas++); }, 700);
  yo.pon('despide', 3700, true);
  aviso1.animate([{opacity: 0}, {opacity: 1}], {duration: 600, delay: 400, fill: 'forwards'}); aviso2.animate([{opacity: 0}, {opacity: 1}], {duration: 600, delay: 700, fill: 'forwards'});
  // 2. primero suben las maletas, una tras otra, por la escalerilla; después sube ella
  const PUERTA = [213, 346], PIE = [246, 364], MEDIO = [229, 355];
  const sube = (n, c, e, dur, retraso, saltitos, alza = 0) => {
    const pasos = [[c[0], c[1], 1, 0], [PIE[0], PIE[1] - alza, e[0], .4], [MEDIO[0], MEDIO[1], e[1], .75], [PUERTA[0], PUERTA[1], e[2], .94]];
    const kf = pasos.map(([x, y, sc, o], k) => ({translate: `${x - c[0]}px ${y - c[1] - (saltitos && k && k < 3 ? 7 : 0)}px`, rotate: saltitos ? `${k % 2 ? -7 : 7}deg` : '0deg', scale: sc, opacity: 1, offset: o}));
    return n.animate([...kf, {translate: `${PUERTA[0] - c[0]}px ${PUERTA[1] - c[1]}px`, rotate: '0deg', scale: e[2], opacity: 0, offset: 1}], {duration: dur, delay: retraso, fill: 'both'}); // solo se difumina ya dentro de la puerta
  };
  luego(() => { suena('ding'); sube(maletas[0].n, maletas[0].c, [.85, .65, .5], 1500, 0, true); sube(maletas[1].n, maletas[1].c, [.85, .65, .5], 1400, 900, true); }, 3800);
  luego(() => { yo.pon('contento', 2900, true); sube(yo.n, [345, 334], [.72, .4, .15], 2800, 0, false, 20); }, 6100);
  // 3. se recoge el tren y despega
  luego(() => {
    aviso1.textContent = '日本へ！'; suena('despegue'); luego(() => suena('tren'), 1500);
    avion.animate([{translate: '0 0', rotate: '0deg', scale: 1}, {translate: '170px 0', rotate: '0deg', offset: .5, easing: 'ease-in'}, {translate: '270px -40px', rotate: '-9deg', offset: .62}, {translate: '420px -300px', rotate: '-16deg', scale: .5}], {duration: 3800, easing: 'ease-in', fill: 'forwards'});
    avion.querySelectorAll('.tren').forEach(t => t.animate([{transform: 'scaleY(1)', opacity: 1}, {transform: 'scaleY(.05)', opacity: 0}], {duration: 500, delay: 1500, easing: 'ease-in', fill: 'forwards'}));
  }, 9300);
  luego(fin, 13100);
}
V.mascota[1] = (base => () => { base(); if (pantalla === 'mascota' && S.pet?.parte) despedida(); })(V.mascota[1]);
function postal(i) {
  const m = S.casa[i], v = cortina(`${grande(m, 140)}<div style="font-size:24px;font-weight:800">${nombreDe(m)}</div><div style="width:320px;font-size:15px;line-height:1.4">Vive en ${ciudadDe(m)}<br><small style="opacity:.75">Hoy ${hoyHace(m, i)}</small></div>`);
  tecla(filaDe(v), 'Traer a casa', `min-width:252px;${ORO}`, () => trae(i));
  const r = filaDe(v);
  tecla(r, '✏️ Nombre', '', () => ponNombre(m, () => { v.remove(); ir('casa', Math.floor(i / 6)); postal(i); }));
  tecla(r, 'Despedir', '', () => pregunta(`¿Despedirte de ${nombreDe(m)} para siempre?<br><small style="opacity:.75">No podrá volver</small>`, () => { S.casa.splice(i, 1); guardar(); ir('casa'); }));
  tecla(v, 'Volver', 'height:36px;min-width:100px;font-size:14px', () => v.remove());
}
V.casa = ['En Japón', (pag = 0) => {
  cabecera('にほん', 'coleccion');
  const casa = S.casa || [], paginas = Math.max(1, Math.ceil(casa.length / 6));
  pag = Math.min(pag, paginas - 1);
  if (!casa.length) el('<div class="c" style="top:220px"><span class="chip">Todavía no hay nadie en Japón</span></div>');
  const r = el('<div class="a" style="left:75px;top:96px;width:330px;display:grid;grid-template-columns:repeat(3,104px);gap:9px"></div>');
  casa.slice(pag * 6, pag * 6 + 6).forEach((m, k) => el(`<button class="menu-it" style="width:104px;height:120px">${grande(m, 78)}<span>${nombreDe(m)}</span></button>`, r).onclick = () => { pop(); postal(pag * 6 + k); });
  if (paginas > 1) boton('▶', 'left:210px;top:370px;width:60px;height:44px;padding:0', () => ir('casa', (pag + 1) % paginas));
}, 'Tus mascotas viven en Japón. Toca una para ver qué hace, traerla, ponerle nombre o despedirte.'];

// cómo se consigue cada forma: una ficha como la de la comida, con lo que pide en tarjetas
function fichaForma(f, i) {
  const si = S.mascotas?.[f + i], v = el('<div class="a" style="left:0;top:0;width:480px;height:480px;background:#15100a;z-index:940"></div>');
  const pide = i === 4 ? ['8 días perfectos de los 10', PIDE[f][0][0].toUpperCase() + PIDE[f][0].slice(1)] : i === 3 ? ['Cuidarle bien 7 de los 10 días'] : ['Cuidarle a ratos hasta que crezca'];
  // en verde lo cumplido: todo si ya la tienes; si la estás criando, lo que lleve
  const cria = !si && S.pet?.fam === f && S.pet.forma === null ? S.pet : null, dias = cria?.dias || [];
  const hecho = k => si || (!!cria && (i === 4 ? (k ? !!(cria.extra || PIDE[f][1](cria)) : dias.filter(x => x === 6).length >= 8) : i === 3 && dias.filter(x => x >= 5).length >= 7));
  const tarjetas = pide.map((t, k) => `<div style="width:290px;box-sizing:border-box;padding:8px 14px;border-radius:16px;background:${hecho(k) ? '#5a8a4a' : '#fff3da14'};font-size:15px;line-height:1.25">${t}</div>`).join('');
  el(`<div class="a" style="left:80px;top:74px;width:320px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">
    <span style="display:block;width:124px;height:124px;border-radius:50%;background:#fff3da14;box-shadow:0 0 0 3px ${i === 4 ? '#ffcf4a' : '#aa8d5f'};${si ? '' : 'filter:brightness(.9)'}"><span style="display:block;line-height:0;padding:7px;${si ? '' : 'filter:brightness(0) invert(.35)'}">${dibujo(f, i, 110)}</span></span>
    <div style="font-size:22px;font-weight:800;margin-top:6px">${si ? PETS[f].n[i] : '？？？'}</div>
    <div style="font-size:13px;color:${i === 4 ? '#ffd45e' : '#f6c063'}">Forma ${i === 4 ? 'épica' : i === 3 ? 'rara' : 'normal'} · ${PETS[f].n[2]}</div>
    ${tarjetas}</div>`, v);
  el('<button class="a volver" aria-label="Cerrar">✕</button>', v).onclick = () => v.remove();
  v.animate([{opacity: 0}, {opacity: 1}], {duration: 220});
}

V.coleccion[1] = (pag = 0) => {
  cabecera('ずかん', 'mascota');
  const fams = Object.keys(PETS), hay = Object.keys(S.mascotas || {}).length, paginas = Math.ceil(fams.length / 6);
  el(`<div class="c" style="top:58px;font-size:14px">${hay} de ${fams.length * 3} · pág. ${pag + 1}/${paginas}</div>`);
  const r = el('<div class="a" style="left:105px;top:84px;width:270px;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;justify-items:center"></div>');
  fams.slice(pag * 6, pag * 6 + 6).forEach(f => [2, 3, 4].forEach(i => {
    const si = S.mascotas?.[f + i];
    el(`<button class="it" style="width:62px;height:46px;padding:0;${i === 4 ? 'box-shadow:0 0 0 2px #ffcf4a' : ''}"><span style="display:block;line-height:0;${si ? '' : 'filter:brightness(0) invert(.35)'}">${dibujo(f, i, 44)}</span></button>`, r).onclick = () => { pop(); fichaForma(f, i); };
  }));
  // las flechas, donde las del álbum
  boton('◀', 'left:100px;top:394px', () => ir('coleccion', (pag + paginas - 1) % paginas));
  boton('▶', 'left:330px;top:394px', () => ir('coleccion', (pag + 1) % paginas));
  boton(`${ico('japon', 26)}<span>En Japón${S.casa?.length ? ` (${S.casa.length})` : ''}</span>`, 'left:165px;top:394px;width:150px;height:42px;padding:0;font:600 14px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:8px;background:var(--cristal,#1d160d);border:1.5px solid var(--cristal-borde,#5a4020)', () => ir('casa'));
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
const alJugar = () => { carino(4); cuida('truco'); }; // trucos, pelota, paseo y concurso: lo de «Actividades» del día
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
// (cuatro días de práctica). Se pueden practicar todos los trucos que se quiera
const PASOS = [8, 7, 6, 4, 3, 2];
const clase = () => { const dia = new Date().toDateString(); if (S.pet.clase?.dia !== dia) S.pet.clase = {dia, n: {}}; return S.pet.clase.n; };
// lo que subiría la siguiente lección: 0 = ese ya está por hoy
function ganancia(id) {
  const n = clase();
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
  cinta: '<path d="M17 26L9 44l8-3 4 7 6-18M31 26l8 18-8-3-4 7-6-18" fill="#3f86a8"/><circle cx="24" cy="19" r="16" fill="#f4a6b8"/><circle cx="24" cy="19" r="9" fill="#fff3da"/>',
  hecho: '<circle cx="24" cy="24" r="19" fill="#5a8a4a"/><path d="M14 25l7 7 14-15" fill="none" stroke="#fff3da" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  candado: '<path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#aa8d5f" stroke-width="5"/><rect x="10" y="21" width="28" height="21" rx="5" fill="#f6c063"/><circle cx="24" cy="30" r="3" fill="#4a3518"/><path d="M24 31v5" stroke="#4a3518" stroke-width="3" stroke-linecap="round"/>',
  amistad: '<path d="M24 43C10 33 4 26 4 17c0-7 5-11 11-11 4 0 7 2 9 5 2-3 5-5 9-5 6 0 11 4 11 11 0 9-6 16-20 26z" fill="#f07a8a"/><g fill="#fff3da"><ellipse cx="24" cy="26" rx="7" ry="5.5"/><circle cx="15" cy="20" r="2.8"/><circle cx="21" cy="15" r="2.8"/><circle cx="28" cy="15" r="2.8"/><circle cx="33" cy="20" r="2.8"/></g>',
  aguante: '<path d="M10 14h12l5 10 13 5c4 2 4 6 3 9H10z" fill="#3f86a8"/><path d="M10 36h33v3c0 2-1 3-3 3H13c-2 0-3-1-3-3z" fill="#fff3da"/><path d="M22 24l7-3M25 28l7-3" stroke="#fff3da" stroke-width="2.5" stroke-linecap="round"/><path d="M2 20h5M1 28h6M3 36h4" stroke="#f6c063" stroke-width="3" stroke-linecap="round"/>',
  carino: '<path d="M24 20c-9-6-12-9-12-13 0-3 2-5 5-5 3 0 5 1 7 4 2-3 4-4 7-4 3 0 5 2 5 5 0 4-3 7-12 13z" fill="#f07a8a"/><g fill="#f4c9a0"><rect x="9" y="25" width="6" height="14" rx="3"/><rect x="16" y="22" width="6" height="16" rx="3"/><rect x="23" y="22" width="6" height="16" rx="3"/><rect x="30" y="25" width="6" height="14" rx="3"/><path d="M9 33h27l6-4c3-1 5 2 3 4l-9 11c-2 2-4 3-7 3H19c-6 0-10-5-10-11z"/></g>',
  paseo: '<path d="M6 12l12-5 12 5 12-5v29l-12 5-12-5-12 5z" fill="#e9dfc2"/><path d="M12 34c4-12 12 2 16-8s6-6 8-10" fill="none" stroke="#d6453c" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><circle cx="37" cy="14" r="4" fill="#d6453c"/>',
  pelota: '<circle cx="24" cy="24" r="18" fill="#e0342c"/><path d="M6 24q18-11 36 0q-18 11-36 0M24 6q-11 18 0 36q11-18 0-36" fill="none" stroke="#ffd45e" stroke-width="2.5"/><circle cx="17" cy="16" r="3.5" fill="#fff3da"/>',
  copa: '<path d="M14 8h20v10c0 8-4 13-10 13s-10-5-10-13z" fill="#ffd45e"/><path d="M14 12H7c0 8 4 11 9 11M34 12h7c0 8-4 11-9 11" fill="none" stroke="#ffd45e" stroke-width="3"/><path d="M24 30v7M15 41h18" stroke="#c8861a" stroke-width="5" stroke-linecap="round"/>',
});
// una fila de menú: icono propio, nombre y cómo está hoy
const filaMenu = (icono, titulo, nota, top, f) => boton(`${ico(icono, 46)}<span style="line-height:1.2"><b>${titulo}</b><br><small style="opacity:.75">${nota}</small></span>`, `left:70px;top:${top}px;width:340px;height:66px;display:flex;align-items:center;gap:14px;text-align:left;padding:0 22px;border:2px solid #aa8d5f;background:#2a2014;font-size:19px`, f);

V.juntos = ['Actividades', () => {
  if (!nacido()) return;
  cabecera('かつどう', 'mascota');
  filaMenu('paseo', 'Paseo', SITIOS[mapas()][1], 74, () => ir('paseo'));
  filaMenu('pelota', 'Pelota', `Agilidad ${S.pet.agilidad || 0}`, 148, () => ir('pelota'));
  filaMenu('truco', 'Trucos', `Dominados ${Object.keys(TRUCOS).filter(id => sabe(id) >= 100).length} de ${Object.keys(TRUCOS).length}`, 222, () => ir('trucos'));
  filaMenu('copa', 'Concursos', haCompetido() ? 'Hoy solo ensayos' : 'Puedes competir hoy', 296, () => ir('concurso'));
  boton('Ficha', 'left:180px;top:376px;width:120px;font-size:14px', () => ir('ficha'));
}, 'Enséñale trucos, tírale la pelota, sácale de paseo o llévale a un concurso.'];

// el gesto de cada truco, dibujado
const flecha = d => `<path d="${d}" fill="none" stroke="#f6c063" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`;
Object.assign(ICO, {
  g_sienta: flecha('M24 7v30M12 27l12 12 12-12'),
  g_salta: flecha('M24 41V11M12 21L24 9l12 12'),
  g_pata: '<circle cx="24" cy="24" r="7" fill="#f6c063"/><circle cx="24" cy="24" r="15" fill="none" stroke="#f6c063" stroke-width="3.5" opacity=".7"/><circle cx="24" cy="24" r="22" fill="none" stroke="#f6c063" stroke-width="2.5" opacity=".35"/>',
  g_gira: flecha('M39 24a15 15 0 1 1-8-13M26 5l8 6-7 8'),
  g_rueda: flecha('M6 24h36M15 15L6 24l9 9M33 15l9 9-9 9'),
  g_baila: flecha('M5 31l9-15 10 16 10-16 9 15'),
  dango: '<path d="M8 42l32-32" stroke="#c8861a" stroke-width="3.5" stroke-linecap="round"/><circle cx="17" cy="33" r="8" fill="#9fd08a"/><circle cx="25" cy="25" r="8" fill="#fff3da"/><circle cx="33" cy="17" r="8" fill="#f4a6b8"/>',
});
const barraTruco = (v, ancho) => `<span style="display:block;width:${ancho}px;height:7px;border-radius:4px;background:#4a3518"><span style="display:block;width:${v}%;height:100%;border-radius:4px;background:#f6c063"></span></span>`;

function tapa(hoja) {
  const debajo = [...P.children].filter(n => n !== hoja && !n.style.visibility), antes = P.style.background;
  debajo.forEach(n => n.style.visibility = 'hidden'); P.style.background = '#15100a';
  hoja.onclick = () => { hoja.remove(); debajo.forEach(n => n.style.visibility = ''); P.style.background = antes; };
}
const fondo = dibujo_ => el(`<svg class="a" width="480" height="480" viewBox="0 0 480 480" style="left:0;top:0;pointer-events:none">${dibujo_}</svg>`);
// habitación japonesa: pared clara, ventana redonda al jardín y tatami
const SALA = '<rect width="480" height="480" fill="#e9d6ad"/><circle cx="240" cy="190" r="132" fill="#8a5a34"/><circle cx="240" cy="190" r="120" fill="#bfe3f5"/><path d="M127.6 232q50-40 108-8T357.6 214A120 120 0 0 1 127.6 232Z" fill="#8cc063"/><circle cx="160" cy="132" r="20" fill="#f4a6b8"/><circle cx="184" cy="120" r="15" fill="#f4a6b8"/><circle cx="142" cy="150" r="12" fill="#f4a6b8"/><path d="M240 70v240M120 190h240" stroke="#8a5a34" stroke-width="5"/><rect y="352" width="480" height="128" fill="#b9bd6e"/><path d="M0 352h480" stroke="#5a3a22" stroke-width="8"/><path d="M150 356L96 480M330 356l54 124M0 416h480" stroke="#7f8a44" stroke-width="5"/>';
// parque: cielo con nubes, colinas, árboles, valla y césped a rayas
const PARQUE = '<rect width="480" height="180" fill="#a8dcff"/><circle cx="372" cy="92" r="26" fill="#ffe27a"/><g fill="#fff"><circle cx="96" cy="84" r="17"/><circle cx="118" cy="75" r="22"/><circle cx="142" cy="86" r="16"/></g><path d="M0 150q90-55 200-14t160-18q70-16 120 18v44H0Z" fill="#9fd07a"/><g fill="#7a5332"><rect x="48" y="132" width="11" height="42"/><rect x="418" y="136" width="11" height="38"/></g><g fill="#4f9a4a"><circle cx="34" cy="126" r="26"/><circle cx="64" cy="110" r="32"/><circle cx="82" cy="138" r="22"/></g><g fill="#f4a6b8"><circle cx="400" cy="130" r="24"/><circle cx="426" cy="112" r="30"/><circle cx="450" cy="138" r="21"/></g><rect y="170" width="480" height="310" fill="#84c25c"/><path d="M0 206h480v22H0ZM0 268h480v34H0ZM0 348h480v42H0ZM0 436h480v44H0Z" fill="#92cd69"/><g stroke="#fff3da" stroke-width="6" stroke-linecap="round"><path d="M0 160h480M0 172h480"/><path d="M20 150v28M68 150v28M116 150v28M164 150v28M212 150v28M260 150v28M308 150v28M356 150v28M404 150v28M452 150v28"/></g>';

// la clase: la mascota libre para cualquier truco. Sin textos fijos: lo que haya que saber está en el «?»
function ayudaTrucos() {
  const filas = Object.entries(TRUCOS).map(([k, [jp, es]]) => {
    const no = dificil(k), g = no ? null : ganancia(k);
    // lo que le puede pasar hoy a cada truco
    const hoy = sabe(k) >= 100 ? '¡Dominado!' : g ? `hoy +${g} %` : 'ya está por hoy';
    return `<span style="display:flex;align-items:center;gap:8px;width:165px;${no ? 'opacity:.5' : ''}">${ico(no ? 'candado' : 'g_' + k, 36)}<span style="line-height:1.25"><b style="font-size:18px">${es}</b><br><small style="font-size:14px;opacity:.8">${no ? 'Amistad 5' : jp}</small>${no ? '' : barraTruco(sabe(k), 90) + `<small style="font-size:13px;font-weight:800;color:${g ? '#9fd08a' : '#c9b48a'}">${hoy}</small>`}</span></span>`;
  }).join('');
  const hoja = el(`<button class="a" style="left:0;top:0;width:480px;height:480px;border:0;border-radius:0;padding:0;background:#15100a;color:#fff3da;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px">
    <span style="display:flex;flex-direction:column;align-items:center;line-height:1.35"><b style="font-size:19px">Gesto y premio: así aprende</b>
    <span style="font-size:15px;color:#f6c063">Cada truco sube hasta 30 % al día</span></span>
    <span style="display:grid;grid-template-columns:165px 165px;gap:9px 14px;text-align:left">${filas}</span>
    <span style="font-size:14px;opacity:.8">Hacerlos puede siempre · toca para jugar</span></button>`);
  tapa(hoja);
}

V.trucos = ['Enseñar trucos', () => {
  if (!nacido()) return;
  fondo(SALA);
  cabecera('', 'juntos');
  const b = muneco(-40, -46, 560); // muy de cerca
  boton('?', 'left:108px;top:36px;width:40px;height:40px;padding:0;font-size:20px;font-weight:800;border-radius:50%;z-index:60', ayudaTrucos);
  // arriba solo sale el truco que acaba de hacer y cuánto lo sabe
  const placa = el('<div class="c" style="top:78px;pointer-events:none;display:flex;justify-content:center;z-index:50"></div>');
  const muestra = id => placa.innerHTML = `<span style="display:flex;flex-direction:column;align-items:center;gap:3px;background:#2a2014;border-radius:16px;padding:5px 16px 8px"><b style="font-size:20px">${TRUCOS[id][1]}</b>${barraTruco(sabe(id), 150)}</span>`;
  const abajo = 'left:160px;top:410px;width:160px;height:52px;z-index:60;font-size:16px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;';
  let ocupado = false, paso = null; // paso: el botón del premio, mientras está
  const libre = () => { paso?.remove(); paso = null; };
  const hacer = id => {
    if (ocupado || !TRUCOS[id]) return;
    libre();
    if (dificil(id)) return b.duda(); // no lo sabe hacer: pone cara de duda y ya
    ocupado = true; $('#aviso')?.remove();
    const [jp, es] = TRUCOS[id]; di(jp); muestra(id);
    el(`<div class="c" style="top:132px;font-size:40px;font-weight:800;color:#4a2c18;text-shadow:0 0 6px #fff,0 0 6px #fff;pointer-events:none;z-index:50;animation:bote .5s 1">${jp}！</div>`).animate([{opacity: 1}, {opacity: 1, offset: .7}, {opacity: 0}], {duration: 1400, fill: 'forwards'}).onfinish = e => e.target.effect.target.remove();
    if (Math.random() > .35 + sabe(id) / 160 + (S.pet.carino || 0) / 500) return b.duda(), luego(() => ocupado = false, 1500);
    b.hace(id); bien(); alJugar(); cuida('truco'); luego(() => ocupado = false, b.dura(id));
    if (!ganancia(id)) return; // por hoy no aprende más: lo hace y ya
    const premio = paso = boton(`${ico('dango', 30)} Premio`, abajo + 'background:#ffc6d8;color:#3a1020', () => {
      b.come(); const sube = leccion(id); libre(); if (!sube) return;
      carino(3); gana(2, 1); vuela(ico('carino', 34), 240, 160); pop(); muestra(id);
      aviso(sabe(id) >= 100 ? `¡Ha dominado «${es}»!` : `+${sube} %`);
    });
    luego(() => { if (paso === premio) libre(); }, b.dura(id) + 5000);
  };
  zonaGestos(hacer).style.cssText += ';top:120px;height:285px';
  if (!S.vioTrucos) { S.vioTrucos = 1; guardar(); ayudaTrucos(); }
}, 'Haz un gesto sobre tu mascota para pedirle un truco y dale su premio para que aprenda. El «?» enseña los gestos.'];

const LIGAS = ['Principiante', 'Intermedio', 'Experto', 'Maestro'], PREMIO_LIGA = [40, 80, 150, 300];
const LIGA_MIN = {trucos: [18, 22, 25, 28], pelota: [1, 2, 3, 4], agilidad: [5, 6, 7, 8]}; // puntos de 30, pelotas al vuelo de 5 y vallas limpias de 8
const PREMIO_MAESTRO = {trucos: 'moqueta-estrella', pelota: 'tapiz-arcoiris'};
const ganadas = tipo => S.pet.copa?.[tipo] || 0, liga = tipo => Math.min(3, ganadas(tipo));
let ensayo = false; // se compite sin premio y sin gastar el turno del día
// concursos sin tope solo el 11 de diciembre de 2026, a petición; mañana vuelve la regla de uno al día
const DIA_SIN_TOPE = 'Fri Dec 11 2026';
const haCompetido = () => !ensayo && !TAMA.libre && S.pet.concursoDia === new Date().toDateString() && S.pet.concursoDia !== DIA_SIN_TOPE;
const compite = () => { if (ensayo) return; S.pet.concursoDia = new Date().toDateString(); guardar(); };
// cómo ha ido el concurso, a pantalla completa; al tocar se vuelve a jugar juntos
function tarjeta(icono, titulo, texto, chip, nota) {
  el(`<button class="a" style="left:0;top:0;width:480px;height:480px;border:0;border-radius:50%;padding:0;background:radial-gradient(circle at 50% 35%,#a8324a,#2a0c1c 75%);z-index:970;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px">
    <span style="line-height:0">${ico(icono, 120)}</span>
    <span style="display:flex;flex-direction:column;align-items:center;gap:6px;width:310px;padding:14px;border-radius:30px;background:#fff3da;border:5px solid #f6c063;color:#4a2c18">
      <b style="font-size:30px;line-height:1.1">${titulo}</b><b style="font-size:17px;color:#8a5a34">${texto}</b>
      <b style="font-size:20px;background:#d9583f;color:#fff3da;border-radius:99px;padding:3px 20px">${chip}</b>
      ${nota ? `<small style="font-size:14px">${nota}</small>` : ''}</span>
    <span style="font-size:16px;color:#fff3da;opacity:.8">Toca para seguir</span></button>`).onclick = () => ir('juntos');
}
function resultado(tipo, puntos, texto) {
  const k = liga(tipo), gana_ = puntos >= LIGA_MIN[tipo][k], premio = gana_ ? PREMIO_LIGA[k] : 10;
  if (ensayo) { gana_ ? bien() : mal(); return tarjeta(gana_ ? 'copa' : 'cinta', 'Ensayo', texto, gana_ ? 'Así habría ganado' : 'Aún no llega', ''); }
  let extra = '';
  if (gana_ && ganadas(tipo) < 4) {
    (S.pet.copa ||= {})[tipo] = k + 1;
    if (k === 3 && !PREMIO_MAESTRO[tipo]) extra = '¡Ya es maestro!';
    else if (k === 3) { S.tengo[PREMIO_MAESTRO[tipo]] = 1; extra = `¡Premio de maestro: ${cosa(PREMIO_MAESTRO[tipo]).jp}!`; }
    else extra = `Se abre la categoría ${LIGAS[k + 1]}`;
  }
  alJugar(); gana(premio, 0); gana_ ? bien() : mal(); guardar();
  tarjeta(gana_ ? 'copa' : 'cinta', gana_ ? `¡Gana ${LIGAS[k]}!` : 'Casi…', texto, `+${premio} ¥`, extra);
}

// atrapa al vuelo si tocas a tiempo; la agilidad (y apuntar a la bandera) ensanchan el margen
// la mascota pone el límite (hasta dónde llega, según su agilidad) y tú el momento
const VUELO = 1150, margen = agilidad => 170 + agilidad * 1.5, alcance = agilidad => Math.min(1, .4 + agilidad * .006);
const atrapa = (toque, agilidad, lejos) => toque !== null && lejos <= alcance(agilidad) && Math.abs(toque - VUELO) <= margen(agilidad);
const METAS = [.25, .55, .7, .85], PIDE_AGILIDAD = [0, 25, 50, 75]; // por categoría: dónde está la bandera y qué agilidad hace falta
const suelo = lejos => 330 - lejos * 140; // altura en pantalla donde cae
function ayudaPelota() {
  const paso = (n, texto) => `<span style="display:flex;align-items:center;gap:10px;font-size:17px;width:300px"><b style="flex:none;width:30px;height:30px;line-height:30px;border-radius:15px;background:#f6c063;color:#2a2014;text-align:center">${n}</b>${texto}</span>`;
  const hoja = el(`<button class="a" style="left:0;top:0;width:480px;height:480px;border:0;border-radius:0;padding:0;background:#15100a;color:#fff3da;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:left">
    ${paso(1, 'Lanza la pelota hacia arriba')}${paso(2, 'Toca cuando el aro se cierre')}${paso(3, '2 seguidas dan agilidad: llega más lejos')}
    <span style="font-size:16px;opacity:.8">Toca para jugar</span></button>`);
  tapa(hoja);
}

V.pelota = ['Tirar la pelota', concurso => {
  if (!nacido()) return;
  if (concurso && haCompetido()) return ir('concurso');
  if (concurso) compite();
  fondo(PARQUE);
  cabecera('', concurso ? 'concurso' : 'juntos');
  $('.volver').style.zIndex = 60;
  boton('?', 'left:108px;top:36px;width:40px;height:40px;padding:0;font-size:20px;font-weight:800;border-radius:50%;z-index:60', ayudaPelota);
  const aro = el('<div class="a" style="width:70px;height:34px;margin:-17px 0 0 -35px;border:5px solid #fff3da;border-radius:50%;box-sizing:border-box;pointer-events:none;display:none"></div>');
  const b = bichito(150, 165, 215, null);
  const pelota = el('<div class="a" style="left:210px;top:350px;width:60px;height:60px;line-height:0;touch-action:none;z-index:50"><svg viewBox="-30 -30 60 60" width="60" height="60"><circle r="28" fill="#e0342c" stroke="#8f1420" stroke-width="2"/><path d="M-28 0Q0-18 28 0Q0 18-28 0M0-28Q-18 0 0 28Q18 0 0-28" fill="none" stroke="#ffd45e" stroke-width="3"/><circle cx="-9" cy="-11" r="5" fill="#fff3da"/><circle r="4" fill="#fff3da"/></svg></div>');
  const marca = el('<div class="c" style="top:82px;pointer-events:none;display:flex;justify-content:center"></div>');
  // en concurso, una línea con bandera a pasar; jugando, hasta dónde llega hoy
  const meta = METAS[liga('pelota')], marcado = concurso ? meta : alcance(S.pet.agilidad || 0);
  const linea = el(`<div class="a" style="left:70px;top:${suelo(marcado)}px;width:340px;border-top:4px dashed ${concurso ? '#e0342c' : '#fff3da'};opacity:.85;pointer-events:none"><span class="a" style="right:0;top:-24px;font-size:13px;font-weight:800;color:#2a2014;background:#fff3da;border-radius:99px;padding:1px 9px;white-space:nowrap">${concurso ? 'Pasa la línea' : 'Llega hasta aquí'}</span></div>`);
  let tiros = [], racha = 0; // cada tiro: true si la cogió al vuelo
  let ini, vuela_ = false, n = 0, cogidas = 0;
  // en concurso, los cinco tiros; jugando no hay tandas: cuántas lleva al vuelo y la agilidad, que sube a la vista
  const pinta = () => {
    const bolas = [0, 1, 2, 3, 4].map(k => `<i style="width:22px;height:22px;border-radius:11px;border:3px solid #fff3da;background:${k >= tiros.length ? '#0004' : tiros[k] ? '#ffd45e' : '#e0342c'}"></i>`).join('');
    const dentro = concurso ? `<span style="display:flex;gap:6px">${bolas}</span><b style="font-size:14px">Atrapa ${LIGA_MIN.pelota[liga('pelota')]} al vuelo</b>`
      : `<span style="display:flex;align-items:center;gap:8px">${ico('pelota', 26)}<b style="font-size:22px">${cogidas}</b>${ico('aguante', 26)}${barraTruco(S.pet.agilidad || 0, 80)}</span>`;
    marca.innerHTML = `<span style="display:flex;flex-direction:column;align-items:center;gap:4px;background:#2a2014;border-radius:18px;padding:6px 14px">${dentro}</span>`;
    if (!concurso) linea.style.top = `${suelo(alcance(S.pet.agilidad || 0))}px`;
  };
  // el estado final queda en el estilo (sin «fill: forwards», que en la Pi dejaba pintada la mascota donde acababa)
  const anima = (nodo, pasos, duration) => { const {offset, ...fin} = pasos.at(-1); Object.assign(nodo.style, fin); nodo.animate(pasos, {duration, easing: 'ease-out'}); };
  const aSuSitio = nodo => { nodo.getAnimations().forEach(a => a.cancel()); nodo.style.translate = nodo.style.scale = nodo.style.rotate = ''; };
  const pegatina = (texto, color, top = 150) => {
    const v = el(`<div class="c" style="top:${top}px;display:flex;justify-content:center;pointer-events:none;z-index:60"><b style="font-size:28px;color:#fff3da;background:${color};border:4px solid #fff3da;border-radius:99px;padding:2px 20px;rotate:-5deg">${texto}</b></div>`);
    v.animate([{scale: .3}, {scale: 1.15, offset: .6}, {scale: 1}], {duration: 300}); luego(() => v.remove(), 1000);
  };
  // cada cinco tiros jugando llega un premio, sin parar el juego
  const premioDeJugar = () => {
    S.pet.pelotas = (S.pet.pelotas || 0) + 1; alJugar();
    const yen = propina(25), dia = new Date().toDateString();
    if (S.pet.pelotaAmistad !== dia) { S.pet.pelotaAmistad = dia; premia(3); pegatina(`${ico('amistad', 26)} +3 de amistad`, '#8a5a34', 205); }
    else if (yen) pegatina(`+${yen} yenes`, '#8a5a34', 205);
  };
  const lanza = (dx, lejos) => {
    vuela_ = true; son([400, 600, 900]);
    const aqui = suelo(lejos), llega = Math.min(lejos, alcance(S.pet.agilidad || 0)), hasta = suelo(llega), cae = aqui - 380, pie = hasta - 327, talla = .8 - llega * .22;
    anima(pelota, [{translate: '0 0', scale: 1, rotate: '0deg'}, {translate: `${dx * .55}px ${cae - 150}px`, scale: .65, offset: .5}, {translate: `${dx}px ${cae}px`, scale: .45, rotate: '720deg'}], VUELO + 200);
    // el aro se cierra justo cuando hay que tocar
    aro.style.left = `${240 + dx}px`; aro.style.top = `${aqui + 8}px`; aro.style.display = '';
    aro.animate([{scale: 3.2, opacity: .4}, {scale: 1, opacity: 1}], {duration: VUELO});
    const corre = {translate: `${dx}px ${pie}px`, scale: talla};
    luego(() => anima(b, [{translate: '0 0', scale: 1}, {translate: `${dx / 2}px ${pie / 2 - 22}px`, scale: (1 + talla) / 2}, corre], 800), 150);
    let toque = null; const t0 = performance.now();
    const dedo_ = el('<div class="a" style="left:0;top:0;width:480px;height:480px;z-index:55;touch-action:none"></div>');
    dedo_.onpointerdown = () => { toque ??= performance.now() - t0; };
    luego(() => {
      dedo_.remove(); aro.style.display = 'none';
      // en concurso solo cuenta si además pasa la línea
      const corto = lejos > llega, alVuelo = atrapa(toque, S.pet.agilidad || 0, lejos) && (!concurso || lejos >= meta);
      const boca = {translate: `${dx}px ${cae - (alVuelo ? 55 : 8)}px`, scale: .5};
      if (alVuelo) {
        cogidas++; racha++; bien(); if (!concurso) propina(lejos > .6 ? 20 : 10); // lejos vale más
        pegatina(racha > 1 ? `¡${racha} seguidas!` : '¡Al vuelo!', '#d9583f');
        aSuSitio(pelota); anima(pelota, [boca, boca], 1);
        anima(b, [corre, {translate: `${dx}px ${pie - 55}px`, scale: talla + .05}, corre], 420);
      } else { racha = 0; pegatina(corto ? '¡No llega!' : concurso && lejos < meta ? 'Muy corto' : toque === null ? 'Cayó al suelo' : toque < VUELO ? '¡Muy pronto!' : '¡Tarde!', '#6a5a48'); }
      // 3 puntos de agilidad por cada dos seguidas al vuelo: 75 se alcanza con 50 cogidas
      if (!concurso && alVuelo && racha % 2 === 0) { S.pet.agilidad = Math.min(100, (S.pet.agilidad || 0) + 3); pegatina(`${ico('aguante', 26)} +3 de agilidad`, '#3f86a8', 205); }
      // la trae a tus pies
      luego(() => {
        const mia = {translate: `${dx}px ${cae - 8}px`, scale: .5};
        anima(pelota, [alVuelo ? boca : mia, {translate: `${dx / 2}px ${cae / 2 - 20}px`, scale: .65}, {translate: '0 -34px', scale: .75}], 700);
        anima(b, [corre, {translate: `${dx / 2}px ${pie / 2 - 18}px`, scale: .95}, {translate: '0 24px', scale: 1.12}], 700);
      }, 500);
      luego(() => {
        aSuSitio(pelota); aSuSitio(b); salta(); pop(); tiros.push(alVuelo); n++; pinta();
        if (concurso && n === 5) return resultado('pelota', cogidas, `${cogidas} de 5 al vuelo`);
        if (!concurso && n % 5 === 0) premioDeJugar();
        vuela_ = false; guardar();
      }, 1350);
    }, VUELO + 330);
  };
  pinta();
  dedo(pelota, (x, y) => ini = [x, y], null, (x, y) => {
    if (vuela_ || !ini || ini[1] - y < 30) return;
    lanza(Math.max(-140, Math.min(140, (x - ini[0]) * 1.8)), Math.min(1, (ini[1] - y) / 250));
  });
  if (!S.vioPelota) { S.vioPelota = 1; guardar(); ayudaPelota(); }
}, 'Lanza la pelota y toca justo cuando el aro se cierre para que la atrape al vuelo. Cada dos seguidas sube la agilidad: con más, el margen es mayor y los paseos más largos.'];

/* ---- paseo como en Nintendogs: se dibuja la ruta en la cuadrícula y por el camino se ve lo que has elegido ---- */
const SITIOS = [ // amistad que abre el mapa, nombre, lugar propio, suelo del mapa, cielo y césped, y ropa que se puede desenterrar (el índice es el de HALLAZGOS en el servidor)
  [1, 'Barrio', 'estanque', '#a9cf7c', 'linear-gradient(#8fd0ff 0,#fff0d8 56%,#ecd29a 56% 80%,#8cc063 80%)', 'flor'],
  [3, 'Playa', 'playa', '#f0dca4', 'linear-gradient(#7cc8ff 0,#e4f7ff 42%,#3f9ac8 42% 49%,#58b4d8 49% 56%,#f6dca0 56% 80%,#e9c986 80%)', 'fx-sol2'],
  [5, 'Montaña', 'montana', '#9ec48a', 'linear-gradient(#b8d8f0 0,#eef5e0 56%,#d9c6a0 56% 80%,#6f9e5c 80%)', 'gx-amigasa'],
  [8, 'Festival', 'festival', '#8a7aa8', 'linear-gradient(#141a48 0,#4a3270 56%,#8a6a5a 56% 80%,#4a3a52 80%)', 'gx-gatogorro']];
const ROPA_ES = {flor: 'Flor para el pelo', 'fx-sol2': 'Gafas de sol', 'gx-amigasa': 'Sombrero de paja', 'gx-gatogorro': 'Gorro de gatito'};
const NOMBRES = {casa: 'Casa', santuario: 'Santuario', parque: 'Parque', tienda: 'Tienda', vecino: 'Vecino', estanque: 'Estanque', playa: 'Playa', montana: 'Mirador', festival: 'Festival', duda: ''};
// un dibujo por lugar (260×200, con el suelo en y=190): sirve de icono en el mapa y de paisaje en el paseo
const copa = (x, y, c = '#5f9e55', k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-5" y="0" width="10" height="30" rx="3" fill="#7a5332"/><circle cx="-17" cy="-6" r="22" fill="${c}"/><circle cx="17" cy="-4" r="22" fill="${c}"/><circle cy="-22" r="28" fill="${c}"/><circle cx="-9" cy="-30" r="11" fill="#fff" opacity=".18"/></g>`;
const chalet = (x, techo) => `<g transform="translate(${x} 0)"><rect x="-55" y="110" width="110" height="80" rx="6" fill="#fff4df"/><path d="M-70 116L0 55 70 116Z" fill="${techo}" stroke="#0003" stroke-width="4" stroke-linejoin="round"/><rect x="-14" y="145" width="28" height="45" rx="4" fill="#8a5a34"/><rect x="-44" y="130" width="20" height="20" rx="3" fill="#8fd0ff"/><rect x="24" y="130" width="20" height="20" rx="3" fill="#8fd0ff"/></g>`;
const farol = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="14" fill="#ff6a4a"/><path d="M${x - 7} ${y - 14}h14M${x - 7} ${y + 14}h14" stroke="#3a1c10" stroke-width="4"/>`;
const DIB = {
  casa: chalet(130, '#d6453c') + copa(40, 160) + copa(222, 160, '#f0a8c0'),
  vecino: chalet(130, '#5a7ac0') + '<path d="M20 190v-30m25 30v-30m170 30v-30m25 30v-30M15 168h40M205 168h40" stroke="#fff4df" stroke-width="7" stroke-linecap="round"/>',
  santuario: copa(30, 150, '#4f8a48') + copa(232, 150, '#4f8a48') + '<rect x="85" y="115" width="90" height="75" fill="#b5483c"/><path d="M60 122Q130 55 200 122Q130 102 60 122Z" fill="#33404a"/><rect x="115" y="145" width="30" height="45" fill="#3a1c10"/><path d="M62 190V78M198 190V78" stroke="#e0342c" stroke-width="13"/><path d="M38 68Q130 90 222 68" stroke="#e0342c" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M52 98H208" stroke="#e0342c" stroke-width="10"/>',
  parque: copa(40, 150, '#5f9e55', 1.2) + copa(225, 155, '#f0a8c0') + '<path d="M80 190l25-90h60l25 90" stroke="#e0702c" stroke-width="8" fill="none"/><path d="M118 100v60M152 100v60" stroke="#8a8a92" stroke-width="3"/><rect x="110" y="158" width="50" height="9" rx="3" fill="#8a5a34"/>',
  tienda: '<rect x="45" y="85" width="170" height="105" rx="8" fill="#fff4df"/><rect x="70" y="45" width="120" height="34" rx="8" fill="#8a5a34"/><text x="130" y="69" text-anchor="middle" font-size="22" font-weight="800" fill="#fff4df">TIENDA</text><path d="M35 80h190l-12 38q-16 16-32 0-16 16-31 0-16 16-31 0-16 16-31 0-16 16-31 0Z" fill="#e0702c"/><rect x="65" y="132" width="75" height="40" rx="4" fill="#8fd0ff"/><rect x="160" y="130" width="36" height="60" rx="4" fill="#8a5a34"/>',
  estanque: copa(35, 150) + '<ellipse cx="135" cy="172" rx="110" ry="24" fill="#6bbbe0" stroke="#e8d7a6" stroke-width="7"/><g fill="#fff"><ellipse cx="105" cy="166" rx="17" ry="10"/><circle cx="119" cy="154" r="8"/><ellipse cx="170" cy="176" rx="13" ry="8"/><circle cx="181" cy="167" r="6"/></g><path d="M126 155l9 2-9 4zM186 168l7 2-7 3z" fill="#ff9a30"/>' + copa(235, 155, '#f0a8c0', .8),
  playa: '<path d="M0 135q32-18 65 0t65 0 65 0 65 0v55H0Z" fill="#3f9ac8"/><path d="M0 150q32-12 65 0t65 0 65 0 65 0" stroke="#fff" stroke-width="5" fill="none"/><path d="M70 190V80" stroke="#7a5332" stroke-width="7"/><path d="M15 90Q70 25 125 90Q95 78 70 90Q45 78 15 90Z" fill="#e0342c"/><path d="M205 190q-8-60 8-105" stroke="#8a6a3a" stroke-width="12" fill="none"/><path d="M213 88q-45-28-62 6M213 88q45-30 45 12M213 88q-8-45-40-40M213 88q18-42 44-28" stroke="#4f9e55" stroke-width="11" fill="none" stroke-linecap="round"/>',
  montana: '<path d="M0 190L90 40q12-16 24 0L215 190Z" fill="#6a70b0"/><path d="M68 76l22-36q12-16 24 0l24 36-18-7-18 15-18-14Z" fill="#fff"/><path d="M130 190l60-92 70 92Z" fill="#8a90c8"/>' + copa(30, 160, '#4f8a48') + copa(230, 165, '#4f8a48', .8),
  festival: '<path d="M5 190V34M255 190V34" stroke="#8a5a34" stroke-width="9"/><path d="M5 40Q130 85 255 40" stroke="#3a1c10" stroke-width="4" fill="none"/>' + [35, 80, 130, 180, 225].map((x, i) => farol(x, [64, 73, 78, 73, 64][i])).join('') + '<rect x="55" y="125" width="150" height="65" fill="#8a3a2a"/><path d="M45 128l15-34h140l15 34Z" fill="#fff4df"/><path d="M75 94l-8 34h25l4-34M125 94l-2 34h26l-4-34M175 94l8 34h25l-14-34" fill="#e0342c"/><text x="130" y="165" text-anchor="middle" font-size="20" font-weight="800" fill="#fff4df">TAKOYAKI</text>',
  duda: '<circle cx="130" cy="105" r="80" fill="#fff4df" stroke="#8a5a34" stroke-width="14"/><text x="130" y="148" text-anchor="middle" font-size="120" font-weight="800" fill="#e0342c">?</text>',
};
const lugarSVG = (l, w) => `<svg width="${w}" height="${w * 200 / 260}" viewBox="0 0 260 200" style="display:block;overflow:visible">${DIB[l]}</svg>`;

const palmera = '<path d="M130 190q-12-60 8-110" stroke="#8a6a3a" stroke-width="13" fill="none"/><path d="M138 82q-50-30-68 8M138 82q50-32 52 12M138 82q-10-48-46-42M138 82q20-46 50-30" stroke="#4f9e55" stroke-width="12" fill="none" stroke-linecap="round"/>';
const pino = (x, k = 1) => `<g transform="translate(${x} 190) scale(${k})"><rect x="-7" y="-26" width="14" height="26" fill="#7a5332"/><path d="M-42-24L0-82 42-24ZM-34-58L0-112 34-58Z" fill="#3f7a4c"/></g>`;
// lo que se va viendo entre lugar y lugar en cada mapa (mismo lienzo que DIB)
const CAMINO = [
  [], // el barrio ya va lleno con su calle
  [palmera, '<path d="M130 190V92" stroke="#7a5332" stroke-width="7"/><path d="M62 104Q130 30 198 104Q160 88 130 104Q100 88 62 104Z" fill="#4f93e0"/><ellipse cx="182" cy="182" rx="24" ry="9" fill="#e0342c"/>',
    '<path d="M70 100h120l-24 28H94Z" fill="#b5483c"/><path d="M130 100V30l45 62Z" fill="#fff"/>', palmera],
  [],
  [],
];

// paisaje lleno detrás del barrio, la montaña y el festival: una tira de 520×200 que se repite
const casaJP = (x, w, h, pared) => {
  const y = 200 - h;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${pared}"/><path d="M${x - 8} ${y + 6}Q${x + 6} ${y - 4} ${x + 14} ${y - 22}H${x + w - 14}Q${x + w - 6} ${y - 4} ${x + w + 8} ${y + 6}Z" fill="#46525e"/><path d="M${x + 12} ${y - 22}H${x + w - 12}" stroke="#2c353e" stroke-width="6" stroke-linecap="round"/>`
    + Array.from({length: (w - 8) / 13 | 0}, (_, i) => `<path d="M${x + 10 + i * 13} ${y - 18}l-3 22" stroke="#66737f" stroke-width="2"/>`).join('');
};
const reja = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fdf0cf" stroke="#5a3a22" stroke-width="3"/>` + Array.from({length: w / 9 | 0}, (_, i) => `<path d="M${x + 5 + i * 9} ${y}v${h}" stroke="#5a3a22" stroke-width="2"/>`).join('');
const noren = (x, y, w, color, texto) => `<rect x="${x}" y="${y}" width="${w}" height="30" fill="${color}"/><path d="M${x + w / 3} ${y + 10}v20M${x + w * 2 / 3} ${y + 10}v20" stroke="#fff6" stroke-width="2"/><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff4df">${texto}</text>`;
const puesto = (x, color, nombre) => `<rect x="${x + 6}" y="118" width="6" height="82" fill="#8a5a34"/><rect x="${x + 108}" y="118" width="6" height="82" fill="#8a5a34"/><rect x="${x + 8}" y="150" width="104" height="50" fill="#7a3426"/><rect x="${x + 16}" y="140" width="88" height="12" rx="3" fill="#ffd45e"/><path d="M${x} 118l14-36h92l14 36Z" fill="#fff4df"/>`
  + [0, 1, 2].map(i => `<path d="M${x + 22 + i * 32} 82h14l5 36h-20Z" fill="${color}"/>`).join('') + `<path d="M${x} 118${'q10 14 20 0'.repeat(6)}Z" fill="${color}"/><text x="${x + 60}" y="180" text-anchor="middle" font-size="14" font-weight="800" fill="#fff4df">${nombre}</text>`;
const gente = x => `<g fill="#241a38"><circle cx="${x}" cy="168" r="11"/><path d="M${x - 15} 200q0-26 15-26t15 26Z"/></g>`;
const cordel = (x1, x2) => { // faroles colgados de un cordel entre dos postes
  const m = (x1 + x2) / 2;
  return `<path d="M${x1} 24Q${m} 76 ${x2} 24" stroke="#caa46a" stroke-width="3" fill="none"/>` + [.17, .39, .61, .83].map(k => farol(x1 + (x2 - x1) * k, 24 + 104 * k * (1 - k) + 14)).join('');
};
const abeto = (x, k, c) => `<path transform="translate(${x} 200) scale(${k})" d="M-6 0v-22h12v22ZM-36-18L0-72 36-18ZM-30-48L0-100 30-48ZM-22-80L0-122 22-80Z" fill="${c}"/>`;
const FONDO = {
  2: // montaña y bosque: cordillera nevada y dos filas de abetos, con matas, rocas y setas delante
    '<path d="M-20 200L70 62q10-14 20 0L180 200ZM150 200L262 32q14-18 28 0L405 200ZM360 200L440 80q10-14 20 0L540 200Z" fill="#8a93c4"/><path d="M60 78l10-16q10-14 20 0l11 17-11-4-9 8-9-8ZM248 53l14-21q14-18 28 0l14 21-14-5-14 12-13-12ZM430 94l10-14q10-14 20 0l10 15-10-4-10 8-9-8Z" fill="#fff"/>'
    + Array.from({length: 13}, (_, i) => abeto(i * 40 + 12, .78 + (i % 3) * .1, '#6a9a72')).join('')
    + [24, 92, 150, 236, 318, 372, 452].map((x, i) => abeto(x, [1.1, .8, 1.25, .9, 1.15, .75, 1.05][i], i % 2 ? '#3f7a4c' : '#2f6440')).join('')
    + [60, 120, 196, 276, 344, 412, 492].map((x, i) => i % 3 === 1 ? `<path d="M${x - 24} 200q4-26 24-26t30 26Z" fill="#9a948c"/>` : `<g fill="#4f8a48"><circle cx="${x - 12}" cy="194" r="12"/><circle cx="${x + 4}" cy="188" r="15"/><circle cx="${x + 18}" cy="195" r="10"/></g>`).join('')
    + [180, 395].map(x => `<rect x="${x - 3}" y="188" width="6" height="12" fill="#fff4df"/><path d="M${x - 11} 190q11-20 22 0Z" fill="#e0342c"/>`).join(''),
  0: // barrio japonés: casas de teja, tiendas con noren, máquina de bebidas, tapia, cerezo y postes de la luz
    casaJP(0, 118, 104, '#e9d9b8') + reja(16, 118, 40, 34) + noren(64, 148, 46, '#2f4f7a', 'ゆ') + '<rect x="68" y="178" width="38" height="22" fill="#5a3a22"/>'
    + casaJP(128, 104, 142, '#b98a5a') + reja(140, 72, 80, 30) + noren(142, 136, 76, '#a8372c', 'ラーメン') + reja(146, 166, 68, 34) + farol(134, 146)
    + '<g transform="translate(296 130)">' + copa(0, 20, '#f6a8c0', 1.5) + '</g><rect x="238" y="146" width="116" height="54" fill="#f2ead8"/><path d="M234 146h124" stroke="#46525e" stroke-width="10"/><path d="M238 182h116" stroke="#c9bfa8" stroke-width="3"/>'
    + casaJP(366, 110, 118, '#f2ead8') + reja(378, 100, 36, 30) + reja(428, 100, 36, 30) + noren(380, 142, 60, '#3f7a4c', 'パン') + '<rect x="384" y="172" width="52" height="28" fill="#5a3a22"/>'
    + '<rect x="482" y="126" width="34" height="74" rx="4" fill="#d6453c"/><rect x="487" y="133" width="24" height="30" fill="#cfeaff"/><path d="M490 142h18M490 154h18" stroke="#e0702c" stroke-width="5" stroke-dasharray="4 3"/><rect x="489" y="176" width="20" height="8" fill="#3a1c10"/>'
    + '<path d="M246 200V20M232 36h28M234 50h24" stroke="#6a5a4a" stroke-width="6"/><path d="M0 40Q123 62 246 36Q383 62 520 40M0 56Q123 76 246 50Q383 76 520 56" stroke="#4a4038" stroke-width="1.5" fill="none"/>',
  3: // festival: postes con cordeles de faroles, puestos y gente
    '<path d="M10 200V18M270 200V18" stroke="#8a5a34" stroke-width="9"/>' + cordel(10, 270) + cordel(270, 530)
    + puesto(20, '#e0342c', 'ALGODÓN') + puesto(146, '#3f7ac0', 'GLOBOS') + puesto(284, '#e0702c', 'DULCES') + puesto(404, '#3f9a5a', 'JUEGOS')
    + '<g><circle cx="270" cy="112" r="11" fill="#ff6a8a"/><circle cx="256" cy="128" r="11" fill="#6ad0ff"/><circle cx="282" cy="130" r="11" fill="#ffd45e"/><path d="M270 123L268 170M256 139l12 31M282 141l-14 29" stroke="#fff8" stroke-width="1.5"/></g>'
    + gente(140) + gente(266) + gente(398),
};

// un mapa abierto se queda abierto aunque cambie de mascota; quien ya paseaba conserva los que tenía
const mapas = () => S.mapas = Math.max(S.mapas ?? [5, 15, 30].filter(p => (S.pet?.paseos || 0) >= p).length, SITIOS.filter(x => nivel() >= x[0]).length - 1);
const premiosHoy = () => S.pet.paseoDia?.dia === new Date().toDateString() ? S.pet.paseoDia.n : 0;
const CASA = [240, 362], HUECOS = [[135, 170], [240, 160], [345, 170], [105, 255], [240, 258], [375, 255], [135, 335], [345, 335]];
// pasear da amistad: 5 puntos el primer paseo del día y 2 cada uno de los demás
function amistadDePaseo() {
  const dia = new Date().toDateString(), n = S.pet.paseoAmistad === dia ? 2 : 5;
  S.pet.paseoAmistad = dia; premia(n); return n;
}
const aguante = () => 420 + Math.min(480, (S.pet.paseos || 0) * 30 + (S.pet.agilidad || 0) * 3); // píxeles de ruta; crece paseando y jugando a la pelota
// añade un trozo a la ruta sin pasarse de lo que aguanta y apunta, en orden, los sitios por los que pasa y a qué altura
function traza(ruta, x, y, nodos, max) {
  const [ax, ay] = ruta.pts[ruta.pts.length - 1], d = Math.hypot(x - ax, y - ay), n = Math.ceil(d / 8);
  for (let i = 1; i <= n && ruta.largo < max; i++) {
    const p = [ax + (x - ax) * i / n, ay + (y - ay) * i / n];
    ruta.pts.push(p); ruta.largo += d / n;
    nodos.forEach(nodo => { if (!ruta.visto.includes(nodo) && Math.hypot(p[0] - nodo.x, p[1] - nodo.y) < 30) { ruta.visto.push(nodo); nodo.en = ruta.largo; } });
  }
}
// qué pasa en cada parada: cada lugar lo suyo; en la primera ? hay algo enterrado
function agenda(visto, largo) {
  let dudas = 0;
  const p = visto.map(n => ({lugar: n.lugar, en: n.en / largo, que: {santuario: 'santuario', parque: 'parque', tienda: 'tienda', vecino: 'perro', estanque: 'patos', playa: 'conchas', montana: 'eco', festival: 'takoyaki'}[n.lugar] || (n.lugar === 'duda' && dudas++ ? azar(['caca', 'hueso']) : 'regalo')}));
  return p.length ? p : [{lugar: 'duda', en: .5, que: 'regalo'}];
}

let musica;
function musicaDePaseo(sitio) { // suena mientras se esté de paseo; al salir de la pantalla se calla sola
  clearInterval(musica); let k = 0;
  const toca = () => pantalla === 'paseando' ? window.KaitoSonido?.play('paseo', [sitio, k++]) : clearInterval(musica);
  musica = setInterval(toca, 2000); toca();
}

// al cambiar de pantalla se corta también lo que ya estaba programado
const irMusica = ir;
ir = (n, a) => { clearInterval(musica); window.KaitoSonido?.calla?.(); irMusica(n, a); };

const icoMoneda = '<svg width="1em" height="1em" viewBox="0 0 32 32"><use href="#i-moneda"/></svg>';
function vuelve(botin) {
  clearInterval(musica);
  S.pet.paseos = (S.pet.paseos || 0) + 1; N().paseos++;
  alJugar(); const amistad = amistadDePaseo(); guardar(); ir('paseando'); bien();
  P.style.background = '#3a2a16';
  const filas = [...botin.cosas, ...(botin.yen ? [[icoMoneda, `${botin.yen} yenes`]] : []), ...(botin.agilidad ? [[ico('pelota', '1em'), `+${botin.agilidad} de agilidad`]] : [])];
  el('<div class="a" style="left:66px;top:66px;width:348px;height:344px;border-radius:30px;background:#fff4df"></div>');
  el('<div class="c" style="top:86px;color:#4a2c18;font-size:21px;font-weight:800">¡Ya estáis en casa!</div>');
  el(`<div class="c" style="top:116px;color:#8a5a34;font-size:14px">${ico('amistad', 18)} +${amistad} de amistad · ${filas.length ? 'Habéis traído' : 'Un paseo tranquilo'}</div>`);
  const lista = el('<div class="a" style="left:96px;top:146px;width:288px;display:flex;flex-direction:column;gap:6px"></div>');
  filas.slice(0, 4).forEach(([ic, nombre], i) => el(`<div style="display:flex;align-items:center;gap:14px;height:42px;padding:0 16px;border-radius:14px;background:#f4e4c4;color:#4a2c18;font-weight:800"><span style="font-size:32px;line-height:0;width:40px;display:flex;justify-content:center">${ic}</span>${nombre}</div>`, lista)
    .animate([{opacity: 0, transform: 'translateY(14px)'}, {opacity: 1, transform: 'none'}], {duration: 350, delay: 250 + i * 350, fill: 'backwards'}));
  boton('Seguir', 'left:170px;top:352px;width:140px;height:44px;background:#d6453c;font-weight:800', () => ir('juntos'));
}

// el paseo: el paisaje avanza sin parar; los lugares de la ruta llegan por la derecha y allí hay algo que hacer
const VEL = 90; // píxeles de paisaje por segundo
function camina(sitio, paradas, largo) {
  const [, , , , cielo, ropaMapa] = SITIOS[sitio];
  ir('paseando'); P.style.background = cielo;
  const botin = {cosas: [], yen: 0, agilidad: 0}, premio = TAMA.libre || premiosHoy() < 2;
  let pedido = false; // el servidor se llama una sola vez por paseo (descuenta la sed)
  const mundo = VEL * Math.round(20 + largo / 12), ancho = 270; // cuanto más larga la ruta, más dura el paseo
  const cosas = []; // lo que hay en el mundo: [nodo, posición]
  const pon = (html, x, top, w) => { const o = el(`<div class="a" style="left:0;top:${top}px;width:${w}px;pointer-events:none;will-change:transform;line-height:0">${html}</div>`); cosas.push([o, x]); return o; };
  const tiras = FONDO[sitio] ? [0, 520].map(x => [el(`<div class="a" style="left:0;top:80px;width:520px;height:200px;pointer-events:none;will-change:transform;line-height:0"><svg width="520" height="200" viewBox="0 0 520 200" style="overflow:visible">${FONDO[sitio]}</svg></div>`), x]) : [];
  // cada lugar de la ruta, a su altura (y al menos a 520 px del anterior para que se vea entero)
  let antes = 0;
  const sitios = paradas.map(p => ({...p, x: antes = Math.max(antes + 520, p.en * mundo)}));
  const fin = Math.max(mundo, antes + 700);
  // de relleno, árboles allí donde no hay un lugar elegido
  for (let x = 330, i = 0; x < fin - 200; x += 190) if (CAMINO[sitio].length && sitios.every(s => Math.abs(s.x - x) > 200)) pon(`<svg width="150" height="115" viewBox="0 0 260 200" style="overflow:visible">${CAMINO[sitio][i++ % CAMINO[sitio].length]}</svg>`, x - 75, 178, 150);
  const decorado = (lugar, x) => pon(lugarSVG(lugar, ancho), x - ancho / 2, 91, ancho);
  decorado('casa', 150);
  sitios.forEach(s => s.lugar !== 'duda' && decorado(s.lugar, s.x));
  decorado('casa', fin);

  boton('', '', () => ir('juntos'), 'volver');
  const meta = fin - 190; // lo que hay que andar hasta casa
  const barra = el('<div class="a" style="left:150px;top:44px;width:150px;height:10px;border-radius:5px;background:#0005"><div style="height:100%;border-radius:5px;background:#f6c063;transform-origin:left;scale:0 1"></div></div>');
  sitios.forEach(p => el(`<i class="a" style="left:${(p.x - 300) / meta * 150 - 6}px;top:-1px;width:12px;height:12px;border-radius:6px;background:#fff4df;border:2px solid #d6453c"></i>`, barra));
  const siguiente = el('<div class="c" style="top:58px;pointer-events:none"><span style="font-size:12px;font-weight:800;background:#0008;border-radius:99px;padding:1px 10px"></span></div>').firstChild;
  const rotulo = el('<div class="c" style="top:80px;pointer-events:none;z-index:70;transition:opacity .35s,translate .35s;opacity:0;translate:0 -10px"><span style="display:inline-block;max-width:370px;background:#2a2014;border-radius:20px;padding:7px 18px;font-weight:800"></span></div>');
  const di2 = (titulo, sub = '') => { rotulo.style.opacity = titulo ? 1 : 0; rotulo.style.translate = titulo ? '0 0' : '0 -10px'; if (titulo) rotulo.firstChild.innerHTML = titulo + (sub ? `<br><span style="font-weight:400;font-size:13px;color:#f6c063">${sub}</span>` : ''); };
  const correa = el('<svg class="a" width="480" height="480" style="left:0;top:0;pointer-events:none"><path fill="none" stroke="#d6453c" stroke-width="5" stroke-linecap="round"/><g transform="translate(404 410)"><rect x="-4" y="6" width="60" height="90" rx="22" fill="#f2c096" transform="rotate(-35)"/><circle r="19" fill="#f2c096"/><path d="M-12-6q12-6 24 0M-12 4q12-6 24 0" stroke="#c9926a" stroke-width="3" fill="none"/></g></svg>').firstChild;
  const b = bichito(150, 105, 235, null); b.style.pointerEvents = 'none';

  const premioEn = (dibujo_, nombre, nota) => { // lo que se encuentra se ve grande, en español
    const c = el(`<div class="a" style="left:130px;top:140px;width:220px;height:156px;border-radius:24px;background:#fff4df;border:5px solid #f6c063;color:#4a2c18;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;z-index:80;pointer-events:none"><span style="font-size:70px;line-height:1">${dibujo_}</span><b style="font-size:18px;text-align:center">${nombre}</b><small style="color:#8a5a34">${nota}</small></div>`);
    pop();
    c.animate([{opacity: 0, scale: .4}, {opacity: 1, scale: 1.08, offset: .12}, {opacity: 1, scale: 1, offset: .18}, {opacity: 1, scale: 1, translate: '0 0', offset: .85}, {opacity: 0, scale: .2, translate: '0 -170px'}], {duration: 2600});
    luego(() => c.remove(), 2550);
  };
  const cobra = n => { const y = propina(n); botin.yen += y; return y; };
  const desentierra = async () => {
    if (!premio) { const y = cobra(10); return premioEn(icoMoneda, y ? `${y} yenes` : 'Una piedra bonita', y ? 'Para tu monedero' : 'Hoy ya no hay más premios'); }
    S.pet.paseoDia = {dia: new Date().toDateString(), n: premiosHoy() + 1}; guardar();
    if (!S.tengo[ropaMapa] && Math.random() < .25) {
      S.tengo[ropaMapa] = 1; guardar(); botin.cosas.push([cosa(ropaMapa).ic, ROPA_ES[ropaMapa]]);
      return premioEn(cosa(ropaMapa).ic, ROPA_ES[ropaMapa], 'Para el armario');
    }
    const primero = !pedido; pedido = true;
    const e = primero ? await pide('/tamagotchi/paseo', {sitio, premio: 1}).catch(() => ({})) : {};
    sincroniza(e);
    const h = CAT.find(c => c.id === e.hallazgo);
    if (!h) { const y = cobra(10); return premioEn(icoMoneda, y ? `${y} yenes` : 'Una piedra bonita', y ? 'Para tu monedero' : 'La guardáis de recuerdo'); }
    const ic = `<svg width="1em" height="1em" viewBox="0 0 64 64"><use href="#o-${h.id}"/></svg>`;
    botin.cosas.push([ic, h.es || h.jp]); premioEn(ic, h.es || h.jp, 'Para la despensa');
  };

  let s = 0, reloj = 0, i = 0, parado = false, tirando = 0, acabado = false;
  const parada = p => {
    parado = true; pop();
    const ui = [], pone = o => (ui.push(o), o);
    let hecho = false;
    const cierra = (ok, titulo, sub) => { if (hecho) return; hecho = true; ui.forEach(o => o.remove()); di2(titulo, sub); ok ? bien() : mal(); luego(() => { parado = false; di2(''); }, 2700); };
    // pon() aquí va en coordenadas de pantalla: se queda en el mundo y se va por la izquierda al seguir andando
    PARADAS[p.que]({b, di2, cierra, pone, pon: (html, x, y, w) => pon(html, s + x, y, w), cobra, desentierra, botin, tira: () => tirando = 1});
    luego(() => cierra(false, 'Se ha cansado de esperar', 'Seguimos'), 12000);
  };
  const pinta = () => {
    cosas.forEach(([o, x]) => { const px = x - s, ve = px > -300 && px < 500; o.style.display = ve ? '' : 'none'; if (ve) o.style.transform = `translate3d(${px}px,0,0)`; });
    tiras.forEach(([o, x]) => o.style.transform = `translate3d(${x - s * .6 % 520}px,0,0)`);
    const salto = parado ? 0 : -Math.abs(Math.sin(reloj / 130)) * 12, atras = -45 * tirando;
    b.style.translate = `${atras}px ${salto}px`; b.style.rotate = parado ? '0deg' : `${Math.sin(reloj / 130) * 4}deg`;
    correa.setAttribute('d', `M${190 + atras} ${342 + salto}Q300 ${tirando ? 385 : 430} 404 410`);
    barra.firstChild.style.scale = `${Math.min(1, s / meta)} 1`;
    const p = sitios[i], t = p ? `Siguiente: ${NOMBRES[p.lugar] || '?'}` : 'Siguiente: Casa';
    if (siguiente.textContent !== t) siguiente.textContent = t;
  };
  musicaDePaseo(sitio); pinta();
  bucle(dt => {
    if (acabado) return;
    reloj += dt; tirando = Math.max(0, tirando - dt / 700);
    const p = sitios[i];
    if (!parado) {
      s += VEL * dt / 1000;
      // se para con el lugar delante de ella
      if (p && s >= p.x - 300) { s = p.x - 300; i++; parada(p); }
      else if (!p && s >= meta) {
        acabado = true; di2('¡Hemos llegado a casa!');
        luego(async () => { if (!pedido) sincroniza(await pide('/tamagotchi/paseo', {sitio, premio: 0}).catch(() => ({}))); vuelve(botin); }, 1500);
      }
    }
    pinta();
  });
}

const suelto = (svg, x, y, px) => el(`<div class="a" style="left:${x - px / 2}px;top:${y - px / 2}px;width:${px}px;height:${px}px;line-height:0;touch-action:none;z-index:65"><svg viewBox="0 0 48 48" width="${px}" height="${px}">${svg}</svg></div>`);
const zonaDedo = () => el('<div class="a" style="left:0;top:150px;width:480px;height:300px;z-index:60;touch-action:none"></div>');
const PARADAS = {
  caca({di2, cierra, pone, pon, cobra, b}) {
    b.animate([{scale: '1 1'}, {scale: '1.1 .8'}, {scale: '1.1 .8'}, {scale: '1 1'}], {duration: 700});
    const c = pon(`<div style="font-size:40px">${EXTRA.caca[0]}</div>`, 90, 345, 50);
    di2('¡Ha hecho caca!', 'Arrastra la bolsa hasta ella');
    const bolsa = pone(suelto('<path d="M14 18h20l4 22q-14 6-28 0z" fill="#9fd0ff"/><path d="M18 18q-4-12 6-8 10-4 6 8" fill="none" stroke="#5a90c0" stroke-width="3"/>', 340, 370, 76));
    let ini;
    dedo(bolsa, (x, y) => ini = [x, y], (x, y) => bolsa.style.translate = `${x - ini[0]}px ${y - ini[1]}px`, (x, y) => {
      if (Math.hypot(x - 115, y - 365) > 65) return bolsa.style.translate = '';
      c.style.visibility = 'hidden'; const n = cobra(5); cierra(true, '¡Recogida!', n ? `+${n} yenes por ser limpios` : 'El barrio os lo agradece');
    });
  },
  hueso({di2, cierra, pone, pon, tira}) {
    pon('<svg width="60" height="40" viewBox="-30 -20 60 40"><path d="M-14 8L14-8" stroke="#fffaf0" stroke-width="9"/><g fill="#fffaf0" stroke="#c9b088"><circle cx="-18" cy="5" r="7"/><circle cx="-13" cy="12" r="7"/><circle cx="13" cy="-12" r="7"/><circle cx="18" cy="-5" r="7"/></g></svg>', 270, 345, 60);
    di2('¡Quiere comerse un hueso del suelo!', 'Tira de la correa: desliza hacia la derecha');
    const z = pone(zonaDedo()); let ini;
    dedo(z, x => ini = x, null, x => { if (x - ini < 70) return; tira(); carino(4); cierra(true, '¡Bien hecho!', 'Os ha hecho caso y lo ha dejado'); });
  },
  regalo({di2, cierra, pone, pon, desentierra}) {
    const m = pon('<svg width="130" height="60" viewBox="0 0 48 22"><path d="M2 21q10-20 22-20t22 20z" fill="#a9763f"/><path d="M12 15l4 3m12-9l3 4m4 4l3-2" stroke="#6a4428" stroke-width="2" stroke-linecap="round"/></svg>', 255, 335, 130);
    di2('Ha olido algo enterrado', 'Frota la tierra con el dedo');
    const z = pone(zonaDedo()); let ult, andado = 0, listo = false;
    dedo(z, (x, y) => ult = [x, y], (x, y) => {
      if (listo || !ult) return;
      const paso = Math.hypot(x - ult[0], y - ult[1]); andado += paso; ult = [x, y];
      if (andado % 60 < paso) vuela('<span style="display:block;width:12px;height:12px;border-radius:6px;background:#a9763f"></span>', 290 + Math.random() * 60, 355);
      if (andado > 600) { listo = true; m.style.opacity = .35; desentierra(); cierra(true, '¡Había algo!'); }
    });
  },
  perro({di2, cierra, pone, pon, b}) {
    const h = new Date().getHours(), bueno = h >= 5 && h < 11 ? 0 : h >= 5 && h < 18 ? 1 : 2;
    const SALUDOS = [['おはよう', 'buenos días'], ['こんにちは', 'buenas tardes'], ['こんばんは', 'buenas noches']];
    pon(dibujo(azar(Object.keys(PETS).filter(f => f !== S.pet.fam)), 2, 120), 270, 258, 120);
    di2('Os encontráis con el vecino', '¿Cómo se saluda a esta hora?');
    SALUDOS.forEach(([jp, es], k) => pone(boton(`${jp}<br><small style="opacity:.75">${es}</small>`, `left:${74 + k * 112}px;top:358px;width:108px;height:50px;padding:0;font-size:14px;line-height:1.25;border-radius:16px;z-index:65`, () => {
      di(jp);
      if (k !== bueno) return cierra(false, `A esta hora se dice «${SALUDOS[bueno][1]}»`, SALUDOS[bueno][0]);
      carino(6); b.animate([{translate: '0 0'}, {translate: '0 -30px'}, {translate: '0 0'}], {duration: 350, iterations: 3}); cierra(true, '¡Os habéis hecho amigos!', `${jp} significa ${es}`);
    })));
  },
  tienda({di2, cierra, pone, cobra}) {
    di2('La tendera os regala una bolsa sorpresa', 'Elige una');
    [0, 1, 2].forEach(k => pone(boton('<svg width="50" height="50" viewBox="0 0 48 48" style="pointer-events:none"><path d="M10 18h28l3 24H7z" fill="#e0342c"/><path d="M17 20v-6q7-10 14 0v6" fill="none" stroke="#ffd45e" stroke-width="3"/><circle cx="24" cy="31" r="6" fill="#ffd45e"/></svg>', `left:${108 + k * 92}px;top:372px;width:80px;height:66px;padding:0;border-radius:18px;z-index:65`, () => { const n = cobra(azar([5, 10, 20])); cierra(true, n ? `¡Dentro había ${n} yenes!` : 'Dentro había un caramelo', n ? '' : 'Hoy ya no hay más monedas'); })));
  },
  parque({di2, cierra, pone, botin, b}) {
    di2('¡A jugar en el parque!', 'Lanza la pelota hacia arriba');
    const d = pone(suelto(ICO.pelota, 330, 390, 64));
    let ini, lanzado = false;
    dedo(d, (x, y) => ini = y, null, (x, y) => {
      if (lanzado || ini - y < 40) return;
      lanzado = true;
      d.animate([{translate: '0 0', rotate: '0deg'}, {translate: '-60px -190px', rotate: '360deg', offset: .55}, {translate: '-130px -80px', rotate: '720deg'}], {duration: 900, fill: 'forwards'});
      luego(() => { b.animate([{translate: '0 0'}, {translate: '0 -90px'}, {translate: '0 0'}], {duration: 600}); botin.agilidad += 3; S.pet.agilidad = Math.min(100, (S.pet.agilidad || 0) + 3); guardar(); luego(() => cierra(true, '¡Lo ha cogido al vuelo!', '+3 de agilidad'), 600); }, 400);
    });
  },
  patos({di2, cierra, pone}) {
    di2('¡Patos en el estanque!', 'Toca tres veces para echarles pan');
    const z = pone(zonaDedo()); let n = 0;
    dedo(z, (x, y) => {
      if (n >= 3) return;
      vuela('<span style="display:block;width:16px;height:12px;border-radius:6px;background:#e8b060;border:2px solid #a9763f"></span>', x, y); pop();
      if (++n === 3) { carino(5); cierra(true, '¡Cuac, cuac!', 'Los patos están encantados'); }
    });
  },
  conchas({di2, cierra, pone, cobra}) {
    di2('Hay conchas en la arena', 'Toca las tres para recogerlas');
    let n = 0, yen = 0;
    [[290, 330], [350, 385], [255, 400]].forEach(([x, y]) => {
      const c = pone(suelto('<path d="M24 40L6 20q8-14 18-12 10-2 18 12Z" fill="#ffc6d8" stroke="#c9567a" stroke-width="2"/><path d="M24 40V10M24 40L13 15M24 40l11-25" stroke="#c9567a" stroke-width="2"/>', x, y, 54));
      c.onpointerdown = () => { c.onpointerdown = null; c.style.visibility = 'hidden'; pop(); yen += cobra(2); if (++n === 3) cierra(true, '¡Tres conchas!', yen ? `Valen ${yen} yenes` : 'Las guardáis de recuerdo'); };
    });
  },
  eco({di2, cierra, pone, b}) {
    di2('Estáis en el mirador', 'En Japón, desde la montaña se grita «yujuu»');
    pone(boton('やっほー！<br><small style="opacity:.75">¡yujuu!</small>', 'left:170px;top:362px;width:140px;height:60px;padding:0;font-size:19px;line-height:1.25;border-radius:20px;z-index:65', () => {
      di('やっほー'); salta(); b.animate([{scale: 1}, {scale: 1.15}, {scale: 1}], {duration: 500});
      carino(5); cierra(true, 'やっほー… ほー… ほー…', 'El eco os contesta');
    }));
  },
  takoyaki({di2, cierra, pone, botin}) {
    const o = CAT.find(c => c.id === 'takoyaki'), precio = o?.precio ?? 50;
    di2('Puesto de takoyaki', 'Son bolitas de pulpo. ¿Compras una ración?');
    let pagando = false;
    pone(boton(`Comprar · ${precio} ¥`, 'left:104px;top:374px;width:150px;height:50px;padding:0;background:#f6c063;color:#3a1020;font-weight:800;z-index:65', async () => {
      if (pagando) return;
      pagando = true;
      const r = await pide('/tamagotchi/comprar', {objeto: 'takoyaki'}).catch(() => ({}));
      sincroniza(r);
      if (!r.ok) return cierra(false, 'No os llegan los yenes', 'Otro día será');
      botin.cosas.push([`<svg width="1em" height="1em" viewBox="0 0 64 64"><use href="#o-takoyaki"/></svg>`, 'Takoyaki']);
      cierra(true, 'ありがとう！ (¡Gracias!)', 'El takoyaki va a la despensa');
    }));
    pone(boton('Ahora no', 'left:266px;top:374px;width:110px;height:50px;padding:0;z-index:65', () => cierra(true, 'Solo habéis mirado', 'Olía muy bien')));
  },
  santuario({di2, cierra, pone, cobra, b}) {
    di2('Habéis llegado al santuario', 'Haced una reverencia: desliza hacia abajo');
    const z = pone(zonaDedo()); let ini;
    dedo(z, (x, y) => ini = y, null, (x, y) => { if (y - ini < 60) return; b.animate([{rotate: '0deg'}, {rotate: '28deg', offset: .35}, {rotate: '28deg', offset: .65}, {rotate: '0deg'}], {duration: 1300}); const n = cobra(5); carino(3); cierra(true, '¡Que tengáis suerte!', n ? `Había ${n} yenes junto al torii` : ''); });
  },
};
V.paseando = ['De paseo', () => {}, 'Por el camino pasan cosas: lee el cartel y hazlas con el dedo.'];

V.paseo = ['Paseo', n => {
  if (!nacido()) return;
  const abiertos = mapas(), sitio = n ?? abiertos, [, nombre, propio, suelo] = SITIOS[sitio], max = aguante();
  guardar();
  cabecera('', 'juntos');
  P.style.background = suelo;
  const manchas = Array.from({length: 40}, (_, i) => `<circle cx="${(i * 97) % 470}" cy="${(i * 173) % 470}" r="${3 + i % 4}"/>`).join('');
  const verde = [[190, 122], [292, 120], [70, 208], [190, 215], [296, 217], [412, 208], [66, 305], [188, 300], [292, 303], [414, 305], [182, 400], [305, 400]];
  const calles = 'M45 192H435M30 282H450M60 362H420M135 135V400M240 130V405M345 135V400';
  el(`<svg class="a" width="480" height="480" style="left:0;top:0;pointer-events:none"><g fill="#0001">${manchas}</g><path d="${calles}" stroke="#c9ac74" stroke-width="24" stroke-linecap="round" fill="none"/><path d="${calles}" stroke="#f4e4c0" stroke-width="18" stroke-linecap="round" fill="none"/>${verde.map(([x, y], i) => copa(x, y, sitio === 3 ? '#9a6ab0' : i % 4 === 1 ? '#f0a8c0' : '#5f9e55', .36)).join('')}</svg>`);
  // los lugares fijos cambian de esquina cada vez; las ? caen en lo que queda
  const huecos = [...HUECOS].sort(() => Math.random() - .5);
  const nodos = ['santuario', 'parque', 'tienda', 'vecino', propio, 'duda', 'duda'].map((lugar, i) => ({lugar, x: huecos[i][0], y: huecos[i][1]}));
  const linea = el('<svg class="a" width="480" height="480" style="left:0;top:0;pointer-events:none"><polyline fill="none" stroke="#e0342c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>').firstChild;
  const dibuja = ({lugar, x, y}) => el(`<div class="a" style="left:${x - 40}px;top:${y - 40}px;width:80px;line-height:0;pointer-events:none;display:flex;flex-direction:column;align-items:center;transition:scale .2s">${lugarSVG(lugar, lugar === 'duda' ? 54 : 80)}${NOMBRES[lugar] ? `<span style="line-height:1.3;margin-top:-3px;padding:0 6px;border-radius:6px;background:#fff4df;border:1.5px solid #8a5a34;color:#4a2c18;font-size:12px;font-weight:800">${NOMBRES[lugar]}</span>` : ''}</div>`);
  const marcas = nodos.map(dibuja);
  const casa = dibuja({lugar: 'casa', x: CASA[0], y: CASA[1]});
  const aqui = () => casa.animate([{scale: 1}, {scale: 1.35}, {scale: 1}], {duration: 450, iterations: 2}); // sin letras: salta la casa
  el(`<div class="c" style="top:28px;pointer-events:none;color:#2a2014;font-size:19px;font-weight:800">${nombre}</div>`);
  const barra = el('<div class="a" style="left:160px;top:56px;width:160px;height:11px;border-radius:6px;background:#0006;overflow:hidden"><div style="height:100%;background:#f6c063;transform-origin:left"></div></div>').firstChild;
  el('<div class="c" style="top:70px;pointer-events:none;font-size:12px;color:#2a2014;font-weight:800">Dibuja desde casa por donde quieras ir</div>');
  // un punto por mapa abierto: se cambia deslizando de lado
  if (abiertos) el(`<div class="c" style="top:15px;pointer-events:none;line-height:8px">${SITIOS.slice(0, abiertos + 1).map((_, k) => `<i style="display:inline-block;width:8px;height:8px;margin:0 3px;border-radius:4px;background:${k === sitio ? '#2a2014' : '#2a201455'}"></i>`).join('')}</div>`);
  const zona = el('<div class="a" style="left:0;top:90px;width:480px;height:320px;touch-action:none;z-index:30"></div>');
  let ruta = null, dibujando = false;
  const pinta = () => {
    linea.setAttribute('points', ruta ? ruta.pts.join(' ') : '');
    barra.style.scale = `${ruta ? Math.max(0, 1 - ruta.largo / max) : 1} 1`;
    nodos.forEach((k, j) => marcas[j].style.scale = ruta?.visto.includes(k) ? 1.25 : 1);
  };
  // desde casa se dibuja; desde cualquier otro sitio se arrastra el mapa
  let desde = null, telon = null;
  const hay = dx => dx < 0 ? sitio < abiertos : sitio > 0;
  dedo(zona, (x, y, e) => {
    dibujando = Math.hypot(x - CASA[0], y - CASA[1]) < 60;
    if (!dibujando) {
      telon = P.cloneNode(false); telon.style.cssText += ';pointer-events:none;background:#15100a'; // el oscuro de los menús, igual en todos los mapas
      P.before(telon);
      return desde = e.clientX;
    }
    ruta = {pts: [CASA], largo: 0, visto: []}; traza(ruta, x, y, nodos, max); pinta();
  }, (x, y, e) => {
    if (dibujando) { traza(ruta, x, y, nodos, max); return pinta(); }
    const dx = e.clientX - desde;
    P.style.translate = `${hay(dx) ? dx : dx / 4}px 0`;
  }, (x, y, e) => {
    if (dibujando) return dibujando = false;
    const dx = e.clientX - desde;
    P.style.translate = '';
    const fuera = telon;
    if (Math.abs(dx) < 80 || !hay(dx)) { fuera.remove(); return Math.abs(dx) < 15 && aqui(); }
    const lado = dx < 0 ? 1 : -1;
    ir('paseo', sitio + lado);
    P.animate([{translate: `${lado * 480}px 0`}, {translate: '0 0'}], {duration: 250, easing: 'ease-out'}).onfinish = () => fuera.remove();
  });
  boton('¡Vamos!', 'left:180px;top:412px;width:120px;height:40px;background:#2a2014;font-weight:800;z-index:40', () => {
    if (!ruta || ruta.largo < 60) return aqui();
    camina(sitio, agenda(ruta.visto, ruta.largo), ruta.largo);
  });
}, 'Dibuja la ruta desde casa: por donde pases es lo que veréis. El aguante limita lo larga que es y crece paseando. Más amistad, más mapas: desliza de lado para cambiar.'];

// la agilidad decide lo alto que salta: los aros de las categorías altas no los pasa sin entrenar
const salto = agilidad => 620 + agilidad * 2, cima = agilidad => 80 + agilidad * .9;
const altura = (desde, agilidad) => desde >= 0 && desde < salto(agilidad) ? cima(agilidad) * Math.sin(Math.PI * desde / salto(agilidad)) : 0;
const choca = (dx, alto, pide) => Math.abs(dx) < 18 && alto < pide;
const ARO = [46, 76, 99, 120];
const dib = (w, h, svg) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible">${svg}</svg>`;
// gesto, nombre, y el dibujo con los pies en la línea del suelo
const OBSTACULOS = {
  valla: ['g_pata', 'Toca', () => [52, 62, '<path d="M8 60V8M44 60V8" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><path d="M6 16h40M6 34h40" stroke="#fff3da" stroke-width="9"/><path d="M14 16h8M30 16h8M14 34h8M30 34h8" stroke="#d9583f" stroke-width="9"/>']],
  aro: ['g_salta', 'Sube', k => { const h = ARO[k] + 40; return [60, h, `<path d="M30 ${h}V${h - ARO[k] + 14}" stroke="#8a5a34" stroke-width="8"/><ellipse cx="30" cy="${h - ARO[k] - 14}" rx="17" ry="28" fill="none" stroke="#d9583f" stroke-width="9"/><ellipse cx="30" cy="${h - ARO[k] - 14}" rx="17" ry="28" fill="none" stroke="#fff3da" stroke-width="9" stroke-dasharray="14 14"/>`]; }],
  tunel: ['g_sienta', 'Baja', () => [110, 84, '<path d="M4 84V50Q4 6 55 6t51 44v34Z" fill="#3f86a8"/><path d="M26 10Q12 30 12 84M55 6v14M84 10q14 20 14 74" stroke="#fff3da" stroke-width="5" fill="none"/><path d="M24 84V56q0-28 31-28t31 28v28Z" fill="#1c3a4a"/>']],
  slalom: ['g_baila', 'Zigzag', () => [120, 90, [10, 43, 76, 109].map((x, i) => `<path d="M${x} 90V8" stroke="${i % 2 ? '#fff3da' : '#d9583f'}" stroke-width="9" stroke-linecap="round"/><path d="M${x} 8h18l-6 8 6 8H${x}Z" fill="#ffd45e"/>`).join('')]],
  mesa: ['g_quieto', 'Mantén', () => [104, 40, '<rect x="2" y="2" width="100" height="14" rx="6" fill="#f6c063" stroke="#8a5a34" stroke-width="4"/><path d="M16 16v24M88 16v24" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/>']],
};
ICO.g_quieto = '<circle cx="24" cy="24" r="19" fill="none" stroke="#f6c063" stroke-width="5"/><rect x="16" y="14" width="6" height="20" rx="3" fill="#f6c063"/><rect x="27" y="14" width="6" height="20" rx="3" fill="#f6c063"/>';
function ayudaCarrera() {
  const filas = Object.entries({Valla: 'valla', Aro: 'aro', 'Túnel': 'tunel', Slalom: 'slalom', Mesa: 'mesa'}).map(([nombre, k]) => `<span style="display:flex;align-items:center;gap:12px;width:250px">${ico(OBSTACULOS[k][0], 38)}<b style="font-size:19px;flex:1">${nombre}</b><span style="font-size:17px;color:#f6c063">${{valla: 'toca', aro: 'desliza arriba', tunel: 'desliza abajo', slalom: 'zigzag', mesa: 'mantén'}[k]}</span></span>`).join('');
  const hoja = el(`<button class="a" style="left:0;top:0;width:480px;height:480px;border:0;border-radius:0;padding:0;background:#15100a;color:#fff3da;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;text-align:left">${filas}<span style="font-size:16px;opacity:.8">Toca para empezar</span></button>`);
  tapa(hoja); return hoja;
}
V.obstaculos = ['Carrera de obstáculos', () => {
  if (!nacido()) return;
  if (haCompetido()) return ir('concurso');
  compite();
  fondo(PARQUE);
  cabecera('', 'concurso');
  $('.volver').style.zIndex = 60;
  const k = liga('agilidad'), vel = [.17, .2, .23, .26][k], agi = S.pet.agilidad || 0, PISO = 352;
  let x = 600;
  const tipos = ['valla', 'valla', 'aro', 'aro', 'aro', 'tunel', 'slalom', 'mesa'].sort(() => Math.random() - .5);
  const pista = tipos.map(tipo => {
    const [gesto, , dibujo_] = OBSTACULOS[tipo], [w, h, svg] = dibujo_(k);
    const n = el(`<div class="a" style="left:0;top:${PISO - h}px;width:${w}px;line-height:0;pointer-events:none;z-index:${tipo === 'tunel' || tipo === 'aro' ? 46 : 0}">${dib(w, h, svg)}<span class="a" style="left:${w / 2 - 25}px;top:-58px;width:50px;height:50px;border-radius:25px;background:#2a2014;display:flex;align-items:center;justify-content:center">${ico(gesto, 36)}</span></div>`);
    const o = {tipo, x, w, n, estado: ''}; x += 330 + Math.random() * 90; return o;
  });
  const b = bichito(130, 60, 235, null); b.style.zIndex = 40; b.style.transformOrigin = '50% 82%';
  const marca = el('<div class="c" style="top:78px;pointer-events:none;display:flex;justify-content:center;z-index:50"></div>');
  const aviso_ = el('<div class="c" style="top:392px;pointer-events:none;display:flex;justify-content:center;z-index:50"></div>');
  let hechas = 0, limpias = 0, desde = -1, agacha = -1, reloj = -700, fin = false, para = null; // para: slalom o mesa en curso
  const pinta = () => marca.innerHTML = `<span style="display:flex;flex-direction:column;align-items:center;background:#2a2014;border-radius:18px;padding:5px 16px"><b style="font-size:20px">${limpias} de 8 limpias</b><small style="font-size:13px">Gana con ${LIGA_MIN.agilidad[k]}${PIDE_AGILIDAD[k] ? ` · pide agilidad ${PIDE_AGILIDAD[k]}` : ''}</small></span>`;
  pinta();
  const chapa = (texto, color = '#2a2014') => aviso_.innerHTML = texto ? `<b style="font-size:21px;background:${color};color:#fff3da;border:3px solid #fff3da;border-radius:99px;padding:3px 20px">${texto}</b>` : '';
  const cierra = (o, bien_) => { // el obstáculo queda juzgado
    if (o.estado) return;
    o.estado = bien_ ? 'bien' : 'mal'; hechas++;
    if (bien_) { limpias++; pop(); } else { mal(); o.n.style.rotate = '12deg'; }
    chapa(bien_ ? '¡Bien!' : 'Fallo', bien_ ? '#5a8a4a' : '#a8372c'); luego(() => chapa(''), 600);
    pinta();
  };
  // gestos: toque y arriba saltan, abajo agacha, zigzag para el slalom; la mesa pide dejar el dedo
  let pts = [], pulsado = false;
  const zona = el('<div class="a" style="left:0;top:100px;width:480px;height:380px;z-index:55;touch-action:none"></div>');
  dedo(zona, (px, py) => { pts = [[px, py]]; pulsado = true; }, (px, py) => pts.push([px, py]), () => {
    pulsado = false;
    const g = gestoDe(pts);
    if (para) { if (para.tipo === 'slalom' && g === 'baila') para.hecho ??= 0; return; } // repetir el zigzag no lo reinicia
    if (g === 'sienta') { agacha = reloj; son([300, 200]); return; }
    if ((g === 'pata' || g === 'salta') && (desde < 0 || reloj - desde >= salto(agi))) { desde = reloj; son([500, 800]); }
  });
  const ayuda = S.vioCarrera ? null : ayudaCarrera();
  S.vioCarrera = 1; guardar();
  boton('?', 'left:108px;top:36px;width:40px;height:40px;padding:0;font-size:20px;font-weight:800;border-radius:50%;z-index:60', () => { ayudaRef = ayudaCarrera(); });
  let ayudaRef = ayuda;
  bucle(dt => {
    if (fin || ayudaRef?.isConnected) return; // la ayuda para la carrera
    reloj += dt;
    const alto = desde < 0 ? 0 : altura(reloj - desde, agi), bajo = agacha >= 0 && reloj - agacha < 900;
    let bx = 0;
    if (para) {
      para.t += dt;
      if (para.tipo === 'slalom') {
        if (para.hecho !== null) { para.hecho += dt; bx = Math.sin(para.hecho / 70) * 40; if (para.hecho > 700) { cierra(para.o, true); para = null; } }
        else if (para.t > 3000) { cierra(para.o, false); para = null; }
      } else { // mesa: hay que aguantar el dedo
        para.hecho = pulsado ? para.hecho + dt : 0;
        if (para.hecho) chapa(`Quieta… ${Math.min(100, Math.round(para.hecho / 12))} %`);
        if (para.hecho >= 1200) { cierra(para.o, true); para = null; }
        else if (para.t > 4000) { cierra(para.o, false); para = null; }
      }
    }
    const trote = alto || para ? 0 : Math.abs(Math.sin(reloj / 90)) * 9;
    b.style.translate = `${bx}px ${-alto - trote - (para?.tipo === 'mesa' ? 36 : 0)}px`; // en la mesa, subida encima
    b.style.scale = bajo && !alto ? '1.12 .55' : '1';
    pista.forEach(o => {
      if (!para && reloj > 0) o.x -= vel * dt;
      o.n.style.translate = `${o.x}px 0`;
      if (o.estado === 'visto') return;
      const dx = o.x + o.w / 2 - 125; // del centro del obstáculo al de la mascota
      if ((o.tipo === 'slalom' || o.tipo === 'mesa') && !o.estado && !para && dx < (o.tipo === 'mesa' ? 4 : 70)) {
        para = {tipo: o.tipo, o, t: 0, hecho: o.tipo === 'mesa' ? 0 : null}; desde = -1;
        chapa(o.tipo === 'mesa' ? 'Mantén el dedo' : 'Haz un zigzag');
      }
      if (!o.estado && (o.tipo === 'valla' && choca(dx, alto, 46) || o.tipo === 'aro' && choca(dx, alto, ARO[k]) || o.tipo === 'tunel' && Math.abs(dx) < 40 && !(bajo && !alto))) cierra(o, false);
      if (dx < -70) { if (!o.estado) cierra(o, true); o.estado = 'visto'; }
    });
    if (hechas === 8) { fin = true; chapa(''); luego(() => resultado('agilidad', limpias, `${limpias} de 8 obstáculos limpios`), 900); }
  });
}, 'Cada obstáculo pide su gesto: la valla un toque, el aro deslizar arriba, el túnel abajo, el slalom un zigzag y en la mesa mantener el dedo. Con más agilidad salta más alto.'];

const PRUEBAS = {
  trucos: ['truco', 'Obediencia', k => ['Los jueces piden 3 trucos', 'Dibuja cada gesto antes de 6 s', `Gana con ${LIGA_MIN.trucos[k]} puntos de 30`]],
  pelota: ['pelota', 'Pelota', k => [PIDE_AGILIDAD[k] ? `Pide agilidad ${PIDE_AGILIDAD[k]}` : '5 lanzamientos', 'Pasa la línea y toca', `Gana si atrapa ${LIGA_MIN.pelota[k]} al vuelo`]],
  agilidad: ['aguante', 'Obstáculos', k => [PIDE_AGILIDAD[k] ? `Pide agilidad ${PIDE_AGILIDAD[k]}` : '8 obstáculos', 'Cada uno con su gesto', `Gana con ${LIGA_MIN.agilidad[k]} limpios`]],
};
V.concurso = ['Concurso', tipo => {
  if (!nacido()) return;
  cabecera('コンテスト', !tipo ? 'juntos' : 'concurso');
  P.style.background = 'radial-gradient(circle at 50% 30%,#7a1c3a,#1a0c18 75%)';
  const categoria = id => ganadas(id) === 4 ? 'Maestro' : LIGAS[liga(id)];
  if (!tipo) {
    ensayo = false;
    Object.entries(PRUEBAS).forEach(([id, [ic, t]], i) => filaMenu(ic, t, `${categoria(id)} ${ico('copa', 15).repeat(ganadas(id))}`, 112 + i * 76, () => ir('concurso', {id})));
    el(`<div class="c" style="top:352px"><span class="chip" style="font-size:14px">${haCompetido() ? 'Hoy ya has competido: puedes ensayar' : 'Una competición al día'}</span></div>`);
    return;
  }
  if (tipo.id) {
    ensayo = false;
    const {id} = tipo, [ic, t, reglas] = PRUEBAS[id], ya = haCompetido(), k = liga(id);
    el(`<div class="c" style="top:76px">${ico(ic, 64)}<div style="font-size:20px">${t} · ${categoria(id)}</div></div>`);
    el(`<div class="c" style="top:184px;font-size:15px;line-height:1.7">${reglas(k).join('<br>')}<br><span style="color:#ffd45e">Premio ${PREMIO_LIGA[k]} ¥</span></div>`);
    const juega = e => { ensayo = e; id === 'pelota' ? ir('pelota', true) : id === 'agilidad' ? ir('obstaculos') : ir('concurso', id); };
    boton('Ensayar', 'left:104px;top:330px;width:128px;height:54px', () => juega(true));
    boton(ya ? 'Mañana' : 'Competir', `left:248px;top:330px;width:128px;height:54px;background:#f6c063;color:#3a1020;${ya ? 'opacity:.45' : ''}`, () => ya ? aviso('Hoy ya has competido: vuelve mañana') : juega(false));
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
    anim.onfinish = () => { if (reloj.isConnected && pide && ronda === yo) juzga(null); };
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
  const barra = v => `<span style="display:block;width:200px;height:8px;margin-top:3px;border-radius:4px;background:#4a3518"><span style="display:block;width:${Math.min(100, v)}%;height:100%;border-radius:4px;background:#f6c063"></span></span>`;
  [
    ['amistad', 'Amistad', `Nivel ${nivel()} de ${NIVEL_MAX}${barra(amistad())}`, 'amistad'],
    ['aguante', 'Aguante', `Rutas más largas${barra(aguante() / 9)}`, 'paseo'],
    ['carino', 'Cariño', `Aprende antes los trucos${barra(S.pet.carino || 0)}`, 'trucos'],
    ['pelota', 'Agilidad', `Llega y salta más lejos${barra(S.pet.agilidad || 0)}`, 'pelota'],
  ].forEach(([ic, titulo, nota, va], i) => filaMenu(ic, titulo, nota, 82 + i * 76, () => ir(va)));
}, 'Cómo está tu mascota y para qué sirve cada cosa.'];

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
    if (andado > 70) { andado = 0; S.pet.mimos++; N().mimos++; carino(2); vuela('💗', q[0], q[1]); son([520, 620]); b.animate([{scale: 1}, {scale: '1.05 .96'}, {scale: 1}], {duration: 200}); }
  });
})(V.mascota[1]);
