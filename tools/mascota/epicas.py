import sys, math
S = sys.argv[1]

def stops(c): return ''.join(f'<stop offset="{i/(len(c)-1):.2f}" stop-color="{x}"/>' for i, x in enumerate(c))
def lin(i, *c): return f'<linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1">{stops(c)}</linearGradient>'
def rad(i, *c): return f'<radialGradient id="{i}" cx=".38" cy=".32" r=".75">{stops(c)}</radialGradient>'
def aura(i, c): return f'<radialGradient id="{i}"><stop offset="0" stop-color="{c}" stop-opacity=".85"/><stop offset=".55" stop-color="{c}" stop-opacity=".28"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>'
DEFS = '<svg width="0" height="0" style="position:absolute"><defs>' + ''.join([
    lin('oro', '#fff6c4', '#ffc93c', '#c8791a'), lin('fuego', '#fff2a8', '#ff9a2e', '#e0342c'), lin('azulf', '#f0feff', '#5fd4ff', '#3353d6'),
    lin('jade', '#c9fbe4', '#2fbf8f', '#0f6b6a'), lin('rojo', '#ff8a6a', '#e0342c', '#8f1420'), lin('arco', '#ffe27a', '#ff6f6f', '#b44ad6', '#3f7ae8'),
    rad('nieve', '#ffffff', '#fff3e2', '#e0c9a6'), rad('naranja', '#ffc27a', '#f08a30', '#b85418'), rad('noche', '#6a5f8e', '#33294f', '#171028'),
    rad('perla', '#ffffff', '#ffd9ee', '#a8c8ff'), rad('piel', '#ffe3c4', '#f5c295', '#dd9a6c'), rad('carpa', '#ffffff', '#fdf0e0', '#d9c3a8'),
    rad('ciervo', '#f2c48a', '#cd8a48', '#8a5426'),
    aura('a-oro', '#ffd45e'), aura('a-azul', '#4fc3ff'), aura('a-rosa', '#ff7ab8'), aura('a-fuego', '#ff6a2a'), aura('a-lila', '#9a6bff')]) + '</defs></svg>'

def p(d, f='none', s=None, w=2, x=''): return f'<path d="{d}" fill="{f}"' + (f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '') + f' {x}/>'
def c(x, y, r, f, x_=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {x_}/>'
def e(x, y, rx, ry, f, x_=''): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}" {x_}/>'
def u(n): return f'url(#{n})'
def chispa(x, y, s=1, f='#fff3b0'): return p(f'M{x} {y-7*s}Q{x+1*s} {y-1*s} {x+7*s} {y}Q{x+1*s} {y+1*s} {x} {y+7*s}Q{x-1*s} {y+1*s} {x-7*s} {y}Q{x-1*s} {y-1*s} {x} {y-7*s}Z', f)
def chispas(*l, f='#fff3b0'): return ''.join(chispa(x, y, s, f) for x, y, s in l)
def llama(x, y, s, f='azulf', g=0):
    return f'<g transform="translate({x} {y}) rotate({g}) scale({s})">' + p('M0 12C-10 10-11-1-5-8C-5-3-2-2-1-2C-4-10 0-16 6-20C4-12 11-8 10 1C10 8 6 12 0 12Z', u(f)) + p('M0 9C-4 8-5 3-1-2C0 2 4 2 4 5C4 8 2 9 0 9Z', '#fff', x='opacity=".8"') + '</g>'

# ojos grandes de criatura: iris de color, dos brillos
def ojos(y, sep, r, iris='#8a4a12', x=64, fiero=False, cerrado=False):
    o = ''
    for X, i in ((x - sep, 1), (x + sep, -1)):
        if cerrado: o += p(f'M{X-r} {y}q{r} {-r*1.2} {2*r} 0', s='#2a1408', w=r*.45); continue
        o += e(X, y, r, r*1.18, '#2a1408') + e(X, y + r*.15, r*.78, r*.9, iris) + e(X, y + r*.05, r*.46, r*.58, '#140a04') + c(X - r*.32, y - r*.45, r*.36, '#fff') + c(X + r*.34, y + r*.5, r*.17, '#fff')
        if fiero: o += p(f'M{X-r*1.2} {y-r*1.7 if i>0 else y-r*1.1}L{X+r*1.2} {y-r*1.1 if i>0 else y-r*1.7}', s='#2a1408', w=r*.4)
    return o
def mofletes(y, sep, x=64): return ''.join(e(X, y, 6, 3.6, '#ff7a90', 'opacity=".6"') for X in (x - sep, x + sep))
def boquita(y, x=64, s=1): return p(f'M{x-5*s} {y}q{2.5*s} {4*s} {5*s} 0q{2.5*s} {4*s} {5*s} 0', s='#2a1408', w=1.8)

def huevo(base, motivo, au=None):
    return (c(64, 64, 62, u(au)) if au else '') + e(64, 116, 34, 6, '#000', 'opacity=".3"') + p('M64 14C92 14 108 58 108 80c0 24-20 36-44 36S20 104 20 80C20 58 36 14 64 14Z', u(base)) + motivo + p('M40 46q6-20 20-25', s='#fff', w=6, x='opacity=".75"')

# ═════ A · ZORRO → KITSUNE DE NUEVE COLAS ═════
def cabeza_zorro(x, y, k, piel='naranja', hocico='#fff6e6', punta='#4a2410', marca=None, iris='#a8560f', cerr=False, fiero=False):
    g = f'<g transform="translate({x} {y}) scale({k})">'
    g += p('M-34-6L-38-50L-8-26Z', u(piel)) + p('M34-6L38-50L8-26Z', u(piel)) + p('M-35-42l-3-8 9 6Z M35-42l3-8-9 6Z', punta) + p('M-30-14l-3-24 17 16Z M30-14l3-24-17 16Z', '#ff9db0')
    g += p('M-40 4C-38-24-18-32 0-32S38-24 40 4L48 14 34 15C26 30 12 36 0 36S-26 30-34 15L-48 14Z', u(piel))
    g += p('M-40 8C-26 4-12 6 0 20C12 6 26 4 40 8L48 14 34 15C26 30 12 36 0 36S-26 30-34 15L-48 14Z', hocico)
    if marca: g += p('M0-30q6 8 0 18q-6-10 0-18Z', marca) + p('M-30-8q8-2 12-8M30-8q-8-2-12-8M-34 18l10-2M34 18l-10-2', s=marca, w=3.4)
    g += ojos(0, 17, 7.2, iris, x=0, cerrado=cerr, fiero=fiero) + e(0, 18, 4.6, 3.4, '#2a1408') + boquita(25, 0, .9) + mofletes(14, 28, x=0)
    return g + '</g>'
def cola(g, largo, cuerpo, punta, x=64, y=100, ancho=1):
    return f'<g transform="translate({x} {y}) rotate({g}) scale({ancho} {largo})">' + p('M0 0C-16-14-20-46-9-66C-5-76 6-84 8-96C20-82 22-60 17-44C13-26 8-12 0 0Z', cuerpo, '#00000022', 1) + p('M8-96C20-82 22-66 19-52C13-60 8-58 5-52C3-62-4-62-9-60C-8-76 6-82 8-96Z', punta) + '</g>'
def A1(): return huevo('naranja', p('M24 76l16-12 11 14 13-18 13 18 11-14 16 12', s='#fff3da', w=8) + llama(64, 98, .8, 'fuego'))
def A2(): return e(64, 118, 30, 5, '#000', 'opacity=".3"') + cola(62, .55, u('naranja'), '#fff6e6', 76, 104) + e(64, 98, 22, 19, u('naranja')) + e(64, 102, 12, 13, '#fff6e6') + e(52, 114, 8, 5, '#4a2410') + e(76, 114, 8, 5, '#4a2410') + cabeza_zorro(64, 66, .92, cerr=False)
def A3(): return e(64, 118, 36, 6, '#000', 'opacity=".3"') + cola(55, .8, u('naranja'), '#fff6e6', 74, 104) + p('M40 116C36 88 48 72 64 72S92 88 88 116Z', u('naranja')) + p('M52 116C48 96 56 84 64 84S80 96 76 116Z', '#fff6e6') + e(50, 115, 9, 6, '#4a2410') + e(78, 115, 9, 6, '#4a2410') + cabeza_zorro(64, 54, 1)
def A4():
    o = c(64, 62, 62, u('a-azul')) + e(64, 119, 38, 6, '#000', 'opacity=".3"')
    o += cola(-58, .9, u('nieve'), '#8fdcff') + cola(58, .9, u('nieve'), '#8fdcff') + cola(34, 1, u('nieve'), '#8fdcff')
    o += p('M40 118C36 90 48 72 64 72S92 90 88 118Z', u('nieve')) + e(50, 116, 9, 6, '#fff3e2') + e(78, 116, 9, 6, '#fff3e2')
    o += cabeza_zorro(64, 52, .98, 'nieve', '#ffffff', '#3a8fd8', '#2f8fe0', '#2a78c8') + p('M42 84q22 14 44 0', s=u('rojo'), w=7) + c(64, 93, 7, u('oro')) + p('M64 93v6', s='#8a5a10')
    return o + llama(16, 60, .9, g=-12) + llama(112, 54, .9, g=12) + chispas((20, 24, .8), (108, 22, .6), f='#e8fbff')
def A5():
    # a lo Kurama: pelaje naranja, orejas largas, antifaz negro, ojos rojos rasgados y sonrisa con colmillos
    N, T = '#1c0d06', '#ffb347'
    o = c(64, 60, 64, u('a-fuego'))
    for g, l in ((-96, .84), (96, .84), (-72, .96), (72, .96), (-48, 1.04), (48, 1.04), (-24, 1.08), (24, 1.08), (0, 1.1)):
        o += cola(g, l, u('naranja'), u('naranja'), 64, 96, .86).replace('#00000022', '#7a2a06').replace('stroke-width="1"', 'stroke-width="2"')
    o += p('M42 120C36 94 48 76 64 76S92 94 86 120Z', u('naranja')) + p('M54 84q10 14 20 0q-2 22-10 28q-8-6-10-28Z', T)
    o += e(49, 118, 11, 6.5, N) + e(79, 118, 11, 6.5, N) + p('M44 119l-2 4M49 120v4M54 119l2 4M74 119l-2 4M79 120v4M84 119l2 4', s='#fff3da', w=1.6)
    o += '<g transform="translate(64 54)">'
    o += p('M-33-8L-50-62Q-24-48-10-28Z', u('naranja'), '#8a3a10', 1.2) + p('M33-8L50-62Q24-48 10-28Z', u('naranja'), '#8a3a10', 1.2)
    o += p('M-30-17L-45-55Q-27-43-17-28Z', N) + p('M30-17L45-55Q27-43 17-28Z', N)
    o += p('M-38 0C-37-24-18-32 0-32S37-24 38 0L52 8 40 13 49 22 32 23C24 32 12 37 0 37S-24 32-32 23L-49 22-40 13-52 8Z', u('naranja'), '#8a3a10', 1.2)
    o += p('M-30 10C-18 6-8 10 0 18C8 10 18 6 30 10C26 26 14 36 0 36S-26 26-30 10Z', T)
    for k in (-1, 1):
        o += p(f'M{k*5} 5Q{k*14}-13 {k*31}-11L{k*40}-30Q{k*37}-8 {k*27} 6Q{k*15} 13 {k*5} 5Z', N)
        o += p(f'M{k*8} 3Q{k*15}-8 {k*28}-7Q{k*24} 8 {k*8} 3Z', '#ff3b1f') + e(k*17, -1, 1.7, 5.4, N) + c(k*14.5, -3.5, 1.7, '#fff')
    o += p('M-5 12Q0 9 5 12L0 18Z', N) + p('M-22 19Q0 25 22 19Q15 35 0 35S-15 35-22 19Z', '#6a140c', N, 1.8)
    o += p('M-18 21l4 7 3-6ZM18 21l-4 7-3-6ZM-7 23l3 4 3-4ZM1 23l3 4 3-4Z', '#fff') + p('M-9 31q9-6 18 0q-9 5-18 0Z', '#ff7a6a')
    o += '</g>'
    return o + chispas((14, 26, 1), (114, 28, .9), (30, 112, .6), (100, 112, .6))

# ═════ B · CARPA KOI → DRAGÓN ═════
def koi(cx, cy, k, base, manchas, g=-28, bigotes=True, oro=False):
    o = f'<g transform="translate({cx} {cy}) rotate({g}) scale({k})">'
    aleta = u('oro') if oro else '#ffb08a'
    o += p('M34 0C52-26 66-30 66-16C62-8 56-4 50 0C56 4 62 10 66 18C66 32 52 28 34 4Z', aleta, x='opacity=".9"')
    o += p('M-6-22Q14-48 30-30Q18-28 14-18Z', aleta) + p('M-14 18Q-6 44 14 38Q8 28 6 18Z', aleta)
    o += p('M-46 0C-42-24-18-30 2-26S34-8 40 0C34 10 20 26-4 28S-42 22-46 0Z', base)
    o += manchas
    o += p('M-6-12q10 8 0 18M8-14q11 10 0 24M22-9q9 8 0 18', s='#00000033', w=1.6)
    o += c(-30, -7, 8.5, '#fff') + c(-31, -6.5, 5.6, '#2a1408') + c(-33, -9, 2.2, '#fff') + e(-24, 8, 6, 3.4, '#ff7a90', 'opacity=".6"') + p('M-46 2q6 6 11 2', s='#2a1408', w=2)
    if bigotes: o += p('M-44 6q-10 8-8 18M-38 10q-2 10 4 16', s='#e8a05a', w=2.4)
    return o + '</g>'
def olas(y=108): return p(f'M8 {y}q14-14 28 0t28 0t28 0t28 0v14H8Z', u('azulf'), x='opacity=".85"') + p(f'M14 {y-2}q8-9 16-3M70 {y-2}q8-9 16-3', s='#fff', w=3)
def B1(): return huevo('perla', p('M24 82q20-16 40 0t40 0', s='#4fb8e8', w=7) + p('M30 100q17-12 34 0t34 0', s='#4fb8e8', w=5) + c(52, 54, 9, '#ff6a4a') + c(80, 62, 6, '#ff6a4a'))
def B2(): return olas() + c(26, 40, 5, '#bfeaff') + c(34, 28, 3, '#bfeaff') + koi(64, 70, .72, u('carpa'), c(-2, -12, 12, u('naranja')), -14, False)
def B3(): return olas() + koi(60, 66, 1, u('carpa'), p('M-30-18q16-14 30-2q-6 14-18 10Z', u('rojo')) + p('M10-22q18 2 22 14q-12 8-20-2Z', u('rojo')) + c(2, 16, 7, '#33294f')) + chispas((106, 30, .7), f='#e8fbff')
def B4(): return c(64, 62, 62, u('a-oro')) + olas() + koi(60, 62, 1.12, u('oro'), p('M-20 16q14 14 30 4M6-20q16 2 24 14', s='#fff6c4', w=3), -42, oro=True) + chispas((22, 28, 1), (104, 24, .8), (108, 88, .7), (20, 84, .6))
def dragon(cuerpo, vientre, crin, au, cuernos, perla=True, mini=False):
    o = c(64, 64, 63, u(au))
    cam = 'M104 112C70 128 18 116 22 90S96 86 104 62S78 28 62 44'
    o += p('M104 112q16-6 18-22q-8 8-14 8q6 6 6 12Z', u(crin))
    o += p(cam, s='#0b3b44', w=25) + p(cam, s=u(cuerpo), w=21) + p(cam, s=vientre, w=8, x='transform="translate(0 6)"') + p(cam, s='#ffffff55', w=19, x='stroke-dasharray="1 9"')
    o += ''.join(p(f'M{x} {y}l{dx} {dy} {ex} {ey}Z', u(crin)) for x, y, dx, dy, ex, ey in ((30, 78, -12, -8, 17, -3), (50, 74, -3, -15, 13, 10), (80, 74, 3, -15, 8, 13), (97, 52, 15, -6, -6, 15), (26, 104, -15, 5, 14, 8), (62, 117, -2, 10, 14, -8)))
    for x, y, g in ((38, 108, 20), (92, 90, -30)):
        o += f'<g transform="translate({x} {y}) rotate({g})">' + p('M-6 0q-4 10 2 14M0 0v15M6 0q4 10-2 14', s='#0b3b44', w=7) + p('M-6 0q-4 10 2 14M0 0v15M6 0q4 10-2 14', s=u(cuerpo), w=4) + p('M-5 15l-1 5M0 16v5M5 15l1 5', s='#fff6c4', w=2.4) + '</g>'
    # cabeza
    for a in (-1, 1):
        o += p(f'M{54+a*15} 22C{54+a*22} 6 {54+a*32} 6 {54+a*36} 0C{54+a*35} 8 {54+a*40} 8 {54+a*43} 8C{54+a*34} 14 {54+a*30} 20 {54+a*24} 28Z', u(cuernos))
        o += p(f'M{54+a*22} 34Q{54+a*46} 26 {54+a*40} 44Q{54+a*36} 40 {54+a*36} 48Q{54+a*40} 54 {54+a*26} 56Z', u(crin))
    o += p('M24 40C24 22 38 14 54 14S84 22 84 40C84 50 80 52 80 58C78 70 66 72 54 72S30 70 28 58C28 52 24 50 24 40Z', u(cuerpo))
    o += e(54, 58, 20, 13, vientre) + c(46, 53, 2.6, '#0b3b44') + c(62, 53, 2.6, '#0b3b44') + p('M42 63q12 8 24 0', s='#0b3b44', w=2.2) + p('M46 66l3 5 3-4M56 67l3 4 3-5', '#fff')
    o += ojos(36, 14, 7.6, '#ffb020', x=54, fiero=not mini) + p('M40 52C18 46 6 58 8 74M68 52c22-8 36-2 38 10', s=u(cuernos), w=3) + p('M46 16l8-10 8 10', u(crin))
    if perla: o += c(112, 36, 14, u('a-oro')) + c(112, 36, 9, u('perla')) + llama(112, 22, .6, 'fuego')
    return o + chispas((12, 22, .9), (118, 70, .7), (10, 110, .6))
def B5(): return dragon('jade', '#fff0b8', 'fuego', 'a-azul', 'oro')

# ═════ C · POLLUELO → FÉNIX HŌ-Ō ═════
def pluma(x, y, g, l, a, col):
    return f'<g transform="translate({x} {y}) rotate({g})">' + p(f'M0 0C{a} {-l*.3} {a} {-l*.8} 0 {-l}C{-a} {-l*.8} {-a} {-l*.3} 0 0Z', col) + p(f'M0 -4V{-l*.85}', s='#ffffff66', w=1.2) + '</g>'
def ave(x, y, k, cuerpo, tripa, iris='#8a2a10', cresta='fuego'):
    o = f'<g transform="translate({x} {y}) scale({k})">'
    o += ''.join(pluma(0, -16, g, l, 6, u(cresta)) for g, l in ((-34, 24), (34, 24), (-14, 32), (14, 32), (0, 38)))
    o += e(0, 6, 25, 24, u(cuerpo)) + e(0, 16, 16, 13, tripa) + ojos(0, 11, 5.6, iris, x=0) + p('M-6 9q6-5 12 0l-6 9Z', u('oro')) + mofletes(10, 19, x=0)
    return o + '</g>'
def C1(): return huevo('perla', llama(64, 80, 2.2, 'fuego') + chispas((44, 44, .9), (88, 58, .7)), 'a-fuego')
def C2(): return e(64, 118, 28, 5, '#000', 'opacity=".3"') + ave(64, 78, 1.25, 'naranja', '#ffe9b0') + p('M52 108v10M76 108v10', s='#c8791a', w=4)
def alas(x, y, colores, largo, n=5, apertura=(28, 128)):
    o = ''
    for lado in (-1, 1):
        for i in range(n):
            g = lado * (apertura[0] + (apertura[1] - apertura[0]) * i / (n - 1))
            o += pluma(x + lado * 12, y, g, largo * (1 - i * .09), 11, u(colores[i % len(colores)]))
    return o
def C3(): return e(64, 118, 34, 5, '#000', 'opacity=".3"') + ''.join(pluma(64, 92, g, 42, 8, u('fuego')) for g in (130, 180, 230)) + alas(64, 80, ['naranja', 'fuego'], 38, 4, (55, 120)) + ave(64, 66, 1.3, 'naranja', '#ffe9b0') + p('M52 98v14M76 98v14', s='#c8791a', w=4)
def C4(): return c(64, 62, 62, u('a-azul')) + ''.join(pluma(64, 86, g, 46, 9, u('azulf')) for g in (140, 180, 220)) + alas(64, 74, ['azulf', 'nieve'], 56, 5) + ave(64, 62, 1.25, 'nieve', '#e8f6ff', '#2a78c8', 'azulf') + chispas((16, 22, .9), (112, 24, .8), (22, 104, .6), (106, 104, .6), f='#e8fbff')
def C5():
    o = c(64, 62, 64, u('a-fuego'))
    for g, l, col in ((118, 58, 'jade'), (242, 58, 'jade'), (146, 66, 'arco'), (214, 66, 'arco'), (180, 66, 'fuego')):
        o += pluma(64, 74, g, l, 10, u(col))
        r = math.radians(g); X, Y = 64 + math.sin(r) * l * .78, 74 - math.cos(r) * l * .78
        o += c(X, Y, 6, u('oro')) + c(X, Y, 3.4, '#1f6fd0') + c(X - 1, Y - 1, 1.2, '#fff')
    o += alas(64, 66, ['fuego', 'oro', 'arco', 'fuego', 'oro', 'arco'], 62, 6, (20, 122))
    o += ave(64, 56, 1.16, 'oro', '#fff6d8', '#c8281c') + p('M64 12q10 8 0 18q-10-10 0-18Z', u('rojo'))
    return o + c(64, 92, 8, u('perla')) + chispas((10, 14, 1.1), (118, 16, 1), (14, 112, .8), (114, 110, .8), (64, 122, .6))

# ═════ D · CERVATILLO DE NARA → KIRIN ═════
def ciervo(y, k, cuerpo, tripa, astas=None, lomo=True):
    o = f'<g transform="translate(64 {y}) scale({k})">'
    if astas:
        for a in (-1, 1): o += p(f'M{a*14}-26C{a*22}-40 {a*20}-48 {a*26}-56M{a*19}-40C{a*30}-40 {a*34}-46 {a*40}-46M{a*22}-48C{a*18}-52 {a*16}-56 {a*14}-60', s=astas, w=5.5)
    for a in (-1, 1): o += p(f'M{a*22}-14C{a*38}-30 {a*52}-24 {a*50}-14C{a*44}-4 {a*32}-2 {a*24}-4Z', u(cuerpo)) + p(f'M{a*28}-13C{a*37}-22 {a*45}-19 {a*44}-14C{a*39}-8 {a*33}-8 {a*28}-8Z', '#ffb0b8')
    o += p('M-30-6C-30-26-16-34 0-34S30-26 30-6C30 14 18 32 0 32S-30 14-30-6Z', u(cuerpo)) + e(0, 18, 17, 13, tripa) + ojos(-4, 14, 7, '#6a3a10', x=0) + e(0, 13, 6, 4.4, '#3a1c10') + c(-2, 11.5, 1.5, '#fff') + boquita(22, 0, .9) + mofletes(9, 23, x=0)
    if lomo: o += c(-10, -25, 2.8, tripa) + c(0, -28, 2.2, tripa) + c(10, -24, 2.8, tripa)
    return o + '</g>'
def patas(col, pez='#3a1c10', y=104): return ''.join(p(f'M{x} {y}v14', s=col, w=9) + p(f'M{x} {y+13}v3', s=pez, w=9) for x in (48, 59, 69, 80))
def D1(): return huevo('ciervo', ''.join(c(x, y, r, '#fff3e0') for x, y, r in ((46, 52, 6), (78, 46, 5), (62, 70, 7), (86, 80, 5), (40, 86, 5), (66, 96, 4))))
def D2(): return e(64, 118, 28, 5, '#000', 'opacity=".3"') + patas('#cd8a48', y=100) + e(64, 96, 22, 16, u('ciervo')) + c(56, 92, 3, '#fff3e0') + c(72, 98, 3, '#fff3e0') + ciervo(62, 1, 'ciervo', '#fff3e0')
def D3(): return e(64, 118, 32, 5, '#000', 'opacity=".3"') + patas('#cd8a48') + e(64, 96, 26, 18, u('ciervo')) + e(64, 102, 15, 11, '#fff3e0') + ciervo(60, 1.06, 'ciervo', '#fff3e0', '#a8743c')
def D4(): return c(64, 62, 62, u('a-rosa')) + patas('#fff3e2', '#c9567a') + e(64, 96, 27, 19, u('nieve')) + ciervo(60, 1.06, 'nieve', '#fff', '#c98a3c', False) + ''.join(c(x, y, 5, '#ff9dc0') + c(x, y, 2, '#ffd45e') for x, y in ((34, 14), (46, 4), (94, 14), (84, 3), (28, 30), (101, 29))) + chispas((14, 48, .8), (116, 52, .7), f='#ffe0ee')
def D5():
    o = c(64, 62, 64, u('a-lila'))
    o += ''.join(llama(x, y, s, f, g) for x, y, s, f, g in ((30, 66, 1.9, 'fuego', -42), (98, 66, 1.9, 'fuego', 42), (24, 94, 1.5, 'azulf', -62), (104, 94, 1.5, 'azulf', 62), (40, 40, 1.4, 'fuego', -26), (88, 40, 1.4, 'fuego', 26)))
    o += patas('#2fbf8f', '#ffc93c') + ''.join(llama(x, 118, .55, 'fuego') for x in (46, 59, 69, 82))
    o += e(64, 96, 28, 19, u('jade')) + p('M46 90q6 7 12 0q6 7 12 0q6 7 12 0M50 100q6 7 12 0q6 7 12 0', s='#fff6c455', w=2) + e(64, 106, 14, 8, u('oro'))
    o += ciervo(58, 1.02, 'jade', '#fff0b8', u('oro'), False) + p('M64 12l5 16h-10Z', u('oro')) + c(64, 36, 5, u('perla')) + p('M52 78q-16 6-20 20M76 78q16 6 20 20', s=u('oro'), w=3)
    return o + chispas((12, 20, 1), (116, 22, .9), (14, 116, .7), (114, 116, .7))

# ═════ E · GATITO → NEKOMATA ═════
def gato(y, k, piel, tripa, iris, marca=None, oreja='#ff9db0'):
    o = f'<g transform="translate(64 {y}) scale({k})">'
    for a in (-1, 1): o += p(f'M{a*34}-6L{a*36}-44L{a*8}-28Z', u(piel)) + p(f'M{a*30}-13L{a*32}-34L{a*15}-24Z', oreja)
    o += p('M-38 2C-38-22-20-32 0-32S38-22 38 2L46 12 34 14C28 28 14 32 0 32S-28 28-34 14L-46 12Z', u(piel)) + e(0, 17, 17, 12, tripa)
    if marca: o += p('M0-30q6 8 0 18q-6-10 0-18Z', marca) + p('M-32-4l12-4M32-4l-12-4M-34 8l10 0M34 8l-10 0', s=marca, w=3)
    o += ojos(0, 16, 8, iris, x=0) + p('M-4 12h8l-4 5Z', '#ff7a90') + boquita(21, 0, .9) + p('M-24 16l-20-2M-24 21l-19 4M24 16l20-2M24 21l19 4', s='#ffffff99', w=1.4) + mofletes(12, 27, x=0)
    return o + '</g>'
def rabo(d, col, borde=14): return p(d, s=col, w=borde)
def E1(): return huevo('noche', p('M48 62q16-18 32 0q-16-6-32 0Z', '#ffd45e') + llama(48, 90, .9) + llama(82, 84, .9) + chispas((64, 40, .8), (90, 56, .5)), 'a-lila')
def E2(): return e(64, 118, 28, 5, '#000', 'opacity=".3"') + rabo('M80 108q24 0 18-24', u('noche'), 10) + e(64, 98, 20, 18, u('noche')) + gato(66, .9, 'noche', '#8a80b0', '#ffc93c')
def E3(): return e(64, 118, 34, 5, '#000', 'opacity=".3"') + rabo('M82 108q32-2 24-40', u('noche'), 12) + p('M42 118C38 90 50 76 64 76S90 90 86 118Z', u('noche')) + e(50, 116, 9, 6, '#fff6ee') + e(78, 116, 9, 6, '#fff6ee') + gato(54, 1.02, 'noche', '#8a80b0', '#ffc93c') + p('M44 82q20 13 40 0', s=u('rojo'), w=6) + c(64, 91, 6, u('oro'))
def E4(): return c(64, 62, 62, u('a-oro')) + rabo('M82 108q34-4 22-48', u('oro'), 13) + p('M42 118C38 90 50 76 64 76S90 90 86 118Z', u('nieve')) + gato(54, 1.02, 'nieve', '#fff', '#2a9a6a') + p('M42 82q22 14 44 0', s=u('rojo'), w=8) + c(64, 93, 7, u('oro')) + e(64, 112, 22, 10, u('oro')) + p('M54 108v8M64 107v10M74 108v8', s='#a87018', w=1.6) + e(27, 78, 9, 13, u('nieve'), 'transform="rotate(-20 27 78)"') + chispas((18, 24, 1), (110, 22, .9), (112, 104, .6))
def E5():
    o = c(64, 62, 64, u('a-azul'))
    for cam, X, Y, g in (('M50 106C14 108 6 76 22 54', 21, 42, -16), ('M78 106C114 108 122 76 106 54', 107, 42, 16)):
        o += rabo(cam, '#3353d6', 18) + rabo(cam, u('noche'), 13) + llama(X, Y, 1.35, 'azulf', g)
    o += p('M40 120C36 92 48 76 64 76S92 92 88 120Z', u('noche')) + e(50, 118, 10, 6, '#33294f') + e(78, 118, 10, 6, '#33294f')
    o += gato(52, 1.04, 'noche', '#6a5f8e', '#5ff0ff', '#e0342c', '#5fd4ff') + p('M40 82q24 16 48 0', s=u('rojo'), w=8) + c(64, 94, 8, u('perla')) + p('M52 92l-6 18 8-4M76 92l6 18-8-4', u('rojo'))
    return o + llama(64, 9, .8) + llama(14, 104, .9, g=-14) + llama(114, 104, .9, g=14) + chispas((12, 18, .8), (116, 16, .8), f='#e8fbff')

exec(open(S+'/kaito.py',encoding='utf-8').read())

FILAS = [
    ('A · Zorro → Kitsune', [(A1, 'Huevo'), (A2, 'Cachorro'), (A3, 'Zorro'), (A4, 'Zorro del fuego azul'), (A5, 'Kyūbi, 9 colas')]),
    ('B · Carpa koi → Dragón', [(B1, 'Huevo'), (B2, 'Alevín'), (B3, 'Carpa koi'), (B4, 'Koi dorada'), (B5, 'Ryū, el dragón')]),
    ('C · Polluelo → Fénix', [(C1, 'Huevo'), (C2, 'Polluelo'), (C3, 'Ave de fuego'), (C4, 'Fénix de hielo'), (C5, 'Hō-ō, el fénix')]),
    ('D · Ciervo de Nara → Kirin', [(D1, 'Huevo'), (D2, 'Cervatillo'), (D3, 'Ciervo de Nara'), (D4, 'Ciervo sakura'), (D5, 'Kirin')]),
    ('E · Gato → Nekomata', [(E1, 'Huevo'), (E2, 'Gatito'), (E3, 'Gato negro'), (E4, 'Maneki de oro'), (E5, 'Nekomata')]),
    ('K · Kaito', [(K1, 'Huevo'), (K2, 'Niño pequeño'), (K3, 'Kaito'), (K4, 'Surfista'), (K5, 'La gran ola')]),
]
COLS = [('Huevo', '#fff3da'), ('Bebé', '#fff3da'), ('Normal', '#c9c9c9'), ('Raro', '#6fd0ff'), ('★ Épico', '#ffcf4a')]
exec(open(S+'/mas.py',encoding='utf-8').read())

CSS = ('body{margin:0;padding:16px;background:#15100a;color:#fff3da;font:600 14px system-ui;width:900px}.r{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}'
       'h3{margin:14px 0 6px;color:#f6c063}figure{margin:0;background:#241a10;border-radius:14px;padding:6px 2px;text-align:center;border:2px solid transparent}'
       'figure svg{width:164px;height:164px}figure:nth-child(4){border-color:#3a7ea0;background:#101c28}figure:nth-child(5){border-color:#ffcf4a;background:#2a1c06;box-shadow:0 0 18px #ffb92e55}.cab{text-align:center}')
exec(open(S+'/fx.py',encoding='utf-8').read())
CSS = ('body{margin:0;padding:12px;background:#0d0906;color:#fff3da;font:600 20px system-ui;width:696px}.r{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}'
       'figure{margin:0;border-radius:18px;padding:0 0 8px;text-align:center;overflow:hidden;border:3px solid #3a9ed0;background:#08141f}figure svg{width:336px;height:336px;display:block}'
       'figure.ep{border-color:#ffcf4a;background:#1c1204;box-shadow:0 0 22px #ffb92e88}.ep figcaption{color:#ffd45e}')
def fig(svg, nom, cls): return f'<figure class="{cls}"><svg viewBox="-18 -18 164 164">{svg}</svg><figcaption>{nom}</figcaption></figure>'
def hoja(nombre, filas):
    h = f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style><body>{DEFS}'
    for titulo, formas in filas:
        fam = titulo[0]
        h += '<div class="r">' + fig(raro(formas[3][0], fam), f'{fam}4 {formas[3][1]}', 'ra') + fig(epico(formas[4][0], fam), f'★ {fam}5 {formas[4][1]}', 'ep') + '</div>'
    open(f'{S}/{nombre}.html', 'w', encoding='utf-8').write(h)
hoja('fx_kaito', FILAS[5:] + FILAS[:1])
hoja('fx_resto', FILAS[1:5])
def solo():
    f = FILAS[5][1]
    open(f'{S}/kaito.html', 'w', encoding='utf-8').write('<!DOCTYPE html><meta charset="utf-8"><body style="margin:0;padding:12px;background:#15100a;color:#fff3da;font:600 18px system-ui;display:flex;gap:10px;width:max-content">' + DEFS +
        ''.join(f'<figure style="margin:0;text-align:center"><svg viewBox="0 0 128 128" width="230" height="230">{g()}</svg><figcaption>K{i+2} {n}</figcaption></figure>' for i, (g, n) in enumerate(f[1:3])))
solo()
hoja('nuevas1', FILAS[6:9])
hoja('nuevas2', FILAS[9:])
