# Dibujos que sustituyen o amplían los de rig.py (se ejecuta en su espacio). Ryū: serpiente de mar (la carpa que remontó la cascada). Se ejecuta en el espacio de rig.py.
DEFS = DEFS.replace('</defs>', lin('mar', '#a8e4ff', '#3a93e0', '#1b4a96') + '</defs>')
_O = '#123a70'  # contorno

def _tramo(d, w):  # un trozo de serpiente: contorno, lomo y tripa clara
    return p(d, s=_O, w=w + 3) + p(d, s='#3a93e0', w=w) + p(d, s='#fff0b8', w=w * .42) + p(d, s='#d9b860', w=w * .42, x='stroke-dasharray="1.6 6" opacity=".8"').replace('stroke-linecap="round"', 'stroke-linecap="butt"')

def _cabeza():
    o = p('M52 34L40 6 58 22 64 0 70 22 88 6 76 34Z', u('mar'), _O, 2)                      # cresta de tres puntas
    o += p('M57 30L50 17 60 24 64 11 68 24 78 17 71 30Z', u('rojo'))                           # el rojo de la carpa
    for a in (-1, 1):                                                                           # aletas de las mejillas
        o += p(f'M{64+a*28} 44L{64+a*54} 32 {64+a*42} 50 {64+a*56} 56 {64+a*38} 62 {64+a*46} 76 {64+a*24} 68Z', '#fff6e0', _O, 1.6)
    o += p('M30 50C30 30 46 24 64 24S98 30 98 50C98 62 94 66 92 72C88 86 76 90 64 90S40 86 36 72C34 66 30 62 30 50Z', u('mar'), _O, 2)
    o += '<g class="bo-a">' + p('M43 63Q64 55 85 63Q84 86 64 87T43 63Z', '#8a1c2c', _O, 2) + e(64, 80, 11, 5, '#ff7a90')   # bocaza
    o += p('M47 63l4 10 5-11ZM81 63l-4 10-5-11ZM53 82l3-7 4 9ZM75 82l-3-7-4 9Z', '#fff') + '</g>'     # colmillos
    o += '<g class="bo-d">' + p('M46 70q18 12 36 0', s=_O, w=3) + p('M51 73l3 7 3-5ZM77 73l-3 7-3-5Z', '#fff') + '</g>'
    o += c(56, 55, 1.8, _O) + c(72, 55, 1.8, _O)
    for a in (-1, 1):                                                                           # bigotes largos
        o += p(f'M{64+a*17} 60C{64+a*34} 58 {64+a*44} 70 {64+a*40} 90q{a*-1} 6 {a*5} 9', s=u('oro'), w=3.2)
    return o + ojos(43, 17, 7.6, '#ff5a2a', x=64, fiero=True)

RIG['B'][2] = {
    'tipo': 'pez', 'cabeza': f'<g transform="translate(0 -2)">{_cabeza()}</g>',
    'atras': p('M52 34L40 6 58 22 64 0 70 22 88 6 76 34Z', u('mar'), _O, 2) + e(64, 56, 34, 32, u('mar'), f'stroke="{_O}" stroke-width="2"') + p('M64 30v50', s='#a8e4ff', w=4),
    'torso': p('M40 92l-14-6 8 12M88 112l8 12 4-14', u('rojo')) + _tramo('M64 74C64 90 34 84 32 100S52 118 72 114S96 108 100 98', 19),
    'cola': _tramo('M92 106C110 102 114 90 108 78', 12) + p('M108 80C96 70 96 56 98 46Q106 58 110 62Q112 50 122 44C124 60 120 76 108 80Z', '#fff6e0', _O, 1.8),
    'bi': p('M50 88C36 80 22 82 16 92Q28 90 30 96Q38 90 50 98Z', '#fff6e0', _O, 1.6), 'pi': '', 'pd': '',
    'bd': p('M78 88C92 80 106 82 112 92Q100 90 98 96Q90 90 78 98Z', '#fff6e0', _O, 1.6),
}

# ═════ J · PINGÜINO MARINERO (sustituye a la grulla) ═════
_N = '#10233f'

def _gorra(banda, tela='#ffffff', insignia=''):
    return (p('M34 22Q34-2 64-2T94 22Q64 12 34 22Z', tela, _N, 2) + p('M36 16Q64 5 92 16', s=banda, w=4)
            + p('M32 23Q64 10 96 23L94 29Q64 17 34 29Z', tela, _N, 2) + insignia)

def _ojos_p():  # casi todo negro, un filo blanco y un brillo pequeño; planos por arriba
    uno = lambda x: (p(f'M{x-12} 40L{x+12} 40Q{x+13} 60 {x} 61T{x-12} 40Z', '#fff', _N, 1.6)
                     + p(f'M{x-10} 41L{x+10} 41Q{x+11} 58 {x} 58.5T{x-10} 41Z', '#0b0b12') + c(x - 4, 46, 2.4, '#fff'))
    return capas(uno(48) + uno(80), [(48, 50, 9), (80, 50, 9)])

def _cabeza_p(piel, banda, tela, insignia=''):
    o = p('M92 20l20-4-9 10 14 2-14 8Z', u(piel), _N, 2)                                   # el mechón
    o += p('M24 50C24 24 42 12 64 12S104 24 104 50C104 74 88 86 64 86S24 74 24 50Z', u(piel), _N, 2.2)
    o += p('M36 66C36 52 52 54 64 62C76 54 92 52 92 66C92 79 80 84 64 84S36 79 36 66Z', '#f4fbff')
    o += _ojos_p() + p('M64 60l7 6-7 7-7-7Z', u('oro'), '#a8700a', 1.4) + p('M57 66h14', s='#a8700a', w=1.2)
    if banda is None: return o + mofletes(68, 28) + p('M56 15Q52 2 62 6Q62-4 70 2Q78-1 72 15', u(piel), _N, 2)
    return o + mofletes(68, 28) + _gorra(banda, tela, insignia)

def _torso_p(piel, camisa, cuello, panuelo, bolsillo):
    o = p('M36 98C36 84 48 78 64 78S92 84 92 98L94 108H34Z', camisa, _N, 2)
    o += p('M36 104h56l-3 11H67l-3-6-3 6H39Z', u('mar'), _N, 2)                              # pantalón
    o += p('M46 79L38 88 64 99 90 88 82 79 64 86Z', '#fff', _N, 1.6) + p('M44 84L64 94 84 84', s=cuello, w=2.4)
    o += p('M58 88h12l-3 6 7 14-10-5-10 5 7-14Z', panuelo, '#7a0f1c', 1.4)                    # pañuelo
    return o + p('M73 95h14v10q-7 4-14 0Z', '#fff', _N, 1.2) + p('M80 97v8M76 99h8M76 102q4 5 8 0', s=bolsillo, w=1.4) + c(64, 105, 1.4, _N)

def _pinguino(piel, banda, cuello, panuelo, tela='#ffffff', camisa='#ffffff', insignia=''):
    aleta = lambda a: (p(f'M{64+a*20} 86C{64+a*38} 84 {64+a*50} 90 {64+a*56} 86C{64+a*54} 98 {64+a*38} 102 {64+a*22} 98Z', u(piel), _N, 2)
                       + p(f'M{64+a*18} 82L{64+a*37} 85 {64+a*35} 100 {64+a*22} 99Z', camisa, _N, 1.6))
    pie = lambda x: p(f'M{x-11} 121q0-9 11-10t11 10l-6-2-5 3-5-3Z', u('oro'), '#a8700a', 1.6)
    return {'tipo': 'pinguino', 'cabeza': _cabeza_p(piel, banda, tela, insignia),
            'atras': p('M24 50C24 24 42 12 64 12S104 24 104 50C104 74 88 86 64 86S24 74 24 50Z', u(piel), _N, 2.2) + _gorra(banda, tela),
            'torso': _torso_p(piel, camisa, cuello, panuelo, panuelo), 'cola': p('M88 98q18-8 22 2l-12 1 8 12q-12 2-20-8Z', panuelo, '#7a0f1c', 1.4),
            'bi': aleta(-1), 'bd': aleta(1), 'pi': pie(50), 'pd': pie(78)}

lin_mar2 = lin('hielo', '#e0fbff', '#7fd4ee', '#3a8fc0')
DEFS = DEFS.replace('</defs>', lin_mar2 + '</defs>')
_ancla = lambda x, y, col: p(f'M{x} {y-5}v14M{x-5} {y}h10M{x-7} {y+4}q7 10 14 0', s=col, w=2)
RIG['J'] = [
    _pinguino('mar', '#e0342c', '#e0342c', u('rojo')),
    _pinguino('hielo', '#2a5fb0', '#2a5fb0', u('azulf'), insignia=_ancla(64, 15, '#2a5fb0')),
    _pinguino('mar', u('oro'), u('oro'), u('rojo'), tela='#1b2f5c', camisa='#fff', insignia=c(64, 14, 5.5, u('oro')) + _ancla(64, 13, '#7a4a0a')),
]
_pie = lambda x: p(f'M{x-11} 121q0-9 11-10t11 10l-6-2-5 3-5-3Z', u('oro'), '#a8700a', 1.6)
_aleta = lambda a: p(f'M{64+a*18} 84C{64+a*38} 82 {64+a*50} 90 {64+a*56} 86C{64+a*54} 98 {64+a*38} 102 {64+a*20} 98Z', u('mar'), _N, 2)
BEBES = {'J': {'tipo': 'pinguino', 'cabeza': _cabeza_p('mar', None, None), 'atras': p('M24 50C24 24 42 12 64 12S104 24 104 50C104 74 88 86 64 86S24 74 24 50Z', u('mar'), _N, 2.2),
               'torso': p('M36 96C36 82 48 78 64 78S92 82 92 96C92 110 80 118 64 118S36 110 36 96Z', u('mar'), _N, 2) + e(64, 100, 19, 16, '#f4fbff'),
               'cola': p('M88 104q14 0 16 8-10 4-18-2Z', u('mar'), _N, 1.6), 'bi': _aleta(-1), 'bd': _aleta(1), 'pi': _pie(50), 'pd': _pie(78)}}
NUEVOS_PETS = {'J': (['Huevo', 'Hippo bebé', 'Hippo', 'Hippo de hielo', 'Hippo almirante'],
                     huevo('mar', _ancla(64, 66, '#fff') + p('M26 90q19 10 38 0t38 0', s='#fff', w=5)))}

# ═════ M · BUMBLE, la bolita peluda que vuela ═════
def _pelo(x, y, rx, ry, n, largo, relleno, borde='#2a7f86'):
    from math import cos, sin, pi
    pt = lambda k, e_=0: f'{x + (rx + e_) * cos(2*pi*k/n):.1f} {y + (ry + e_) * sin(2*pi*k/n):.1f}'
    return p('M' + pt(0) + ''.join(f'Q{pt(i + .5, largo)} {pt(i + 1)}' for i in range(n)) + 'Z', relleno, borde, 1.4)

def _bumble(pelo_, mecha, ojo, ala, borde, extra=''):
    g = 'bum-' + pelo_
    def ojo_(x):
        return (e(x, 48, 12, 14, '#fff', f'stroke="{borde}" stroke-width="1.4"') + c(x + (2 if x < 64 else -2), 50, 9, ojo) + c(x + (2 if x < 64 else -2), 50, 5, '#12102a')
                + c(x - 1, 45, 3, '#fff') + p(f'M{x-11} 38q11-9 22 0', s='#12102a', w=2.2))
    cabeza = ''.join(p(f'M{64+a*27} 38L{64+a*41} 27 {64+a*35} 52Z', u(g), borde, 1.4) + p(f'M{64+a*31} 39L{64+a*38} 33 {64+a*35} 46Z', u(mecha)) for a in (-1, 1))
    cabeza += p('M38 26Q30 2 46 12Q46-8 60 6Q66-12 74 6Q90-8 84 14Q100 6 92 28Q64 14 38 26Z', u(mecha), '#6a2a8a', 1.4)   # el tupé
    cabeza += _pelo(64, 50, 34, 30, 30, 5, u(g), borde) + capas(ojo_(49) + ojo_(79), [(49, 49, 10), (79, 49, 10)])
    cabeza += p('M60 63q4-3 8 0l-4 4Z', '#d9669a') + p('M52 69q12 4 24 0q-4 12-12 12t-12-12Z', '#7a1f3a', borde, 1.2) + p('M57 71h14l-2 3h-10Z', '#fff') + mofletes(66, 27) + extra
    alas = ''.join(f'<g class="ala {"der" if a > 0 else ""}">' + p(f'M{64+a*14} 83C{64+a*28} 56 {64+a*50} 58 {64+a*46} 72C{64+a*50} 81 {64+a*33} 90 {64+a*14} 86Z', ala, '#fff', 1.4) + '</g>' for a in (-1, 1))
    torso = alas + _pelo(64, 96, 22, 20, 22, 5, u(g), borde) + ''.join(e(x, y, rx, rx * .85, u(mecha)) for x, y, rx in ((52, 87, 5.5), (74, 91, 6.5), (60, 103, 6), (79, 105, 4), (47, 101, 3.6), (67, 81, 3.2)))
    brazo = lambda a: (p(f'M{64+a*16} 90Q{64+a*28} 90 {64+a*34} 80', s=borde, w=11) + p(f'M{64+a*16} 90Q{64+a*28} 90 {64+a*34} 80', s=u(g), w=8.4)
                       + ''.join(p(f'M{64+a*34} 80l{a*dx} {dy}', s=u(g), w=4) for dx, dy in ((0, -8), (6, -5), (8, 1))))
    pie = lambda x: _pelo(x, 116, 9, 6, 12, 3, u(mecha), '#6a2a8a')
    return {'tipo': 'volador', 'cabeza': cabeza, 'atras': p('M38 26Q30 2 46 12Q46-8 60 6Q66-12 74 6Q90-8 84 14Q100 6 92 28Q64 14 38 26Z', u(mecha), '#6a2a8a', 1.4) + _pelo(64, 52, 34, 30, 30, 5, u(g), borde),
            'torso': torso, 'cola': '', 'bi': brazo(-1), 'bd': brazo(1), 'pi': pie(53), 'pd': pie(75)}

DEFS = DEFS.replace('</defs>', rad('bum-turquesa', '#d6fbfb', '#7fdede', '#3fb0bc') + rad('bum-rosa', '#ffe6f6', '#ffaede', '#e069b8')
                    + rad('bum-oro', '#fff9d8', '#ffd96a', '#e0a02a') + lin('mecha', '#f49bff', '#c04ad8', '#8a2fb0') + lin('mecha2', '#bfe8ff', '#6ab4f0', '#3a6fd0') + '</defs>')
RIG['M'] = [
    _bumble('turquesa', 'mecha', '#2f55d0', '#ffd0ea', '#2a7f86'),
    _bumble('rosa', 'mecha2', '#7a3ac0', '#cfeaff', '#a8407e'),
    _bumble('oro', 'mecha', '#2f55d0', '#fff3b0', '#a8700a', p('M50 12l-3-16 9 7 8-12 8 12 9-7-3 16Z', u('oro'), '#a8700a', 1.4) + c(64, 5, 3, u('rojo'))),
]
NUEVOS_PETS['M'] = (['Huevo', 'Bumble bebé', 'Bumble', 'Bumble de algodón', 'Bumble dorado'],
                    huevo('bum-turquesa', c(42, 78, 8, u('mecha')) + c(78, 88, 9, u('mecha')) + c(50, 52, 8, u('mecha')) + c(80, 60, 5, u('mecha')) + c(62, 100, 6, u('mecha'))))

# ═════ K · Kaito: el raro es surfista y el épico es la gran ola ═════
_M = '#0d2b52'
_tabla = (p('M96 6C116 24 120 70 104 118L94 116C82 74 82 28 96 6Z', '#fff6e0', _M, 2.2) + p('M96 10Q102 62 99 114', s='#ff7a3a', w=4)
          + p('M86 44q15 10 29 0M86 58q15 10 29 0', s='#3a93e0', w=3.4))
_k = RIG['K'][1]
_k['cola'] = _tabla
_k['torso'] += p('M47 94q8 8 4 22M81 94q-8 8-4 22', s='#4fb8e8', w=4) + p('M54 82q10 10 20 0', s='#8a5a30', w=1.6) + p('M60 88l4 8 4-8q-4-3-8 0Z', '#ffd9c0', '#b86a50', 1)

_ola = (p('M-14 118C-20 64 6 20 52 14C84 10 100 30 92 46C88 34 74 32 68 42C84 44 88 66 76 76C100 70 112 40 104 22C136 42 144 90 138 118Z', u('mar'), _M, 2.2)
        + p('M-2 104C-4 66 16 36 46 28M116 112C130 88 128 60 116 46', s='#a8e4ff', w=5)
        + ''.join(c(x, y, r, '#fff') for x, y, r in ((52, 14, 6), (66, 14, 5), (79, 19, 6), (89, 29, 5), (93, 42, 4), (72, 38, 3.6), (106, 24, 4), (118, 33, 5), (128, 46, 4), (40, 6, 2.6), (104, 8, 2.2))))
_k = RIG['K'][2]
_k['cola'] = _ola
for _l in ('bi', 'bd'): _k[_l] = _k[_l].replace(u('noche'), u('nieve'))
_k['torso'] = (p('M40 116C38 88 50 76 64 76S90 88 88 116Z', u('nieve'), _M, 1.6) + p('M54 78L64 100 74 78Z', u('mar'))
               + p('M52 78L66 106M76 78L62 106', s=u('oro'), w=4.5) + p('M40 108q6-7 12 0t12 0t12 0t12 0v8H40Z', u('mar')) + c(64, 108, 5.5, u('perla'), 'stroke="#c8791a" stroke-width="1.6"'))
_k['cabeza'] += p('M34 40q30-13 60 0l-1 6q-29-12-58 0Z', u('rojo'), '#8f1420', 1) + c(64, 36, 3.6, u('oro'))

# ═════ E · gato: el épico es el blanco; el raro, el oscuro con una estrella en la tripa ═════
from math import cos, sin, pi
_estrella = lambda x, y, R, r, n: 'M' + 'L'.join(f'{x + (R if i % 2 == 0 else r) * sin(pi*i/n):.1f} {y - (R if i % 2 == 0 else r) * cos(pi*i/n):.1f}' for i in range(2 * n)) + 'Z'
_blanco, _oscuro = RIG['E'][1], RIG['E'][2]
_raro = dict(_oscuro, torso=e(64, 97, 23, 23, u('noche')) + p(_estrella(64, 100, 18, 9.5, 8), '#fff') + c(64, 100, 7, u('noche')))
_epico = dict(_blanco, cabeza=gato(54, 1, 'nieve', '#ffe3ec', '#2a9ad8', '#e0342c', '#5fd4ff') + llama(64, 12, .8),
              torso=_blanco['torso'] + p('M48 80q16 9 32 0', s=u('rojo'), w=5) + c(64, 87, 4.6, u('oro'), 'stroke="#a8700a"'),
              cola=_blanco['cola'] + p('M46 110C16 108 16 82 26 70', s=u('nieve'), w=11))
RIG['E'][1], RIG['E'][2] = _raro, _epico
NUEVOS_PETS['E'] = (['Huevo', 'Gatito', 'Gato negro', 'Gato estelar', 'Nekomata'], None)
