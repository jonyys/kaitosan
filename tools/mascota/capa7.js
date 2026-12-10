/* ============ el muñeco articulado: los trucos de verdad ============ */
const RIG = %RIG%;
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
  sienta: [2400, t => { const k = suave(sube(t, 0, .22)) - suave(sube(t, .84, 1)); const p = mezcla({}, POSTURAS.sentado, k); p.cola[2] += Math.sin(t * 60) * 22 * k; p.cabeza[2] += Math.sin(t * 18) * 5 * k; return p; }],
  pata: [2600, t => {
    const s = suave(sube(t, 0, .18)) - suave(sube(t, .86, 1)), l = suave(sube(t, .2, .36)) - suave(sube(t, .78, .88)), meneo = t > .38 && t < .76 ? Math.sin((t - .38) * 50) * 7 : 0;
    const p = mezcla({}, POSTURAS.sentado, s);
    p.bd = mezcla({bd: p.bd}, {bd: [4, -8 + meneo, -106, 1.45, 1.1]}, l).bd; p.cabeza[2] -= 11 * l; p.cola[2] += Math.sin(t * 55) * 18; p.huellas = l; return p;
  }],
  salta: [1900, t => {
    const agacha = suave(sube(t, 0, .18)) - suave(sube(t, .18, .28)), aire = Math.sin(Math.PI * sube(t, .2, .72)), cae = Math.sin(Math.PI * sube(t, .72, .9));
    return {todo: [0, -48 * aire + 8 * (agacha + cae), 0, 1 + .12 * (agacha + cae), 1 - .18 * (agacha + cae) + .06 * aire], bi: [-2, -8 * aire, 140 * aire], bd: [2, -8 * aire, -140 * aire], pi: [-3 * aire, -7 * aire, 48 * aire], pd: [3 * aire, -7 * aire, -48 * aire], cola: [0, 0, 40 * aire], cabeza: [0, 3 * agacha - 4 * aire, 0]};
  }],
  gira: [2200, t => {
    const a = suave(sube(t, .05, .92)) * Math.PI * 4, c = Math.cos(a), salto = Math.abs(Math.sin(a)) * 12;
    return {todo: [Math.sin(a) * 16, -salto, 0, Math.sign(c || 1) * Math.max(.34, Math.abs(c)), 1], espalda: c < 0, cola: [0, 0, Math.sin(a * 2) * 25], bi: [0, 0, 20], bd: [0, 0, -20]};
  }],
  rueda: [3200, t => {
    const tumba = suave(sube(t, 0, .16)) - suave(sube(t, .86, 1)), giro = suave(sube(t, .16, .4)) * 180 + suave(sube(t, .68, .86)) * 180, arriba = t > .4 && t < .68, k = Math.sin(t * 70);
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
    const l = suave(sube(t, 0, .2)) - suave(sube(t, .8, 1)), meneo = Math.sin(t * 34) * 24 * l;
    return {bd: [3 * l, -10 * l, -(128 + meneo) * l, 1 + .3 * l, 1], cabeza: [0, 0, -11 * l], cola: [0, 0, Math.sin(t * 40) * 24], todo: [0, -Math.abs(Math.sin(t * 17)) * 5 * l, 0]};
  }],
  come: [1400, t => { const m = Math.abs(Math.sin(t * Math.PI * 6)); return {cabeza: [0, 6 * m, 0, 1 + .05 * m, 1 - .06 * m], cola: [0, 0, Math.sin(t * 50) * 25], bi: [3, 0, -8], bd: [-3, 0, 8]}; }],
};

function muneco(x, y, px) {
  const m = S.pet, i = Math.max(2, m.forma ?? 2) - 2, r = RIG[m.fam][i];
  const g = (id, dentro) => `<g data-p="${id}"><g transform="translate(${-PIVOTE[id][0]} ${-PIVOTE[id][1]})">${dentro}</g></g>`;
  const halo = i ? `<circle cx="64" cy="76" r="76" fill="url(#m-a-${i === 2 ? 'oro' : 'azul'})"/>` : '';
  const b = el(`<svg class="a" width="${px}" height="${px}" viewBox="-36 -42 200 200" style="left:${x}px;top:${y}px;overflow:visible;pointer-events:none">${halo}<ellipse data-p="sombra" cx="64" cy="121" rx="38" ry="6" fill="#0006"/>
    <g data-p="todo"><g transform="translate(-64 -96)">${g('cola', r.cola)}${g('pi', r.pi)}${g('pd', r.pd)}${g('torso', r.torso)}${g('bi', r.bi)}${g('cabeza', `<g class="cara-m">${r.cabeza}</g><g class="nuca" style="display:none">${r.atras}</g>`)}${g('bd', r.bd)}</g></g></svg>`);
  const q = s => b.querySelector(s), piezas = Object.fromEntries(Object.keys(PIVOTE).map(id => [id, q(`[data-p="${id}"]`)]));
  let actual = null, t0 = 0;
  const pinta = (po, ahora) => {
    const quieto = !actual, resp = Math.sin(ahora / 420);
    for (const id of Object.keys(PIVOTE)) {
      let [tx = 0, ty = 0, rot = 0, sx = 1, sy = 1] = po[id] || CERO;
      if (id === 'cola') rot += Math.sin(ahora / (quieto ? 170 : 90)) * (quieto ? 9 : 4);
      if (id === 'cabeza') ty += quieto ? resp * 1.4 : 0;
      if (id === 'torso' && quieto) sy += resp * .018;
      piezas[id].setAttribute('transform', `translate(${PIVOTE[id][0] + tx} ${PIVOTE[id][1] + ty}) rotate(${rot}) scale(${sx} ${sy})`);
    }
    const nuca = !!po.espalda;
    q('.cara-m').style.display = nuca ? 'none' : ''; q('.nuca').style.display = nuca ? '' : 'none';
    // de espaldas la cola queda por delante
    const caja = piezas.cola.parentNode; if (nuca !== (caja.lastChild === piezas.cola)) nuca ? caja.append(piezas.cola) : caja.prepend(piezas.cola);
    b.querySelectorAll('.huellas').forEach((h, n) => h.setAttribute('opacity', n === 1 ? po.huellas || 0 : 0));
    const alto = -(po.todo?.[1] || 0); q('[data-p="sombra"]').setAttribute('rx', Math.max(16, 38 - alto * .35));
  };
  bucle((_, ahora) => {
    if (!b.isConnected) return;
    if (actual) { const [dur, f] = ANIMA[actual], t = (ahora - t0) / dur; if (t >= 1) actual = null; else return pinta(f(t), ahora); }
    pinta({}, ahora);
  });
  const juega = id => { actual = id; t0 = performance.now(); };
  const flota = (txt, x2, y2) => { const v = el(`<div class="a" style="left:${x2}px;top:${y2}px;font-size:34px;pointer-events:none;z-index:46">${txt}</div>`); v.animate([{translate: '0 0', opacity: 0}, {opacity: 1, offset: .2}, {translate: '0 -60px', opacity: 0}], {duration: 1300}).onfinish = () => v.remove(); };
  return {
    dura: id => ANIMA[id][0],
    hace(id) {
      juega(id); const cx = x + px / 2, cy = y + px * .75;
      if (id === 'pata') { const mano = el(`<div class="a" style="left:${cx + px * .16}px;top:${cy - 12}px;font-size:76px;line-height:1;pointer-events:none;z-index:47">🤚</div>`); mano.animate([{translate: '0 150px', rotate: '-30deg'}, {translate: '0 150px', offset: .14}, {translate: '0 0', rotate: '-60deg', offset: .34}, {translate: '0 -8px', offset: .5}, {translate: '0 6px', offset: .62}, {translate: '0 0', offset: .76}, {translate: '0 150px'}], {duration: ANIMA.pata[0]}).onfinish = () => mano.remove(); }
      if (id === 'baila') for (let n = 0; n < 8; n++) luego(() => flota(n % 2 ? '🎵' : '🎶', cx + (n % 2 ? 70 : -100), cy - 100), n * 360);
      if (id === 'salta') luego(() => { flota('💨', cx - 70, cy); flota('💨', cx + 40, cy); }, ANIMA.salta[0] * .72);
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
  const p = PALETAS[document.body.style.background && !S.fiesta ? S.puesto.fondo : null];
  VARS_CARA.forEach((v, i) => p ? document.documentElement.style.setProperty('--cara-' + v, p[i]) : document.documentElement.style.removeProperty('--cara-' + v));
})(viste);
