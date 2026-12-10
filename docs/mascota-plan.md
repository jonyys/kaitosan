# Modo mascota: plan a futuro (apuntado el 9-12-2026)

Nada de la parte de "cría" está empezado. Es una idea guardada para más adelante.

Demo para abrir y tocar: `docs/mascota-demo.html`
(publicada, privada: https://claude.ai/artifact/Tijenp7K8NMcwxiiTvXtRT)

## Decidido

- **Pantalla aparte** (opción A de la demo): la cara de Kaito queda como está. Un botón (perla rosa) abre el "nido".
- **Se podrá elegir mascota** entre varias:
  - Hippo, el pingüino de Lucía (Pichi Pichi Pitch)
  - Mini Kaito
  - Algún Pokémon o similar
  - Quizá otras. La foca de la demo no convenció: parece un pingüino.
- No se muere nunca y no obliga a estar pendiente.

## Ideas de la mascota (propuestas, por concretar)

- Empieza como una perla que eclosiona. Etapas: bebé, niño, joven, adulto.
- Crece con los días y al estudiar japonés; aprende palabras de las clases.
- Menú del nido: comer, jugar, luz, medicina, limpiar, estado.
- Caca; enfermedad leve (se pone mustio, se cura con medicina); duerme con la luz apagada.
- Si necesita algo, sale un aviso en la cara de Kaito.
- Formas adultas finales, vuelta al mar y nueva perla.
- Vista retro tipo pantalla LCD.

## Orden propuesto

1. Perla, eclosión y 3 etapas con crecimiento.
2. Caca, enfermedad leve y sueño.
3. Formas finales, vuelta al mar y nueva perla.
4. Vista retro.

## Lo que ya funciona hoy (en el robot)

- 5 minijuegos al soltar el juguete sobre Kaito: kendama, ¿Hacia dónde?, temari, peonza y grulla. De 0 a 3 estrellas, con sonidos.
- La mascota elige 3 juegos al día (4 con amistad nivel 8), el mismo no se repite hasta pasada 1 hora y yenes por ronda ganada (3, 6 o 10) hasta 50 al día.
- Código: `core/tamagotchi.py`, `templates/partials/face/_juegos.html`, `_mascota.html`, `static/sonidos.js`.
- Sin probar con el dedo en la pantalla: tiempos del kendama y del temari, y el dibujo del anillo de la peonza.
