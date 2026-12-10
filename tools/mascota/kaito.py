# Kaito Domoto a partir de la imagen del usuario
LIN = '#7a3410'
def melena():
    # solo el pelo de la cabeza: casco que cae por los lados y unas puntas cortas arriba
    d = ('M29 86Q31 78 28 72Q26 78 21 80Q26 70 26 60Q23 62 19 62Q26 54 28 42C30 24 44 14 54 14L50 6Q60 8 62 13Q66 5 76 4Q71 9 72 14'
         'L84 9Q81 14 82 18C94 24 99 34 100 44Q102 54 109 60Q104 61 101 59Q102 70 108 78Q102 77 100 72Q97 78 99 86Q90 80 90 68L38 68Q38 80 29 86Z')
    return p(d, '#c9652a', LIN, 1.4)
def flequillo():
    d = ('M30 66C23 36 40 14 64 14S105 36 98 66Q96 58 92 52Q93 60 89 66Q87 52 82 44Q83 54 78 60Q77 50 74 43Q73 50 69 53Q69 48 68 43'
         'Q68 62 62 76Q60 58 58 45Q56 54 49 60Q51 50 51 44Q47 52 40 58Q42 48 40 45Q34 54 34 64Q32 58 33 52Z')
    return (p(d, '#de7d33', LIN, 1.3) + p('M44 30q8-10 20-11M70 21q14 3 22 15M37 43q2-9 8-15M58 28q0 10-3 17M76 28q6 8 6 18', s='#f5ab5c', w=2.4) +
            p('M62 16q-5-10-13-12q10 0 16 8q2-8 11-10q-7 5-7 14Z', '#de7d33', LIN, 1.2))
def ojo(x, y, k=1, d=1):
    return (f'<g transform="translate({x} {y}) scale({k*d} {k})">' + p('M-11-3C-8-12 7-13 11-5C12 4 8 11 0 11S-11 5-11-3Z', '#fff') +
            e(0, 1, 7.6, 10, '#8f3418') + e(0, 4, 5.4, 6, '#c2562a') + e(0, 0, 3.4, 4.6, '#2c0c04') + e(-2.6, -4.4, 3.6, 3.1, '#fff') + c(3.4, 5, 1.4, '#fff') +
            p('M-12-3C-8-13 7-14 12-5', s='#2c120a', w=2.8) + p('M-6 11q6 2 11-1', s='#8a4a30', w=1.1) + '</g>')
def cabeza_kaito(y=0, k=1, boca='serio', bebe=False):
    o = f'<g transform="translate(64 {60+y}) scale({k}) translate(-64 -60)">' + melena()
    o += e(33, 66, 6, 8, u('piel')) + e(95, 66, 6, 8, u('piel')) + p('M33 64q-3 2 0 6M95 64q3 2 0 6', s='#c8825a', w=1.2)
    o += p('M34 52C34 26 94 26 94 52C94 72 83 86 64 96C45 86 34 72 34 52Z', u('piel'))
    o += p('M41 49q9-5 17-1M87 49q-9-5-17-1', s=LIN, w=1.8)
    o += ojo(49, 63, 1.12 if bebe else 1) + ojo(79, 63, 1.12 if bebe else 1, -1)
    o += p('M63 73l3 4-3 1', s='#c07448', w=1.4) + mofletes(77, 24)
    if boca == 'risa': o += p('M55 82q9 11 18 0Z', '#8a2a1c') + p('M57 83h14l-2 3h-10Z', '#fff')
    elif boca == 'sonrisa': o += p('M56 83q8 7 16 0', s='#8a3a20', w=2.2)
    else: o += e(64, 84, 3.6, 1.8, '#a8502c')
    o += flequillo()
    if not bebe: o += c(97, 74, 3.2, 'none', 'stroke="#d8e2ea" stroke-width="1.8"')
    return o + '</g>'
def chaqueta(y=0):
    return (f'<g transform="translate(0 {y})">' + p('M55 84h18v16H55Z', u('piel')) + p('M20 128C22 106 34 96 48 94H80C94 96 106 106 108 128Z', u('nieve'), '#a89a86', 1.4) +
            p('M52 94H76L66 124Z', '#14303a') + p('M52 90q12 7 24 0v8q-12 7-24 0Z', '#14303a') +
            p('M52 92L34 96 48 112 64 124 56 104Z', '#fffdf6', '#a89a86', 1.4) + p('M76 92L94 96 80 112 64 124 72 104Z', '#fffdf6', '#a89a86', 1.4) + p('M64 124v6', s=u('oro'), w=3) + c(64, 123, 2.6, u('oro')) + '</g>')
def neopreno():
    return p('M55 84h18v16H55Z', u('piel')) + p('M24 128C26 106 38 96 52 94L64 104 76 94C90 96 102 106 104 128Z', '#1c2f3d') + p('M38 106l-4 22M90 106l4 22', s='#4fb8e8', w=5) + p('M52 94q12 18 24 0', s='#e8d9b8', w=1.8) + c(64, 108, 6, u('perla'))
def tabla(x, g, h=104): return f'<g transform="translate({x} 66) rotate({g})">' + p(f'M0 {-h/2}C17 {-h/4} 17 {h/4} 0 {h/2}C-17 {h/4}-17 {-h/4} 0 {-h/2}Z', u('nieve'), '#2a78c8', 3) + p(f'M0 {-h/2+6}V{h/2-6}', s='#e0342c', w=3) + p('M-10-8q10-9 20 0', s='#4fb8e8', w=4) + '</g>'
def K1(): return huevo('perla', p('M22 84q14-18 28-4t28 0t28 0', s='#2a9ad8', w=8) + p('M40 52l8-14 5 10 9-18 6 17 10-13 1 15 11-5-7 16q-22-12-43-8Z', '#de7d33', LIN, 1.4), 'a-azul')
def K2(): return e(64, 122, 28, 5, '#000', 'opacity=".3"') + p('M40 124C40 104 50 96 64 96S88 104 88 124Z', '#4fb8e8') + p('M52 98q12 8 24 0', s='#fff', w=3) + cabeza_kaito(4, .86, 'sonrisa', True)
def K3(): return chaqueta() + cabeza_kaito()
def K4(): return c(64, 64, 62, u('a-azul')) + tabla(106, 16) + neopreno() + cabeza_kaito(boca='sonrisa') + olas(116)
def K5():
    o = c(64, 62, 64, u('a-oro'))
    o += p('M4 112C-6 62 18 28 46 24C32 40 34 56 46 60C40 74 52 94 76 90C98 86 104 68 124 74V124H4Z', u('azulf')) + p('M10 76C8 52 24 36 44 28M16 98C6 84 8 70 14 60', s='#fff', w=4) + ''.join(c(x, y, r, '#fff') for x, y, r in ((50, 24, 5), (38, 18, 3.4), (60, 30, 3), (120, 68, 4), (112, 60, 2.6)))
    o += tabla(108, 22, 108) + neopreno() + c(64, 108, 14, u('a-rosa')) + c(64, 108, 8, u('perla')) + cabeza_kaito(boca='risa')
    return o + chispas((12, 14, 1.2), (114, 16, 1), (22, 118, .8), (108, 108, .8))
