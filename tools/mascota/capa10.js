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
  // lo retirado: quien lo tuviera (o lo llevara puesto) se queda con su relevo
  const RELEVO = {auric: 'gx-gatodur', bigote: 'bx-clasico', pajarita: 'cx-pajag', bufanda: 'cx-bufandag',
    // los que repetían algo que ya había: vuelve el de siempre
    'gx-rana': 'rana', 'gx-sakura': 'coronaf', 'gx-kitsune': 'kitsunem', 'gx-amigasa': 'kasa', 'gx-conejocaido': 'conejo', 'gx-coronita': 'corona', 'gx-origami': 'kabuto',
    'fx-finas': 'gafas', 'fx-corazon': 'gcorazon', 'fx-sol2': 'sol', 'cx-cascabelg': 'cascabel', 'cx-marineg': 'marinero', 'mx-lseta': 'seta',
    'solado-espiga': 'solado-madera', 'solado-ichimatsu': 'solado-damero', 'solado-picnic': 'solado-damero', 'solado-agua': 'solado-estanque', 'solado-musgo': 'solado-piedra',
    'solado-playa': 'solado-arena', 'solado-huellas': 'solado-nieve', 'solado-galaxia': 'solado-cosmos', 'solado-cielo': 'solado-nube'};
  Object.entries(RELEVO).forEach(([de, a]) => {
    const gana = !EXCLUSIVOS[a]; // lo que se gana haciendo algo no se regala por el relevo
    if (S.tengo[de]) { if (gana) S.tengo[a] = 1; delete S.tengo[de]; }
    Object.keys(S.puesto).forEach(k => { if (S.puesto[k] === de) S.puesto[k] = gana || S.tengo[a] ? a : null; });
    S.sala?.cosas.forEach(k => { if (k.id === de) k.id = a; });
    if (S.sala && de.startsWith('solado-') && S.sala.suelo === de.slice(7)) S.sala.suelo = gana || S.tengo[a] ? a.slice(7) : 'tatami';
  });
}

