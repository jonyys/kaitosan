"""Enrutado de comandos del modo sensei (un solo modo).

Regresión: «salir del modo sensei» se despide; no lo caza el disparador de
entrada por contener «sensei».
"""
import os
import random
import sys
from unittest.mock import MagicMock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core.brain import Brain
from ai.sensei.profesor import SALUDOS, DESPEDIDAS


def _brain(activo):
    b = object.__new__(Brain)
    b.profesor = MagicMock()
    b.profesor.esta_activo.return_value = activo
    b.profesor.saludo_inicial.return_value = random.choice(SALUDOS)
    b.socketio = MagicMock()
    return b


def test_salir_del_modo_sensei_se_despide():
    b = _brain(activo=True)
    resp, _ = b._responder("quiero salir del modo sensei")
    assert resp in DESPEDIDAS
    b.profesor.salir.assert_called_once()
    # la pizarra baja al decidir la salida (una sola vez); la animación de salida queda pendiente
    # para después de la despedida (la emite el listener/app)
    b.socketio.emit.assert_called_once_with("sensei_pizarra_fuera", {})
    assert b._emitir_desactivar_sensei is True
    assert b.salida_ts > 0


def test_entrar_al_modo_sensei_saluda():
    b = _brain(activo=False)
    resp, _ = b._responder("ponme en modo sensei")
    assert resp in SALUDOS
    b.profesor.entrar.assert_called_once()
    b.profesor.saludo_inicial.assert_called_once()


def test_modo_estudio_tambien_entra():
    b = _brain(activo=False)
    resp, _ = b._responder("dame clase, modo estudio")
    assert resp in SALUDOS
    b.profesor.entrar.assert_called_once()


if __name__ == "__main__":
    test_salir_del_modo_sensei_se_despide()
    test_entrar_al_modo_sensei_saluda()
    test_modo_estudio_tambien_entra()
    print("ok")


def test_activa_el_modo_basta_para_el_sensei():
    from core.brain import _RE_ACTIVA_MODO
    for t in ("activa el modo", "activa el modo azul 6.", "activar modo", "kaito, activa el modo sancel"):
        assert _RE_ACTIVA_MODO.search(t.lower()), t
    for t in ("desactiva el modo", "activa el modo noche", "activa el modo no molestar", "activa la alarma"):
        assert not _RE_ACTIVA_MODO.search(t), t
