/* ============ la cría ============ */
const PETS = %PETS%;
document.body.insertAdjacentHTML('beforeend', %MDEFS%);
MENU.mascota = `<svg viewBox="-4 6 136 118" width="1em" height="1em">${PETS.A.f[1]}</svg>`;
// lo que pide cada familia para su forma épica, además de 7 días perfectos
const PIDE = {
  A: ['el sello de Fushimi Inari (7 páginas)', () => (S.libro ?? 2) >= 7],
  B: ['estudiar los 7 días sin fallar', m => m.estudio >= 7],
  C: ['ver los fuegos artificiales', m => m.visto.hanabi],
  D: ['salir de viaje por Japón', m => m.visto.viaje],
  E: ['sacar un omikuji', m => m.visto.omikuji],
  K: ['acariciarle 7 veces', m => m.mimos >= 7],
};
const CUIDADOS = [['comida','🍙','Comer'],['limpio','🛁','Limpiar'],['juego','🎏','Jugar'],['estudio','📖','Estudiar']];
const NUEVA = fam => ({fam, nace: false, toques: 0, dias: [], hoy: {}, estudio: 0, mimos: 0, visto: {}, forma: null});
const etapa = m => !m.nace ? 0 : m.dias.length < 2 ? 1 : 2;
const dibujo = (fam, i, px) => `<svg viewBox="-18 -18 164 164" width="${px}" height="${px}" style="overflow:hidden;border-radius:50%">${PETS[fam].f[i]}</svg>`;
const forma = m => m.forma ?? etapa(m);
const salta = () => { const b = $('#bicho'); if (!b) return; b.animate([{translate: '0 0'}, {translate: '0 -22px'}, {translate: '0 0'}], {duration: 380, iterations: 2}); const [x, y] = [parseInt(b.style.left) + 30, parseInt(b.style.top)]; vuela('💗', x, y); };
// el bicho con el que conviven la cara y la casa
function bichito(px, x, y, f) {
  const m = S.pet, b = el(`<button class="a" id="bicho" style="left:${x}px;top:${y}px;width:${px}px;height:${px}px;padding:0;background:none;border:0;line-height:0">${m ? dibujo(m.fam, forma(m), px) : dibujo('A', 0, px)}</button>`);
  b.onclick = f; return b;
}
function mascotaEnCasa() {
  const sitio = () => celdaXY(1 + (Math.random() * 4 | 0), 1 + (Math.random() * 4 | 0));
  const b = bichito(100, 190, 205, () => { if (!S.pet?.nace) return ir('mascota'); S.pet.mimos++; guardar(); bien(); salta(); });
  b.style.transition = 'left 1.4s, top 1.4s';
  const anda = () => { const [x, y] = sitio(); b.style.left = x - 50 + 'px'; b.style.top = y - 82 + 'px'; b.style.zIndex = Math.round(y); };
  anda(); if (!noche) cada(anda, 3500);
}
const cuida = k => { const m = S.pet; if (!m || !m.nace || m.hoy[k]) return; m.hoy[k] = 1; if (k === 'estudio') m.estudio++; guardar(); };

function destello() { const d = el('<div class="a" style="inset:0;background:#fff;z-index:990;pointer-events:none;transition:opacity 1.2s"></div>'); requestAnimationFrame(() => requestAnimationFrame(() => d.style.opacity = 0)); setTimeout(() => d.remove(), 1400); son([523, 659, 784, 1046, 1318]); }

function pasaDia() {
  const m = S.pet; if (!m) return;
  if (!m.nace) { m.nace = true; guardar(); return 'nace'; }
  if (m.forma !== null) return;
  m.hoy.limpio = S.sucio ? 0 : 1;
  m.dias.push(CUIDADOS.filter(([k]) => m.hoy[k]).length); m.hoy = {};
  let paso = m.dias.length === 2 ? 'crece' : null;
  if (m.dias.length >= 7) {
    const perfectos = m.dias.filter(n => n === 4).length, buenos = m.dias.filter(n => n >= 3).length;
    m.forma = perfectos >= 7 && PIDE[m.fam][1](m) ? 4 : buenos >= 5 ? 3 : 2;
    (S.mascotas ||= {})[m.fam + m.forma] = 1; paso = 'adulto';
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
    el(`<button class="it" style="width:62px;height:54px;padding:0;${i === 4 ? 'box-shadow:0 0 0 2px #ffcf4a' : ''}"><span style="display:block;line-height:0;${si ? '' : 'filter:brightness(0) invert(.35)'}">${dibujo(f, i, 52)}</span></button>`, r).onclick = () => aviso(si ? PETS[f].n[i] : i === 4 ? `★ Épica: 7 días perfectos y ${PIDE[f][0]}` : i === 3 ? 'Rara: cuídale bien 5 de los 7 días' : 'Normal: cuídale a ratos', 3200);
  }));
}, 'Las siluetas son las que faltan. Tócalas para saber cómo se consiguen.'];

V.mascota = ['Mi mascota', () => {
  const m = S.pet;
  if (!m) return ir('huevos');
  const e = m.forma ?? [0, 1, 2][etapa(m)], tam = m.forma !== null ? 300 : [220, 220, 250][etapa(m)];
  cabecera(m.nace ? PETS[m.fam].n[m.forma ?? etapa(m)] : 'たまご');
  const bicho = el(`<button class="a" style="left:${240 - tam / 2}px;top:${225 - tam / 2}px;width:${tam}px;height:${tam}px;padding:0;background:none;border:0;line-height:0">${dibujo(m.fam, e, tam)}</button>`);
  bicho.onclick = () => {
    if (!m.nace) {
      son([300 + ++m.toques * 120]); bicho.animate([{rotate: '0deg'}, {rotate: '-12deg'}, {rotate: '12deg'}, {rotate: '0deg'}], {duration: 450});
      if (m.toques >= 3) { m.nace = true; guardar(); setTimeout(() => { ir('mascota'); destello(); aviso('うまれた！ (¡Ha nacido!)', 2600); }, 480); }
      return;
    }
    m.mimos++; guardar(); bien(); vuela('💗', 240, 160); bicho.animate([{translate: '0 0'}, {translate: '0 -24px'}, {translate: '0 0'}], {duration: 380});
  };
  boton('📖', 'left:400px;top:150px;width:46px;height:46px;font-size:22px;padding:0', () => ir('coleccion'));
  if (!m.nace) return el('<div class="c" style="top:366px"><span class="chip">Toca el huevo 3 veces</span></div>');
  if (m.forma !== null) return boton('Nuevo huevo', 'left:170px;top:362px;width:140px', () => { S.pet = null; guardar(); ir('huevos'); });
  el(`<div class="c" style="top:62px;pointer-events:none"><span class="chip">Día ${m.dias.length + 1} de 7 · ${m.dias.filter(n => n === 4).length} perfectos</span></div>`);
  const IR = {comida: 'comida', limpio: 'bano', juego: 'juntos', estudio: 'viaje'};
  CUIDADOS.forEach(([k, ic, txt], i) => { const si = k === 'limpio' ? !S.sucio : m.hoy[k]; boton(`<span style="font-size:24px">${ic}</span><br><span style="font-size:11px">${txt}${si ? ' ✓' : ''}</span>`, `left:${110 + i * 66}px;top:340px;width:60px;height:56px;padding:0;${si ? 'background:#5a8a4a' : ''}`, () => ir(IR[k])); });
}, 'Toca el huevo para que nazca. Dale de comer, báñale, juega y estudia (los cuatro = día perfecto). El día 7 se hace adulto: normal, raro o épico.'];

// las pantallas que cuentan para las épicas
const irAntes = ir;
ir = (n, a) => { if (S.pet && ['hanabi','viaje','omikuji'].includes(n)) S.pet.visto[n] = 1; irAntes(n, a); };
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
    const v = S.pet.visto; v.hanabi = v.viaje = v.omikuji = 1; S.pet.mimos = Math.max(S.pet.mimos, 7); if (S.pet.fam === 'A') S.libro = Math.max(S.libro ?? 2, 7);
  }
  const paso = pasaDia(); ir('mascota');
  if (paso) { destello(); aviso({nace: 'うまれた！ (¡Ha nacido!)', crece: '¡Ha crecido!', adulto: S.pet.forma === 4 ? '★ ¡FORMA ÉPICA! ★' : S.pet.forma === 3 ? '¡Forma rara!' : '¡Ya es adulto!'}[paso], 3200); }
});

