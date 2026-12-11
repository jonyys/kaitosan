"""Panel de mascotas (/mascotas): las órdenes solo pasan si están en la lista, y el registro solo se guarda si es un objeto JSON.
`import app` no arranca aquí (deps de la Pi): app Flask mínima con el MISMO cuerpo que las rutas de app.py, sobre settings_store real."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest
from flask import Flask, abort, jsonify, request

from core import settings_store
from core.settings_store import settings_get, settings_set

ORDENES = {"recarga", "set", "dia", "forma", "nueva", "quitar", "mandar", "traer", "despedir", "agregar", "parte",
           "coleccion", "objetos", "sellos", "limites", "trucos"}


@pytest.fixture
def cli(tmp_path, monkeypatch):
    monkeypatch.setattr(settings_store, "DB_PATH", str(tmp_path / "t.db"))
    monkeypatch.setattr(settings_store, "_inicializada", False)
    app = Flask("panel_mascotas_test")
    enviadas = []

    @app.route("/mascotas/accion", methods=["POST"])
    def accion():
        d = request.get_json(force=True, silent=True)
        if not isinstance(d, dict) or d.get("cmd") not in ORDENES:
            abort(400)
        enviadas.append(d)
        return jsonify({"ok": True})

    @app.route("/mascotas/json", methods=["POST"])
    def guardar_json():
        dato = request.get_json(force=True, silent=True)
        if not isinstance(dato, dict):
            abort(400)
        settings_set("mascota_guardado", json.dumps(dato, ensure_ascii=False))
        return jsonify({"ok": True})

    c = app.test_client()
    c.enviadas = enviadas
    return c


def test_solo_pasan_las_ordenes_conocidas(cli):
    assert cli.post("/mascotas/accion", json={"cmd": "dia", "n": 3, "perfecto": True}).status_code == 200
    assert cli.post("/mascotas/accion", json={"cmd": "forma", "forma": 4}).status_code == 200
    for malo in ({"cmd": "os.system"}, {"cmd": ""}, {}, [1, 2], "dia"):
        assert cli.post("/mascotas/accion", json=malo).status_code == 400
    assert [o["cmd"] for o in cli.enviadas] == ["dia", "forma"]


def test_el_registro_solo_se_guarda_si_es_un_objeto(cli):
    assert cli.post("/mascotas/json", json={"pet": {"fam": "N", "nombre": "Pepe"}, "casa": []}).status_code == 200
    assert json.loads(settings_get("mascota_guardado"))["pet"]["nombre"] == "Pepe"
    antes = settings_get("mascota_guardado")
    assert cli.post("/mascotas/json", data="no es json", content_type="application/json").status_code == 400
    assert cli.post("/mascotas/json", json=[1, 2]).status_code == 400
    assert settings_get("mascota_guardado") == antes
