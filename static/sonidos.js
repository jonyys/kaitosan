// Sonidos de la cara: todo sintetizado con WebAudio (sin archivos). KaitoSonido.play("mordisco", i) / .gesto("feliz").
// Volumen = el del menú de arriba (el de la voz). Se pueden silenciar solo estos sonidos en Ajustes > Sonido. En clase (cara .sensei) no suena nada salvo los yenes.
(function () {
  let ac, out, destino, bus; // bus: la musiquita de paseo va aparte para poder cortarla en seco
  // Volumen del sistema (el del menú de arriba, el mismo que usa la voz): curva cuadrática como volumen_factor() de Python.
  // Se lee de /kiosko/config al cargar y cada 15 s (por si se cambia desde el panel); el menú avisa al instante con setSistema.
  let sis = 0; // hasta saber el volumen del sistema, en silencio
  let mudo = true; // hasta saber lo que dice Ajustes
  const ganancia = () => (sis / 100) ** 2;
  const leerSistema = () => fetch("/kiosko/config").then((r) => r.json()).then((c) => { if (typeof c.volumen === "number") { sis = c.volumen; if (out) out.gain.value = ganancia(); } mudo = c.sonidos_cara === false; }).catch(() => {});
  leerSistema();
  setInterval(leerSistema, 15000);

  // El altavoz solo admite un abridor a la vez y la voz de Python lo abre por su cuenta: al acabar cada sonido se suspende el
  // contexto (Chromium suelta el altavoz) y no se vuelve a abrir hasta el siguiente sonido.
  let fin = 0, idle = 0;
  const soltarAlAcabar = () => {
    clearTimeout(idle);
    idle = setTimeout(() => { if (ac) ac.suspend(); }, Math.max(0, fin - ac.currentTime) * 1000 + 400);
  };

  function init() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain();
      out.connect(ac.destination);
    }
    out.gain.value = ganancia();
    if (ac.state === "suspended") ac.resume();
    soltarAlAcabar(); // si el toque que lo despierta no suena, el altavoz también se suelta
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
    os.connect(g); g.connect(destino || out);
    os.start(s); os.stop(s + r + .05);
    fin = Math.max(fin, s + r + .05);
  }
  // Ruido filtrado (soplos, crujidos, golpes)
  function n(d, fq, { v = .5, w = 0, q = 1, tipo = "bandpass", to = fq, a = 0, lineal = false } = {}) {
    const s = ac.currentTime + w, b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = b; f.type = tipo; f.Q.value = q;
    f.frequency.setValueAtTime(fq, s);
    f.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.linearRampToValueAtTime(v, s + (a || .003));
    if (lineal) g.gain.linearRampToValueAtTime(0.0001, s + d); else g.gain.exponentialRampToValueAtTime(0.0001, s + d); // lineal: se apaga despacio, como los motores
    src.connect(f); f.connect(g); g.connect(destino || out);
    src.start(s);
    fin = Math.max(fin, s + d);
  }

  // un roce de pincel: ruido que entra y sale en arco (sin golpe) y con un grano que ondula
  function roce(w, d) {
    const sr = ac.sampleRate, N = Math.ceil(sr * d), b = ac.createBuffer(1, N, sr), x = b.getChannelData(0);
    let g = 1, meta = 1;
    for (let i = 0; i < N; i++) { if (i % Math.round(sr / 30) === 0) meta = 1 - .15 * Math.random(); g += (meta - g) * .004; x[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * i / N), 2.4) * g; }
    const s = ac.currentTime + w, src = ac.createBufferSource(), alto = ac.createBiquadFilter(), bajo = ac.createBiquadFilter(), m = ac.createGain();
    src.buffer = b; alto.type = "lowpass"; alto.frequency.value = 2200; bajo.type = "highpass"; bajo.frequency.value = 800; m.gain.value = .45;
    src.connect(alto); alto.connect(bajo); bajo.connect(m); m.connect(destino || out);
    src.start(s);
    fin = Math.max(fin, s + d);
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
    // Silbido de dibujos de quien duerme: un «uy» (sube y baja con un temblor) por cada z que sale; j = 0, 1, 2 (la última, la Z grande, más larga y grave)
    zzz(j = 0) {
      const f = [820, 760, 700][j], d = [.38, .42, .55][j];
      t(f, d * .5, { v: .13, a: d * .2, to: f * 1.3, r: d * .5 });
      t(f * 1.3, d * .5, { v: .13, a: .02, w: d * .5, to: f * .85, r: d * .5 });
      t(f * 2.02, d, { v: .015, a: d * .2, to: f * 1.9, r: d });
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
    // Fuegos artificiales: silbido que sube lo que tarda el cohete, y estallido con chisporroteo
    cohete(d = .8) { t(600, d, { v: .16, a: .08, to: 2100, r: d }); n(d, 1200, { v: .12, q: 2, to: 3500, a: .05 }); },
    petardo() {
      t(130, .5, { v: .8, to: 35 }); n(.7, 900, { tipo: "lowpass", v: .9, to: 90 });
      for (let i = 0; i < 28; i++) n(.025, 2000 + Math.random() * 5000, { v: .3 * (1 - i / 34), q: 4, w: .15 + Math.random() * .9 });
    },
    // Taiko: parche grave y seco, borde de madera, y el tic que marca el compás
    // Canción de festival para el juego del tambor: k = número de corchea (puede ser negativo: la entrada)
    fiesta(k = 0) {
      const p = ((k % 8) + 8) % 8;
      if ("x.xxx.xx"[p] === "x") { const v = p % 4 ? .05 : .09; t(2093, .09, { v, tipo: "square" }); t(2960, .06, { v: v * .6, tipo: "square" }); } // campana: chan-chiki
      if (p % 2 === 0) t(p % 4 ? 130 : 100, .16, { v: p % 4 ? .16 : .28, to: 55 }); // pulso grave
      if (p % 2) n(.04, 6000, { v: .08, q: 1, tipo: "highpass" });
      const f = [587, 0, 659, 784, 880, 0, 784, 0, 880, 988, 880, 784, 659, 0, 587, 0, 784, 0, 880, 988, 1175, 0, 988, 880, 784, 880, 659, 784, 587, 0, 0, 0][((k % 32) + 32) % 32];
      if (k >= 0 && f) { t(f, .25, { v: .17, a: .02, r: .3, tipo: "triangle" }); t(f * 2, .2, { v: .025, a: .03 }); } // flauta
    },
    // Despedida de la mascota que se va a Japón: musiquita suave de koto (pentatónica), cuatro compases de 2 s; k = compás
    despedida(k = 0) {
      const c = ((k % 4) + 4) % 4;
      const mel = [[659, 784, 880, 784, 659, 523, 587, 659], [659, 784, 659, 587, 523, 587, 659, 0], [784, 880, 784, 659, 587, 659, 784, 880], [784, 659, 587, 523, 587, 659, 523, 0]][c];
      mel.forEach((f, i) => { if (f) { t(f, .5, { v: .17, a: .01, r: .62, tipo: "triangle", w: i * .25 }); t(f * 2, .2, { v: .03, w: i * .25, r: .25 }); } });
      t([131, 110, 147, 131][c], 1.9, { v: .11, a: .08, r: 1.9 }); t([196, 165, 220, 196][c], 1.9, { v: .05, a: .1, r: 1.9, w: .02 });
    },
    // Pescar peces: el agua al mover la red, el papel que se rasga y la campana de «se acabó el tiempo»
    burbuja(k = 0) { t(420 + (k % 3) * 130, .09, { v: .35, to: 900 + (k % 3) * 160 }); },
    rota() { [0, .05, .09, .16].forEach((w, i) => n(.06, 3600 - i * 500, { v: .7 - i * .08, q: 1.6, to: 1200, w })); t(300, .45, { v: .3, to: 80, tipo: "sawtooth", w: .2 }); },
    pesca() { t(260, .13, { v: .5, to: 950 }); t(700, .08, { v: .25, w: .14, to: 1500 }); t(900, .07, { v: .18, w: .23, to: 1900 }); }, // «plop» y dos burbujas, sin el roce del que huye
    finTiempo() { [0, .22, .44].forEach((w) => t(988, .16, { v: .35, tipo: "square", w, r: .2 })); t(659, .5, { v: .35, tipo: "square", w: .68, r: .65 }); },
    // El pincel sobre el papel mientras escribe (d = segundos del trazo) y el golpe del sello
    pincel(d = .15) { roce(0, d); }, // una pincelada: suena una por cada trazo que se dibuja
    estampa() { t(130, .3, { v: 1, to: 45 }); n(.1, 900, { v: 1, tipo: "lowpass", to: 150 }); t(430, .09, { v: .55, to: 220, tipo: "triangle" }); n(.05, 2400, { v: .6, q: 1.2 }); },
    // Sello ganado, de santuario: la campana grande que resuena, un koto que sube en escala japonesa y la campanilla (rin) al final
    rin(w = 0) { [[1318, .16, 2.6], [2637, .05, 1.8], [3534, .025, 1.2], [1324, .08, 2.6]].forEach(([f, v, r]) => t(f, r, { v, r, w })); }, // dos parciales casi iguales: laten
    sello() {
      [[98, .5, 4.2], [98.8, .25, 4.2], [196, .14, 3], [271, .1, 2.6], [411, .05, 1.8]].forEach(([f, v, r]) => t(f, r, { v, r, a: .02 }));
      n(.25, 300, { v: .25, tipo: "lowpass", to: 90 }); // el golpe del mazo
      [440, 466, 587, 659, 880].forEach((f, i) => { const w = .9 + i * .28; t(f, .5, { v: .2, r: 1.1, w, tipo: "triangle" }); t(f * 2, .18, { v: .04, r: .3, w }); n(.012, 3500, { v: .06, q: 3, w }); });
      SONIDOS.rin(2.5);
    },
    // El avión que llega rodando por la pista, y el aviso de que se sube
    llegada() { n(1.5, 1900, { v: .8, q: .7, to: 350, a: .05 }); t(250, 1.4, { tipo: "sawtooth", v: .04, to: 110, r: 1.4 }); },
    ding() { t(1175, .55, { v: .22, r: .7 }); t(880, .8, { v: .22, w: .38, r: .9 }); },
    // El tren de aterrizaje que se recoge: zumbido de motor y golpe seco al encajar
    tren() { t(280, .5, { tipo: "sawtooth", v: .05, to: 140, r: .5 }); n(.12, 700, { v: .35, tipo: "lowpass", to: 150 }); t(110, .14, { tipo: "square", v: .3, to: 55, r: .16, w: .5 }); n(.1, 400, { v: .3, tipo: "lowpass", to: 120, w: .5 }); },
    // Despegue: los motores van subiendo, con el rugido grave y el silbido de turbina
    despegue() {
      n(3.6, 260, { v: 1.3, q: .8, to: 2800, a: 1.6, lineal: true });
      n(3.8, 500, { v: .8, tipo: "lowpass", q: .6, to: 1000, a: 1.2, lineal: true });
      t(80, 3.4, { tipo: "sawtooth", v: .1, to: 260, r: 3.4, a: 1.4 }); t(1200, 3, { v: .03, to: 3200, r: 3, a: 1.6, tipo: "triangle" });
    },
    // Musiquita de paseo, una por mapa (0 barrio, 1 playa, 2 montaña, 3 festival): cuatro compases; k = compás (uno cada 2 s)
    paseo([sitio, k] = [0, 0]) {
      const c = k % 4, notas = (mel, paso, d, o) => mel.forEach((f, i) => { if (f) t(f, d, { ...o, w: i * paso }); });
      if (sitio === 1) { // playa: vaivén lento, con las olas
        notas([[659, 784, 880, 784], [698, 880, 1047, 880], [659, 784, 880, 659], [587, 659, 523, 0]][c], .5, .45, { v: .13, a: .08, r: .6 });
        [131, 175, 131, 196].slice(c, c + 1).forEach((f) => { t(f, .9, { v: .12, a: .1, r: 1 }); t(f * 1.5, .9, { v: .08, a: .1, w: 1, r: .9 }); });
        n(1.9, 300, { v: .09, q: .5, to: 1400, a: .9, tipo: "lowpass" }); // ola
      } else if (sitio === 2) { // montaña: flauta tranquila en escala japonesa y pájaros
        notas([[440, 0, 523, 587], [659, 0, 587, 523], [440, 494, 523, 0], [330, 0, 440, 0]][c], .5, .55, { v: .15, a: .1, r: .75 });
        t([110, 131, 110, 82][c], 1.7, { v: .1, a: .3, r: 1.9 });
        if (c % 2) [0, .12, .24].forEach((w) => t(2600, .08, { v: .05, w: 1.2 + w, to: 3400 })); // pájaro
      } else if (sitio === 3) { // festival: tambor, campana y flauta
        notas([[587, 0, 659, 784, 880, 0, 784, 0], [880, 988, 880, 784, 659, 0, 587, 0], [784, 0, 880, 988, 1175, 0, 988, 880], [784, 880, 659, 784, 587, 0, 0, 0]][c], .25, .22, { v: .13, a: .02, r: .28, tipo: "triangle" });
        for (let p = 0; p < 8; p++) {
          if ("x.xxx.xx"[p] === "x") t(2093, .07, { v: p % 4 ? .025 : .045, w: p * .25, tipo: "square" });
          if (p % 2 === 0) t(p % 4 ? 130 : 100, .16, { v: p % 4 ? .13 : .24, to: 55, w: p * .25 });
        }
      } else { // barrio: silbido alegre con bajo y pasitos
        const bajo = [131, 175, 131, 196][c];
        notas([[523, 0, 659, 784, 880, 784, 659, 0], [698, 0, 880, 698, 784, 0, 659, 0], [523, 0, 659, 784, 1047, 880, 784, 0], [587, 659, 587, 494, 523, 0, 0, 0]][c], .25, .22, { v: .13, a: .02, r: .28, tipo: "triangle" });
        for (let i = 0; i < 4; i++) {
          t(i % 2 ? bajo * 1.5 : bajo, .3, { v: .12, w: i * .5, r: .4 });
          n(.04, i % 2 ? 900 : 600, { v: .1, w: i * .5 + .25, q: 2 }); // pasitos
        }
      }
    },
    bum() { n(.6, 700, { v: .9, tipo: "lowpass", q: .6, to: 60 }); t(180, .5, { v: .8, to: 30, tipo: "square" }); n(.12, 3000, { v: .5, q: .5 }); },
    don() { t(150, .45, { v: .95, to: 52 }); t(95, .35, { v: .6, to: 45 }); n(.07, 500, { tipo: "lowpass", v: .8, to: 120 }); },
    ka() { n(.035, 2300, { v: .7, q: 5 }); t(820, .06, { v: .3, to: 620, tipo: "triangle" }); n(.02, 5200, { v: .25, q: 8 }); },
    tic() { t(1250, .04, { v: .07, tipo: "triangle" }); },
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
    esquiva() { n(.32, 450, { v: .45, tipo: "bandpass", q: 1.4, to: 2800 }); n(.24, 2800, { v: .22, w: .2, tipo: "bandpass", q: 1.6, to: 700 }); }, // fiuuu: un pez que se escurre
    pufa() { n(.3, 1800, { v: .25, tipo: "highpass", q: .5, to: 3000 }); t(659, .14, { v: .25, w: .2, tipo: "triangle" }); t(988, .3, { v: .25, w: .32, tipo: "triangle" }); },
    temari() { [0, .38, .7, .95].forEach((w, i) => { t(220 - i * 20, .12, { v: .5 - i * .08, w, to: 90 }); n(.04, 900, { v: .2, w }); }); },
    koma() { t(120, 1.6, { v: .18, tipo: "sawtooth", to: 300, a: .5, r: 1.7 }); n(1.5, 400, { v: .12, q: 3, to: 900 }); },
    kendama() { t(260, .08, { v: .5, to: 120 }); t(780, .06, { v: .2, w: .01, tipo: "square" }); t(440, .1, { v: .3, w: .35, to: 200 }); },
    yen() { t(1319, .09, { v: .25, tipo: "square" }); t(1760, .45, { v: .25, w: .09, tipo: "square", r: .55 }); },
    gasto() { t(1760, .09, { v: .25, tipo: "square" }); t(1319, .45, { v: .25, w: .09, tipo: "square", r: .55 }); }, // al comprar: el de ganar con las dos notas al revés
    // Minijuegos de la cara
    juegoInicio() { [523, 659, 784, 1047].forEach((f, i) => t(f, .16, { v: .22, w: i * .09, tipo: "triangle", r: .25 })); },
    juegoTic() { t(880, .05, { v: .2, tipo: "square", r: .08 }); }, // cuenta atrás / aviso
    juegoYa() { t(1175, .22, { v: .25, tipo: "square", r: .3 }); },
    juegoAcierto(i = 0) { // i = racha: cada acierto seguido suena un poco más agudo
      const f = [523, 587, 659, 784, 880, 988][Math.min(i, 5)];
      t(f, .09, { v: .28, tipo: "triangle" }); t(f * 2, .3, { v: .18, w: .08, tipo: "triangle", r: .4 });
    },
    juegoFallo() { t(220, .12, { v: .3, tipo: "sawtooth", to: 150 }); t(150, .3, { v: .3, w: .12, tipo: "sawtooth", to: 90, r: .35 }); },
    juegoMira(d = 1) { const f = d < 0 ? 440 : 660; t(f, .22, { v: .25, tipo: "triangle", to: f * 1.04, r: .3 }); }, // Kaito mira a un lado: grave a la izquierda, agudo a la derecha
    juegoBote(i = 0) { t(240 + Math.min(i, 8) * 18, .11, { v: .45, to: 90 }); n(.04, 900, { v: .15 }); }, // temari: bote, un poco más agudo con la racha
    juegoCuerda(i = 0) { for (let k = 0; k < 4; k++) n(.025, 1900 + k * 140 + (i % 3) * 120, { v: .2, q: 4, w: k * .035 }); t(300 + (i % 6) * 40, .12, { v: .1, tipo: "triangle", to: 420 + (i % 6) * 40 }); }, // peonza: media vuelta de cuerda
    juegoFlecha(d = 0) { const f = [523, 659, 784, 988][d % 4]; t(f, .3, { v: .26, tipo: "triangle", r: .4 }); t(f * 2, .15, { v: .08, w: .02 }); }, // grulla: una nota por dirección
    juegoResultado(e = 0) { // e = estrellas 0..3
      if (e === 0) { [392, 330, 262].forEach((f, k) => t(f, .3, { v: .25, w: k * .22, tipo: "triangle", r: .4 })); return; }
      const notas = [[523, 659], [523, 659, 784], [523, 659, 784, 1047, 1319]][e - 1];
      notas.forEach((f, k) => t(f, .22, { v: .26, w: k * .11, tipo: "triangle", r: .45 }));
      if (e === 3) { SONIDOS.estrellitas(); t(2093, .6, { v: .1, w: .6, r: .8 }); }
    },
  };
  // Gesto de la cara -> sonido (los demás gestos, de momento mudos)
  // (dormirse no está aquí: sus respiraciones van con los parpadeos, en los pasos del gesto)
  const DE_GESTO = Object.fromEntries(["caricia", "cosquillas", "feliz", "sorpresa", "corazones", "guino", "rubor", "estrellitas", "ladeo", "saltito",
    "musica", "aburrido", "tripa", "seco", "apuro", "cremallera", "despertando", "despertandoRapido"].map((g) => [g, g]));

  function play(nombre, arg) {
    if (mudo || !sis || !SONIDOS[nombre]) return;
    // Mientras piensa o habla no suena nada: la voz es lo primero y el altavoz solo admite un abridor a la vez
    // La cremallera es la excepción: solo sale al mandarle callar, así que espera un pelín a que la voz suelte el altavoz
    const callar = nombre === "cremallera";
    if (!callar && document.querySelector(".face.speaking, .face.thinking")) return;
    if (nombre !== "yen" && document.querySelector(".face.sensei")) return;
    const suena = () => { try { init(); destino = null; if (nombre === "paseo" || nombre === "despedida") { if (!bus) { bus = ac.createGain(); bus.connect(out); } destino = bus; } SONIDOS[nombre](arg); soltarAlAcabar(); } catch (e) { /* sin audio: la cara sigue */ } };
    if (callar) setTimeout(suena, 150); else suena();
  }

  window.KaitoSonido = {
    play, init, nombres: Object.keys(SONIDOS),
    calla() { if (bus) { bus.disconnect(); bus = null; } },
    gesto(g) { if (DE_GESTO[g]) play(DE_GESTO[g]); },
    // Lo que cambia en Ajustes llega por socket y se aplica al momento
    ajustes(d) { if (typeof d.volumen === "number") this.setSistema(d.volumen); if (typeof d.sonidos_cara === "boolean") mudo = !d.sonidos_cara; },
    setSistema(v) { sis = Math.max(0, Math.min(100, +v || 0)); if (out) out.gain.value = ganancia(); },
  };
  // El primer toque desbloquea el audio (Chromium no deja sonar antes)
  window.addEventListener("pointerdown", init, { once: true, capture: true });
})();
