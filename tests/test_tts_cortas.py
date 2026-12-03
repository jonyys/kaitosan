"""Las palabras cortas sueltas entre japonés se mandan con coma (si no, la voz las corta)."""
from ai.text_to_speech import TextToSpeech


def test_palabra_corta_entre_japones_lleva_coma():
    t = TextToSpeech.__new__(TextToSpeech)
    t.voice_es, t.voice_ja = "es", "ja"
    es = [s for s, v in t._dividir_texto("【ねこ】 a 【いぬ】 en 【うち】 y 【とり】, que significa pájaro") if v == "es"]
    assert es[:3] == ["a,", "en,", "i,"] and es[3].endswith("pájaro")
