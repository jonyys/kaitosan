import base64
import json
import os
import re
import tempfile

import soundfile as sf
from groq import Groq

from core.config import (
    AZURE_PRON_DEBUG,
    AZURE_PRON_EN_CHARLA,
    AZURE_PRON_UMBRAL_BIEN,
    AZURE_PRON_UMBRAL_PALABRA,
    AZURE_SPEECH_KEY,
    AZURE_SPEECH_REGION,
    AZURE_STT_LIMITE_SEG_MES,
    GROQ_API_KEY,
    PREGUNTA_LIBRE_PALABRAS_MIN,
    TRIGGERS_PREGUNTA_LIBRE_SENSEI,
    TRIGGERS_SALIR_SENSEI,
)
from core.token_tracker import TokenTracker

def _num(d: dict, clave: str):
    """Lee una puntuación esté plana en el dict o anidada en PronunciationAssessment."""
    v = d.get(clave)
    if v is not None:
        return v
    return (d.get("PronunciationAssessment") or {}).get(clave)


# Whisper "rellena" el silencio con un agradecimiento: si el micro se activa
# sin querer y nadie habla, la transcripción suele salir como un simple
# "Gracias" / "Thank you". Si eso llega y no ha habido ningún turno en los
# últimos STT_AGRADECIMIENTO_TIMEOUT_SEG segundos, se descarta (no se responde).
STT_AGRADECIMIENTO_TIMEOUT_SEG = 120

_AGRADECIMIENTOS = frozenset({
    "gracias", "muchas gracias", "gracias a todos", "gracias por ver",
    "gracias por ver el video", "gracias por ver el vídeo", "gracias por vernos",
    "thank you", "thanks", "thank you very much", "thanks a lot",
    "thank you so much", "thanks for watching", "thank you for watching",
    "thanks for watching the video",
})


def _es_agradecimiento_corto(texto: str) -> bool:
    """True si la transcripción es solo un 'gracias'/'thank you' — la
    alucinación típica de Whisper al activarse sin que nadie hable."""
    t = " ".join(re.sub(r"[^\w\s]", "", (texto or "").lower()).split())
    return bool(t) and t in _AGRADECIMIENTOS


class SpeechToText:
    def __init__(self):
        self.client = Groq(api_key=GROQ_API_KEY)
        self.modelo = "whisper-large-v3-turbo"
        self.tracker = TokenTracker()          # ← mismo tracker

    # ── Groq Whisper (ruta por defecto y fallback) ──────────────────────────
    def transcribir(self, archivo_audio: str, idioma: str = None) -> str:
        try:
            if not os.path.exists(archivo_audio):
                print(f"❌ Archivo no encontrado: {archivo_audio}")
                return ""

            # Medir duración del audio
            info = sf.info(archivo_audio)
            segundos = int(info.duration) + 1
            total_audio = self.tracker.añadir_audio(segundos)
            print(f"🎤 Segundos de audio hoy: {total_audio}/7200")

            print("🔄 Transcribiendo con Groq Whisper...")

            with open(archivo_audio, "rb") as audio:
                params = {
                    "model": self.modelo,
                    "file": audio,
                }
                if idioma:
                    params["language"] = idioma
                transcripcion = self.client.audio.transcriptions.create(**params)

            texto = transcripcion.text.strip()
            print(f"✅ Transcripción: {texto}")
            return texto

        except Exception as e:
            print(f"❌ Error transcribiendo: {e}")
            return ""

    # ── Azure Speech: transcripción + evaluación de pronunciación ────────────
    def transcribir_con_pronunciacion(self, archivo_audio: str, referencia: str = None) -> dict | None:
        """Envía el audio a Azure Speech (japonés) y devuelve un dict:

            {"texto": "<transcripción>", "pron": "<resumen legible o None>"}

        Evaluación en modo *libre* (sin ReferenceText): así `Display` es la
        transcripción real de lo que dijo Laura (en modo scripted Azure devuelve
        el texto de referencia y no se sabe qué dijo de verdad). `referencia`, si
        se pasa, solo se usa para comparar el objetivo con lo que se entendió.

        Devuelve None si Azure no está configurado, si se ha agotado la cuota
        mensual del tier gratuito, o si la llamada falla por cualquier motivo
        (el llamante debe caer entonces a `transcribir`).
        """
        if not AZURE_SPEECH_KEY:
            return None

        usado = self.tracker.azure_stt_segundos_mes()
        if usado >= AZURE_STT_LIMITE_SEG_MES:
            print(f"⚠️ Cuota mensual de Azure agotada ({usado}s ≥ {AZURE_STT_LIMITE_SEG_MES}s). Uso Groq Whisper.")
            return None

        if not os.path.exists(archivo_audio):
            print(f"❌ Archivo no encontrado: {archivo_audio}")
            return None

        try:
            import requests
        except ImportError:
            print("⚠️ 'requests' no instalado; Azure Speech desactivado. Uso Groq Whisper.")
            return None

        tmp_pcm = None
        try:
            # Reencodar a WAV PCM 16-bit mono (lo que Azure espera). El recorder
            # guarda float32, que Azure puede rechazar como audio/pcm.
            data, sr = sf.read(archivo_audio, dtype="float32")
            if getattr(data, "ndim", 1) > 1:
                data = data.mean(axis=1)
            segundos = int(len(data) / sr) + 1

            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as t:
                tmp_pcm = t.name
            sf.write(tmp_pcm, data, sr, subtype="PCM_16")

            ref = (referencia or "").strip()
            pron_cfg = base64.b64encode(json.dumps({
                # Vacío = evaluación libre: Display = lo que Laura dijo de verdad.
                "ReferenceText": "",
                "GradingSystem": "HundredMark",
                "Granularity": "Phoneme",
                "Dimension": "Comprehensive",
                # La prosodia solo está soportada en algunos locales (no ja-JP a
                # día de hoy); si se activa para un locale que la admita, el
                # resumen ya la incluye automáticamente.
                "EnableProsodyAssessment": False,
            }).encode("utf-8")).decode("ascii")

            url = (
                f"https://{AZURE_SPEECH_REGION}.stt.speech.microsoft.com"
                "/speech/recognition/conversation/cognitiveservices/v1"
                "?language=ja-JP&format=detailed"
            )
            headers = {
                "Ocp-Apim-Subscription-Key": AZURE_SPEECH_KEY,
                "Content-Type": f"audio/wav; codecs=audio/pcm; samplerate={sr}",
                "Pronunciation-Assessment": pron_cfg,
                "Accept": "application/json",
            }

            if ref:
                print(f"🔄 Transcribiendo con Azure Speech (pronunciación, objetivo 「{ref}」)...")
            else:
                print("🔄 Transcribiendo con Azure Speech (pronunciación)...")
            with open(tmp_pcm, "rb") as f:
                audio_bytes = f.read()
            resp = requests.post(url, headers=headers, data=audio_bytes, timeout=15)

            if resp.status_code == 403:
                print("⚠️ Azure devolvió 403 (cuota F0 agotada). Uso Groq Whisper.")
                # Marcar la cuota como consumida para no reintentar todo el mes.
                self.tracker.añadir_azure_stt(AZURE_STT_LIMITE_SEG_MES)
                return None
            resp.raise_for_status()
            body = resp.json()

            if body.get("RecognitionStatus") == "InitialSilenceTimeout":
                # Azure no oyó voz: Laura no ha dicho nada. NO se cae a Whisper-ja: con
                # silencio se inventa frases («ご視聴ありがとうございました»).
                print("🤫 Azure no oyó voz (silencio): turno vacío")
                return {"texto": "", "pron": None}
            if body.get("RecognitionStatus") != "Success" or not body.get("NBest"):
                print(f"⚠️ Azure sin reconocimiento útil: {body.get('RecognitionStatus')}. Uso Groq Whisper.")
                return None

            total = self.tracker.añadir_azure_stt(segundos)
            print(f"🎌 Azure este mes: {total}/{AZURE_STT_LIMITE_SEG_MES}s")

            best = body["NBest"][0]
            if AZURE_PRON_DEBUG:
                print("🔬 Azure NBest[0]:", json.dumps(best, ensure_ascii=False))
            texto = (best.get("Display") or best.get("Lexical") or "").strip()
            pron = self._resumir_pronunciacion(best, referencia=ref, oido=texto)
            print(f"✅ Transcripción (Azure): {texto}")
            print(f"🗣️  Pronunciación: {pron.replace(chr(10), '  |  ') if pron else 'sin datos de evaluación en la respuesta de Azure'}")
            return {"texto": texto, "pron": pron, "conf": best.get("Confidence")}

        except Exception as e:
            print(f"❌ Error con Azure Speech: {e}. Uso Groq Whisper.")
            return None
        finally:
            if tmp_pcm and os.path.exists(tmp_pcm):
                try:
                    os.unlink(tmp_pcm)
                except OSError:
                    pass

    @staticmethod
    def _resumir_pronunciacion(best: dict, referencia: str = "", oido: str = "") -> str | None:
        """Convierte la respuesta de Azure en un resumen legible para el profesor
        (y para la consola). Lee el formato PLANO del endpoint REST: las
        puntuaciones cuelgan de `best` y de cada palabra directamente
        (`best["AccuracyScore"]`, `word["ErrorType"]`), no de
        `best["PronunciationAssessment"]` como en el SDK."""

        acc = _num(best, "AccuracyScore")
        flu = _num(best, "FluencyScore")
        comp = _num(best, "CompletenessScore")
        pron = _num(best, "PronScore")
        palabras = best.get("Words") or []

        if acc is None and flu is None and not palabras:
            return None

        overall = pron if pron is not None else acc

        # Palabras con problema REAL: Omission/Insertion, o puntuación por debajo
        # del umbral (Azure ja-JP castiga la 'r' española aunque sea aceptable,
        # así que no marcamos "Mispronunciation" a 50/100 como fallo).
        malas = []
        for w in palabras:
            palabra = w.get("Word", "")
            etype = w.get("ErrorType") or (w.get("PronunciationAssessment") or {}).get("ErrorType") or "None"
            wscore = _num(w, "AccuracyScore")
            if etype in ("Omission", "Insertion"):
                malas.append(f"【{palabra}】 ({etype})")
            elif wscore is not None and wscore < AZURE_PRON_UMBRAL_PALABRA:
                malas.append(f"【{palabra}】 ({wscore:.0f}/100)")

        # ¿Dijo algo distinto a lo pedido? No comparamos texto (Azure escribe
        # kanji y la contracción じゃ; el objetivo viene en kana / con では, y
        # frases idénticas parecían distintas). Nos fiamos de Azure, que ya
        # puntúa CONTRA la referencia: si apenas cubrió la frase o se saltó
        # varias palabras, dijo otra cosa.
        n_omitidas = sum(
            1 for w in palabras
            if (w.get("ErrorType")
                or (w.get("PronunciationAssessment") or {}).get("ErrorType")) == "Omission"
        )
        # Sin referencia (evaluación libre) no hay "frase pedida" con la que comparar.
        dijo_otra_cosa = bool(referencia) and ((comp is not None and comp < 50) or n_omitidas >= 2)

        # Veredicto (para que el LLM no tenga que interpretar los números).
        if dijo_otra_cosa:
            veredicto = "MAL — no ha dicho la frase pedida"
        elif overall is not None and overall < 55:
            veredicto = f"MAL (global {overall:.0f}/100)"
        elif malas:
            veredicto = "REGULAR — hay palabras que corregir"
        elif overall is not None and overall >= AZURE_PRON_UMBRAL_BIEN:
            veredicto = f"BIEN (global {overall:.0f}/100)"
        elif overall is not None:
            veredicto = f"ACEPTABLE (global {overall:.0f}/100)"
        else:
            veredicto = "sin datos claros"

        lineas = [f"Veredicto: {veredicto}"]

        detalle = []
        if overall is not None:
            detalle.append(f"global {overall:.0f}")
        if acc is not None:
            detalle.append(f"precisión {acc:.0f}")
        if flu is not None:
            detalle.append(f"fluidez {flu:.0f}")
        if comp is not None:
            detalle.append(f"completitud {comp:.0f}")
        if detalle:
            lineas.append("Puntuaciones: " + " · ".join(detalle))

        if malas:
            lineas.append("Palabras con problema: " + ", ".join(malas))

        if referencia:
            if dijo_otra_cosa:
                lineas.append(f"Se pidió 「{referencia}」 pero se ha oído 「{oido}」")
            elif not malas:
                lineas.append(f"Ha dicho la frase pedida 「{referencia}」.")

        return "\n".join(lineas)


# Lo que Whisper se inventa en japonés con silencio o ruido (subtítulos de vídeos).
_ALUCINACION_JA = re.compile(r"ご?(視聴|清聴|覧いただき)|チャンネル登録|字幕|最後までご|おやすみなさい。?$")
_BUENAS_NOCHES = re.compile(r"^おやすみなさい。?$")


def _es_alucinacion_ja(texto: str) -> bool:
    return bool(texto and _ALUCINACION_JA.search(texto))


def transcribir_para_turno(stt: SpeechToText, archivo: str, *, sensei_activo: bool,
                           modo_conv: bool, espera_japones: bool = False,
                           segundos_desde_turno: float = None, al_oir=None, al_oir_ja=None):
    """Transcribe un turno y descarta la alucinación de agradecimiento de Whisper.

    Si `segundos_desde_turno` (tiempo desde la última pregunta/respuesta) supera
    STT_AGRADECIMIENTO_TIMEOUT_SEG y lo transcrito es solo "gracias"/"thank you",
    devuelve `("", None)` para que el llamante no responda.
    """
    texto, pron = _ruta_transcripcion(
        stt, archivo, sensei_activo=sensei_activo, modo_conv=modo_conv,
        espera_japones=espera_japones, al_oir=al_oir, al_oir_ja=al_oir_ja)
    # «おやすみなさい» sola también es una frase de clase: si Azure la ha puntuado hubo voz de verdad
    # (log 3-dic: Laura la dijo bien dos veces y se descartó sin contestarle).
    if sensei_activo and _es_alucinacion_ja(texto) and not (pron and _BUENAS_NOCHES.match(texto.strip())):
        print(f"🙅 Ignorada alucinación de Whisper en japonés: «{texto}»")
        return "", None
    if sensei_activo and re.fullmatch(r"\s*(thank you|thanks|thank you for watching|you)[.!\s]*",
                                      texto or "", re.IGNORECASE):
        print(f"🙅 Ignorada alucinación de Whisper en sensei: «{texto}»")
        return "", None
    if (texto and segundos_desde_turno is not None
            and segundos_desde_turno > STT_AGRADECIMIENTO_TIMEOUT_SEG
            and _es_agradecimiento_corto(texto)):
        print(f"🙅 Ignorada alucinación de Whisper «{texto}» "
              f"({segundos_desde_turno:.0f}s sin actividad)")
        return "", None
    return texto, pron


def _es_salida_sensei(texto: str) -> bool:
    t = (texto or "").lower()
    return any(f in t for f in TRIGGERS_SALIR_SENSEI)


def _es_pregunta_libre(texto: str) -> bool:
    """True si el turno es una pregunta/comentario libre en español, no un
    intento de repetir la frase objetivo (listas y umbral en core.config)."""
    t = (texto or "").lower()
    if "?" in t or "¿" in t:
        return True
    if any(p in t for p in TRIGGERS_PREGUNTA_LIBRE_SENSEI):
        return True
    return len(t.split()) > PREGUNTA_LIBRE_PALABRAS_MIN


def _ruta_transcripcion(stt: SpeechToText, archivo: str, *, sensei_activo: bool,
                        modo_conv: bool, espera_japones: bool = False, al_oir=None,
                        al_oir_ja=None):
    """Enruta la transcripción de un turno. `al_oir(texto)`, si se pasa, se llama con
    lo que dijo Whisper justo antes de la llamada a Azure (el profesor lo usa para ir
    adelantando el veredicto del juez mientras Azure transcribe). `al_oir_ja(texto)`
    recibe el mismo audio transcrito forzando japonés cuando Whisper lo tomó por
    español sin preguntar nada (puede ser su respuesta, mal reconocida).

    - Sensei y Kaito espera japonés (fases de práctica y tarea): SIEMPRE una
      pasada de Groq Whisper primero, dure lo que dure el audio (un «sí» o un
      «no sé» no pueden ir a Azure ja-JP: saldrían como japonés sin sentido).
      Con lo que oye Whisper:
        · pide salir, pregunta algo, o hay español (frase entera o mezclada con
          japonés) → se queda el texto de Whisper y NO se puntúa: Azure evalúa
          un solo idioma y la parte en español daría una nota falsa.
        · todo japonés → Azure Speech (ja-JP, evaluación libre sin
          ReferenceText): transcripción + pronunciación en una llamada. Si Azure
          no está (sin clave, cuota, error) → Whisper forzando japonés.
    - Sensei sin esperar japonés (presentación, charla): Whisper autodetecta.
    - Fuera de sensei: Whisper en español.

    Devuelve `(texto, pron_contexto)`; `pron_contexto` es el resumen de
    pronunciación o None.
    """
    from ai.sensei.kana import tiene_espanol

    quiere_pron = sensei_activo and espera_japones and (not modo_conv or AZURE_PRON_EN_CHARLA)
    if quiere_pron:
        crudo = stt.transcribir(archivo, idioma=None)
        if not re.search(r"\w", crudo or ""):  # vacío o solo «.»: no oyó nada, no asumir japonés
            return "", None
        if _es_salida_sensei(crudo):
            print(f"🚪 Salida de sensei detectada en turno de práctica: «{crudo}»")
            return crudo, None
        if _es_pregunta_libre(crudo) or tiene_espanol(crudo):
            print(f"💬 Español (o mezcla) en turno de práctica, sin puntuar: «{crudo}»")
            # Logs (12-nov): «Ohio con Bang Bang, Hoy Azul» eran おはよう, こんばんは y
            # おやすみ. Sin pregunta, se vuelve a oír forzando japonés para el juez (~1 s).
            t = crudo.lower()
            if al_oir_ja and "?" not in t and "¿" not in t and not any(
                    p in t for p in TRIGGERS_PREGUNTA_LIBRE_SENSEI):
                ja = stt.transcribir(archivo, idioma="ja")
                if re.search(r"[぀-ヿ一-鿿]", ja or "") and not _es_alucinacion_ja(ja):
                    print(f"🎌 Forzando japonés oye: «{ja}»")
                    try:
                        al_oir_ja(ja)
                    except Exception as e:  # noqa: BLE001
                        print(f"⚠️ al_oir_ja falló: {e}")
            return crudo, None
        if al_oir and re.search(r"[぀-ヿ一-鿿]", crudo):
            try:
                al_oir(crudo)
            except Exception as e:  # noqa: BLE001
                print(f"⚠️ al_oir falló: {e}")
        res = stt.transcribir_con_pronunciacion(archivo)
        if res is not None:
            # Línea fija para calibrar luego un umbral: grep "📊 ASR" en los logs de la Pi
            # (confianza de Azure + lo que oyó Whisper frente a lo que oyó Azure).
            print(f"📊 ASR conf={res.get('conf')} whisper=«{crudo}» azure=«{res['texto']}»")
            return res["texto"], res.get("pron")
        print("↩️  Azure no disponible → Groq Whisper (ja) de reserva, sin evaluación")
        return stt.transcribir(archivo, idioma="ja"), None

    if sensei_activo:
        return stt.transcribir(archivo, idioma=None), None

    return stt.transcribir(archivo, idioma="es"), None


if __name__ == "__main__":
    # Autocomprobación del filtro de alucinación (python -m ai.speech_to_text).
    for s in ["Gracias", "  gracias.  ", "¡Muchas gracias!", "Thank you.",
              "thanks for watching", "THANK YOU"]:
        assert _es_agradecimiento_corto(s), s
    for s in ["gracias por la ayuda", "pon una alarma", "thank you for the alarm",
              "", "gracias kaito"]:
        assert not _es_agradecimiento_corto(s), s
    print("✅ _es_agradecimiento_corto OK")

    for s in ["Quiero salir del modo sensei", "sal del modo", "DESACTIVA sensei ya"]:
        assert _es_salida_sensei(s), s
    for s in ["ちょっと", "más lento por favor", "", "otra palabra"]:
        assert not _es_salida_sensei(s), s
    print("✅ _es_salida_sensei OK")

    for s in ["¿cómo se dice descanso?", "no entiendo", "qué significa eso",
              "Pero no sé cómo se dice descanso.",
              "Pero dime por qué antes de decir una frase negativa en japonés, "
              "por ejemplo la de yo no soy estudiante, tengo que poner el ya, "
              "porque va el ya ahí.",
              # Larga y sin ninguna pista fija — solo la cae por longitud.
              "Antes de decir esto quiero saber una cosa sobre la gramática "
              "que hemos visto antes y no me acuerdo bien de cómo iba"]:
        assert _es_pregunta_libre(s), s
    for s in ["ちょっと", "わたしは がくせいです", "", "Kaito desu",
              "Watashiwa, lordes.", "Vatæði var gak sejar í masen."]:
        assert not _es_pregunta_libre(s), s
    print("✅ _es_pregunta_libre OK")

    # _resumir_pronunciacion: el veredicto sale de los números de Azure, no de
    # comparar texto (kanji/kana daba falsos "dijo otra cosa").
    def _best(acc, comp, palabras=()):
        return {"AccuracyScore": acc, "PronScore": acc, "CompletenessScore": comp,
                "FluencyScore": 100, "Words": list(palabras)}
    v = SpeechToText._resumir_pronunciacion(
        _best(96, 100), referencia="わたしは プログラマーです", oido="私はプログラマーです")
    assert v.startswith("Veredicto: BIEN"), v
    v = SpeechToText._resumir_pronunciacion(
        _best(40, 20, [{"Word": "x", "ErrorType": "Omission"},
                       {"Word": "y", "ErrorType": "Omission"}]),
        referencia="ねこ", oido="いぬ")
    assert "no ha dicho la frase pedida" in v, v
    print("✅ _resumir_pronunciacion OK")

    # Enrutado: esperando japonés, Whisper SIEMPRE primero (aunque el audio
    # sea corto) y Azure solo si lo oído es todo japonés.
    class _FakeSTT:
        def __init__(self, azure, whisper="けさ おきて"):
            self._azure = azure
            self._whisper = whisper
            self.llamadas = []

        def transcribir_con_pronunciacion(self, archivo, referencia=None):
            self.llamadas.append(("azure", referencia))
            return self._azure

        def transcribir(self, archivo, idioma=None):
            self.llamadas.append(("whisper", idioma))
            return self._whisper

    def _ruta(stt):
        return _ruta_transcripcion(stt, "a.wav", sensei_activo=True, modo_conv=False,
                                   espera_japones=True)

    ok = _FakeSTT({"texto": "今朝起きて", "pron": "Veredicto: BIEN"})
    assert _ruta(ok) == ("今朝起きて", "Veredicto: BIEN")
    assert ok.llamadas == [("whisper", None), ("azure", None)], ok.llamadas

    # Laura pide salir, pregunta, dice «sí»/«no sé» o mezcla → no llega a Azure.
    for oido in ("quiero salir del modo sensei", "no sé cómo se dice descanso",
                 "Sí.", "No sé", "けさ おきて, y luego desayuné"):
        s = _FakeSTT({"texto": "x"}, whisper=oido)
        assert _ruta(s) == (oido, None), oido
        assert s.llamadas == [("whisper", None)], (oido, s.llamadas)

    # Whisper convierte el japonés de Laura en latín raro: eso sí va a Azure.
    raro = _FakeSTT({"texto": "わたしは", "pron": "p"}, whisper="Watashiwa, lordes.")
    assert _ruta(raro) == ("わたしは", "p")

    sin_azure = _FakeSTT(None)
    assert _ruta(sin_azure) == ("けさ おきて", None)
    assert sin_azure.llamadas == [
        ("whisper", None), ("azure", None), ("whisper", "ja")], sin_azure.llamadas

    libre = _FakeSTT(None)
    _ruta_transcripcion(libre, "a.wav", sensei_activo=True, modo_conv=False)
    assert libre.llamadas == [("whisper", None)], libre.llamadas
    print("✅ _ruta_transcripcion OK")
