# la cría: los dibujos (epicas.py + rig.py + nuevos.py) y capa3.js…capa8.js, antes del arranque
ns = {}
exec(R(S + '/epicas.py'), ns)

# los ojos salen en tres versiones (abiertos, felices ^^ y dormidos) para parpadear y poner caras
p = ns['p']
def arco(x, y, r, k):  # k<0 feliz, k>0 dormido
    d = f'M{x-r} {y - r*k*.25}q{r} {r*k} {2*r} 0'
    return p(d, s='#fff3da', w=r*.8, x='opacity=".55"') + p(d, s='#2a1408', w=r*.45)
def capas(abierto, ojos):
    return (f'<g class="oj-a">{abierto}</g><g class="oj-f">{"".join(arco(x, y, r, -1.3) for x, y, r in ojos)}</g>'
            f'<g class="oj-d">{"".join(arco(x, y + r*.2, r, 1.0) for x, y, r in ojos)}</g>')
o0 = ns['ojos']
def ojos(y, sep, r, *a, **k):
    if k.get('cerrado') or (len(a) > 3 and a[3]): return o0(y, sep, r, *a, **k)
    x = k.get('x', a[1] if len(a) > 1 else 64)
    return capas(o0(y, sep, r, *a, **k), [(x - sep, y, r), (x + sep, y, r)])
k0 = ns['ojo']
ns.update(ojos=ojos, capas=capas, ojo=lambda x, y, *a, **kw: capas(k0(x, y, *a, **kw), [(x, y, 6)]))
# el kyūbi dibuja sus propios ojos
exec(R(S + '/rig.py').replace("o += p(f'M{k*5} 5Q", "o += capas(p(f'M{k*5} 5Q").replace("c(k*14.5, -3.5, 1.7, '#fff')", "c(k*14.5, -3.5, 1.7, '#fff'), [(k*17, -1, 9)])"), ns)
exec(R(S + '/nuevos.py'), ns)
exec(R(S + '/korso.py'), ns)

pref = lambda t: t.replace('url(#', 'url(#m-')
# de cada familia: nombres y huevo; el bebé y los adultos los monta capa3.js con las piezas del muñeco
PETS = {t[0]: {'n': [n for _, n in formas], 'f': [pref(formas[0][0]())]} for t, formas in ns['FILAS']}
for f, (nombres, huevo) in ns['NUEVOS_PETS'].items():
    PETS[f] = {'n': nombres, 'f': [pref(huevo) if huevo else PETS[f]['f'][0]]}
pieza = lambda r: {k: (v if k == 'tipo' else pref(v)) for k, v in r.items()}
RIG = {f: [pieza(r) for r in l] for f, l in ns['RIG'].items()}
BEBES = {f: pieza(r) for f, r in ns['BEBES'].items()}
mdefs = pref(ns['DEFS'].replace('id="', 'id="m-'))
c3 = ''.join(R(f'{S}/capa{n}.js') for n in '3456789')
for marca, dato in (('RIG', RIG), ('BEBES', BEBES), ('PETS', PETS), ('MDEFS', mdefs)):
    c3 = c3.replace(f'%{marca}%', json.dumps(dato, ensure_ascii=False))
i = js.rindex("ir('cara');")
js = js[:i] + c3 + js[i:]
