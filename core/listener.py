import os
import queue
import re
import time
import threading
import unicodedata
from audio.wakeword import WakeWordDetector
from ai.speech_to_text import orden, transcribir_para_turno
from ai.sensei.kana import frases_para_card
from core.config import TRIGGERS_DESPEDIDA
from core.red import VigilanteRed
from core.emociones import es_solo_gracias, gesto_para_gracias

TIMEOUT_CONVERSACION_SEG = 3
TOQUE_CORTO_SEG = 0.6  # en sensei, soltar antes de esto es un toque, no pulsar-para-hablar
# La animación de la cara al entrar en sensei dura 1,9-2,3 s: el saludo no suena hasta que acaba.
SENSEI_ENTRADA_SEG = float(os.getenv("SENSEI_ENTRADA_SEG", "2.4"))
# Al salir: la despedida no suena hasta que la pizarra ha bajado y la cara está al frente
# (~0,75 s). La animación de salida va después de la despedida.
SENSEI_SALIDA_SEG = float(os.getenv("SENSEI_SALIDA_SEG", "0.9"))


def _normalizar(texto: str) -> str:
    """minúsculas, sin tildes, sin puntuación — para comparar por igualdad."""
    sin_tildes = ''.join(
        c for c in unicodedata.normalize('NFD', texto.strip().lower())
        if unicodedata.category(c) != 'Mn'
    )
    return re.sub(r'[^\w\s]', '', sin_tildes).strip()


def _esperar_hasta(momento):
    """Duerme hasta `momento` (time.monotonic). None o ya pasado: no espera."""
    if momento:
        time.sleep(max(0.0, momento - time.monotonic()))


class VoiceListener:
    # Wakeword/botón con la pantalla en el reloj: la cara hace su transición y su despertar, y SOLO
    # después Kaito se pone a escuchar (así la animación de escuchar y el aro salen como siempre).
    _va, _lista, _despertando = threading.Event(), threading.Event(), False

    # Cada ciclo de voz toma un número. El bucle que, al quedar libre, ve que ha empezado otro, se
    # retira: si no, un bucle viejo se ponía a escuchar tras salir del sensei (log 3-dic 20:44).
    _turno = 0
    _fue_toque = False  # la última pulsación del sensei resultó ser un toque

    def cortar_conversacion(self):
        """Quien vaya a hablar o escuchar por su cuenta (el menú del sensei) retira el bucle anterior."""
        self._turno += 1
        self.cancelar_escucha()

    def __init__(self, recorder, stt, brain, tts, state, socketio):
        self.recorder = recorder
        self.stt = stt
        self.brain = brain
        self.tts = tts
        self.state = state
        self.socketio = socketio
        self._detector = WakeWordDetector(on_detected=self._on_wakeword)
        self._red = VigilanteRed(socketio)

    def iniciar(self):
        self._red.iniciar()  # idempotente
        self._detector.iniciar()

    def pantalla_va(self):
        self._va.set()

    def pantalla_lista(self):
        self._va.set()
        self._lista.set()

    def _esperar_pantalla(self):
        """Avisa a la pantalla («despierta») y espera a que la cara esté lista. Si en medio segundo nadie
        contesta (sin pantalla), sigue sin esperar; si el reloj contesta que va, espera la cara (tope 6 s)."""
        if getattr(self, "socketio", None) is None:
            return
        self._va.clear()
        self._lista.clear()
        self._despertando = True
        try:
            self.socketio.emit("despierta", {})
            if self._va.wait(0.5):
                self._lista.wait(6)
        finally:
            self._despertando = False

    def _emitir_nivel(self, n):
        """Volumen de la voz para el aro de la cara; nunca debe romper la grabación."""
        try:
            self.socketio.emit("nivel_micro", {"n": round(n, 2)})
        except Exception:  # noqa: BLE001
            pass

    def detener(self):
        self._detector.detener()

    def set_no_molestar(self, activo: bool):
        """Con "no molestar" Kaito deja de escuchar el wakeword: solo responde al botón."""
        if activo:
            self._detector.pausar()
        else:
            self._detector.reanudar()
        print(f"🔕 No molestar {'activado' if activo else 'desactivado'}")

    def escuchar_palabra(self) -> str:
        """Para los trucos de la mascota: graba lo que se diga y devuelve el texto, sin contestar."""
        hecho, oido = threading.Event(), [""]

        def oye():
            try:
                if self.state.get() != "idle":
                    return
                self.state.cambiar("listening")
                try:
                    archivo = self.recorder.record_vad(timeout_inicio_seg=4, al_nivel=self._emitir_nivel)
                    if archivo:
                        oido[0] = self.stt.transcribir(archivo, idioma="ja")
                finally:
                    self.state.cambiar("idle")
            finally:
                hecho.set()

        # Con el detector escuchando, él tiene el micro: hay que pedirle que lo suelte
        if self._detector.en_pausa():
            oye()
        else:
            self._detector.disparar(oye)
        hecho.wait(15)
        return oido[0]

    def procesar_voz(self):
        """Punto de entrada público para un único ciclo (usado por /grabar)."""
        self._ciclo_voz()

    def cancelar_escucha(self) -> bool:
        """Deja de escuchar ya (segundo toque de pantalla o de botón). True si estaba escuchando."""
        if self.state.get() != "listening":
            return False
        ev = getattr(self.recorder, "cancelar", None)
        if ev is None:
            return False
        ev.set()
        return True

    def on_boton(self):
        """Pulsación corta del botón de la caja: escuchar ya, sin decir la palabra clave.
        Si ya está escuchando, la pulsación lo cancela.
        Con el detector escuchando, él tiene el micro USB abierto y la grabación fallaría
        (Device unavailable): hay que pedirle que lo suelte. En "no molestar" ya está suelto."""
        if self.cancelar_escucha() or self._despertando:
            return
        if self.state.get() in ("thinking", "speaking") and self.tts.callado():
            # Le acaban de callar tocando la pantalla: la cara ya está en reposo pero el turno aún no
            # ha terminado. La pulsación no se pierde: escucha en cuanto quede libre.
            threading.Thread(target=self._boton_al_quedar_libre, daemon=True).start()
            return
        if self._detector.en_pausa():
            self._on_wakeword()
        else:
            self._detector.disparar()

    def _boton_al_quedar_libre(self):
        for _ in range(100):
            if self.state.get() == "idle":
                break
            time.sleep(0.1)
        else:
            return
        time.sleep(1)  # lo que tarda el detector en volver a abrir el micro (antes no atiende al botón)
        if self.state.get() == "idle":
            self.on_boton()

    def boton_pulsado(self) -> bool:
        """Botón apretado. En modo sensei empieza ya el pulsar-para-hablar (devuelve True: el botón
        no apagará la Pi aunque se mantenga): se suelta el micro y se graba hasta soltarlo. Un toque
        rápido sigue siendo la escucha normal. Fuera de sensei devuelve False y todo va como antes."""
        if not (self.brain.profesor.esta_activo() and self.state.get() == "idle"):
            return False
        self._boton_t0, self._boton_suelto = time.monotonic(), threading.Event()
        if self._detector.en_pausa():
            threading.Thread(target=self._turno_mantenido, daemon=True).start()
        else:
            self._detector.disparar(self._turno_mantenido)
        return True

    def boton_soltado(self):
        self._boton_dur = time.monotonic() - self._boton_t0  # lo que duró la pulsación, no lo que tarda el micro en soltarse
        self._boton_suelto.set()

    def _turno_mantenido(self):
        suelto = self._boton_suelto
        if suelto.is_set() and self._boton_dur < TOQUE_CORTO_SEG:
            print("🔘 Toque corto en sensei: escucha normal")
            return self._on_wakeword()
        # Un turno por pulsación: quien lo mantiene decide cuándo acaba, sin modo conversación.
        # Pero el micro suele quedar libre antes de que suelte un toque: _ciclo_voz lo detecta al
        # soltar y escucha como siempre; entonces sí sigue la conversación.
        if self._ciclo_voz(mantenido=suelto) and self._fue_toque:
            self._seguir_conversacion()

    def _on_wakeword(self):
        # Primera interacción activada por wakeword
        if not self._ciclo_voz():
            return

        self._seguir_conversacion()

    def _seguir_conversacion(self):
        # Modo conversación: sigue escuchando tras cada respuesta
        print("💬 Modo conversación activo")
        while True:
            if not self._ciclo_voz(timeout_inicio_seg=TIMEOUT_CONVERSACION_SEG):
                print("💬 Fin de conversación (sin respuesta)")
                break

    def _ciclo_voz(self, timeout_inicio_seg=0, mantenido=None) -> bool:
        """
        Un ciclo completo: graba → transcribe → responde → habla.
        Retorna True si se procesó algo y toca seguir escuchando; False si no
        hubo voz, el sistema estaba ocupado, o el turno acaba de salir del
        modo sensei (esa despedida cierra la conversación, no la alarga).
        """
        if self.state.get() != "idle":
            return False

        if not timeout_inicio_seg and mantenido is None:  # primer turno por wakeword/botón, no la conversación seguida
            self._esperar_pantalla()
        self._turno += 1
        turno = self._turno
        ev = getattr(self.recorder, "cancelar", None)
        if ev is not None:
            ev.clear()
        self.state.cambiar("listening")
        if mantenido is not None:  # pulsar para hablar: graba hasta soltar el botón
            archivo = self.recorder.record_mientras(mantenido, al_nivel=self._emitir_nivel)
            self._fue_toque = (mantenido.is_set() and self._boton_dur < TOQUE_CORTO_SEG
                               and not (ev is not None and ev.is_set()))
            if self._fue_toque:
                print("🔘 Era un toque: escucha normal")
                archivo = self.recorder.record_vad(al_nivel=self._emitir_nivel)
        else:
            archivo = self.recorder.record_vad(timeout_inicio_seg=timeout_inicio_seg, al_nivel=self._emitir_nivel)
        if not archivo:
            self.state.cambiar("idle")
            return False

        texto, pron_ctx = transcribir_para_turno(
            self.stt, archivo,
            sensei_activo=self.brain.profesor.esta_activo(),
            referencia=self.brain.profesor.referencia,
            ensenada=self.brain.profesor.ensenada,
            segundos_desde_turno=time.monotonic() - self.brain.ultimo_turno_ts,
        )
        if not texto:
            self.state.cambiar("idle")
            return False

        if _normalizar(orden(texto)) in TRIGGERS_DESPEDIDA:
            print(f"🤫 Despedida detectada ({texto!r}) — silencio")
            self.state.cambiar("idle")
            return False

        # Un "gracias" suelto se contesta solo con la cara, sin voz ni LLM.
        # En sensei no: ahí "arigatou" puede ser la frase que está practicando.
        if not self.brain.profesor.esta_activo() and es_solo_gracias(texto):
            gesto = gesto_para_gracias()
            print(f"🥰 Agradecimiento ({texto!r}) — solo cara: {gesto}")
            self.state.cambiar("idle")
            self.socketio.emit("gesto", {"gesto": gesto})
            return False

        self.tts.empezar_turno()
        self.state.cambiar("thinking")
        sensei_estaba_activo = self.brain.profesor.esta_activo()

        # Streaming del LLM: en sensei, la voz empieza con la primera frase mientras el
        # modelo aún escribe (LLM_STREAMING=0 lo apaga). Fuera de sensei, o si el modelo no
        # llega a dar frases (despedida, fallo), se habla la respuesta entera como siempre.
        en_directo = sensei_estaba_activo and os.getenv("LLM_STREAMING", "1") != "0"
        frases, dichas = queue.Queue(), []
        datos = {}                      # respuesta, en_sensei, objetivo (cuando el LLM acaba)
        iniciado, mostrado, cerrojo = threading.Event(), [], threading.Lock()

        def on_frase(frase, lento):
            dichas.append(frase)
            self.tts._lento_extra = lento
            frases.put(re.sub(r'https?://\S+', '', frase).strip())

        def mostrar():
            # El texto y la tarjeta de kana salen cuando EMPIEZA la voz Y ya está toda la
            # respuesta: si se ven antes, parece que Kaito se ha quedado pillado.
            with cerrojo:
                if mostrado or not datos:
                    return
                mostrado.append(True)
            self.socketio.emit("mensaje", {"texto": datos["respuesta"]})
            if datos["en_sensei"]:
                # En modo sensei, muestra en la cara la frase objetivo (o los 【…】
                # sueltos si no hay), siempre en solo kana (nunca kanji).
                self.socketio.emit(
                    "sensei_japones",
                    {"frases": frases_para_card(datos["respuesta"], datos["objetivo"])},
                )

        def al_iniciar_audio():
            iniciado.set()
            mostrar()
            self.state.cambiar("speaking")
            self.socketio.emit("estado", {"estado": "speaking"})

        def hablar_y_volver():
            try:
                if en_directo:
                    self.tts.hablar_frases(frases, on_start=al_iniciar_audio)
                else:
                    texto_audio = re.sub(r'https?://\S+', '', datos["respuesta"]).strip()
                    self.tts.hablar(texto_audio, lento_extra=datos["lento_extra"], on_start=al_iniciar_audio,
                                    no_antes_de=datos.get("no_antes_de"))
            except Exception as e:  # noqa: BLE001 — pase lo que pase, vuelve a idle (el ciclo espera)
                print(f"❌ Error al hablar: {e}")
            mostrar()  # si no llegó a sonar (error, callado), que al menos se vea
            # Salir del sensei: la animación a la cara normal va DESPUÉS de la despedida
            if self.brain._emitir_desactivar_sensei:
                self.brain._emitir_desactivar_sensei = False
                self.socketio.emit("modo_sensei", {"activo": False})
            self.state.cambiar("idle")
            self.socketio.emit("estado", {"estado": "idle"})

        voz = threading.Thread(target=hablar_y_volver, daemon=True)
        if en_directo:
            voz.start()  # espera las frases; suena con la primera
        try:
            respuesta, lento_extra = self.brain.responder(
                texto, pron_contexto=pron_ctx, on_frase=on_frase if en_directo else None)
        except BaseException:
            if en_directo:
                frases.put(None)  # que el hilo de voz no se quede esperando
            raise
        # Salir del modo sensei es una despedida: no sigas escuchando encadenado
        # como en modo conversación normal — que se calle y quede en idle hasta
        # el próximo "kaito".
        salio_de_sensei = sensei_estaba_activo and not self.brain.profesor.esta_activo()
        # (sin tarjeta en el saludo de entrada: el modo no estaba activo al empezar el turno)
        datos.update(
            respuesta=respuesta, lento_extra=lento_extra,
            en_sensei=self.brain.profesor.esta_activo() and sensei_estaba_activo,
            objetivo=getattr(self.brain.profesor, "ultima_frase_objetivo", None))
        # Acaba de entrar en sensei: la voz espera a que termine la animación de la cara
        entrada = getattr(self.brain.profesor, "entrada_ts", None)
        if not sensei_estaba_activo and self.brain.profesor.esta_activo() and isinstance(entrada, (int, float)):
            datos["no_antes_de"] = entrada + SENSEI_ENTRADA_SEG
        # Acaba de salir (despedida): la cara ya volvió a la normal al decidirlo (brain)
        if salio_de_sensei:
            datos["no_antes_de"] = self.brain.salida_ts + SENSEI_SALIDA_SEG
        if en_directo:
            if not dichas:  # no hubo streaming: se habla entera
                _esperar_hasta(datos.get("no_antes_de"))  # la despedida en streaming no puede llevar la espera al hilo de voz
                frases.put(re.sub(r'https?://\S+', '', respuesta).strip())
            frases.put(None)
            if iniciado.is_set():
                mostrar()  # la voz ya había empezado: ahora que está toda la respuesta, se ve
        else:
            voz.start()

        while self.state.get() != "idle" and turno == self._turno:
            time.sleep(0.2)

        if turno != self._turno:
            return False

        if self.tts.callado():
            print("🤐 Le han mandado callar: no sigue escuchando")
            return False
        if getattr(self.brain.profesor, "menu_abierto", False) is True:
            print("👆 Menú del sensei en pantalla: se elige tocando, no sigue escuchando")
            return False
        if self.brain.asunto_cerrado:
            print("🏁 Asunto cerrado: no sigue escuchando")
            return False
        return not salio_de_sensei
