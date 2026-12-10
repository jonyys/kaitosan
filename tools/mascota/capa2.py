# Mete en la demo los dibujos aprobados y las pantallas rehechas (capa2.js). Se ejecuta dentro de build.py.
import sys, json
sys.path.insert(0, S)
import dib
D1 = dict(dib.D); import dib2; D2 = dict(dib.D); import dib3; D3 = dict(dib.D)
ART = {n: f'<svg viewBox="0 0 64 64" width="1em" height="1em" style="vertical-align:middle">{s}</svg>' for n, (g, s) in {**D1, **D2, **D3}.items()}
DEFS = dib.G

# id, nombre del dibujo, tipo, rareza, fiesta
def L(tipo, filas): return [(i, n, tipo, r, f) for i, n, r, f in filas]
def t(txt):
    out = []
    for trozo in txt.split(';'):
        p = [x.strip() for x in trozo.split(',')]
        out.append((p[0], p[1], int(p[2]), p[3] if len(p) > 3 else None))
    return out
LISTA = (
 L('gorro', t('hachimaki,Hachimaki,0;gorra,Gorra,0;flor,Flor de sakura,0;lazo,Lazo,0;gato,Orejas de gato,1;kasa,Sombrero de paja,1;corona,Corona,2;kabuto,Casco samurái,2;kitsunem,Máscara kitsune,1;auric,Auriculares,1;chef,Gorro de cocinero,0;navidad,Gorro navideño,1;rana,Capucha de rana,1;boina,Boina,0;kanzashi,Kanzashi,1;moto,Casco de moto,0;halo,Halo,2;conejo,Orejas de conejito,0;osito,Gorro de osito,0;fresa,Gorro fresita,0;pollito,Pollito en la cabeza,1;nube,Nube con arcoíris,1;unicornio,Cuerno de unicornio,2;coronaf,Corona de flores,0;dormir,Gorro de dormir,0;tiburon,Capucha de tiburón,1;dino,Capucha de dino,1;onigorro,Gorro onigiri,0;flan,Gorro flan,0;abeja,Antenas de abejita,0;helice,Gorra de hélice,0;lazog,Lazo gigante,1;pinzas,Pinzas de gatito,0')) +
 L('gafas', t('gafas,Gafas redondas,0;sol,Gafas de sol,1;gcorazon,Gafas corazón,0;gestrella,Gafas estrella,1')) +
 L('boca', t('bigote,Bigote,1')) +
 L('cuello', t('pajarita,Pajarita,0;bufanda,Bufanda,0;cascabel,Cascabel,0;marinero,Cuello marinero,1')) +
 L('fondo', t('fuji,Monte Fuji,1;sakura,Cerezos,0;mar,Gran ola,0')) +
 L('pared', t('ventana,Ventana shoji,0;guirnalda,Guirnalda de estrellas,0;furin,Campanilla fūrin,0;pergamino,Pergamino,1;lnube,Lámpara nube,0;farol,Farolillo,0;abanico,Abanico,0')) +
 L('mueble', t('bonsai,Bonsái,0;daruma,Daruma,0;neko,Maneki neko,2;futon,Futón,0;kotatsu,Kotatsu,1;andon,Lámpara andon,0;zabuton,Cojín zabuton,0;tetera,Tetera,0;biombo,Biombo,1;koinobori,Carpa koinobori,1;pecera,Pecera,1;estante,Estantería manga,0;tele,Tele retro,1;ikebana,Ikebana,0;tanuki,Peluche tanuki,0;lluna,Lámpara luna,1;batido,Batido de burbujas,0;pconejo,Peluche conejito,0;shiba,Cama de shiba,2;gatotorre,Gato en su torre,1;seta,Taburete seta,0;cactus,Cactus feliz,0;cpez,Cojín pez,0;tostada,Tostada dormilona,0;ranita,Maceta ranita,0;kadomatsu,Kadomatsu,1,oshogatsu;tana,Bambú de tanabata,1,tanabata')) +
 L('figura', t('fig1,Zorro,0;fig2,Panda,0;fig3,Pingüino,1;fig4,Dragón,2;hina,Muñecos hina,1,hina')) +
 L('comida', t('sushi,Sushi,1;hanami,Bento de hanami,1,hanami'))
)
COSAS = [{'id': i, 'ic': ART[n], 'jp': n, 'tipo': tp, 'r': r, 'f': f} for i, n, tp, r, f in LISTA]
menu = {k: ART[n] for k, n in dict(gacha='Gachapón', album='Álbum', armario='Armario', juegos='Minijuegos', comida='Sushi', bano='Baño', cuarto='Habitación (casa)', viaje='Viaje', diario='Diario', omikuji='Suerte', sellos='Sellos', fiestas='Fiestas', amistad='Amistad').items()}
EXTRA = {'caca': [ART['Caca con cara'], ART['Caca apestosa'], ART['Caca realista'], ART['Mancha de barro']],
         'pez': ART['Pez rojo'], 'pezn': ART['Pez negro'], 'poi': ART['Poi nuevo'], 'garra': ART['Garra UFO'],
         'capsula': ART['Cápsula'], 'suerte': ART['Caja de la suerte'], 'taiko': ART['Tambor taiko'], 'fiesta': ART['Fiestas']}

# peces, red, garra, cápsulas y caja con dibujo en vez de emoji
cambia("font-size:${i ? 40 : 56}px;line-height:1;pointer-events:none\">${i ? '🐟' : '🐠'}</div>", "font-size:${i ? 52 : 68}px;line-height:1;pointer-events:none\">${i ? EXTRA.pez : EXTRA.pezn}</div>")
cambia("'<div class=\"a\" style=\"width:90px;height:90px;border-radius:50%;border:7px solid #d9583f;background:#fff3da66;pointer-events:none;left:195px;top:300px\"></div>'",
       "`<div class=\"a\" style=\"font-size:120px;line-height:1;pointer-events:none;left:180px;top:300px\">${EXTRA.poi.replace(/rotate\\(35 32 32\\)/, '')}</div>`")
cambia("poi.style.left = x - 45 + 'px'; poi.style.top = y - 90 + 'px';", "poi.style.left = x - 60 + 'px'; poi.style.top = y - 90 + 'px';")
cambia('<div style="font-size:48px;line-height:.8;text-align:center">🪝</div>', '<div style="font-size:60px;line-height:1;text-align:center;margin-top:-6px">${EXTRA.garra}</div>')
cambia("el('<div class=\"a\" style=\"left:80px;top:80px;width:60px;transition:top .9s\">", "el(`<div class=\"a\" style=\"left:80px;top:80px;width:60px;transition:top .9s\">")
cambia("${EXTRA.garra}</div></div>');", "${EXTRA.garra}</div></div>`);")
cambia(";font-size:36px;padding:8px\">🔴🔵🟡🟢🟣🟠🔴🟡🔵</div>');", ";font-size:40px;line-height:1;padding:8px\">' + EXTRA.capsula.repeat(8) + '</div>');")
cambia("boton('🥢', 'left:170px;top:120px;width:140px;height:220px;border-radius:30px;font-size:70px;background:#d9583f'", "boton(EXTRA.suerte, 'left:150px;top:140px;width:180px;height:200px;font-size:180px;line-height:1;padding:0;background:none'")

capa2 = R(S + '/capa2.js').replace('%COSAS%', json.dumps(COSAS, ensure_ascii=False)).replace('%MENU%', json.dumps(menu, ensure_ascii=False)).replace('%EXTRA%', json.dumps(EXTRA, ensure_ascii=False)).replace('%DEFS%', json.dumps(DEFS))
i = js.rindex("ir('cara');")
js = js[:i] + capa2 + "\nir('cara');\n"
