"""Genera static/mascota.js, la capa del modo mascota que va encima de la cara.
Desde la raíz del repo: PYTHONUTF8=1 python tools/mascota/build.py
Las fuentes son base.html + capa*.js (pantallas), robot.js (enganche con el robot) y los dibujos en Python."""
import json
import re
import sys

S = 'tools/mascota'
sys.path.insert(0, S)
sys.argv = [sys.argv[0], S]
R = lambda p: open(p, encoding='utf-8').read()

base = R(S + '/base.html')
js = base.split("<script>\n'use strict';")[1].split('</script>')[0]
css = base.split('<style>')[1].split('</style>')[0]


def corta(a, b, nuevo):
    global js
    i, j = js.index(a), js.index(b)
    js = js[:i] + nuevo + js[j:]


def cambia(a, b, n=1):
    global js
    assert a in js, a
    js = js.replace(a, b, n)


exec(R(S + '/capa.py'))
exec(R(S + '/capa2.py'))
exec(R(S + '/capa3.py'))
exec(R(S + '/capa10.py'))

# ── lo que en la demo era de mentira ──
cambia("window.kaitoDormirse = () => {}; window.kaitoIrAlReloj = () => {};\n", "")
cambia("try { Object.assign(S, JSON.parse(localStorage.getItem('kaitoDemo2') || '{}')); } catch {}",
       "Object.assign(S, JSON.parse(GUARDADO));")
cambia("const guardar = () => { try { localStorage.setItem('kaitoTama', JSON.stringify(TAMA)); localStorage.setItem('kaitoDemo2', JSON.stringify(S)); } catch {} };",
       "const guardar = () => { clearTimeout(tGuarda); tGuarda = setTimeout(() => fetch('/mascota/guardado', {method: 'POST', body: JSON.stringify(S)}), 800); };")
cambia("set: v => { TAMA.yen = v; }", "set: v => { mueveYenes(v - TAMA.yen); TAMA.yen = v; }")
# se empieza de cero, sin lo que la demo traía de ejemplo
cambia("sellos:2,", "sellos:0,")
cambia("amistad:12,", "amistad:0,")
cambia("Mañana hay otra (usa «Pasar un día»)", "Mañana hay otra")
# la cara se queda como esté puesta (claro/oscuro) si no hay fondo ganado
cambia("document.documentElement.style.setProperty('--cara-fondo', f || '#15100a');",
       "f ? document.documentElement.style.setProperty('--cara-fondo', f) : document.documentElement.style.removeProperty('--cara-fondo');", 9)
cambia("document.querySelectorAll('.acc').forEach(n => n.remove());\n  const face = document.getElementById('face');",
       "document.querySelectorAll('.acc').forEach(n => n.remove());\n  const face = document.getElementById('face');\n"
       "  if (!activo) { face.style.translate = ''; document.documentElement.style.removeProperty('--cara-fondo'); document.body.style.background = ''; return; }")
# el cajón y la nube solo se esconden con el modo encendido (las monedas al ganar siguen saliendo)
cambia("#mascotaDrawer,#mascotaFondo,#necesidad,#mascotaFx,#monedero{display:none!important}",
       "html.mascota-on #mascotaDrawer,html.mascota-on #mascotaFondo,html.mascota-on #necesidad{display:none!important}")
cambia("if (pantalla !== 'cara' || e.clientY < innerHeight - 110) return;",
       "if (!activo || pantalla !== 'cara' || e.clientY < innerHeight - 110 || window.kaitoJugando || face.classList.contains('sensei')) return;")
# comida: el servidor es el de verdad
cambia("if (!res.ok) return aviso('Te faltan yenes');", "sincroniza(res); if (!res.ok) return aviso('Te faltan yenes');")
i = js.rindex("ir('cara');")
js = js[:i] + R(S + '/robot.js')

scoped = []
for line in css.split('\n'):
    if line.startswith(('.', 'button', 'h2', '#aviso', 'textarea')):
        sel, _, rest = line.partition('{')
        scoped.append(','.join('#demo ' + s for s in sel.split(',')) + '{' + rest)
    elif line.startswith('@keyframes'):
        scoped.append(line)
# los dos colores del :root de la demo que usan los carteles; sin ellos el aviso salía sin fondo
estilo = '#demo{--crema:#fff3da;--tinta:#3a2a10}\n' + '\n'.join(scoped) + R(S + '/capa.css')

js = js.replace('💴', '<svg width="22" height="22" viewBox="0 0 32 32" style="vertical-align:-5px"><use href="#i-moneda"/></svg>')

salida = f"""/* GENERADO por tools/mascota/build.py: no editar a mano. */
(async () => {{
'use strict';
const lee = u => fetch(u).then(r => {{ if (!r.ok) throw new Error(u); return r; }});
let GUARDADO, INICIO;
try {{ [GUARDADO, INICIO] = await Promise.all([lee('/mascota/guardado').then(r => r.text()), lee('/tamagotchi/estado').then(r => r.json())]); }}
catch (e) {{ return console.warn('mascota: sin servidor', e); }} // sin lo guardado no se arranca: se pisaría
document.head.insertAdjacentHTML('beforeend', '<style>' + {json.dumps(estilo, ensure_ascii=False)} + '</style>');
document.body.insertAdjacentHTML('beforeend', '<div id="demo" aria-hidden="true"></div>');
const CAT = INICIO.catalogo, TAMA = {{objetos: INICIO.objetos, yen: INICIO.yenes, espera: INICIO.espera, hambre: INICIO.hambre, sed: INICIO.sed, libre: INICIO.libre, estudios: INICIO.estudios}};
let activo = !!INICIO.activo, tGuarda;
{js}
}})();
"""
open('static/mascota.js', 'w', encoding='utf-8', newline='\n').write(salida)
# nombres de cada familia (huevo, bebé, normal, raro, épico) para el panel de mascotas de la web
open('static/mascota_familias.json', 'w', encoding='utf-8', newline='\n').write(json.dumps({f: d['n'] for f, d in PETS.items()}, ensure_ascii=False, indent=1))
print(len(salida))
# los veinte sellos (nombre y cómo se ganan) para elegirlos en el panel de mascotas
c8 = R(S + '/capa8.js')
nombres = json.loads('[' + re.search(r"const ROMAJI = \[(.*?)\];", c8).group(1).replace("'", '"') + ']')
como = [m[1] for m in re.findall(r",'([^',]+)','([^']+)'\],\s*\n", c8)]
assert len(nombres) == len(como) == 20, (len(nombres), len(como))
open('static/mascota_sellos.json', 'w', encoding='utf-8', newline='\n').write(json.dumps(list(zip(nombres, como)), ensure_ascii=False, indent=1))
