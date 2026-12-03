"""Un bucle de conversación viejo no se pone a escuchar si ya ha empezado otro turno."""
import sys
from unittest.mock import MagicMock

for m in ("audio.wakeword",):
    sys.modules.setdefault(m, MagicMock())

from core.listener import VoiceListener  # noqa: E402


def test_bucle_superado_se_retira(monkeypatch):
    v = VoiceListener.__new__(VoiceListener)
    v.recorder, v.stt, v.tts, v.socketio, v.brain = (MagicMock() for _ in range(5))
    estado = ["idle"]
    v.state = MagicMock(get=lambda: estado[0], cambiar=lambda e: estado.__setitem__(0, e))
    v.brain.profesor.esta_activo.return_value = False

    def responder(*a, **k):
        v.cortar_conversacion()  # tocan el menú a mitad de turno
        return "vale", False
    v.brain.responder = responder
    monkeypatch.setattr("core.listener.transcribir_para_turno", lambda *a, **k: ("hola", None))
    v.tts.hablar.side_effect = lambda *a, **k: None
    assert v._ciclo_voz(timeout_inicio_seg=3) is False
