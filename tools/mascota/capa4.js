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

V.comida = ['Comida de la mascota', () => {
  cabecera('ごはん', 'mascota');
  el(`<div class="c" style="top:60px"><span class="chip">💴 ${S.yen} ¥</span></div>`);
  const r = el('<div class="a" style="left:60px;top:100px;width:360px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div>');
  CAT.filter(o => o.cat !== 'juego').forEach(o => {
    const n = TAMA.objetos[o.id] || 0;
    el(`<button class="it" style="width:64px;height:70px;flex-direction:column;line-height:1.1;padding:0"><svg viewBox="0 0 64 64" width="42" height="42" style="${n ? '' : 'opacity:.4'}"><use href="#o-${o.id}"/></svg><span style="font-size:11px">${n ? '×' + n : o.precio + ' ¥'}</span></button>`, r).onclick = async () => {
      if (!S.pet?.nace) return aviso('Primero tiene que nacer');
      const res = await (await window.fetch(n ? '/tamagotchi/dar' : '/tamagotchi/comprar', {method: 'POST', body: new URLSearchParams({objeto: o.id})})).json();
      if (!res.ok) return aviso('Te faltan yenes');
      if (n) { window.demoDado(o); ir('mascota'); come(o); } else { bien(); ir('comida'); }
    };
  });
}, 'Toca un plato para dárselo. Si no te queda, al tocarlo lo compras.'];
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

