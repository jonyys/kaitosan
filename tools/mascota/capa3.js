/* ============ la cría ============ */
const PETS = %PETS%, RIG = %RIG%, BEBES = %BEBES%;
// dos olas que se cruzan, delante del alevín
const ola = (y, c, o, cls) => `<path class="${cls}" d="M-22 ${y}q11 -9 22 0${' t22 0'.repeat(7)}v${132 - y}h-176Z" fill="${c}" opacity="${o}"/>`;
const AGUA = `<clipPath id="estanque"><ellipse cx="64" cy="112" rx="62" ry="22"/></clipPath><g clip-path="url(#estanque)">${ola(108, '#8fd8ff', .6, 'ola')}${ola(115, '#3a93e0', .75, 'ola al-reves')}</g>`;
// el bebé es el adulto normal en pequeño y cabezón (salvo los que tienen el suyo)
const piezasDe = (f, bebe, i) => (bebe && BEBES[f]) || RIG[f][bebe ? 0 : i];
const cabezon = d => `<g transform="translate(64 86) scale(1.18) translate(-64 -86)">${d}</g>`;
const pequeno = (r, d) => `<g transform="translate(64 120) scale(.76) translate(-64 -120)">${d}</g>${r.tipo === 'pez' ? AGUA : ''}`;
const halo = i => i ? `<circle cx="64" cy="76" r="76" fill="url(#m-a-${i === 2 ? 'oro' : 'azul'})"/>` : '';
Object.entries(PETS).forEach(([f, d]) => [1, 2, 3, 4].forEach(n => {
  const bebe = n === 1, r = piezasDe(f, bebe, n - 2);
  const cuerpo = `<ellipse cx="64" cy="121" rx="38" ry="6" fill="#0006"/>` + r.cola + r.pi + r.pd + r.torso + r.bi + (bebe ? cabezon(r.cabeza) : r.cabeza) + r.bd;
  d.f[n] = bebe ? pequeno(r, cuerpo) : halo(n - 2) + cuerpo;
}));
document.body.insertAdjacentHTML('beforeend', %MDEFS%);
MENU.mascota = `<svg viewBox="-4 6 136 118" width="1em" height="1em">${PETS.A.f[1]}</svg>`;
// lo que pide cada familia para su forma épica, además de 8 días perfectos de 10
const PIDE = {
  A: ['el sello de Fushimi Inari (gastar 1.000 ¥)', () => S.goshuin?.some(g => g.i === 4)],
  B: ['estudiar 9 de los 10 días', m => m.estudio >= 9],
  C: ['ver los fuegos artificiales', m => m.visto.hanabi],
  D: ['salir a pasear 3 veces', m => (m.paseos || 0) >= 3],
  E: ['sacar un omikuji', m => m.visto.omikuji],
  K: ['acariciarle 7 veces', m => m.mimos >= 7],
  M: ['que domine el baile', m => (m.trucos?.baila || 0) >= 100],
};
// dibujos propios (48x48) de la pantalla de la mascota
const ICO = {
comida:'<path d="M24 5c3 0 5 2 7 5l12 21c3 6 0 11-7 11H12c-7 0-10-5-7-11L17 10c2-3 4-5 7-5z" fill="#fffaf0"/><rect x="16" y="28" width="16" height="14" rx="2" fill="#2f4a3a"/><circle cx="18" cy="22" r="2" fill="#4a2c1a"/><circle cx="30" cy="22" r="2" fill="#4a2c1a"/><path d="M21 24q3 3 6 0" stroke="#4a2c1a" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="14" cy="25" r="2.4" fill="#f4a6a0"/><circle cx="34" cy="25" r="2.4" fill="#f4a6a0"/>',
limpio:'<circle cx="15" cy="12" r="6" fill="#bfe4f2"/><circle cx="27" cy="9" r="4" fill="#bfe4f2"/><circle cx="31" cy="18" r="7" fill="#d8f0fa"/><circle cx="13" cy="10" r="2" fill="#fff"/><rect x="4" y="22" width="40" height="6" rx="3" fill="#e3b266"/><path d="M7 28h34l-3 11c-1 3-3 4-6 4H16c-3 0-5-1-6-4z" fill="#b98536"/><path d="M17 28v15M31 28v15" stroke="#8a5a1e" stroke-width="2"/>',
juego:'<circle cx="24" cy="25" r="18" fill="#fffaf0"/><path d="M24 7c-9 5-12 12-12 18s3 13 12 18c-6-6-7-12-7-18s1-12 7-18z" fill="#d9583f"/><path d="M24 7c9 5 12 12 12 18s-3 13-12 18c6-6 7-12 7-18s-1-12-7-18z" fill="#3f86a8"/><path d="M24 7c-3 6-3 30 0 36 3-6 3-30 0-36z" fill="#f2c24e"/><circle cx="24" cy="8" r="3.5" fill="#aa8d5f"/>',
estudio:'<path d="M5 11c7-3 13-2 19 2 6-4 12-5 19-2v28c-7-3-13-2-19 2-6-4-12-5-19-2z" fill="#d9583f"/><path d="M8 13c6-2 11-1 15 2v22c-5-3-10-3-15-2zM40 13c-6-2-11-1-15 2v22c5-3 10-3 15-2z" fill="#fffaf0"/><path d="M12 19l7 1M12 24l7 1M29 20l7-1M29 25l7-1" stroke="#aa8d5f" stroke-width="2" stroke-linecap="round"/>',
album:'<rect x="9" y="6" width="30" height="36" rx="4" fill="#aa8d5f"/><rect x="14" y="6" width="3" height="36" fill="#8a6a3e"/><g fill="#fff3da"><circle cx="28" cy="19" r="4"/><circle cx="23" cy="23" r="4"/><circle cx="33" cy="23" r="4"/><circle cx="25" cy="29" r="4"/><circle cx="31" cy="29" r="4"/></g><circle cx="28" cy="25" r="3" fill="#d9583f"/>',
pata:'<g fill="#fff3da"><ellipse cx="11" cy="20" rx="5" ry="7"/><ellipse cx="19" cy="11" rx="5" ry="7"/><ellipse cx="30" cy="11" rx="5" ry="7"/><ellipse cx="38" cy="20" rx="5" ry="7"/><path d="M24 22c8 0 14 10 13 16-1 5-7 3-13 3s-12 2-13-3c-1-6 5-16 13-16z"/></g>'};
const ico = (k, t) => `<svg width="${t}" height="${t}" viewBox="0 0 48 48" style="pointer-events:none">${ICO[k]}</svg>`;
const flor = c => `<svg width="22" height="22" viewBox="-12 -12 24 24">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0C-7-4-6-11-2-11L0-9l2-2c4 0 5 7-2 11z" fill="${c}"/>`).join('')}<circle r="2.4" fill="#d9583f"/></svg>`;
const CUIDADOS = [['comida','🍙','Comer'],['bebida','🍵','Beber'],['limpio','🛁','Limpiar'],['juego','🎏','Jugar'],['truco','🎓','Truco'],['estudio','📖','Estudiar']];
ICO.bebida = '<path d="M10 16h24l-3 24c0 3-3 4-9 4s-9-1-9-4z" fill="#fffaf0"/><path d="M12 24h20l-2 15c-1 2-3 2-8 2s-7 0-8-2z" fill="#8fbf5a"/><path d="M34 20c8 0 8 12-1 13" fill="none" stroke="#fffaf0" stroke-width="3.5"/><path d="M17 11c-3-3 3-4 0-8M27 11c-3-3 3-4 0-8" fill="none" stroke="#fffaf0" stroke-width="2.5" stroke-linecap="round"/>';
ICO.farol = '<path d="M19 4h10v4H19z" fill="#c8861a"/><ellipse cx="24" cy="24" rx="14" ry="16" fill="#e0342c"/><path d="M24 8v32M16 11q-5 13 0 26M32 11q5 13 0 26" fill="none" stroke="#9c1f1a" stroke-width="1.6"/><ellipse cx="19" cy="17" rx="3" ry="5" fill="#ff8a6a" opacity=".7"/><path d="M18 38h12v4H18z" fill="#c8861a"/><path d="M24 42v4" stroke="#c8861a" stroke-width="2" stroke-linecap="round"/>';
ICO.huevo = '<path d="M24 4C33 4 40 19 40 29c0 9-7 15-16 15S8 38 8 29C8 19 15 4 24 4z" fill="#fff3da"/><circle cx="18" cy="30" r="3.2" fill="#f4a6b8"/><circle cx="30" cy="25" r="2.6" fill="#8fc46a"/><circle cx="27" cy="36" r="2.2" fill="#f6c063"/><path d="M15 17q3-8 9-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
ICO.truco = '<path d="M24 5l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd45e" stroke="#c8861a" stroke-width="2" stroke-linejoin="round"/>';
// la amistad: 1 punto por cuidado del día y 4 más si sale perfecto; y 3 más con cinco; cada 10, un nivel, y en los pares tirada dorada
const PREMIOS = {2: 'Te saluda cuando entras a verla', 3: 'Caprichos en la tienda: bogavante y matcha', 5: 'Trucos difíciles: rueda y baila', 8: 'Elige un cuarto juego al día', 10: 'La corona, que solo se consigue así'};
function premia(n) {
  if (!S.pet) return;
  const antes = nivel(); S.pet.amistad = amistad() + n;
  for (let L = antes + 1; L <= nivel(); L++) {
    const oro = L % 2 === 0; if (oro) S.dorada++; if (L === NIVEL_MAX) S.tengo['gx-coronita'] = 1;
    setTimeout(() => { bien(); aviso(`${ico('amistad', 22)} ¡Amistad nivel ${L}!${oro ? ' Tirada dorada' : ''}`, 3500); }, 4300); // después de lo que esté pasando
  }
}
const NUEVA = fam => ({fam, nace: false, toques: 0, dias: [], hoy: {}, estudio: 0, mimos: 0, visto: {}, forma: null, amistad: 0});
const etapa = m => !m.nace ? 0 : m.dias.length < 2 ? 1 : 2;
const dibujo = (fam, i, px) => `<svg viewBox="-18 -18 164 164" width="${px}" height="${px}" style="overflow:hidden;border-radius:50%">${PETS[fam].f[i]}</svg>`;
const forma = m => m.forma ?? etapa(m);
const salta = () => { const b = $('#bicho'); if (!b) return; b.animate([{translate: '0 0'}, {translate: '0 -22px'}, {translate: '0 0'}], {duration: 380, iterations: 2}); const [x, y] = [parseInt(b.style.left) + 30, parseInt(b.style.top)]; vuela('💗', x, y); };
// el bicho con el que conviven la cara y la casa
function bichito(px, x, y, f) {
  const m = S.pet, b = el(`<button class="a" id="bicho" style="left:${x}px;top:${y}px;width:${px}px;height:${px}px;padding:0;background:none;border:0;line-height:0">${m ? dibujo(m.fam, forma(m), px) : dibujo('A', 0, px)}</button>`);
  b.onclick = f; return b;
}
// cómo está ahora mismo: lo que se le ve hacer cuando nadie le toca
// de 23:00 a 8:00 sale dormida; es solo el dibujo, se puede hacer todo igual
const duerme = (h = new Date().getHours()) => noche || h >= 23 || h < 8;
const comoEsta = () => duerme() ? 'duerme' : S.sucio ? 'sucio' : TAMA.hambre < 30 ? 'hambre' : TAMA.sed < 30 ? 'sed' : S.antojo !== null ? 'antojo' : 'reposo';
const cuida = k => { const m = S.pet; if (!m || !m.nace || m.hoy[k]) return; m.hoy[k] = 1; if (k === 'estudio') m.estudio++; premia(1); guardar(); };

function destello() { const d = el('<div class="a" style="inset:0;background:#fff;z-index:990;pointer-events:none;transition:opacity 1.2s"></div>'); requestAnimationFrame(() => requestAnimationFrame(() => d.style.opacity = 0)); setTimeout(() => d.remove(), 1400); son([523, 659, 784, 1046, 1318]); }

function pasaDia() {
  const m = S.pet; if (!m) return;
  if (!m.nace) { m.nace = true; guardar(); return 'nace'; }
  if (!S.sucio) cuida('limpio'); // sin baño pero limpia al cerrar el día, también vale
  const hechos = CUIDADOS.filter(([k]) => m.hoy[k]).length;
  if (hechos >= CUIDADOS.length - 1) premia(hechos === CUIDADOS.length ? 4 : 3);
  m.hoy = {};
  if (m.forma !== null) return guardar(); // adulta: los cuidados y la amistad siguen cada día
  m.dias.push(hechos);
  let paso = m.dias.length === 2 ? 'crece' : null;
  if (m.dias.length >= 10) {
    const perfectos = m.dias.filter(n => n === 6).length, buenos = m.dias.filter(n => n >= 5).length;
    m.forma = perfectos >= 8 && (m.extra || PIDE[m.fam][1](m)) ? 4 : buenos >= 7 ? 3 : 2;
    (S.mascotas ||= {})[m.fam + m.forma] = 1; paso = 'adulto'; m.parte = true; // se va a Japón en cuanto la veas
  }
  guardar(); return paso;
}

V.huevos = ['Elegir huevo', () => {
  cabecera('たまご', S.pet ? 'mascota' : 'menu');
  const r = el('<div class="a" style="left:60px;top:106px;width:360px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center"></div>');
  Object.keys(PETS).forEach(f => el(`<button class="it" style="width:104px;height:112px;flex-direction:column;line-height:1">${dibujo(f, 0, 86)}<span style="font-size:11px">${PETS[f].n[2].replace('Zorro', 'Zorro').replace('Ciervo de Nara', 'Ciervo')}</span></button>`, r).onclick = () => { S.pet = NUEVA(f); guardar(); pop(); ir('mascota'); });
}, 'Elige un huevo. Cada familia tiene tres formas de adulto: normal, rara y épica.'];

V.coleccion = ['Mascotas conseguidas', () => {
  cabecera('ずかん', 'mascota');
  const r = el('<div class="a" style="left:105px;top:100px;width:270px;display:grid;grid-template-columns:repeat(3,1fr);gap:2px;justify-items:center"></div>');
  Object.keys(PETS).forEach(f => [2, 3, 4].forEach(i => {
    const si = S.mascotas?.[f + i];
    el(`<button class="it" style="width:62px;height:54px;padding:0;${i === 4 ? 'box-shadow:0 0 0 2px #ffcf4a' : ''}"><span style="display:block;line-height:0;${si ? '' : 'filter:brightness(0) invert(.35)'}">${dibujo(f, i, 52)}</span></button>`, r).onclick = () => aviso(si ? PETS[f].n[i] : i === 4 ? `★ Épica: 8 días perfectos de 10 y ${PIDE[f][0]}` : i === 3 ? 'Rara: cuídale bien 7 de los 10 días' : 'Normal: cuídale a ratos', 3200);
  }));
}, 'Las siluetas son las que faltan. Tócalas para saber cómo se consiguen.'];

V.mascota = ['Mi mascota', () => {
  const m = S.pet;
  if (!m) return ir('huevos');
  // su cuarto, de fondo (en una capa aparte: los muebles tienen su propio orden)
  V.cuarto[1](null, true);
  const sala = el('<div class="a escena" style="left:0;top:0;width:480px;height:480px;isolation:isolate;z-index:0"></div>');
  sala.append(...[...P.children].filter(n => n !== sala));
  // la escena se pinta ampliada (capa7): aquí van los tamaños antes del zoom
  const tam = m.nace ? 200 : 150, bicho = el(`<button class="a escena" id="bicho" style="left:${240 - tam / 2}px;top:${(m.nace ? 137 : 173)}px;width:${tam}px;height:${tam}px;padding:0;background:none;border:0;line-height:0">${m.nace ? '' : dibujo(m.fam, 0, tam)}</button>`);
  const yo = m.nace ? muneco(0, 0, tam, comoEsta()) : null;
  if (yo) { bicho.append(yo.n); bicho.pet = yo; }
  bicho.onclick = () => {
    if (!m.nace) {
      son([300 + ++m.toques * 120]); bicho.animate([{rotate: '0deg'}, {rotate: '-12deg'}, {rotate: '12deg'}, {rotate: '0deg'}], {duration: 450});
      if (m.toques >= 3) { m.nace = true; guardar(); setTimeout(() => { ir('mascota'); destello(); aviso('うまれた！ (¡Ha nacido!)', 2600); }, 480); }
      return;
    }
    m.mimos++; N().mimos++; guardar(); bien(); vuela('💗', 240, 160); yo.pon('mimo');
  };
  if (yo) {
    if (nivel() >= 2 && !duerme()) luego(() => yo.hace('saluda'), 400); // con amistad, te saluda al entrar
    cada(() => yo.base(comoEsta()), 2000);
    cada(() => yo.libre() && ['reposo', 'antojo'].includes(comoEsta()) && yo.hace(azar(['saluda', 'salta', 'mimo', 'contento'])), 9000);
  }
  if (!m.nace) el('<div class="c fijo" style="top:366px"><span class="chip">Toca el huevo 3 veces</span></div>');
}, 'Toca el huevo para que nazca. Cada día: comer, beber, baño, un juego, un truco y estudiar (los seis = día perfecto). El día 10 se hace adulto: normal, raro o épico.'];

// las pantallas que cuentan para las épicas
const irAntes = ir;
ir = (n, a) => { if (S.pet && ['hanabi','omikuji'].includes(n)) S.pet.visto[n] = 1; irAntes(n, a); };
const dado = window.demoDado, jugado = window.demoJugado;
window.demoDado = o => { cuida(o.cat === 'juego' ? 'juego' : 'comida'); dado?.(o); setTimeout(salta, 600); };
window.demoJugado = () => { cuida('juego'); jugado?.(); };
const tareaAntes = tarea;
tarea = id => { if (id === 'juego' || id === 'estudio') cuida(id); tareaAntes(id); };

addEventListener('message', ({data}) => {
  const c = data?.cmd;
  if (c !== 'dia' && c !== 'perfecto') return;
  if (!S.pet) return ir('huevos');
  if (c === 'perfecto' && S.pet.nace && S.pet.forma === null) {
    CUIDADOS.forEach(([k]) => cuida(k)); S.sucio = 0;
    const v = S.pet.visto; v.hanabi = v.omikuji = 1; S.pet.paseos = Math.max(S.pet.paseos || 0, 3); S.pet.mimos = Math.max(S.pet.mimos, 7); if (S.pet.fam === 'A' && !S.goshuin?.some(g => g.i === 4)) (S.goshuin ||= []).push({i: 4, f: hoy()});
  }
  const paso = pasaDia(); ir('mascota');
  if (paso) { destello(); aviso({nace: 'うまれた！ (¡Ha nacido!)', crece: '¡Ha crecido!', adulto: S.pet.forma === 4 ? '★ ¡FORMA ÉPICA! ★' : S.pet.forma === 3 ? '¡Forma rara!' : '¡Ya es adulto!'}[paso], 3200); }
});

