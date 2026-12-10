# efectos animados (SMIL, bucle de 2,4 s) para las formas rara y épica
import math, random
def giro(g, seg=2.4, cx=64, cy=64): return f'<animateTransform attributeName="transform" type="rotate" from="0 {cx} {cy}" to="{g} {cx} {cy}" dur="{seg}s" repeatCount="indefinite"/>'
def an(a, vals, seg=2.4, ini=0): return f'<animate attributeName="{a}" values="{vals}" dur="{seg}s" begin="{ini}s" repeatCount="indefinite"/>'
def rayos(n, col, r, op):
    o = '<g opacity="%s">' % op
    for i in range(n):
        a = 2*math.pi*i/n; w = math.pi/n*.5
        o += p(f'M64 64L{64+r*math.cos(a-w):.1f} {64+r*math.sin(a-w):.1f}L{64+r*math.cos(a+w):.1f} {64+r*math.sin(a+w):.1f}Z', col)
    return o + giro(360/n) + '</g>'
def circulo(r, col, n, sentido=1):
    o = '<g>' + c(64, 64, r, 'none', f'stroke="{col}" stroke-width="1.4"') + c(64, 64, r-5, 'none', f'stroke="{col}" stroke-width=".7" stroke-dasharray="3 3"')
    for i in range(n):
        a = 2*math.pi*i/n; X, Y = 64+(r-2.5)*math.cos(a), 64+(r-2.5)*math.sin(a)
        o += chispa(round(X, 1), round(Y, 1), .55, '#fff') + c(round(X, 1), round(Y, 1), 3.6, 'none', f'stroke="{col}" stroke-width=".8"')
    return o + giro(sentido*360/n) + '</g>'
def orbes(n, r, f, s=.8, seg=2.4):
    o = '<g>'
    for i in range(n):
        a = 2*math.pi*i/n
        o += llama(round(64+r*math.cos(a), 1), round(64+r*.92*math.sin(a), 1), s, f)
    return o + giro(360/n, seg) + '</g>'
def suben(n, cols, semilla, forma='punto', baja=False):
    rnd = random.Random(semilla); o = ''
    for i in range(n):
        x = rnd.uniform(-8, 136); col = cols[i % len(cols)]; ini = -2.4*i/n
        de, a = (-18, 146) if baja else (146, -18)
        if forma == 'petalo': cuerpo = p('M0-5C5-4 5 3 0 6C-5 3-5-4 0-5Z', col, x='transform="rotate(%d)"' % rnd.randint(-60, 60))
        elif forma == 'burbuja': cuerpo = c(0, 0, rnd.uniform(2, 5), 'none', f'stroke="{col}" stroke-width="1.2"')
        else: cuerpo = chispa(0, 0, rnd.uniform(.35, .85), col) if i % 2 else c(0, 0, rnd.uniform(1.2, 2.6), col)
        o += f'<g><animateTransform attributeName="transform" type="translate" values="{x:.0f} {de};{x+rnd.uniform(-14,14):.0f} {a}" dur="2.4s" begin="{ini:.2f}s" repeatCount="indefinite"/>{cuerpo}</g>'
    return o
def rayo(d, ini): return '<g opacity="0">' + p(d, s='#8fd8ff', w=5) + p(d, s='#ffffff', w=1.8) + an('opacity', '0;1;0;1;0;0;0;0;0;0;0;0', 2.4, ini) + '</g>'
def pulso(col, r): return c(64, 64, r, u(col)).replace('/>', '>') + an('r', f'{r};{r+10};{r}', 1.2) + '</circle>'
def ondas(col): return ''.join(c(64, 64, 20, 'none', f'stroke="{col}" stroke-width="1.6"').replace('/>', '>') + an('r', '24;78', 2.4, -i*.8) + an('opacity', '.9;0', 2.4, -i*.8) + '</circle>' for i in range(3))
def flota(g, d=4, seg=2.4): return f'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 {-d};0 0" dur="{seg}s" repeatCount="indefinite"/>{g}</g>'
def ola(y, f, op, seg):
    d = f'M-80 {y}' + 'q16-13 32 0t32 0' * 5 + 'V150H-80Z'
    return f'<g opacity="{op}">' + p(d, f) + f'<animateTransform attributeName="transform" type="translate" values="0 0;64 0" dur="{seg}s" repeatCount="indefinite"/></g>'

def raro(forma, fam):
    aur, col, extra = {
        'A': ('a-azul', '#7fe0ff', orbes(5, 66, 'azulf', .8)),
        'B': ('a-oro', '#ffd45e', suben(10, ['#ffe27a', '#fff'], 2) + ola(128, u('azulf'), .8, 2.4)),
        'C': ('a-azul', '#cdf4ff', suben(18, ['#ffffff', '#9fe4ff'], 3, baja=True)),
        'D': ('a-rosa', '#ff9dc0', suben(20, ['#ffb7d2', '#ff8ab5', '#ffe0ee'], 4, 'petalo', True)),
        'E': ('a-oro', '#ffd45e', suben(14, ['#ffd45e', '#fff3b0'], 5, baja=True) + ''.join(chispa(x, y, 1.2, '#ffe27a') for x, y in ((-2, 30), (130, 56)))),
        'K': ('a-azul', '#7fe0ff', suben(12, ['#d8f6ff'], 6, 'burbuja')),
        'F': ('a-fuego', '#ffb03a', suben(12, ['#ffd45e', '#ff8a2a'], 21)),
        'G': ('a-rosa', '#ff9dc0', suben(16, ['#ffb7d2', '#fff'], 22, 'petalo', True)),
        'H': ('a-oro', '#8fd06a', suben(10, ['#8fc46a', '#e0b02a'], 23, 'petalo', True)),
        'I': ('a-azul', '#7fe0ff', suben(12, ['#d8f6ff'], 24, 'burbuja') + ola(128, u('azulf'), .8, 2.4)),
        'J': ('a-rosa', '#ff9dc0', suben(14, ['#ffd45e', '#ffb7d2'], 25, 'petalo', True)),
        'L': ('a-azul', '#5fd4ff', suben(10, ['#d8f6ff'], 26, 'burbuja') + ola(128, u('azulf'), .85, 1.2))}[fam]
    return pulso(aur, 60) + ondas(col) + circulo(70, col, 8) + flota(forma()) + extra

def epico(forma, fam):
    aur, col, col2, extra = {
        'A': ('a-fuego', '#e0342c', '#8f1420', orbes(5, 76, 'fuego', .8) + suben(16, ['#ffd45e', '#ff8a2a'], 11)),
        'B': ('a-azul', '#7fe0ff', '#3fd0a0', rayo('M8-10L22 14 10 18 26 44', 0) + rayo('M122-6L106 20 118 24 100 52', -1.2) + ola(124, u('azulf'), .9, 2.4) + suben(12, ['#d8f6ff'], 12, 'burbuja')),
        'C': ('a-fuego', '#ffd45e', '#ff5a8a', suben(30, ['#fff3b0', '#ffb03a', '#ff5a2a', '#ff7ab8'], 13) + orbes(6, 70, 'fuego', .7)),
        'D': ('a-lila', '#c9a8ff', '#ffd45e', rayo('M16-12L30 16 18 20 34 40', -.4) + rayo('M112-12L98 14 110 20 96 40', -1.6) + rayo('M-8 60L12 70 2 80 18 96', -1) + suben(16, ['#ffd45e', '#8affd0'], 14)),
        'E': ('a-azul', '#5fd4ff', '#c07aff', orbes(8, 68, 'azulf', 1) + suben(16, ['#8fe8ff', '#c9a8ff'], 15)),
        'F': ('a-oro', '#ffd45e', '#e0342c', suben(18, ['#fff3b0', '#ff8a2a'], 31) + orbes(3, 76, 'fuego', .8)),
        'G': ('a-lila', '#ffe27a', '#c9a8ff', suben(24, ['#fff', '#ffe27a', '#c9a8ff'], 32, baja=True)),
        'H': ('a-oro', '#ffd45e', '#8fd06a', suben(22, ['#ffd45e', '#ffb02a'], 33, baja=True)),
        'I': ('a-lila', '#5fd4ff', '#8affd0', rayo('M10-8L24 16 12 20 30 44', 0) + rayo('M120 2L108 26 120 30 104 56', -1.2) + suben(14, ['#8affd0', '#c9a8ff'], 34)),
        'J': ('a-oro', '#ffd45e', '#ff8ab5', suben(22, ['#fff3b0', '#ffd45e', '#ffb7d2'], 35, 'petalo', True)),
        'L': ('a-azul', '#7fe0ff', '#8affd0', ola(122, u('azulf'), .9, 1.2) + suben(18, ['#d8f6ff'], 36, 'burbuja')),
        'K': ('a-oro', '#ffd45e', '#7fe0ff', suben(18, ['#fff3b0', '#d8f6ff'], 16) + ola(116, u('azulf'), .75, 2.4) + ola(126, u('azulf'), .95, 1.2) + ''.join(c(x, y, 5, u('perla')) for x, y in ((-4, 36), (132, 44), (8, 4), (120, 2))))}[fam]
    luna = c(64, 52, 46, u('perla'), 'opacity=".35"') if fam in 'AEKFG' else ''
    return rayos(14, col, 96, .22) + rayos(9, col2, 96, .18) + pulso(aur, 64) + luna + circulo(72, col, 10) + circulo(58, col2, 6, -1) + flota(forma(), 5) + extra
