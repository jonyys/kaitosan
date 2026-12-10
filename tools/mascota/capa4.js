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
  const yo = vivo, b = P.querySelector('button.a[style*="line-height"]'), bebe = o.cat === 'bebida';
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

// al pagar, como en el cajón antiguo: las monedas saltan de la cifra a lo comprado, una a una con su tintineo al revés
function gasta(precio, cifra, [x, y]) {
  const n = precio <= 12 ? precio : Math.min(18, 12 + Math.round((precio - 12) / 12)), paso = Math.max(100, Math.min(260, 1100 / n));
  const a = cifra.getBoundingClientRect(), o = P.getBoundingClientRect(), x0 = a.left + a.width / 2 - o.left, y0 = a.top + a.height / 2 - o.top, saldo = S.yen;
  cifra.textContent = saldo + precio;
  for (let i = 0; i < n; i++) setTimeout(() => {
    if (!cifra.isConnected) return;
    window.KaitoSonido?.play('gasto');
    cifra.textContent = Math.round(saldo + precio * (1 - (i + 1) / n));
    const m = el(`<svg class="a" width="30" height="30" viewBox="0 0 32 32" style="left:${x0 - 15}px;top:${y0 - 15}px;pointer-events:none;z-index:960"><use href="#i-moneda"/></svg>`);
    m.animate([{scale: .6}, {translate: `${(x - x0) / 2}px ${Math.min(y - y0, 0) / 2 - 20}px`, offset: .45}, {translate: `${x - x0}px ${y - y0}px`, scale: .5, opacity: 0}], {duration: 520, easing: 'ease-in', fill: 'forwards'}).onfinish = () => m.remove();
  }, i * paso);
}

V.comida = ['Comida de la mascota', () => {
  cabecera('ごはん', 'mascota');
  const mias = CAT.filter(o => o.cat !== 'juego' && TAMA.objetos[o.id] > 0);
  if (!mias.length) el('<div class="c" style="top:200px"><span class="chip">No te queda nada</span></div>');
  const r = el('<div class="a" style="left:60px;top:76px;width:360px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div>');
  mias.forEach(o => {
    el(`<button class="it" style="width:68px;height:74px;flex-direction:column;line-height:1.1;padding:0"><svg viewBox="0 0 64 64" width="46" height="46"><use href="#o-${o.id}"/></svg><span style="font-size:12px">×${TAMA.objetos[o.id]}</span></button>`, r).onclick = async () => {
      if (!S.pet?.nace) return aviso('Primero tiene que nacer');
      const res = await (await window.fetch('/tamagotchi/dar', {method: 'POST', body: new URLSearchParams({objeto: o.id})})).json();
      sincroniza(res); if (res.ok) { window.demoDado(o); ir('mascota'); come(o); } else ir('comida');
    };
  });
  boton('おみせ Tienda', 'left:170px;top:340px;width:140px;background:#f6c063;color:#3a2a10', () => ir('tienda'));
}, 'Toca un plato para dárselo. Lo que falte se compra en la tienda.'];

V.tienda = ['Tienda', (cat = 'comida') => {
  cabecera('おみせ');
  el(`<div class="c" style="top:58px"><span class="chip">💴 <b id="yen">${S.yen}</b> ¥</span></div>`);
  [['comida', 'ごはん'], ['bebida', 'のみもの']].forEach(([c, n], i) => boton(n, `left:${140 + i * 104}px;top:94px;width:96px;padding:4px 0;font-size:15px;${c === cat ? 'background:#f6c063;color:#3a2a10' : ''}`, () => ir('tienda', c)));
  const r = el('<div class="a" style="left:72px;top:134px;width:336px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div>');
  CAT.filter(o => o.cat === cat).forEach(o => {
    const n = TAMA.objetos[o.id] || 0;
    const t = el(`<button data-id="${o.id}" class="it" style="width:108px;height:108px;flex-direction:column;line-height:1.15;padding:0;${S.yen < o.precio ? 'opacity:.45' : ''}">${n ? `<small style="top:4px;bottom:auto">×${n}</small>` : ''}<svg viewBox="0 0 64 64" width="52" height="52"><use href="#o-${o.id}"/></svg><span style="font-size:${o.jp.length > 5 ? 11 : 13}px">${o.jp}</span><b style="font-size:15px;color:#ffd45e">${o.precio} ¥</b></button>`, r);
    t.onclick = async () => {
      const res = await (await window.fetch('/tamagotchi/comprar', {method: 'POST', body: new URLSearchParams({objeto: o.id})})).json();
      sincroniza(res); if (!res.ok) return aviso('Te faltan yenes');
      ir('tienda', cat);
      const c = P.querySelector(`[data-id="${o.id}"]`);
      gasta(o.precio, $('#yen'), [c.offsetLeft + c.parentNode.offsetLeft + 54, c.offsetTop + c.parentNode.offsetTop + 54]); aviso(`${o.jp}を かいました！`, 1500);
    };
  });
}, 'Compra comida y bebida con los yenes de las clases, la práctica y los juegos.'];
window.demoDado = o => {
  cuida(o.cat === 'juego' ? 'juego' : 'comida'); S.stats.comida++; if (o.id === 'ocha') tarea('te');
  if (S.antojo === o.id) { S.antojo = null; gana(50, 6); setTimeout(() => aviso('それ！ だいすき！ +50 ¥'), 900); } else gana(0, 2);
  apunta(`${o.jp}を たべたよ。`, 'Le he dado algo rico.');
};

V.mascota[1] = (base => () => {
  base();
  const m = S.pet;
  if (!m?.nace) return;
  if (S.sucio) manchasEn([[140,160],[345,260],[130,280]]);
  if (S.antojo !== null) el(`<div class="c" style="top:92px;pointer-events:none"><span class="chip">💭 ${CAT.find(c => c.id === S.antojo).jp} たべたい！</span></div>`);
})(V.mascota[1]);
V.bano[1] = (base => () => { base(); P.className = 'llena'; P.style.background = '#15100a'; if (S.pet?.nace) { const b = el(`<div class="a" style="left:130px;top:115px;line-height:0;pointer-events:none;z-index:0">${dibujo(S.pet.fam, forma(S.pet), 220)}</div>`); P.prepend(b); P.querySelector('.volver').onclick = () => ir('mascota'); } })(V.bano[1]);

