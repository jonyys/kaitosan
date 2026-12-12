/* ============ la segunda tanda de objetos (objetos/*.py) ============ */
COSAS.push(...%COSAS%);
document.body.insertAdjacentHTML('beforeend', %RECORTES%);
{
  const nuevos = %GRUPOS%, raros = new Set(%RAROS%), dorados = new Set(%DORADOS%);
  Object.values(GRUPOS).forEach(([tipo, grupo, n]) => Object.entries(nuevos[tipo] || {}).forEach(([k, def]) => {
    grupo[k] = def;
    const id = `${tipo}-${k}`, c = {id, ic: muestraDe(tipo, k, def), jp: `${n} ${def[0].toLowerCase()}`, tipo, r: dorados.has(id) ? 2 : raros.has(id) ? 1 : 0, f: null};
    const ya = cosa(id);
    ya ? Object.assign(ya, {ic: c.ic, jp: c.jp}) : COSAS.push(c);
  }));
  // lo retirado y lo que lo sustituye: el antiguo desaparece y quien lo tuviera (o lo llevara puesto) se queda el nuevo
  const RELEVO = {auric: 'gx-gatodur', bigote: 'bx-clasico', pajarita: 'cx-pajag', bufanda: 'cx-bufandag',
    rana: 'gx-rana', coronaf: 'gx-sakura', kitsunem: 'gx-kitsune', kasa: 'gx-amigasa', conejo: 'gx-conejocaido', corona: 'gx-coronita', kabuto: 'gx-origami',
    gato: 'gx-gatogorro', hachimaki: 'gx-tokin', fresa: 'gx-daifuku', gafas: 'fx-finas', gcorazon: 'fx-corazon', sol: 'fx-sol2', cascabel: 'cx-cascabelg', marinero: 'cx-marineg',
    seta: 'mx-lseta', shiba: 'rx-shibas', farol: 'wx-farolillos', 'moqueta-sakura': 'moqueta-margarita',
    'solado-madera': 'solado-espiga', 'solado-damero': 'solado-ichimatsu', 'solado-estanque': 'solado-agua', 'solado-piedra': 'solado-musgo',
    'solado-arena': 'solado-playa', 'solado-nieve': 'solado-huellas', 'solado-cosmos': 'solado-galaxia', 'solado-nube': 'solado-cielo'};
  const DECO = {solado: ['suelo', SUELOS], moqueta: ['alfombra', ALFOMBRAS]};
  Object.entries(RELEVO).forEach(([de, a]) => {
    const k = COSAS.findIndex(c => c.id === de); if (k >= 0) COSAS.splice(k, 1);
    if (DE_SERIE.includes(de)) DE_SERIE[DE_SERIE.indexOf(de)] = a;
    if (EXCLUSIVOS[de]) { EXCLUSIVOS[a] = EXCLUSIVOS[de]; delete EXCLUSIVOS[de]; }
    if (S.tengo[de]) { S.tengo[a] = 1; delete S.tengo[de]; }
    Object.keys(S.puesto).forEach(x => { if (S.puesto[x] === de) S.puesto[x] = a; });
    if (S.anunciadas) S.anunciadas = S.anunciadas.map(x => x === de ? a : x);
    S.sala?.cosas.forEach(x => { if (x.id === de) x.id = a; });
    const [tipo, ...resto] = de.split('-'), d = DECO[tipo];
    if (d) { delete d[1][resto.join('-')]; if (S.sala?.[d[0]] === resto.join('-')) S.sala[d[0]] = a.slice(tipo.length + 1); }
  });
  DE_SERIE.forEach(id => S.tengo[id] = 1);
}

