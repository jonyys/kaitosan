# los objetos de objetos/*.py (cara, cuarto, puertas y ventanas) y capa10.js, que los mete en el juego. Se ejecuta dentro de build.py.
sys.path.insert(0, S + '/objetos')
import caras, cuarto, mas

CAJAS = json.loads(R(S + '/objetos/cajas.json'))  # recorte de cada objeto de cara, en coordenadas de la pantalla
DORADOS = {'capibara', 'kitsune', 'coronita', 'mariposa', 'sakurab', 'lei', 'onsen', 'arcade', 'neon', 'fuegos', 'noche', 'galaxia'}
rareza = lambda i, n: 2 if i in DORADOS else 1 if n % 4 == 3 else 0
svg = lambda caja, s: f'<svg viewBox="{caja}" width="1em" height="1em" style="vertical-align:middle;overflow:visible">{s}</svg>'
cosas, recortes = [], []

for pre, clave, tipo, dic in (('gx', 'G', 'gorro', caras.G), ('fx', 'F', 'gafas', caras.GA), ('bx', 'B', 'boca', caras.B), ('cx', 'C', 'cuello', caras.C)):
    for n, (i, (nombre, s)) in enumerate(dic.items()):
        x, y, w, h = CAJAS[f'{clave}-{i}']
        cosas.append({'id': f'{pre}-{i}', 'ic': svg(f'{x} {y} {w} {h}', s), 'jp': nombre, 'tipo': tipo, 'r': rareza(i, n), 'f': None, 'v': {'caja': [x, y, w, h], 's': s}})

for pre, tipo, dic in (('mx', 'mueble', cuarto.M), ('wx', 'pared', cuarto.W), ('rx', 'figura', cuarto.F), ('vx', 'pared', mas.V)):
    for n, (i, (nombre, s)) in enumerate(dic.items()):
        for clip in re.findall(r'<clipPath.*?</clipPath>', s):  # los recortes van una sola vez, fuera del dibujo
            recortes.append(clip)
            s = s.replace(clip, '')
        cosas.append({'id': f'{pre}-{i}', 'ic': svg('0 0 64 64', s), 'jp': nombre, 'tipo': tipo, 'r': rareza(i, n), 'f': None})

# paredes, suelos, alfombras y puertas. Las claves que ya existían (seigaiha, koi, luna…) cambian de dibujo
alfombras = {('onigiri' if k == 'onigiria' else k): v for k, v in {**cuarto.ALFOMBRAS, **mas.ALFOMBRAS}.items()}
grupos = {'tapiz': cuarto.PAREDES, 'solado': {**cuarto.SUELOS, **mas.SUELOS}, 'moqueta': alfombras,
          'puerta': {k: list(v) for k, v in mas.PUERTAS.items()}}
grupos = {t: {k: list(v) for k, v in g.items()} for t, g in grupos.items()}
raros = [f'{t}-{k}' for t, g in grupos.items() for n, k in enumerate(g) if rareza(k, n) == 1]
dorados = [f'{t}-{k}' for t, g in grupos.items() for k in g if k in DORADOS]

c10 = R(S + '/capa10.js')
for marca, dato in (('COSAS', cosas), ('GRUPOS', grupos), ('RAROS', raros), ('DORADOS', dorados),
                    ('RECORTES', '<svg width="0" height="0" style="position:absolute"><defs>' + ''.join(recortes) + '</defs></svg>')):
    c10 = c10.replace(f'%{marca}%', json.dumps(dato, ensure_ascii=False))
i = js.rindex("ir('cara');")
js = js[:i] + c10 + js[i:]
