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
      if (n) { son([520, 660, 520]); ir('mascota'); setTimeout(salta, 100); aviso(`${o.jp} もぐもぐ…`); } else { bien(); ir('comida'); }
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

