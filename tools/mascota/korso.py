
# ═════ N · KORSO, el caballo: castaño; el raro es de luna y el épico, un Tenma alado ═════
DEFS = DEFS.replace('</defs>', rad('castano', '#e0a26a', '#b4692f', '#7a3f1a') + rad('luna', '#ffffff', '#dbe6ff', '#93a8dc')
                    + lin('crin', '#6a4028', '#3a2012', '#1e0f08') + '</defs>')

def _herradura(x, y, k, col):
    d = 'M-11 10C-16-2-12-13 0-13S16-2 11 10'
    return (f'<g transform="translate({x} {y}) scale({k})">' + p(d, s='#00000055', w=9) + p(d, s=col, w=6.4)
            + ''.join(c(a, b, 1.1, '#5a3a10') for a, b in ((-11, 3), (-9, -6), (0, -12.5), (9, -6), (11, 3))) + '</g>')

def _korso(piel, crin, hocico, borde, iris, casco, mancha=True, frente='', bebe=False):
    P_, C = u(piel), u(crin)
    orejas = ''.join(p(f'M{64+a*14} 30Q{64+a*17} 6 {64+a*30} 0Q{64+a*36} 18 {64+a*29} 36Z', P_, borde, 1.8)
                     + p(f'M{64+a*20} 28Q{64+a*21} 14 {64+a*28} 8Q{64+a*30} 20 {64+a*27} 31Z', '#ff9db0') for a in (-1, 1))
    cara = 'M64 20C86 20 98 34 97 52C96 64 88 70 86 78C86 92 77 98 64 98S42 92 42 78C40 70 32 64 31 52C30 34 42 20 64 20Z'
    # la crin: larga por un lado y un flequillo que cae entre las orejas
    larga = (p('M44 24C20 30 16 52 24 66C14 70 14 84 26 90C24 80 34 78 34 70C30 56 34 38 52 28Z', C, borde, 1.6) if not bebe
             else p('M44 24Q30 26 30 40Q38 34 38 40Q42 28 54 26Z', C, borde, 1.4))
    flequillo = (p('M48 24C50 8 70 6 82 18C74 16 72 20 76 24C86 24 90 32 88 40C80 30 72 32 70 38C68 28 60 26 54 38C54 28 52 24 48 24Z', C, borde, 1.6) if not bebe
                 else p('M52 24Q54 8 62 18Q66 4 72 17Q82 10 76 28Q68 22 62 30Q60 22 52 24Z', C, borde, 1.4))
    cabeza = orejas + larga + p(cara, P_, borde, 2)
    if mancha: cabeza += p('M60 30Q64 24 68 30L70 70Q64 74 58 70Z', '#fff6ee')
    cabeza += p('M45 80C45 69 54 67 64 68S83 69 83 80C83 92 75 96 64 96S45 92 45 80Z', hocico, borde, 1.4)
    cabeza += ''.join(e(64 + a * 9, 79, 2.8, 3.8, '#3a1c14', f'transform="rotate({a*18} {64+a*9} 79)"') for a in (-1, 1))
    cabeza += p('M55 87q9 7 18 0', s='#3a1c14', w=2.2)
    cabeza += ojos(52, 18, 9.4 if bebe else 8, iris) + mofletes(66, 26) + flequillo + frente
    atras = orejas + p(cara, P_, borde, 2) + p('M54 22C40 40 46 62 40 78Q54 74 58 82Q66 70 74 78C70 60 84 40 74 22Z', C, borde, 1.6)
    torso = e(64, 97, 23, 22, P_, f'stroke="{borde}" stroke-width="1.6"') + e(64, 102, 13, 14, hocico, 'opacity=".75"')
    pata = lambda x, y0: (p(f'M{x} {y0}V112', s=borde, w=15) + p(f'M{x} {y0}V112', s=P_, w=12)
                          + p(f'M{x-7} 111h14l2 8q-9 3-18 0Z', casco, borde, 1.4) + p(f'M{x-6} 112h12', s='#fff6ee', w=2.4))
    manos = ('<g class="huellas" opacity="0">' + e(64, 117, 0, 0, 'none') + '</g>')
    cola = p('M82 100C106 94 122 108 114 124C112 116 106 116 106 122C100 112 92 112 82 110Z' if not bebe
             else 'M84 104Q100 96 104 108Q98 106 96 112Q92 108 84 110Z', C, borde, 1.6)
    sube = lambda d: f'<g transform="translate(0 -8)">{d}</g>'
    return {'tipo': 'pata', 'cabeza': sube(cabeza), 'atras': sube(atras), 'torso': torso, 'cola': cola,
            'bi': pata(51, 92), 'bd': pata(77, 92), 'pi': e(46, 108, 11, 12, P_, f'stroke="{borde}" stroke-width="1.4"') + e(43, 118, 9, 5, casco),
            'pd': e(82, 108, 11, 12, P_, f'stroke="{borde}" stroke-width="1.4"') + e(85, 118, 9, 5, casco)}

# normal: cabezada roja con su anilla
_n = _korso('castano', 'crin', '#f0cfa6', '#4a2410', '#6a3a10', '#3a2416')
_n['cabeza'] += '<g transform="translate(0 -8)">' + p('M33 62Q46 70 46 76M95 62Q82 70 82 76M46 74q18-8 36 0', s=u('rojo'), w=4) + c(46, 75, 3.6, u('oro'), 'stroke="#a8700a"') + c(82, 75, 3.6, u('oro'), 'stroke="#a8700a"') + '</g>'
_n['torso'] += p('M48 80q16 10 32 0', s=u('rojo'), w=5) + _herradura(64, 90, .42, u('oro'))

# raro: caballo de luna
_media = p('M68 34A8 8 0 1 1 60 46A10 10 0 0 0 68 34Z', u('oro'), '#a8700a', 1)
_r = _korso('luna', 'azulf', '#eef2ff', '#3a4a8a', '#3353d6', u('azulf'), mancha=False, frente=_media)
_r['torso'] += p('M48 80q16 10 32 0', s='#3353d6', w=5) + c(64, 87, 4.4, u('perla'), 'stroke="#3353d6"')
_r['cola'] += chispas((112, 96, .9), (122, 112, .6), (98, 90, .5), f='#e8fbff')

# épico: Tenma, el caballo alado
def _ala(a):
    o = ''.join(pluma(64 + a * 16, 94, a * g, l, 9, u('nieve')) for g, l in ((38, 62), (58, 66), (78, 60), (98, 48)))
    return o + ''.join(pluma(64 + a * 18, 94, a * g, l, 6, u('oro')) for g, l in ((48, 32), (70, 34), (92, 26)))
_s = _korso('nieve', 'oro', '#ffe9d6', '#8a5a18', '#c8281c', u('oro'), mancha=False,
            frente=c(64, 40, 5.6, u('rojo'), 'stroke="#a8700a" stroke-width="2"') + chispa(64, 40, .5, '#fff'))
_s['torso'] = _ala(-1) + _ala(1) + _s['torso']
_s['cola'] = _s['cola'] + llama(112, 108, .9, 'fuego', 40)
_s['torso'] += p('M44 82q20 18 40 0l-4 14q-16 10-32 0Z', u('rojo'), '#ffc93c', 2.2) + _herradura(64, 94, .46, u('oro'))

RIG['N'] = [_n, _r, _s]
BEBES['N'] = _korso('castano', 'crin', '#f6dcb8', '#4a2410', '#6a3a10', '#3a2416', bebe=True)
NUEVOS_PETS['N'] = (['Huevo', 'Korso potrillo', 'Korso', 'Korso de luna', 'Korso Tenma'],
                    huevo('castano', p('M20 78q10-9 22-2t22 0t22 0t22 0', s=u('crin'), w=7) + _herradura(64, 62, 1.35, u('oro'))))
