"""Modo charla: prompt mínimo, sin can-dos ni instrucción, historial entero y resumen."""
import os
import sys
import tempfile
from unittest.mock import MagicMock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core.japanese_memory import JapaneseMemory
from ai.sensei import profesor as P
from ai.sensei.profesor import ProfesorJapones


def _prof(monkeypatch, respuestas):
    monkeypatch.setenv("LLM_STREAMING", "0")
    memoria = MagicMock()
    memoria.obtener_perfil.return_value = ""
    prov = MagicMock()
    prov.completar.side_effect = respuestas
    jap = JapaneseMemory(os.path.join(tempfile.mkdtemp(), "t.db"))
    p = ProfesorJapones(jap, prov, memoria, MagicMock())
    p.entrar()
    return p, prov


def test_sin_cando_ni_instruccion(monkeypatch):
    p, prov = _prof(monkeypatch, ["【こんにちは】 Hola.\nPIZARRA: こんにちは = hola"])
    p.responder_turno("hola")
    msgs = prov.completar.call_args[0][0]
    assert "ラウラ" in msgs[0]["content"] and "INSTRUCCIÓN" not in msgs[-1]["content"]
    assert msgs[-1]["content"].startswith("hola")


def test_resume_lo_viejo_y_conserva_el_historial_entero(monkeypatch):
    monkeypatch.setattr(P, "RESUMIR_A", 6)
    monkeypatch.setattr(P, "CONSERVAR", 2)
    p, prov = _prof(monkeypatch, None)
    prov.completar.side_effect = lambda m, **kw: (
        "Laura tiene un gato, Miso" if m[0]["content"].startswith("Resume") else "Vale.\nPIZARRA: -")
    for i in range(4):
        p.responder_turno(f"mensaje {i}")
    p._fut_resumen.result(timeout=5)
    p.responder_turno("mensaje 4")
    msgs = [c[0][0] for c in prov.completar.call_args_list if c[0][0][0]["role"] == "system"][-1]
    assert "Miso" in msgs[0]["content"]                       # el resumen va en el sistema
    assert len(msgs) < 1 + len(p.mensajes)                    # el LLM ve menos que el historial...
    assert len(p.mensajes) == 10                              # ...pero el historial completo se guarda


def test_la_referencia_para_azure_es_la_frase_de_la_pizarra_solo_en_cando(monkeypatch):
    p, _ = _prof(monkeypatch, ["Di 【すしが すきです。】\nPIZARRA: すしが すきです = me gusta el sushi"])
    p.responder_turno("hola")
    assert p.referencia is None                      # charla: no se puntúa
    p.saludo_inicial()
    p.elegir_foco("cando", ["teforma_pedir"])
    assert p.referencia == P._PASOS["teforma_pedir"][0]["jp"]


def test_pizarra_sin_linea_une_los_bloques_de_la_ultima_frase(monkeypatch):
    p, _ = _prof(monkeypatch, ["¡Eso es! Ahora dime tú: 【すしの】 【ほうが】 【すきです。】"])  # el modelo olvidó PIZARRA
    p.responder_turno("hola")
    assert p.ultima_frase_objetivo == [{"jp": "すしの ほうが すきです。"}]
    p2, _ = _prof(monkeypatch, ["Solo español, nada japonés."])
    p2.responder_turno("hola")
    assert p2.ultima_frase_objetivo == []


def test_repetidas_lista_lo_dicho_tres_veces_o_mas():
    from ai.sensei.profesor import _repetidas
    ms = []
    for frase in ["【らーめん】 【すきです】", "【らーめん】 y más", "【らーめん】 【ふね】", "【おちゃ】"]:
        ms += [{"role": "user", "content": "x"}, {"role": "assistant", "content": frase + "\nPIZARRA: -"}]
    assert _repetidas(ms) == ["らーめん"]


def test_pizarra_vacia_al_final_no_revienta():
    # qwen3.7-flash acabó una respuesta en «PIZARRA:» sin nada detrás: IndexError
    assert ProfesorJapones._separar_pizarra("Vale, sigamos.\nPIZARRA:") == ("Vale, sigamos.", [])


def test_pizarra_con_letra_cirilica_se_separa_y_no_se_habla():
    from ai.sensei.profesor import _latinizar
    texto, pizarra = ProfesorJapones._separar_pizarra(_latinizar("Vale.\nPIZARRА: ラーメン = ramen"))  # А cirílica
    assert texto == "Vale." and pizarra == [{"jp": "ラーメン", "es": "ramen"}]


def test_pizarra_sin_lo_que_no_se_dijo_en_voz():
    from ai.sensei.profesor import _quitar_no_dichos
    dicha = [{"jp": "ラーメンが すきです"}, {"jp": "どれを いちばん たべたいですか"}]
    assert _quitar_no_dichos(dicha, "Di 【ラーメンが すきです】") == [{"jp": "ラーメンが すきです"}]
    # nada coincide → la última frase japonesa de la respuesta
    assert _quitar_no_dichos([{"jp": "ねこ"}], "Di 【いぬが すきです】") == [{"jp": "いぬが すきです"}]


def test_cierres_repetidos_avisan_y_la_segunda_pregunta_seguida_pide_cerrar_sin_pregunta():
    from ai.sensei.profesor import _aviso_cierres
    m = lambda t: {"role": "assistant", "content": t + "\nPIZARRA: -"}
    assert _aviso_cierres([m("Hola. ¿Qué tal?")]) == ""                       # un solo turno: nada
    assert _aviso_cierres([m("Vale."), m("Bien.")]) == ""                      # sin preguntas: nada
    un = _aviso_cierres([m("Bien."), m("Sí. ¿Lo dices una vez?")])
    assert "¿Lo dices una vez?" in un and "SIN pregunta" not in un
    dos = _aviso_cierres([m("Hola. ¿Puedes decir otra?"), m("Bien. ¿Lo dices una vez?")])
    assert "SIN pregunta" in dos and "¿Puedes decir otra?" in dos


def test_frase_en_espanol_con_romaji_no_va_a_azure():
    from ai.sensei.kana import tiene_espanol
    assert tiene_espanol("Zuni wa nandeska. En esa frase Zuni significa afición.")  # log 3-dic
    assert not tiene_espanol("Watashiwa, lordes.")


def test_menu_elegir_cando_pone_el_foco_y_lo_marca_empezado(monkeypatch):
    p, prov = _prof(monkeypatch, ["Vale.\nPIZARRA: -", "Hecho.\nPIZARRA: -"])
    p.saludo_inicial()
    assert p.menu_abierto
    menu = p.datos_menu()
    cid = menu["unidades"][1]["candos"][0]["id"]  # sin pasos escritos: lo explica el modelo
    assert menu["repasar"] is None and menu["unidades"]
    assert p.elegir_foco("cando", ["no_existe"]) is None
    assert "Vamos paso a paso" in p.elegir_foco("cando", [cid]) and not p.menu_abierto
    assert p.jap_memory.can_dos_progreso()[cid]["estado"] == "en_progreso"
    p.responder_turno("vale")
    assert "HA DECIDIDO PRACTICAR" in prov.completar.call_args[0][0][0]["content"]
    p.responder_turno("márcalo como dominado")              # a mano, sin LLM
    assert p.jap_memory.can_dos_progreso()[cid]["estado"] == "dominado"
    assert prov.completar.call_count == 1


def test_menu_hablar_lo_cierra_y_quiero_cambiar_lo_reabre(monkeypatch):
    p, prov = _prof(monkeypatch, ["Vale.\nPIZARRA: -"])
    p.saludo_inicial()
    p.responder_turno("quiero hablar de mis perros")
    assert not p.menu_abierto and "HA DECIDIDO" not in prov.completar.call_args[0][0][0]["content"]
    p.responder_turno("quiero cambiar")
    assert p.menu_abierto and prov.completar.call_count == 1


def test_varios_candos_van_todos_al_prompt_y_se_marcan(monkeypatch):
    p, prov = _prof(monkeypatch, ["Vale.\nPIZARRA: -"])
    p.saludo_inicial()
    ids = [c["id"] for c in p.datos_menu()["unidades"][1]["candos"]][:2]
    assert p.elegir_foco("cando", ids)
    p.responder_turno("vale")
    sistema = prov.completar.call_args[0][0][0]["content"]
    assert "\n1. " in sistema and "\n2. " not in sistema   # de uno en uno
    estado = lambda: [p.jap_memory.can_dos_progreso()[i]["estado"] for i in ids]
    assert estado() == ["en_progreso"] * 2
    p.responder_turno("márcalo como dominado")      # ambiguo con varios: no toca nada
    assert estado() == ["en_progreso"] * 2
    p.responder_turno("márcalos todos como dominados")
    assert estado() == ["dominado"] * 2 and prov.completar.call_count == 1


def test_buenas_noches_con_voz_real_no_se_descarta(monkeypatch):
    import ai.speech_to_text as stt
    for pron, esperado in (("BIEN 92", "おやすみなさい。"), (None, "")):
        monkeypatch.setattr(stt, "_ruta_transcripcion", lambda *a, **k: ("おやすみなさい。", pron))
        assert stt.transcribir_para_turno(None, "x", sensei_activo=True)[0] == esperado


def _stt(es, ja, bien=False):
    m = MagicMock()
    m.transcribir_sensei.return_value = es
    m.transcribir_con_pronunciacion.side_effect = lambda a, ref=None: (
        {"texto": ref, "pron": "Veredicto: BIEN", "bien": bien} if ref else {"texto": ja, "pron": "libre"})
    return m


def test_sensei_manda_las_dos_lecturas_y_solo_puntua_si_no_hablo_espanol():
    import ai.speech_to_text as stt
    oir = lambda m: stt._ruta_transcripcion(m, "x", sensei_activo=True, referencia="すみません")
    texto, pron = oir(_stt("¿Sumimasen?", "すみません。", bien=True))
    assert (texto, texto.es, texto.bien, pron) == ("すみません。", "¿Sumimasen?", True, "Veredicto: BIEN")
    texto, pron = oir(_stt("¿Cómo se dice animales?", "駒瀬で。", bien=True))
    assert (texto, texto.ja, texto.bien, pron) == ("¿Cómo se dice animales?", "駒瀬で。", False, None)
    assert oir(_stt("you", ""))[0] == ""             # Azure no oyó voz


def test_las_ordenes_se_leen_del_espanol(monkeypatch):
    from ai.speech_to_text import Oido
    p, prov = _prof(monkeypatch, None)
    p.responder_turno(Oido("キエロ。", es="Quiero cambiar", ja="キエロ。"))
    assert p.menu_abierto and prov.completar.call_count == 0


def test_las_dos_lecturas_llegan_al_modelo(monkeypatch):
    from ai.speech_to_text import Oido
    p, prov = _prof(monkeypatch, ["Vale.\nPIZARRA: -"])
    p.responder_turno(Oido("すみません", es="Sumimasen", ja="すみません"))
    ultimo = prov.completar.call_args[0][0][-1]["content"]
    assert "«Sumimasen»" in ultimo and "«すみません»" in ultimo


def test_vamos_a_otra_cosa_abre_menu(monkeypatch):
    p, prov = _prof(monkeypatch, ["Vale.\nPIZARRA: -"])
    p.responder_turno("hola")
    p.responder_turno("Eso ya me lo has explicado, vamos a otra cosa")
    assert p.menu_abierto and prov.completar.call_count == 1


def test_pasos_los_lleva_el_codigo_y_lo_demas_va_al_modelo(monkeypatch):
    p, prov = _prof(monkeypatch, ["Se usa para pedir.\nPIZARRA: -"] * 3)
    p.saludo_inicial()
    pasos = P._PASOS["teforma_pedir"]
    assert pasos[0]["voz"] in p.elegir_foco("cando", ["teforma_pedir"])
    assert p.pizarra_actual[0]["jp"] == pasos[0]["jp"]
    r = p.responder_turno(pasos[0]["jp"] + "。")                  # bien dicho: «¡Bien!» y el siguiente, sin LLM
    assert pasos[1]["voz"] in r and prov.completar.call_count == 0
    r = p.responder_turno("¿y eso cuándo se usa?")                # pregunta: el modelo, sin avanzar
    assert prov.completar.call_count == 1 and p.pizarra_actual[0]["jp"] == pasos[1]["jp"]
    assert pasos[1]["jp"] in prov.completar.call_args[0][0][0]["content"]
    assert pasos[1]["voz"] in p.responder_turno("repítelo más despacio")
    assert pasos[2]["voz"] in p.responder_turno("siguiente")
    for _ in range(len(pasos) - 2):
        r = p.responder_turno("siguiente")
    assert "en situaciones" in r and not p.cola and p.fase == "practica" and prov.completar.call_count == 1
    p.responder_turno("vamos")
    assert "SITUACIONES" in prov.completar.call_args[0][0][0]["content"]


def test_coincide_formas_cortas_exactas():
    assert P._coincide("これ。", "これ") and not P._coincide("それ", "これ")
    assert P._coincide("こんにちわ！", "こんにちは") and P._coincide("ちょっと待ってください。", "ちょっと まって ください")
    assert not P._coincide("高校。", "ここ")


def test_las_ordenes_sueltas_de_los_pasos_no_van_a_azure():
    from ai.sensei.kana import tiene_espanol
    for orden in ("Siguiente.", "Repítelo.", "Otra vez.", "Más despacio."):
        assert tiene_espanol(orden), orden


def test_cada_cando_pasos_practica_y_al_final_repasar_o_cambiar(monkeypatch):
    p, prov = _prof(monkeypatch, None)
    prov.completar.side_effect = lambda m, **kw: "Vale.\nPIZARRA: -"
    p.saludo_inicial()
    ids = ["saludos_saludar", "teforma_pedir"]
    p.elegir_foco("cando", ids)
    for cid in ids:
        assert p.fase == "pasos" and p.pizarra_actual[0]["jp"] == P._PASOS[cid][0]["jp"]
        for _ in P._PASOS[cid]:
            p.responder_turno("siguiente")
        assert p.fase == "practica"
        p.responder_turno("vale, preparada")                  # plantea la primera situación
        pedidas = []
        while len(p.pendientes) > 1:
            pedidas.append(p.objetivo)
            p.responder_turno(p.objetivo)
        assert p.fase == "practica" and len(set(pedidas)) == len(pedidas) == len(P._PASOS[cid]) - 1
        r = p.responder_turno(p.objetivo)                     # la última: valora y encadena
    assert p.fase == "fin" and "Repasamos o cambiamos" in r and not p.menu_abierto  # escucha, sin botones
    p.responder_turno("continuar")
    sistema = prov.completar.call_args[0][0][0]["content"]
    assert p.fase == "repaso" and "REPASO" in sistema and "\n2. " in sistema and p.objetivo in sistema
    total = len(p.pendientes)
    for _ in range(total):                                    # el repaso se acaba: una por frase
        r = p.responder_turno(p.objetivo)
    assert p.fase == "fin" and "Repasamos o cambiamos" in r
    p.fase = "fin"
    assert "Qué hacemos" in p.responder_turno("cambiamos")
    assert p.menu_abierto


def test_no_se_nombra_a_si_mismo():
    assert P._sin_nombrarse("Está cerca de mí, Kaito, y lejos de ti.") == "Está cerca de mí y lejos de ti."
    assert P._sin_nombrarse("Soy Kaito. 【カイトです】") == "Soy Kaito. 【カイトです】"


def test_charla_libre_y_cando_usan_prompts_distintos(monkeypatch):
    p, prov = _prof(monkeypatch, None)
    prov.completar.side_effect = lambda m, **kw: "Vale. ¿Qué tal?\nPIZARRA: -"
    sistema = lambda: prov.completar.call_args[0][0][0]["content"]
    p.responder_turno("hola")
    p.responder_turno("bien")
    assert "CÓMO CHARLAS" in sistema() and "CÓMO HAS CERRADO" not in sistema()
    p.saludo_inicial()
    p.elegir_foco("cando", ["saludos_saludar"])
    p.responder_turno("¿y eso cuándo se usa?")
    assert "CÓMO CHARLAS" not in sistema() and "HA DECIDIDO PRACTICAR" in sistema()


def test_charla_libre_no_pide_repetir_ni_repasa(monkeypatch):
    p, prov = _prof(monkeypatch, None)
    prov.completar.side_effect = lambda m, **kw: "【ねこ】, gato.\nPIZARRA: ねこ = gato"
    for _ in range(8):
        p.responder_turno("vale")
        ultimo = prov.completar.call_args[0][0][-1]["content"]
        assert "REPASO" not in ultimo and "lo que pides" not in ultimo
    assert "NUNCA le pidas que repita" in prov.completar.call_args[0][0][0]["content"]


def test_japones_leido_como_espanol_sigue_siendo_japones():
    import ai.speech_to_text as stt
    p = ProfesorJapones.__new__(ProfesorJapones)
    p.candos = ["saludos_disculpa"]
    texto, _ = stt._ruta_transcripcion(_stt("y de ahí yo voy a poder", "いいえ。大丈夫です。"), "x",
                                       sensei_activo=True, ensenada=p.ensenada)
    assert texto == "いいえ。大丈夫です。"
    texto, _ = stt._ruta_transcripcion(_stt("Quiero cambiar", "大丈夫です。"), "x",
                                       sensei_activo=True, ensenada=p.ensenada)
    assert texto == "Quiero cambiar"


def test_en_situaciones_se_repite_hasta_acertar_y_siguiente_salta_la_frase(monkeypatch):
    p, prov = _prof(monkeypatch, None)
    prov.completar.side_effect = lambda m, **kw: "Vale.\nPIZARRA: -"
    p.saludo_inicial()
    p.elegir_foco("cando", ["saludos_disculpa"])
    for _ in P._PASOS["saludos_disculpa"]:
        p.responder_turno("siguiente")
    p.responder_turno("vale")
    primera, total = p.objetivo, len(p.pendientes)
    otra = next(f for f in p.pendientes if f != primera)
    for dicho in ("ねこ", otra, "ねこ", otra):                  # otra frase de la clase tampoco vale
        p.responder_turno(dicho)
    assert p.objetivo == primera and p.pizarra_actual == [{"jp": primera}] and len(p.pendientes) == total
    p.responder_turno("siguiente")
    assert p.objetivo != primera and len(p.pendientes) == total - 1 and p.fase == "practica"


def test_una_frase_casi_igual_de_la_clase_no_vale():
    dos = ["これは なんですか", "それは なんですか"]
    assert P._es_la_pedida("これはなんですか。", dos[0], dos) and not P._es_la_pedida("それは何ですか。", dos[0], dos)


def test_cando_sin_vida_de_laura(monkeypatch):
    p, prov = _prof(monkeypatch, ["¡Bien!\nPIZARRA: -"])
    p.memory.obtener_perfil.return_value = "trabajo: programadora"
    p.elegir_foco("cando", ["verbos_ir_volver"])
    p.responder_turno("no sé")
    assert "programadora" not in prov.completar.call_args[0][0][0]["content"]


def test_frase_exacta_vale_aunque_falte_completitud():
    from ai.speech_to_text import _misma_frase
    assert _misma_frase("カイトさんのうちにいきます。", "カイトさんの うちに いきます")
    assert not _misma_frase("いきます。", "カイトさんの うちに いきます")
