"""Puertas, ventanas y más suelos y alfombras.
Puerta: en el plano de la pared derecha, x 0..52, y -88..0 (el juego la inclina). Ventanas: 64x64."""
from svg import *
from cuarto import caja


def txt(x, y, s, t, f): return f'<text x="{x}" y="{y}" font-size="{s}" font-weight="800" text-anchor="middle" fill="{f}" font-family="\'M PLUS Rounded 1c\',sans-serif">{t}</text>'
def cartel(col='#2f7a4a'): return r(-1, -122, 54, 25, col, 5, '#fff3da', 2) + txt(26, -112, 7, 'でぐち', '#fff') + txt(26, -100, 13, '出口', '#fff')
def marco(col='#6b4528'): return r(-5, -93, 62, 93, col, 3)
def pomo(x=8, y=-40): return c(x, y, 3.8, '#ffd45e', '#b98a10', 1)
def puerta(*s): return g('matrix(1 .5 0 1 332 231)', *s)

PUERTAS = {}
def dp(i, n, *s): PUERTAS[i] = (n, puerta(*s))

dp('gato', 'Puerta gatito', p('M-5 0v-90l4-22 18 16h18l18-16 4 22v90z', '#f6a95a', '#c4772c', 2), p('M1-94l2-11 9 9zM51-94l-2-11-9 9z', '#ff9db4'),
   r(3, -84, 46, 84, '#ffd29a', 14, '#c4772c', 1.5), cara(26, -62, 1.7, True), c(26, -24, 11, '#6b4528'), p('M15-24a11 11 0 0022 0z', '#4a2c18'), pomo(44, -38), cartel('#c4772c'))
dp('sakura', 'Shoji con cerezo', marco('#8a5a3a'), r(0, -88, 52, 88, '#fff6ee'), p('M13-88v88M26-88v88M39-88v88M0-66h52M0-44h52M0-22h52', s='#c99a7a', w=1.5),
   p('M52-6C30-18 40-44 18-56M36-32q-14 2-24-6M30-50q4-14 16-18', s='#6b4226', w=3.5), *[flor(x, y, rr, col) for x, y, rr, col in ((18, -58, 9, '#ff9fbc'), (10, -38, 7, '#ffc6d8'), (44, -68, 8, '#ffb7ce'), (34, -30, 6, '#ff9fbc'), (30, -52, 5, '#ffc6d8'), (46, -14, 6, '#ffb7ce'))], pomo(6), cartel('#c85a7c'))
dp('redonda', 'Puerta redonda del bosque', p('M-5 0v-58a31 36 0 0162 0V0z', '#8a5a3a'), p('M1 0v-56a25 30 0 0150 0V0z', '#5f9e5a', '#3d6e3a', 2), p('M14-78v78M26-86v86M38-78v78', s='#3d6e3a', w=1.5),
   c(26, -56, 11, '#ffe9a8', '#6b4528', 3), p('M26-67v22M15-56h22', s='#6b4528', w=2), pomo(10, -32), *[c(x, y, rr, '#8fd06a') for x, y, rr in ((-2, -54, 6), (4, -72, 7), (16, -86, 6), (48, -74, 6), (54, -56, 5))],
   flor(6, -76, 5, '#fff'), flor(50, -68, 5, '#ffb7ce'), p('M44 0q0-14 6-14t6 14z', '#fff3e0'), p('M41-12q9-16 18 0z', '#ff6f6f'), c(50, -18, 2, '#fff'), cartel('#5f9e5a'))
dp('sento', 'Baños sentō con noren', marco(), r(0, -88, 52, 88, '#a8dcf0'), p('M17-88v88M35-88v88M0-30h52', s='#6b8fa8', w=2), *[p(f'M{x}-88h16v{h}q-8 6-16 0z', '#3f5aa8', '#26376e', 1) for x, h in ((0, 40), (18, 46), (36, 40))],
   c(26, -66, 13, '#fff3da'), txt(26, -60, 17, 'ゆ', '#26376e'), p('M10-8q-5-7 0-12t0-11M42-10q5-7 0-12t0-9', s='#fff', w=2.5), cartel('#3f5aa8'))
dp('izakaya', 'Izakaya con farolillos', marco('#3a2418'), r(0, -88, 52, 88, '#6b4226'), r(5, -80, 42, 50, '#ffdf9a'), p('M15-80v50M26-80v50M37-80v50M5-63h42M5-46h42', s='#6b4226', w=2.5), r(5, -22, 42, 16, '#4a2c18'),
   *[g(f'translate({x} -72)', p('M0-14v8', s='#3a2418', w=1.5), e(0, 6, 9, 13, '#e5533d', '#9c2a1c', 1), r(-5, -9, 10, 4, '#2a1a10', 1), r(-5, 17, 10, 4, '#2a1a10', 1), txt(0, 10, 10, t_, '#fff3da')) for x, t_ in ((-3, '酒'), (55, '食'))], cartel('#9c2a1c'))
dp('fusuma', 'Fusuma con monte Fuji', marco('#2a1a10'), r(0, -88, 52, 88, '#f3dfae'), c(37, -66, 9, '#e5533d'), p('M0-20L19-54q5-4 10 0l23 32v4H0z', '#4f6fb8'), p('M12-42l7-12q5-4 10 0l8 12-6-2-4 5-5-5-5 4z', '#fff'), p('M0-14q13-12 26 0t26 0v14H0z', '#2f7ba8'), p('M4-10q6-5 12 0M30-8q6-5 12 0', s='#fff', w=1.5),
   p('M26-88v88', s='#2a1a10', w=2.5), c(21, -34, 3, '#2a1a10'), c(31, -34, 3, '#2a1a10'), cartel('#2a1a10'))
dp('pasteleria', 'Puerta de pastelería', marco('#d9628a'), r(0, -88, 52, 88, '#ffc6d8'), *[p(f'M{-5+k*12.4:.1f}-93h12.4v11q-6.2 8-12.4 0z', '#fff' if k % 2 else '#ff6f8e') for k in range(5)],
   corazon(26, -55, 16, '#cfefff', '#fff', 3.5), p('M16-60l8-7', s='#fff', w=2.5), r(8, -28, 36, 20, '#ffd9e4', 5, '#d9628a', 1.5), c(26, -18, 6, '#ff6f8e'), p('M26-24q2-5 7-5', s='#6fae4f', w=1.5), pomo(43, -40), cartel('#d9628a'))
dp('noche', 'Puerta a las estrellas', p('M-5 0v-66q0-30 31-30t31 30V0z', '#d8a23a'), p('M1 0v-64q0-25 25-25t25 25V0z', '#2c2f5e'), p('M34-76a12 12 0 1010 18 14 14 0 01-10-18z', '#ffe58a'),
   *[estrella(x, y, rr, '#ffe27a') for x, y, rr in ((14, -62, 5), (22, -38, 3.5), (40, -30, 6), (12, -18, 4))], *[c(x, y, 1.2, '#fff') for x, y in ((8, -46), (30, -52), (44, -14), (24, -10), (20, -78))], pomo(8), cartel('#4a3a80'))
dp('bambu', 'Puerta de bambú', marco('#7a8f3a'), r(0, -88, 52, 88, '#e5f2c8'), *[r(x, -88, 7, 88, '#a9c76a', 3, '#6a8a3e', 1) + p(f'M{x}-62h7M{x}-32h7', s='#6a8a3e', w=2) for x in (2, 12, 22, 32, 42)],
   r(0, -52, 52, 6, '#c79c55', 2, '#8a6a2e', 1), c(26, -49, 9, '#fffdf8', '#33282a', 1.2), c(19, -56, 4, '#33282a'), c(33, -56, 4, '#33282a'), e(23, -50, 2.5, 3, '#33282a'), e(29, -50, 2.5, 3, '#33282a'), cartel('#6a8a3e'))
dp('torii', 'Portal torii', r(0, -88, 52, 88, '#bfe3ff'), c(26, -40, 14, '#ffe58a'), p('M0-24q14-14 26 0t26-4v28H0z', '#6fae4f'), p('M26-22q-4 10-12 22h24q-8-12-12-22z', '#e8d3b0'),
   p('M2 0v-88M50 0v-88', s='#d9442e', w=8), p('M-4-74h60', s='#d9442e', w=6), p('M-10-94q36 9 72 0v8q-36 9-72 0z', '#d9442e', '#8f2414', 1.5), p('M-10-94q36 9 72 0', s='#3a2a2a', w=3.5), flor(8, -66, 6, '#ffb7ce'), flor(44, -60, 5, '#ff9fbc'), cartel('#d9442e'))

# ───────────── VENTANAS ─────────────
V = {}
def vista(clip, dentro, col='#8a5a2e', forma=None):
    forma = forma or '<rect x="8" y="8" width="48" height="46" rx="3"/>'
    return (f'<clipPath id="v-{clip}">{forma}</clipPath><g clip-path="url(#v-{clip})">{dentro}</g>'
            + forma.replace('/>', f' fill="none" stroke="{col}" stroke-width="5"/>'))
def cruz(col='#8a5a2e'): return p('M32 8v46M8 31h48', s=col, w=2.5)
def alfeizar(col='#8a5a2e'): return r(3, 53, 58, 6, col, 2)
def dv(i, n, *s): V[i] = (n, ''.join(s))
CIELO = '<rect width="64" height="64" fill="#bfe3ff"/>'

dv('gato', 'Arco con gato mirando', vista('gato', CIELO + c(44, 20, 6, '#ffe58a') + p('M0 48q16-12 32 0t32-2v20H0z', '#8fc46a'), forma='<path d="M9 55V27a23 21 0 0146 0v28z"/>'), p('M32 6v49M9 32h46', s='#8a5a2e', w=2), alfeizar(),
   p('M40 53q12 2 11-9', s='#f6a95a', w=4), e(31, 46, 11, 9, '#f6a95a', '#c4772c', 1), c(31, 34, 9, '#f6a95a', '#c4772c', 1), p('M23 30l-1-10 8 5M39 30l1-10-8 5', '#f6a95a', '#c4772c', 1), p('M31 26v4M27 27l1 3M35 27l-1 3', s='#c4772c', w=1.2))
dv('cortinas', 'Con cortinas y jardinera', vista('cort', CIELO + ''.join(c(x, y, rr, '#fff') for x, y, rr in ((24, 24, 6), (31, 22, 7), (38, 25, 5))) + p('M0 44q32-14 64 0v20H0z', '#8fc46a'), '#fff3da'), cruz('#fff3da'),
   p('M6 5h16q-2 24-16 40zM58 5H42q2 24 16 40z', '#ff8fab', '#d9628a', 1), c(11, 33, 2.5, '#ffd45e'), c(53, 33, 2.5, '#ffd45e'), p('M2 6h60', s='#8a5a2e', w=3.5), r(8, 52, 48, 10, '#c9855a', 3, '#8a5a2e', 1), *[flor(x, 50, 5.5, col) for x, col in ((15, '#ff6f8e'), (26, '#ffd45e'), (38, '#fff'), (49, '#ff9fbc'))])
dv('sakura', 'Vista de cerezos', vista('sak', CIELO + p('M0 50q32-10 64 0v14H0z', '#a8d68a') + p('M8 56q4-20 14-28M14 42q12-2 18-10', s='#6b4226', w=4) + ''.join(c(x, y, rr, col) for x, y, rr, col in ((22, 22, 11, '#ffc6d8'), (34, 26, 9, '#ffb7ce'), (14, 30, 8, '#ff9fbc'), (30, 16, 7, '#ffd9e4'))) + ''.join(e(x, y, 2.5, 1.6, '#ff9fbc') for x, y in ((44, 30), (50, 42), (40, 44), (52, 20)))), cruz(), alfeizar())
dv('nieve', 'Noche de nieve', vista('nie', caja(64, 64, '#3a4a80') + p('M0 46q16-12 32 0t32-4v22H0z', '#fff') + p('M46 40l7-14 7 14zM46 33l7-13 7 13z', '#3d6e5a') + c(20, 42, 8, '#fff', '#b9d4ea', 1) + c(20, 30, 6, '#fff', '#b9d4ea', 1) + cara(20, 30, .4) + r(16, 21, 8, 5, '#e5533d', 1) + ''.join(c(x, y, 1.4, '#fff') for x, y in ((14, 14), (26, 20), (40, 12), (48, 22), (36, 30), (52, 10), (12, 34)))), cruz(), alfeizar('#fff'))
dv('lluvia', 'Lluvia con rana', vista('llu', caja(64, 64, '#8fa8c8') + ''.join(p(f'M{x} {y}l-3 8', s='#dff0ff', w=1.5) for x, y in ((16, 12), (30, 16), (46, 11), (54, 24), (22, 28), (40, 30), (12, 34))) + p('M0 50q32-8 64 0v14H0z', '#5f9e5a')), cruz(),
   alfeizar(), e(45, 48, 10, 8, '#8fd477', '#4f8f3a', 1), c(39, 40, 4, '#8fd477', '#4f8f3a', 1), c(51, 40, 4, '#8fd477', '#4f8f3a', 1), cara(45, 45, .65), p('M32 34q13-12 26 0z', '#6fbf5e', '#3d8a34', 1), p('M45 34v6', s='#3d8a34', w=1.5))
dv('mar', 'Ojo de buey al mar', c(32, 32, 29, '#d8a23a', '#9c6a10', 1.5), vista('mar', caja(64, 64, '#63c3dd') + p('M0 14q8-6 16 0t16 0 16 0 16 0V0H0z', '#bfe3ff') + p('M16 30q10-10 20 0-10 10-20 0l-7 6V24z', '#ffab5e') + c(31, 28, 1.6, '#111') + p('M44 56q-6-10 1-18M50 56q4-8 0-14', s='#3d8a5a', w=3) + c(46, 24, 2.5, '#fff8') + c(42, 18, 1.5, '#fff8'), '#fff3da', '<circle cx="32" cy="32" r="21"/>'), *[c(x, y, 2, '#9c6a10') for x, y in ((32, 6), (32, 58), (6, 32), (58, 32))])
dv('fuegos', 'Fuegos artificiales', vista('fue', caja(64, 64, '#1d1c44') + ''.join(''.join(p(f'M{x} {y-4}v-{rr}', s=col, w=2).replace('/>', f' transform="rotate({a} {x} {y})"/>') for a in range(0, 360, 45)) for x, y, rr, col in ((22, 24, 9, '#ff6f8e'), (44, 18, 7, '#ffd45e'), (42, 36, 6, '#7fe0ff'))) + p('M0 52l10-8 10 8 12-10 12 10 10-7 10 7v12H0z', '#0b0a20') + ''.join(r(x, 54, 3, 3, '#ffcf6a', .5) for x in (10, 28, 36, 52)), '#3a2418'), alfeizar('#3a2418'))
dv('momiji', 'Otoño redondo', vista('mom', caja(64, 64, '#ffe0b0') + p('M0 46l18-20 14 16 12-12 20 20v14H0z', '#c9785a') + p('M6 8q22 6 30 22', s='#6b4226', w=3) + ''.join(estrella(x, y, rr, col, n=5, k=.45) for x, y, rr, col in ((16, 14, 8, '#e5533d'), (27, 22, 7, '#ff9f43'), (36, 33, 6, '#e5533d'), (46, 44, 4, '#ff9f43'), (18, 40, 3.5, '#e5533d'))), '#8a5a2e', '<circle cx="32" cy="32" r="26"/>'))
dv('corazon', 'Corazón rosa', vista('cor', CIELO + p('M0 44q16-10 32 0t32-2v22H0z', '#ffc6d8') + c(40, 22, 7, '#fff') + c(33, 25, 5, '#fff') + c(46, 25, 5, '#fff') + brillo(20, 24, 5, '#fff'), '#ff6f8e', '<path d="M32 56C2 38 6 8 20 9q8 0 12 9 4-9 12-9c14-1 18 29-12 47z"/>'), p('M14 22q2-8 9-8', s='#fff', w=3))
dv('tren', 'Tren que pasa', vista('tre', CIELO + p('M0 36l20-20 20 20z', '#8fa8d8') + r(0, 44, 64, 20, '#8fc46a', 0) + r(10, 32, 40, 15, '#ff8a70', 6, '#c4561c', 1) + r(46, 36, 16, 11, '#7fc4e8', 3, '#2e7a9c', 1) + ''.join(r(x, 35, 7, 6, '#fff6c8', 1.5) for x in (15, 26, 37)) + ''.join(c(x, 48, 3, '#3a2a2a') for x in (18, 28, 40, 54)) + p('M0 51h64', s='#6b4226', w=1.5)), alfeizar(), p('M8 8h48', s='#8a5a2e', w=6))
dv('contraventanas', 'Contraventanas verdes', vista('con', caja(64, 64, '#ffe9a8') + c(32, 40, 10, '#ffb02e') + p('M0 46q32-10 64 0v18H0z', '#6fae4f'), '#fff3da', '<rect x="17" y="10" width="30" height="42" rx="2"/>'), p('M32 10v42M17 31h30', s='#fff3da', w=2),
   *[r(x, 8, 14, 46, '#6fbf9a', 2, '#3d8a6a', 1.5) + ''.join(p(f'M{x+2} {y}h10', s='#3d8a6a', w=1.8) for y in range(14, 52, 6)) for x in (2, 48)], alfeizar(), flor(17, 55, 5, '#ff6f8e'), flor(47, 55, 5, '#ffd45e'))
dv('nubecara', 'Ventana nube', *[c(x, y, rr, '#fff', '#b9d4ea', 2) for x, y, rr in ((17, 36, 15), (47, 36, 15), (32, 24, 19))], e(32, 40, 22, 14, '#fff'),
   vista('nub', caja(64, 64, '#8fd0ff') + p('M6 40a26 26 0 0152 0', s='#ff9aa8', w=5) + p('M11 40a21 21 0 0142 0', s='#ffd07a', w=5) + p('M16 40a16 16 0 0132 0', s='#a8e6a0', w=5), '#bfe3ff', '<ellipse cx="32" cy="32" rx="19" ry="17"/>'), cara(32, 38, .85, True))


# ───────────── MÁS SUELOS ─────────────
SUELOS = {
  'miel': ['Panal de miel', 36, 62, caja(36, 62, '#ffd45e') + p('M18 0v10L36 21v20L18 52v10M18 10L0 21v20l18 11', s='#d99a1c', w=3)],
  'picnic': ['Mantel de picnic', 30, 30, caja(30, 30, '#fff6ee') + '<rect width="15" height="30" fill="#ff6f6f" opacity=".45"/><rect width="30" height="15" fill="#ff6f6f" opacity=".45"/>'],
  'playa': ['Arena con conchas', 70, 56, caja(70, 56, '#f4ddaa') + estrella(18, 16, 9, '#ff9f5e', '#d9702c', 1) + p('M46 44q-9-1-9-10 9-8 18 0 0 9-9 10z', '#ffc2b0', '#d9806a', 1) + p('M46 44v-14M42 43l-3-11M50 43l3-11', s='#d9806a', w=1) + ''.join(c(x, y, 1.3, '#cfae74') for x, y in ((40, 8), (60, 18), (10, 40), (28, 30), (62, 50)))],
  'huellas': ['Nieve con huellas', 60, 60, caja(60, 60, '#f2f7ff') + ''.join(g(f'translate({x} {y}) rotate(30)', e(0, 3, 6, 5, '#b9cde8'), *[c(a, b, 2.4, '#b9cde8') for a, b in ((-7, -3), (-2.5, -7), (2.5, -7), (7, -3))]) for x, y in ((16, 18), (44, 46)))],
  'cielo': ['Caminar por las nubes', 80, 54, caja(80, 54, '#8fd0ff') + ''.join(c(x, y, rr, '#fff') for x, y, rr in ((16, 18, 9), (27, 13, 11), (37, 19, 8), (54, 42, 8), (64, 38, 10), (73, 44, 7))) + brillo(60, 14, 5) + brillo(20, 44, 4)],
  'galaxia': ['Galaxia', 90, 80, caja(90, 80, '#2c2557') + c(24, 26, 10, '#ff9fbc') + e(24, 26, 17, 4, 'none', '#ffe27a', 2) + c(66, 58, 6, '#7fe0ff') + estrella(64, 18, 6, '#ffe27a') + estrella(20, 62, 4.5, '#ffe27a') + ''.join(c(x, y, 1.2, '#fff') for x, y in ((46, 8), (8, 44), (44, 46), (80, 34), (38, 70), (84, 74)))],
  'limones': ['Azulejos con limones', 44, 44, caja(44, 44, '#fff') + p('M0 0h44v44H0z', s='#5a9ad8', w=3) + ''.join(c(x, y, 5, '#bfe3ff') for x, y in ((0, 0), (44, 0), (0, 44), (44, 44))) + e(22, 22, 11, 9, '#ffd84d', '#d9a81c', 1.5) + p('M26 13q8-6 11 1-6 5-11-1z', '#6fae4f')],
  'sakuraagua': ['Río con pétalos', 76, 48, caja(76, 48, '#4f93c0') + p('M0 14q19-9 38 0t38 0M0 38q19-9 38 0t38 0', s='#a8dcf0', w=2) + ''.join(flor(x, y, rr, col) for x, y, rr, col in ((20, 25, 7, '#ffb7ce'), (56, 8, 5, '#fff'), (60, 30, 6, '#ff9fbc')))],
}

# ───────────── MÁS ALFOMBRAS ─────────────
def plana(*s): return g('scale(1 .55)', *s)
ALFOMBRAS = {
  'shiba': ['Shiba', plana(p('M-82-24l-6-70 52 36M82-24l6-70-52 36', '#f0a85a', '#b9702a', 4), e(0, 0, 92, 74, '#f0a85a', '#b9702a', 4), p('M-82 8q24-16 54 0 18 8 28 26 10-18 28-26 30-16 54 0-24 62-82 62T-82 8z', '#fff3e0'), cara(0, -6, 4, True))],
  'panda': ['Panda', plana(c(-64, -58, 30, '#33282a'), c(64, -58, 30, '#33282a'), c(0, 0, 88, '#fffdf8', '#c9bdb4', 4), e(-34, -6, 22, 27, '#33282a', a='transform="rotate(35 -34 -6)"'), e(34, -6, 22, 27, '#33282a', a='transform="rotate(-35 34 -6)"'), c(-30, -8, 9, '#fff'), c(30, -8, 9, '#fff'), e(0, 26, 12, 8, '#33282a'), p('M-16 42q16 16 32 0', s='#33282a', w=5), e(-58, 32, 14, 9, '#ff8fab'), e(58, 32, 14, 9, '#ff8fab'))],
  'rana': ['Rana', plana(c(-48, -58, 30, '#8fd477', '#4f8f3a', 4), c(48, -58, 30, '#8fd477', '#4f8f3a', 4), e(0, 6, 94, 76, '#8fd477', '#4f8f3a', 4), c(-48, -58, 17, '#fff'), c(48, -58, 17, '#fff'), c(-48, -56, 9, '#2b1a20'), c(48, -56, 9, '#2b1a20'), e(0, 34, 56, 34, '#e8f2b8'), p('M-30 8q30 24 60 0', s='#3f6b38', w=6), e(-62, 4, 15, 10, '#ff8fab'), e(62, 4, 15, 10, '#ff8fab'))],
  'ramen': ['Cuenco de ramen', plana(c(0, 0, 94, '#e5533d', '#9c2a1c', 4), c(0, 0, 78, '#ffd98a'), c(0, 0, 87, 'none', '#fff3da', 4, 'stroke-dasharray="16 12"'), p('M-60 6q14-16 28 0t28 0 28 0M-52 30q14-16 28 0t28 0 28 0M-40 52q14-16 28 0t28 0', s='#e8a83a', w=5), c(-26, -32, 25, '#fff', '#c9b08c', 3), c(-26, -32, 11, '#ffb02e'), c(34, -30, 22, '#fff6e6', '#c9b08c', 3), p('M28-30q6-9 13 0t-5 9-7-4', s='#ff6f8e', w=4), r(10, 8, 46, 34, '#2f5844', 4))],
  'donut': ['Dónut', plana(c(0, 0, 92, '#e8b46a', '#b97f3a', 4), p('M0-80c46 0 80 30 80 74q-10 20-20 4-2 34-24 24-14 40-32 6-20 34-34 2-30 24-30-20-22 4-20-20C-78-52-44-80 0-80z', '#ff9fbc', '#d9628a', 3), c(0, -4, 28, '#b5804c', '#b97f3a', 4), *[r(x, y, 7, 18, col, 3.5, a=f'transform="rotate({a} {x} {y})"') for x, y, a, col in ((-44, -40, 40, '#fff'), (0, -58, 90, '#7fd0e8'), (44, -36, -40, '#ffd45e'), (52, 8, 10, '#8fd477'), (-56, 4, -20, '#ffd45e'), (-20, 46, 70, '#fff'), (26, 40, -60, '#b79cf0'))])],
  'corazona': ['Corazón con puntilla', plana(corazon(0, 10, 88, '#fff', '#ffb7ce', 4), corazon(0, 10, 74, '#ff9fbc'), corazon(0, 10, 56, 'none', '#fff', 5), cara(0, 0, 2.6, True))],
  'margarita': ['Margarita', plana(*[e(0, -56, 26, 40, '#fff', '#c9d4ea', 4, f'transform="rotate({a})"') for a in range(0, 360, 45)], c(0, 0, 42, '#ffd45e', '#d99a1c', 4), cara(0, -2, 2.4))],
  'luna': ['Luna dormilona', plana(c(0, 0, 92, '#2c3a70'), c(0, 0, 80, 'none', '#ffe27a', 3, 'stroke-dasharray="6 14"'), c(-4, 0, 58, '#ffe58a'), c(24, -16, 46, '#2c3a70'), cara(-30, 14, 1.8, True), estrella(36, -34, 17, '#ffe27a'), estrella(48, 22, 11, '#fff'), estrella(10, 46, 9, '#ffe27a'))],
  'melocoton': ['Melocotón', plana(p('M0 86C-66 78-104 22-84-30S-24-78 0-52c24-26 64-30 84 22S66 78 0 86z', '#ffb08a', '#e0785a', 4), p('M0-52q-16 28-6 60', s='#e0785a', w=4), p('M2-56q18-40 60-28-14 34-60 28z', '#8fd477', '#4f8f3a', 3), cara(0, 24, 3))],
  'runner': ['Camino de pétalos', ''.join(g(f'translate({x} {y}) scale(1 .55)', flor(0, 0, 27, col)) for x, y, col in ((-66, -30, '#ffc6d8'), (-30, -14, '#fff0f4'), (6, 2, '#ff9fbc'), (42, 18, '#fff0f4'), (76, 34, '#ffc6d8')))],
}
