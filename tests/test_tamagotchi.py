"""Modo tamagotchi: bajada con el tiempo, objetos, juegos, yenes y tienda (BD temporal)."""
import json
import os
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import core.memory
import core.settings_store as ss

ss.DB_PATH = os.path.join(tempfile.mkdtemp(), "t.db")
ss._inicializada = False
from core import tamagotchi as t

B = time.mktime((2026, 1, 5, 8, 0, 0, 0, 0, -1))  # las 8:00 de un día: +5 h sigue siendo el mismo día
H = 3600


def _de_cero():
    ss.settings_set("tamagotchi_estado", "")
    t.estado(B)  # arranca el reloj


def test_palabras_karuta():
    items = [{"jp": "財布", "reading": "さいふ", "meaning": "cartera"}, {"jp": "七", "reading": "しち / なな", "meaning": "siete"},
             {"jp": "～円", "reading": "～えん", "meaning": "yenes"}, {"jp": "箸", "reading": "さいふ", "meaning": "palillos"},
             {"jp": "札入れ", "reading": "", "meaning": "billetera"}]
    assert t.palabras_karuta(items) == [["さいふ", "cartera"], ["しち", "siete"]]


def test_apagado_no_hace_nada():
    assert not t.activo()
    assert t.ganar("clase") is None and not t.dar("onigiri") and not t.comprar("onigiri")
    assert t.ganar_yenes(50) == 0 and t.cobrar_practica(5) == 0
    t.set_activo(True)


def test_ritmos_de_bajada():
    # de 100 a 0: hambre en un día, sed en 16 horas y ánimo en 2 días
    assert round(100 / t.BAJADA_H["hambre"]) == 24
    assert round(100 / t.BAJADA_H["sed"]) == 16
    assert round(100 / t.BAJADA_H["animo"]) == 48
    _de_cero()
    e = t.estado(B + 6 * H)
    assert e["hambre"] == round(80 - 6 * 100 / 24) and e["sed"] == round(80 - 6 * 100 / 16)
    assert all(t.estado(B + 500 * H)[k] == 0 for k in ("hambre", "sed", "animo"))   # nunca baja de 0


def test_dormida_casi_no_tiene_hambre():
    ss.settings_set("tamagotchi_estado", "")
    antes = t.estado(B + 15 * H)                          # el reloj arranca a las 23:00, con las barras llenas
    e = t.estado(B + 24 * H)                              # las 8:00 del día siguiente
    assert 8 <= antes["hambre"] - e["hambre"] <= 11 and 13 <= antes["sed"] - e["sed"] <= 15
    assert antes["animo"] - e["animo"] >= 18              # el ánimo baja igual


def test_comida_y_regalo():
    _de_cero()
    assert t.estado(B)["objetos"]["onigiri"] == 3
    assert t.dar("onigiri", B) and t.dar("onigiri", B) and t.dar("onigiri", B) and not t.dar("onigiri", B)   # solo había 3
    assert t.ganar("clase") in t.OBJETOS
    antes = sum(t.estado(B + 100 * H)["objetos"].values())
    assert sum(t.estado(B + 101 * H)["objetos"].values()) == antes        # mismo día: sin regalo
    assert sum(t.estado(B + 130 * H)["objetos"].values()) == antes + 1    # día nuevo: 1 regalo
    por_cat = [sum(o["cat"] == c for o in t.OBJETOS.values()) for c in ("comida", "bebida", "juego")]
    assert por_cat == [6, 5, 11], por_cat   # 5 comidas + el arroz con bogavante, 5 bebidas, 5 juegos de la cara y 6 de la mascota
    saldo = t.estado(B + 130 * H)["yenes"]
    assert t.mover_yenes(-100, B + 130 * H) == max(0, saldo - 100) and t.mover_yenes(-10 ** 6, B + 130 * H) == 0   # nunca en negativo


def test_juegos_no_se_gastan_y_cansan():
    _de_cero()
    assert t.dar("kendama", B) and t.dar("kendama", B) and "kendama" not in t.estado(B)["objetos"]
    e = t.estado(B)
    assert e["animo"] == 100 and e["hambre"] == 70 and e["sed"] == 70   # 80 +20 +20 (tope 100) / 80 -5 -5


def test_minijuegos():
    _de_cero()
    ss.settings_set("tamagotchi_estado", json.dumps({**t.estado(B), "animo": 0, "ultima": B}))
    assert t.jugar("onigiri", 3, B) is None and t.jugar("nada", 3, B) is None   # solo los minijuegos
    r = t.jugar("kendama", 0, B)                                                # perder da poco, nunca baja
    assert r["sube"]["animo"] == 3 and r["premio"] == 0
    assert t.estado(B)["animo"] == 3 and t.estado(B)["hambre"] == 75
    y = t.estado(B)["yenes"]
    r = t.jugar("mirada", 3, B)                                                 # 3 estrellas: todo y yenes
    assert r["sube"]["animo"] == 25 and r["premio"] == t.YENES_ESTRELLAS[3]
    assert t.estado(B)["yenes"] == y + t.YENES_ESTRELLAS[3]
    assert t.jugar("koma", 99, B)["sube"]["animo"] == 25                       # estrellas fuera de rango: tope 3
    assert t.YENES_ESTRELLAS[1] == 3 and t.YENES_ESTRELLAS[0] == 0           # ganar una ronda ya paga
    t.set_activo(False)
    assert t.jugar("kendama", 3, B) is None
    t.set_activo(True)


def test_mismo_juego_no_se_repite():
    _de_cero()
    assert "sube" in t.jugar("kendama", 3, B)
    r = t.jugar("kendama", 3, B + 10 * 60)                                      # a los 10 min: en espera, no cambia nada
    assert r["repetido"]
    assert t.estado(B + 10 * 60)["espera"] == {"kendama": 50}
    assert "sube" in t.jugar("mirada", 3, B + 10 * 60)                          # otro juego: sí
    assert "sube" in t.jugar("kendama", 3, B + H)                               # a la hora, ya vale otra vez


def test_tope_diario_de_yenes_de_los_juegos():
    _de_cero()
    ss.settings_set("tamagotchi_estado", json.dumps({**t.estado(B), "ultima": B, "yenes_dia": 45}))
    r = t.jugar("kendama", 3, B)
    assert r["premio"] == 5 and r["tope"]
    assert t.jugar("mirada", 3, B)["premio"] == 0
    assert t.jugar("kendama", 3, B + 24 * H)["premio"] == t.YENES_ESTRELLAS[3]   # día nuevo: tope renovado


def test_bogavante_raro_y_mucho_mejor():
    assert "ebigohan" not in t.COMUNES                          # nunca sale en el regalo diario
    _de_cero()
    assert not t.dar("ebigohan", B)                             # no se tiene de inicio
    ss.settings_set("tamagotchi_estado", "")
    t.estado(B)
    assert t.ganar_yenes(900, B) == 900 and t.comprar("ebigohan", B)
    assert t.estado(B)["yenes"] == 1250
    assert t.dar("ebigohan", B)
    e = t.estado(B)
    assert e["hambre"] == 100 and e["animo"] == 100 and e["sed"] == 100   # todo sube hasta el tope
    assert t.OBJETOS["ebigohan"]["sube"]["hambre"] > 2 * max(
        o["sube"].get("hambre", 0) for k, o in t.OBJETOS.items() if k != "ebigohan")


def test_suerte_del_omikuji():
    _de_cero()
    t.set_activo(True)
    assert t.cobrar_practica(5) == 5
    assert t.suerte(0) is None
    assert t.cobrar_practica(5) == 10  # だいきち: dobles hoy
    antes = t.estado()["objetos"]
    obj = t.suerte(1)
    assert t.estado()["objetos"][obj] == antes[obj] + 1


def test_yenes_y_tienda():
    _de_cero()
    assert t.estado(B)["yenes"] == 500                                   # de inicio
    ss.settings_set("tamagotchi_estado", json.dumps({**t.estado(B), "yenes": 0, "ultima": B}))   # a cero: sin dinero
    assert not t.comprar("ramen", B)
    assert t.cobrar_practica(5, B) == 5 and t.cobrar_practica(3, B) == 3 and t.cobrar_practica(1, B) == 0
    assert t.estado(B)["yenes"] == 8
    # una clase: 20 + 60 por can-do + 30 si era nuevo + 8 por palabra (hasta 5)
    assert t.pago_clase(0, 0, 0) == 20 and t.pago_clase(2, 1, 3) == 20 + 120 + 30 + 24
    assert t.pago_clase(1, 0, 9) == 20 + 60 + 40
    assert t.cobrar_clase(1, 1, 2, B) == 20 + 60 + 30 + 16
    y = t.estado(B)["yenes"]
    assert t.comprar("mizu", B) and t.estado(B)["yenes"] == y - 10 and t.estado(B)["objetos"]["mizu"] == 4
    assert not t.comprar("kendama", B)                                  # los juegos no se venden
    assert not t.comprar("nada", B)
    y = t.estado(B)["yenes"]
    assert t.cobrar_acierto(B) == t.YENES_ACIERTO and t.estado(B)["yenes"] == y + t.YENES_ACIERTO
    # el cajón enseña lo que sube cada cosa
    assert next(o for o in t.estado(B)["catalogo"] if o["id"] == "onigiri")["sube"] == {"hambre": 30}


def test_hablarle_sube_el_animo():
    _de_cero()
    t.animar(3, B)
    assert t.estado(B)["animo"] == 83
    t.animar(50, B)
    assert t.estado(B)["animo"] == 100
    t.set_activo(False)
    t.animar(3, B)  # apagado: no hace nada
    t.set_activo(True)


def test_apagado_se_congela():
    _de_cero()
    t.ganar_yenes(70, B)
    antes = t.estado(B + 10 * H)
    t.set_activo(False, B + 10 * H)
    t.set_activo(True, B + 200 * H)    # 190 h apagado: no cuentan
    despues = t.estado(B + 200 * H)
    assert all(despues[k] == antes[k] for k in ("hambre", "sed", "animo", "yenes")), (antes, despues)
    assert t.estado(B + 212 * H)["hambre"] < antes["hambre"]   # encendido, vuelve a bajar


def test_la_partida_no_pisa_el_saldo():
    _de_cero()
    r = t.jugar("kendama", 3, B)
    assert not set(r) & set(t.estado(B))  # la ruta junta los dos diccionarios: "yenes" es el saldo


def test_juegos_ilimitados():
    t.set_activo(True, B)
    _de_cero()
    assert t.trampa("ilimitado", B) and t.ilimitado()
    for _ in range(6):  # el mismo juego seguido
        assert t.jugar("kendama", 1, B)["sube"]
    assert t.estado(B)["libre"] and t.estado(B)["espera"] == {}
    ss.settings_set("tamagotchi_estado", json.dumps({**t.estado(B), "ultima": B, "yenes_dia": 50}))
    assert t.jugar("kendama", 3, B)["premio"] == t.YENES_ESTRELLAS[3]  # sin tope del día
    assert t.trampa("ilimitado", B) and not t.ilimitado()
    assert t.jugar("mirada", 3, B)["premio"] == 0  # con el límite puesto, el tope sigue


def test_paseo():
    _de_cero()
    antes = t.estado(B)
    obj = t.paseo(1, True, B)
    e = t.estado(B)
    assert obj in t.HALLAZGOS[1] and e["objetos"][obj] == antes["objetos"].get(obj, 0) + 1
    assert e["sed"] == antes["sed"] - t.SED_PASEO
    assert t.paseo(99, False, B) is None and t.estado(B)["objetos"] == e["objetos"]   # sin premio: solo sed
    assert all(o in t.OBJETOS for sitio in t.HALLAZGOS for o in sitio)


def test_estudio_queda_apuntado():
    _de_cero()
    assert t.estado(B)["estudios"] == []
    t.cobrar_practica(1, B)                          # tarjeta fallada: no cuenta
    assert t.estado(B)["estudios"] == []
    t.cobrar_practica(5, B)
    t.cobrar_clase(0, 0, 3, B)                       # el mismo día solo se apunta una vez
    t.cobrar_practica(5, B + 24 * H)
    assert len(t.estado(B + 24 * H)["estudios"]) == 2


def test_trampas():
    _de_cero()
    assert t.trampa("vaciar", B) and t.estado(B)["hambre"] == 5
    assert t.trampa("llenar", B) and t.estado(B)["sed"] == 100
    y = t.estado(B)["yenes"]
    assert t.trampa("yenes", B) and t.estado(B)["yenes"] == y + 500
    assert t.trampa("objetos", B) and t.estado(B)["objetos"]["ebigohan"] == 3
    assert not t.trampa("nada", B)


if __name__ == "__main__":
    for nombre, f in list(globals().items()):
        if nombre.startswith("test_"):
            f()
    print("ok")
