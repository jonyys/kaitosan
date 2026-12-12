/* ============ paredes, suelos y alfombras que se ganan ============ */
const estrella = (x, y, r, c) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="${c}"/>`;
const momiji = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-10L2-4 8-7 6-1 11 2 4 3 5 9 0 5-5 9-4 3-11 2-6-1-8-7-2-4z" fill="${c}"/>`;
Object.assign(PAREDES, {
  seigaiha: ['Olas', 40, 20, caja(40,20,'#2f6f9f') + [[0,20],[40,20],[20,10],[0,0],[40,0]].map(([x,y]) => [19,13,7].map(r => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2f6f9f" stroke="#cfeaff" stroke-width="2"/>`).join('')).join('')],
  asanoha: ['Asanoha', 40, 70, caja(40,70,'#274a3c') + '<path d="M0 0L20 12 40 0M0 23L20 12 40 23M20 12V35M0 0V70M40 0V70M0 23L20 35 40 23M0 47L20 35 40 47M0 47L20 58 40 47M20 35V58M0 70L20 58 40 70" fill="none" stroke="#bfe0c8" stroke-width="1.4"/>'],
  momiji: ['Momiji', 52, 52, caja(52,52,'#3b2430') + momiji(14,14,1,'#ff7a3a') + momiji(40,38,.8,'#ffc24a') + momiji(40,10,.5,'#e04b32')],
  galaxia: ['Galaxia', 90, 90, caja(90,90,'#17123a') + '<ellipse cx="45" cy="45" rx="34" ry="15" fill="#7a4fd0" opacity=".35" transform="rotate(30 45 45)"/>' + estrella(18,20,7,'#fff') + estrella(70,66,5,'#9fe4ff') + estrella(66,18,3,'#ffd45e') + '<circle cx="30" cy="70" r="6" fill="#ff9db0"/><ellipse cx="30" cy="70" rx="11" ry="3" fill="none" stroke="#ffd45e"/>'],
  ladrillo: ['Ladrillo', 40, 28, caja(40,28,'#e8d8c8') + '<path d="M1 1h38v12H1zM1 15h18v12H1zM21 15h18v12H21z" fill="#c4634a"/>'],
  atardecer: ['Atardecer', 120, 150, caja(120,150,'#ff9a6a') + '<rect height="50" width="120" fill="#c86a9a"/><circle cx="60" cy="70" r="20" fill="#ffe27a"/><path d="M0 150L45 80h30l45 70z" fill="#5a4a8a"/><path d="M45 80h30l9 14-12-5-9 7-9-7-18 6z" fill="#fff"/>'],
  arcoiris: ['Arcoíris', 60, 60, caja(60,60,'#fff6e6') + ['#ff8a8a','#ffc27a','#ffe27a','#a8e08a','#8ac8ff','#c9a8ff'].map((c, i) => `<rect y="${i * 10}" width="60" height="10" fill="${c}"/>`).join('')],
  shoji: ['Shoji', 46, 46, caja(46,46,'#fbf3df') + '<path d="M0 0h46v46H0zM23 0v46M0 23h46" fill="none" stroke="#8a5a30" stroke-width="3"/>'],
});
Object.assign(SUELOS, {
  marmol: ['Mármol', 60, 60, caja(60,60,'#f1eef2') + '<path d="M0 12q18 4 26 20t34 14M30 0q-4 14 10 22" fill="none" stroke="#b9b0c4" stroke-width="2"/><path d="M0 0h60v60H0z" fill="none" stroke="#d6cfda"/>'],
  arena: ['Playa', 56, 40, caja(56,40,'#f6dca0') + '<path d="M6 10q8 5 16 0M30 28q8 5 16 0" fill="none" stroke="#d9b56a" stroke-width="2"/>' + estrella(42,10,6,'#ff8a6a')],
  estanque: ['Estanque koi', 90, 70, caja(90,70,'#4aa8c8') + '<path d="M8 14q10-8 20 0M50 56q10-8 20 0" fill="none" stroke="#bfeaff" stroke-width="2"/><path d="M30 38q12-12 26 0-12 12-26 0zM56 38l9-7v14z" fill="#ff8a3a"/><circle cx="36" cy="35" r="2" fill="#2a1a0e"/><circle cx="74" cy="16" r="9" fill="#6ab85a"/>'],
  moqueta: ['Alfombra roja', 30, 30, caja(30,30,'#a8243a') + '<path d="M15 4l11 11-11 11L4 15z" fill="none" stroke="#ffd45e" stroke-width="2"/>'],
  hojas: ['Otoño', 56, 56, caja(56,56,'#8a5a36') + momiji(14,16,1.1,'#ff7a3a') + momiji(40,40,1.2,'#e0b02a') + momiji(46,12,.7,'#c8381c')],
  cosmos: ['Cosmos', 50, 50, caja(50,50,'#241a52') + estrella(14,14,8,'#ffe27a') + estrella(38,36,5,'#9fe4ff') + '<circle cx="40" cy="10" r="2" fill="#fff"/><circle cx="10" cy="40" r="2" fill="#fff"/>'],
  mosaico: ['Mosaico', 40, 40, caja(40,40,'#ffd45e') + '<path d="M0 0h20v20H0z" fill="#4fb8c8"/><path d="M20 20h20v20H20z" fill="#e8604a"/><path d="M10 0l10 10-10 10L0 10zM30 20l10 10-10 10-10-10z" fill="#fff6e6"/>'],
  nieve: ['Nieve', 44, 44, caja(44,44,'#eaf6ff') + '<path d="M12 6v14M5 13h14M7 8l10 10M17 8L7 18M32 26v12M26 32h12" stroke="#9fc8e8" stroke-width="2"/>'],
});
Object.assign(ALFOMBRAS, {
  koi: ['Koi', '<ellipse rx="92" ry="46" fill="#2f6f9f"/><path d="M-50 0q30-30 70 0-40 30-70 0zM20 0l34-20v40z" fill="#ff8a3a"/><circle cx="-30" cy="-4" r="5" fill="#2a1a0e"/>'],
  luna: ['Luna', '<ellipse rx="88" ry="44" fill="#2c2f5e"/><path d="M10-30a34 24 0 1 0 30 44 30 20 0 0 1-30-44z" fill="#ffe27a"/>' + estrella(-45,-8,10,'#fff')],
  estrella: ['Estrella', '<path d="M0-52L24-18 92-14 40 8 56 46 0 24-56 46-40 8-92-14-24-18z" fill="#ffd45e" stroke="#e5a420" stroke-width="5" stroke-linejoin="round"/>'],
  onigiri: ['Onigiri', '<path d="M0-48Q14-48 70 20Q84 44 50 46H-50Q-84 44-70 20Q-14-48 0-48z" fill="#fff6ee"/><path d="M-26 10h52v36h-52z" fill="#26382c"/>'],
});

const muestraDe = (tipo, id, def) => tipo === 'puerta'
  ? `<svg viewBox="314 100 96 166" width="1em" height="1em" style="vertical-align:middle">${def[1]}</svg>`
  : tipo === 'moqueta'
  ? `<svg viewBox="-100 -60 200 120" width="1em" height="1em" style="vertical-align:middle">${def[1] || '<path d="M-60-40L60 40M60-40L-60 40" stroke="#888" stroke-width="12"/>'}</svg>`
  : `<svg viewBox="0 0 60 60" width="1em" height="1em" style="vertical-align:middle"><defs>${pat('x-' + tipo + id, def[1], def[2], def[3])}</defs><rect width="60" height="60" rx="10" fill="url(#x-${tipo + id})"/></svg>`;
const GRUPOS = {pared: ['tapiz', PAREDES, 'Pared'], suelo: ['solado', SUELOS, 'Suelo'], alfombra: ['moqueta', ALFOMBRAS, 'Alfombra'], puerta: ['puerta', PUERTAS, 'Puerta']};
const RAROS = ['galaxia', 'atardecer', 'estanque', 'cosmos', 'koi', 'momiji'], DORADOS = ['arcoiris', 'estrella'];
Object.values(GRUPOS).forEach(([tipo, grupo, n]) => Object.entries(grupo).forEach(([id, def]) =>
  COSAS.push({id: `${tipo}-${id}`, ic: muestraDe(tipo, id, def), jp: `${n} ${def[0].toLowerCase()}`, tipo, r: DORADOS.includes(id) ? 2 : RAROS.includes(id) ? 1 : 0, f: null})));
DE_SERIE.forEach(id => S.tengo[id] = 1);

// premio de clase: algo para la casa que aún no tengas
function premioDeClase() {
  const libres = COSAS.filter(c => ['tapiz','solado','moqueta','puerta','mueble','pared'].includes(c.tipo) && !S.tengo[c.id] && sePremia(c));
  if (!libres.length) return;
  const c = azar(libres); S.tengo[c.id] = 1; guardar();
  setTimeout(() => {
    const v = el(`<button class="a" style="left:0;top:0;width:480px;height:480px;border:0;background:#15100af0;z-index:980;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff3da"><span class="chip">📖 Premio de clase</span><span style="font-size:150px;line-height:1;animation:bote .6s 3">${c.ic}</span><span style="font-size:22px">${c.jp}</span><small>Toca para seguir</small></button>`);
    v.onclick = () => v.remove(); son([523, 659, 784, 1046]);
  }, 900);
}
const tareaClase = tarea;
tarea = id => { tareaClase(id); if (id === 'estudio') premioDeClase(); };

/* ============ el baño: esponja, sin burbujas ============ */
const ESPONJA = '<svg viewBox="0 0 90 70" width="90" height="70"><rect x="6" y="16" width="78" height="46" rx="18" fill="#ffd45e" stroke="#c8901a" stroke-width="3"/><rect x="6" y="46" width="78" height="16" rx="8" fill="#7fd08a" stroke="#3a8a4a" stroke-width="3"/><circle cx="20" cy="28" r="3" fill="#e5a420"/><circle cx="68" cy="26" r="4" fill="#e5a420"/><circle cx="56" cy="22" r="2" fill="#e5a420"/><circle cx="34" cy="35" r="4" fill="#2a1a0e"/><circle cx="56" cy="35" r="4" fill="#2a1a0e"/><path d="M40 39q5 6 10 0" fill="none" stroke="#2a1a0e" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="25" cy="40" rx="6" ry="3.5" fill="#ff8fab"/><ellipse cx="65" cy="40" rx="6" ry="3.5" fill="#ff8fab"/></svg>';
// una sola imagen para todas las pompas y un tope: en la Pi, un SVG con degradados por pompa la ahogaba
const POMPA = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="-32 -32 64 64"><circle r="29" fill="#9fe8ff" fill-opacity=".18" stroke="#cdefff" stroke-width="2.6"/><path d="M-21-5Q-18-20-3-22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>');
let pompas = 0;
function pompa(x, y, d) {
  if (pompas >= 8) return; pompas++;
  const b = el(`<img class="a" src="${POMPA}" width="${d}" height="${d}" style="left:${x - d / 2}px;top:${y - d / 2}px;pointer-events:none;z-index:890">`);
  const vx = Math.random() * 60 - 30, sube = 70 + Math.random() * 110;
  b.animate([{translate: '0 0', scale: .2, opacity: 1}, {translate: `${vx}px ${-sube}px`, scale: 1, opacity: 1, offset: .85}, {translate: `${vx}px ${-sube}px`, scale: 1.3, opacity: 0}], {duration: 1100 + Math.random() * 600, easing: 'ease-out'}).onfinish = () => { pompas--; b.remove(); };
}
// el cuarto de baño: azulejos, ventana, ducha, toalla y bañera de patas. Todo quieto: la Pi no tiene que repintarlo
const lienzo = d => `<svg class="a" width="480" height="480" viewBox="0 0 480 480" style="left:0;top:0;pointer-events:none">${d}</svg>`;
const frasco = (x, y, alto, col) => `<rect x="${x}" y="${y - alto}" width="18" height="${alto}" rx="6" fill="${col}" stroke="#7a4a22" stroke-width="2"/><rect x="${x + 5}" y="${y - alto - 7}" width="8" height="8" rx="2" fill="#7a4a22"/><rect x="${x + 3}" y="${y - alto * .65}" width="12" height="${alto * .35}" rx="3" fill="#fff6e6"/>`;
const BANIO_FONDO = lienzo(`<defs><pattern id="azulejo" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#bfe4ea"/><rect x="2" y="2" width="36" height="36" rx="4" fill="#d6f1f4"/></pattern></defs>
  <rect width="480" height="340" fill="url(#azulejo)"/>
  <rect y="262" width="480" height="22" fill="#4f93a8"/><path d="M0 273h480" stroke="#fff6e6" stroke-width="6" stroke-dasharray="14 12"/>
  <path d="M0 336h480v144H0z" fill="#e8c9a0"/>
  <path d="M0 376h480M0 424h480M240 336v144M150 336L96 480M330 336l54 144M60 336L-48 480M420 336l108 144" stroke="#c99f6e" stroke-width="3" fill="none"/>
  <rect y="330" width="480" height="10" fill="#7a4a22"/>
  <g transform="translate(66 100)"><rect width="92" height="82" rx="10" fill="#8fd0f0" stroke="#8a5a30" stroke-width="8"/><path d="M6 76L34 40l14 16 12-14 26 34z" fill="#6aae52"/><circle cx="66" cy="24" r="10" fill="#ffe27a"/><path d="M46 0v82M0 41h92" stroke="#8a5a30" stroke-width="4"/></g>
  <path d="M424 262V112q0-22-22-22h-26q-14 0-14 16" fill="none" stroke="#9aa8b4" stroke-width="9" stroke-linecap="round"/><path d="M340 124q2-20 22-20t22 20z" fill="#c4d0da" stroke="#7a8894" stroke-width="3"/>
  <path d="M348 134l-4 14M362 136v16M376 134l4 14" stroke="#6fc4ee" stroke-width="4" stroke-linecap="round"/>
  <path d="M24 196h74" stroke="#9aa8b4" stroke-width="7" stroke-linecap="round"/><path d="M34 194h54v70q-27 8-54 0z" fill="#ff8fab" stroke="#7a4a22" stroke-width="2.5"/><path d="M34 244q27 8 54 0" stroke="#fff6e6" stroke-width="6" fill="none"/>
  ${frasco(388, 222, 38, '#7fd08a')}${frasco(412, 222, 48, '#ffc93c')}${frasco(436, 222, 32, '#c07aff')}<rect x="378" y="222" width="86" height="10" rx="4" fill="#a8723c" stroke="#7a4a22" stroke-width="2"/>`);
const BANIO_TINA = lienzo(`<path d="M118 404q-26 6-22 30h26q0-16 16-22zM362 404q26 6 22 30h-26q0-16-16-22z" fill="#f3b93c" stroke="#7a4a22" stroke-width="3"/>
  <path d="M82 296h316q0 118-82 122H164q-82-4-82-122z" fill="#fff" stroke="#7a4a22" stroke-width="4"/>
  <path d="M96 330q10 70 76 76h136q40-4 60-34-22 26-66 28H184q-72-2-88-70z" fill="#dbe9f2"/>
  <g fill="#fff" stroke="#bfe0ee" stroke-width="2">${[[108,288,17],[134,280,21],[166,290,16],[194,284,13],[290,286,14],[318,280,20],[350,290,17],[374,286,13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
  <rect x="68" y="290" width="344" height="20" rx="10" fill="#fff" stroke="#7a4a22" stroke-width="4"/>
  <g transform="translate(336 270)"><ellipse cx="16" cy="18" rx="22" ry="13" fill="#ffd45e" stroke="#c8901a" stroke-width="2.5"/><circle cx="2" cy="2" r="12" fill="#ffd45e" stroke="#c8901a" stroke-width="2.5"/><path d="M-9 3l-12 3 12 5z" fill="#ff8a3a"/><circle cx="-1" cy="-1" r="2.5" fill="#2a1a0e"/></g>
  <g transform="translate(34 -18)"><ellipse cx="62" cy="440" rx="44" ry="9" fill="#0002"/><path d="M26 400h72l-8 38H34z" fill="#d9a35e" stroke="#7a4a22" stroke-width="3"/><path d="M29 413h66M32 427h60" stroke="#7a4a22" stroke-width="4"/></g>`);
// frotar: roce de esponja (ruido filtrado, ida más aguda que vuelta) y de vez en cuando una pompa
let ruido, ida = false;
function frote() {
  if (hablando) return; // igual que son(): mientras Kaito escucha o habla no suena nada
  try {
    ac ||= new AudioContext(); ac.resume();
    if (!ruido) { ruido = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime, o = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), hz = (ida = !ida) ? 2600 : 1700;
    o.buffer = ruido; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(hz * .6, t); f.frequency.linearRampToValueAtTime(hz, t + .18);
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.25, t + .06); g.gain.exponentialRampToValueAtTime(.001, t + .19);
    o.connect(f).connect(g).connect(ac.destination); o.start(t);
    clearTimeout(calla); calla = setTimeout(() => ac.suspend(), 500);
    if (Math.random() < .3) { const p = ac.createOscillator(), v = ac.createGain(), hz2 = 350 + Math.random() * 300; p.frequency.setValueAtTime(hz2, t); p.frequency.exponentialRampToValueAtTime(hz2 * 2.5, t + .07); v.gain.setValueAtTime(.08, t); v.gain.exponentialRampToValueAtTime(.001, t + .08); p.connect(v).connect(ac.destination); p.start(t); p.stop(t + .09); }
  } catch {}
}
V.bano[1] = () => {
  cabecera('おふろ'); P.querySelector('h2').style.color = '#2f5f70';
  P.className = 'llena'; P.style.background = '#14303a';
  P.prepend(el(BANIO_FONDO));
  P.querySelector('.volver').onclick = () => ir('mascota');
  const yo = S.pet?.nace ? muneco(110, 105, 260, S.sucio ? 'sucio' : 'mimo') : null;
  el(BANIO_TINA);
  const m = S.sucio ? manchasEn([[120,160],[345,300],[270,130],[170,350],[110,260],[345,190]]).map((n, i) => ({n, v: 7, x: [120,345,270,170,110,345][i], y: [160,300,130,350,260,190][i]})) : [];
  const esp = el(`<div class="a" style="left:195px;top:396px;pointer-events:none;z-index:900;line-height:0">${ESPONJA}</div>`);
  aviso(m.length ? 'Pasa la esponja por las cacas' : '¡Ya está limpio!');
  let ult = 0, fin_ = false;
  const frota = (x, y) => {
    esp.style.left = x - 45 + 'px'; esp.style.top = y - 40 + 'px'; esp.style.rotate = Math.sin(performance.now() / 60) * 18 + 'deg';
    if (fin_ || performance.now() - ult < 200) return; ult = performance.now();
    const s = el(`<svg class="a" width="30" height="30" viewBox="-15 -15 30 30" style="left:${x - 45 + Math.random() * 60}px;top:${y - 45 + Math.random() * 60}px;pointer-events:none">${Math.random() < .5 ? estrella(0, 0, 13, '#fff6b0') : '<path d="M0-11Q8 2 7 5a7 7 0 01-14 0Q-8 2 0-11z" fill="#8fd8ff"/>'}</svg>`);
    s.animate([{translate: '0 0', opacity: 1, scale: 1}, {translate: `${Math.random() * 30 - 15}px 40px`, opacity: 0, scale: .4}], {duration: 600}).onfinish = () => s.remove();
    frote();
    pompa(x + Math.random() * 80 - 40, y + Math.random() * 40 - 20, 26 + Math.random() ** 2 * 56);
    m.forEach(k => { if (k.v > 0 && Math.hypot(x - k.x, y - k.y) < 55) { k.v--; k.n.style.opacity = k.v / 7; } });
    if (m.length && m.every(k => k.v <= 0)) {
      for (let i = 0; i < 6; i++) setTimeout(() => pompa(80 + Math.random() * 320, 240 + Math.random() * 170, 30 + Math.random() * 60), i * 70);
      fin_ = true; S.sucio = 0; S.limpio = Date.now(); N().banos = (N().banos || 0) + 1; cuida('limpio'); yo?.base('mimo'); yo?.pon('bano', 3000); gana(10, 4); bien(); aviso('ぴかぴか！ ✨ (¡Reluciente!)', 3000);
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, e = el(`<svg class="a" width="40" height="40" viewBox="-15 -15 30 30" style="left:220px;top:205px;pointer-events:none">${estrella(0, 0, 14, i % 2 ? '#fff' : '#ffd45e')}</svg>`); e.animate([{translate: '0 0', opacity: 1}, {translate: `${Math.cos(a) * (130 + i % 3 * 35)}px ${Math.sin(a) * (130 + i % 3 * 35)}px`, opacity: 0}], {duration: 1100, easing: 'ease-out'}).onfinish = () => e.remove(); }
    }
  };
  dedo(P, frota, frota);
};
V.bano[2] = 'Arrastra la esponja por las cacas hasta que desaparezcan.';

/* ============ el gachapón ============ */
const RAREZA = [['ふつう', 'Común', '#4fb8e8', '★'], ['レア', 'Raro', '#c07aff', '★★'], ['きんいろ', 'Dorado', '#ffc93c', '★★★']];
const bola = (x, y, r, col, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g})"><circle r="${r}" fill="#fff3da"/><path d="M${-r} 0a${r} ${r} 0 01${2 * r} 0z" fill="${col}"/><rect x="${-r}" y="-2" width="${2 * r}" height="4" fill="#0002"/><circle cx="${-r * .35}" cy="${-r * .5}" r="${r * .2}" fill="#fff" opacity=".8"/></g>`;
const BOLAS = [[190,226,'#e8604a',20],[228,232,'#4fb8e8',-30],[266,228,'#ffc93c',45],[298,214,'#c07aff',10],[174,196,'#7fd08a',-50],[209,202,'#ff8fab',70],[248,200,'#4fb8e8',160],[283,188,'#e8604a',-15],[194,170,'#ffc93c',120],[232,170,'#7fd08a',30],[266,164,'#ff8fab',-70],[216,140,'#c07aff',-25],[254,136,'#ffc93c',60]];
let conFicha = false; // la tirada en curso se paga con ficha
function tirada(minimo = 0) {
  S.pity = (S.pity ?? 0) + 1;
  const dorada = S.dorada > 0 || S.pity >= 10, k = Math.random(), r = dorada || k < .07 ? 2 : k < .3 || minimo ? 1 : 0;
  if (S.dorada > 0) S.dorada--;
  if (r === 2) S.pity = 0;
  const premio = azar(COSAS.filter(c => c.r === r && sePremia(c))), rep = !!S.tengo[premio.id];
  if (rep) S.rep++;
  S.tengo[premio.id] = 1; guardar();
  return {premio, r, rep, col: azar(['#e8604a', '#4fb8e8', '#7fd08a', '#ff8fab'])}; // el color no dice nada: la rareza sale al tocar
}
const confeti = (n, cols) => { for (let i = 0; i < n; i++) { const e = el(`<div class="a" style="left:236px;top:200px;width:${6 + i % 3 * 3}px;height:${10 + i % 4 * 2}px;background:${cols[i % cols.length]};z-index:970;pointer-events:none"></div>`), a = Math.random() * 6.28, d = 80 + Math.random() * 190; e.animate([{translate: '0 0', rotate: '0deg'}, {translate: `${Math.cos(a) * d}px ${Math.sin(a) * d - 60}px`, rotate: `${Math.random() * 720}deg`, offset: .6}, {translate: `${Math.cos(a) * d * 1.1}px ${Math.sin(a) * d + 140}px`, rotate: `${Math.random() * 900}deg`, opacity: 0}], {duration: 1700 + Math.random() * 600, easing: 'ease-out', fill: 'forwards'}).onfinish = () => e.remove(); } };
const rayosDe = col => `<svg class="a" width="480" height="480" viewBox="-240 -240 480 480" style="left:0;top:0;pointer-events:none"><g>${[...Array(14)].map((_, i) => `<path d="M0 0L-34 -340H34Z" fill="${col}" opacity=".22" transform="rotate(${i * 360 / 14})"/>`).join('')}<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/></g><circle r="110" fill="${col}" opacity=".25"/></svg>`;

// ×5: si las cuatro primeras salen comunes, la quinta es rara como poco
function cinco() {
  const lista = [], doradas = S.dorada;
  S.dorada = 0; // las doradas son vueltas gratis de la manivela: pagando no se gastan
  for (let i = 0; i < 5; i++) lista.push(tirada(i === 4 && !lista.some(p => p.r) ? 1 : 0));
  S.dorada = doradas; guardar();
  return lista;
}

// la cápsula grande: tres golpes, y el color va delatando lo que hay dentro
function abre(lista, i = 0) {
  const {premio, r, rep, col} = lista[i], v = el('<div class="a" style="left:0;top:0;width:480px;height:480px;background:#120c07;z-index:960;overflow:hidden"></div>');
  const luz = el('<div class="a" style="left:0;top:0;width:480px;height:480px;pointer-events:none"></div>', v);
  const c = el(`<button class="a" style="left:140px;top:130px;width:200px;height:200px;padding:0;border:0;background:none;line-height:0"><svg viewBox="-52 -52 104 104" width="200" height="200">${bola(0, 0, 48, col)}</svg></button>`, v);
  const pista = el('<div class="c" style="top:372px"><span class="chip">¡Tócala 3 veces!</span></div>', v);
  c.animate([{translate: '0 -360px'}, {translate: '0 20px', offset: .6}, {translate: '0 -34px', offset: .8}, {translate: '0 0'}], {duration: 700});
  let golpes = 0;
  c.onclick = () => {
    golpes++;
    const nivel = Math.min(r, golpes - 1), tono = nivel ? RAREZA[nivel][2] : col;
    luz.innerHTML = rayosDe(tono);
    c.querySelector('path').setAttribute('fill', tono);
    c.animate([{rotate: '0deg', scale: 1}, {rotate: `${-14 * golpes}deg`, scale: 1 + golpes * .08}, {rotate: `${14 * golpes}deg`}, {rotate: '0deg', scale: 1}], {duration: 360});
    son([300 + golpes * 160, 420 + golpes * 160], 'square'); navigator.vibrate?.(40 * golpes);
    if (golpes < 3) return;
    c.onclick = null;
    setTimeout(() => {
      c.remove(); pista.remove();
      const f = el('<div class="a" style="left:0;top:0;width:480px;height:480px;background:#fff;transition:opacity .8s;pointer-events:none"></div>', v);
      requestAnimationFrame(() => requestAnimationFrame(() => f.style.opacity = 0));
      luz.innerHTML = rayosDe(RAREZA[r][2]);
      const item = el(`<div class="c" style="top:112px;font-size:170px;line-height:1">${premio.ic}</div>`, v);
      item.animate([{scale: .1, rotate: '-180deg'}, {scale: 1.25, rotate: '10deg', offset: .7}, {scale: 1, rotate: '0deg'}], {duration: 650});
      el(`<div class="c" style="top:60px;font-size:38px;color:${RAREZA[r][2]};letter-spacing:6px">${RAREZA[r][3]}</div>`, v);
      el(`<div class="c" style="top:300px;font-size:26px">${premio.jp}</div>`, v);
      el(`<div class="c" style="top:340px"><span class="chip">${RAREZA[r][0]} · ${RAREZA[r][1]} · ${rep ? 'repetido, +1 ficha' : '¡NUEVO!'}</span></div>`, v);
      confeti(r === 2 ? 90 : r ? 50 : 24, r === 2 ? ['#ffd45e','#fff3da','#ffb02a'] : ['#ff8fab','#4fb8e8','#ffd45e','#7fd08a','#c07aff']);
      son(r === 2 ? [523,659,784,1046,784,1046,1318] : r ? [523,659,784,1046] : [660,880]);
      const sig = el(`<button class="big" style="position:absolute;left:130px;top:392px;width:220px;white-space:nowrap">${i + 1 < lista.length ? `Siguiente (${i + 1}/${lista.length})` : 'Seguir'}</button>`, v);
      sig.onclick = () => i + 1 < lista.length ? (v.remove(), abre(lista, i + 1)) : lista.length > 1 ? (v.remove(), resumen(lista)) : ir('gacha');
    }, 420);
  };
}
function resumen(lista) {
  const v = el('<div class="a" style="left:0;top:0;width:480px;height:480px;background:#120c07;z-index:960"></div>');
  el('<div class="c" style="top:70px;font-size:26px">けっか</div>', v);
  const r = el('<div class="a" style="left:80px;top:130px;width:320px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center"></div>', v);
  lista.forEach(p => el(`<div class="it" style="width:96px;height:96px;font-size:68px;line-height:1;box-shadow:0 0 0 3px ${RAREZA[p.r][2]}">${p.premio.ic}</div>`, r));
  el('<button class="big" style="position:absolute;left:150px;top:370px;width:180px">Seguir</button>', v).onclick = () => ir('gacha');
}

V.gacha = ['Gachapón', () => {
  // las tiradas del día: dos fichas la primera vez que se entra, y se avisa solo entonces
  const hoy = new Date().toDateString(), regalo = S.gratisDia !== hoy;
  if (regalo) { S.gratisDia = hoy; S.rep += 2; guardar(); }
  cabecera('ガチャガチャ');
  P.style.background = 'radial-gradient(circle at 50% 40%,#5a1c3a,#1a0c18 70%)';
  const luces = [...Array(24)].map((_, i) => { const a = i / 24 * 6.28; return `<circle cx="${240 + Math.cos(a) * 222}" cy="${240 + Math.sin(a) * 222}" r="5" fill="${i % 2 ? '#ffd45e' : '#ff8fab'}"><animate attributeName="opacity" values="1;.2;1" dur="1s" begin="${i % 2 * .5}s" repeatCount="indefinite"/></circle>`; }).join('');
  el(`<svg class="a" width="480" height="480" style="left:0;top:0;pointer-events:none">${luces}
    <path d="M148 262V190a92 92 0 01184 0v72z" fill="#bfe6ff22" stroke="#e8f6ff" stroke-width="5"/>
    <g id="bolas">${BOLAS.map(([x, y, col, g]) => bola(x, y, 20, col, g)).join('')}</g>
    <path d="M168 190a72 72 0 0150-66" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/>
    <rect x="206" y="86" width="68" height="22" rx="10" fill="#ffc93c"/><path d="M130 258h220l-12 140a14 14 0 01-14 12H156a14 14 0 01-14-12z" fill="#e0342c"/><rect x="124" y="250" width="232" height="22" rx="11" fill="#ffc93c"/>
    <rect x="156" y="286" width="46" height="62" rx="8" fill="#8f1420"/><rect x="175" y="294" width="8" height="30" rx="4" fill="#1a0c18"/><text x="179" y="341" font-size="13" fill="#ffd45e" text-anchor="middle">100¥</text>
    <path d="M282 346h56v40a8 8 0 01-8 8h-40a8 8 0 01-8-8z" fill="#3a0a10"/></svg>`);
  el(`<div class="c" style="top:56px;pointer-events:none"><span class="chip" style="font-size:13px">💴 <b id="yen">${S.yen}</b> ¥ · 🎟️ <b id="fichas">${S.rep}</b> · ★★★ ${10 - (S.pity ?? 0)}${S.dorada ? ' · 🌟 dorada' : ''}</span></div>`);
  const man = el('<div class="a" style="left:208px;top:284px;width:68px;height:68px;border-radius:50%;background:#fff3da;border:5px solid #ffc93c"><div style="position:absolute;left:22px;top:2px;width:14px;height:54px;border-radius:7px;background:#aa8d5f"></div></div>');
  // cada bola va por su cuenta: gravedad, paredes de la cúpula y choques entre ellas
  const bolas = BOLAS.map(([x, y, , g], i) => ({n: P.querySelector('#bolas').children[i], x, y, g, vx: 0, vy: 0}));
  let quieto = 0, edad = 0;
  const empuja = f => { quieto = edad = 0; bolas.forEach(b => { const abajoDelTodo = b.y > 205 ? 1 : .35; b.vx += (Math.random() - .5) * f * 2 * abajoDelTodo; b.vy -= Math.random() * f * 1.6 * abajoDelTodo; }); };
  const paso = (pinta = true) => {
    edad++;
    for (const b of bolas) { b.vy += .55; b.vx *= .98; b.vy *= .98; b.x += b.vx; b.y += b.vy; }
    for (let i = 0; i < bolas.length; i++) for (let j = i + 1; j < bolas.length; j++) {
      const p = bolas[i], q = bolas[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (d >= 37) continue;
      const nx = dx / d, ny = dy / d, s = (37 - d) / 2, vn = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      p.x -= nx * s; p.y -= ny * s; q.x += nx * s; q.y += ny * s;
      if (vn < 0) { const k = vn * .7; p.vx += nx * k; p.vy += ny * k; q.vx -= nx * k; q.vy -= ny * k; }
    }
    let rapida = 0;
    for (const b of bolas) {
      if (b.y > 230) { b.y = 230; b.vy *= -.35; b.vx *= .9; }
      if (b.x < 171 || b.x > 309) { b.x = Math.max(171, Math.min(309, b.x)); b.vx *= -.5; }
      const dx = b.x - 240, dy = b.y - 190, d = Math.hypot(dx, dy);
      if (dy < 0 && d > 69) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = 240 + nx * 69; b.y = 190 + ny * 69; if (vn > 0) { b.vx -= 1.5 * vn * nx; b.vy -= 1.5 * vn * ny; } }
      b.g += b.vx * 2.8; rapida = Math.max(rapida, Math.abs(b.vx) + Math.abs(b.vy));
      if (pinta) b.n.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.g.toFixed(0)})`);
    }
    quieto = rapida < 1.2 ? quieto + 1 : 0;
  };
  // antes de enseñarlas ya están asentadas: no se mueven hasta que se toca la manivela
  for (let i = 0; i < 240; i++) paso(false);
  quieto = 99;
  bolas.forEach(b => { b.vx = b.vy = 0; b.n.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.g.toFixed(0)})`); });
  // dormidas no gastan; el tope de edad evita que se queden temblando
  bucle(dt => { for (let i = Math.min(3, Math.round(dt / 16.7) || 1); i && quieto < 25 && edad < 130; i--) paso(); });
  let ang, giro = 0, total = 0, ocupado = false, negado = false;
  const a = (x, y) => Math.atan2(y - 318, x - 242) * 180 / Math.PI;
  function paga(n, precio) {
    if (ocupado) return false;
    conFicha = n === 1 && !S.dorada && S.rep > 0;
    const gratis = conFicha || (n === 1 && S.dorada > 0);
    if (!gratis && S.yen < precio) { aviso('No te llega: ' + precio + ' ¥'); mal(); return false; }
    ocupado = true;
    if (conFicha) { S.rep--; guardar(); $('#fichas').textContent = S.rep; aviso('🎟️ Tirada con ficha', 1500); }
    else if (!gratis) { S.yen -= precio; $('#yen').textContent = S.yen; gasta(precio, $('#yen'), [179, 305]); }
    const m = el('<div class="a" style="left:164px;top:230px;width:30px;height:30px;border-radius:50%;background:#ffd45e;border:3px solid #c8901a;z-index:5"></div>');
    m.animate([{translate: '0 -60px'}, {translate: '0 70px', scale: .4}], {duration: 420}).onfinish = () => m.remove(); son([1568, 2093]);
    return true;
  }
  function suelta(lista) {
    for (let i = 0; i < 8; i++) setTimeout(() => { empuja(7); son([160 + i * 25], 'square'); }, i * 130);
    luego(() => {
      const c = el(`<svg class="a" width="50" height="50" viewBox="-22 -22 44 44" style="left:285px;top:345px;z-index:6">${bola(0, 0, 20, lista[0].col)}</svg>`);
      c.animate([{translate: '0 -40px'}, {translate: '0 14px'}, {translate: '0 0'}, {translate: '0 8px'}], {duration: 500, fill: 'forwards'}); pop();

      luego(() => abre(lista), 800);
    }, 1100);
  }
  dedo(man, (x, y) => { ang = a(x, y); negado = false; }, (x, y) => {
    if (negado || (ocupado && total === 0)) return; // sin monedas se avisa una vez por intento
    let n = a(x, y), d = ((n - ang + 540) % 360) - 180; ang = n;
    if (d <= 0) return;
    if (total === 0 && !paga(1, 100)) { negado = true; return; }
    giro += d; total += d; man.style.rotate = giro + 'deg';
    empuja(d / 9);
    // trinquete: un clac y un tope cada octavo de vuelta
    if (total % 45 < d) { son([190 + total / 2], 'square'); navigator.vibrate?.(15); empuja(3); }
    if (total >= 360) { total = 0; negado = true; suelta([tirada()]); }
  });
  const abajo = 'top:414px;bottom:auto;width:112px;height:36px;padding:0;font-size:15px;white-space:nowrap;z-index:2'; // juntos y dentro del círculo
  boton('×5 · 450 ¥', `left:184px;${abajo};background:#ffc93c;color:#3a2a10;font-weight:bold`, () => { if (paga(5, 450)) suelta(cinco()); });
  if (regalo) aviso('🎁 Hoy tienes dos tiradas gratis: +2 fichas', 2600); else if (S.dorada) aviso('🌟 ¡Tirada dorada!', 1800); else if (S.rep) aviso('🎟️ Tienes ficha: la manivela sale gratis', 2200);
}, 'Gira la manivela (100 ¥, o gratis: hay dos fichas al día y las de repetidos) o pulsa ×5 (trae al menos una rara). Toca la cápsula 3 veces: si brilla en morado es rara; en oro, dorada. Cada 10 tiradas hay una dorada segura.'];

