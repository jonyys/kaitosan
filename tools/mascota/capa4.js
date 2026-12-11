/* ============ la cara solo es la cara; los cuidados, en la mascota ============ */
document.head.insertAdjacentHTML('beforeend', '<style>#mascotaDrawer,#mascotaFondo,#necesidad,#mascotaFx,#monedero{display:none!important}</style>');
V.cara = ['Cara de Kaito', () => {
  window.kaitoNecesidad = {tipo: null, nivel: 0, gesto: null};
  if (noche) { const duerme = () => gesto('dormirse'); duerme(); cada(duerme, 28000); return; }
  cada(() => gesto(azar(['guino','ladeo','estrellitas','silbar','saltito'])), 12000);
}, 'Solo la cara de Kaito. Desliza desde abajo para abrir el menú.'];
// el gesto de abajo abre el menú grande en vez del cajón del robot
let tira = null;
addEventListener('pointerdown', e => { if (pantalla !== 'cara' || e.clientY < innerHeight - 110) return; tira = e.clientY; e.stopImmediatePropagation(); }, true);
addEventListener('pointermove', e => { if (tira !== null && tira - e.clientY > 50) { tira = null; pop(); ir('menu'); } }, true);
addEventListener('pointerup', () => tira = null, true);

// se lo toma delante: la comida a bocados con migas, la bebida a sorbos
const bocado = f => `polygon(${Array.from({length: 21}, (_, i) => `${i * 5}% ${(f * 114 - 8 + 10 * Math.sin(Math.PI * (i % 5) / 5)).toFixed(1)}%`).join(',')},100% 100%,0% 100%)`;
function come(o) {
  const yo = vivo, b = $('#bicho'), bebe = o.cat === 'bebida';
  b?.pet?.pon(bebe ? 'bebe' : 'come', 2500, true);
  const c = el(`<div class="a" style="left:${bebe ? 250 : 200}px;top:${bebe ? 208 : 230}px;width:80px;height:80px;pointer-events:none;z-index:30;rotate:${bebe ? -40 : 0}deg;transition:rotate .25s"><svg viewBox="0 0 64 64" width="80" height="80"><use href="#o-${o.id}"/></svg></div>`);
  const dice = (t, x, y) => el(`<div class="a" style="left:${x}px;top:${y}px;font-size:22px;font-weight:800;color:#ffe58f;pointer-events:none;z-index:31">${t}</div>`)
    .animate([{opacity: 0, translate: '0 8px'}, {opacity: 1, offset: .2}, {opacity: 0, translate: '0 -26px'}], {duration: 800, fill: 'forwards'});
  [0, 1, 2, 3, 4].forEach(i => setTimeout(() => {
    if (yo !== vivo || !c.isConnected) return;
    window.KaitoSonido?.play(bebe ? 'beber' : 'mordisco', i);
    b?.animate([{scale: 1}, {scale: '1.06 .93'}, {scale: 1}], {duration: 260});
    if (bebe) c.style.rotate = `${-40 - (i + 1) * 9}deg`;
    else {
      c.style.clipPath = bocado((i + 1) / 5);
      for (let k = 0; k < 5; k++) el(`<div class="a" style="left:240px;top:${248 + i * 6}px;width:7px;height:7px;border-radius:50%;background:#ffe8b8;pointer-events:none;z-index:29"></div>`)
        .animate([{opacity: 1}, {translate: `${(Math.random() - .5) * 110}px ${30 + Math.random() * 40}px`, opacity: 0}], {duration: 600, fill: 'forwards'});
    }
    if (i % 2 === 0) dice(bebe ? 'ごく' : 'もぐ', i === 2 ? 140 : 310, 215);
  }, 400 + i * 400));
  setTimeout(() => {
    if (yo !== vivo || !c.isConnected) return;
    c.remove(); window.KaitoSonido?.play('pufa'); salta(); vuela('💗', 240, 170);
    aviso(bebe ? 'ぷはぁ〜' : 'おいしい！', 1800);
  }, 2500);
}

// al pagar: monedas con grosor que salen de la cifra girando, cada una con el tintineo al revés. En la tienda (destino =
// lo comprado) pasa al centro y las monedas caen en la caja; en el gachapón (destino = [x, y]) van a su ranura
function gasta(precio, cifra, destino, fin) {
  const N = Math.min(precio, precio > 100 ? 14 : 8), saldo = S.yen, o = P.getBoundingClientRect(), r = cifra.getBoundingClientRect();
  const a = [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top], tienda = !Array.isArray(destino), b = tienda ? [240, 368] : destino; // en la tienda acaba ya dentro de la caja
  const rebota = n => n.animate([{scale: 1}, {scale: '1.12 .86'}, {scale: '.96 1.05'}, {scale: 1}], {duration: 220});
  let velo, plato, caja, boca = P;
  if (tienda) {
    cifra.closest('.c').style.zIndex = 958;
    velo = el('<div class="a" style="left:0;top:0;width:480px;height:480px;background:#15100aee;z-index:950"></div>');
    velo.animate([{opacity: 0}, {opacity: 1}], {duration: 200});
    plato = el(`<div class="a" style="left:140px;top:130px;width:200px;text-align:center;z-index:951"><svg width="100" height="100" viewBox="0 0 64 64"><use href="#o-${destino.id}"/></svg><div style="font-size:17px">${destino.jp}</div></div>`);
    caja = el('<div class="a" style="left:140px;top:324px;width:200px;height:100px;z-index:961"><div style="position:absolute;left:0;top:0;width:200px;height:30px;border-radius:12px 12px 0 0;background:#e8604c"></div><div style="position:absolute;left:58px;top:7px;width:84px;height:16px;border-radius:8px;background:#1a0c0a"></div><div style="position:absolute;left:8px;top:30px;width:184px;height:68px;border-radius:0 0 14px 14px;background:#a83428;color:#ffe9b8;text-align:center;line-height:68px;font-size:24px">おかいけい</div></div>');
    // las monedas van por encima de la caja y se cortan en la ranura: así se las traga lo negro
    boca = el('<div class="a" style="left:0;top:0;width:480px;height:343px;overflow:hidden;pointer-events:none;z-index:962"></div>');
    caja.animate([{translate: '0 170px'}, {translate: '0 0'}], {duration: 300, easing: 'ease-out'});
  }
  const cara = z => `<svg width="48" height="48" viewBox="0 0 32 32" style="position:absolute;left:0;top:0;transform:${z}"><use href="#i-moneda"/></svg>`;
  const canto = [-1.5, 0, 1.5].map(z => `<div style="position:absolute;inset:1px;border-radius:50%;background:#b5700f;transform:translateZ(${z}px)"></div>`).join('');
  cifra.textContent = saldo + precio;
  for (let i = 0; i < N; i++) setTimeout(() => {
    if (!cifra.isConnected) return;
    const abre = (i % 3 - 1) * 100, m = [b[0] + abre, tienda ? 150 : b[1] - 190], n = tienda ? [b[0], 230] : m; // en la tienda baja recta a la ranura
    const c = el(`<div class="a" style="left:-24px;top:-24px;width:48px;height:48px;pointer-events:none;z-index:960"><div style="position:relative;width:48px;height:48px;transform-style:preserve-3d">${canto}${cara('translateZ(3px)')}${cara('rotateY(180deg) translateZ(3px)')}</div></div>`, boca);
    c.animate(Array.from({length: 25}, (_, k) => {
      const t = k / 24, u = 1 - t, en = (p, q, r, s) => u * u * u * p + 3 * u * u * t * q + 3 * u * t * t * r + t * t * t * s;
      return {transform: `translate(${en(a[0], m[0], n[0], b[0])}px,${en(a[1], m[1], n[1], b[1])}px) scale(${tienda ? en(.6, 2.2, 1.2, 1) : en(.6, 1.9, 1.4, .45)})`};
    }), {duration: 520, easing: 'cubic-bezier(.45,.05,.6,1)', fill: 'forwards'}).onfinish = () => {
      c.remove();
      if (!cifra.isConnected) return;
      window.KaitoSonido?.play('gasto');
      cifra.textContent = Math.round(saldo + precio * (1 - (i + 1) / N));
      if (caja) rebota(caja);
    };
    c.firstChild.animate([{transform: 'perspective(160px) rotateX(15deg) rotateY(0deg)'}, {transform: 'perspective(160px) rotateX(15deg) rotateY(720deg)'}], {duration: 520, fill: 'forwards'});
  }, (tienda ? 300 : 0) + i * 120);
  // pagado: te llevas lo comprado
  if (tienda) setTimeout(() => {
    if (!velo.isConnected) return;
    bien(); plato.animate([{scale: 1}, {scale: 1.5, offset: .4}, {translate: '0 -24px', scale: 1.3}], {duration: 600, fill: 'forwards'});
    setTimeout(() => { if (velo.isConnected) fin(); }, 900);
  }, 300 + N * 120 + 520);
}

// la ficha de una comida o bebida: qué es, lo que sube (y a cuánto lo deja) y el botón de dar o comprar
const BENEFICIO = {hambre: ['🍙', 'Hambre'], sed: ['💧', 'Sed'], animo: ['💗', 'Ánimo']};
const CAPRICHOS = ['ebigohan', 'matcha'];
const cerrado = o => CAPRICHOS.includes(o.id) && nivel() < 3;
function ficha(o, texto, accion) {
  const v = el('<div class="a" style="left:0;top:0;width:480px;height:480px;background:#15100a;z-index:940"></div>');
  // una tarjeta por cosa que sube: arriba cuánto, debajo de cuánto a cuánto, y la barra con el tramo ganado en verde
  const sube = Object.entries(o.sube).map(([k, n]) => { const de = TAMA[k], a = Math.min(100, de + n); return `<div style="width:148px;box-sizing:border-box;padding:7px 12px 9px;border-radius:16px;background:#fff3da14;display:flex;flex-direction:column;align-items:center;gap:3px"><div style="font-size:14px">${BENEFICIO[k][0]} ${BENEFICIO[k][1]} <b style="color:#9fd08a">+${n}</b></div><div style="font-size:19px;font-weight:800"><span style="opacity:.55">${de}</span> → ${a}</div><div style="width:100%;height:6px;border-radius:3px;background:linear-gradient(90deg,#f6c063 ${de}%,#9fd08a ${de}% ${a}%,#fff3da26 ${a}%)"></div></div>`; }).join('');
  el(`<div class="a" style="left:80px;top:52px;width:320px;display:flex;flex-direction:column;align-items:center;gap:6px"><svg width="110" height="110" viewBox="0 0 64 64"><use href="#o-${o.id}"/></svg><div style="font-size:24px;font-weight:800">${o.jp}</div><div style="font-size:13px;opacity:.7">${o.es} · tienes ${TAMA.objetos[o.id] || 0}</div><div style="display:flex;gap:8px;margin-top:2px">${sube}</div></div>`, v);
  const b = el(`<button class="a" style="left:150px;top:348px;width:180px;background:#f6c063;color:#3a2a10;font-weight:800">${texto}</button>`, v);
  b.onclick = () => { b.onclick = null; v.remove(); accion(); };
  el('<button class="a volver" aria-label="Cerrar">✕</button>', v).onclick = () => v.remove();
}
const pestanas = (pantalla_, cat) => [['comida', 'ごはん'], ['bebida', 'のみもの']].forEach(([c, n], i) => boton(n, `left:${140 + i * 104}px;top:94px;width:96px;padding:4px 0;font-size:15px;${c === cat ? 'background:#f6c063;color:#3a2a10' : ''}`, () => ir(pantalla_, c)));

V.comida = ['Comida de la mascota', (cat = 'comida') => {
  cabecera(cat === 'bebida' ? 'のみもの' : 'ごはん', 'mascota');
  const k = cat === 'bebida' ? 'sed' : 'hambre';
  el(`<div class="c" style="top:58px"><span class="chip">${BENEFICIO[k][0]} ${BENEFICIO[k][1]} ${TAMA[k]} / 100</span></div>`);
  pestanas('comida', cat);
  const mias = CAT.filter(o => o.cat === cat && TAMA.objetos[o.id] > 0);
  if (!mias.length) el('<div class="c" style="top:200px"><span class="chip">No te queda nada</span></div>');
  const r = el('<div class="a" style="left:72px;top:140px;width:336px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center"></div>');
  mias.forEach(o => {
    el(`<button class="it" style="width:96px;height:90px;flex-direction:column;line-height:1.1;padding:0"><svg viewBox="0 0 64 64" width="52" height="52"><use href="#o-${o.id}"/></svg><span style="font-size:12px">×${TAMA.objetos[o.id]}</span></button>`, r).onclick = () => ficha(o, cat === 'bebida' ? 'Darle de beber' : 'Darle de comer', async () => {
      if (!S.pet?.nace) return aviso('Primero tiene que nacer');
      const res = await (await window.fetch('/tamagotchi/dar', {method: 'POST', body: new URLSearchParams({objeto: o.id})})).json();
      sincroniza(res); if (res.ok) { window.demoDado(o); ir('mascota'); come(o); } else ir('comida', cat);
    });
  });
  boton('おみせ Tienda', 'left:170px;top:354px;width:140px;background:#f6c063;color:#3a2a10', () => ir('tienda', cat));
}, 'Toca un plato para ver lo que da y dárselo. Lo que falte se compra en la tienda.'];

V.tienda = ['Tienda', (cat = 'comida') => {
  cabecera('おみせ');
  el(`<div class="c" style="top:58px"><span class="chip">💴 <b id="yen">${S.yen}</b> ¥</span></div>`);
  pestanas('tienda', cat);
  const r = el('<div class="a" style="left:72px;top:134px;width:336px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div>');
  CAT.filter(o => o.cat === cat).forEach(o => {
    const n = TAMA.objetos[o.id] || 0, no = cerrado(o);
    el(`<button class="it" style="width:108px;height:108px;flex-direction:column;line-height:1.15;padding:0;${no || S.yen < o.precio ? 'opacity:.45' : ''}">${n ? `<small style="top:4px;bottom:auto">×${n}</small>` : ''}<svg viewBox="0 0 64 64" width="52" height="52"><use href="#o-${o.id}"/></svg><span style="font-size:${o.jp.length > 5 ? 11 : 13}px">${o.jp}</span><b style="font-size:15px;color:#ffd45e">${no ? '🔒 Nivel 3' : o.precio + ' ¥'}</b></button>`, r).onclick = () => {
      if (no) return aviso('Se abre con amistad nivel 3');
      ficha(o, `Comprar · ${o.precio} ¥`, async () => {
        const res = await (await window.fetch('/tamagotchi/comprar', {method: 'POST', body: new URLSearchParams({objeto: o.id})})).json();
        sincroniza(res); if (!res.ok) return aviso('Te faltan yenes');
        N().gasto = (N().gasto || 0) + o.precio; guardar(); gasta(o.precio, $('#yen'), o, () => { ir('tienda', cat); aviso(`${o.jp}を かいました！`, 1500); });
      });
    };
  });
}, 'Toca algo para ver lo que da y comprarlo con los yenes de las clases, la práctica y los juegos.'];
window.demoDado = o => {
  if (TAMA[o.cat === 'bebida' ? 'sed' : 'hambre'] >= 80) cuida(o.cat);
  S.stats.comida++;
  if (S.antojo === o.id) { S.antojo = null; gana(50, 6); setTimeout(() => aviso('それ！ だいすき！ +50 ¥'), 900); } else gana(0, 2);

};

V.mascota[1] = (base => () => {
  base();
  const m = S.pet;
  if (!m?.nace) return;
  if (S.sucio) manchasEn([[140,160],[345,260],[130,280]]).forEach(n => n.classList.add('escena'));
})(V.mascota[1]);
V.bano[1] = (base => () => { base(); P.className = 'llena'; P.style.background = '#15100a'; if (S.pet?.nace) { const b = el(`<div class="a" style="left:130px;top:115px;line-height:0;pointer-events:none;z-index:0">${dibujo(S.pet.fam, forma(S.pet), 220)}</div>`); P.prepend(b); P.querySelector('.volver').onclick = () => ir('mascota'); } })(V.bano[1]);

