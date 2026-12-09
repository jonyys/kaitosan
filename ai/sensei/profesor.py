"""ProfesorJapones: el modo sensei.

Charla libre con Kaito (prompt corto en ai/prompts/sensei_charla.txt, sin fases ni juez). El
historial va entero; al pasar de RESUMIR_A mensajes sin resumir, lo viejo se resume en segundo
plano. Los can-dos siguen en el temario (curriculum + can_do_progreso) solo para el boletín.

"""

import difflib
import json
import os
import random
import re
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime

from ai.prompts import cargar_prompt
from ai.speech_to_text import orden
from ai.sensei.clase import cortar_frases
from ai.sensei.curriculum import CURRICULUM
from core import tamagotchi
from ai.sensei.kana import a_kana, bloques_japones, normalizar_bloques_jp, tiene_espanol
from core.config import (
    EXTRACCION_PAUSA_LLAMADAS_SEG,
    EXTRACCION_RETRASO_SEG,
    MAX_TOKENS_EXPLICACION,
    REASONING_EFFORT_SENSEI,
    TEMPERATURE_SENSEI,
    THROTTLE_DUE,
)

MAX_PALABRAS_VISTAS = 60  # tope de la lista «palabras que Laura ya ha visto» que va en cada turno
# Conversación libre con prompt corto, sin can-dos ni juez. El historial
# va entero; al pasar de RESUMIR_A mensajes sin resumir, lo viejo (menos los últimos CONSERVAR) se resume.
RESUMIR_A = 40
CONSERVAR = 12
_RESUMEN_PROMPT = (
    "Resume esta conversación entre Kaito (compañero de japonés) y Laura para que Kaito pueda seguir "
    "sin perder el hilo. Incluye: lo que Laura contó de sí misma, temas hablados, palabras y frases que "
    "aprendió o le costaron, errores repetidos, su nivel y ánimo, y lo que Kaito dejó pendiente. "
    "Máximo 150 palabras, en español. Quita la línea PIZARRA.")
# Línea final que el LLM añade para la pizarra: «PIZARRA: kana = significado; kana = significado».
_RE_PIZARRA = re.compile(r"PIZARRA\s*:", re.IGNORECASE)


def _sin_kanji(texto):
    """Solo los kanji pasan a kana (el español se queda igual): Laura no lee kanji."""
    return re.sub(r"[㐀-䶿一-鿿]+", lambda m: a_kana(m.group()), texto)


def _texto_pizarra(entradas):
    """«kana = significado; kana = significado» de una lista [{"jp","es"}] ('' si está vacía)."""
    return "; ".join(f"{e['jp']} = {e['es']}" if e.get("es") else e["jp"] for e in entradas or [])


# Letras cirílicas que el modelo cuela por latinas (luna escribió «PIZARRА» con А cirílica y la línea
# entera se leyó en voz alta). En el texto de Kaito el cirílico nunca es legítimo.
_CIRILICO = str.maketrans("АВЕКМНОРСТХІаеорсух", "ABEKMHOPCTXIaeopcyx")


# «cerca de mí, Kaito, y lejos de ti» → «cerca de mí y lejos de ti»: las fichas hablan de «Kaito» en
# tercera persona y el modelo lo copiaba (clase del 3-dic).
_RE_YO_KAITO = re.compile(r"\b(mí|yo|conmigo),\s*Kaito\b,?", re.IGNORECASE)


def _sin_nombrarse(texto):
    return _RE_YO_KAITO.sub(r"\1", texto or "")


def _latinizar(texto):
    return (texto or "").translate(_CIRILICO)


def _cierre(texto):
    """La última frase de un mensaje de Kaito (sin la línea PIZARRA)."""
    frases = [f for f in re.split(r"(?<=[.!?。])\s+", _sin_pizarra(texto)) if f.strip()]
    return frases[-1].strip() if frases else ""


def _aviso_cierres(mensajes):
    """Si Kaito acaba siempre igual (con una pregunta que pide repetir algo), se lo recuerda: en la
    simulación del 1-dic, 40 de 42 turnos acababan en pregunta y 14 con las mismas cuatro fórmulas."""
    ultimos = [_cierre(m["content"]) for m in mensajes or [] if m["role"] == "assistant"][-3:]
    if len(ultimos) < 2 or not any(c.endswith("?") for c in ultimos):
        return ""
    txt = ("\n\n== CÓMO HAS CERRADO LOS ÚLTIMOS TURNOS ==\n" + "\n".join(f"- {c}" for c in ultimos)
           + "\nNo cierres con la misma fórmula.")
    if all(c.endswith("?") for c in ultimos[-2:]):
        txt += (" Este turno acaba SIN pregunta: con una reacción, un comentario o algo tuyo, sin pedirle "
                "nada; ya preguntarás en el siguiente.")
    return txt


def _quitar_no_dichos(pizarra, respuesta):
    """Fuera de la pizarra lo que Kaito no dijo en voz (simulación 1-dic: ponía una frase que ni había
    nombrado). Si no queda nada, la última frase japonesa de la respuesta."""
    dicho = re.sub(r"[\s、。，．,.!?！？]", "", a_kana(" ".join(bloques_japones(respuesta))))
    ok = [e for e in pizarra if re.sub(r"[\s、。，．,.!?！？]", "", e["jp"]) in dicho]
    if ok or not pizarra:
        return ok
    ultima = _ultima_frase_jp(respuesta)
    return [{"jp": ultima}] if ultima else []


def _sin_pizarra(texto):
    """Un mensaje del historial sin su línea PIZARRA (para el juez y para el extractor)."""
    return _RE_PIZARRA.split(texto or "", 1)[0].strip()


# Vocabulario del temario por forma escrita (jp y lectura, sin 〜 ni glosas): sirve para saber qué
# palabras dijo Kaito. ponytail: solo palabras de 2+ kana y como token entero (con o sin partícula
# pegada); las de 1 kana (き, め…) no se detectan.
_PARTICULAS = "をはがにでとものへ"
_RE_BLOQUE_JP = re.compile(r"【(.*?)】")
_VOCAB_POR_FORMA, _CANONICO = {}, {}
for _u in CURRICULUM:
    for _it in _u.get("items", []):
        if _it.get("kind") != "vocabulario" or _it.get("tipo") == "kanji":
            continue
        for _f in (_it.get("jp") or "", _it.get("reading") or ""):
            for _s in re.sub(r"[（(].*?[)）]", "", _f).replace("〜", "").replace("～", "").split(";"):
                _s = _s.strip()
                if len(_s) >= 2:
                    _VOCAB_POR_FORMA.setdefault(_s, _it)
                    if _s != _it["jp"]:
                        _CANONICO.setdefault(_s, _it["jp"])


def _vocab_dicho(mensajes):
    """Palabras del temario que Kaito dijo en sus bloques 【】 durante la clase, sin repetir.
    Se salta el saludo de apertura (lo anterior al primer mensaje de Laura)."""
    primero = next((i for i, m in enumerate(mensajes) if m["role"] == "user"), len(mensajes))
    vistas = {}
    for m in mensajes[primero:]:
        if m["role"] != "assistant":
            continue
        for bloque in _RE_BLOQUE_JP.findall(m["content"]):
            for tok in re.split(r"[\s、。，,．.！!？?・「」]+", bloque):
                # Primero el token entero («こんばんは» no es «こんばん» + は); si no, sin la partícula.
                it = _VOCAB_POR_FORMA.get(tok) or (
                    _VOCAB_POR_FORMA.get(tok[:-1]) if tok[-1:] and tok[-1] in _PARTICULAS else None)
                if it:
                    vistas.setdefault(it["jp"], it)
    return list(vistas.values())


# Saludo/despedida de apertura: expresión japonesa CORTA + el resto en español,
# para que se entienda sea cual sea el nivel (una frase japonesa entera aquí es
# justo lo que el alumno principiante no pilla).
SALUDOS = [
    f"Modo Sensei activado! 【{s}】, Laura. ¿Qué hacemos hoy: charlar o un can du?"
    for s in ("こんにちは", "おはよう", "こんばんは", "やあ")
]

# Pedir el menú otra vez / marcar a mano el can-do en curso. Estrechas a propósito: «cambiemos de
# tema» dentro de una charla es conversación, no un cambio de foco.
_RE_CAMBIAR = re.compile(r"quiero cambiar|cambiar de actividad|volver al men[uú]|(abre|saca|pon) el men[uú]|"
                         r"vamos a (cambiar|otra cosa)|cambiemos", re.IGNORECASE)
_RE_DOMINADO = re.compile(r"m[aá]rca(lo|la|melo|los|las|melos)?( todos| todas)? (como )?(dominad|conseguid|aprendid)[oa]s?", re.IGNORECASE)
_RE_TODOS = re.compile(r"\b(los|las|melos|todos|todas)\b|m[aá]rca(los|las|melos)", re.IGNORECASE)
PRACTICAS_POR_CANDO = 3  # respuestas en japonés en situaciones antes de pasar al siguiente can-do
MAX_CANDOS = 3  # más a la vez dispersa la clase y alarga el prompt
_CANDOS = {cd["id"]: cd for u in CURRICULUM for cd in u.get("can_dos", [])}

# Explicación paso a paso escrita de antemano (pasos_clase.json: {cando: [{jp, es, voz}]}): la lleva
# el código, sin LLM. Los can-dos sin pasos siguen explicándose con el modelo.
with open(os.path.join(os.path.dirname(__file__), "pasos_clase.json"), encoding="utf-8") as _f:
    _PASOS = json.load(_f)
_RE_PASAR = re.compile(r"\bsiguiente\b|ya (me )?lo (s[eé]|has explicado)|ya me lo hab[ií]as", re.IGNORECASE)
_RE_OTRA = re.compile(r"^\W*(rep[ií]te(lo|melo)?|otra vez|m[aá]s despacio|no (lo |te )?he (o[ií]do|entendido))[^?]{0,25}$",
                      re.IGNORECASE)


def _clave_paso(texto):
    t = re.sub(r"[\s、。，．,.!?！？「」]", "", a_kana(texto or ""))
    t = "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in t)  # katakana → hiragana
    return t.replace("こんにちわ", "こんにちは").replace("こんばんわ", "こんばんは")


_RE_REPASAR = re.compile(r"repas|contin[uú]|segui(mos|r)", re.IGNORECASE)
_RE_CAMBIO_FIN = re.compile(r"cambi|otra cosa|men[uú]", re.IGNORECASE)


def _es_la_pedida(oido, pedida, frases):
    """¿Ha dicho ESA? Hay frases casi iguales (これは/それは なんですか): si lo oído se parece más a otra, no."""
    a = _clave_paso(oido)
    parecido = lambda jp: difflib.SequenceMatcher(None, a, _clave_paso(jp)).ratio()
    return _coincide(oido, pedida) and parecido(pedida) >= max(map(parecido, frases), default=0)


def _es_alguna(oido, frases):
    """¿Lo reconocido es (o contiene) alguna de estas frases?"""
    a = _clave_paso(oido)
    return any(_coincide(oido, jp) or (len(_clave_paso(jp)) >= 4 and _clave_paso(jp) in a) for jp in frases)


def _coincide(oido, jp):
    """¿Ha dicho la frase del paso? Las formas cortas (これ/それ/あれ) tienen que ser exactas."""
    a, b = _clave_paso(oido), _clave_paso(jp)
    return a == b if len(b) <= 3 else difflib.SequenceMatcher(None, a, b).ratio() >= 0.85

DESPEDIDAS = [
    "【またね】, Laura.",
    "【じゃあね】, Laura. Nos vemos pronto.",
    "【おつかれさま】. Hasta la próxima.",
    "【さようなら】, Laura. Hasta otro día.",
    "【バイバイ】, Laura. Cuídate.",
]


# Cualquier carácter japonés.
_RE_JP_CHAR = re.compile(r'[぀-ゟ゠-ヿ一-鿿]')

# Cualquier carácter japonés.
_RE_JP_CHAR = re.compile(r'[぀-ゟ゠-ヿ一-鿿]')

_EXTRACCION_PROMPT = cargar_prompt("extraccion_sesion")
# La familia de Laura: lo que «Kaito dijo de sí mismo» con ellos dentro es un ejemplo de ejercicio
# o una confusión suya, no algo de Kaito que haya que recordar.
_RE_FAMILIA_LAURA = re.compile(r"\b(jos[eé]|marisa|ana)\b|ホセ|マリサ|アナ", re.IGNORECASE)


_RE_GRUPO_BLOQUES = re.compile(r"(?:【[^】]*】[\s,、]*)+")


def _ultima_frase_jp(texto):
    """La última frase japonesa de la respuesta, en kana, con los bloques seguidos unidos
    («【すしの】 【ほうが】 【すきです。】» → «すしの ほうが すきです。»). Sin esto, si el modelo se olvidaba
    de la línea PIZARRA, la pizarra enseñaba solo el último trozo («すきです»)."""
    for grupo in reversed(_RE_GRUPO_BLOQUES.findall(normalizar_bloques_jp(texto or ""))):
        frase = a_kana(" ".join(re.findall(r"【([^】]*)】", grupo)).strip())
        if _RE_JP_CHAR.search(frase) and len(frase.replace(" ", "")) > 1:
            return frase
    return ""


def _repetidas(mensajes, minimo=3, tope=8):
    """Lo japonés que Kaito ya ha dicho `minimo` o más veces (en mensajes distintos) en esta clase.
    Se le devuelve en el prompt para que cambie los ejemplos: en la clase del 24-nov fueron ramen, sushi,
    té, carne y verduras durante 12 minutos."""
    cuenta = {}
    for m in mensajes or []:
        if m["role"] == "assistant":
            # Por palabras (los bloques ya son frases enteras): sin partículas ni signos sueltos.
            palabras = {w.strip("、。！？!?") for b in bloques_japones(_sin_pizarra(m["content"])) for w in b.split()}
            for w in palabras:
                if len(w) >= 3:
                    cuenta[w] = cuenta.get(w, 0) + 1
    return [b for b, n in sorted(cuenta.items(), key=lambda kv: -kv[1]) if n >= minimo][:tope]


class ProfesorJapones:

    def __init__(self, jap_memory, provider, memory, socketio):
        """
        jap_memory — JapaneseMemory (capa de datos japonés + SRS)
        provider   — proveedor LLM (ver ai/sensei_provider.py)
        memory     — core.memory.Memory (perfil general de Laura)
        socketio   — instancia Flask-SocketIO para emitir eventos
        """
        self.jap_memory = jap_memory
        self.provider = provider
        self.memory = memory
        self.socketio = socketio

        self.activo = False
        self.timer = None
        self.session_id = None
        self._pool = ThreadPoolExecutor(max_workers=1)  # el resumen de la charla, en segundo plano
        self.mensajes = []          # historial propio de la sesión sensei (solo user/assistant)
        # Lo lee la pizarra (frases_para_card): lista [{"jp","es"}] de la línea PIZARRA del
        # turno, [] si no hay nada que enseñar, None si el modelo no la puso. Azure no la
        # usa como referencia (ver ponytail del módulo).
        self.ultima_frase_objetivo = None
        # Lo que Laura ve ahora en la pizarra (lista [{"jp","es"}]); Kaito lo sabe en cada turno.
        self.pizarra_actual = []
        self._resumen, self._resumido, self._fut_resumen = "", 0, None
        self.candos = []           # can-dos que Laura ha elegido practicar ([] = charla libre)
        self.menu_abierto = False  # la pantalla enseña el menú de «qué hacemos»
        self.cola, self.explicado, self._fallos = [], [], 0  # pasos por explicar / ya explicados
        self.fase, self._i, self._practicas = None, 0, 0     # pasos → practica → (siguiente can-do) → fin → repaso

    # ── Ciclo de vida ─────────────────────────────────────────────────────────

    def _aplicar_resumen(self):
        """Si el resumen que se pidió en segundo plano ya está, lo adopta (y con él, el corte)."""
        f = self._fut_resumen
        if f is None or not f.done():
            return
        self._fut_resumen = None
        try:
            self._resumen, self._resumido = f.result()
        except Exception as e:  # noqa: BLE001 — sin resumen se sigue con el historial entero
            print(f"⚠️ No se pudo resumir la charla: {e}")

    def _resumir_si_toca(self):
        """Pide en segundo plano el resumen de lo viejo cuando el historial sin resumir se llena."""
        hasta = len(self.mensajes) - CONSERVAR
        if self._fut_resumen is not None or len(self.mensajes) - self._resumido <= RESUMIR_A:
            return
        previo, desde, viejos = self._resumen, self._resumido, list(self.mensajes[self._resumido:hasta])
        texto = "\n".join(("Laura: " if m["role"] == "user" else "Kaito: ") + _sin_pizarra(m["content"])
                          for m in viejos)
        pedido = _RESUMEN_PROMPT + (f"\n\nResumen anterior:\n{previo}" if previo else "") + f"\n\nConversación:\n{texto}"

        def _tarea():
            r = self.provider.completar([{"role": "user", "content": pedido}], max_tokens=400, temperature=0.2)
            return r.strip(), hasta
        self._fut_resumen = self._pool.submit(_tarea)
    def _ultimo_kaito(self):
        """Lo último que dijo Kaito: a lo que responde Laura."""
        return next((_sin_pizarra(m["content"]) for m in reversed(self.mensajes) if m["role"] == "assistant"), None)

    @property
    def referencia(self):
        """La frase de la pizarra en un can-do, para que Azure puntúe contra ella. En charla, o sin
        nada en la pizarra (situaciones: la saca ella), None."""
        if not self.activo or self.menu_abierto or not self.candos:
            return None
        if self.cola:
            return self.cola[0]["jp"]
        return max((e["jp"] for e in self.pizarra_actual or []), key=len, default=None)

    def _frases_de(self, candos):
        return list(dict.fromkeys(p["jp"] for c in candos for p in _PASOS.get(c, [])))

    def ensenada(self, ja) -> bool:
        """¿Es una frase de los can-dos de hoy? (lo usa el STT para saber que ha hablado japonés)."""
        return _es_alguna(ja, self._frases_de(self.candos))

    # Situaciones: la frase que toca la decide el código, de una lista que se va tachando. Elegida
    # por el modelo, pedía la misma una y otra vez (log 3-dic 22:01).
    def _barajar(self, candos):
        self.pendientes = self._frases_de(candos)
        random.shuffle(self.pendientes)
        self.objetivo, self._fallos, self._orden = None, 0, ""

    def _turno_situacion(self, mensaje, en_japones):
        """Lleva la lista en un turno de situaciones o repaso. True si no queda ninguna por pedir."""
        pide = (f"Plantea UNA situación corta y NUEVA, distinta de las que ya has usado, cuya respuesta sea "
                "«{}». No digas la respuesta.")
        saltar = bool(self.objetivo and _RE_PASAR.search(orden(mensaje)))
        if self.objetivo and (en_japones or saltar):
            # Solo vale la que se pide (otra de la clase, aunque sea correcta, no la tacha).
            if saltar or getattr(mensaje, "bien", False) or _es_la_pedida(mensaje, self.objetivo, self._frases_de(self.candos)):
                self.pendientes.remove(self.objetivo)
                self._fallos, self.objetivo = 0, None
                if not self.pendientes:
                    return True
                self.objetivo = self.pendientes[0]
                self._orden = ("Dile en pocas palabras que está bien. " + pide.format(self.objetivo))
            else:  # se repite hasta que salga; «siguiente» la salta
                self._fallos += 1
                self._orden = (f"No ha dicho la frase que toca (otra distinta no vale, aunque sea correcta): dile que aquí era «{self.objetivo}» y pídele que la repita."
                               + (" Recuérdale que puede decir «siguiente» para saltarla." if self._fallos >= 3 else ""))
        elif self.objetivo:  # pregunta o español
            self._orden = f"Contesta a lo que ha dicho y vuelve a la situación cuya respuesta es «{self.objetivo}», sin decirla."
        else:
            self.objetivo = self.pendientes[0]
            self._orden = pide.format(self.objetivo)
        return False

    def entrar(self):
        """Activa el modo sensei y abre una sesión en la BD."""
        self.activo = True
        self.mensajes = []
        self._resumen, self._resumido, self._fut_resumen = "", 0, None
        self.ultima_frase_objetivo = None
        self.pizarra_actual = []
        self.candos, self.menu_abierto = [], False
        self.cola, self.explicado, self._fallos = [], [], 0
        self.fase, self._i, self._practicas = None, 0, 0
        self._barajar([])

        now = datetime.now().isoformat(sep=" ", timespec="seconds")
        with self.jap_memory._conectar() as conn:
            cursor = conn.execute(
                "INSERT INTO japanese_sessions (started_at) VALUES (?)", (now,)
            )
            self.session_id = cursor.lastrowid

        if self.timer:
            self.timer.cancel()
        self._renovar_timer()
        self.entrada_ts = time.monotonic()  # la pantalla empieza ahora la animación de la cara
        self.socketio.emit("modo_sensei", {"activo": True})
        print("🎌 Modo Sensei activado")

    def saludo_inicial(self) -> str:
        """Saludo de apertura y lo registra en el historial de la sesión.

        Sin esto el modelo no sabe que ya ha saludado: vuelve a saludar en su
        primer turno y se queda en un bucle de saludos / repetir el saludo en
        vez de entrar en materia. En el historial va sin el prefijo de UI."""
        saludo = random.choice(SALUDOS)
        limpio = saludo.split("! ", 1)[-1] if "! " in saludo else saludo
        self.mensajes.append({"role": "assistant", "content": limpio})
        self.abrir_menu(tras_voz=True)
        return saludo

    # ── Menú de «qué hacemos» (pantalla táctil) ──────────────────────────────

    def datos_menu(self) -> dict:
        """Lo que pinta el menú: el siguiente can-do sin empezar, el último empezado para repasar
        y todas las unidades con el estado (○ ◐ ●) de cada can-do."""
        unidades = [{"nombre": u["nombre"], "candos": [
            {"id": c["id"], "texto": _sin_kanji(c["texto"]), "simbolo": c["simbolo"], "estado": c["estado"]}
            for c in u["can_dos"]]} for u in self.jap_memory.boletin()["unidades"]]
        todos = [c for u in unidades for c in u["candos"]]
        nuevo = next((c for c in todos if c["estado"] == "no_intentado"), None)
        repasar = next((c for c in reversed(todos) if c["estado"] == "en_progreso"), None)
        return {"nuevo": nuevo, "repasar": repasar, "unidades": unidades}

    def abrir_menu(self, tras_voz=False):
        """`tras_voz`: la pantalla no lo enseña hasta que Kaito acabe de hablar."""
        try:
            datos = self.datos_menu()
        except Exception as e:  # noqa: BLE001 — sin menú se charla igual
            print(f"⚠️ No se pudo montar el menú del sensei: {e}")
            return
        self.menu_abierto = True
        self.socketio.emit("sensei_menu", {**datos, "tras_voz": tras_voz})

    def cerrar_menu(self):
        if self.menu_abierto:
            self.menu_abierto = False
            self.socketio.emit("sensei_menu_fuera", {})

    def elegir_foco(self, tipo: str, ids: list = None):
        """Laura ha tocado una opción. Devuelve lo que dice Kaito (sin LLM) o None si no procede."""
        ids = list(dict.fromkeys(ids or []))[:MAX_CANDOS]
        if not self.activo or (tipo == "cando" and (not ids or any(i not in _CANDOS for i in ids))):
            return None
        self.cerrar_menu()
        self.pizarra_actual = self.ultima_frase_objetivo = []
        self.candos = ids if tipo == "cando" else []
        self.cola, self.explicado = [], []
        for cid in self.candos:
            self.jap_memory.set_can_do(cid, "empezado", self.session_id)
        self.fase, self._i = None, 0
        if self.candos:
            frase = self._empezar_cando("¡Vale! Vamos paso a paso.")
            self.mensajes.append({"role": "assistant", "content": frase})
            return frase
        frase = "¡Vale, charlamos! ¿De qué te apetece hablar?"
        self.mensajes.append({"role": "assistant", "content": frase})
        return frase

    # ── Explicación paso a paso (por código) ─────────────────────────────────

    def _poner_pizarra(self, entradas):
        self.ultima_frase_objetivo = self.pizarra_actual = entradas

    def _decir_paso(self, antes):
        paso = self.cola[0]
        self._poner_pizarra([{"jp": paso["jp"], "es": paso["es"]}])
        return f"{antes} {paso['voz']} {random.choice(('Dilo tú.', 'Ahora tú.', 'Te toca.', 'Prueba.'))}"

    def _empezar_cando(self, antes):
        """Arranca el can-do número `_i`: con pasos escritos los explica el código; sin ellos, el modelo."""
        cid = self.candos[self._i]
        self.cola, self.explicado = list(_PASOS.get(cid, [])), []
        self._barajar([])
        self._practicas = 0
        if self.cola:
            self.fase = "pasos"
            return self._decir_paso(antes)
        self.fase = "practica"
        self._poner_pizarra([])
        que = _sin_kanji(_CANDOS[cid]["texto"]).removeprefix("Puedo ").rstrip(".")
        return normalizar_bloques_jp(f"{antes} Ahora toca {que}. ¿Empezamos?")

    def _siguiente_cando(self, antes):
        self._i += 1
        if self._i < len(self.candos):
            return self._empezar_cando(f"{antes} Pasamos al siguiente.")
        self.fase, self.cola = "fin", []
        self._poner_pizarra([])
        hechos = "esto" if len(self.candos) == 1 else f"los {len(self.candos)}"
        return f"{antes} Ya hemos practicado {hechos}. ¿Repasamos o cambiamos?"

    def _avanzar(self, antes):
        self.explicado.append(self.cola.pop(0)["jp"])
        self._fallos = 0
        if self.cola:
            return self._decir_paso(antes)
        self.fase = "practica"
        self._barajar(self.candos[self._i:self._i + 1])
        self._poner_pizarra([])
        return f"{antes} Ya te lo he explicado. Ahora vamos a usarlo en situaciones. ¿Preparada?"

    def _turno_pasos(self, mensaje):
        """Lo que contesta el código en un paso, o None si es cosa del modelo (pregunta, mezcla, duda).
        El código nunca dice que algo está mal: solo avanza cuando coincide."""
        if _RE_PASAR.search(orden(mensaje)):
            return self._avanzar("Vale, siguiente.")
        if _RE_OTRA.search(orden(mensaje)):
            return self._decir_paso("Claro.")
        if tiene_espanol(mensaje) or "¿" in mensaje:
            return None
        if getattr(mensaje, "bien", False) or _coincide(mensaje, self.cola[0]["jp"]):
            return self._avanzar(random.choice(("¡Bien!", "¡Eso es!", "¡Muy bien!", "¡Perfecto!")))
        self._fallos += 1
        if self._fallos >= 3:  # no se atasca: puede ser el reconocimiento
            return self._avanzar("No pasa nada, luego la repasamos.")
        return None

    def _bloque_foco(self) -> str:
        if not self.candos:
            return ""
        ahora = self.candos[self._i:self._i + 1] if self.fase in ("pasos", "practica") else self.candos
        partes = []
        for n, cid in enumerate(ahora, 1):
            cd = _CANDOS[cid]
            partes.append(f"{n}. {cd['texto']}"
                          + (f"\n   Qué se enseña: {cd['explicacion']}" if cd.get("explicacion") else "")
                          + (f"\n   Una forma de practicarlo: {cd['tarea']}" if cd.get("tarea") else ""))
        varios = ("Son varios: no agotes uno antes de pasar al siguiente. Alterna cada pocos turnos, vuelve a los "
                  "anteriores y mézclalos en una misma situación. " if len(ahora) > 1 else "")
        return ("\n\n== LO QUE LAURA HA DECIDIDO PRACTICAR HOY ==\n" + "\n".join(partes)
                + self._estado_pasos()
                + "\nCentra la clase en esto (el reparto de temas de arriba no aplica hoy). PRIMERO EXPLICA, LUEGO "
                "PRACTICA: da por hecho que Laura no sabe nada. En tus primeros turnos preséntale TODAS las formas, una "
                "o dos cada vez, diciendo qué significa cada una y cuándo se usa, y que la repita; no le pongas "
                "situaciones hasta habérselas dado todas. NUNCA le preguntes «¿qué dirías?» por algo que no le hayas "
                "enseñado ya en esta clase. Si dice que no sabe o pide que se lo expliques, explícaselo entero y con "
                "calma: ahí puedes usar hasta 60 palabras y más de una palabra nueva (esto manda sobre las reglas de "
                "arriba). Cada forma se repite UNA sola vez: no vuelvas a pedirle una que ya dijo bien. Cuando la diga bien, contesta con un «¡Bien!» o parecido y pasa a lo siguiente. Si dice «siguiente» o que eso ya está explicado, salta al siguiente punto de la lista (o a la siguiente forma). Cada vez que ella diga algo en japonés, empieza diciéndole en pocas palabras si está bien o qué "
                "falla. En la PIZARRA pon lo que estás explicando o pidiendo, con su significado. " + varios
                + "No le digas que ya lo domina ni que está conseguido: eso lo decide ella.")

    def _estado_pasos(self) -> str:
        if self.cola:
            return ("\n\n== AHORA MISMO (esto manda sobre todo lo demás) ==\nEl programa le está explicando paso a "
                    f"paso y le ha pedido que diga «{self.cola[0]['jp']}». Contesta corto a lo que ha dicho o "
                    "preguntado y vuelve a pedirle esa misma frase. No expliques ni pidas nada nuevo.")
        if self.fase not in ("practica", "repaso", "fin") or (self.fase == "practica" and not self.explicado):
            return ""  # can-do sin pasos escritos: vale el «primero explica» del bloque
        txt = "\n\n== SITUACIONES (esto manda sobre «primero explica») =="
        if self.explicado:
            txt += "\nYa se lo has explicado paso a paso: " + "、".join(self.explicado) + ". No lo expliques desde cero."
        if self.fase == "repaso":
            txt += "\nEs el REPASO: situaciones que mezclen todo lo de la lista, saltando de uno a otro."
        if self.fase == "fin":
            return txt + "\nYa ha practicado todo. Contesta a lo que diga y pregúntale si quiere repasar o cambiar."
        if self.objetivo:
            return txt + "\nLo que toca en este turno: " + self._orden
        return (txt + "\nPonle UNA situación corta cada vez para que elija y use lo que toca. La respuesta tiene que ser una de las frases ya explicadas, tal cual: nunca una situación que pida una palabra o un verbo que no le has enseñado. Si no acierta, recuérdale "
                "cómo se decía o vuelve a explicárselo en corto y pídele que lo repita. NUNCA digas la respuesta junto "
                "con la pregunta (ni en la PIZARRA): que la piense ella.")

    def salir(self):
        """Desactiva el modo sensei, cancela el timer y cierra la sesión.

        Al salir, brain emite sensei_pizarra_fuera (la pizarra baja y la cara vuelve al
        frente, aún con la cara sensei), Kaito se despide así y el listener/app emite
        modo_sensei activo:False después de que el TTS termine (la animación de salida).
        """
        if self.timer:
            self.timer.cancel()
            self.timer = None
        self.activo = False
        # Antes de la extracción (que vacía el estado): la pantalla lo enseña al volver a la cara.
        try:
            resumen = self.resumen_clase()
            self.socketio.emit("sensei_resumen", resumen)
            if resumen:  # clase con palabras vistas: comida y yenes para Kaito (si el modo tamagotchi está activo)
                regalo = tamagotchi.ganar("clase")
                yenes = tamagotchi.cobrar_clase(0, 0, len(resumen.get("palabras", [])))
                if yenes:
                    self.socketio.emit("yenes", {"cantidad": yenes, "motivo": "clase", "objeto": regalo})
        except Exception as e:  # noqa: BLE001 — un resumen fallido no debe romper la despedida
            print(f"⚠️ No se pudo emitir el resumen de la clase: {e}")
        # La extracción tarda entre 5 y 15 s; que no bloquee la despedida.
        self.socketio.start_background_task(self.cerrar_sesion_y_extraer)
        print("🎌 Modo Sensei desactivado")

    def resumen_clase(self) -> dict:
        """Lo que se enseña al acabar la clase: hasta 5 palabras del temario que Kaito dijo, en kana
        (nunca kanji). Vacío ({}) si no hubo ninguna."""
        palabras = []
        for it in _vocab_dicho(self.mensajes or [])[:5]:
            jp = re.sub(r"[（(].*?[)）]", "", it.get("reading") or it["jp"]).replace("〜", "").split(";")[0].strip()
            palabras.append({"jp": a_kana(jp), "es": it.get("meaning", "")})
        if not palabras:
            return {}
        return {"titulo": "¡Buena clase!", "logros": [], "palabras": palabras}

    def esta_activo(self) -> bool:
        return self.activo

    def _renovar_timer(self):
        """Reinicia el contador de inactividad de 20 minutos."""
        if self.timer:
            self.timer.cancel()
        def _timeout():
            self.activo = False
            self.timer = None
            # ponytail: DB/LLM writes via managed socketio task, not daemon timer thread
            self.socketio.start_background_task(self.cerrar_sesion_y_extraer)
        self.timer = threading.Timer(20 * 60, _timeout)
        self.timer.daemon = True
        self.timer.start()
    def _historial_llm(self):
        """Los últimos turnos para el LLM. La línea PIZARRA solo en los dos últimos mensajes de Kaito
        (basta para que no pierda el formato; en los demás son tokens de más en cada turno)."""
        out, vistos = [], 0
        base = self.mensajes[self._resumido:]
        for m in reversed(base):
            if m["role"] == "assistant":
                vistos += 1
                if vistos > 2:
                    m = {**m, "content": _sin_pizarra(m["content"])}
            out.append(m)
        return out[::-1]

    # ── Turno de conversación ─────────────────────────────────────────────────

    def _respuesta_en_stream(self, historial, on_frase):
        """Pide la respuesta en streaming y va pasando a `on_frase` cada frase completa.
        Devuelve la respuesta entera, o None si no se pudo (nada se ha dicho todavía:
        el llamante usa el camino normal). Una vez dicha alguna frase, un corte a mitad
        no se repite: se queda con lo recibido."""
        if os.getenv("LLM_STREAMING", "1") == "0" or not hasattr(self.provider, "completar_stream"):
            return None
        total, buf, dichas, cortado = "", "", 0, False

        def decir(f):
            """Habla la frase sin la línea PIZARRA; tras ella no se habla nada más."""
            nonlocal dichas, cortado
            if cortado:
                return
            m = _RE_PIZARRA.search(f)
            if m:
                cortado, f = True, f[:m.start()]
            if f.strip():
                on_frase(normalizar_bloques_jp(_sin_nombrarse(f.strip())))
                dichas += 1

        try:
            for trozo in self.provider.completar_stream(
                    historial, max_tokens=MAX_TOKENS_EXPLICACION, temperature=TEMPERATURE_SENSEI,
                    reasoning_effort=REASONING_EFFORT_SENSEI):
                trozo = _latinizar(trozo.replace("**", ""))
                total += trozo
                buf += trozo
                frases, buf = cortar_frases(buf)
                for f in frases:
                    decir(f)
        except Exception as e:  # noqa: BLE001
            if dichas == 0:
                print(f"⚠️ Streaming del LLM no disponible ({type(e).__name__}) → respuesta entera")
                return None
            print(f"⚠️ Streaming cortado a mitad ({type(e).__name__}): sigo con lo recibido")
        decir(buf)
        return total.strip() or None  # con la línea PIZARRA: la separa responder_turno


    @staticmethod
    def _separar_pizarra(texto):
        """(texto sin la línea PIZARRA, lista [{"jp","es"}] | None si el modelo no la puso).
        «PIZARRA: -» → []. El japonés va siempre en kana."""
        m = _RE_PIZARRA.search(texto)
        if not m:
            return texto, None
        out = []
        for ent in (texto[m.end():].splitlines() or [""])[0].split(";"):
            jp, _, es = ent.partition("=")
            jp = a_kana(jp.replace("【", "").replace("】", "").strip())
            if _RE_JP_CHAR.search(jp) and all(e["jp"] != jp for e in out):  # sin entradas repetidas
                out.append({"jp": jp, **({"es": es.strip(" .")} if es.strip(" .") else {})})
        return texto[:m.start()].strip(), out[:3]

    def responder_turno(self, mensaje: str, lento_extra: bool = False, pron_contexto: str = None,
                        on_frase=None) -> str:
        """Respuesta del sensei a un turno. No lanza excepciones al exterior:
        ante fallos del proveedor devuelve un mensaje amable.

        `pron_contexto` — resumen de la evaluación de pronunciación de Azure
        para este audio (o None); va al turno, NO al historial limpio.
        `on_frase(frase)` — si se pasa, se llama con cada frase completa según llega
        del LLM (streaming) para ir hablándola; el valor devuelto es la respuesta
        entera, igual que sin streaming. Si el streaming falla antes de dar nada,
        se vuelve al camino normal (y `on_frase` no se llama)."""
        self._renovar_timer()
        self.cerrar_menu()  # ha hablado en vez de tocar: charla con lo que ha dicho
        fija = None
        dicho = orden(mensaje)
        if _RE_CAMBIAR.search(dicho) or (self.fase == "fin" and _RE_CAMBIO_FIN.search(dicho)
                                         and not _RE_REPASAR.search(dicho)):
            self.abrir_menu(tras_voz=True)
            fija = "¡Vale! ¿Qué hacemos ahora?"
        elif self.candos and _RE_DOMINADO.search(dicho):
            if len(self.candos) > 1 and not _RE_TODOS.search(dicho):
                fija = "Hoy llevamos varios: di «márcalos todos» o márcalo en el boletín."
            else:
                for cid in self.candos:
                    for _ in range(2):  # toggle_can_do cicla ○ → ◐ → ●
                        if self.jap_memory.can_dos_progreso().get(cid, {}).get("estado") == "dominado":
                            break
                        self.jap_memory.toggle_can_do(cid)
                fija = "Hecho, queda marcado como dominado."
        if fija:
            self.mensajes += [{"role": "user", "content": mensaje}, {"role": "assistant", "content": fija}]
            return fija
        cierra = False  # última situación del can-do: el modelo la valora y el código encadena el siguiente
        if self.fase:
            en_japones = bool(_RE_JP_CHAR.search(mensaje)) and not tiene_espanol(mensaje) and "¿" not in mensaje
            if self.fase == "pasos":
                fija = self._turno_pasos(mensaje)
            elif self.fase == "practica":
                if self.pendientes:
                    cierra = self._turno_situacion(mensaje, en_japones)
                elif _RE_PASAR.search(orden(mensaje)):
                    fija = self._siguiente_cando("Vale.")
                elif en_japones:
                    self._practicas += 1
                    # sin pasos escritos el modelo explica y practica a la vez: más margen
                    cierra = self._practicas >= (PRACTICAS_POR_CANDO if self.explicado else 3 * PRACTICAS_POR_CANDO)
            elif self.fase == "fin":
                if _RE_REPASAR.search(dicho):
                    self.fase = "repaso"
                    self._barajar(self.candos)
                    self.explicado = list(self.pendientes)
                    self._turno_situacion(mensaje, False)
            elif self.fase == "repaso" and self.pendientes:
                cierra = self._turno_situacion(mensaje, en_japones)
            if fija:
                self.mensajes += [{"role": "user", "content": mensaje}, {"role": "assistant", "content": fija}]
                return fija
        self.ultima_frase_objetivo = None  # lo fija el LLM cada turno (línea PIZARRA)
        self._aplicar_resumen()
        # Charla libre y can-dos van con prompts distintos (3-dic): el de can-dos funciona y no se toca.
        libre = not self.candos
        sistema = (cargar_prompt("sensei_libre" if libre else "sensei_charla").replace("{RECUERDAS_DE_LAURA}", self._recuerdas(personal=libre))
                   .replace("{RESUMEN}", self._resumen or "(todavía nada: acabáis de empezar)"))
        # en charla, los avisos de repetición y de cierre la hacían saltar de tema y no dirigir
        rep = [] if libre else _repetidas(self.mensajes[self._resumido:])
        if rep:
            sistema += ("\n\n== YA REPETIDO EN ESTA CLASE ==\nLlevas mucho rato con estas palabras y frases: " + ", ".join(rep)
                        + ". La gramática que estáis practicando puedes seguir usándola; lo que toca es cambiar el "
                        "tema y las palabras de los ejemplos (otras situaciones, otro vocabulario).")
        sistema += "" if libre else self._bloque_foco() + _aviso_cierres(self.mensajes)
        usuario = str(mensaje)
        es, ja = getattr(mensaje, "es", ""), getattr(mensaje, "ja", "")
        if es and ja:
            usuario = ("[El mismo audio reconocido dos veces. Una suele salir mal: quédate con la que tenga sentido y, "
                       "si mezcló idiomas, junta las dos. No la corrijas por diferencias entre ellas. Pero si ves que metió "
                       "una palabra española en una frase japonesa («watashi no trabajo wa…»; la lectura japonesa la deforma, "
                       "p. ej. タバコ), es que no sabía decirla: no la des por buena ni la arregles en silencio; dile que esa "
                       "la ha dicho en español, cómo se dice en japonés y la frase entera.]\n"
                       f"Como español: «{es}»\nComo japonés: «{ja}»")
        if cierra:  # sin streaming: lo que añade el código tiene que sonar detrás
            on_frase = None
            sistema += "\n\nEsta es su última situación: dile solo si está bien (o cómo era). SIN preguntas ni peticiones."
        if pron_contexto:  # solo llega cuando Azure puntuó contra la frase de la pizarra
            usuario += f"\n[Pronunciación (no la menciones como sistema): {pron_contexto}]"
        # Logs (12-nov noche): sin este recordatorio el modelo se olvidaba de la línea PIZARRA en
        # 14 de 17 turnos. Y así sabe qué está viendo Laura ahora mismo.
        ahora = _texto_pizarra(self.pizarra_actual)
        que = "el japonés de este turno" if libre else "lo que pides ahora"
        usuario += ("\n[Pizarra: " + (f"Laura ve «{ahora}»" if ahora else "vacía")
                    + f". Cierra con la línea PIZARRA: kana = significado (1-3, {que}) o PIZARRA: -]")
        historial = ([{"role": "system", "content": sistema}]
                     + self._historial_llm()
                     + [{"role": "user", "content": usuario}])
        respuesta = self._respuesta_en_stream(historial, on_frase) if on_frase else None
        try:
            if respuesta is None:
                respuesta = self.provider.completar(
                    historial, max_tokens=MAX_TOKENS_EXPLICACION,
                    temperature=TEMPERATURE_SENSEI, reasoning_effort=REASONING_EFFORT_SENSEI,
                ).replace("**", "").strip()  # la voz leería los asteriscos
        except Exception as e:
            print(f"❌ Error LLM en modo sensei: {e}")
            return "【ちょっとまってください。】 Un momento, hubo un problema técnico."
        # La línea PIZARRA no se habla ni se muestra, pero SÍ va al historial: así el modelo ve su
        # propio formato y recuerda qué puso (el juez y el extractor la quitan: _sin_pizarra).
        respuesta, pizarra = self._separar_pizarra(_sin_nombrarse(_latinizar(respuesta)))
        respuesta = normalizar_bloques_jp(respuesta)  # japonés suelto → 【】
        if pizarra:
            pizarra = _quitar_no_dichos(pizarra, respuesta)
        if pizarra is None:  # se olvidó de la línea: la pizarra enseña lo último que dijo en japonés
            ultima = _ultima_frase_jp(respuesta)
            pizarra = [{"jp": ultima}] if ultima else []
            print(f"⚠️ El modelo no puso la línea PIZARRA (final de su respuesta: «{respuesta[-70:]}»)")
        if self.fase in ("practica", "repaso") and self.objetivo:  # la respuesta la saca ella, salvo al repetir
            pizarra = [{"jp": self.objetivo}] if self._fallos else []
        if self.cola:  # en mitad de un paso la pizarra sigue siendo la del paso
            pizarra = [{"jp": self.cola[0]["jp"], "es": self.cola[0]["es"]}]
        self.ultima_frase_objetivo = self.pizarra_actual = pizarra
        print(f"🧑‍🏫 Pizarra: {pizarra}")  # para revisar en los logs si cuadra con lo pedido
        if not respuesta:
            return "Perdona, se me ha cruzado un cable. ¿Me lo repites? 【もういちど おねがいします】"
        if cierra:
            respuesta = f"{respuesta} {self._siguiente_cando('')}".replace("  ", " ")
            pizarra = self.pizarra_actual
        self.mensajes.append({"role": "user", "content": mensaje})
        self.mensajes.append({"role": "assistant",
                              "content": f"{respuesta}\nPIZARRA: {_texto_pizarra(pizarra) or '-'}"})
        self._resumir_si_toca()
        return respuesta

    # ── Memoria de Laura ──────────────────────────────────────────────────────

    def _recuerdas(self, personal: bool = True) -> str:
        """Lo que Kaito sabe de Laura: perfil, sesiones, episodios, puntos débiles. Con
        `personal=False` (can-dos) solo lo de japonés: con su vida delante, Kaito dejaba el can-do
        para preguntarle por el trabajo o el viaje (log 3-dic)."""
        try:
            perfil_general = self.memory.obtener_perfil() if personal else ""
        except Exception:
            perfil_general = ""

        perfil_jap = self.jap_memory.resumen_perfil()
        if not personal:
            perfil_jap = {k: v for k, v in perfil_jap.items() if k in ("vocab_by_status", "weak_points", "weak_grammar")}
        lineas_r = [perfil_general] if perfil_general else []

        if perfil_jap.get("vocab_by_status"):
            estados = ", ".join(
                f"{k}: {v}" for k, v in perfil_jap["vocab_by_status"].items()
            )
            lineas_r.append(f"Vocabulario por estado: {estados}")

        # Qué palabras concretas ha visto: sin esto Kaito le pide frases con palabras
        # que nunca le ha enseñado. Con el tiempo la lista crece: van las MAX_PALABRAS_VISTAS más
        # usadas (en clase y en el juego) y, a igualdad, las más recientes. ponytail: sin filtrar
        # por tema; si hace falta, priorizar las de la unidad abierta.
        try:
            filas = [r for r in self.jap_memory.vocab_rows().values() if r.get("meaning")][::-1]
            filas.sort(key=lambda r: -(r["reps"] + r.get("sensei_usos", 0)))  # estable: recientes antes
            vistas = [f"{a_kana(r['reading'] or r['word'])} ({r['meaning']})"
                      for r in filas[:MAX_PALABRAS_VISTAS]]
            resto = len(filas) - len(vistas)
        except Exception:  # noqa: BLE001 — memoria sin vocabulario (tests, BD vieja)
            vistas, resto = [], 0
        lineas_r.append(
            "Palabras que Laura ya ha visto" + (f" (las {len(vistas)} más usadas; conoce {resto} más)" if resto > 0 else "")
            + ": " + (", ".join(vistas) or "casi ninguna todavía"))

        if perfil_jap.get("last_sessions"):
            lineas_r.append("Últimas sesiones:")
            lineas_r += [f"  - {s}" for s in perfil_jap["last_sessions"]]

        if perfil_jap.get("episodios_laura"):
            lineas_r.append("Lo que Laura ha contado de su vida:")
            lineas_r += [f"  - {e}" for e in perfil_jap["episodios_laura"]]

        if perfil_jap.get("anecdotas_kaito"):
            lineas_r.append("Lo que TÚ (Kaito) ya has contado de ti mismo — no te contradigas:")
            lineas_r += [f"  - {a}" for a in perfil_jap["anecdotas_kaito"]]

        if perfil_jap.get("sin_corregir"):
            lineas_r.append(f"Quedó sin corregir: {perfil_jap['sin_corregir']}")

        if perfil_jap.get("notas_profe"):
            lineas_r.append("Cómo va Laura (notas de sesiones anteriores):")
            lineas_r += [f"  - {n}" for n in perfil_jap["notas_profe"]]

        # THROTTLE_DUE (Fase 09): tamaño máximo de la lista de puntos débiles.
        if perfil_jap.get("weak_points"):
            puntos = ", ".join(
                f"{w['word']} ({w['errors']} errores)"
                for w in perfil_jap["weak_points"][:THROTTLE_DUE]
            )
            lineas_r.append(f"Puntos débiles (vocabulario): {puntos}")

        if perfil_jap.get("weak_grammar"):
            puntos_g = ", ".join(
                f"{g['punto']} ({g['errors']} errores)"
                for g in perfil_jap["weak_grammar"][:THROTTLE_DUE]
            )
            lineas_r.append(f"Puntos débiles (gramática): {puntos_g}")

        return "\n".join(lineas_r)

    # ── Cierre de sesión y extracción (Fase 5) ───────────────────────────────

    def cerrar_sesion_y_extraer(self):
        """Extrae el aprendizaje de la sesión con LLM ligero y actualiza el SRS.

        Corre en segundo plano. Espera EXTRACCION_RETRASO_SEG antes de llamar al
        extractor para no compartir ventana de tokens/min con la despedida.
        Se lleva una copia de los mensajes: una sesión nueva puede empezar
        durante la espera y pisar self.*."""
        if not self.session_id:
            return
        session_id = self.session_id
        mensajes = list(self.mensajes)
        self.session_id = None  # liberar ya: la sesión siguiente puede abrir mientras esperamos

        self._dormir(EXTRACCION_RETRASO_SEG)

        try:
            self._ejecutar_extraccion(session_id, mensajes)
        except Exception as e:
            print(f"⚠️ Error inesperado en extracción de sesión {session_id}: {e}")
            try:
                self.jap_memory.guardar_resumen_sesion(session_id, summary=None)
            except Exception:
                pass

    def _dormir(self, segundos: int):
        """Pausa cooperativa: usa socketio.sleep si existe (en la simulación es
        un no-op), si no time.sleep. Nunca propaga excepciones."""
        if not segundos or segundos <= 0:
            return
        dormir = getattr(self.socketio, "sleep", None) or time.sleep
        try:
            dormir(segundos)
        except Exception:
            pass

    def _ejecutar_extraccion(self, session_id: int, mensajes=None):
        # Sin argumentos → usa el estado vivo (call sites de tests). Con ellos →
        # la instantánea que tomó cerrar_sesion_y_extraer antes de esperar.
        mensajes = self.mensajes if mensajes is None else mensajes
        if not any(m["role"] == "user" for m in mensajes):
            # Solo el saludo de apertura: no hay nada que extraer.
            self.jap_memory.guardar_resumen_sesion(session_id, summary=None)
            return

        # Las clases NO crean ni tocan flashcards (decisión 23-nov: el audio falla y las palabras van
        # por un lado y las clases por otro). Lo visto en clase queda en el resumen de la sesión.

        transcript = self._construir_transcript(mensajes)

        # Determinista, no depende de ningún LLM: cuenta como "usado en sensei"
        # cualquier palabra/gramática de la BD que aparezca en el transcript.
        try:
            # solo lo que dice Laura: que Kaito diga una palabra no es que ella la use
            solo_laura = "\n".join(l for l in transcript.splitlines() if l.startswith("Laura:"))
            self.jap_memory.marcar_usos_en_sensei(solo_laura)
        except Exception as e:
            print(f"⚠️ Error marcando usos en sensei: {e}")

        # Nivel 1: resumen en texto libre con cualquier modelo disponible.
        # Se guarda siempre para que la próxima sesión tenga continuidad aunque
        # la extracción completa no sea posible.
        summary_basico = self._extraer_resumen_basico(transcript)

        # Nivel 2: extracción completa (ítems nuevos, episodios, notas). Los
        # can-dos NO: el boletín los marca a mano.
        # Solo con el modelo principal (strict=True): los alternativos producen
        # JSON con japonés corrupto que contamina la BD.
        self._dormir(EXTRACCION_PAUSA_LLAMADAS_SEG)  # separa esta llamada del resumen

        historial = [
            {"role": "system", "content": _EXTRACCION_PROMPT},
            {"role": "user", "content": f"Conversación:\n{transcript}"},
        ]

        data = None
        try:
            texto = self._llamar_extractor(historial)
            data = self._parsear_json_sesion(texto)
        except Exception as e:
            print(f"⚠️ Error en extractor (intento 1): {e}")

        if data is None:
            print("⚠️ JSON inválido / modelo no disponible (intento 1). Reintentando…")
            self._dormir(EXTRACCION_PAUSA_LLAMADAS_SEG)  # deja que la ventana tokens/min se vacíe
            historial_retry = historial + [
                {"role": "user", "content": "Devuelve SOLO el JSON válido, sin ningún texto adicional."},
            ]
            try:
                texto = self._llamar_extractor(historial_retry)
                data = self._parsear_json_sesion(texto)
            except Exception as e:
                print(f"⚠️ Error en extractor (intento 2): {e}")

        if data is None:
            # Guardrail: el modelo fuerte no respondió (rate limit o JSON inválido
            # dos veces). NO se cae a modelos de reserva: producen japonés sucio
            # que corrompe la BD. Solo se guarda el resumen básico.
            print(f"⚠️ Extracción completa no disponible (sesión {session_id}).")
            self.jap_memory.guardar_resumen_sesion(session_id, summary=summary_basico)
            return

        self.jap_memory.guardar_resumen_sesion(
            session_id,
            summary=data.get("summary") or summary_basico or None,
            # Lo que Kaito decidió no corregir en el momento: lo recupera
            # la próxima sesión desde RECUERDAS_DE_LAURA.
            errors_noted="; ".join(
                e.strip() for e in data.get("sin_corregir", []) if e and e.strip()
            ),
            # Fase 15: cómo va Laura como alumna. Si no viene, se guarda vacía.
            nota_profe=(data.get("nota_profe") or "").strip(),
        )
        # Memoria episódica: lo que Laura contó de su vida, y lo que Kaito
        # afirmó de sí mismo (para que no se contradiga entre sesiones).
        # Topes en código: deepseek sin razonamiento no los respeta del prompt (15-nov: 29 ítems, y
        # «Kaito suele comer con su vecina Marisa», que es la madre de Laura, como hecho de Kaito).
        self.jap_memory.guardar_episodios(session_id, data.get("episodios", [])[:5])
        self.jap_memory.guardar_anecdotas_kaito(session_id, [
            a for a in data.get("kaito_dijo", []) if not _RE_FAMILIA_LAURA.search(a or "")][:5])

    def _construir_transcript(self, mensajes=None) -> str:
        lines = []
        for m in (self.mensajes if mensajes is None else mensajes):
            rol = "Profesor" if m["role"] == "assistant" else "Laura"
            lines.append(f"{rol}: {_sin_pizarra(m['content'])}")
        return "\n".join(lines)

    def _extraer_resumen_basico(self, transcript: str) -> str:
        """Resumen en texto libre usando cualquier modelo disponible.

        No requiere JSON ni japonés correcto — sirve de continuidad mínima
        para la próxima sesión cuando la extracción completa no está disponible.
        """
        historial = [
            {"role": "system", "content": (
                "Resume en 2-3 frases qué vocabulario y estructuras japonesas "
                "se trabajaron en esta clase. Menciona las palabras o expresiones "
                "en japonés que aparecieron. Responde solo en español."
            )},
            {"role": "user", "content": f"Conversación:\n{transcript}"},
        ]
        try:
            return self.provider.completar(historial, max_tokens=150)
        except Exception as e:
            print(f"⚠️ No se pudo generar resumen básico: {e}")
            return None

    def _llamar_extractor(self, historial: list, strict: bool = True) -> str:
        # strict=True: solo el modelo del sensei — es el que da japonés limpio en
        # el JSON. max_tokens=2000: ítems nuevos + episodios + notas en el mismo
        # JSON no cabían en 1000 (JSON válido pero incompleto, sin error).
        return self.provider.completar(
            historial,
            max_tokens=2000,
            response_format={"type": "json_object"},
            strict=strict,
            # 15-nov: con "low", deepseek gastaba los 2000 tokens razonando y devolvía vacío
            # (3/3); con "off", JSON válido 3/3 en ~4 s.
            reasoning_effort="off",
        )

    def _parsear_json_sesion(self, texto: str):
        texto = re.sub(r"```(?:json)?\s*", "", texto).replace("```", "").strip()
        try:
            data = json.loads(texto)
        except json.JSONDecodeError:
            m = re.search(r"\{.*\}", texto, re.DOTALL)
            if not m:
                return None
            try:
                data = json.loads(m.group())
            except json.JSONDecodeError:
                return None
        if not isinstance(data, dict):
            return None
        data.setdefault("summary", "")
        data.setdefault("new_items", [])
        data.setdefault("sin_corregir", [])
        data.setdefault("episodios", [])
        data.setdefault("kaito_dijo", [])
        return data
