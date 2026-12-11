"""Modo tamagotchi: Kaito tiene hambre, ánimo y sed que bajan con las horas.

Comida y bebida (todo japonés) se ganan terminando una clase (y 1 de regalo cada día) o se compran en la
tienda con yenes; los yenes se ganan con las clases y con la práctica de japonés. Los juguetes no se gastan.
El estado se calcula al leerlo (`ahora - ultima`), sin hilos, y se guarda como JSON en `app_settings`.
Con el ajuste apagado nada de esto hace nada.
"""
import json
import math
import re
import random
import time
from datetime import datetime

from core import system_settings
from core.settings_store import settings_get, settings_set

# Lo que baja cada hora (puntos de 0 a 100): hambre llega a 0 en un día, sed en 16 horas y ánimo en 2 días.
# Nunca se muere, solo se pone mustio.
BAJADA_H = {"hambre": 100 / 24, "animo": 100 / 48, "sed": 100 / 16}
ANIMO_POR_CHARLA = 3  # cada vez que se le habla
PROB_BOGAVANTE_CLASE = 0.03  # el plato raro: casi solo se compra

# Lo que sube (o baja: jugar cansa) cada objeto y lo que cuesta en la tienda (yenes).
# cat: comida | bebida | juego. Los juegos no se gastan ni se compran. Nombres en pantalla en kana (nunca kanji).
OBJETOS = {
    # comida
    "onigiri": {"cat": "comida", "es": "Onigiri", "jp": "おにぎり", "precio": 30, "sube": {"hambre": 30}},
    "dango": {"cat": "comida", "es": "Dango", "jp": "だんご", "precio": 40, "sube": {"animo": 20, "hambre": 10}},
    "tamagoyaki": {"cat": "comida", "es": "Tamagoyaki", "jp": "たまごやき", "precio": 50, "sube": {"hambre": 25, "animo": 5}},
    "takoyaki": {"cat": "comida", "es": "Takoyaki", "jp": "たこやき", "precio": 50, "sube": {"hambre": 30}},
    "ramen": {"cat": "comida", "es": "Ramen", "jp": "ラーメン", "precio": 50, "sube": {"hambre": 45}},
    "ebigohan": {"cat": "comida", "es": "Arroz con bogavante", "jp": "いせえびごはん", "precio": 150,
                 "sube": {"hambre": 100, "animo": 30, "sed": 20}},
    # bebida
    "ocha": {"cat": "bebida", "es": "Té verde", "jp": "おちゃ", "precio": 20, "sube": {"sed": 40}},
    "mugicha": {"cat": "bebida", "es": "Té de cebada", "jp": "むぎちゃ", "precio": 20, "sube": {"sed": 40}},
    "mizu": {"cat": "bebida", "es": "Agua", "jp": "みず", "precio": 10, "sube": {"sed": 35}},
    "ramune": {"cat": "bebida", "es": "Ramune", "jp": "ラムネ", "precio": 40, "sube": {"sed": 30, "animo": 10}},
    "matcha": {"cat": "bebida", "es": "Matcha", "jp": "まっちゃ", "precio": 60, "sube": {"sed": 30, "animo": 8}},
    # juegos
    "temari": {"cat": "juego", "es": "Temari", "jp": "てまり", "mini": True, "sube": {"animo": 25, "hambre": -4, "sed": -4}},
    "koma": {"cat": "juego", "es": "Peonza", "jp": "こま", "mini": True, "sube": {"animo": 25, "hambre": -4, "sed": -4}},
    # "mini": se juega de verdad (minijuego en la cara); el ánimo que se ve es el máximo, con 3 estrellas
    "kendama": {"cat": "juego", "es": "Kendama", "jp": "けんだま", "mini": True, "sube": {"animo": 25, "hambre": -5, "sed": -5}},
    "mirada": {"cat": "juego", "es": "¿Hacia dónde?", "jp": "どっち？", "mini": True, "sube": {"animo": 25, "hambre": -4, "sed": -4}},
    "origami": {"cat": "juego", "es": "Grulla de papel", "jp": "おりづる", "mini": True, "sube": {"animo": 25, "hambre": -3, "sed": -3}},
    # los de la pantalla de la mascota (static/mascota.js)
    "kingyo": {"cat": "juego", "es": "Pescar peces", "jp": "きんぎょすくい", "mini": True, "sube": {"animo": 25, "hambre": -4, "sed": -4}},
    "ufo": {"cat": "juego", "es": "Garra UFO", "jp": "UFOキャッチャー", "mini": True, "sube": {"animo": 25, "hambre": -4, "sed": -4}},
    "hanabi": {"cat": "juego", "es": "Fuegos artificiales", "jp": "はなび", "mini": True, "sube": {"animo": 25, "hambre": -4, "sed": -4}},
    "taiko": {"cat": "juego", "es": "Tambor", "jp": "たいこ", "mini": True, "sube": {"animo": 25, "hambre": -4, "sed": -4}},
    "janken": {"cat": "juego", "es": "Piedra, papel, tijera", "jp": "じゃんけん", "mini": True, "sube": {"animo": 25, "hambre": -4, "sed": -4}},
    "karuta": {"cat": "juego", "es": "Karuta", "jp": "かるた", "mini": True, "sube": {"animo": 25, "hambre": -4, "sed": -4}},
}
def palabras_karuta(items) -> list:
    """[[kana, significado]] para la karuta a partir de {jp, reading, meaning}: solo kana (nunca kanji), que
    quepan en una carta, y sin repetir ni kana ni significado (habría dos respuestas buenas)."""
    kanas, sentidos, out = set(), set(), []
    for it in items:
        kana = (it.get("reading") or it.get("jp") or "").split("/")[0].strip()
        sentido = (it.get("meaning") or "").strip()
        if not re.fullmatch("[ぁ-ゖァ-ヺー]{1,7}", kana) or not sentido or kana in kanas or sentido in sentidos:
            continue
        kanas.add(kana)
        sentidos.add(sentido)
        out.append([kana, sentido])
    return out


MINIJUEGOS = [k for k, o in OBJETOS.items() if o.get("mini")]
ANIMO_ESTRELLAS = {0: .12, 1: .4, 2: .72, 3: 1.0}  # parte del ánimo máximo según las estrellas (participar siempre da algo)
# Límite de los minijuegos: el mismo no se repite hasta pasada una hora (cuáles se ofrecen cada día lo decide la
# pantalla de la mascota). Sus yenes tienen además un tope diario (el ánimo ya lo tiene: 100).
ESPERA_MISMO_JUEGO_S = 3600
YENES_ESTRELLAS = {0: 0, 1: 3, 2: 6, 3: 10}  # cada ronda ganada paga
TOPE_YENES_JUEGO_DIA = 50
GASTABLES = [k for k, o in OBJETOS.items() if o["cat"] != "juego"]
COMUNES = [k for k in GASTABLES if k != "ebigohan"]  # lo que sale al azar (regalo diario, clases)
INICIAL = {"hambre": 80, "animo": 80, "sed": 80, "yenes": 500,
           "objetos": {k: 3 for k in COMUNES}}


def activo() -> bool:
    return (settings_get("tamagotchi") or "0") == "1"


def set_activo(on: bool, ahora: float = None) -> None:
    """Apagado, el tiempo no corre: al apagar se guardan las barras al día y al encender el reloj sigue
    desde ahora, así vuelve tal como se quedó."""
    ahora = ahora or time.time()
    if on and not activo():
        try:
            e = json.loads(settings_get("tamagotchi_estado") or "")
            e["ultima"] = ahora
            _guardar(e)
        except Exception:  # noqa: BLE001 — sin estado: _cargar lo creará
            pass
    elif not on and activo():
        _guardar(_cargar(ahora))
    settings_set("tamagotchi", "1" if on else "0")


def ilimitado() -> bool:
    """Trampa: salen todos los juegos, sin espera entre partidas del mismo juego y sin tope de yenes al día."""
    return (settings_get("tamagotchi_ilimitado") or "0") == "1"


def _acotar(v) -> float:
    return max(0.0, min(100.0, v))


def animar(n: int = ANIMO_POR_CHARLA, ahora: float = None) -> None:
    """Hablarle le sube el ánimo. No hace nada con el modo apagado y nunca rompe una conversación."""
    try:
        if not activo():
            return
        e = _cargar(ahora or time.time())
        e["animo"] = _acotar(e["animo"] + n)
        _guardar(e)
    except Exception as ex:  # noqa: BLE001
        print(f"⚠️ tamagotchi: no se pudo subir el ánimo: {ex}")


# Dormida (de 23 a 8, como en la pantalla, o en el modo noche de Ajustes) casi no le entra hambre ni sed
SUENO = 0.25


def _horas_hambre(desde: float, hasta: float) -> float:
    """Horas que cuentan para hambre y sed entre dos instantes: las dormidas solo un SUENO."""
    noche, total = system_settings.noche_get(), 0.0
    desde = max(desde, hasta - 7 * 86400)  # con una semana ya está todo a cero
    while desde < hasta:
        paso = min(900, hasta - desde)
        d = datetime.fromtimestamp(desde + paso / 2)
        dormida = d.hour >= 23 or d.hour < 8 or system_settings._en_franja(noche, d)
        total += paso * (SUENO if dormida else 1)
        desde += paso
    return total / 3600


def _cargar(ahora: float) -> dict:
    try:
        e = json.loads(settings_get("tamagotchi_estado") or "")
        assert isinstance(e["objetos"], dict)
    except Exception:  # noqa: BLE001 — sin estado o roto: se empieza de cero
        e = {**INICIAL, "objetos": dict(INICIAL["objetos"]), "ultima": ahora}
        _guardar(e)  # el reloj arranca ya: si no, nunca pasaría el tiempo
    horas = max(0.0, (ahora - e.get("ultima", ahora)) / 3600)
    despierta = _horas_hambre(ahora - horas * 3600, ahora)
    for k, por_hora in BAJADA_H.items():
        e[k] = _acotar(e.get(k, 80) - por_hora * (horas if k == "animo" else despierta))
    e["ultima"] = ahora
    e.setdefault("yenes", 0)
    hoy = time.strftime("%Y-%m-%d", time.localtime(ahora))
    if e.get("dia") is None:
        e["dia"] = hoy
    elif e["dia"] != hoy:  # regalo del día: nunca se queda sin nada que dar
        e["dia"] = hoy
        e["yenes_dia"] = 0
        obj = random.choice(COMUNES)
        e["objetos"][obj] = e["objetos"].get(obj, 0) + 1
        _guardar(e)
    return e


def _guardar(e: dict) -> None:
    settings_set("tamagotchi_estado", json.dumps(e))


def _espera(e: dict, ahora: float) -> dict:
    """Minutos que faltan para volver a jugar a cada minijuego (solo los que están en espera)."""
    return {k: math.ceil((ESPERA_MISMO_JUEGO_S - (ahora - t)) / 60) for k, t in e.get("ult_juego", {}).items()
            if ahora - t < ESPERA_MISMO_JUEGO_S}


def estado(ahora: float = None) -> dict:
    """Stats al día, yenes, lo que queda de cada cosa gastable y `catalogo` (lista ordenada con id, nombre,
    kana, categoría, precio y lo que sube) para dibujar el cajón."""
    e = _cargar(ahora or time.time())
    libre = ilimitado()
    return {
        **{k: round(e[k]) for k in BAJADA_H},
        "yenes": int(e["yenes"]),
        "libre": libre,
        "estudios": e.get("estudios", []),
        "espera": {} if libre else _espera(e, ahora or time.time()),
        "objetos": {k: e["objetos"].get(k, 0) for k in GASTABLES},
        "catalogo": [{"id": k, "es": o["es"], "jp": o["jp"], "cat": o["cat"], "precio": o.get("precio", 0),
                      "sube": o["sube"], "mini": bool(o.get("mini"))}
                     for k, o in OBJETOS.items()],
    }


def dar(objeto: str, ahora: float = None):
    """Gasta un objeto (los juegos no) y sube sus stats. False si no hay o está apagado."""
    ahora = ahora or time.time()
    if not activo() or objeto not in OBJETOS:
        return False
    e = _cargar(ahora)
    if objeto in GASTABLES:
        if e["objetos"].get(objeto, 0) < 1:
            return False
        e["objetos"][objeto] -= 1
    for k, n in OBJETOS[objeto]["sube"].items():
        e[k] = _acotar(e[k] + n)
    _guardar(e)
    return True


def jugar(juego: str, estrellas: int, ahora: float = None):
    """Resultado de un minijuego (0 a 3 estrellas): sube el ánimo según cómo se ha jugado, cansa un
    poco (hambre y sed) y cada estrella da yenes hasta el tope del día. None si apagado o no es un minijuego;
    {"repetido": True, ...} si ese juego se jugó hace menos de una
    hora (no cambia nada); si no, {sube, premio, tope}. Sin claves de estado(): la ruta junta las dos cosas."""
    ahora = ahora or time.time()
    if not activo() or juego not in MINIJUEGOS:
        return None
    estrellas = max(0, min(3, int(estrellas)))
    e = _cargar(ahora)
    if not ilimitado():
        if juego in _espera(e, ahora):
            return {"repetido": True, "sube": {}, "premio": 0}
        e["ult_juego"] = {**e.get("ult_juego", {}), juego: ahora}
    sube = {}
    for stat, n in OBJETOS[juego]["sube"].items():
        sube[stat] = round(n * ANIMO_ESTRELLAS[estrellas]) if n > 0 else n
        e[stat] = _acotar(e[stat] + sube[stat])
    maximo = YENES_ESTRELLAS[estrellas]
    libre = ilimitado()  # sin tope y sin gastar el del día
    yenes = maximo if libre else max(0, min(maximo, TOPE_YENES_JUEGO_DIA - e.get("yenes_dia", 0)))
    if not libre:
        e["yenes_dia"] = e.get("yenes_dia", 0) + yenes
    e["yenes"] += yenes
    _guardar(e)
    return {"sube": sube, "premio": yenes, "tope": yenes < maximo}


def ganar(motivo: str = "clase", ahora: float = None):
    """Una comida o bebida por terminar una clase: al azar entre las normales y, rara vez, el arroz con
    bogavante. Devuelve su clave (None si apagado)."""
    if not activo() or motivo != "clase":
        return None
    e = _cargar(ahora or time.time())
    obj = "ebigohan" if random.random() < PROB_BOGAVANTE_CLASE else random.choice(COMUNES)
    e["objetos"][obj] = e["objetos"].get(obj, 0) + 1
    _guardar(e)
    return obj


# Lo que puede traer de un paseo, según el sitio (parque, playa, santuario, festival)
HALLAZGOS = (("mugicha", "mizu", "dango", "onigiri"), ("ramune", "takoyaki", "mugicha", "onigiri"),
             ("tamagoyaki", "ocha", "ramen", "dango"), ("takoyaki", "ramen", "ramune", "matcha", "ebigohan"))
SED_PASEO = 20


def paseo(sitio: int, premio: bool = True, ahora: float = None):
    """Vuelve de pasear: con sed y, si toca premio, con algo del sitio. Devuelve su clave o None."""
    if not activo():
        return None
    e = _cargar(ahora or time.time())
    e["sed"] = max(0, e["sed"] - SED_PASEO)
    obj = random.choice(HALLAZGOS[max(0, min(len(HALLAZGOS) - 1, int(sitio)))]) if premio else None
    if obj:
        e["objetos"][obj] = e["objetos"].get(obj, 0) + 1
    _guardar(e)
    return obj


# ── Yenes ────────────────────────────────────────────────────────────────────
def ganar_yenes(n: int, ahora: float = None) -> int:
    """Suma yenes (solo con el modo activo). Devuelve lo que se ha sumado."""
    n = int(n)
    if not activo() or n <= 0:
        return 0
    e = _cargar(ahora or time.time())
    e["yenes"] += n
    _guardar(e)
    return n


def mover_yenes(n: int, ahora: float = None) -> int:
    """Lo que gasta o gana la pantalla de la mascota (n con signo). Nunca queda en negativo. Devuelve el saldo."""
    e = _cargar(ahora or time.time())
    if activo():
        e["yenes"] = max(0, e["yenes"] + int(n))
        _guardar(e)
    return int(e["yenes"])


# Práctica de japonés (vocabulario, gramática, kanji): yenes según la nota que te das, de 0 a 5
YENES_PRACTICA = {5: 5, 4: 4, 3: 3, 2: 1}


def anotar_estudio(ahora: float = None) -> None:
    """Apunta que hoy se ha estudiado: la pantalla de la mascota puede no estar delante (reloj) y lo lee luego."""
    if not activo():
        return
    ahora = ahora or time.time()
    e = _cargar(ahora)
    hoy = time.strftime("%Y-%m-%d", time.localtime(ahora))
    if hoy not in e.get("estudios", []):
        e["estudios"] = (e.get("estudios", []) + [hoy])[-8:]
        _guardar(e)


def suerte(tipo: int, ahora: float = None):
    """Premio del omikuji: 0 (だいきち) dobla hoy los yenes de la práctica; 1 (きち) regala una comida o
    bebida y devuelve su clave. El resto lo aplica la pantalla de la mascota."""
    if not activo() or tipo not in (0, 1):
        return None
    ahora = ahora or time.time()
    e = _cargar(ahora)
    obj = None
    if tipo == 0:
        e["doble"] = time.strftime("%Y-%m-%d", time.localtime(ahora))
    else:
        obj = random.choice(COMUNES)
        e["objetos"][obj] = e["objetos"].get(obj, 0) + 1
    _guardar(e)
    return obj


def cobrar_practica(calidad, ahora: float = None) -> int:
    try:
        if YENES_PRACTICA.get(int(calidad), 0):
            anotar_estudio(ahora)
        n = YENES_PRACTICA.get(int(calidad), 0)
        hoy = time.strftime("%Y-%m-%d", time.localtime(ahora or time.time()))
        if n and activo() and _cargar(ahora or time.time()).get("doble") == hoy:
            n *= 2  # salió だいきち en el omikuji
        return ganar_yenes(n, ahora)
    except Exception as ex:  # noqa: BLE001 — la práctica nunca puede fallar por esto
        print(f"⚠️ tamagotchi: no se pudo cobrar la práctica: {ex}")
        return 0


YENES_ACIERTO = 5  # cada acierto en clase: monedas al momento, además del pago al acabar


def cobrar_acierto(ahora: float = None) -> int:
    try:
        return ganar_yenes(YENES_ACIERTO, ahora)
    except Exception as ex:  # noqa: BLE001 — la clase nunca puede fallar por esto
        print(f"⚠️ tamagotchi: no se pudo cobrar el acierto: {ex}")
        return 0


def pago_clase(logros: int, nuevos: int, palabras: int) -> int:
    """Lo que vale una clase: 20 por acabarla, 60 por cada can-do conseguido, 30 más si era nuevo y 8 por cada
    palabra vista (hasta 5)."""
    return 20 + 60 * logros + 30 * nuevos + 8 * min(palabras, 5)


def cobrar_clase(logros: int, nuevos: int, palabras: int, ahora: float = None) -> int:
    try:
        anotar_estudio(ahora)
        return ganar_yenes(pago_clase(logros, nuevos, palabras), ahora)
    except Exception as ex:  # noqa: BLE001
        print(f"⚠️ tamagotchi: no se pudo cobrar la clase: {ex}")
        return 0


def comprar(objeto: str, ahora: float = None) -> bool:
    """Compra 1 objeto gastable con yenes. False si no existe, no se vende o no llega el dinero."""
    if not activo() or objeto not in GASTABLES:
        return False
    e = _cargar(ahora or time.time())
    precio = OBJETOS[objeto]["precio"]
    if e["yenes"] < precio:
        return False
    e["yenes"] -= precio
    e["objetos"][objeto] = e["objetos"].get(objeto, 0) + 1
    _guardar(e)
    return True


# ── Trampas (Ajustes > Mascota): para probar el modo o echar una mano ─────────────────────────────
def trampa(accion: str, ahora: float = None) -> bool:
    """llenar: todo a 100 · vaciar: todo a 5 (para ver sus caras de necesidad) · yenes: +500 ·
    objetos: +3 de cada comida y bebida (bogavante incluido) · ilimitado: pone o quita jugar sin límites.
    False si está apagado o no existe."""
    if not activo() or accion not in ("llenar", "vaciar", "yenes", "objetos", "ilimitado"):
        return False
    if accion == "ilimitado":
        settings_set("tamagotchi_ilimitado", "0" if ilimitado() else "1")
        return True
    e = _cargar(ahora or time.time())
    if accion in ("llenar", "vaciar"):
        for k in BAJADA_H:
            e[k] = 100.0 if accion == "llenar" else 5.0
    elif accion == "yenes":
        e["yenes"] += 500
    else:
        for k in GASTABLES:
            e["objetos"][k] = e["objetos"].get(k, 0) + 3
    _guardar(e)
    return True
