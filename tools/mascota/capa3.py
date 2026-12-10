# la cría: dibujos de epicas.py + capa3.js, antes del arranque
ns = {}
exec(R(S + '/epicas.py'), ns)
pref = lambda t: t.replace('url(#', 'url(#m-')
PETS = {}
for titulo, formas in ns['FILAS']:
    f = titulo[0]
    PETS[f] = {'n': [n for _, n in formas], 'f': [pref(formas[0][0]()), pref(formas[1][0]()), pref(formas[2][0]()), pref(ns['raro'](formas[3][0], f)), pref(ns['epico'](formas[4][0], f))]}
exec(R(S + '/rig.py'), ns)
RIG = {f: [{k: (v if k == 'tipo' else pref(v)) for k, v in r.items()} for r in l] for f, l in ns['RIG'].items()}
mdefs = pref(ns['DEFS'].replace('id="', 'id="m-'))
c3 = (R(S + '/capa3.js') + R(S + '/capa4.js') + R(S + '/capa5.js') + R(S + '/capa6.js') + R(S + '/capa7.js')).replace('%RIG%', json.dumps(RIG, ensure_ascii=False)).replace('%PETS%', json.dumps(PETS, ensure_ascii=False)).replace('%MDEFS%', json.dumps(mdefs))
i = js.rindex("ir('cara');")
js = js[:i] + c3 + js[i:]
