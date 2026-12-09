// Sonidos de la cara: todo sintetizado con WebAudio (sin archivos). KaitoSonido.play("mordisco", i) / .gesto("feliz").
// Volumen y silencio se guardan en localStorage de la cara. En clase (cara .sensei) no suena nada salvo los yenes.
(function () {
  let ac, out;
  const LS = window.localStorage;
  const S = { vol: +(LS.getItem("kaito_sonido_vol") ?? 60), mudo: LS.getItem("kaito_sonido_mudo") === "1" };

  function init() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain();
      out.connect(ac.destination);
    }
    out.gain.value = S.vol / 100;
    if (ac.state === "suspended") ac.resume();
  }

  // Un tono: f Hz que se desliza a `to`, entra y se apaga exponencialmente. w = retraso en s.
  function t(f, d, { tipo = "sine", v = .5, a = 0, r = d, to = f, w = 0 } = {}) {
    const s = ac.currentTime + w, os = ac.createOscillator(), g = ac.createGain();
    os.type = tipo;
    os.frequency.setValueAtTime(f, s);
    os.frequency.exponentialRampToValueAtTime(Math.max(to, 20), s + d);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.linearRampToValueAtTime(v, s + 0.008 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, s + r);
    os.connect(g); g.connect(out);
    os.start(s); os.stop(s + r + .05);
  }
  // Ruido filtrado (soplos, crujidos, golpes)
  function n(d, fq, { v = .5, w = 0, q = 1, tipo = "bandpass", to = fq, a = 0 } = {}) {
    const s = ac.currentTime + w, b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = b; f.type = tipo; f.Q.value = q;
    f.frequency.setValueAtTime(fq, s);
    f.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.linearRampToValueAtTime(v, s + (a || .003));
    g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    src.connect(f); f.connect(g); g.connect(out);
    src.start(s);
  }

  const SONIDOS = {
    caricia() { t(330, .5, { v: .25, a: .15, to: 370, r: .6 }); t(495, .5, { v: .12, a: .15, w: .05, r: .6 }); },
    cosquillas() { for (let i = 0; i < 20; i++) t(700 + (i % 2) * 160, .07, { tipo: "square", v: .12, w: i * .085, to: 800 + (i % 2) * 200 }); },
    feliz() { t(523, .12, { v: .3, tipo: "triangle" }); t(784, .28, { v: .3, w: .1, tipo: "triangle" }); },
    sorpresa() { t(400, .18, { v: .3, to: 1200, tipo: "triangle" }); t(1200, .15, { v: .18, w: .18, to: 1000 }); },
    corazones() { // C1: besito
      n(.05, 3000, { v: .4, q: 2, to: 1500 });
      t(500, .09, { v: .4, to: 1000 }); t(1000, .12, { v: .3, w: .1, to: 600 });
      t(1568, .25, { v: .15, w: .22, r: .35, tipo: "triangle" });
    },
    // Silbidito de dormido: sube de tono al inspirar y baja al soltar el aire, flojito y con un soplo casi inaudible.
    // `soplo` es medio silbido (lo lanza la cara siguiendo el sube y baja de la cabeza); `respira` es el silbido entero (con los parpadeos).
    soplo({ dir = 1, dur = 2, v = .8 } = {}) {
      const a = dir > 0 ? [560, 760] : [760, 520];
      t(a[0], dur, { v: .13 * v, a: dur * .45, to: a[1], r: dur });
      t(a[0] * 2.01, dur, { v: .02 * v, a: dur * .45, to: a[1] * 2.01, r: dur });
      n(dur, 3500, { v: .02 * v, q: .6, tipo: "highpass", a: dur * .4 });
    },
    respira({ ins = 1.1, exh = 1.5, v = .8 } = {}) {
      SONIDOS.soplo({ dir: 1, dur: ins, v });
      setTimeout(() => SONIDOS.soplo({ dir: -1, dur: exh, v }), (ins + .1) * 1000);
    },
    guino() { t(1400, .07, { v: .3, to: 1900, tipo: "triangle" }); t(2300, .25, { v: .15, w: .09, r: .35 }); },
    rubor() { t(600, .6, { v: .2, a: .2, to: 720, r: .7, tipo: "triangle" }); t(900, .5, { v: .1, a: .2, w: .12, to: 1000, r: .6 }); },
    estrellitas() { [1568, 1976, 2349, 2637, 3136].forEach((f, i) => t(f, .3, { v: .14, w: i * .09, r: .4 })); t(4000, .5, { v: .05, w: .45, r: .6 }); },
    ladeo() { t(400, .15, { v: .25, to: 480, tipo: "triangle" }); t(520, .22, { v: .25, w: .17, to: 700, tipo: "triangle" }); },
    saltito() { t(200, .08, { v: .3, to: 150 }); t(300, .28, { v: .3, w: .18, to: 900 }); t(420, .1, { v: .2, w: .62, to: 300 }); t(300, .06, { v: .15, w: 1.05 }); },
    musica() { [659, 784, 659, 523, 587, 659, 784].forEach((f, i) => t(f, .35, { v: .22, w: i * .6, tipo: "triangle", r: .45 })); },
    aburrido() {
      t(350, .7, { v: .2, a: .3, to: 520, r: .8, tipo: "triangle", w: .9 }); t(520, .7, { v: .18, to: 260, r: .8, tipo: "triangle", w: 1.5 });
      n(.8, 700, { v: .35, q: .8, to: 250, a: .1, w: 2.2 });
    },
    tripa() { [.5, 1.2, 1.9].forEach((w) => { t(110, .55, { tipo: "sawtooth", v: .2, to: 60, a: .15, w }); n(.5, 250, { tipo: "lowpass", v: .4, to: 120, a: .15, w }); }); },
    seco() { [.7, 1.5].forEach((w) => { n(.03, 2500, { v: .25, w }); t(200, .1, { v: .35, to: 140, w: w + .03 }); }); },
    apuro() { t(500, .15, { v: .25, to: 400, tipo: "triangle" }); t(420, .2, { v: .25, w: .18, to: 330, tipo: "triangle" }); t(1800, .1, { v: .12, w: 1.1 }); },
    cremallera() {
      for (let i = 0; i < 14; i++) n(.02, 2200 + i * 120, { v: .35, q: 3, w: .28 + i * .05 });
      [1.3, 1.56, 1.82].forEach((w, i) => t(i % 2 ? 220 : 250, .14, { v: .3, tipo: "triangle", w }));
    },
    despertando(k = 1) { n(.6 * k, 300, { v: .6, q: .8, to: 900, a: .5 * k }); t(330, .3 * k, { v: .2, w: .8 * k, to: 440, tipo: "triangle" }); [1.2, 1.6].forEach((w) => t(900, .05, { v: .1, w: w * k })); },
    despertandoRapido() { SONIDOS.despertando(.6); },
    mordisco(i = 0) { // M3: ñam de dibujos; i = nº de bocado (sube un poco el tono)
      const k = i % 3;
      t(300 + k * 60, .07, { v: .5, to: 140, tipo: "triangle" });
      t(220 + k * 40, .1, { v: .45, w: .09, to: 420 + k * 60, tipo: "triangle" });
    },
    beber() { t(280, .14, { v: .4, to: 520 }); t(560, .08, { v: .1, w: .03, to: 900 }); },
    pufa() { n(.3, 1800, { v: .25, tipo: "highpass", q: .5, to: 3000 }); t(659, .14, { v: .25, w: .2, tipo: "triangle" }); t(988, .3, { v: .25, w: .32, tipo: "triangle" }); },
    temari() { [0, .38, .7, .95].forEach((w, i) => { t(220 - i * 20, .12, { v: .5 - i * .08, w, to: 90 }); n(.04, 900, { v: .2, w }); }); },
    koma() { t(120, 1.6, { v: .18, tipo: "sawtooth", to: 300, a: .5, r: 1.7 }); n(1.5, 400, { v: .12, q: 3, to: 900 }); },
    kendama() { t(260, .08, { v: .5, to: 120 }); t(780, .06, { v: .2, w: .01, tipo: "square" }); t(440, .1, { v: .3, w: .35, to: 200 }); },
    yen() { t(1319, .09, { v: .25, tipo: "square" }); t(1760, .45, { v: .25, w: .09, tipo: "square", r: .55 }); },
  };
  // Gesto de la cara -> sonido (los demás gestos, de momento mudos)
  // (dormirse no está aquí: sus respiraciones van con los parpadeos, en los pasos del gesto)
  const DE_GESTO = Object.fromEntries(["caricia", "cosquillas", "feliz", "sorpresa", "corazones", "guino", "rubor", "estrellitas", "ladeo", "saltito",
    "musica", "aburrido", "tripa", "seco", "apuro", "cremallera", "despertando", "despertandoRapido"].map((g) => [g, g]));

  function play(nombre, arg) {
    if (S.mudo || !S.vol || !SONIDOS[nombre]) return;
    if (nombre !== "yen" && document.querySelector(".face.sensei")) return;
    try { init(); SONIDOS[nombre](arg); } catch (e) { /* sin audio: la cara sigue */ }
  }

  window.KaitoSonido = {
    play, init, nombres: Object.keys(SONIDOS),
    gesto(g) { if (DE_GESTO[g]) play(DE_GESTO[g]); },
    get vol() { return S.vol; }, get mudo() { return S.mudo; },
    setVol(v) { S.vol = Math.max(0, Math.min(100, Math.round(v))); LS.setItem("kaito_sonido_vol", S.vol); if (out) out.gain.value = S.vol / 100; },
    setMudo(m) { S.mudo = !!m; LS.setItem("kaito_sonido_mudo", S.mudo ? "1" : "0"); },
  };
  // El primer toque desbloquea el audio (Chromium no deja sonar antes)
  window.addEventListener("pointerdown", init, { once: true, capture: true });
})();
