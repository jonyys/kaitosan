# piezas articuladas de cada familia (se ejecuta en el espacio de nombres de epicas.py).
# Coordenadas 128x128, suelo en y=118. La cabeza se dibuja centrada en (64,56).

def cab_kyubi():
    N, T = '#1c0d06', '#ffb347'
    o = '<g transform="translate(64 56)">'
    o += p('M-33-8L-50-62Q-24-48-10-28Z', u('naranja'), '#8a3a10', 1.2) + p('M33-8L50-62Q24-48 10-28Z', u('naranja'), '#8a3a10', 1.2) + p('M-30-17L-45-55Q-27-43-17-28Z M30-17L45-55Q27-43 17-28Z', N)
    o += p('M-38 0C-37-24-18-32 0-32S37-24 38 0L52 8 40 13 49 22 32 23C24 32 12 37 0 37S-24 32-32 23L-49 22-40 13-52 8Z', u('naranja'), '#8a3a10', 1.2) + p('M-30 10C-18 6-8 10 0 18C8 10 18 6 30 10C26 26 14 36 0 36S-26 26-30 10Z', T)
    for k in (-1, 1):
        o += p(f'M{k*5} 5Q{k*14}-13 {k*31}-11L{k*40}-30Q{k*37}-8 {k*27} 6Q{k*15} 13 {k*5} 5Z', N) + p(f'M{k*8} 3Q{k*15}-8 {k*28}-7Q{k*24} 8 {k*8} 3Z', '#ff3b1f') + e(k*17, -1, 1.7, 5.4, N) + c(k*14.5, -3.5, 1.7, '#fff')
    return o + p('M-5 12Q0 9 5 12L0 18Z', N) + p('M-22 19Q0 25 22 19Q15 35 0 35S-15 35-22 19Z', '#6a140c', N, 1.8) + p('M-18 21l4 7 3-6ZM18 21l-4 7-3-6Z', '#fff') + '</g>'

def cab_dragon():
    o = ''
    for a in (-1, 1):
        o += p(f'M{64+a*15} 40C{64+a*22} 24 {64+a*32} 24 {64+a*36} 18C{64+a*35} 26 {64+a*40} 26 {64+a*43} 26C{64+a*34} 32 {64+a*30} 38 {64+a*24} 46Z', u('oro'))
        o += p(f'M{64+a*22} 52Q{64+a*46} 44 {64+a*40} 62Q{64+a*36} 58 {64+a*36} 66Q{64+a*40} 72 {64+a*26} 74Z', u('fuego'))
    o += p('M34 58C32 40 48 32 64 32S96 40 94 58C94 68 90 70 90 76C88 88 76 90 64 90S40 88 38 76C38 70 34 68 34 58Z', u('jade')) + e(64, 76, 20, 13, '#fff0b8') + c(56, 71, 2.6, '#0b3b44') + c(72, 71, 2.6, '#0b3b44')
    return o + p('M52 81q12 8 24 0', s='#0b3b44', w=2.2) + p('M56 84l3 5 3-4M66 85l3 4 3-5', '#fff') + ojos(54, 14, 7.6, '#ffb020', x=64) + p('M52 40l12-12 12 12', u('fuego'))

def cab_ave(cuerpo, cresta, iris, tripa):
    return ''.join(pluma(64, 42, g, l, 6, u(cresta)) for g, l in ((-34, 22), (34, 22), (-14, 30), (14, 30), (0, 36))) + e(64, 60, 29, 27, u(cuerpo)) + e(64, 70, 18, 14, tripa) + ojos(55, 12, 6, iris) + p('M57 64q7-5 14 0l-7 10Z', u('oro')) + mofletes(65, 21)

def cab_pez(base, aleta, manchas):
    return p('M44 34Q64 6 84 34Z', u(aleta)) + e(64, 58, 33, 30, u(base)) + manchas + ojos(54, 15, 8, '#2a4a8a') + e(64, 72, 7, 5, '#ff8a8a') + e(64, 72, 3.4, 2.4, '#5a1420') + mofletes(68, 25) + p('M50 74q-12 4-14 16M78 74q12 4 14 16', s='#e8a05a', w=2.4)

def cabezas(f):
    cz = lambda *a: cabeza_zorro(64, 56, 1, *a)
    sh = lambda *a, **k: shiba(y=54, **k) if not a else shiba(*a, y=54, **k)
    kabuto = p('M30 34C34 12 48 6 64 6S94 12 98 34Q64 22 30 34Z', u('noche'), '#ffc93c', 2.4) + p('M50 20C42 16 36 6 38-2C46 8 56 12 64 12S82 8 90-2C92 6 86 16 78 20Q64 14 50 20Z', u('oro')) + c(64, 18, 5, u('rojo'))
    corona = lambda y: p(f'M46 {y}l-3-18 10 8 11-13 11 13 10-8-3 18Z', u('oro'), '#a8700a', 1.4) + c(64, y - 6, 3.4, u('rojo'))
    cinta = p('M30 42q34-14 68 0v9q-34-11-68 0Z', u('rojo'))
    sugegasa = p('M14 38Q64-4 114 38Q90 45 64 32Q38 45 14 38Z', u('oro'), '#8a5a18', 2)
    flores = ''.join(c(x, y, 5, '#ff9dc0') + c(x, y, 2, '#ffd45e') for x, y in ((34, 26), (94, 26), (46, 16)))
    return {
        'A': [cz(), cz('nieve', '#ffffff', '#3a8fd8', '#2f8fe0', '#2a78c8'), cab_kyubi()],
        'B': [cab_pez('carpa', 'rojo', p('M42 38q22-18 40 2q-18 16-40-2Z', u('rojo'))), cab_pez('oro', 'oro', p('M44 40q20-14 40 0', s='#fff6c4', w=4)), cab_dragon()],
        'C': [cab_ave('naranja', 'fuego', '#8a2a10', '#ffe9b0'), cab_ave('nieve', 'azulf', '#2a78c8', '#e8f6ff'), cab_ave('oro', 'arco', '#c8281c', '#fff6d8')],
        'D': [ciervo(54, 1.06, 'ciervo', '#fff3e0', '#a8743c'), ciervo(54, 1.06, 'nieve', '#fff', '#c98a3c', False) + flores, ciervo(54, 1.04, 'jade', '#fff0b8', u('oro'), False) + c(64, 28, 5, u('perla'))],
        'E': [gato(54, 1, 'noche', '#8a80b0', '#ffc93c'), gato(54, 1, 'nieve', '#fff', '#2a9a6a'), gato(54, 1, 'noche', '#6a5f8e', '#5ff0ff', '#e0342c', '#5fd4ff') + llama(64, 12, .8)],
        'F': [sh(), sh() + kabuto, shiba('nieve', '#ffffff', '#e0342c', '#e8a014', y=54) + c(64, 20, 5, u('rojo'))],
        'G': [conejo(y=64), conejo('perla', '#ff8ab5', '#c0306a', y=64) + flores, conejo('nieve', '#ffc23a', '#b02ac8', y=64, marca='#e0342c') + corona(32)],
        'H': [tanuki(54), tanuki(54, hoja=False, risa=True) + sugegasa, tanuki(54, 1, '#e8a014', False, True) + p('M38 30C40 12 52 4 64 4S88 12 90 30Q64 20 38 30Z', u('rojo'), '#ffc93c', 2.4)],
        'I': [cabeza_t(56, 1.25), cabeza_t(56, 1.25) + p('M44 38q-10-12-6-22M84 38q10-12 6-22', s='#fff', w=4), cabeza_t(56, 1.25, 'noche', '#ff5a2a', True) + p('M48 34l-8-18 18 10M80 34l8-18-18 10', u('oro')) + c(64, 30, 6, u('perla'))],
        'J': [grulla(y=54, k=1.2), grulla('perla', corona='rojo', iris='#a8325a', y=54, k=1.2), grulla(corona='rojo', iris='#c8281c', y=54, k=1.2) + corona(28)],
        'K': [cabeza_kaito(-4, .82), cabeza_kaito(-4, .82, 'sonrisa'), cabeza_kaito(-4, .82, 'risa')],
        'L': [kappa(y=56), kappa('noche', 'azulf', iris='#c8281c', pelo='#171028') + cinta, kappa(iris='#c8281c') + corona(30)],
    }[f]

# cuerpo: tipo, color, tripa, patas, orejas (para la espalda), cola
PIEL = {
    'A': [('naranja', '#fff6e6', '#4a2410'), ('nieve', '#fff', '#fff3e2'), ('naranja', '#ffb347', '#1c0d06')],
    'B': [('carpa', '#fff', 'rojo'), ('oro', '#fff6c4', 'oro'), ('jade', '#fff0b8', '#0f6b6a')],
    'C': [('naranja', '#ffe9b0', '#c8791a'), ('nieve', '#e8f6ff', '#2a78c8'), ('oro', '#fff6d8', '#c8281c')],
    'D': [('ciervo', '#fff3e0', '#3a1c10'), ('nieve', '#fff', '#c9567a'), ('jade', '#fff0b8', '#ffc93c')],
    'E': [('noche', '#8a80b0', '#fff6ee'), ('nieve', '#fff', '#fff3e2'), ('noche', '#6a5f8e', '#33294f')],
    'F': [('naranja', '#fff3e0', '#fff3e0'), ('naranja', '#fff3e0', '#fff3e0'), ('nieve', '#fff', '#fff3e2')],
    'G': [('nieve', '#fff', '#fff'), ('perla', '#fff', '#fff'), ('nieve', '#fff', '#fff')],
    'H': [('ciervo', '#fff0da', '#4a2c18')] * 3,
    'I': [('jade', '#fff0b8', '#2fbf8f'), ('jade', '#e8ffd8', '#2fbf8f'), ('noche', '#8a80b0', '#171028')],
    'J': [('nieve', '#fff', '#c8791a'), ('perla', '#fff', '#c8791a'), ('nieve', '#fff6c4', '#c8791a')],
    'K': [('nieve', '#14303a', '#33414f'), ('noche', '#4fb8e8', '#1c2f3d'), ('noche', '#ffc93c', '#1c2f3d')],
    'L': [('jade', '#fff0b8', 'jade'), ('noche', '#fff0b8', 'noche'), ('jade', '#fff0b8', 'jade')],
}
TIPO = {'B': ['pez', 'pez', 'pata'], 'C': ['ave'] * 3, 'J': ['ave'] * 3, 'K': ['persona'] * 3}
OREJA = {'A': 'punta', 'E': 'punta', 'F': 'punta', 'G': 'larga', 'D': 'redonda', 'H': 'redonda'}

def col_(x): return x if x.startswith('#') else u(x)

def rig(f, i):
    base, tripa, pie = PIEL[f][i]
    t = TIPO.get(f, ['pata'] * 3)[i]
    B, T, Z = u(base), tripa, col_(pie)
    linea = '#00000022'
    r = {'cabeza': cabezas(f)[i], 'tipo': t}
    # cabeza vista por detrás (para el giro)
    ear = OREJA.get(f)
    atras = ''
    if ear == 'punta': atras = p('M32 46L28 10 56 32ZM96 46l4-36-28 22Z', B)
    elif ear == 'larga': atras = e(50, 14, 10, 30, B, 'transform="rotate(-12 50 40)"') + e(78, 14, 10, 30, B, 'transform="rotate(12 78 40)"')
    elif ear == 'redonda': atras = c(38, 32, 12, B) + c(90, 32, 12, B)
    if f == 'K': atras += c(64, 56, 36, '#c9652a') + p('M40 36q24-16 48 0M36 60q8 14 6 26M64 62v28M92 60q-8 14-6 26', s='#f5ab5c', w=4)
    else: atras += e(64, 58, 35, 31, B) + p('M54 30q10-10 20 0', s='#ffffff66', w=4)
    r['atras'] = atras
    # cola
    if t == 'pez': r['cola'] = p('M64 74C40 66 20 40 30 22C40 38 52 42 64 40C76 42 88 38 98 22C108 40 88 66 64 74Z', u(PIEL[f][i][2]), linea, 1)
    elif t == 'ave': r['cola'] = ''.join(pluma(64, 100, g, 40, 8, u('fuego' if i == 0 else 'azulf' if i == 1 else 'arco') if f == 'C' else B) for g in (130, 180, 230))
    elif f == 'A' and i: r['cola'] = ''.join(cola(g, .8, B, '#8fdcff' if i == 1 else B, 78, 106, .8) for g in ((-10, 25, 55) if i == 1 else (-70, -45, -20, 5, 25, 45, 65, 85, 105)))
    elif f in 'AF': r['cola'] = cola(48, .72, B, '#fff6e6', 80, 108)
    elif f == 'E': r['cola'] = p('M82 110C112 108 112 82 102 70', s=B, w=11) + (p('M46 110C16 108 16 82 26 70', s=B, w=11) if i == 2 else '')
    elif f == 'H': r['cola'] = p('M84 108C114 114 122 82 106 70C102 82 92 88 84 92Z', '#8a5a30') + p('M106 70q10 8 9 22', s='#3a2210', w=5)
    elif f == 'G': r['cola'] = c(90, 106, 11, '#fff', 'stroke="#e0d0c0"')
    elif f in 'DI': r['cola'] = p('M84 108q16 2 18-10', s=B, w=9)
    elif f == 'B': r['cola'] = p('M82 106C118 116 124 78 104 70', s=B, w=12) + p('M104 70l-2-16 14 12Z', u('fuego'))
    else: r['cola'] = ''
    # torso
    if f == 'I': torso = e(64, 98, 32, 25, u('oro' if i != 1 else 'nieve')) + e(64, 98, 24, 19, B) + p('M54 88h20l7 11-7 11H54l-7-11Z', 'none', '#ffffff99', 2.4)
    elif t == 'persona': torso = p('M44 116C42 88 52 78 64 78S86 88 84 116Z', B) + p('M56 80l8 14 8-14Z', col_(T)) + (c(64, 98, 5, u('perla')) if i else p('M64 94v20', s='#c8a860', w=2))
    elif t == 'pez': torso = ''
    elif t == 'ave': torso = e(64, 98, 22, 20, B) + e(64, 102, 13, 13, col_(T))
    else: torso = e(64, 97, 23, 23, B) + e(64, 101, 14, 16, col_(T))
    r['torso'] = torso
    # brazos (pivote en el hombro) y patas traseras (pivote en la cadera)
    for lado, a, hx in (('bi', -1, 52), ('bd', 1, 76)):
        if t == 'ave': r[lado] = p(f'M{hx} 90C{hx+a*20} 88 {hx+a*34} 100 {hx+a*34} 116C{hx+a*22} 108 {hx+a*12} 116 {hx} 108Z', B, '#00000026', 1.2)
        elif t == 'pez': r[lado] = p(f'M{hx+a*14} 68C{hx+a*34} 62 {hx+a*40} 80 {hx+a*34} 92C{hx+a*26} 82 {hx+a*18} 86 {hx+a*10} 80Z', u(PIEL[f][i][2]), linea, 1)
        else:
            mano = u('piel') if t == 'persona' else Z
            r[lado] = p(f'M{hx} 90L{hx} 112', s=B, w=13) + e(hx, 115, 8, 6.4, mano, f'stroke="{linea}"') + f'<g class="huellas" opacity="0">' + e(hx, 117, 3.6, 2.8, '#ff9db0') + ''.join(c(hx + d, 111.6, 1.6, '#ff9db0') for d in (-4, 0, 4)) + '</g>'
    for lado, a, hx in (('pi', -1, 50), ('pd', 1, 78)):
        if t == 'pez': r[lado] = ''
        elif t == 'ave': r[lado] = p(f'M{hx+(3 if a<0 else -3)} 108v10', s=Z, w=4) + p(f'M{hx-5} 119h14', s=Z, w=3.6)
        elif t == 'persona': r[lado] = p(f'M{hx} 106v10', s=Z, w=13) + e(hx + a * 2, 118, 9, 5, '#2a1a10')
        else: r[lado] = e(hx, 108, 11, 12, B) + e(hx + a * 3, 117, 10, 6, Z, f'stroke="{linea}"')
    return r

RIG = {f: [rig(f, i) for i in range(3)] for f in PIEL}
