/* ============ el muñeco articulado: los trucos de verdad ============ */
const PIVOTE = {todo: [64, 96], cola: [82, 106], torso: [64, 100], pi: [50, 106], pd: [78, 106], bi: [52, 90], bd: [76, 90], cabeza: [64, 82]};
const suave = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

// postura: pieza → [x, y, giro, escalaX, escalaY]; lo que no sale está en reposo
const CERO = [0, 0, 0, 1, 1];
const POSTURAS = {
  de_pie: {},
  sentado: {torso: [0, 9, 0, 1.08, .94], cabeza: [0, 9, 0], bi: [4, 4, 4, 1, .9], bd: [-4, 4, -4, 1, .9], pi: [-9, 1, 62], pd: [9, 1, -62], cola: [0, 4, 24]},
  sorpresa: {cabeza: [0, 2, 14], bi: [0, 0, 8]},
};
const mezcla = (a, b, k) => { const o = {}; for (const p of Object.keys(PIVOTE)) { const x = a[p] || CERO, y = b[p] || CERO; o[p] = CERO.map((c, i) => (x[i] ?? c) + ((y[i] ?? c) - (x[i] ?? c)) * k); } return o; };
const con = (base, extra) => ({...base, ...extra});

// cada truco: duración y postura en función del avance (0 a 1)
const sube = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ANIMA = {
  sienta: [2400, t => { const k = suave(sube(t, 0, .22)) - suave(sube(t, .84, 1)); const p = mezcla({}, POSTURAS.sentado, k); p.cola[2] += Math.sin(t * 15) * 18 * k; p.cabeza[2] += Math.sin(t * 11) * 4 * k; return p; }],
  pata: [2600, t => {
    const s = suave(sube(t, 0, .18)) - suave(sube(t, .86, 1)), l = suave(sube(t, .2, .36)) - suave(sube(t, .78, .88)), meneo = t > .38 && t < .76 ? Math.sin((t - .38) * 20) * 6 : 0;
    const p = mezcla({}, POSTURAS.sentado, s);
    p.bd = mezcla({bd: p.bd}, {bd: [4, -8 + meneo, -106, 1.45, 1.1]}, l).bd; p.cabeza[2] -= 11 * l; p.cola[2] += Math.sin(t * 16) * 15; p.huellas = l; return p;
  }],
  salta: [1900, t => {
    const agacha = suave(sube(t, 0, .18)) - suave(sube(t, .18, .28)), aire = Math.sin(Math.PI * sube(t, .2, .72)), cae = Math.sin(Math.PI * sube(t, .72, .9));
    return {todo: [0, -48 * aire + 8 * (agacha + cae), 0, 1 + .12 * (agacha + cae), 1 - .18 * (agacha + cae) + .06 * aire], bi: [-2, -8 * aire, 140 * aire], bd: [2, -8 * aire, -140 * aire], pi: [-3 * aire, -7 * aire, 48 * aire], pd: [3 * aire, -7 * aire, -48 * aire], cola: [0, 0, 40 * aire], cabeza: [0, 3 * agacha - 4 * aire, 0]};
  }],
  gira: [2200, t => {
    const a = suave(sube(t, .05, .92)) * Math.PI * 4, c = Math.cos(a), salto = Math.abs(Math.sin(a)) * 12;
    return {todo: [Math.sin(a) * 16, -salto, 0, Math.sign(c || 1) * Math.max(.34, Math.abs(c)), 1], espalda: c < 0, cola: [0, 0, Math.sin(a) * 20], bi: [0, 0, 20], bd: [0, 0, -20]};
  }],
  rueda: [3200, t => {
    const tumba = suave(sube(t, 0, .16)) - suave(sube(t, .86, 1)), giro = suave(sube(t, .16, .4)) * 180 + suave(sube(t, .68, .86)) * 180, arriba = t > .4 && t < .68, k = Math.sin(t * 22);
    const x = -26 * suave(sube(t, .16, .4)) + 52 * suave(sube(t, .4, .68)) - 26 * suave(sube(t, .68, .86));
    const r = giro * Math.PI / 180; // gira sobre el centro del cuerpo, no sobre los pies
    return {todo: [x - 26 * Math.sin(r), 10 * tumba - 26 + 26 * Math.cos(r), giro, 1, 1], pi: [-6 * tumba, -4 * tumba, 55 * tumba + (arriba ? k * 22 : 0)], pd: [6 * tumba, -4 * tumba, -55 * tumba - (arriba ? k * 22 : 0)], bi: [0, 0, 60 * tumba + (arriba ? k * 30 : 0)], bd: [0, 0, -60 * tumba - (arriba ? k * 30 : 0)], cola: [0, 0, arriba ? k * 25 : 0], cabeza: [0, 4 * tumba, arriba ? k * 6 : 0]};
  }],
  baila: [3400, t => {
    const k = suave(sube(t, 0, .1)) - suave(sube(t, .9, 1)), f = t * Math.PI * 9, s = Math.sin(f), bote = Math.abs(Math.cos(f)) * 11;
    return {todo: [s * 22 * k, -bote * k, s * 9 * k], cabeza: [0, 0, -s * 15 * k], bi: [0, -6 * k, (115 + 40 * s) * k], bd: [0, -6 * k, (-115 + 40 * s) * k], pi: [-4 * k, s > 0 ? -12 * s * k : 0, 25 * k * Math.max(0, s)], pd: [4 * k, s < 0 ? 12 * s * k : 0, -25 * k * Math.max(0, -s)], cola: [0, 0, s * 30]};
  }],
  duda: [1500, t => { const k = suave(sube(t, 0, .3)) - suave(sube(t, .75, 1)); return {cabeza: [-3 * k, 3 * k, 19 * k], bi: [0, 0, 6 * k], cola: [0, 3 * k, 30 * k]}; }],
  saluda: [1700, t => {
    const l = suave(sube(t, 0, .2)) - suave(sube(t, .8, 1)), meneo = Math.sin(t * 18) * 20 * l;
    return {bd: [3 * l, -10 * l, -(128 + meneo) * l, 1 + .3 * l, 1], cabeza: [0, 0, -11 * l], cola: [0, 0, Math.sin(t * 12) * 18], todo: [0, -Math.abs(Math.sin(t * 9)) * 5 * l, 0]};
  }],
  come: [1400, t => { const m = Math.abs(Math.sin(t * Math.PI * 3)); return {cabeza: [0, 6 * m, 0, 1 + .05 * m, 1 - .06 * m], cola: [0, 0, Math.sin(t * 10) * 18], bi: [3, 0, -8], bd: [-3, 0, 8]}; }],
};

/* estados: [ms, ojos, postura(t), adornos]. Los adornos van en coordenadas del dibujo (128x128) */
const emo = (t, x, y, s, cls = '', d = 0) => `<text class="${cls}" x="${x}" y="${y}" font-size="${s}" text-anchor="middle" style="animation-delay:${d}s">${t}</text>`;
const nube = c => `<g class="late"><ellipse cx="128" cy="6" rx="26" ry="21" fill="#fff3da"/><circle cx="104" cy="28" r="5" fill="#fff3da"/><circle cx="96" cy="38" r="3" fill="#fff3da"/>${emo(c, 128, 15, 26)}</g>`;
const varios = (n, f) => [...Array(n)].map((_, i) => f(i)).join('');
const k01 = (t, a, b) => suave(sube(t, a, b));
const sentado = () => mezcla({}, POSTURAS.sentado, 1);
const ESTADOS = {
  reposo: [6000, '', t => { const mira = k01(t, .3, .38) - k01(t, .55, .63), bote = Math.sin(Math.PI * sube(t, .82, .92)); return {cabeza: [0, 0, 9 * mira], cola: [0, 0, 14 * Math.sin(t * 20) * mira], todo: [0, -7 * bote, 0, 1 - .02 * bote, 1 + .03 * bote]}; }, ''],
  mimo: [2400, 'feliz', t => { const s = Math.sin(t * Math.PI * 6); return {cabeza: [2 * s, 2, 9 * s], todo: [0, 0, 0, 1.03 + .02 * s, .97 - .02 * s], cola: [0, 0, 18 * Math.sin(t * 16)], bi: [0, 0, 14], bd: [0, 0, -14]}; }, varios(3, i => emo('💗', [4, 124, 96][i], 30 + i * 6, 20, 'sube', i * .5))],
  contento: [3400, 'feliz', ANIMA.baila[1], emo('🎵', 0, 40, 20, 'sube') + emo('🎶', 128, 30, 20, 'sube', .8)],
  come: [2000, 'feliz', t => { const m = Math.abs(Math.sin(t * Math.PI * 3)); return {cabeza: [0, 7 * m, 0, 1 + .05 * m, 1 - .07 * m], bi: [8, -4, -38], bd: [-8, -4, 38], cola: [0, 0, 15 * Math.sin(t * 14)]}; }, ''],
  bebe: [2200, 'dormido', t => { const m = .5 - .5 * Math.cos(t * Math.PI * 8); return {cabeza: [0, 8 + 4 * m, 0, 1.02, .97], torso: [0, 2, 0], cola: [0, 0, 10 * Math.sin(t * 20)]}; }, ''],
  bano: [2600, 'feliz', t => { const s = t > .65 ? Math.sin(t * 36) * 4 : Math.sin(t * Math.PI * 3); return {todo: [t > .65 ? s : 0, 0, 0], cabeza: [0, 0, s * 1.6], bi: [0, -4, 60 + 20 * Math.sin(t * 12)], bd: [0, -4, -60 - 20 * Math.sin(t * 12)]}; }, ''],
  sucio: [3200, 'medio', t => { const r = k01(t, .35, .45) - k01(t, .75, .85), s = Math.sin(t * 50) * r; return {cabeza: [0, 2, -13 * r + 2 * s], bd: [6 * r, -16 * r + 3 * s, -150 * r + 10 * s, 1, 1], cola: [0, 3, 20]}; }, [[40, 62, 9], [88, 92, 11], [52, 104, 7]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="#6a4a28" opacity=".75"/>`).join('') + emo('🪰', 14, 34, 16, 'zumba') + emo('🪰', 112, 20, 14, 'zumba', .7)],
  hambre: [3600, 'medio', t => { const g = t > .6 && t < .75 ? Math.sin(t * 70) * 1.4 : 0, po = sentado(); po.cabeza = [g, 12 + 2 * Math.sin(t * Math.PI * 2), -6]; po.torso[0] += g; po.bi = [10, 6, -34]; po.bd = [-10, 6, 34]; return po; }, nube('🍙')],
  sed: [1400, 'medio', t => { const s = Math.abs(Math.sin(t * Math.PI * 4)), po = sentado(); po.cabeza = [0, 8 + 3 * s, 4]; po.torso[3] += .03 * s; return po; }, nube('🥤') + emo('💦', 22, 36, 18, 'cae')],
  aburrido: [5000, 'medio', t => { const a = k01(t, .1, .25) - k01(t, .4, .55), b = k01(t, .55, .7) - k01(t, .85, .98), po = sentado(); po.cabeza = [-4 * a + 4 * b, 10, -16 * a + 16 * b]; po.cola = [0, 5, 40]; return po; }, emo('…', 124, 26, 28, 'late') + emo('💨', 108, 78, 16, 'sube', 1)],
  duerme: [4200, 'dormido', t => { const r = .5 - .5 * Math.cos(t * Math.PI * 2); return {torso: [0, 12 - r, 0, 1.18 + .02 * r, .8 + .04 * r], cabeza: [-6, 20 - 2 * r, 13], bi: [-6, 12, 52, 1, .85], bd: [6, 12, -52, 1, .85], pi: [-12, 2, 78], pd: [12, 2, -78], cola: [-4, 8, 52]}; }, emo('z', 108, 44, 15, 'sube') + emo('z', 118, 32, 20, 'sube', .6) + emo('Z', 128, 18, 26, 'sube', 1.2)],
};
for (const [id, ojos] of [['sienta', ''], ['pata', 'feliz'], ['salta', 'feliz'], ['gira', ''], ['rueda', 'feliz'], ['baila', 'feliz'], ['saluda', ''], ['duda', '']]) ESTADOS[id] = [ANIMA[id][0], ojos, ANIMA[id][1], id === 'duda' ? emo('❓', 122, 26, 24, 'late') : ''];
// despedida larga: la mano arriba todo el rato (dos saludos seguidos, sin volver a reposo entre uno y otro)
ESTADOS.despide = [3700, 'feliz', t => { const l = k01(t, 0, .08) - k01(t, .92, 1), m = Math.sin(t * Math.PI * 14) * 20 * l; return {bd: [3 * l, -10 * l, -(128 + m) * l, 1 + .3 * l, 1], cabeza: [0, 0, -11 * l], cola: [0, 0, Math.sin(t * 12) * 18], todo: [0, -Math.abs(Math.sin(t * 9)) * 5 * l, 0]}; }, ''];

// la mascota por piezas. `reposo` es lo que hace cuando no está haciendo otra cosa
function muneco(x, y, px, reposo = 'reposo') {
  const m = S.pet, bebe = m.forma === null && etapa(m) < 2, i = bebe ? 0 : Math.max(2, m.forma ?? 2) - 2, r = piezasDe(m.fam, bebe, i), tipo = r.tipo;
  const g = (id, d) => `<g data-p="${id}"><g transform="translate(${-PIVOTE[id][0]} ${-PIVOTE[id][1]})">${d}</g></g>`;
  const piel = `<ellipse data-p="sombra" cx="64" cy="121" rx="38" ry="6" fill="#0006"/><g data-p="todo"><g transform="translate(-64 -96)">${g('cola', r.cola)}${g('pi', r.pi)}${g('pd', r.pd)}${g('torso', r.torso)}${g('bi', r.bi)}${g('cabeza', `<g class="cara-m">${bebe ? cabezon(r.cabeza) : r.cabeza}</g><g class="nuca" style="display:none">${r.atras}</g>`)}${g('bd', r.bd)}</g></g>`;
  const b = el(`<svg class="a pet" width="${px}" height="${px}" viewBox="-36 -42 200 200" style="left:${x}px;top:${y}px;overflow:visible;pointer-events:none">${halo(i)}${bebe ? pequeno(r, piel) : piel}<g class="fx"></g></svg>`);
  const q = s => b.querySelector(s), piezas = Object.fromEntries(Object.keys(PIVOTE).map(id => [id, q(`[data-p="${id}"]`)])), adornos = q('.fx'), cara = q('.cara-m'), nuca = q('.nuca'), sombra = q('[data-p="sombra"]');
  let actual = null, t0 = 0, dura = 0, puesto = null, callado = false, ult = 0;
  const pinta = (po, ahora, id) => {
    const dorm = id === 'duerme', resp = Math.sin(ahora / 420);
    for (const parte of Object.keys(PIVOTE)) {
      let [tx = 0, ty = 0, rot = 0, sx = 1, sy = 1] = po[parte] || CERO;
      const brazo = parte === 'bi' || parte === 'bd';
      if (brazo && tipo === 'pez') { rot *= .2; sx = sy = 1; rot += Math.sin(ahora / 260) * (parte === 'bi' ? 14 : -14); } // las aletas no son brazos
      if (brazo && tipo === 'pinguino') { rot *= .3; ty *= .3; sx = sy = 1; }
      if (parte === 'todo' && tipo === 'pez') { ty += Math.sin(ahora / 600) * 3; rot += Math.sin(ahora / 480) * 3; }
      if (parte === 'todo' && tipo === 'volador' && !dorm && id !== 'bano') ty += -12 + Math.sin(ahora / 450) * 4; // flota
      if (parte === 'cola') rot += Math.sin(ahora / (dorm ? 700 : 260)) * (dorm ? 3 : 8);
      if (parte === 'cabeza') ty += resp * 1.4;
      if (parte === 'torso') sy += resp * .02;
      piezas[parte].setAttribute('transform', `translate(${PIVOTE[parte][0] + tx} ${PIVOTE[parte][1] + ty}) rotate(${rot}) scale(${sx} ${sy})`);
    }
    const espalda = !!po.espalda, caja = piezas.cola.parentNode;
    cara.style.display = espalda ? 'none' : ''; nuca.style.display = espalda ? '' : 'none';
    // de espaldas la cola queda por delante (la tabla y la ola de Kaito, siempre detrás)
    if (tipo !== 'persona' && espalda !== (caja.lastChild === piezas.cola)) espalda ? caja.append(piezas.cola) : caja.prepend(piezas.cola);
    b.querySelectorAll('.huellas').forEach((h, n) => h.setAttribute('opacity', n === 1 ? po.huellas || 0 : 0));
    sombra.setAttribute('rx', Math.max(16, (tipo === 'volador' ? 28 : 38) + (po.todo?.[1] || 0) * .35));
  };
  bucle((_, ahora) => {
    if (!b.isConnected || ahora - ult < 30) return; // a la Pi le basta con 30 por segundo
    ult = ahora;
    if (actual && ahora - t0 >= dura) actual = null;
    const id = actual || reposo, [ms, ojos, f, fx] = ESTADOS[id];
    if (id !== puesto) { puesto = id; b.classList.remove('feliz', 'medio', 'dormido'); if (ojos) b.classList.add(ojos); adornos.innerHTML = callado && actual ? '' : fx; }
    b.classList.toggle('parpadea', (!ojos || ojos === 'medio') && ahora % 3700 < 130);
    pinta(f(((actual ? ahora - t0 : ahora) / ms) % 1), ahora, id);
  });
  const juega = (id, ms, sinAdornos) => { actual = id; t0 = performance.now(); dura = ms || ESTADOS[id][0]; callado = !!sinAdornos; puesto = null; };
  const flota = (txt, x2, y2) => { const v = el(`<div class="a" style="left:${x2}px;top:${y2}px;font-size:34px;pointer-events:none;z-index:46">${txt}</div>`); v.animate([{translate: '0 0', opacity: 0}, {opacity: 1, offset: .2}, {translate: '0 -60px', opacity: 0}], {duration: 1300}).onfinish = () => v.remove(); };
  return {
    n: b,
    dura: id => ESTADOS[id][0],
    base(id) { reposo = id; },
    libre: () => !actual,
    pon: juega,
    hace(id) {
      juega(id); const cx = x + px / 2, cy = y + px * .75;
      if (id === 'baila') for (let n = 0; n < 8; n++) luego(() => flota(n % 2 ? '🎵' : '🎶', cx + (n % 2 ? 70 : -100), cy - 100), n * 360);
      // al caer levanta una nubecita de polvo a cada lado de los pies
      if (id === 'salta') luego(() => [-1, 1].forEach(lado => {
        const v = el(`<div class="a" style="left:${cx + lado * px * .2 - px * .13}px;top:${y + px * .72}px;line-height:0;opacity:0;pointer-events:none;z-index:46"><svg width="${px * .26}" height="${px * .14}" viewBox="0 0 52 28"><g fill="#fff3da"><circle cx="13" cy="19" r="9"/><circle cx="26" cy="13" r="12"/><circle cx="40" cy="19" r="8"/><circle cx="6" cy="24" r="4"/><circle cx="47" cy="24" r="4"/></g></svg></div>`);
        v.animate([{translate: '0 0', scale: .4, opacity: 0}, {opacity: .95, offset: .2}, {translate: `${lado * px * .1}px -6px`, scale: 1.2, opacity: 0}], {duration: 650, easing: 'ease-out'}).onfinish = () => v.remove();
      }), ANIMA.salta[0] * .72);
      if (id === 'sienta') luego(() => flota('✨', cx + 60, cy - 120), 600);
    },
    duda() { juega('duda'); },
    come() { juega('come'); },
  };
}

/* ---------- fondos dibujados: cada uno tiñe también ojos, cejas, boca y párpados (en la cara y en sensei) ---------- */
{
const svgF = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480">${c}</svg>`;
const cielo = (a, b) => `<linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect width="480" height="480" fill="url(#c)"/>`;
const puntos = (l, color) => l.map(([x, y, r, o = 1]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${o}"/>`).join('');
const flor = ([x, y, e, g]) => `<g transform="translate(${x} ${y}) scale(${e}) rotate(${g})">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0C-9-5-9-15-3-15L0-12l3-3c6 0 6 10-3 15z" fill="#f4a6b8"/>`).join('')}<circle r="3.2" fill="#d9583f"/></g>`;
const petalo = ([x, y, g, o]) => `<path transform="translate(${x} ${y}) rotate(${g})" d="M0 0C-6-3-5-11 0-12 5-11 6-3 0 0z" fill="#f4a6b8" opacity="${o}"/>`;

const DIBUJOS = {
  fuji: svgF(cielo('#070d20', '#243f6b')
    + puntos([[96, 92, 2], [140, 46, 1.4], [196, 70, 1.8], [292, 44, 1.4], [52, 190, 1.6], [430, 205, 1.8], [38, 262, 1.2], [446, 276, 1.4], [168, 30, 1], [318, 82, 1.1]], '#fff3da')
    + '<circle cx="318" cy="62" r="28" fill="#ffe9a8"/><circle cx="307" cy="55" r="25" fill="#0c1630"/>'
    + '<path d="M20 480L186 382q16-12 32-12h44q16 0 32 12l166 98z" fill="#31558a"/>'
    + '<path d="M186 382q16-12 32-12h44q16 0 32 12l26 15-24 14-18-12-20 17-22-16-24 15-20-17-26 6z" fill="#eef4fb"/>'
    + '<path d="M0 436q90-26 190 0t290-6v50H0z" fill="#132746"/>'),
  sakura: svgF(cielo('#2c1120', '#52263c')
    + '<g fill="none" stroke="#6b4030" stroke-linecap="round"><path d="M-6 128C40 120 66 96 92 62s42-40 80-42" stroke-width="12"/><path d="M62 98c4-22 0-36-10-50M120 40c18 6 34 4 50-6" stroke-width="6"/><path d="M486 176c-34-4-52-22-66-46s-26-34-52-40" stroke-width="10"/><path d="M432 148c-2 18-10 30-22 40" stroke-width="5"/></g>'
    + [[58, 62, 1.3, 10], [96, 58, 1.1, 40], [40, 112, 1.2, -20], [130, 30, 1.2, 0], [170, 22, .9, 30], [78, 96, .8, 60], [420, 130, 1.2, 15], [376, 92, 1, -30], [448, 170, 1.1, 50], [408, 188, .85, 0], [398, 112, .75, 25]].map(flor).join('')
    + [[150, 74, 40, .9], [52, 232, -60, .7], [436, 262, 80, .75], [74, 342, 20, .8], [400, 360, -35, .9], [128, 420, 70, .8], [214, 446, -20, .65], [300, 430, 45, .85], [352, 456, 110, .6]].map(petalo).join('')),
  mar: svgF(cielo('#08202c', '#175062')
    + '<circle cx="170" cy="66" r="30" fill="#d9583f"/>'
    + puntos([[330, 50, 1.6], [398, 110, 1.4], [52, 210, 1.2], [438, 214, 1.6]], '#fff3da')
    + '<path d="M0 398q40-34 80 0t80 0 80 0 80 0 80 0 80 0v82H0z" fill="#2f7f96"/>'
    + '<path d="M0 398q40-34 80 0t80 0 80 0 80 0 80 0 80 0" fill="none" stroke="#eaf6f8" stroke-width="5" stroke-linecap="round"/>'
    + '<path d="M34 404C20 340 70 300 112 316c30 12 34 48 8 56-20 6-34-14-20-26-30-4-38 30-18 54z" fill="#3f96ac"/>'
    + '<path d="M34 404C20 340 70 300 112 316c30 12 34 48 8 56" fill="none" stroke="#eaf6f8" stroke-width="6" stroke-linecap="round"/>'
    + puntos([[128, 308, 5], [142, 326, 3.5], [138, 296, 3], [104, 296, 3.5], [146, 350, 2.5]], '#eaf6f8')
    + '<path d="M0 432q48-30 96 0t96 0 96 0 96 0 96 0v48H0z" fill="#1d5d74"/>'
    + '<path d="M0 432q48-30 96 0t96 0 96 0 96 0 96 0" fill="none" stroke="#bfe4f2" stroke-width="4" stroke-linecap="round"/>'),
};
Object.entries(DIBUJOS).forEach(([k, v]) => FONDOS[k] = `url("data:image/svg+xml,${encodeURIComponent(v)}") left top / 480px 480px no-repeat ${{fuji: '#101c38', sakura: '#3c1a2c', mar: '#103a4a'}[k]}`);
}
const VARS_CARA = ['esclera', 'iris-claro', 'iris-oscuro', 'ceja-claro', 'ceja-oscuro', 'boca-claro', 'boca-oscuro', 'parpado', 'parpado-luz', 'parpado-piel', 'parpado-sombra', 'brillo', 'halo-color'];
const PALETAS = {
  fuji: ['#eef4ff', '#a9ccff', '#2f5a96', '#8fb0e6', '#4a6a9c', '#a9c8f5', '#4a6a9c', '#24385c', '#7f9fd4', '#3d567f', '#16223a', '130, 170, 240', '70, 110, 180'],
  sakura: ['#fff1f4', '#ffbccb', '#a0405e', '#ee9ab0', '#a34c68', '#f4a6b8', '#a85070', '#5c2a3c', '#c97f95', '#7d4256', '#3a1826', '240, 150, 180', '160, 60, 100'],
  mar: ['#effbfb', '#8fe2e4', '#1f6f80', '#8ccfd8', '#3f7d8c', '#9fe0e4', '#3a8090', '#1d4a56', '#6cb4be', '#2f6672', '#102c34', '110, 200, 215', '40, 130, 150'],
};
viste = (base => () => {
  base();
  const p = PALETAS[document.body.style.background ? S.puesto.fondo : null];
  VARS_CARA.forEach((v, i) => p ? document.documentElement.style.setProperty('--cara-' + v, p[i]) : document.documentElement.style.removeProperty('--cara-' + v));
})(viste);

/* ---------- pantalla limpia: solo la casa y la mascota. Todo lo demás, en un cajón que sube desde abajo ---------- */
const ZOOM = 1.3; // cuánto se amplía la casa para llenar la pantalla redonda
V.mascota[1] = (base => () => {
  base();
  if (pantalla !== 'mascota') return;
  const m = S.pet, escena = el(`<div class="a" style="left:0;top:0;width:480px;height:480px;pointer-events:none;transform-origin:0 0;transform:translate(240px,240px) scale(${ZOOM}) translate(-240px,-225px)"></div>`);
  escena.append(...[...P.children].filter(n => n.matches('.escena')));
  P.prepend(escena); // al fondo: los carteles quedan encima
  // lo que se pulsa para salir: la puerta dibujada en la pared
  const puerta = el('<button class="a" aria-label="Salir" style="left:326px;top:108px;width:66px;height:154px;padding:0;background:none;border-radius:0"></button>', escena);
  puerta.onclick = () => { pop(); ir('menu'); };
  const velo = el('<div class="a" style="left:-30px;top:-30px;width:540px;height:540px;background:#0006;z-index:25"></div>');
  const cajon = el('<div class="a cajon"><i style="position:absolute;left:218px;top:10px;width:44px;height:5px;border-radius:3px;background:#5a4020"></i></div>');
  const abre = si => { cajon.classList.toggle('abierto', si); velo.style.display = si ? '' : 'none'; };
  abre(false);
  velo.onclick = () => abre(false);
  const texto = (t, top, css = '') => el(`<div class="c" style="top:${top}px;${css}">${t}</div>`, cajon);
  // si algo le falta mucho, o se le antoja algo, lo dice en el sitio del nombre
  const falta = m.nace && [['hambre', '🍙', 'おなか すいた'], ['sed', '🍵', 'のどが かわいた']].filter(([k]) => TAMA[k] < 30).sort((p, q) => TAMA[p[0]] - TAMA[q[0]])[0];
  const dice = m.nace && S.antojo !== null ? `💭 ${CAT.find(k => k.id === S.antojo).jp} たべたい！` : falta ? `${falta[1]} ${falta[2]}…` : '';
  const adulta = m.forma !== null;
  if (adulta && m.nace) { cajon.style.top = '172px'; cajon.style.height = '348px'; } // sin flores, el cajón es más bajo
  // tocar el nombre lo cambia
  const rotulo = texto(`<button aria-label="Cambiar nombre" style="height:32px;padding:0 24px;background:none;font:inherit">${dice ? `<span class="chip">${dice}</span>` : m.nombre || (m.nace ? nombreDe(m) : 'たまご')}</button>`, 20, 'font-size:19px;font-weight:800;line-height:1.2');
  rotulo.firstElementChild.onclick = () => { pop(); ponNombre(m, () => ir('mascota')); };
  // una flor por día: rosa = perfecto, apagada = pasado sin completar, oscura = por llegar
  if (m.nace && !adulta) texto(Array.from({length: 10}, (_, i) => flor(m.dias[i] === 6 ? '#f4a6b8' : i < m.dias.length ? '#9a8670' : '#4a3c2c')).join(''), 50, 'display:flex;justify-content:center;gap:5px');
  const IR = {comida: ['comida', 'comida'], bebida: ['comida', 'bebida'], limpio: ['bano'], juego: ['juegos'], truco: ['juntos'], estudio: null};
  const NOMBRE = {comida: 'Comer', bebida: 'Beber', limpio: 'Bañar', juego: 'Jugar', truco: 'Actividades', estudio: 'Estudiar'};
  const BARRA = {comida: 'hambre', bebida: 'sed'}, VIDRIO = 'radial-gradient(circle at 50% 38%,rgba(255,255,255,.14),rgba(255,255,255,.03) 72%)';
  // todo en la misma cuadrícula de círculos con su nombre: los cuidados y, al final, decorar y el huevo
  const casillas = [];
  if (m.nace) ['comida', 'bebida', 'limpio', 'juego', 'estudio', 'truco'].forEach(k => { // «Actividades», la más larga, nunca en el borde de la pantalla redonda
    const si = m.hoy[k] || (k === 'limpio' && !S.sucio), v = BARRA[k] ? TAMA[BARRA[k]] : null;
    const anillo = v === null ? '' : `<svg width="60" height="60" viewBox="0 0 72 72" style="position:absolute;left:0;top:0;rotate:-90deg;pointer-events:none"><circle cx="36" cy="36" r="33" fill="none" stroke="#ffffff22" stroke-width="5"/><circle cx="36" cy="36" r="33" fill="none" stroke="${v < 30 ? '#d9583f' : '#f6c063'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${v * 2.073} 207.3"/></svg>`;
    casillas.push({nombre: NOMBRE[k], aria: NOMBRE[k] + (si ? ' (hecho)' : ''), dibujo: ico(k === 'truco' ? 'pata' : k, 38) + anillo, verde: si, aro: v === null,
      f: () => k === 'estudio' ? aviso(COMO_ESTUDIAR, 3500) : ir(...IR[k])});
  });
  casillas.push({nombre: 'Decorar', dibujo: ico('farol', 38), aro: true, f: () => { entraDeco = true; ir('cuarto', 'muebles'); }});
  if (adulta && !creciendo()) casillas.push({nombre: 'Huevo', aria: 'Nuevo huevo', dibujo: ico('huevo', 38), aro: true,
    f: () => pregunta(`¿Abrir un huevo nuevo?<br><small style="opacity:.75">${nombreDe(m)} volverá a Japón y podrás traerle cuando quieras</small>`, () => viajeAJapon(m))});
  const rejilla = el(`<div class="a" style="left:0;top:${adulta ? 66 : m.nace ? 80 : 70}px;width:480px;display:flex;flex-direction:column;align-items:center;row-gap:12px"></div>`, cajon);
  for (let n = 0; n < casillas.length; n += 4) {
    const fila_ = el('<div style="display:flex;gap:4px"></div>', rejilla);
    casillas.slice(n, n + 4).forEach(c => {
      const b = el(`<button style="width:92px;display:flex;flex-direction:column;align-items:center;gap:5px;padding:0;background:none;border-radius:20px"><span style="position:relative;box-sizing:border-box;width:60px;height:60px;border-radius:50%;display:grid;place-items:center;line-height:0;background:${c.verde ? '#5a8a4a' : VIDRIO};${c.aro ? `border:1.5px solid ${c.verde ? '#9fd08a' : 'var(--cristal-borde,#5a4020)'};` : ''}">${c.dibujo}</span><span style="font-size:14px;font-weight:700;line-height:1.2;white-space:nowrap">${c.nombre}</span></button>`, fila_);
      b.setAttribute('aria-label', c.aria || c.nombre);
      b.onclick = () => { pop(); c.f(); };
    });
  }

  // se abre tirando desde abajo y se cierra tirando hacia abajo (sigue al dedo)
  let ini = null, dy = 0;
  P.onpointerdown = e => { const [x, y] = xy(e); dy = 0; ini = cajon.classList.contains('abierto') ? (e.target.closest('.cajon') ? [x, y] : null) : (y > 340 ? [x, y] : null); };
  P.onpointermove = e => {
    if (!ini) return;
    const [x, y] = xy(e); dy = y - ini[1];
    if (!cajon.classList.contains('abierto')) { if (-dy > 50 && -dy > Math.abs(x - ini[0])) { ini = null; abre(true); pop(); } return; }
    if (dy > 8 && !cajon.classList.contains('tirando')) { cajon.classList.add('tirando'); try { cajon.setPointerCapture(e.pointerId); } catch {} }
    if (cajon.classList.contains('tirando')) cajon.style.translate = `0 ${Math.max(0, dy)}px`;
  };
  P.onpointerup = () => {
    if (cajon.classList.contains('tirando')) { cajon.classList.remove('tirando'); cajon.style.translate = ''; if (dy > 60) abre(false); }
    ini = null;
  };
})(V.mascota[1]);
MENU.coleccion = `<svg viewBox="0 0 48 48" width="1em" height="1em" style="vertical-align:middle">${ICO.album}</svg>`;
V.mascota[2] += ' Desliza desde abajo para abrir el cajón con sus cosas.';

// arrastrar con el dedo no selecciona texto ni «coge» dibujos (el táctil de la Pi llega como un ratón)
P.addEventListener('pointerdown', e => e.preventDefault());
['selectstart', 'dragstart'].forEach(t => P.addEventListener(t, e => e.preventDefault()));
