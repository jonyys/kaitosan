"""El oído de los trucos de la mascota: devuelve lo oído sin cambiar el estado (la cara saltaría encima)."""
import sys
from unittest.mock import MagicMock, Mock

sys.modules.setdefault("audio.wakeword", MagicMock())  # pide el micro de verdad

from core.listener import VoiceListener  # noqa: E402


def test_escuchar_palabra_no_saca_la_cara():
    yo = Mock()
    yo.state.get.return_value = "idle"
    yo._detector.en_pausa.return_value = True
    yo.stt.transcribir.return_value = "おて"
    assert VoiceListener.escuchar_palabra(yo) == "おて"
    yo.state.cambiar.assert_not_called()
