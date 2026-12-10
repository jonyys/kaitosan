
/* ============ enganche con el robot ============ */
const pide = (ruta, datos) => fetch(ruta, {method: 'POST', body: new URLSearchParams(datos)}).then(r => r.json());
function mueveYenes(n) { if (n) pide('/mascota/yenes', {n}).catch(() => {}); }
function sincroniza(e) {
  if (e.objetos) TAMA.objetos = e.objetos;
  if (e.yenes !== undefined) TAMA.yen = e.yenes;
  if (e.pilas !== undefined) { TAMA.pilas = e.pilas; TAMA.espera = e.espera || {}; }
  if (e.activo !== undefined && !!e.activo !== activo) { activo = !!e.activo; enciende(); }
}
function enciende() {
  document.documentElement.classList.toggle('mascota-on', activo);
  P.style.display = activo ? '' : 'none';
  ir('cara');
}
document.addEventListener('kaito-tama', e => sincroniza(e.detail)); // lo lanza _mascota.html al leer el estado

// la cara de Kaito ya vive sola: la capa no le añade nada
V.cara[1] = () => { if (activo) window.kaitoNecesidad = {tipo: null, nivel: 0, gesto: null}; };

// ── juegos: los cinco de la cara y los seis nuevos, con las mismas pilas ──
const NUEVOS = ['kingyo', 'ufo', 'hanabi', 'taiko', 'janken', 'karuta'];
const ICONO = {kingyo: '🐠', ufo: '🕹️', hanabi: '🎆', taiko: '🥁', janken: '✊', karuta: '🎴'};
function descansa(id) {
  if ((TAMA.pilas ?? 4) < 1) return aviso('つかれた〜 (sin pilas)'), true;
  if (TAMA.espera?.[id]) return aviso(`さっきやった！ (en ${TAMA.espera[id]} min)`), true;
  return false;
}
V.juegos[1] = () => {
  cabecera('あそぶ');
  el(`<div class="c" style="top:60px;font-size:14px">${'●'.repeat(TAMA.pilas ?? 4)}${'○'.repeat(4 - (TAMA.pilas ?? 4))}</div>`);
  const r = el('<div class="a" style="left:52px;top:86px;width:376px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div>');
  CAT.filter(o => o.mini).forEach(o => {
    const nuevo = NUEVOS.includes(o.id);
    const ic = nuevo ? `<span style="font-size:32px;line-height:1">${ICONO[o.id]}</span>` : `<svg viewBox="0 0 64 64" width="38" height="38"><use href="#o-${o.id}"/></svg>`;
    el(`<button class="it" style="width:88px;height:90px;flex-direction:column;gap:2px;padding:2px;line-height:1.1;${TAMA.espera?.[o.id] ? 'opacity:.4' : ''}">${ic}<span style="font-size:10px">${o.jp}</span></button>`, r).onclick = () => {
      if (descansa(o.id)) return;
      pop();
      if (nuevo) return ir(o.id);
      ir('cara');
      setTimeout(() => KaitoJuegos.jugar(o.id, e => window.kaitoFinJuego(o, e, () => window.demoJugado())), 300);
    };
  });
};
const IDS_NUEVOS = new Set(NUEVOS);
const irJuego = ir;
ir = (n, a) => { if (IDS_NUEVOS.has(n) && descansa(n)) n = 'juegos'; irJuego(n, a); };
fin = async (juego, puntos, texto) => {
  vivo++; timers.forEach(clearTimeout);
  const yo = vivo, estrellas = Math.max(0, Math.min(3, puntos));
  const d = await pide('/tamagotchi/jugar', {juego, estrellas}).catch(() => ({}));
  sincroniza(d);
  if (d.ok) { S.stats.juego++; gana(0, 2); window.demoJugado(); apunta('いっしょに あそんだよ！', 'Hemos jugado juntos.'); }
  if (yo !== vivo) return;
  estrellas ? bien() : mal();
  const v = el(`<div class="a" style="left:0;top:0;width:480px;height:480px;background:#15100af0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:30"><div style="font-size:50px">${'⭐'.repeat(estrellas) || '💦'}</div><div style="font-size:24px;text-align:center;width:340px">${texto}</div><div class="chip">+${d.premio || 0} ¥</div></div>`);
  el('<button class="big">Juegos</button>', v).onclick = () => ir('juegos');
};

// ── el paso de los días: un día nuevo hace crecer a la mascota; a las 8 h sin baño hay caca ──
function alDia() {
  const hoy = new Date().toDateString();
  let cambia = false;
  if (S.fecha !== hoy) {
    if (S.fecha) {
      S.dia++; S.hechas = {}; S.omikuji = null;
      S.antojo = azar(['ramen', 'onigiri', 'dango', 'takoyaki', 'ocha', 'ramune']);
      if (S.pet?.nace) pasaDia();
    }
    S.fecha = hoy; cambia = true;
  }
  if (S.pet?.nace) {
    if (S.sucio) S.limpio = 0;
    else if (!S.limpio) { S.limpio = Date.now(); cambia = true; }
    else if (Date.now() - S.limpio > 8 * 3600e3) { S.sucio = 1; S.limpio = 0; cambia = true; }
  }
  if (cambia) guardar();
}
setInterval(alDia, 60000);

// ── lo que pasa en el robot ──
socket.on('yenes', d => { // clase terminada o práctica: la mascota ha estudiado
  TAMA.yen += d.cantidad || 0;
  if (!activo) return;
  if (d.motivo === 'clase') { S.km = Math.min(10, S.km + 1); S.stats.estudio++; tarea('estudio'); apunta('にほんごを べんきょうしたよ。', 'Hemos estudiado japonés.'); guardar(); } else if (d.motivo === 'practica') cuida('estudio');
});
// si Kaito escucha, habla o da clase, se vuelve a la cara
socket.on('estado', d => { if (d.estado !== 'idle' && pantalla !== 'cara') ir('cara'); });
socket.on('modo_sensei', d => { if (d.activo && pantalla !== 'cara') ir('cara'); });
// tocar la capa también cuenta para no dormirse
P.addEventListener('pointerdown', () => document.dispatchEvent(new Event('keydown')));
const dormirse = window.kaitoDormirse;
if (dormirse) window.kaitoDormirse = f => { if (pantalla !== 'cara') ir('cara'); dormirse(f); };

alDia();
enciende();
