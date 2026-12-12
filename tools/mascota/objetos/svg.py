import math


def A(s=None, w=3):
    return f' stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' if s else ''


def p(d, f='none', s=None, w=3, x=''):
    return f'<path d="{d}" fill="{f}"{A(s, w)} {x}/>'


def c(x, y, r, f, s=None, w=3, a=''):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"{A(s, w)} {a}/>'


def e(x, y, rx, ry, f, s=None, w=3, a=''):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}"{A(s, w)} {a}/>'


def r(x, y, wd, h, f, rx=3, s=None, w=3, a=''):
    return f'<rect x="{x}" y="{y}" width="{wd}" height="{h}" rx="{rx}" fill="{f}"{A(s, w)} {a}/>'


def g(t, *kids):
    return f'<g transform="{t}">{"".join(kids)}</g>'


def flor(x, y, R, col, centro='#ffd45e', s=None):
    pet = ''.join(f'<path d="M0 0C{-R*.75} {-R*.3} {-R*.7} {-R} {-R*.22} {-R}L0 {-R*.8}L{R*.22} {-R}C{R*.7} {-R} {R*.75} {-R*.3} 0 0Z" fill="{col}"{A(s, 1.5)} transform="rotate({a})"/>' for a in range(0, 360, 72))
    return g(f'translate({x} {y})', pet, c(0, 0, R * .22, centro))


def estrella(x, y, R, f, s=None, w=3, n=5, k=.48):
    pts = ' L'.join(f'{x+(R if i%2==0 else R*k)*math.sin(i*math.pi/n):.1f} {y-(R if i%2==0 else R*k)*math.cos(i*math.pi/n):.1f}' for i in range(2 * n))
    return p(f'M{pts}Z', f, s, w)


def brillo(x, y, R, f='#fff'):
    return p(f'M{x} {y-R}q{R*.2} {R*.8} {R} {R}q{-R*.8} {R*.2} {-R} {R}q{-R*.2} {-R*.8} {-R} {-R}q{R*.8} {-R*.2} {R} {-R}z', f)


def corazon(x, y, s, f, st=None, w=3):
    return p(f'M{x} {y+s}C{x-s*1.6} {y} {x-s*1.1} {y-s*1.1} {x-s*.4} {y-s*.8}Q{x} {y-s*.65} {x} {y-s*.3}Q{x} {y-s*.65} {x+s*.4} {y-s*.8}C{x+s*1.1} {y-s*1.1} {x+s*1.6} {y} {x} {y+s}Z', f, st, w)


EYE = '#3d2333'


def cara(x, y, s=1.0, feliz=False, mofletes=True):
    """ojitos, mofletes y boquita kawaii; s=1 para un dibujo de 64x64"""
    o = ''
    for dx in (-7, 7):
        X = x + dx * s
        o += p(f'M{X-2.6*s} {y+s}q{2.6*s} {-3.6*s} {5.2*s} 0', s=EYE, w=1.6 * s) if feliz else e(X, y, 2.4 * s, 2.9 * s, EYE) + c(X - .8 * s, y - 1.1 * s, .95 * s, '#fff')
    if mofletes:
        o += ''.join(e(x + dx * s, y + 4.2 * s, 3.1 * s, 1.9 * s, '#ff7f9d', a='opacity=".7"') for dx in (-12, 12))
    return o + p(f'M{x-3*s} {y+3.6*s}q{1.5*s} {2.4*s} {3*s} 0q{1.5*s} {2.4*s} {3*s} 0', s=EYE, w=1.25 * s)
