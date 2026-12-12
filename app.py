import atexit
import hashlib
import json
import os
import random
import signal
import subprocess
import sys
import tempfile
import threading
import time

# stdout/stderr en line-buffering: bajo systemd, Python usa búfer de bloque
# (~8 KB) y los print() de la conversación no llegan al journal hasta que se
# llena o el proceso reinicia. Así aparecen al instante en `journalctl -u kaito`.
for _s in (sys.stdout, sys.stderr):
    if hasattr(_s, "reconfigure"):
        _s.reconfigure(line_buffering=True)


def _musica_de_carga(senal):
    """Pausa (USR2) o reanuda (HUP) la música de carga; sin ella, no hace nada."""
    try:
        subprocess.run(["pkill", senal, "-f", "musica_arranque.py"], check=False)
    except OSError:  # sin pkill (Windows de desarrollo)
        pass


# PortAudio lista los dispositivos al importar sounddevice y se salta los que están
# ocupados: con la música sonando por el altavoz, la app arrancaría sin verlo y no
# hablaría. Se pausa un instante la música (suelta el altavoz) mientras se importa.
_musica_de_carga("-USR2")
time.sleep(0.2)  # lo justo para que la música suelte el altavoz
import sounddevice  # noqa: E402,F401
import soundfile as sf  # noqa: E402
_musica_de_carga("-HUP")

from flask import Flask, get_flashed_messages, render_template, request, jsonify, Response, send_file, abort
from werkzeug.utils import secure_filename
from flask_socketio import SocketIO
from dotenv import load_dotenv
from core.state import StateManager
from core.brain import Brain
from core.listener import VoiceListener, SENSEI_ENTRADA_SEG, SENSEI_SALIDA_SEG
from core.button import PowerButton
from core.config import FLASK_SECRET_KEY
from core.emociones import es_solo_gracias, gesto_para_gracias
from werkzeug.security import check_password_hash, generate_password_hash
from core.settings_store import settings_get, settings_set
from core import system_settings, tamagotchi
from core import japanese_items, cards_propias, cuaderno
from flask import flash, redirect, url_for, session, request
from functools import wraps
from datetime import timedelta, date
from audio.recorder import Recorder
from ai.skills.alarm import TONOS, TONO_DEFECTO, tono_valido
from ai.speech_to_text import SpeechToText, transcribir_para_turno
from ai.text_to_speech import TextToSpeech
from ai.sensei.kana import frases_para_card, romaji
from ai.sensei.kanji_n5 import KANJI_N5
from ai.sensei.curriculum import CURRICULUM
from core.token_tracker import TokenTracker



load_dotenv()

app = Flask(__name__)
socketio = SocketIO(app, cors_allowed_origins="*")

app.secret_key = FLASK_SECRET_KEY
# Sesión caduca después de 30 minutos de inactividad
app.permanent_session_lifetime = timedelta(minutes=30)

# Inicializar módulos
state = StateManager(socketio)
brain = Brain(state, socketio)
cards_propias.aplicar(brain.jap_memory)   # ediciones/altas de cards sobre el temario
recorder = Recorder()
stt = SpeechToText()
tts = TextToSpeech()
tts.socketio = socketio

voice_listener = VoiceListener(recorder, stt, brain, tts, state, socketio)


def emitir_japones_sensei(respuesta: str):
    """En modo sensei, manda a la cara el japonés en solo kana (hiragana/
    katakana, nunca kanji) para mostrarlo en una card. Fuera de sensei, nada.

    Si el turno fijó una frase objetivo (línea @@OBJETIVO@@ o heurística), se
    muestra ESA, entera: es lo que Laura tiene que decir y contra lo que se
    puntúa la pronunciación. Si no hay objetivo, los trozos 【…】 del turno."""
    if not brain.profesor.esta_activo():
        return
    objetivo = getattr(brain.profesor, "ultima_frase_objetivo", None)
    socketio.emit("sensei_japones", {"frases": frases_para_card(respuesta, objetivo)})


@app.route("/")
def index():
    if not _solo_local():
        return redirect(url_for("admin"))  # la cara es de la pantalla del robot
    return render_template("face.html")

@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        mensaje = data.get("mensaje", "")

        if not mensaje:
            return jsonify({"error": "Mensaje vacío"}), 400

        state.cambiar("listening")
        tts.empezar_turno()
        state.cambiar("thinking")

        sensei_estaba = brain.profesor.esta_activo()
        respuesta, lento_extra = brain.responder(mensaje)
        # Acaba de entrar en sensei: la voz espera a que acabe la animación de la cara
        _entrada = getattr(brain.profesor, "entrada_ts", None)
        no_antes_de = (_entrada + SENSEI_ENTRADA_SEG if not sensei_estaba and brain.profesor.esta_activo()
                       and isinstance(_entrada, (int, float)) else None)
        # Acaba de salir (despedida): espera a que la pizarra baje (brain la manda bajar al decidirlo)
        if sensei_estaba and not brain.profesor.esta_activo():
            no_antes_de = brain.salida_ts + SENSEI_SALIDA_SEG

        # Emitir mensaje (sin cambiar estado todavía)
        # Texto y tarjeta salen cuando EMPIEZA la voz (si no, se ven con Kaito callado)
        mostrado = []

        def mostrar():
            if mostrado:
                return
            mostrado.append(True)
            socketio.emit("mensaje", {"texto": respuesta})
            if sensei_estaba and brain.profesor.esta_activo():  # sin pizarra en el saludo de entrada ni en la despedida
                emitir_japones_sensei(respuesta)

        # Callback que se ejecuta cuando el audio empieza de verdad
        def al_iniciar_audio():
            mostrar()
            state.cambiar("speaking")
            socketio.emit("estado", {"estado": "speaking"})

        def hablar_y_volver():
            tts.hablar(respuesta, lento_extra=lento_extra, on_start=al_iniciar_audio,
                       no_antes_de=no_antes_de)
            mostrar()
            # Salir del sensei: la animación a la cara normal va DESPUÉS de la despedida
            if brain._emitir_desactivar_sensei:
                brain._emitir_desactivar_sensei = False
                socketio.emit("modo_sensei", {"activo": False})
            state.cambiar("idle")
            socketio.emit("estado", {"estado": "idle"})

        threading.Thread(target=hablar_y_volver, daemon=True).start()

        return jsonify({
            "respuesta": respuesta,
            "estado": "ok"
        })

    except Exception as e:
        state.cambiar("error")
        return jsonify({"error": str(e)}), 500

@app.route("/estado", methods=["GET"])
def get_estado():
    return jsonify({"estado": state.get()})

@app.route("/grabar", methods=["POST"])
def grabar():
    try:
        # Escuchando
        state.cambiar("listening")

        # Graba
        archivo = recorder.record(duracion=5)
        if not archivo:
            state.cambiar("error")
            return jsonify({"error": "Error grabando"}), 500

        # Transcribe. En sensei, si Kaito espera japonés, Azure (pronunciación);
        # si no, y fuera de sensei, Groq Whisper.
        texto, pron_ctx = transcribir_para_turno(
            stt, archivo,
            sensei_activo=brain.profesor.esta_activo(),
            referencia=brain.profesor.referencia,
            ensenada=brain.profesor.ensenada,
            segundos_desde_turno=time.monotonic() - brain.ultimo_turno_ts,
        )

        if not texto:
            state.cambiar("idle")
            return jsonify({"error": "No se entendió nada"}), 400

        # Un "gracias" suelto se contesta solo con la cara (igual que por voz)
        if not brain.profesor.esta_activo() and es_solo_gracias(texto):
            state.cambiar("idle")
            socketio.emit("gesto", {"gesto": gesto_para_gracias()})
            return jsonify({"transcripcion": texto, "respuesta": "", "estado": "ok"})

        # Pensando
        tts.empezar_turno()
        state.cambiar("thinking")

        # Responde con Groq (siempre devuelve (respuesta, lento_extra))
        sensei_estaba = brain.profesor.esta_activo()
        respuesta, lento_extra = brain.responder(texto, pron_contexto=pron_ctx)
        # Acaba de entrar en sensei: la voz espera a que acabe la animación de la cara
        _entrada = getattr(brain.profesor, "entrada_ts", None)
        no_antes_de = (_entrada + SENSEI_ENTRADA_SEG if not sensei_estaba and brain.profesor.esta_activo()
                       and isinstance(_entrada, (int, float)) else None)
        # Acaba de salir (despedida): espera a que la pizarra baje (brain la manda bajar al decidirlo)
        if sensei_estaba and not brain.profesor.esta_activo():
            no_antes_de = brain.salida_ts + SENSEI_SALIDA_SEG

        # Emitir mensaje (sin cambiar estado todavía)
        # Texto y tarjeta salen cuando EMPIEZA la voz (si no, se ven con Kaito callado)
        mostrado = []

        def mostrar():
            if mostrado:
                return
            mostrado.append(True)
            socketio.emit("mensaje", {"texto": respuesta})
            if sensei_estaba and brain.profesor.esta_activo():  # sin pizarra en el saludo de entrada ni en la despedida
                emitir_japones_sensei(respuesta)

        # Callback que se ejecuta cuando el audio empieza de verdad
        def al_iniciar_audio():
            mostrar()
            state.cambiar("speaking")
            socketio.emit("estado", {"estado": "speaking"})

        def hablar_y_volver():
            tts.hablar(respuesta, lento_extra=lento_extra, on_start=al_iniciar_audio,
                       no_antes_de=no_antes_de)
            mostrar()
            # Salir del sensei: la animación a la cara normal va DESPUÉS de la despedida
            if brain._emitir_desactivar_sensei:
                brain._emitir_desactivar_sensei = False
                socketio.emit("modo_sensei", {"activo": False})
            state.cambiar("idle")
            socketio.emit("estado", {"estado": "idle"})

        threading.Thread(target=hablar_y_volver, daemon=True).start()

        return jsonify({
            "transcripcion": texto,
            "respuesta": respuesta,
            "estado": "ok"
        })

    except Exception as e:
        state.cambiar("error")
        return jsonify({"error": str(e)}), 500

# ── RELOJ ────────────────────────────────────────

@app.route("/reloj")
def reloj():
    if not _solo_local():
        return redirect(url_for("admin"))  # el reloj es de la pantalla del robot
    return render_template("reloj.html", noche=system_settings.noche_estado(),
                           tonos=[{"id": k, "nombre": v[0]} for k, v in TONOS.items()], tono_defecto=TONO_DEFECTO)


# ── KIOSKO: gestos y ajustes rápidos de la pantalla del propio robot ──────────
# Sin login (es la pantalla del aparato), pero las escrituras solo desde
# localhost: un móvil en la LAN usa /admin/ajustes con contraseña.

def _solo_local():
    """La petición viene de la propia Raspberry (el kiosko), no de la LAN.
    Vale porque la app escucha directa en :5000 sin proxy inverso: el móvil
    entra por la IP LAN y `remote_addr` es la suya."""
    return request.remote_addr in ("127.0.0.1", "::1")


@app.context_processor
def _inyectar_es_kiosko():
    """`es_kiosko` disponible en todas las plantillas: True solo si la petición
    viene de la propia Raspberry (localhost). partials/_kiosko.html lo usa para
    que el salto automático a la cara cuando Kaito despierta pase SOLO en la
    pantalla del aparato; un móvil/PC en kaitosan.local no se mueve de donde
    esté."""
    try:
        return {"es_kiosko": _solo_local(), "kiosko_pantalla": _kiosko_pantalla()}
    except Exception:
        return {"es_kiosko": False, "kiosko_pantalla": {}}


def _kiosko_pantalla():
    """Lo que la pantalla necesita ya en el primer pintado (atenuación, modo noche, no molestar):
    así no parpadea a pleno brillo mientras llega /kiosko/config."""
    return {
        "noche": system_settings.noche_estado(),
        "brillo_suave": system_settings.brillo_suave_get(),
        "no_molestar": system_settings.no_molestar_get(),
        "tema": system_settings.tema_robot_get(),
    }


def _kiosko_config():
    b = system_settings.brillo_get()
    pct = round(b["valor"] / b["max"] * 100) if b.get("max") else 0
    return {
        "screensaver_min": system_settings.pantalla_inactividad_get(),
        "volumen": system_settings.volumen_get(),
        "tamagotchi": tamagotchi.activo(),
        "sonidos_cara": settings_get("sonidos_cara", "1") != "0",
        "brillo": {"soportado": bool(b.get("soportado")), "pct": pct},
        **_kiosko_pantalla(),
    }


@app.route("/kiosko/config")
def kiosko_config():
    return jsonify(_kiosko_config())


@app.route("/kiosko/volumen", methods=["POST"])
def kiosko_volumen():
    if not _solo_local():
        abort(403)
    r = system_settings.volumen_set(request.form.get("v", ""))
    return jsonify(r), (200 if r.get("ok") else 400)


@socketio.on("pantalla_va")
def _pantalla_va():
    """La pantalla (reloj u otra página) ha oído «despierta» y va hacia la cara."""
    voice_listener.pantalla_va()


@socketio.on("pantalla_lista")
def _pantalla_lista():
    """La cara está al frente y ya ha hecho su despertar: Kaito puede ponerse a escuchar."""
    voice_listener.pantalla_lista()


@socketio.on("sensei_elegir")
def _sensei_elegir(datos):
    """Laura ha tocado una opción del menú del sensei: Kaito lo confirma y se pone a escuchar."""
    if not _solo_local() or not brain.profesor.esta_activo():
        return
    datos = datos or {}

    def seguir():
        # Estaba saludando o ya escuchando: se corta y se espera a que quede libre
        if state.get() == "speaking":
            tts.callar()
        voice_listener.cortar_conversacion()
        for _ in range(50):
            if state.get() == "idle":
                break
            socketio.sleep(0.1)
        salir = datos.get("tipo") == "salir"
        if salir:
            frase = brain.salir_sensei()
        else:
            frase = brain.profesor.elegir_foco(datos.get("tipo"), datos.get("ids"))
        if not frase:
            return
        tts.empezar_turno()

        def al_iniciar_audio():
            socketio.emit("mensaje", {"texto": frase})
            emitir_japones_sensei(frase)  # la pizarra del primer paso (al salir, nada)
            state.cambiar("speaking")
            socketio.emit("estado", {"estado": "speaking"})

        if salir:
            time.sleep(max(0.0, brain.salida_ts + SENSEI_SALIDA_SEG - time.monotonic()))
        tts.hablar(frase, on_start=al_iniciar_audio)
        if salir and brain._emitir_desactivar_sensei:
            brain._emitir_desactivar_sensei = False
            socketio.emit("modo_sensei", {"activo": False})
        state.cambiar("idle")
        socketio.emit("estado", {"estado": "idle"})
        if not salir:
            voice_listener.on_boton()

    socketio.start_background_task(seguir)


@app.route("/kiosko/callar", methods=["POST"])
def kiosko_callar():
    """Tocar la pantalla mientras piensa o habla lo calla, y mientras escucha deja de escuchar. La cara pasa a
    reposo ya, aunque el modelo tarde en contestar: el estado real sigue ocupado hasta
    entonces, para que no empiece otro turno por encima de este."""
    if not _solo_local():
        abort(403)
    if state.get() in ("thinking", "speaking"):
        tts.callar()
        socketio.emit("estado", {"estado": "idle"})
    else:
        voice_listener.cancelar_escucha()  # escuchando: otro toque deja de escuchar
    return jsonify({"ok": True})


@app.route("/kiosko/brillo", methods=["POST"])
def kiosko_brillo():
    if not _solo_local():
        abort(403)
    r = system_settings.brillo_set(request.form.get("v", ""))
    return jsonify(r), (200 if r.get("ok") else 400)


_silencio_aplicado = None


def _aplicar_silencio():
    """Pausa o reanuda el wakeword según "no molestar" y el modo noche (solo avisa si cambia)."""
    global _silencio_aplicado
    activo = system_settings.silencio_activo()
    if activo != _silencio_aplicado:
        _silencio_aplicado = activo
        voice_listener.set_no_molestar(activo)


def _vigilar_silencio():
    """La franja de noche empieza y acaba sola: se mira cada medio minuto."""
    while True:
        time.sleep(30)
        try:
            _aplicar_silencio()
        except Exception as e:  # noqa: BLE001
            print(f"⚠️ Error vigilando el silencio: {e}")


@app.route("/kiosko/noche", methods=["POST"])
def kiosko_noche():
    """El interruptor "Modo noche" del cajón: encender o apagar ahora, sin tocar la franja de Ajustes.
    De noche, además, Kaito no escucha el wakeword."""
    if not _solo_local():
        abort(403)
    r = system_settings.noche_manual_set(request.form.get("enabled", ""), request.form.get("franja", ""))
    _aplicar_silencio()
    return jsonify(r)


@app.route("/kiosko/brillo-suave", methods=["POST"])
def kiosko_brillo_suave():
    if not _solo_local():
        abort(403)
    r = system_settings.brillo_suave_set(request.form.get("v", ""))
    return jsonify(r), (200 if r.get("ok") else 400)


@app.route("/kiosko/no-molestar", methods=["POST"])
def kiosko_no_molestar():
    """No molestar: sin wakeword (solo el botón físico). Se guarda y sobrevive a reinicios."""
    if not _solo_local():
        abort(403)
    r = system_settings.no_molestar_set(request.form.get("enabled", ""))
    _aplicar_silencio()
    socketio.emit("no_molestar", {"activo": r["activo"]})
    return jsonify(r)


def _yenes_practica(quality):
    """Yenes para Kaito por una tarjeta de práctica; la cara del robot los celebra con monedas."""
    n = tamagotchi.cobrar_practica(quality)
    if n:
        socketio.emit("yenes", {"cantidad": n, "motivo": "practica"})


@app.route("/mascota/guardado", methods=["GET", "POST"])
def mascota_guardado():
    """Todo lo de la pantalla de la mascota (cría, colección, cuarto…), tal cual lo manda static/mascota.js."""
    if not _solo_local():
        abort(403)
    if request.method == "POST":
        dato = request.get_json(force=True, silent=True)
        if not isinstance(dato, dict):
            abort(400)
        settings_set("mascota_guardado", json.dumps(dato, ensure_ascii=False))
    return app.response_class(settings_get("mascota_guardado") or "{}", mimetype="application/json")


@app.route("/mascota/yenes", methods=["POST"])
def mascota_yenes():
    if not _solo_local():
        abort(403)
    yenes = tamagotchi.mover_yenes(request.form.get("n", 0, type=int))
    socketio.emit("mascota", {})
    return jsonify({"yenes": yenes})


@app.route("/mascota/palabras")
def mascota_palabras():
    # las mismas que la página de vocabulario: el temario más lo añadido en clase
    temario = [it for u in CURRICULUM for it in u.get("items", []) if it.get("kind") == "vocabulario"]
    ya = {it["jp"] for it in temario}
    extra = [{"jp": jp, **r} for jp, r in brain.jap_memory.vocab_rows().items() if jp not in ya]
    return jsonify(tamagotchi.palabras_karuta(temario + extra))


@app.route("/tamagotchi/estado")
def tamagotchi_estado():
    return jsonify({"activo": tamagotchi.activo(), **tamagotchi.estado()})


@app.route("/tamagotchi/dar", methods=["POST"])
def tamagotchi_dar():
    if not _solo_local():
        abort(403)
    ok = tamagotchi.dar(request.form.get("objeto", ""))
    return jsonify({"ok": ok, **tamagotchi.estado()})


@app.route("/tamagotchi/jugar", methods=["POST"])
def tamagotchi_jugar():
    """Resultado de un minijuego de la cara: juego y estrellas (0-3)."""
    if not _solo_local():
        abort(403)
    try:
        estrellas = int(request.form.get("estrellas", 0))
    except ValueError:
        estrellas = 0
    r = tamagotchi.jugar(request.form.get("juego", ""), estrellas)
    print(f"🎮 {request.form.get('juego')} {estrellas}★ → {r}")  # qué juego y si contó, para rastrear repeticiones
    return jsonify({"ok": bool(r) and not r.get("repetido"), "activo": tamagotchi.activo(), **(r or {}), **tamagotchi.estado()})


@app.route("/tamagotchi/suerte", methods=["POST"])
def tamagotchi_suerte():
    if not _solo_local():
        abort(403)
    obj = tamagotchi.suerte(request.form.get("tipo", -1, type=int))
    return jsonify({"obj": obj, **tamagotchi.estado()})


@app.route("/tamagotchi/paseo", methods=["POST"])
def tamagotchi_paseo():
    """Fin de un paseo en la pantalla de la mascota: sed y, los dos primeros del día, un hallazgo."""
    if not _solo_local():
        abort(403)
    obj = tamagotchi.paseo(request.form.get("sitio", 0, type=int), request.form.get("premio") == "1")
    return jsonify({"hallazgo": obj, "activo": tamagotchi.activo(), **tamagotchi.estado()})


@app.route("/tamagotchi/comprar", methods=["POST"])
def tamagotchi_comprar():
    if not _solo_local():
        abort(403)
    ok = tamagotchi.comprar(request.form.get("objeto", ""))
    socketio.emit("mascota", {})
    return jsonify({"ok": ok, "activo": tamagotchi.activo(), **tamagotchi.estado()})


@app.route("/kiosko/mascota", methods=["POST"])
def kiosko_mascota():
    """El interruptor «Mascota» del cajón: enciende o apaga el modo tamagotchi."""
    if not _solo_local():
        abort(403)
    tamagotchi.set_activo(request.form.get("enabled") == "1")
    return jsonify({"ok": True, "activo": tamagotchi.activo()})


@app.route("/reloj/tiempo", methods=["GET"])
def reloj_tiempo():
    # El reloj lo pide después de pintar; con caché de 10 min en la skill
    return jsonify(brain.dispatcher.weather.resumen_alcorcon() or {})

@app.route("/reloj/alarmas", methods=["GET"])
def reloj_alarmas_listar():
    return jsonify(brain.alarm._estado_serializable())

@app.route("/reloj/alarmas", methods=["POST"])
def reloj_alarma_crear():
    data = request.get_json()
    hora = data.get("hora", "")
    if not hora:
        return jsonify({"error": "Falta la hora"}), 400
    resultado = brain.alarm.poner_alarma(hora, dias=data.get("dias"), tono=data.get("tono"))
    return jsonify({"mensaje": resultado, **brain.alarm._estado_serializable()})

@app.route("/reloj/alarmas/<int:alarma_id>", methods=["DELETE"])
def reloj_alarma_borrar(alarma_id):
    alarma = next((a for a in brain.alarm.alarmas if a["id"] == alarma_id), None)
    if not alarma:
        return jsonify({"error": "Alarma no encontrada"}), 404
    alarma["timer"].cancel()
    brain.alarm.alarmas.remove(alarma)
    brain.alarm._emitir_estado()
    return jsonify({"mensaje": "Alarma eliminada", **brain.alarm._estado_serializable()})

@app.route("/reloj/alarmas/<int:alarma_id>", methods=["PUT"])
def reloj_alarma_modificar(alarma_id):
    data = request.get_json()
    nueva_hora = data.get("hora", "")
    if not nueva_hora:
        return jsonify({"error": "Falta la nueva hora"}), 400
    alarma = next((a for a in brain.alarm.alarmas if a["id"] == alarma_id), None)
    if not alarma:
        return jsonify({"error": "Alarma no encontrada"}), 404
    alarma["timer"].cancel()
    brain.alarm.alarmas.remove(alarma)
    resultado = brain.alarm.poner_alarma(nueva_hora, dias=data.get("dias"), tono=data.get("tono"))
    return jsonify({"mensaje": resultado, **brain.alarm._estado_serializable()})

@app.route("/reloj/alarmas/<int:alarma_id>/activa", methods=["PUT"])
def reloj_alarma_activar(alarma_id):
    data = request.get_json()
    resultado = brain.alarm.activar_alarma(alarma_id, bool(data.get("activa")))
    return jsonify({"mensaje": resultado, **brain.alarm._estado_serializable()})

@app.route("/reloj/tono/previa", methods=["POST"])
def reloj_tono_previa():
    brain.alarm.previsualizar(tono_valido((request.get_json() or {}).get("tono")))
    return jsonify({"ok": True})

@app.route("/reloj/tono/previa", methods=["DELETE"])
def reloj_tono_previa_parar():
    brain.alarm.parar_previa()
    return jsonify({"ok": True})

@app.route("/reloj/sonando", methods=["GET"])
def reloj_sonando():
    return jsonify(brain.alarm.sonando or {"tipo": None})

@app.route("/reloj/sonando/parar", methods=["POST"])
def reloj_sonando_parar():
    brain.alarm.parar()
    return jsonify({"ok": True})

@app.route("/reloj/sonando/posponer", methods=["POST"])
def reloj_sonando_posponer():
    brain.alarm.posponer()
    return jsonify({"ok": True})

@app.route("/reloj/pospuestas/<int:pid>", methods=["DELETE"])
def reloj_pospuesta_cancelar(pid):
    if not brain.alarm.cancelar_pospuesta(pid):
        return jsonify({"error": "Alarma pospuesta no encontrada"}), 404
    return jsonify({"mensaje": "Alarma pospuesta cancelada", **brain.alarm._estado_serializable()})

@app.route("/reloj/temporizadores", methods=["POST"])
def reloj_temporizador_crear():
    data = request.get_json()
    minutos = int(data.get("minutos", 0))
    segundos = int(data.get("segundos", 0))
    if minutos == 0 and segundos == 0:
        return jsonify({"error": "Tiempo inválido"}), 400
    resultado = brain.alarm.poner_temporizador(minutos, segundos, tono=data.get("tono"))
    return jsonify({"mensaje": resultado, **brain.alarm._estado_serializable()})

@app.route("/reloj/temporizadores/<int:temp_id>/estado", methods=["PUT"])
def reloj_temporizador_estado(temp_id):
    accion = (request.get_json() or {}).get("accion", "")
    if accion not in ("pausar", "reanudar", "detener"):
        return jsonify({"error": "Acción inválida"}), 400
    resultado = brain.alarm.estado_temporizador(temp_id, accion)
    return jsonify({"mensaje": resultado, **brain.alarm._estado_serializable()})

@app.route("/reloj/temporizadores/<int:temp_id>", methods=["DELETE"])
def reloj_temporizador_borrar(temp_id):
    temp = next((t for t in brain.alarm.temporizadores if t["id"] == temp_id), None)
    if not temp:
        return jsonify({"error": "Temporizador no encontrado"}), 404
    temp["timer"].cancel()
    brain.alarm.temporizadores.remove(temp)
    brain.alarm._emitir_estado()
    return jsonify({"mensaje": "Temporizador eliminado", **brain.alarm._estado_serializable()})

@app.route("/reloj/recordatorios", methods=["GET"])
def reloj_recordatorios_listar():
    return jsonify(brain.reminder._estado_serializable())

@app.route("/reloj/recordatorios", methods=["POST"])
def reloj_recordatorio_crear():
    data = request.get_json()
    texto = data.get("texto", "").strip()
    fecha_hora = data.get("fecha_hora", "").strip()
    if not texto or not fecha_hora:
        return jsonify({"error": "Faltan campos"}), 400
    # Normalizar: acepta "2026-07-22T10:00" o "2026-07-22 10:00"
    fecha_hora = fecha_hora.replace("T", " ")[:16]
    try:
        from datetime import datetime as _dt
        _dt.strptime(fecha_hora, "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "Formato de fecha inválido (usa YYYY-MM-DDTHH:MM)"}), 400
    db = brain.reminder._conectar()
    db.execute("INSERT INTO reminders (texto, fecha_hora, tono) VALUES (?, ?, ?)", (texto, fecha_hora, tono_valido(data.get("tono"))))
    db.commit()
    db.close()
    brain.reminder._emitir_estado()
    return jsonify({"mensaje": "Recordatorio creado", **brain.reminder._estado_serializable()})

@app.route("/reloj/recordatorios/<int:rem_id>", methods=["PUT"])
def reloj_recordatorio_modificar(rem_id):
    data = request.get_json()
    texto = data.get("texto", "").strip()
    fecha_hora = data.get("fecha_hora", "").strip().replace("T", " ")[:16]
    if not texto or not fecha_hora:
        return jsonify({"error": "Faltan campos"}), 400
    try:
        from datetime import datetime as _dt
        _dt.strptime(fecha_hora, "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "Formato de fecha inválido (usa YYYY-MM-DDTHH:MM)"}), 400
    db = brain.reminder._conectar()
    cur = db.execute("UPDATE reminders SET texto = ?, fecha_hora = ?, tono = ?, completado = 0 WHERE id = ?", (texto, fecha_hora, tono_valido(data.get("tono")), rem_id))
    db.commit()
    db.close()
    if not cur.rowcount:
        return jsonify({"error": "Recordatorio no encontrado"}), 404
    brain.reminder._emitir_estado()
    return jsonify({"mensaje": "Recordatorio modificado", **brain.reminder._estado_serializable()})

@app.route("/reloj/recordatorios/<int:rem_id>", methods=["DELETE"])
def reloj_recordatorio_borrar(rem_id):
    db = brain.reminder._conectar()
    row = db.execute("SELECT texto FROM reminders WHERE id = ?", (rem_id,)).fetchone()
    if not row:
        db.close()
        return jsonify({"error": "Recordatorio no encontrado"}), 404
    db.execute("DELETE FROM reminders WHERE id = ?", (rem_id,))
    db.commit()
    db.close()
    brain.reminder._emitir_estado()
    return jsonify({"mensaje": "Recordatorio eliminado", **brain.reminder._estado_serializable()})

# ── ADMIN ────────────────────────────────────────

def login_requerido(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        # La pantalla del propio robot (kiosko, siempre desde localhost) entra
        # sin contraseña: no tiene teclado y es el aparato de Laura. Desde la
        # LAN sigue haciendo falta iniciar sesión.
        if not session.get("admin_logged_in") and not _solo_local():
            # recuerda a dónde iba (solo GET) para volver ahí tras iniciar sesión
            destino = request.full_path.rstrip("?") if request.method == "GET" else None
            return redirect(url_for("admin_login", next=destino))
        return f(*args, **kwargs)
    return decorated


@app.errorhandler(404)
def _error_404(e):
    return render_template("error.html", codigo=404, titulo="No encontrado",
                           mensaje="Esta página no existe o se ha movido."), 404


@app.errorhandler(500)
def _error_500(e):
    return render_template("error.html", codigo=500, titulo="Algo ha fallado",
                           mensaje="Error interno. Inténtalo de nuevo en un momento."), 500

@app.route("/admin/login", methods=["GET", "POST"])
def admin_login():
    if request.method == "POST":
        user = request.form.get("user", "").strip()
        pwd = request.form.get("password", "")
        pass_hash = settings_get("admin_pass_hash")
        if user == settings_get("admin_user") and pass_hash \
                and check_password_hash(pass_hash, pwd):
            session.permanent = True
            session["admin_logged_in"] = True
            siguiente = request.args.get("next", "")   # solo rutas propias, nunca otro sitio
            if siguiente.startswith("/") and not siguiente.startswith("//") and "\\" not in siguiente:
                return redirect(siguiente)
            return redirect(url_for("admin"))
        return render_template("admin_login.html",
                               error="Usuario o contraseña incorrectos")
    return render_template("admin_login.html")

@app.route("/admin/logout")
def admin_logout():
    session.pop("admin_logged_in", None)
    return redirect(url_for("admin_login"))

@app.route("/admin")
@login_requerido
def admin():
    db = brain.memory._conectar()
    sesion_filtro = request.args.get("sesion_id", "")

    perfil = db.execute("""
        SELECT id, key, value FROM user_profile
        ORDER BY id ASC
    """).fetchall()

    perfil = [{"id": r[0], "key": r[1], "value": r[2]}
              for r in perfil]

    sesiones = db.execute("""
        SELECT id, started_at, ended_at, messages
        FROM sessions ORDER BY started_at DESC
    """).fetchall()

    sesiones = [{"id": r[0], "started_at": r[1],
                 "ended_at": r[2], "messages": r[3]}
                for r in sesiones]

    if sesion_filtro:
        mensajes = db.execute("""
            SELECT id, session_id, role, content, created_at
            FROM messages WHERE session_id = ?
            AND role != 'system'
            ORDER BY created_at ASC
        """, (sesion_filtro,)).fetchall()
    else:
        mensajes = db.execute("""
            SELECT id, session_id, role, content, created_at
            FROM messages WHERE role != 'system'
            ORDER BY created_at DESC LIMIT 100
        """).fetchall()

    mensajes = [{"id": r[0], "session_id": r[1],
                 "role": r[2], "content": r[3],
                 "created_at": r[4]}
                for r in mensajes]

    db.close()

    # --- Consultar progreso de japonés ---
    jap_db = brain.jap_memory._conectar()
    
    # Vocabulario
    vocab = jap_db.execute("""
        SELECT word, reading, meaning, type, status, confidence, errors,
               last_reviewed, times_reviewed
        FROM japanese_vocabulary
        ORDER BY status, word
    """).fetchall()
    jap_vocab = []
    for r in vocab:
        jap_vocab.append({
            "word": r[0], "reading": r[1], "meaning": r[2], "type": r[3],
            "status": r[4], "confidence": r[5], "errors": r[6],
            "last_reviewed": r[7], "times_reviewed": r[8]
        })

    # Gramática
    grammar = jap_db.execute("""
        SELECT grammar_point, description, mastery, errors, last_used
        FROM japanese_grammar ORDER BY mastery DESC
    """).fetchall()
    jap_grammar = []
    for r in grammar:
        jap_grammar.append({
            "point": r[0], "description": r[1], "mastery": r[2],
            "errors": r[3], "last_used": r[4]
        })

    # Sesiones de japonés
    sessions_jap = jap_db.execute("""
        SELECT id, started_at, ended_at, words_learned, grammar_practiced,
               errors_noted, summary
        FROM japanese_sessions ORDER BY started_at DESC
    """).fetchall()
    jap_sessions = []
    for r in sessions_jap:
        jap_sessions.append({
            "id": r[0], "started_at": r[1], "ended_at": r[2],
            "words_learned": r[3], "grammar_practiced": r[4],
            "errors_noted": r[5], "summary": r[6]
        })

    # Kanjis y can-dos (solo el recuento para la fila de stats del panel)
    jap_kanji_total = jap_db.execute("SELECT COUNT(*) FROM japanese_kanji").fetchone()[0]
    _cd_ids = [cd["id"] for u in CURRICULUM for cd in u.get("can_dos", [])]
    _cd_dom = jap_db.execute(
        "SELECT COUNT(*) FROM can_do_progreso WHERE estado = 'dominado'"
    ).fetchone()[0]
    jap_candos = {"dominado": _cd_dom, "total": len(_cd_ids)}

    jap_db.close()

    # --- Recordatorios ---
    rem_db = brain.reminder._conectar()
    recordatorios = rem_db.execute("""
        SELECT id, texto, fecha_hora, creado, completado
        FROM reminders
        ORDER BY completado ASC, fecha_hora DESC
    """).fetchall()
    lista_recordatorios = []
    for r in recordatorios:
        lista_recordatorios.append({
            "id": r[0],
            "texto": r[1],
            "fecha_hora": r[2],
            "creado": r[3],
            "completado": bool(r[4])
        })
    rem_db.close()

    # --- Alarmas (en memoria, mismo origen que /reloj/alarmas) ---
    lista_alarmas = brain.alarm._estado_serializable()["alarmas"]

    tracker = TokenTracker()
    uso = tracker.consultar()
    tokens = uso.get("tokens", {})
    audio = uso.get("total_audio_seconds", 0)
    azure_mes = tracker.azure_stt_segundos_mes()

    return render_template("admin.html",
                            openrouter_uso=system_settings.openrouter_uso(),
                            openrouter_saldo=system_settings.openrouter_saldo(),
                            sistema=system_settings.sistema_info(),
                            perfil=perfil,
                            sesiones=sesiones,
                            mensajes=mensajes,
                            sesion_filtro=sesion_filtro,
                            jap_vocab=jap_vocab,
                            jap_grammar=jap_grammar,
                            jap_sessions=jap_sessions,
                            jap_kanji_total=jap_kanji_total,
                            jap_candos=jap_candos,
                            lista_recordatorios=lista_recordatorios,
                            lista_alarmas=lista_alarmas,
                            uso_tokens=tokens,
                            uso_audio=audio,
                            uso_azure=azure_mes)

@app.route("/admin/ajustes")
@login_requerido
def ajustes():
    # Fase 5: página + ruta GET (lecturas de la capa de sistema, Fase 3).
    # Fase 6: escrituras estáticas (hora, zona, volumen, brillo) -> rutas POST
    # más abajo. En el portátil todo son datos simulados y no se toca el sistema.
    return render_template(
        "ajustes.html",
        wifi=system_settings.wifi_estado(),
        bt=system_settings.bt_estado(),
        hora=system_settings.hora_estado(),
        zonas=system_settings.zona_listar(),
        volumen=system_settings.volumen_get(),
        brillo=system_settings.brillo_get(),
        inactividad_min=system_settings.pantalla_inactividad_get(),
        tamagotchi_on=tamagotchi.activo(), tama_ilimitado=tamagotchi.ilimitado(),
        sonidos_cara=settings_get("sonidos_cara", "1") != "0",
        noche=system_settings.noche_get(),
        salud=system_settings.salud(),
        admin_user=settings_get("admin_user"),
        audio_salidas=system_settings.audio_salidas(),
        audio_entradas=system_settings.audio_entradas(),
        audio_output=settings_get("audio_output"),
        audio_input=settings_get("audio_input"),
        micro_ganancia=system_settings.micro_ganancia_get(),
        wakeword_umbral=system_settings.wakeword_umbral_get(),
    )


def _flash_resultado(resultado, ok_msg):
    """Traduce el `dict` de `system_settings` a un `flash()` (§7.2, bloque estático)."""
    if resultado.get("ok"):
        flash("✅ " + ok_msg, "success")
    else:
        flash("❌ " + resultado.get("error", "no se pudo completar la acción"), "error")


@app.after_request
def _respuesta_auto(resp):
    """Ajustes guarda solo (cabecera X-Auto): en vez de redirigir con un flash, se devuelve el aviso en JSON.
    Si la sesión ha caducado la redirección va al login y se deja pasar, para que no cuente como guardado."""
    if request.headers.get("X-Auto") and resp.status_code == 302 and resp.location.endswith(url_for("ajustes")):
        avisos = get_flashed_messages(with_categories=True)
        resp = jsonify({"ok": not any(c == "error" for c, _ in avisos), "msg": " ".join(m for _, m in avisos)})
    return resp


@app.route("/admin/ajustes/hora", methods=["POST"])
@login_requerido
def ajustes_hora():
    if request.form.get("modo") == "manual":
        system_settings.hora_set_ntp(False)
        fecha = request.form.get("datetime", "").strip()
        if fecha:
            _flash_resultado(system_settings.hora_set_manual(fecha), "Hora actualizada")
        else:
            flash("✅ Hora automática (NTP) desactivada", "success")
    else:
        _flash_resultado(system_settings.hora_set_ntp(True),
                         "Hora automática (NTP) activada")
    return redirect(url_for("ajustes"))


@app.route("/admin/ajustes/zona", methods=["POST"])
@login_requerido
def ajustes_zona():
    if request.form.get("auto"):
        _flash_resultado(system_settings.zona_auto(True),
                         "Zona horaria automática activada")
    else:
        system_settings.zona_auto(False)
        _flash_resultado(system_settings.zona_set(request.form.get("tz", "")),
                         "Zona horaria fijada")
    return redirect(url_for("ajustes"))


@app.route("/admin/ajustes/volumen", methods=["POST"])
@login_requerido
def ajustes_volumen():
    r = system_settings.volumen_set(request.form.get("volumen", ""))
    if r.get("ok"):
        socketio.emit("sonido_ajustes", {"volumen": system_settings.volumen_get(), "sonidos_cara": settings_get("sonidos_cara", "1") != "0"})
    _flash_resultado(r, "Volumen actualizado")
    return redirect(url_for("ajustes"))


@app.route("/admin/ajustes/sonidos-cara", methods=["POST"])
@login_requerido
def ajustes_sonidos_cara():
    """Silencia solo los sonidos de la cara (gestos, comida, juegos, yenes); la voz sigue."""
    settings_set("sonidos_cara", "1" if request.form.get("on") == "1" else "0")
    socketio.emit("sonido_ajustes", {"volumen": system_settings.volumen_get(), "sonidos_cara": request.form.get("on") == "1"})  # la cara lo aplica ya, sin recargar
    flash("✅ Sonidos de la cara " + ("activados" if request.form.get("on") == "1" else "silenciados"), "success")
    return redirect(url_for("ajustes"))


@app.route("/admin/ajustes/brillo", methods=["POST"])
@login_requerido
def ajustes_brillo():
    _flash_resultado(system_settings.brillo_set(request.form.get("brillo", "")),
                     "Brillo actualizado")
    return redirect(url_for("ajustes"))

@app.route("/admin/ajustes/pantalla/tema", methods=["POST"])
@login_requerido
def ajustes_pantalla_tema():
    r = system_settings.tema_robot_set(request.form.get("tema", ""))
    return jsonify(r), (200 if r.get("ok") else 400)


@app.route("/admin/ajustes/pantalla/inactividad", methods=["POST"])
@login_requerido
def ajustes_pantalla_inactividad():
    _flash_resultado(
        system_settings.pantalla_inactividad_set(request.form.get("minutos", "")),
        "Tiempo de inactividad actualizado")
    return redirect(url_for("ajustes"))

@app.route("/admin/ajustes/mascota", methods=["POST"])
@login_requerido
def ajustes_mascota():
    tamagotchi.set_activo(request.form.get("enabled") == "1")
    flash("✅ Modo tamagotchi " + ("activado" if tamagotchi.activo() else "desactivado"), "success")
    return redirect(url_for("ajustes"))

@app.route("/admin/ajustes/mascota/trampa", methods=["POST"])
@login_requerido
def ajustes_mascota_trampa():
    accion = request.form.get("accion", "")
    if tamagotchi.trampa(accion):
        if accion == "yenes":
            socketio.emit("yenes", {"cantidad": 500, "motivo": "trampa"})
        socketio.emit("mascota", {})  # la cara de Kaito vuelve a leer sus barras
        flash("✅ Hecho", "success")
    else:
        flash("⚠️ Activa antes el modo tamagotchi", "error")
    return redirect(url_for("ajustes"))

# ── Panel de mascotas (/mascotas): registro de todas las mascotas y trampas para probar el modo ─────────────
# El estado de la mascota vive en la pantalla del robot (static/mascota.js) y se guarda en settings["mascota_guardado"].
# El panel lo lee de ahí y le manda órdenes por el socket ("mascota_cmd"): la pantalla las aplica con las reglas del juego y lo vuelve a guardar.
ORDENES_MASCOTA = {"recarga", "set", "dia", "forma", "nueva", "quitar", "mandar", "traer", "despedir", "agregar", "parte",
                   "coleccion", "objetos", "cosas", "sellos", "limites", "trucos"}

@app.route("/mascotas")
@login_requerido
def panel_mascotas():
    return render_template("mascotas.html")

@app.route("/mascotas/estado")
@login_requerido
def mascotas_estado():
    try:
        guardado = json.loads(settings_get("mascota_guardado") or "{}")
    except ValueError:
        guardado = {}
    e = tamagotchi.estado()
    return jsonify({
        "guardado": guardado,
        "activo": tamagotchi.activo(), "ilimitado": tamagotchi.ilimitado(),
        "tama": {k: e.get(k) for k in ("hambre", "sed", "yenes", "libre")},
    })

@app.route("/mascotas/accion", methods=["POST"])
@login_requerido
def mascotas_accion():
    d = request.get_json(force=True, silent=True)
    if not isinstance(d, dict) or d.get("cmd") not in ORDENES_MASCOTA:
        abort(400)
    socketio.emit("mascota_cmd", d)  # lo recoge la pantalla del robot
    return jsonify({"ok": True})

@app.route("/mascotas/modo", methods=["POST"])
@login_requerido
def mascotas_modo():
    d = request.get_json(force=True, silent=True) or {}
    tamagotchi.set_activo(bool(d.get("enabled")))
    socketio.emit("mascota", {})
    return jsonify({"ok": True, "activo": tamagotchi.activo()})

@app.route("/mascotas/trampa", methods=["POST"])
@login_requerido
def mascotas_trampa():
    d = request.get_json(force=True, silent=True) or {}
    accion = d.get("accion", "")
    try:
        cantidad = max(1, min(99999, int(d.get("cantidad") or 500)))
    except (TypeError, ValueError):
        cantidad = 500
    if not tamagotchi.trampa(accion, cantidad=cantidad):
        return jsonify({"ok": False, "error": "Activa antes el modo mascota"}), 409
    if accion == "yenes":
        socketio.emit("yenes", {"cantidad": cantidad, "motivo": "trampa"})
    socketio.emit("mascota", {})
    socketio.emit("mascota_cmd", {"cmd": "refresco"})  # la capa de la mascota se repinta sin salir y entrar
    return jsonify({"ok": True, "ilimitado": tamagotchi.ilimitado()})

@app.route("/admin/ajustes/pantalla/noche", methods=["POST"])
@login_requerido
def ajustes_pantalla_noche():
    _flash_resultado(
        system_settings.noche_set(
            request.form.get("enabled", ""),
            request.form.get("start", ""),
            request.form.get("end", "")),
        "Modo noche actualizado")
    return redirect(url_for("ajustes"))

@app.route("/admin/ajustes/audio/salida", methods=["POST"])
@login_requerido
def ajustes_audio_salida():
    _flash_resultado(system_settings.audio_salida_set(request.form.get("id", "")),
                     "Altavoz actualizado")
    return redirect(url_for("ajustes"))


@app.route("/admin/ajustes/audio/entrada", methods=["POST"])
@login_requerido
def ajustes_audio_entrada():
    _flash_resultado(system_settings.audio_entrada_set(request.form.get("id", "")),
                     "Micrófono actualizado")
    return redirect(url_for("ajustes"))


@app.route("/admin/ajustes/audio/micro-ganancia", methods=["POST"])
@login_requerido
def ajustes_audio_micro_ganancia():
    _flash_resultado(system_settings.micro_ganancia_set(request.form.get("ganancia", "")),
                     "Ganancia del micrófono actualizada")
    return redirect(url_for("ajustes"))


@app.route("/admin/ajustes/audio/wakeword-umbral", methods=["POST"])
@login_requerido
def ajustes_audio_wakeword_umbral():
    _flash_resultado(system_settings.wakeword_umbral_set(request.form.get("umbral", "")),
                     "Umbral de activación de «Kaito» actualizado")
    return redirect(url_for("ajustes"))


@app.route("/admin/ajustes/audio/probar", methods=["POST"])
@login_requerido
def ajustes_audio_probar():
    tipo = (request.get_json(silent=True) or {}).get("tipo", "salida")
    resultado = (system_settings.audio_probar_micro() if tipo == "micro"
                 else system_settings.audio_probar_salida())
    return jsonify(resultado)


@app.route("/admin/ajustes/modelos")
@login_requerido
def ajustes_modelos():
    # Groq: lista en vivo + selección guardada (para charla/tareas/reserva).
    # OpenRouter: lista libre del sensei + gasto real por modelo + saldo de cuenta.
    return jsonify({
        "disponibles": system_settings.groq_modelos(forzar=True),
        "seleccion": system_settings.groq_seleccion_get(),
        "openrouter": {
            "modelos": system_settings.openrouter_seleccion_get()["modelos"],
            "uso": system_settings.openrouter_uso(),
            "saldo": system_settings.openrouter_saldo(forzar=True),
        },
    })


@app.route("/admin/ajustes/modelos", methods=["POST"])
@login_requerido
def ajustes_modelos_guardar():
    datos = request.get_json(silent=True) or {}
    # El sensei ya no se elige aquí (va por OpenRouter). Se conserva el valor
    # guardado del campo `sensei` de Groq (solo lo usa la reserva) o se cae al
    # principal si nunca se guardó.
    sensei_guardado = system_settings.groq_seleccion_get().get("sensei", "")
    sel = {
        "principal": datos.get("principal", ""),
        "sensei": sensei_guardado or datos.get("principal", ""),
        "alternativos": datos.get("alternativos", []),
        "tools": datos.get("tools", []),
    }
    return jsonify(system_settings.groq_seleccion_set(sel))


@app.route("/admin/ajustes/modelos/openrouter", methods=["POST"])
@login_requerido
def ajustes_modelos_openrouter_guardar():
    datos = request.get_json(silent=True) or {}
    return jsonify(system_settings.openrouter_seleccion_set(datos.get("modelos", [])))


# --- WiFi (Fase 13): API JSON + fetch. Cambiar de red tumba la sesión, así que
# `conectar` responde ANTES y el watchdog de reversión va en un hilo (§7.2, §7.4). --- #

@app.route("/admin/ajustes/wifi")
@login_requerido
def ajustes_wifi():
    return jsonify({
        "estado": system_settings.wifi_estado(),
        "guardadas": system_settings.wifi_guardadas(),
    })


@app.route("/admin/ajustes/wifi/escanear")
@login_requerido
def ajustes_wifi_escanear():
    return jsonify(system_settings.wifi_escanear())


@app.route("/admin/ajustes/wifi/conectar", methods=["POST"])
@login_requerido
def ajustes_wifi_conectar():
    datos = request.get_json(silent=True) or {}
    return jsonify(system_settings.wifi_conectar(
        datos.get("ssid", ""), datos.get("psk", "")))


@app.route("/admin/ajustes/wifi/olvidar", methods=["POST"])
@login_requerido
def ajustes_wifi_olvidar():
    datos = request.get_json(silent=True) or {}
    return jsonify(system_settings.wifi_olvidar(datos.get("ssid", "")))


@app.route("/admin/ajustes/wifi/portal", methods=["POST"])
@login_requerido
def ajustes_wifi_portal():
    return jsonify(system_settings.wifi_abrir_portal())


# --- Bluetooth (Fase 14): mismo patrón que WiFi — API JSON + fetch (§7.2). El
# escaneo y el emparejado son asíncronos, así que van por fetch, no form-POST. --- #

@app.route("/admin/ajustes/bluetooth")
@login_requerido
def ajustes_bluetooth():
    return jsonify({
        "estado": system_settings.bt_estado(),
        "emparejados": system_settings.bt_emparejados(),
    })


@app.route("/admin/ajustes/bluetooth/escanear")
@login_requerido
def ajustes_bluetooth_escanear():
    try:
        seg = int(request.args.get("seg", 10))
    except ValueError:
        seg = 10
    return jsonify(system_settings.bt_escanear(seg))


@app.route("/admin/ajustes/bluetooth/conectar", methods=["POST"])
@login_requerido
def ajustes_bluetooth_conectar():
    datos = request.get_json(silent=True) or {}
    return jsonify(system_settings.bt_conectar(datos.get("mac", "")))


@app.route("/admin/ajustes/bluetooth/desconectar", methods=["POST"])
@login_requerido
def ajustes_bluetooth_desconectar():
    datos = request.get_json(silent=True) or {}
    return jsonify(system_settings.bt_desconectar(datos.get("mac", "")))


@app.route("/admin/ajustes/bluetooth/olvidar", methods=["POST"])
@login_requerido
def ajustes_bluetooth_olvidar():
    datos = request.get_json(silent=True) or {}
    return jsonify(system_settings.bt_olvidar(datos.get("mac", "")))


@app.route("/admin/ajustes/bluetooth/radio", methods=["POST"])
@login_requerido
def ajustes_bluetooth_radio():
    datos = request.get_json(silent=True) or {}
    return jsonify(system_settings.bt_radio(bool(datos.get("on"))))


@app.route("/admin/ajustes/cuenta", methods=["POST"])
@login_requerido
def ajustes_cuenta():
    # Cambiar usuario y contraseña del panel (§4.5). Verifica la contraseña
    # actual, guarda `admin_user` y `admin_pass_hash` en app_settings.
    user = request.form.get("user", "").strip()
    actual = request.form.get("password_actual", "")
    nueva = request.form.get("password_nueva", "")

    pass_hash = settings_get("admin_pass_hash")
    if not pass_hash or not check_password_hash(pass_hash, actual):
        flash("❌ La contraseña actual no es correcta", "error")
        return redirect(url_for("ajustes"))
    if not user:
        flash("❌ El usuario no puede estar vacío", "error")
        return redirect(url_for("ajustes"))

    settings_set("admin_user", user)
    if nueva:
        settings_set("admin_pass_hash", generate_password_hash(nueva))
        flash("✅ Usuario y contraseña actualizados", "success")
    else:
        flash("✅ Usuario actualizado", "success")
    return redirect(url_for("ajustes"))


# --- Mantenimiento (Fase 10): salud, logs y copia de seguridad (§7.2) --- #

def _resp_logs(texto: str, descargar: bool, nombre: str) -> Response:
    # En pantalla: lo más reciente primero. En la descarga: orden cronológico.
    if not descargar:
        texto = "\n".join(reversed(texto.splitlines()))
    cab = {"Content-Disposition": f"attachment; filename={nombre}"} if descargar else {}
    return Response(texto, mimetype="text/plain; charset=utf-8", headers=cab)


@app.route("/admin/ajustes/sistema/logs")
@login_requerido
def ajustes_sistema_logs():
    descargar = bool(request.args.get("descargar"))
    n = 2000 if descargar else 500
    return _resp_logs(system_settings.logs(n), descargar, "kaito-servicio.log")


@app.route("/admin/ajustes/sistema/logs-conversacion")
@login_requerido
def ajustes_sistema_logs_conversacion():
    return _resp_logs(system_settings.logs_conversacion(),
                      bool(request.args.get("descargar")), "kaito-conversacion.log")


@app.route("/admin/ajustes/sistema/backup")
@login_requerido
def ajustes_sistema_backup():
    ruta = system_settings.backup_bd()
    return send_file(ruta, as_attachment=True, download_name="kaito.db")


@app.route("/admin/ajustes/sistema/restaurar", methods=["POST"])
@login_requerido
def ajustes_sistema_restaurar():
    subido = request.files.get("bd")
    if not subido or not subido.filename:
        flash("❌ Elige un fichero .db para restaurar", "error")
        return redirect(url_for("ajustes"))

    tmp = os.path.join(tempfile.gettempdir(),
                       "kaito-restore-" + (secure_filename(subido.filename) or "subida.db"))
    subido.save(tmp)
    try:
        resultado = system_settings.restaurar_bd(tmp)
    finally:
        try:
            os.remove(tmp)
        except OSError:
            pass

    if resultado.get("ok"):
        flash("✅ BD restaurada. " + resultado.get("aviso", ""), "success")
    else:
        flash("❌ " + resultado.get("error", "no se pudo restaurar"), "error")
    return redirect(url_for("ajustes"))


@app.route("/admin/ajustes/sistema/diagnostico")
@login_requerido
def ajustes_sistema_diagnostico():
    ruta = system_settings.diagnostico_zip()
    return send_file(ruta, as_attachment=True,
                     download_name=os.path.basename(ruta))


# --- Mantenimiento (Fase 11): actualizar / reiniciar servicio / reset (§7.2) --- #
# Todas son fetch/JSON: la sesión se cae al reiniciar el servicio, así que la
# respuesta se manda ANTES (el trabajo real va en un hilo daemon, ver
# system_settings).

@app.route("/admin/ajustes/sistema/actualizar", methods=["POST"])
@login_requerido
def ajustes_sistema_actualizar():
    return jsonify(system_settings.actualizar())


@app.route("/admin/ajustes/sistema/reiniciar-servicio", methods=["POST"])
@login_requerido
def ajustes_sistema_reiniciar_servicio():
    return jsonify(system_settings.reiniciar_servicio())


@app.route("/admin/ajustes/sistema/reset", methods=["POST"])
@login_requerido
def ajustes_sistema_reset():
    return jsonify(system_settings.reset_fabrica())


@app.route("/admin/perfil/añadir", methods=["POST"])
@login_requerido
def admin_perfil_añadir():
    key = request.form.get("key", "").strip()
    value = request.form.get("value", "").strip()
    if key and value:
        brain.memory.actualizar_perfil(key, value)
        flash("✅ Dato guardado correctamente", "success")
    else:
        flash("❌ Clave y valor son obligatorios", "error")
    return redirect(url_for("admin"))

@app.route("/admin/perfil/borrar/<int:item_id>",
           methods=["POST"])
@login_requerido
def admin_perfil_borrar(item_id):
    db = brain.memory._conectar()
    db.execute("DELETE FROM user_profile WHERE id = ?",
               (item_id,))
    db.commit()
    db.close()
    flash("✅ Dato borrado", "success")
    return redirect(url_for("admin"))

@app.route("/admin/perfil/borrar-todo", methods=["POST"])
@login_requerido
def admin_perfil_borrar_todo():
    db = brain.memory._conectar()
    db.execute("DELETE FROM user_profile")
    db.commit()
    db.close()
    flash("✅ Perfil borrado completamente", "success")
    return redirect(url_for("admin"))

@app.route("/admin/sesiones/borrar/<int:sesion_id>",
           methods=["POST"])
@login_requerido
def admin_sesion_borrar(sesion_id):
    db = brain.memory._conectar()
    db.execute("DELETE FROM messages WHERE session_id = ?",
               (sesion_id,))
    db.execute("DELETE FROM sessions WHERE id = ?",
               (sesion_id,))
    db.commit()
    db.close()
    flash("✅ Sesión borrada", "success")
    return redirect(url_for("admin"))

@app.route("/admin/sesiones/borrar-todo", methods=["POST"])
@login_requerido
def admin_sesiones_borrar_todo():
    db = brain.memory._conectar()
    db.execute("DELETE FROM messages")
    db.execute("DELETE FROM sessions")
    db.commit()
    db.close()
    flash("✅ Todas las sesiones borradas", "success")
    return redirect(url_for("admin"))

@app.route("/admin/mensajes/borrar/<int:mensaje_id>",
           methods=["POST"])
@login_requerido
def admin_mensaje_borrar(mensaje_id):
    db = brain.memory._conectar()
    db.execute("DELETE FROM messages WHERE id = ?",
               (mensaje_id,))
    db.commit()
    db.close()
    flash("✅ Mensaje borrado", "success")
    return redirect(url_for("admin"))

# ── JAPONÉS ──────────────────────────────────────

@app.route("/japones")
@login_requerido
def japones():
    today = date.today().isoformat()
    db = brain.jap_memory._conectar()

    total_vocab = db.execute("SELECT COUNT(*) FROM japanese_vocabulary").fetchone()[0]
    vocab_by_status = dict(db.execute(
        "SELECT status, COUNT(*) FROM japanese_vocabulary GROUP BY status"
    ).fetchall())
    total_kanji = db.execute("SELECT COUNT(*) FROM japanese_kanji").fetchone()[0]
    kanji_by_status = dict(db.execute(
        "SELECT status, COUNT(*) FROM japanese_kanji GROUP BY status"
    ).fetchall())
    total_grammar = db.execute("SELECT COUNT(*) FROM japanese_grammar").fetchone()[0]
    total_sessions = db.execute("SELECT COUNT(*) FROM japanese_sessions").fetchone()[0]

    # Denominador de las barras de progreso: TODO lo que hay que aprender
    # (temario + lo que Laura haya metido en BD), no solo lo que ya tiene ficha.
    _curr_vocab = {str(e.get("jp") or "").strip()
                   for u in CURRICULUM for e in u.get("items", [])
                   if e.get("kind") == "vocabulario" and e.get("tipo") != "kanji"
                   and str(e.get("jp") or "").strip()}
    _db_vocab = {r[0] for r in db.execute(
        "SELECT word FROM japanese_vocabulary WHERE type IS NULL OR type != 'kanji'")}
    vocab_corpus = len(_curr_vocab | _db_vocab) or 1
    _db_kanji = {r[0] for r in db.execute("SELECT kanji FROM japanese_kanji")}
    kanji_corpus = len({k["jp"] for k in KANJI_N5
                        if not k.get("categoria", "").startswith("viaje_")} | _db_kanji) or 1
    _curr_gram = {str(e.get("jp") or "").strip()
                  for u in CURRICULUM for e in u.get("items", [])
                  if e.get("kind") == "gramatica" and str(e.get("jp") or "").strip()}
    _db_gram = {r[0] for r in db.execute("SELECT grammar_point FROM japanese_grammar")}
    gram_corpus = len(_curr_gram | _db_gram) or 1

    # La gramática no tiene columna status; se deriva de reps / mastery / intervalo.
    g_learning = g_learned = g_mastered = 0
    for reps, interval, mastery in db.execute(
        "SELECT COALESCE(reps,0), COALESCE(interval_days,0), COALESCE(mastery,0) "
        "FROM japanese_grammar"
    ):
        if mastery >= 100 or interval >= 21:
            g_mastered += 1
        elif interval >= 7 or reps >= 2:
            g_learned += 1
        else:
            g_learning += 1
    grammar_by_status = {"learning": g_learning, "learned": g_learned, "mastered": g_mastered}

    # Can-dos: total del temario, estado desde can_do_progreso (sin fila = sin empezar).
    _cd_ids = [cd["id"] for u in CURRICULUM for cd in u.get("can_dos", [])]
    _cd_estado = dict(db.execute("SELECT can_do_id, estado FROM can_do_progreso").fetchall())
    candos_corpus = len(_cd_ids) or 1
    cd_dominado = sum(1 for i in _cd_ids if _cd_estado.get(i) == "dominado")
    cd_en_progreso = sum(1 for i in _cd_ids if _cd_estado.get(i) == "en_progreso")
    candos_by_estado = {
        "dominado": cd_dominado,
        "en_progreso": cd_en_progreso,
        "sin": candos_corpus - cd_dominado - cd_en_progreso,
    }

    last_session_row = db.execute("""
        SELECT summary, started_at FROM japanese_sessions
        WHERE summary IS NOT NULL ORDER BY started_at DESC LIMIT 1
    """).fetchone()
    last_session = None
    if last_session_row:
        _d = last_session_row[1] or ""
        fecha = f"{_d[8:10]}/{_d[5:7]}/{_d[0:4]}" if len(_d) >= 10 else _d
        last_session = {"summary": last_session_row[0], "date": fecha}

    vocab_rows = db.execute("""
        SELECT id, word, meaning, status, reps, ease_factor, interval_days,
               next_review, times_correct, errors, times_reviewed,
               COALESCE(sensei_usos, 0)
        FROM japanese_vocabulary ORDER BY next_review ASC, status
    """).fetchall()
    vocab = [{"id": r[0], "word": r[1], "meaning": r[2], "status": r[3],
              "reps": r[4], "ease_factor": r[5], "interval_days": r[6],
              "next_review": r[7], "times_correct": r[8], "errors": r[9],
              "times_reviewed": r[10], "sensei_usos": r[11]} for r in vocab_rows]

    kanji_rows = db.execute("""
        SELECT id, kanji, meaning, status, reps, ease_factor, interval_days,
               next_review, times_correct, errors, times_reviewed
        FROM japanese_kanji ORDER BY next_review ASC, status
    """).fetchall()
    kanji = [{"id": r[0], "kanji": r[1], "meaning": r[2], "status": r[3],
              "reps": r[4], "ease_factor": r[5], "interval_days": r[6],
              "next_review": r[7], "times_correct": r[8], "errors": r[9],
              "times_reviewed": r[10]} for r in kanji_rows]

    grammar_rows = db.execute("""
        SELECT id, grammar_point, description, mastery, reps, ease_factor,
               interval_days, next_review, times_correct, errors,
               COALESCE(sensei_usos, 0), COALESCE(status, 'learning')
        FROM japanese_grammar ORDER BY mastery DESC
    """).fetchall()
    grammar = [{"id": r[0], "point": r[1], "description": r[2], "mastery": r[3],
                "reps": r[4], "ease_factor": r[5], "interval_days": r[6],
                "next_review": r[7], "times_correct": r[8], "errors": r[9],
                "sensei_usos": r[10], "status": r[11]} for r in grammar_rows]

    session_rows = db.execute("""
        SELECT id, started_at, ended_at, words_learned, grammar_practiced,
               errors_noted, summary
        FROM japanese_sessions ORDER BY started_at DESC
    """).fetchall()
    sessions = [{"id": r[0], "started_at": r[1], "ended_at": r[2],
                 "words_learned": r[3], "grammar_practiced": r[4],
                 "errors_noted": r[5], "summary": r[6]} for r in session_rows]

    db.close()
    return render_template("japones.html",
        today=today,
        total_vocab=total_vocab,
        vocab_corpus=vocab_corpus,
        vocab_by_status=vocab_by_status,
        total_kanji=total_kanji,
        kanji_corpus=kanji_corpus,
        kanji_by_status=kanji_by_status,
        total_grammar=total_grammar,
        gram_corpus=gram_corpus,
        grammar_by_status=grammar_by_status,
        candos_corpus=candos_corpus,
        candos_by_estado=candos_by_estado,
        total_sessions=total_sessions,
        last_session=last_session,
        vocab=vocab,
        kanji=kanji,
        grammar=grammar,
        sessions=sessions,
    )

@app.before_request
def _sincronizar_kanjis_propios():
    # los kanji añadidos a mano viven en KANJI_N5 mientras sigan en la BD
    if request.path.startswith("/japones/kanjis"):
        cards_propias.sincronizar_kanji(brain.jap_memory)


app.add_template_global(cards_propias.opciones_unidad, "cards_unidades")


@app.route("/japones/card/<kind>/borrar", methods=["POST"])
@login_requerido
def japones_card_borrar(kind):
    if kind not in cards_propias.CAMPOS:
        abort(404)
    jp = (request.form.get("jp") or "").strip()
    if jp:
        cards_propias.borrar(brain.jap_memory, kind, jp)
        flash("✅ Card eliminada", "success")
    return redirect(url_for({"vocabulario": "japones_vocabulario", "gramatica": "japones_gramatica",
                             "kanji": "japones_kanjis"}[kind]))


@app.route("/japones/card/<kind>/guardar", methods=["POST"])
@login_requerido
def japones_card_guardar(kind):
    """Alta (nuevo=1) o edición de una card de vocabulario, gramática o kanji."""
    if kind not in cards_propias.CAMPOS:
        abort(404)
    error = cards_propias.guardar(brain.jap_memory, kind, request.form)
    flash(f"❌ {error}" if error else "✅ Card guardada", "error" if error else "success")
    volver = request.form.get("volver", "")      # p. ej. el cuaderno: solo rutas propias de japonés
    if volver.startswith("/japones/") and "\\" not in volver:
        return redirect(volver)
    destino = {"vocabulario": "japones_vocabulario", "gramatica": "japones_gramatica",
               "kanji": "japones_kanjis"}[kind]
    return redirect(url_for(destino))


def _pagina_o_404(pagina_id):
    p = cuaderno.obtener(brain.jap_memory, pagina_id)
    if not p:
        abort(404)
    return p


@app.route("/japones/cuaderno")
@login_requerido
def japones_cuaderno():
    """Lista de páginas escritas a mano, con su miniatura."""
    return render_template("japones_cuaderno.html", paginas=cuaderno.listar(brain.jap_memory))


@app.route("/japones/cuaderno/nueva")
@login_requerido
def japones_cuaderno_nueva():
    """Crea una página en blanco y abre su editor. Con ?kind=&jp= nace ya ligada a esa card."""
    kind, jp = request.args.get("kind", ""), request.args.get("jp", "").strip()
    pid = cuaderno.crear(brain.jap_memory, jp[:80])
    if kind and jp:
        cuaderno.vincular(brain.jap_memory, pid, kind, jp)
    return redirect(url_for("japones_cuaderno_pagina", pagina_id=pid))


@app.route("/japones/cuaderno/<int:pagina_id>")
@login_requerido
def japones_cuaderno_pagina(pagina_id):
    return render_template("japones_cuaderno_pagina.html", pagina=_pagina_o_404(pagina_id),
                           tarjetas=cuaderno.tarjetas_de(brain.jap_memory, pagina_id))


@app.route("/japones/cuaderno/<int:pagina_id>/guardar", methods=["POST"])
@login_requerido
def japones_cuaderno_guardar(pagina_id):
    """Autoguardado del editor: JSON {titulo, fondo, trazos, miniatura}."""
    d = request.get_json(silent=True) or {}
    ok = cuaderno.guardar(brain.jap_memory, pagina_id, d.get("titulo"), d.get("fondo"),
                          d.get("trazos"), d.get("miniatura"))
    return jsonify({"ok": ok}), (200 if ok else 400)


@app.route("/japones/cuaderno/<int:pagina_id>/borrar", methods=["POST"])
@login_requerido
def japones_cuaderno_borrar(pagina_id):
    cuaderno.borrar(brain.jap_memory, pagina_id)
    flash("✅ Página eliminada", "success")
    return redirect(url_for("japones_cuaderno"))


@app.route("/japones/cuaderno/<int:pagina_id>/vincular", methods=["POST"])
@login_requerido
def japones_cuaderno_vincular(pagina_id):
    d = request.get_json(silent=True) or {}
    ok = cuaderno.vincular(brain.jap_memory, pagina_id, d.get("kind"), d.get("jp"))
    return jsonify({"ok": ok}), (200 if ok else 400)


@app.route("/japones/cuaderno/<int:pagina_id>/desvincular", methods=["POST"])
@login_requerido
def japones_cuaderno_desvincular(pagina_id):
    d = request.get_json(silent=True) or {}
    cuaderno.desvincular(brain.jap_memory, pagina_id, d.get("kind"), d.get("jp"))
    return jsonify({"ok": True})


@app.route("/japones/cuaderno/buscar")
@login_requerido
def japones_cuaderno_buscar():
    return jsonify(cuaderno.buscar_cartas(brain.jap_memory, request.args.get("q", "")))


@app.route("/japones/cuaderno/de")
@login_requerido
def japones_cuaderno_de():
    """Páginas ligadas a una card (para el pop-up de vocabulario/gramática)."""
    return jsonify(cuaderno.paginas_de(brain.jap_memory, request.args.get("kind", ""),
                                       request.args.get("jp", "")))


@app.route("/japones/kanjis")
@login_requerido
def japones_kanjis():
    selected = request.args.get("kanji", "").strip()
    mnemos_laura = brain.jap_memory.get_mnemos()
    dominados = brain.jap_memory.dominados("kanji")
    kanjis = []
    categorias = []
    for item in KANJI_N5:
        cat_id = item.get("categoria", "")
        if cat_id and not any(c["id"] == cat_id for c in categorias):
            categorias.append({
                "id": cat_id,
                "nombre": item.get("categoria_nombre", cat_id).split("—")[-1].strip(),
                "viaje": cat_id.startswith("viaje_"),
            })
        kanjis.append({
            "kanji": item.get("jp", ""),
            "dominado": item.get("jp", "") in dominados,
            "meaning": item.get("meaning", ""),
            "reading": item.get("reading", "") or item.get("kun", "") or item.get("on", ""),
            "reading_card": item.get("reading_card", ""),
            "on": item.get("on", ""),
            "kun": item.get("kun", ""),
            "trazos": item.get("trazos", ""),
            "radical": item.get("radical", ""),
            "literal": item.get("literal", ""),
            "ejemplo": item.get("ejemplo", ""),
            "mnemo": mnemos_laura.get(item.get("jp", "")) or item.get("mnemo", ""),
            "mnemo_default": item.get("mnemo", ""),
            "mnemo_propia": item.get("jp", "") in mnemos_laura,
            "uso": item.get("uso", ""),
            "vocab_ejemplo": item.get("vocab_ejemplo", ""),
            "categoria": cat_id,
        })
    for c in categorias:
        suyos = [k for k in kanjis if k["categoria"] == c["id"]]
        c["total"] = len(suyos)
        c["hechos"] = sum(1 for k in suyos if k["dominado"])
    n5 = [k for k in kanjis if not k["categoria"].startswith("viaje_")]
    viaje = [k for k in kanjis if k["categoria"].startswith("viaje_")]
    totales = {"n5": len(n5), "n5_dom": sum(k["dominado"] for k in n5),
               "viaje": len(viaje), "viaje_dom": sum(k["dominado"] for k in viaje)}
    total_dom = sum(1 for k in kanjis if k["dominado"])
    if selected:
        selected_item = next((k for k in kanjis if k["kanji"] == selected), kanjis[0] if kanjis else None)
    else:
        selected_item = kanjis[0] if kanjis else None
    paginas = cuaderno.paginas_de(brain.jap_memory, "kanji", selected_item["kanji"]) if selected_item else []
    return render_template("japones_kanjis.html", kanjis=kanjis,
                           categorias=categorias, selected=selected_item, paginas=paginas,
                           total_dom=total_dom, totales=totales)


_TEMARIO_TITULOS = {"vocabulario": "Vocabulario N5", "gramatica": "Gramática N5"}
_TEMARIO_EXTRA = {"vocabulario": "Vocabulario extra (sesiones)",
                  "gramatica": "Gramática extra (sesiones)"}


_AUDIO_JP_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                             "static", "audio", "jp")


def _audio_clave(texto: str) -> str:
    return hashlib.md5((texto or "").strip().encode("utf-8")).hexdigest()


@app.template_global()
def audio_url(texto: str) -> str:
    """Ruta web del mp3 pregrabado de `texto` (japonés), o '' si no existe.
    Los mp3 los genera scripts/generar_audio.py con esta misma clave y se
    commitean; el kiosko debe sonar offline tras un git pull."""
    if not (texto or "").strip():
        return ""
    nombre = _audio_clave(texto) + ".mp3"
    if os.path.exists(os.path.join(_AUDIO_JP_DIR, nombre)):
        return "/static/audio/jp/" + nombre
    return ""


def _temario_unidades(kind):
    """Unidades del temario para `kind` ('vocabulario' | 'gramatica') + una fila
    'extra' con lo que Laura haya metido en sesiones y no esté en el temario.
    Cada ítem trae su estado ('aprendida' | 'en_curso' | 'nueva') y cada unidad
    su progreso."""
    db_rows = (brain.jap_memory.gram_rows() if kind == "gramatica"
               else brain.jap_memory.vocab_rows())

    # Estado del ítem: fuente única en JapaneseMemory.estado_item (Fase 07). La
    # página conserva su vocabulario propio ('aprendida'/'en_curso'/'nueva').
    _MAP = {"sabido": "aprendida", "en_progreso": "en_curso", "nuevo": "nueva"}
    _jps = {str(e.get("jp") or "").strip()
            for u in CURRICULUM for e in u.get("items", [])
            if e.get("kind") == kind and str(e.get("jp") or "").strip()}
    _jps |= set(db_rows)
    _estados = brain.jap_memory.estado_items_bulk((jp, kind) for jp in _jps)
    _norm = "gramatica" if kind == "gramatica" else "vocabulario"

    def estado(jp):
        return _MAP[_estados.get((jp, _norm), "nuevo")]

    # El temario es exactamente el N5 (Fase 04): se renderiza tal cual sale de
    # CURRICULUM, sin selector de nivel ni arrastre N5→N4→N3.
    unidades, vistos = [], set()
    for u in CURRICULUM:
        items = []
        for e in u.get("items", []):
            # los kanji entran como kind 'vocabulario' pero tienen su propia página
            if e.get("kind") != kind or (kind == "vocabulario" and e.get("tipo") == "kanji"):
                continue
            jp = str(e.get("jp") or "").strip()
            if not jp or jp in vistos:
                continue
            vistos.add(jp)
            reading = (e.get("reading") or "").strip()
            items.append({
                "jp": jp,
                "reading": reading if reading and reading != jp else "",
                "romaji": romaji(reading or jp),
                "meaning": (e.get("meaning") or "").strip(),
                "tipo": (e.get("tipo") or "").strip(),
                "ejemplo": (e.get("ejemplo") or "").strip(),
                "literal": (e.get("literal") or "").strip(),
                "uso": (e.get("uso") or "").strip(),
                "estado": estado(jp),
            })
        if items:
            unidades.append({"id": u["id"], "nombre": u.get("nombre", "N5"),
                             "items": items})

    _mean_key = "description" if kind == "gramatica" else "meaning"
    _ov = cards_propias.todas(brain.jap_memory, kind)
    extra = [{
        "jp": jp,
        "reading": _ov.get(jp, {}).get("reading", ""),
        "romaji": romaji(_ov.get(jp, {}).get("reading") or jp),
        "meaning": (r[_mean_key] or "").strip(),
        "tipo": _ov.get(jp, {}).get("tipo") or ("" if kind == "gramatica" else (r["type"] or "").strip()),
        "ejemplo": _ov.get(jp, {}).get("ejemplo", ""),
        "literal": _ov.get(jp, {}).get("literal", ""),
        "uso": _ov.get(jp, {}).get("uso", ""),
        "estado": estado(jp),
    } for jp, r in db_rows.items()
        if jp not in vistos and (kind == "gramatica" or r["type"] != "kanji")]
    if extra:
        unidades.append({"id": "_extra", "nombre": _TEMARIO_EXTRA[kind],
                         "items": extra})

    for u in unidades:
        u["total"] = len(u["items"])
        u["hechas"] = sum(1 for it in u["items"] if it["estado"] == "aprendida")
        u["pct"] = round(u["hechas"] * 100 / u["total"]) if u["total"] else 0
    return unidades


def _render_temario(kind):
    return render_template("japones_temario.html", kind=kind,
                           titulo=_TEMARIO_TITULOS[kind],
                           unidades=_temario_unidades(kind))


def _completar_item(kind, jp):
    e = next((it for u in CURRICULUM for it in u.get("items", [])
              if it.get("kind") == kind and str(it.get("jp") or "").strip() == jp), {}) or {}
    brain.jap_memory.marcar_completo(
        jp, kind,
        reading=(e.get("reading") or "").strip() or jp,
        meaning=(e.get("meaning") or "").strip(),
        tipo=(e.get("tipo") or "").strip() or kind,
    )


def _completar_unidad(kind, uid):
    curr = {str(e.get("jp") or "").strip()
            for u in CURRICULUM for e in u.get("items", []) if e.get("kind") == kind}
    if uid == "_extra":
        rows = brain.jap_memory.gram_rows() if kind == "gramatica" else brain.jap_memory.vocab_rows()
        objetivo = [(jp, {}) for jp in rows if jp not in curr]
    else:
        u = next((x for x in CURRICULUM if x["id"] == uid), None)
        if not u:
            return 0
        objetivo = [(str(e.get("jp") or "").strip(), e) for e in u.get("items", [])
                    if e.get("kind") == kind and str(e.get("jp") or "").strip()]
    for jp, e in objetivo:
        brain.jap_memory.marcar_completo(
            jp, kind,
            reading=(e.get("reading") or "").strip() or jp,
            meaning=(e.get("meaning") or "").strip(),
            tipo=(e.get("tipo") or "").strip() or kind,
        )
    return len(objetivo)


@app.route("/japones/vocabulario")
@login_requerido
def japones_vocabulario():
    return _render_temario("vocabulario")


@app.route("/japones/gramatica")
@login_requerido
def japones_gramatica():
    return _render_temario("gramatica")


def _vocab_items_unidad(uid):
    """(nombre, [ítems]) de vocabulario (no kanji) del temario. `uid` vacío o 'all'
    -> todas las unidades (nombre ""); si no -> esa unidad por su `id`, nombre None
    si no existe. Cada ítem: jp/reading/meaning/ejemplo."""
    uid = (uid or "").strip()
    if uid in ("", "all"):
        fuentes, nombre = CURRICULUM, ""
    else:
        u = next((x for x in CURRICULUM if x.get("id") == uid), None)
        if not u:
            return None, []
        fuentes, nombre = [u], u.get("nombre", "N5")
    items, vistos = [], set()
    for u in fuentes:
        for e in u.get("items", []):
            if e.get("kind") != "vocabulario" or e.get("tipo") == "kanji":
                continue
            jp = str(e.get("jp") or "").strip()
            if not jp or jp in vistos:
                continue
            vistos.add(jp)
            items.append({
                "jp": jp,
                "reading": (e.get("reading") or "").strip(),
                "meaning": (e.get("meaning") or "").strip(),
                "ejemplo": (e.get("ejemplo") or "").strip(),
            })
    return nombre, items


@app.route("/japones/vocabulario/practicar", methods=["GET", "POST"])
@login_requerido
def japones_vocabulario_practicar():
    """Práctica SRS de vocabulario por lección (Fase 12). Calcada de
    /japones/kanjis/practicar: autocalificación -> review(id, q, 'vocabulario'),
    siguiente ítem por get_due_items(kind='vocabulario') filtrado a la unidad."""
    uid = (request.values.get("unidad") or "").strip()
    escribir = request.values.get("escribir") == "1"  # fuerza ES→JP + lienzo
    nombre, items = _vocab_items_unidad(uid)
    if nombre is None:
        return redirect(url_for("japones_vocabulario"))
    por_jp = {it["jp"]: it for it in items}

    if request.method == "POST":
        jp = (request.form.get("word") or "").strip()
        try:
            quality = int(request.form.get("quality", 3))
        except ValueError:
            quality = 3
        quality = max(0, min(5, quality))
        it = por_jp.get(jp)
        if it:
            item_id = brain.jap_memory.get_item_id(jp, "vocabulario")
            if item_id is None:
                brain.jap_memory.add_item(
                    "vocabulario", jp,
                    reading=it["reading"], meaning=it["meaning"], tipo="vocabulario",
                )
                item_id = brain.jap_memory.get_item_id(jp, "vocabulario")
            if item_id is not None:
                brain.jap_memory.review(item_id, quality, "vocabulario")
                _yenes_practica(quality)  # yenes para Kaito según la nota
        return redirect(url_for("japones_vocabulario_practicar", unidad=uid,
                                escribir=1 if escribir else None))

    # GET: siguiente ítem de la unidad — vencidos primero, luego nunca practicado
    due = [d for d in brain.jap_memory.get_due_items(limit=500, kind="vocabulario")
           if d["jp"] in por_jp]
    rows = brain.jap_memory.vocab_rows()
    nuevos = [jp for jp in por_jp
              if jp not in rows or (rows[jp].get("reps") or 0) == 0]

    if due:
        jp, reps = due[0]["jp"], (due[0].get("reps") or 0)
    elif nuevos:
        jp, reps = random.choice(nuevos), 0
    else:
        return render_template("japones_vocab_practica.html", unidad=uid,
                               unidad_nombre=nombre, pendientes=0,
                               al_dia=True, v=None, escribir=escribir)

    it = por_jp[jp]
    # Alterna el sentido de forma estable por paridad de reps: par -> ES→JP
    # (muestra el significado, pide el japonés), impar -> JP→ES.
    sentido = "es_jp" if escribir or reps % 2 == 0 else "jp_es"
    reading = it["reading"] if it["reading"] and it["reading"] != jp else ""
    v = {
        "jp": jp,
        "reading": reading,
        "meaning": it["meaning"],
        "ejemplo": it["ejemplo"],
        "sentido": sentido,
        "pregunta": it["meaning"] if sentido == "es_jp" else jp,
        "respuesta": jp if sentido == "es_jp" else it["meaning"],
    }
    return render_template("japones_vocab_practica.html", unidad=uid,
                           unidad_nombre=nombre, pendientes=len(due),
                           al_dia=False, v=v, escribir=escribir)


_GRAM_TILDE = "〜～"  # 〜 ～ : marcan "se engancha a una raíz", no forman parte del hueco


def _gram_items_unidad(uid):
    """(nombre, [ítems]) de gramática del temario. `uid` vacío o 'all' -> todas las
    unidades (nombre ""); si no -> esa unidad por su `id`, nombre None si no existe.
    Cada ítem: jp/meaning/ejemplo/literal/uso."""
    uid = (uid or "").strip()
    if uid in ("", "all"):
        fuentes, nombre = CURRICULUM, ""
    else:
        u = next((x for x in CURRICULUM if x.get("id") == uid), None)
        if not u:
            return None, []
        fuentes, nombre = [u], u.get("nombre", "N5")
    items, vistos = [], set()
    for u in fuentes:
        for e in u.get("items", []):
            if e.get("kind") != "gramatica":
                continue
            jp = str(e.get("jp") or "").strip()
            if not jp or jp in vistos:
                continue
            vistos.add(jp)
            items.append({
                "jp": jp,
                "meaning": (e.get("meaning") or "").strip(),
                "ejemplo": (e.get("ejemplo") or "").strip(),
                "literal": (e.get("literal") or "").strip(),
                "uso": (e.get("uso") or "").strip(),
            })
    return nombre, items


def _gram_ejercicio(it):
    """Ejercicio de hueco a partir del `ejemplo`. Si el patrón (sin la tilde ～)
    aparece literal y entero en la frase, se tapa con ＿＿＿ y la respuesta es ese
    fragmento. Si no encaja limpiamente (patrón con hueco interno, forma que no
    figura tal cual), se muestra `meaning` + `literal` y se pide el patrón `jp`."""
    jp, ej = it["jp"], it["ejemplo"]
    core = jp.strip(_GRAM_TILDE)
    if core and ej and not any(t in core for t in _GRAM_TILDE) and core in ej:
        return {"modo": "hueco", "pregunta": ej.replace(core, "＿＿＿", 1),
                "respuesta": core, "patron": jp}
    return {"modo": "patron",
            "pregunta": it["meaning"] + (" — " + it["literal"] if it["literal"] else ""),
            "respuesta": jp, "patron": jp}


@app.route("/japones/gramatica/practicar", methods=["GET", "POST"])
@login_requerido
def japones_gramatica_practicar():
    """Práctica SRS de gramática por lección (Fase 13). Gemela de
    /japones/vocabulario/practicar: autocalificación -> review(id, q, 'gramatica'),
    siguiente ítem por get_due_items(kind='gramatica') filtrado a la unidad. El
    ejercicio es la frase-ejemplo con el patrón tapado (hueco)."""
    uid = (request.values.get("unidad") or "").strip()
    nombre, items = _gram_items_unidad(uid)
    if nombre is None:
        return redirect(url_for("japones_gramatica"))
    por_jp = {it["jp"]: it for it in items}

    if request.method == "POST":
        jp = (request.form.get("word") or "").strip()
        try:
            quality = int(request.form.get("quality", 3))
        except ValueError:
            quality = 3
        quality = max(0, min(5, quality))
        it = por_jp.get(jp)
        if it:
            item_id = brain.jap_memory.get_item_id(jp, "gramatica")
            if item_id is None:
                brain.jap_memory.add_item("gramatica", jp, meaning=it["meaning"])
                item_id = brain.jap_memory.get_item_id(jp, "gramatica")
            if item_id is not None:
                brain.jap_memory.review(item_id, quality, "gramatica")
                _yenes_practica(quality)
        return redirect(url_for("japones_gramatica_practicar", unidad=uid))

    # GET: siguiente ítem de la unidad — vencidos primero, luego nunca practicado
    due = [d for d in brain.jap_memory.get_due_items(limit=500, kind="gramatica")
           if d["jp"] in por_jp]
    rows = brain.jap_memory.gram_rows()
    nuevos = [jp for jp in por_jp
              if jp not in rows or (rows[jp].get("reps") or 0) == 0]

    if due:
        jp = due[0]["jp"]
    elif nuevos:
        jp = random.choice(nuevos)
    else:
        return render_template("japones_gram_practica.html", unidad=uid,
                               unidad_nombre=nombre, pendientes=0,
                               al_dia=True, v=None)

    it = por_jp[jp]
    ej = _gram_ejercicio(it)
    v = {
        "jp": jp,
        "meaning": it["meaning"],
        "literal": it["literal"],
        "uso": it["uso"],
        "ejemplo": it["ejemplo"],
        "modo": ej["modo"],
        "pregunta": ej["pregunta"],
        "respuesta": ej["respuesta"],
        "patron": ej["patron"],
    }
    return render_template("japones_gram_practica.html", unidad=uid,
                           unidad_nombre=nombre, pendientes=len(due),
                           al_dia=False, v=v)


@app.route("/japones/boletin")
@login_requerido
def japones_boletin():
    # Boletín can-do (Fase 11). Contexto en JapaneseMemory.boletin.
    return render_template("japones_boletin.html", **brain.jap_memory.boletin())


@app.route("/japones/boletin/can-do/<can_do_id>/toggle", methods=["POST"])
@login_requerido
def japones_boletin_can_do_toggle(can_do_id):
    brain.jap_memory.toggle_can_do(can_do_id)
    return redirect(url_for("japones_boletin"))


@app.route("/japones/vocabulario/completar", methods=["POST"])
@login_requerido
def japones_vocabulario_completar():
    jp = (request.form.get("word") or "").strip()
    if jp:
        _completar_item("vocabulario", jp)
    return redirect(url_for("japones_vocabulario"))


@app.route("/japones/gramatica/completar", methods=["POST"])
@login_requerido
def japones_gramatica_completar():
    jp = (request.form.get("word") or "").strip()
    if jp:
        _completar_item("gramatica", jp)
    return redirect(url_for("japones_gramatica"))


@app.route("/japones/vocabulario/completar-unidad", methods=["POST"])
@login_requerido
def japones_vocabulario_completar_unidad():
    n = _completar_unidad("vocabulario", (request.form.get("unidad") or "").strip())
    flash(f"✅ Unidad marcada como dominada ({n} palabras)", "success")
    return redirect(url_for("japones_vocabulario"))


@app.route("/japones/gramatica/completar-unidad", methods=["POST"])
@login_requerido
def japones_gramatica_completar_unidad():
    n = _completar_unidad("gramatica", (request.form.get("unidad") or "").strip())
    flash(f"✅ Unidad marcada como dominada ({n} puntos)", "success")
    return redirect(url_for("japones_gramatica"))


def _es_viaje(k):
    return k.get("categoria", "").startswith("viaje_")


def _kanjis_de(cat):
    """Kanji de un filtro: '' / 'all' = los del N5 (el extra de viaje va aparte),
    'viaje' = todo el extra de viaje, otro = esa categoría."""
    if cat in ("", "all"):
        return [k for k in KANJI_N5 if not _es_viaje(k)]
    if cat == "viaje":
        return [k for k in KANJI_N5 if _es_viaje(k)]
    return [k for k in KANJI_N5 if k.get("categoria") == cat]


@app.route("/japones/kanjis/practicar", methods=["GET", "POST"])
@login_requerido
def japones_kanjis_practicar():
    """Práctica SRS de kanji, opcionalmente acotada a una categoría (?categoria=).
    Gemela de /japones/vocabulario/practicar (que filtra por unidad): sin categoría
    (o 'all') practica todo el N5, como antes."""
    cat = (request.values.get("categoria") or "").strip()
    pool = _kanjis_de(cat)
    if not pool:
        return redirect(url_for("japones_kanjis"))
    jps_pool = {k.get("jp") for k in pool}
    if cat in ("", "all"):
        cat_nombre = "N5"
    elif cat == "viaje":
        cat_nombre = "Extra para el viaje"
    else:
        cat_nombre = (("Viaje · " if cat.startswith("viaje_") else "N5 · ")
                      + pool[0].get("categoria_nombre", cat).split("—")[-1].strip())

    if request.method == "POST":
        kanji = (request.form.get("kanji") or "").strip()
        try:
            quality = int(request.form.get("quality", 2))
        except ValueError:
            quality = 2
        quality = max(0, min(5, quality))
        item = next((k for k in pool if k.get("jp") == kanji), None)
        if item:
            item_id = brain.jap_memory.get_item_id(kanji, "kanji")
            if item_id is None:
                brain.jap_memory.add_item(
                    "kanji", kanji,
                    reading=(item.get("reading") or item.get("kun") or item.get("on") or "").strip(),
                    meaning=(item.get("meaning") or "").strip(),
                    tipo="kanji",
                )
                item_id = brain.jap_memory.get_item_id(kanji, "kanji")
            if item_id is not None:
                brain.jap_memory.review(item_id, quality, "kanji")
                _yenes_practica(quality)
        return redirect(url_for("japones_kanjis_practicar", categoria=cat or None))

    # GET: siguiente kanji por SRS (vencidos primero, luego nunca practicados)
    due = [d["jp"] for d in brain.jap_memory.get_due_items(limit=500, kind="kanji")
           if d["jp"] in jps_pool]
    practicados = brain.jap_memory.get_practiced_set("kanji")
    nuevos = [k["jp"] for k in pool if k.get("jp") not in practicados]

    if due:
        jp = due[0]
    elif nuevos:
        jp = random.choice(nuevos)
    else:
        return render_template("japones_kanji_practica.html", k=None,
                               categoria=cat, categoria_nombre=cat_nombre,
                               pendientes=0, al_dia=True)

    item = next(k for k in pool if k.get("jp") == jp)
    k = dict(item)
    k["mnemo"] = brain.jap_memory.get_mnemos().get(jp) or item.get("mnemo", "")
    return render_template("japones_kanji_practica.html", k=k,
                           categoria=cat, categoria_nombre=cat_nombre,
                           pendientes=len(due) + len(nuevos), al_dia=False)


@app.route("/japones/kanjis/mnemo", methods=["POST"])
@login_requerido
def japones_kanjis_mnemo():
    kanji = (request.form.get("kanji") or "").strip()
    texto = request.form.get("mnemo") or ""
    if not kanji or not any(k.get("jp") == kanji for k in KANJI_N5):
        flash("❌ Ese kanji no existe en el proyecto", "error")
        return redirect(url_for("japones_kanjis"))
    brain.jap_memory.set_mnemo(kanji, texto)
    # sin flash ni ?kanji=: no queremos popup de confirmación al volver
    return redirect(url_for("japones_kanjis"))


@app.route("/japones/kanjis/completar", methods=["POST"])
@login_requerido
def japones_kanjis_completar():
    kanji = (request.form.get("kanji") or "").strip()
    item = next((k for k in KANJI_N5 if k.get("jp") == kanji), None)
    if not item:
        flash("❌ Ese kanji no existe en el proyecto", "error")
        return redirect(url_for("japones_kanjis"))
    brain.jap_memory.marcar_completo(
        kanji, "kanji",
        reading=(item.get("reading") or item.get("kun") or item.get("on") or "").strip(),
        meaning=(item.get("meaning") or "").strip(),
        tipo="kanji",
    )
    return redirect(url_for("japones_kanjis"))


@app.route("/japones/kanjis/completar-categoria", methods=["POST"])
@login_requerido
def japones_kanjis_completar_categoria():
    cat = (request.form.get("categoria") or "").strip()
    objetivo = _kanjis_de(cat)
    for item in objetivo:
        brain.jap_memory.marcar_completo(
            item["jp"], "kanji",
            reading=(item.get("reading") or item.get("kun") or item.get("on") or "").strip(),
            meaning=(item.get("meaning") or "").strip(),
            tipo="kanji",
        )
    flash(f"✅ {len(objetivo)} kanji marcados como dominados", "success")
    return redirect(url_for("japones_kanjis"))


# ── Vocabulario / kanji / gramática: alta y mantenimiento manual desde el panel ─
#
# 5 operaciones × 3 tipos. El SQL vive una sola vez en core/japanese_items.py;
# aquí se registran las 15 URLs (sin cambio de ruta) y cada vista solo hace
# flash + redirect. Rutas: /japones/<tipo>/{añadir,borrar/<id>,borrar-todo,
# resetear-srs/<id>,marcar-aprendido/<id>}, tipo ∈ vocabulario|kanji|gramatica.

_ITEM_MSGS = {
    "vocabulario": {
        "add_ok": "✅ '{jp}' añadido al vocabulario",
        "add_err": "❌ La palabra en japonés y el significado son obligatorios",
        "del": "✅ Palabra borrada",
        "del_all": "✅ Todo el vocabulario borrado",
        "reset": "✅ SRS reseteado",
        "master": "✅ Marcada como dominada",
    },
    "kanji": {
        "add_ok": "✅ '{jp}' añadido a kanjis",
        "add_err": "❌ El kanji y su significado son obligatorios",
        "del": "✅ Kanji borrado",
        "del_all": "✅ Todos los kanjis borrados",
        "reset": "✅ SRS de kanji reseteado",
        "master": "✅ Kanji marcado como dominado",
    },
    "gramatica": {
        "add_ok": "✅ '{jp}' añadido a gramática",
        "add_err": "❌ El punto gramatical y la descripción son obligatorios",
        "del": "✅ Punto gramatical borrado",
        "del_all": "✅ Toda la gramática borrada",
        "reset": "✅ SRS de gramática reseteado",
        "master": "✅ Marcada como dominada",
    },
}


def _wire_item_routes(kind):
    msgs = _ITEM_MSGS[kind]

    @login_requerido
    def añadir():
        jp = request.form.get("jp", "").strip()
        es = request.form.get("es", "").strip()
        if japanese_items.añadir(brain.jap_memory, kind, jp, es):
            flash(msgs["add_ok"].format(jp=jp), "success")
        else:
            flash(msgs["add_err"], "error")
        return redirect(url_for("japones"))

    @login_requerido
    def borrar(item_id):
        japanese_items.borrar(brain.jap_memory, kind, item_id)
        flash(msgs["del"], "success")
        return redirect(url_for("japones"))

    @login_requerido
    def borrar_todo():
        japanese_items.borrar_todo(brain.jap_memory, kind)
        flash(msgs["del_all"], "success")
        return redirect(url_for("japones"))

    @login_requerido
    def resetear_srs(item_id):
        japanese_items.resetear_srs(brain.jap_memory, kind, item_id)
        flash(msgs["reset"], "success")
        return redirect(url_for("japones"))

    @login_requerido
    def marcar_aprendido(item_id):
        japanese_items.marcar_aprendido(brain.jap_memory, kind, item_id)
        flash(msgs["master"], "success")
        return redirect(url_for("japones"))

    base = f"/japones/{kind}"
    app.add_url_rule(f"{base}/añadir", f"japones_item_{kind}_add",
                     añadir, methods=["POST"])
    app.add_url_rule(f"{base}/borrar/<int:item_id>", f"japones_item_{kind}_del",
                     borrar, methods=["POST"])
    app.add_url_rule(f"{base}/borrar-todo", f"japones_item_{kind}_del_all",
                     borrar_todo, methods=["POST"])
    app.add_url_rule(f"{base}/resetear-srs/<int:item_id>",
                     f"japones_item_{kind}_reset", resetear_srs, methods=["POST"])
    app.add_url_rule(f"{base}/marcar-aprendido/<int:item_id>",
                     f"japones_item_{kind}_master", marcar_aprendido,
                     methods=["POST"])


for _k in japanese_items.KINDS:
    _wire_item_routes(_k)

@app.route("/japones/sesiones/borrar/<int:sesion_id>", methods=["POST"])
@login_requerido
def japones_sesion_borrar(sesion_id):
    db = brain.jap_memory._conectar()
    db.execute("DELETE FROM japanese_sessions WHERE id = ?", (sesion_id,))
    db.commit()
    db.close()
    flash("✅ Sesión borrada", "success")
    return redirect(url_for("japones"))

@app.route("/japones/sesiones/borrar-todo", methods=["POST"])
@login_requerido
def japones_sesiones_borrar_todo():
    db = brain.jap_memory._conectar()
    db.execute("DELETE FROM japanese_sessions")
    db.commit()
    db.close()
    flash("✅ Todas las sesiones de japonés borradas", "success")
    return redirect(url_for("japones"))

# ── ADMIN – rutas viejas de japonés (redirigen al panel nuevo) ────────────────

@app.route("/admin/japones/añadir", methods=["POST"])
@login_requerido
def admin_japones_añadir():
    return redirect(url_for("japones"))

@app.route("/admin/japones/borrar/<int:item_id>", methods=["POST"])
@login_requerido
def admin_japones_borrar(item_id):
    return redirect(url_for("japones"))

@app.route("/admin/japones/borrar-todo", methods=["POST"])
@login_requerido
def admin_japones_borrar_todo():
    return redirect(url_for("japones"))

@app.route("/admin/recordatorios/borrar/<int:rem_id>", methods=["POST"])
@login_requerido
def admin_rem_borrar(rem_id):
    db = brain.reminder._conectar()
    db.execute("DELETE FROM reminders WHERE id = ?", (rem_id,))
    db.commit()
    db.close()
    flash("✅ Recordatorio borrado", "success")
    return redirect(url_for("admin"))

@app.route("/admin/recordatorios/borrar-todo", methods=["POST"])
@login_requerido
def admin_rem_borrar_todo():
    db = brain.reminder._conectar()
    db.execute("DELETE FROM reminders")
    db.commit()
    db.close()
    flash("✅ Todos los recordatorios borrados", "success")
    return redirect(url_for("admin"))

@app.route("/admin/alarmas/borrar/<int:alarma_id>", methods=["POST"])
@login_requerido
def admin_alarma_borrar(alarma_id):
    alarma = next((a for a in brain.alarm.alarmas if a["id"] == alarma_id), None)
    if not alarma:
        flash("❌ Alarma no encontrada", "error")
        return redirect(url_for("admin"))
    if alarma.get("timer"):
        alarma["timer"].cancel()
    brain.alarm.alarmas.remove(alarma)
    brain.alarm._emitir_estado()
    flash("✅ Alarma borrada", "success")
    return redirect(url_for("admin"))

@app.route("/admin/alarmas/borrar-todo", methods=["POST"])
@login_requerido
def admin_alarma_borrar_todo():
    for a in list(brain.alarm.alarmas):
        if a.get("timer"):
            a["timer"].cancel()
    brain.alarm.alarmas.clear()
    brain.alarm._emitir_estado()
    flash("✅ Todas las alarmas borradas", "success")
    return redirect(url_for("admin"))

_apagado = False


def _apagar():
    """Cierre ordenado: vuelca a la BD la sesión sensei en curso (SRS + resumen)
    y cierra la sesión general. Idempotente."""
    global _apagado
    if _apagado:
        return
    _apagado = True
    try:
        if brain.profesor.esta_activo():
            print("🎌 Cerrando la sesión de sensei antes de salir…")
            brain.profesor.salir()
        else:
            brain.profesor.cerrar_sesion_y_extraer()  # por si quedó abierta sin 'activo'
    except Exception as e:
        print(f"⚠️ Error cerrando la sesión de sensei: {e}")
    try:
        brain.cerrar_sesion()
    except Exception as e:
        print(f"⚠️ Error cerrando la sesión general: {e}")


def _on_sigterm(signum, frame):
    # systemd/kill mandan SIGTERM: lo convertimos en salida limpia para que corra _apagar.
    raise SystemExit(0)


atexit.register(_apagar)
signal.signal(signal.SIGTERM, _on_sigterm)


# Música de carga (deploy/kaito-arranque.service): cuando la cara del robot ya pinta baila y la
# música se apaga con un fundido (FADE de scripts/musica_arranque.py). Si no suena, nada.
_baile_lanzado = False


@socketio.on("cara_lista")
def _al_estar_la_cara():
    # Solo la pantalla del robot: un panel abierto en el móvil se conecta antes y se llevaba el baile
    global _baile_lanzado
    if _baile_lanzado or not _solo_local():
        return
    try:
        if subprocess.run(["pkill", "-0", "-f", "musica_arranque.py"], check=False).returncode:
            return  # no suena
    except OSError:  # sin pkill (Windows de desarrollo)
        return
    _baile_lanzado = True

    def _baila_y_apaga():
        socketio.emit("gesto", {"gesto": "bailar"})
        _musica_de_carga("-USR1")  # empieza el fundido a la vez que el baile
        # La voz se prepara ya y suena justo cuando la música acaba (FADE de
        # musica_arranque.py: 5 s); entonces la cara pone ojos de estrellitas.
        # Pregrabado (sin internet) y con el volumen de Ajustes guardado antes de apagar.
        hola = os.path.join(app.static_folder, "audio", "hola_laura.wav")
        print("👋 Saludo de arranque: Hola Laura")
        fin = time.monotonic() + 5.1  # el fundido dura 5 s; 0,1 s de margen para que suelte el altavoz
        threading.Thread(target=lambda: tts.decir_grabado(hola, no_antes_de=fin),
                         daemon=True).start()
        socketio.sleep(5.1)
        # Las estrellitas duran lo que la voz y medio segundo más
        socketio.emit("gesto", {"gesto": "estrellitas",
                                "dur": int((sf.info(hola).duration + 0.5) * 1000)})

    socketio.start_background_task(_baila_y_apaga)


if __name__ == "__main__":
    print("🤖 Kaitosan arrancando...")
    voice_listener.iniciar()
    _aplicar_silencio()
    threading.Thread(target=_vigilar_silencio, daemon=True).start()
    PowerButton(on_short_press=voice_listener.on_boton, on_press=voice_listener.boton_pulsado,
                on_release=voice_listener.boton_soltado)
    state.cambiar("idle")
    try:
        # allow_unsafe_werkzeug: bajo systemd no hay TTY y Flask-SocketIO se niega
        # a usar el servidor Werkzeug sin este flag (a mano sí arranca). Kaito es
        # un aparato de un solo usuario en la LAN, el server de Werkzeug basta.
        # FLASK_DEBUG controla el modo debug del servidor (por defecto activado).
        _debug = os.getenv("FLASK_DEBUG", "true").strip().lower() in ("1", "true", "yes", "on")
        socketio.run(app, host="0.0.0.0", port=5000, debug=_debug,
                     use_reloader=False, allow_unsafe_werkzeug=True)
    except (KeyboardInterrupt, SystemExit):
        pass
    finally:
        _apagar()