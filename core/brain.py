import json
import random
import re
import time

from ai.speech_to_text import orden
from ai.prompts import cargar_prompt
from ai.fallback_provider import FallbackProvider
from ai.sensei_provider import SenseiProvider
from ai.search_provider import SearchProvider
from ai.skills.weather import WeatherSkill
from ai.skills.alarm import AlarmSkill
from ai.skills.reminder import ReminderSkill
from ai.tools import TOOLS, ToolDispatcher

from core.config import TRIGGERS_SALIR_SENSEI
from core.emociones import extraer_cierre, extraer_emocion
from core import tamagotchi
from core.japanese_memory import JapaneseMemory
from core.memory import DB_PATH, Memory
from ai.sensei.profesor import ProfesorJapones, DESPEDIDAS
from ai.sensei.curriculum import CURRICULUM
import re as regex

MAX_MENSAJES = 20


# «Activa el modo» basta: Whisper destroza «sensei» («modo azul 6»). El sensei es el único modo que se
# activa hablando; los demás son de pantalla y no deben abrirlo. El límite de palabra deja fuera «desactiva».
_RE_ACTIVA_MODO = re.compile(r"\b(activa(r|me)?|act[ií]vame|pon(me)?|entra en)\s+(el\s+|en\s+|un\s+)?modo\b(?!\s+(no molestar|noche|nocturno|silencio|tamagotchi))")

class Brain:

    def __init__(self, state_manager, socketio):
        self.state = state_manager
        self.socketio = socketio
        self.provider = FallbackProvider()  # modelo principal de Ajustes → Modelos
        self.memory = Memory()
        self.jap_memory = JapaneseMemory(DB_PATH)
        # Fase 04: al arrancar, quita de la BD el vocabulario/gramática que solo
        # existía por el temario viejo N4/N3 y que nadie pidió en sesión.
        self.jap_memory.purgar_fuera_de_temario(
            {it["jp"] for u in CURRICULUM for it in u["items"] if it["kind"] == "vocabulario"},
            {it["jp"] for u in CURRICULUM for it in u["items"] if it["kind"] == "gramatica"},
        )
        self.session_id = None
        self._iniciar_sesion()
        self.dispatcher = ToolDispatcher(
            alarm=AlarmSkill(socketio=socketio),
            reminder=ReminderSkill(socketio=socketio),
            weather=WeatherSkill(),
            search=SearchProvider(),
            memory=self.memory,
            jap_memory=self.jap_memory,
        )
        # Acceso directo para compatibilidad con app.py
        self.reminder = self.dispatcher.reminder
        self.alarm = self.dispatcher.alarm
        self.reminder.alarm = self.alarm
        # El profesor usa su propio proveedor: OpenRouter para los turnos (ver
        # Ajustes → Modelos), Groq gpt-oss-120b de reserva y para el extractor
        # de cierre. Ver ai/sensei_provider.py.
        self.profesor = ProfesorJapones(
            self.jap_memory, SenseiProvider(), self.memory, self.socketio
        )
        # Al salir del modo sensei: salida_ts = cuándo se mandó bajar la pizarra (la voz de la
        # despedida espera a que baje) y _emitir_desactivar_sensei = falta la animación de
        # salida (listener/app la mandan DESPUÉS de hablar, para despedirse con la cara sensei).
        self.salida_ts = 0.0
        self._emitir_desactivar_sensei = False
        # Momento del último turno (pregunta o respuesta). Lo usa el filtro de
        # alucinación de Whisper en transcribir_para_turno.
        self.ultimo_turno_ts = 0.0
        self.asunto_cerrado = False  # la última respuesta llevaba [fin]: no seguir escuchando

    def _iniciar_sesion(self):
        self.session_id = self.memory.iniciar_sesion()
        system_prompt = cargar_prompt("system_prompt")
        perfil = self.memory.obtener_perfil()
        self.historial = [
            {"role": "system", "content": f"{system_prompt}\n\n{perfil}"}
        ]
        print(f"✅ Sesión {self.session_id} iniciada")

    def responder(self, mensaje: str, pron_contexto: str = None, on_frase=None) -> tuple[str, bool]:
        """Devuelve siempre (respuesta, lento_extra). Marca el turno para el
        filtro de alucinación de Whisper (ver transcribir_para_turno)."""
        self.asunto_cerrado = False
        tamagotchi.animar()  # hablarle le sube el ánimo (si el modo está activo)
        try:
            return self._responder(mensaje, pron_contexto=pron_contexto, on_frase=on_frase)
        finally:
            self.ultimo_turno_ts = time.monotonic()

    def salir_sensei(self) -> str:
        """Sale del modo sensei (por voz o con el botón) y devuelve la despedida."""
        self.profesor.salir()
        # 1) La pizarra baja y la cara vuelve al frente, aún con la cara sensei
        self.socketio.emit("sensei_pizarra_fuera", {})
        self.salida_ts = time.monotonic()
        # 2) Kaito se despide; 3) y solo entonces la animación de salida (modo_sensei false)
        self._emitir_desactivar_sensei = True
        return random.choice(DESPEDIDAS)

    def _responder(self, mensaje: str, pron_contexto: str = None, on_frase=None) -> tuple[str, bool]:
        """`pron_contexto` — resumen de pronunciación (Azure) del audio de este
        turno; solo se usa cuando el modo sensei está activo.
        """

        # ── Comandos de modo sensei (un solo modo: profe particular medio colega) ──
        _msg = orden(mensaje).lower()

        # Al acabar los can-dos («¿repasamos o cambiamos?») basta con «salir»
        _fin = (self.profesor.esta_activo() and getattr(self.profesor, "fase", None) == "fin"
                and re.search(r"\bsal(ir|imos|go)\b", _msg))
        if _fin or any(f in _msg for f in TRIGGERS_SALIR_SENSEI):
            if self.profesor.esta_activo():
                return self.salir_sensei(), False

        _triggers_entrar = ["sensei", "entrar en modo", "entra en modo", "activar modo", "en modo",
                            "modo conversación", "modo conversacion", "modo charla", "modo colega",
                            "modo estudio", "modo clase", "modo lección", "modo leccion",
                            "hablemos en japonés", "hablemos en japones", "hablar en japones",
                            "dame clase de japonés", "dame clase de japones", "practicar japonés",
                            "practicar japones",
                            # cómo suele transcribir Whisper «modo sensei» dicho en español
                            "modo sencill", "modus", "modo shen", "modo sensey", "modo sensi"]
        if (any(f in _msg for f in _triggers_entrar) or _RE_ACTIVA_MODO.search(_msg)) and not self.profesor.esta_activo():
            self.profesor.entrar()
            return self.profesor.saludo_inicial(), False

        if self.profesor.esta_activo():
            lento_extra = any(p in _msg for p in ["más lento", "despacio", "lentamente", "despacito"])
            respuesta = self.profesor.responder_turno(
                mensaje, lento_extra, pron_contexto=pron_contexto,
                on_frase=(lambda f: on_frase(f, lento_extra)) if on_frase else None)
            self.memory.guardar_mensaje(self.session_id, "user", mensaje)
            self.memory.guardar_mensaje(self.session_id, "assistant", respuesta)
            print(f"🤖 Kaito [sensei]: {respuesta}")
            return self._limpiar_json_de_respuesta(respuesta), lento_extra

        # ── Flujo normal con function calling ──
        if len(self.historial) > MAX_MENSAJES + 1:
            self.historial = [self.historial[0]] + self.historial[-(MAX_MENSAJES):]
            print(f"🧹 Historial truncado a {MAX_MENSAJES} mensajes")

        self.historial.append({"role": "user", "content": mensaje})

        # Primera llamada: el modelo decide si usar herramientas
        content, tool_calls = self.provider.completar_tools(self.historial, TOOLS)
        if tool_calls:
            if any(tc.function.name == "activar_modo_sensei" for tc in tool_calls):
                self.profesor.entrar()
                saludo = self.profesor.saludo_inicial()
                self.historial.append({"role": "assistant", "content": saludo})
                self.memory.guardar_mensaje(self.session_id, "user", mensaje)
                self.memory.guardar_mensaje(self.session_id, "assistant", saludo)
                print("🎌 Kaito activa modo sensei via tool")
                return saludo, False
            self._aplicar_tool_calls(tool_calls)
            # Segunda llamada sin herramientas: fuerza respuesta de texto con los resultados
            content = self.provider.completar(self.historial)

        # La respuesta empieza con una etiqueta de emoción ([feliz]...) para la
        # cara. Se quita antes de decirla; si el modelo no la pone, cara neutra.
        self.asunto_cerrado, sin_fin = extraer_cierre(self._limpiar_json_de_respuesta(content or ""))
        emocion, respuesta = extraer_emocion(sin_fin)
        # En el historial va con las etiquetas (normalizadas): así el modelo ve que
        # sus respuestas anteriores las llevaban y no deja de ponerlas.
        marca_fin = " [fin]" if self.asunto_cerrado else ""
        self.historial.append({
            "role": "assistant",
            "content": f"[{emocion or 'neutral'}]{marca_fin} {respuesta}",
        })
        self.memory.guardar_mensaje(self.session_id, "user", mensaje)
        self.memory.guardar_mensaje(self.session_id, "assistant", respuesta)
        print(f"🤖 Kaito [{emocion or 'neutral'}]{marca_fin}: {respuesta}")
        # La cara la guarda y la pone cuando empieza a hablar
        self.socketio.emit("emocion", {"emocion": emocion})
        return respuesta, False

    def _aplicar_tool_calls(self, tool_calls):
        self.historial.append({
            "role": "assistant",
            "content": None,
            "tool_calls": [
                {
                    "id": tc.id,
                    "type": "function",
                    "function": {"name": tc.function.name, "arguments": tc.function.arguments}
                }
                for tc in tool_calls
            ]
        })
        for tc in tool_calls:
            args = json.loads(tc.function.arguments)
            resultado = self.dispatcher.ejecutar(tc.function.name, args)
            self.historial.append({
                "role": "tool",
                "tool_call_id": tc.id,
                "content": str(resultado) if resultado else "Sin resultado"
            })

    def cerrar_sesion(self):
        if self.session_id:
            self.memory.cerrar_sesion(self.session_id)

    def limpiar_historial(self):
        self._iniciar_sesion()
        print("🧹 Historial limpiado")

    def _limpiar_json_de_respuesta(self, texto: str) -> str:
        if not texto:
            return texto
        texto = regex.sub(
            r'---\s*(?:JSON)?\s*---\s*(\{[\s\S]*\}|\[[\s\S]*\])\s*$',
            '', texto, flags=regex.IGNORECASE
        )
        texto = regex.sub(r'\n?---\s*(?:JSON)?\s*---\s*$', '', texto)
        return texto.strip()
