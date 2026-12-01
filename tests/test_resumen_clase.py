"""Resumen que se enseña al salir del modo sensei: kana, vacío si nada."""
import os
import sys
from unittest.mock import MagicMock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from ai.sensei.profesor import ProfesorJapones


def _profe():
    p = ProfesorJapones(MagicMock(), MagicMock(), MagicMock(), MagicMock())
    p.mensajes = []
    return p


def test_resumen_vacio_si_no_hubo_nada():
    assert _profe().resumen_clase() == {}


def test_resumen_con_conseguidos_y_palabras_en_kana():
    p = _profe()
    p.mensajes = [{"role": "assistant", "content": "Hola"},
                  {"role": "user", "content": "hola"},
                  {"role": "assistant", "content": "Repite: 【おはようございます】"}]
    r = p.resumen_clase()
    assert r["titulo"] and r["logros"] == []
    assert r["palabras"] == [{"jp": "おはようございます", "es": "buenos días"}]


def test_salir_emite_el_resumen_antes_de_extraer():
    p = _profe()
    p.activo = True
    p.salir()
    assert p.socketio.emit.call_args.args == ("sensei_resumen", {})
    p.socketio.start_background_task.assert_called_once()

