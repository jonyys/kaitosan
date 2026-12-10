# seis familias más (usa los ayudantes de epicas.py)
def suelo(rx=32): return e(64, 118, rx, 5, '#000', 'opacity=".3"')
K = '#2a1408'

# ═════ F · SHIBA → ŌKAMI ═════
def shiba(piel='naranja', claro='#fff3e0', marca=None, iris='#6a3a10', cerr=False, y=56, k=1):
    g = f'<g transform="translate(64 {y}) scale({k})">'
    for a in (-1, 1):
        g += p(f'M{a*34}-8L{a*31}-42Q{a*20}-38 {a*8}-28Z', u(piel)) + p(f'M{a*29}-15L{a*28}-33L{a*15}-27Z', claro)
    g += e(0, 2, 38, 32, u(piel)) + p('M-37 8Q-30-2-18 8Q-8 14 0 10Q8 14 18 8Q30-2 37 8Q30 34 0 34T-37 8Z', claro)
    g += e(-17, -12, 6, 4, claro) + e(17, -12, 6, 4, claro)
    if marca: g += p('M0-28q7 9 0 20q-7-11 0-20Z', marca) + p('M-34 2q10-2 16-9M34 2q-10-2-16-9M-30 16l11-1M30 16l-11-1', s=marca, w=3.4)
    g += ojos(0, 16, 6.8, iris, x=0, cerrado=cerr) + e(0, 13, 5.5, 4, K) + c(-1.5, 11.5, 1.4, '#fff') + boquita(20, 0, 1) + p('M-4 23q4 9 8 0Z', '#ff7a90') + mofletes(13, 27, x=0)
    return g + '</g>'
def rosca(piel): return p('M86 104C112 106 118 80 102 74C92 72 90 84 99 86', s=u(piel), w=13)
def cuerpo(piel, claro): return p('M42 118C36 92 48 76 64 76S92 92 86 118Z', u(piel)) + p('M54 118C50 100 56 90 64 90S78 100 74 118Z', claro) + e(50, 116, 9, 6, claro) + e(78, 116, 9, 6, claro)
def F1(): return huevo('naranja', p('M24 84q18-22 40 0t40 0v20q-40 24-80 0Z', '#fff3e0') + e(64, 58, 11, 9, '#fff3e0') + ''.join(c(x, y, 5, '#fff3e0') for x, y in ((49, 46), (59, 40), (70, 40), (80, 46))))
def F2(): return suelo(28) + cuerpo('naranja', '#fff3e0').replace('M42 118C36 92', 'M46 118C42 100') + shiba(y=70, k=.9)
def F3(): return suelo() + rosca('naranja') + cuerpo('naranja', '#fff3e0') + shiba() + p('M40 84q24 14 48 0l-24 22Z', u('rojo')) + p('M52 92h6M70 94h6M62 99h5', s='#fff', w=2.4)
def F4():
    return (c(64, 62, 62, u('a-fuego')) + suelo() + rosca('naranja') + cuerpo('naranja', '#fff3e0') + p('M40 90l-8 26 22-8M88 90l8 26-22-8', u('rojo')) + p('M48 88h32v18H48Z', u('rojo'), '#ffc93c', 2) + shiba(cerr=False)
            + p('M30 36C34 14 48 8 64 8S94 14 98 36Q64 24 30 36Z', u('noche'), '#ffc93c', 2.4) + p('M50 22C42 18 36 8 38 0C46 10 56 14 64 14S82 10 90 0C92 8 86 18 78 22Q64 16 50 22Z', u('oro')) + c(64, 20, 5, u('rojo')))
def F5():
    o = c(64, 60, 64, u('a-oro'))
    o += c(64, 52, 52, 'none', 'stroke="url(#oro)" stroke-width="6"') + ''.join(f'<g transform="rotate({a} 64 52)">' + llama(64, -4, .85, 'fuego') + '</g>' for a in range(0, 360, 45))
    o += p('M88 100C124 96 120 56 108 50C112 70 98 66 96 82C94 90 90 94 84 96Z', u('nieve')) + p('M108 50c2 10-2 14-6 14', s='#e0342c', w=4)
    o += cuerpo('nieve', '#fff') + p('M44 92q6 10 2 20M84 92q-6 10-2 20', s='#e0342c', w=4) + shiba('nieve', '#ffffff', '#e0342c', '#e8a014')
    return o + p('M42 86q22 16 44 0', s=u('rojo'), w=7) + c(64, 97, 8, u('perla')) + chispas((14, 100, 1), (114, 20, 1), (22, 18, .8))

# ═════ G · CONEJO → CONEJO LUNAR ═════
def conejo(piel='nieve', dentro='#ffb0c4', iris='#a8325a', y=68, k=1, marca=None):
    g = f'<g transform="translate(64 {y}) scale({k})">'
    for a in (-1, 1):
        g += f'<g transform="rotate({a*14} {a*14} -22)">' + e(a*15, -44, 10, 28, u(piel)) + e(a*15, -43, 5, 20, dentro) + '</g>'
    g += e(0, 0, 34, 29, u(piel))
    if marca: g += p('M0-26q6 7 0 17q-6-10 0-17Z', marca)
    g += ojos(0, 15, 7.4, iris, x=0) + p('M-4 9h8l-4 5Z', '#ff7a90') + boquita(18, 0, .8) + mofletes(11, 24, x=0)
    return g + '</g>'
def patas_c(piel): return e(64, 100, 24, 20, u(piel)) + e(48, 115, 12, 7, u(piel)) + e(80, 115, 12, 7, u(piel)) + c(90, 98, 9, '#fff')
def G1(): return huevo('perla', p('M70 40a22 22 0 10 14 34a19 19 0 01-14-34Z', '#ffe27a') + chispas((40, 56, 1), (50, 86, .7), (88, 92, .8)))
def G2(): return suelo(26) + e(64, 106, 18, 12, u('nieve')) + conejo(y=84, k=.82)
def G3(): return suelo() + patas_c('nieve') + conejo() + p('M46 92q18 10 36 0', s=u('rojo'), w=5) + c(64, 98, 5, u('oro'))
def G4():
    return (c(64, 62, 62, u('a-rosa')) + suelo() + patas_c('perla') + conejo('perla', '#ff8ab5', '#c0306a') + ''.join(f'<g transform="translate({x} {y})">' + ''.join(e(0, -5, 3.4, 5, '#ff9dc0', f'transform="rotate({a})"') for a in range(0, 360, 72)) + c(0, 0, 2.4, '#ffd45e') + '</g>' for x, y in ((32, 50), (96, 50), (24, 30)))
            + c(30, 100, 11, '#fff') + c(30, 86, 9, '#ffc6d8') + c(30, 74, 7, '#bfe8a8') + p('M30 66v50', s='#b9884a', w=2.4))
def G5():
    o = c(64, 60, 64, u('a-lila')) + c(64, 52, 50, u('perla'), 'opacity=".55"')
    o += p('M14 78C4 40 36 6 74 10C44 18 26 44 32 72C40 106 82 116 116 94C96 128 26 124 14 78Z', u('oro'))
    o += p('M18 30C-2 52 14 74 34 70M110 30c20 22 4 46-18 42', s=u('azulf'), w=5) + p('M18 30C40 2 88 2 110 30', s=u('rosaf') if False else u('rojo'), w=4)
    o += patas_c('nieve') + conejo('nieve', '#ffc23a', '#b02ac8', marca='#e0342c') + p('M52 33l4-9 8 6 8-6 4 9Z', u('oro')) + c(64, 33, 3, u('perla'))
    return o + c(64, 99, 8, u('perla')) + chispas((12, 16, 1), (114, 14, 1.1), (110, 108, .8), (20, 112, .7), f='#fff')

# ═════ H · TANUKI ═════
def tanuki(y=56, k=1, iris='#6a3a10', hoja=True, risa=False):
    g = f'<g transform="translate(64 {y}) scale({k})">'
    for a in (-1, 1): g += c(a*27, -24, 12, '#6a4428') + c(a*27, -23, 6, '#e8c39a')
    g += e(0, 2, 38, 31, u('ciervo'))
    for a in (-1, 1): g += p(f'M{a*3}-4C{a*14}-18 {a*34}-10 {a*34} 4C{a*30} 18 {a*14} 16 {a*5} 8Z', '#4a2c18')
    g += e(0, 19, 18, 13, '#fff0da') + ojos(0, 17, 6.6, iris, x=0) + e(0, 13, 5, 3.6, K) + c(-1.2, 12, 1.2, '#fff')
    g += (p('M-9 20q9 14 18 0Z', '#8a2a1c') + p('M-6 21h12l-2 3h-8Z', '#fff')) if risa else boquita(21, 0, .9)
    g += mofletes(13, 28, x=0)
    if hoja: g += p('M-4-27C-16-30-18-46-8-48C0-44 4-52 12-50C16-40 8-26-4-27Z', u('jade')) + p('M-4-27Q0-38 8-47', s='#0f6b3a', w=1.6)
    return g + '</g>'
def cola_t(): return p('M86 108C116 112 122 82 108 70C104 82 94 86 86 90Z', '#8a5a30') + p('M108 70q10 8 9 22M100 84q8 6 8 18', s='#3a2210', w=5)
def torso_t(r=26): return e(64, 98, r, 22, u('ciervo')) + e(64, 101, r*.65, 17, '#fff0da') + e(48, 117, 10, 6, '#4a2c18') + e(80, 117, 10, 6, '#4a2c18')
def H1(): return huevo('ciervo', p('M52 40C36 36 38 18 52 18C60 24 70 14 80 18C82 34 68 44 52 40Z', u('jade')) + e(48, 72, 14, 12, '#4a2c18') + e(80, 72, 14, 12, '#4a2c18') + e(64, 88, 12, 9, '#fff0da'))
def H2(): return suelo(28) + e(64, 106, 19, 13, u('ciervo')) + tanuki(76, .82)
def H3(): return suelo() + cola_t() + torso_t() + tanuki() + p('M58 104q6 5 12 0', s='#c9a070', w=2)
def H4():
    return (c(64, 62, 62, u('a-oro')) + suelo(36) + cola_t() + torso_t(30) + tanuki(hoja=False, risa=True) + p('M6 36Q64 -8 122 36Q96 44 64 30Q32 44 6 36Z', u('oro'), '#8a5a18', 2) + p('M22 32L64 8l42 24M64 8v22', s='#8a5a18', w=1.6)
            + f'<g transform="translate(24 94) rotate(-14)">' + e(0, 8, 12, 15, u('nieve')) + p('M-5-8h10v8h-10Z', u('nieve')) + p('M-8 4h16v12h-16Z', '#e0342c') + '</g>')
def H5():
    o = c(64, 60, 64, u('a-oro')) + ''.join(f'<g transform="translate({x} {y}) rotate({g})">' + e(0, 0, 10, 14, u('oro')) + p('M-5-6h10M-5 0h10M-5 6h10', s='#a8700a', w=1.4) + '</g>' for x, y, g in ((10, 36, -20), (118, 34, 22), (8, 76, 14), (120, 78, -16), (24, 12, 30), (104, 10, -28)))
    o += cola_t() + e(64, 96, 38, 27, u('ciervo')) + e(64, 99, 27, 22, u('oro')) + p('M64 86v26M52 99h24', s='#a8700a', w=3) + c(64, 99, 10, 'none', 'stroke="#a8700a" stroke-width="3"') + e(40, 119, 11, 6, '#4a2c18') + e(88, 119, 11, 6, '#4a2c18')
    o += tanuki(48, 1, '#e8a014', False, True) + p('M38 22C40 4 52-4 64-4S88 4 90 22Q64 12 38 22Z', u('rojo'), '#ffc93c', 2.4) + c(64, -4, 6, u('oro'))
    return o + p('M34 74q30 20 60 0', s=u('rojo'), w=7) + chispas((20, 112, 1), (110, 110, .9), (44, 8, .8))

# ═════ I · TORTUGA → GENBU ═════
def concha(piel, borde, y=88, k=1, picos=False):
    g = f'<g transform="translate(64 {y}) scale({k})">'
    if picos: g += ''.join(p(f'M{x-9} {yy}L{x} {yy-22}L{x+9} {yy}Z', u('azulf'), '#fff', 1) for x, yy in ((-34, -6), (-18, -22), (18, -22), (34, -6)))
    g += e(0, 6, 46, 30, u(borde)) + p('M-40 6C-40-24-18-34 0-34S40-24 40 6Q0 20-40 6Z', u(piel))
    g += p('M-12-22h24l8 15-8 14h-24l-8-14ZM-20-7L-38 0M20-7L38 0M-12-22L-20-31M12-22L20-31M-12 7L-18 13M12 7L18 13', s='#ffffff88', w=2.6)
    return g + '</g>'
def cabeza_t(y=56, k=1, piel='jade', iris='#2a6a30', fiero=False):
    return f'<g transform="translate(64 {y}) scale({k})">' + e(0, 0, 25, 22, u(piel)) + e(0, 9, 13, 9, '#e8ffd8', 'opacity=".7"') + ojos(-1, 11, 6.4, iris, x=0, fiero=fiero) + boquita(9, 0, .8) + mofletes(9, 17, x=0) + '</g>'
def aletas(piel): return e(24, 104, 15, 8, u(piel), 'transform="rotate(-25 24 104)"') + e(104, 104, 15, 8, u(piel), 'transform="rotate(25 104 104)"') + e(46, 116, 10, 7, u(piel)) + e(82, 116, 10, 7, u(piel))
def I1(): return huevo('jade', ''.join(p(f'M{x} {y}l10 6v12l-10 6l-10-6v-12Z', 'none', '#e8ffd8', 3) for x, y in ((52, 44), (76, 54), (58, 78), (84, 86), (36, 74))))
def I2(): return suelo(28) + aletas('jade') + concha('jade', 'oro', 98, .62) + cabeza_t(70, .95)
def I3(): return suelo(40) + aletas('jade') + concha('jade', 'oro') + cabeza_t(52)
def I4():
    o = c(64, 62, 62, u('a-azul')) + suelo(40)
    o += ''.join(p(f'M{x} 96C{x+d} 80 {x+d*2} 108 {x+d*2.4} 70', s=u(col), w=7) for x, d, col in ((88, 12, 'jade'), (92, 14, 'azulf'), (40, -12, 'jade'), (36, -14, 'azulf')))
    return o + aletas('jade') + concha('jade', 'nieve') + cabeza_t(52) + p('M46 66q-8 18-22 20M82 66q8 18 22 20', s='#fff', w=3) + p('M44 40q-10-10-6-18M84 40q10-10 6-18', s='#fff', w=4) + chispas((20, 30, .8), (108, 28, .8), f='#e8fbff')
def I5():
    o = c(64, 62, 64, u('a-lila'))
    o += aletas('noche') + concha('noche', 'oro', 90, 1.08, True)
    sierpe = 'M18 108C-6 80 8 40 34 40C20 60 34 72 50 70M108 106C134 74 112 34 96 24'
    o += p(sierpe, s='#062a2a', w=13) + p(sierpe, s=u('jade'), w=9)
    o += f'<g transform="translate(97 24)">' + e(0, 0, 15, 12, u('jade')) + ojos(-1, 6, 4, '#ffb020', x=0, fiero=True) + p('M-3 7l-2 7M3 7l2 7', s='#e0342c', w=2) + '</g>'
    o += cabeza_t(56, 1.05, 'noche', '#ff5a2a', True) + p('M50 38l-8-16 16 8M78 38l8-16-16 8', u('oro')) + c(64, 38, 5, u('perla'))
    return o + chispas((12, 20, 1), (118, 60, .8), (14, 118, .8), (112, 118, .9))

# ═════ J · GRULLA → TSURU DE ORO ═════
def grulla(piel='nieve', ala='nieve', punta='#33294f', corona='rojo', y=46, k=1, iris='#6a2a10'):
    g = f'<g transform="translate(64 {y}) scale({k})">'
    g += e(0, 0, 24, 22, u(piel)) + p('M-14-18Q0-34 14-18Q0-24-14-18Z', u(corona)) + c(0, -21, 5, u(corona))
    g += ojos(-1, 11, 6.2, iris, x=0) + p('M-5 8L0 22 5 8Q0 5-5 8Z', u('oro')) + mofletes(9, 18, x=0)
    return g + '</g>'
def cuerpo_g(piel, ala, punta, abre=0):
    o = ''
    for a in (-1, 1):
        o += f'<g transform="translate({64+a*14} 84) rotate({a*abre})">' + p(f'M0-6C{a*26}-14 {a*44}-2 {a*46} 14C{a*30} 8 {a*20} 18 0 18Z', u(ala), '#00000018', 1) + p(f'M{a*46} 14C{a*40} 4 {a*32} 4 {a*26} 10L{a*30} 22 {a*36} 14 {a*40} 24Z', punta) + '</g>'
    return o + p('M56 112v10M72 112v10M50 122h10M68 122h10', s='#c8791a', w=3) + e(64, 92, 20, 24, u(piel)) + p('M58 60h12v22h-12Z', u(piel))
def J1(): return huevo('nieve', p('M30 76L64 52l34 24-24 2-10 26-10-26Z', u('rojo')) + p('M64 52v52', s='#fff', w=2))
def J2(): return suelo(26) + e(64, 100, 21, 19, '#d9d3ea') + p('M56 116v6M72 116v6', s='#c8791a', w=3) + grulla('nieve', y=74, k=.9, corona='naranja')
def J3(): return suelo() + cuerpo_g('nieve', 'nieve', '#33294f') + grulla()
def J4():
    return c(64, 62, 62, u('a-rosa')) + c(64, 56, 40, u('fuego'), 'opacity=".5"') + suelo() + cuerpo_g('perla', 'perla', '#c9407a', -28) + grulla('perla', corona='rojo', iris='#a8325a') + p('M52 68q12 8 24 0', s=u('rojo'), w=5) + chispas((16, 28, .8), (112, 30, .8), f='#ffe0ee')
def J5():
    o = c(64, 62, 64, u('a-oro'))
    for a in (-1, 1):
        for i, (g, l) in enumerate(((22, 66), (48, 70), (74, 64), (100, 52), (126, 40))): o += pluma(64+a*14, 78, a*g, l, 10, u('oro' if i % 2 else 'nieve'))
    o += ''.join(f'<g transform="translate({x} {y}) scale({s})">' + p('M-12 0L-2-4 4-14 6-3 14-8 8 4 0 6Z', u(col)) + '</g>' for x, y, s, col in ((12, 20, 1, 'rojo'), (116, 22, 1.1, 'azulf'), (8, 100, .9, 'jade'), (118, 104, .9, 'arco')))
    o += cuerpo_g('nieve', 'oro', '#c8281c', -40) + p('M52 104q-8 14-20 18M64 108v18M76 104q8 14 20 18', s=u('oro'), w=6) + grulla(corona='rojo', iris='#c8281c')
    return o + p('M42 24l8-16 7 12 7-16 7 16 7-12 8 16Z', u('oro'), '#a8700a', 1.4) + c(64, 92, 8, u('perla')) + chispas((24, 108, 1), (104, 8, .9), (24, 6, .8))

# ═════ L · KAPPA → REY KAPPA ═════
def kappa(piel='jade', plato='azulf', y=56, k=1, iris='#1a4a30', pico='oro', pelo='#14463a'):
    g = f'<g transform="translate(64 {y}) scale({k})">'
    g += p('M-36-2L-44-18-30-20-34-34-18-28-14-38-4-28M36-2L44-18 30-20 34-34 18-28 14-38 4-28', pelo, pelo, 3) + e(0, 2, 35, 29, u(piel))
    g += e(0, -25, 19, 7, u(plato), 'stroke="#fff" stroke-width="2"') + e(-6, -27, 6, 2, '#fff', 'opacity=".8"')
    g += ojos(0, 15, 7.6, iris, x=0) + p('M-13 14Q0 6 13 14Q8 24 0 24T-13 14Z', u(pico)) + p('M-10 15q10 4 20 0', s='#8a5a10', w=1.4) + mofletes(12, 26, x=0)
    return g + '</g>'
def torso_k(piel='jade'): return e(88, 96, 12, 18, '#6a4428') + e(40, 96, 12, 18, '#6a4428') + e(64, 98, 22, 21, u(piel)) + e(64, 101, 14, 15, '#fff0b8') + p('M52 98h24M54 108h20', s='#d9b860', w=1.6) + e(48, 118, 11, 5, u(piel)) + e(80, 118, 11, 5, u(piel)) + p('M44 90q-12 6-14 16M84 90q12 6 14 16', s=u(piel), w=7)
def pepino(x, y, g): return f'<g transform="translate({x} {y}) rotate({g})">' + e(0, 0, 6, 17, '#4f9a3a') + p('M-2-11v4M2-2v4M-2 8v4', s='#bfe8a8', w=1.6) + '</g>'
def L1(): return huevo('jade', e(64, 40, 22, 9, u('azulf'), 'stroke="#fff" stroke-width="2"') + pepino(52, 82, 30) + pepino(80, 82, -30))
def L2(): return suelo(28) + e(64, 106, 18, 13, u('jade')) + e(64, 108, 11, 9, '#fff0b8') + kappa(y=76, k=.84)
def L3(): return suelo() + torso_k() + kappa() + pepino(100, 100, 24)
def L4():
    return (c(64, 62, 62, u('a-azul')) + suelo() + p('M20 18l78 96', s='#cfd8e0', w=5) + p('M20 18l12 6-8 6Z', '#eef4fa') + p('M90 104l12-8M94 110l10 12', s='#33294f', w=7) + torso_k('noche') + kappa('noche', 'azulf', iris='#c8281c', pico='oro', pelo='#171028')
            + p('M29 46q35-12 70 0v10q-35-10-70 0Z', u('rojo')) + p('M96 50l20-8-10 14 14 6-22 0Z', u('rojo')) + f'<g transform="translate(22 96)">' + p('M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4Z', '#cfd8e0') + c(0, 0, 2.4, '#33294f') + '</g>')
def L5():
    o = c(64, 60, 64, u('a-azul'))
    o += p('M4 120C-4 76 20 70 22 44C36 70 20 84 34 100M124 120c8-44-16-50-18-76c-14 26 2 40-12 56', u('azulf'))
    o += p('M38 78L14 126h100L90 78Z', u('rojo'), '#ffc93c', 3) + torso_k() + kappa(iris='#c8281c')
    o += p('M42 28l-4-26 14 12 12-18 12 18 14-12-4 26Z', u('oro'), '#a8700a', 1.6) + c(64, 18, 5, u('rojo')) + c(48, 20, 3, u('azulf')) + c(80, 20, 3, u('azulf'))
    o += p('M104 122V40M92 30q0 16 12 16t12-16M104 22v22', s=u('oro'), w=5) + c(64, 90, 8, u('perla'))
    return o + chispas((14, 20, 1), (114, 14, .9), (18, 108, .8), f='#e8fbff')

FILAS += [
    ('F · Shiba → Ōkami', [(F1, 'Huevo'), (F2, 'Cachorro'), (F3, 'Shiba'), (F4, 'Shiba samurái'), (F5, 'Ōkami, lobo divino')]),
    ('G · Conejo → Conejo lunar', [(G1, 'Huevo'), (G2, 'Gazapo'), (G3, 'Conejo'), (G4, 'Conejo dango'), (G5, 'Tsuki, conejo lunar')]),
    ('H · Tanuki', [(H1, 'Huevo'), (H2, 'Cría'), (H3, 'Tanuki'), (H4, 'Tanuki viajero'), (H5, 'Gran tanuki de la fortuna')]),
    ('I · Tortuga → Genbu', [(I1, 'Huevo'), (I2, 'Tortuguita'), (I3, 'Tortuga'), (I4, 'Minogame'), (I5, 'Genbu')]),
    ('J · Grulla → Tsuru de oro', [(J1, 'Huevo'), (J2, 'Pollito'), (J3, 'Grulla'), (J4, 'Grulla del alba'), (J5, 'Tsuru de oro')]),
    ('L · Kappa', [(L1, 'Huevo'), (L2, 'Cría'), (L3, 'Kappa'), (L4, 'Kappa ninja'), (L5, 'Rey kappa')]),
]
