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
  const RELEVO = {auric: 'gx-gatodur', bigote: 'bx-clasico', pajarita: 'cx-pajag', bufanda: 'cx-bufandag'};
  Object.entries(RELEVO).forEach(([de, a]) => {
    if (S.tengo[de]) { S.tengo[a] = 1; delete S.tengo[de]; }
    Object.keys(S.puesto).forEach(k => { if (S.puesto[k] === de) S.puesto[k] = a; });
  });
}

