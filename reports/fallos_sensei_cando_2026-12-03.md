# Fallos del modo sensei (can-dos), 3-dic-2026

## Cómo funciona (para entender los fallos)

El programa (`ai/sensei/profesor.py`) decide qué frase toca y cuándo se avanza. Kaito (el modelo,
`openai/gpt-6-luna`, razonamiento off) contesta cuando el programa no resuelve el turno, y no puede
avanzar. El programa solo da por buena una frase comparando texto (`_coincide`, `_es_la_pedida`) o por el
veredicto de Azure contra la pizarra.

## Estado del código

- La Pi corre `189e15a`, sin nada de lo siguiente.
- **Actualización 9-dic:** los cambios de abajo ya están en `main` y desplegados en la Pi (commit `5b5faaa`), más el cambio de reconocimiento descrito en «Prueba de gpt-transcribe». Lo que sigue describe el estado del 3-dic:
- En el PC había cambios **sin commit ni desplegar** (229 tests pasan, sin `tests/test_audio.py`):
  - `ai/speech_to_text.py`: si Azure oye exactamente la frase pedida con veredicto BIEN, vale aunque la
    completitud sea menor de 80 (fallo 1).
  - `ai/sensei/profesor.py` y `ai/prompts/sensei_charla.txt`: el can-do ya no recibe los recuerdos
    personales ni pide hablar de trabajo o viaje (fallo 2).
  - `tests/test_charla.py`: dos tests.
  - Ninguno de los dos probado con voz.

## Fallos de la clase real (log del 3-dic, 22:13-22:20, can-do `verbos_ir_volver`)

1. **Atasco en «カイトさんの うちに いきます» (22:18:57).** Azure contra la pizarra oyó la frase exacta,
   BIEN 78/100, completitud 71 (se exige 80). La lectura libre la escribió 大翔さん (se lee «ひろと»), así
   que tampoco coincidió. Se tomó la lectura española («¿Dais tú, sannóis mío y más?»). Kaito dijo
   «¡Bien, Laura!» y el programa siguió en la misma frase, sin pedir nada. Los turnos tomados como español
   no cuentan como fallo, así que no salta el avance al tercero.
2. **Temas ajenos (22:19:22).** «Ya dijiste la frase anterior; pasemos a otra cosa. ¿Qué te gustaría
   practicar ahora: el viaje a Japón o tu trabajo?». El can-do recibía los recuerdos personales, y el prompt
   pedía preguntar por su vida y viaje y «pasar a otra cosa». El historial de otras sesiones no se mezcla.
3. **El micro deja de escuchar tras un silencio** (22:15:05, 22:16:13, 22:19:09): hay que pulsar el botón.
4. **Verbo equivocado dado por bueno (22:18:39):** oído «明日、うちに行きますか», pedido «あした うちに きますか».
5. **Salida no entendida (22:20:00):** «Quiero salir del Moro-sensei» no se tomó como orden de salir.

## Fallos vistos en simulación (solo texto, alumna Haiku, reconocimiento fallido al azar)

No vistos aún en clases reales.

6. **Explicación: Kaito la da por buena y el programa no avanza.** Con «うん、わかった。いきます» el programa no
   coincide (sobran palabras). Kaito dice «ya lo dijiste bien, no hace falta repetirlo» y el programa sigue
   en «いきます» hasta que dice «siguiente» (clase 2, turnos 1-5 y 12-15).
7. **Situaciones: Kaito pide otra frase distinta de la que espera el programa.** El programa esperaba
   «いきます» durante 13 turnos (clase 1, turnos 10-22); Kaito pedía otras (supermercado, volver a las
   seis, negativas…) y las felicitaba. La lista no avanza y no se llega a «¿Repasamos o cambiamos?».
8. **Kaito contradice al programa.** En una explicación anunció «seguimos con きます» sin que el programa
   hubiera cambiado de frase (clase 2, turnos 9 y 15).

## Probado y descartado

Añadir por código «Te toca: <frase>» detrás de la respuesta de Kaito: se contradecía con lo que Kaito
acababa de decir («No hace falta repetir la frase… Te toca: がっこうに いきます»). Quitado.

## Lo que Laura quiere

- En can-dos se practica solo el can-do elegido.
- La clase no puede quedarse parada.
- Si el programa no da por buena la frase, Kaito debe pedir exactamente esa, no otra.
- Le preocupa que le pidan repetir lo que acaba de decir bien por un fallo de reconocimiento.

## Prueba de gpt-transcribe (9-dic, clase real 18:28-18:36, 25 turnos, con voz)

Cambio: lo que dice Laura en el modo sensei se transcribe con `openai/gpt-transcribe` vía OpenRouter
(`provider.options.openai.languages = ["es","ja"]` más un contexto breve), en lugar de Whisper de Groq forzado a
español. Si falla, vuelve a Whisper. `STT_SENSEI=groq` lo desactiva. Azure sigue en paralelo (lectura japonesa y
pronunciación). Código: `SpeechToText.transcribir_sensei` en `ai/speech_to_text.py`.

Resultado: mucho mejor, según Laura y según el log.

- El japonés sale como japonés («もう一度ゆっくりお願いします», «ゆっくりお願いします», «わかりました»); el 3-dic salía
  como español inventado.
- El español mezclado con japonés se entiende («¿Por qué acaba en masta y no en masen?»).
- Ningún idioma raro en los 25 turnos. Latencia de 1 a 2 s. Ningún error ni caída a Whisper.
- Los pasos de la explicación pasaron a la primera cada vez.

Observado en esa clase, aún sin arreglar:

9. **Situaciones desfasadas (el fallo 7, ahora más visible).** Desde 18:33 la pizarra va vacía o con otra frase. A las
   18:35:02 Kaito da por buena «もういちど おねがいします» con la pizarra en «わかりません».
10. **Ruidos sueltos del reconocimiento:** «[inaudible]» dentro del texto (18:36:09) y «Ese dicho» por un «よいしょ»
    (18:35:15). Kaito lo manejó bien.
11. **`bien=False` aunque la frase es correcta.** Azure puntuado contra la pizarra da ACEPTABLE (73/100) o REGULAR
    (85, por una «ん» insertada) y el programa lo marca como no dicha; la comparación de texto lo rescata. No frenó la
    clase.
12. **Comillas sueltas en la voz de Kaito (18:29:11):** «ordenadores» se dice 【パソコン】».

Precio de referencia: `gpt-transcribe` cuesta unos 0,0045 $ por minuto de audio frente a 0,0002 $ de Whisper turbo.
Una clase de 2 minutos de audio sale por 1 céntimo.
