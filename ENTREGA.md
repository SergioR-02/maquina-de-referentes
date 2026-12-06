# Entrega — Máquina de referentes

## Qué hice, qué me faltó y qué haría con una semana más

Construí en Python una máquina que busca YouTube Shorts por los hashtags de un nicho, les aplica por código el filtro de viralidad con los números exactos del video (500.000 vistas y 30.000 likes; si el autor oculta los likes, no pasa), los guarda en SQLite y le pide a Gemini, que ve el video desde su URL, la transcripción y un guion de 30 a 60 segundos que sigue la estructura del original para un negocio del nicho; se corre con un comando o con un botón del dashboard, y cada corrida salta lo ya guardado. También tiene una corrida de prueba, que repite el recorrido con los videos ya guardados sin llamar a YouTube ni a Gemini y sin guardar nada, para verla funcionar cuando no hay cupo o no hay clave. La hice multinicho: los cuatro nichos del enunciado viven en un archivo y se elige cuál correr. El dashboard es una app de React + Tailwind servida por Python: muestra cada corrida como una tarjeta con un punto por video revisado, cada cifra sobre una barra con la marca de su mínimo, en modo claro u oscuro, los descartados con lo que les faltó (por ejemplo, «faltan 4.937 likes»), el Short original al lado de su guion y el avance de la corrida en vivo. Prioricé tres cosas, en este orden: que el filtro se pueda comprobar uno por uno (la propia base rechaza un referente con 499.999 vistas, con los likes ocultos o sin guion), que nada se repita (la clave es plataforma + id del video) y que corra sola; por eso elegí YouTube, la única de las tres plataformas donde pude buscar por nicho gratis y sin cuenta, después de probar cinco herramientas contra TikTok e Instagram. La evidencia son tres corridas completas de gimnasios que trajeron 5 + 5 + 5 referentes sin repetidos, una que interrumpí porque la librería de Gemini se quedó 15 minutos reintentando un video (fallo que corregí antes de la siguiente) y una quinta, de celulares, que revisó 7 videos, descartó 5 por likes y se detuvo sola en los 2 que sí pasaban, porque el nivel gratis de Gemini da 20 peticiones al día en su modelo principal y ya estaban gastadas. Al final sometí el proyecto a dos rondas de revisión adversarial y corregí lo que confirmé: por ejemplo, la base admitía un referente con los likes vacíos y el código no medía la duración del guion, así que ahora rechaza los que no terminan entre el segundo 30 y el 60. Con esas correcciones lancé dos corridas más de celulares: la sexta trajo el primer referente del nicho, con un guion que termina en el segundo 40 aunque el original dura 11, y las dos se detuvieron solas cuando Gemini dejó de responder (cuota agotada en un modelo, saturación en el otro). Me faltó regenerar el único guion guardado que quedó corto (el de `7J2-4Qx8nOc` termina en el segundo 22), sumar TikTok e Instagram, sumar referentes en los otros tres nichos (celulares tiene 1; real estate y email marketing no se han corrido, y email marketing casi no tiene oferta con ese umbral: 4 de 400 Shorts de su hashtag llegan a 500.000 vistas), volver a revisar los videos que hoy se quedan cortos de likes, buscar más allá de los primeros 400 Shorts de cada hashtag y programar las corridas. Con una semana más pagaría la cuota de Gemini o repartiría las corridas en varios días, sumaría TikTok con un scraper de pago, verificaría los números contra la API oficial de YouTube, dejaría una corrida diaria programada con aviso cuando falle y mediría la calidad de los guiones con una rúbrica en vez de leerlos a ojo.

## Prueba de que el sistema se repite

Fecha: 2026-12-05. Corridas 1 a 4, nicho gimnasios; corridas 5 a 7, nicho celulares. Cada fila es un referente nuevo de esa corrida, con su guion guardado. Lo mismo se ve en el dashboard: `.venv\Scripts\python servidor.py` y abrir http://127.0.0.1:5000.

### Corrida 1 — 14:47 — 20 videos revisados, 5 referentes nuevos

| Video | Cuenta | Publicado | Vistas | Likes | Guion |
|---|---|---|---|---|---|
| [FFIN-R3Zoes](https://www.youtube.com/shorts/FFIN-R3Zoes) | @JazminDiary | 2026-10-30 | 4.030.877 | 97.976 | 6 bloques |
| [WfN7ozLQQHI](https://www.youtube.com/shorts/WfN7ozLQQHI) | @DanDivii | 2026-09-17 | 22.669.623 | 353.382 | 5 bloques |
| [7J2-4Qx8nOc](https://www.youtube.com/shorts/7J2-4Qx8nOc) | @RitmoConstanteES | 2026-09-08 | 4.106.390 | 30.010 | 4 bloques |
| [asoUrFsRp1Q](https://www.youtube.com/shorts/asoUrFsRp1Q) | @Impactoconstantee | 2026-09-18 | 7.157.715 | 69.178 | 6 bloques |
| [12ID7NvX9Lk](https://www.youtube.com/shorts/12ID7NvX9Lk) | @ClairRediger-l3y | 2026-05-07 | 96.904.215 | 748.881 | 5 bloques |

### Corrida 2 — 14:54 — 14 videos revisados, 5 referentes nuevos

| Video | Cuenta | Publicado | Vistas | Likes | Guion |
|---|---|---|---|---|---|
| [S9Fut4KBNC4](https://www.youtube.com/shorts/S9Fut4KBNC4) | @hoangdat3747 | 2026-08-13 | 54.458.600 | 298.934 | 7 bloques |
| [s-UqlphfEZw](https://www.youtube.com/shorts/s-UqlphfEZw) | @phappham3786 | 2026-07-24 | 26.575.709 | 93.796 | 4 bloques |
| [6cdaGsrzrik](https://www.youtube.com/shorts/6cdaGsrzrik) | @SportsDaily67 | 2026-08-29 | 6.114.207 | 77.597 | 5 bloques |
| [JoTmDcabpyU](https://www.youtube.com/shorts/JoTmDcabpyU) | @RitmoConstanteES | 2026-09-17 | 2.822.549 | 34.153 | 4 bloques |
| [NyhmPfOBHR0](https://www.youtube.com/shorts/NyhmPfOBHR0) | @Tyrgojym | 2026-04-18 | 21.279.598 | 301.418 | 7 bloques |

### Corrida 3 — 15:01 — interrumpida, 0 referentes nuevos

La detuve a mano tras 8 videos revisados: la librería de Gemini llevaba 15 minutos reintentando un solo video. Lo que no alcanzó a tener guion no se guardó. Corregido antes de la corrida 4 (se apagaron los reintentos internos de la librería).

### Corrida 4 — 15:19 — 8 videos revisados, 5 referentes nuevos

| Video | Cuenta | Publicado | Vistas | Likes | Guion |
|---|---|---|---|---|---|
| [W-GK9m5f7FA](https://www.youtube.com/shorts/W-GK9m5f7FA) | @TheLyonBlackOfficiel | 2025-11-10 | 186.187.919 | 2.069.383 | 5 bloques |
| [SuWOpC1pbdo](https://www.youtube.com/shorts/SuWOpC1pbdo) | @bimgsuplementos | 2025-12-15 | 38.149.318 | 541.817 | 5 bloques |
| [xvAqEivQq4w](https://www.youtube.com/shorts/xvAqEivQq4w) | @VladiMarta | 2026-11-11 | 3.346.449 | 35.910 | 4 bloques |
| [XqJDK_GCmS8](https://www.youtube.com/shorts/XqJDK_GCmS8) | @Zantumm | 2026-06-24 | 53.837.946 | 632.461 | 4 bloques |
| [syq4Z2Vcrmg](https://www.youtube.com/shorts/syq4Z2Vcrmg) | @jynfits | 2022-11-12 | 35.651.177 | 992.633 | 5 bloques |

### Corrida 5 — 18:12 — celulares — se detuvo sola, 0 referentes nuevos

Lanzada desde el dashboard. Revisó 7 videos. Cinco no pasaron el filtro: el más cercano, de @tbgames8163, tiene 2.362.606 vistas y 25.063 likes, le faltaron 4.937. Dos sí lo pasaban (@MarlonWireless, con 12.652.701 vistas y 227.010 likes, y @Graduada.regaleria, con 54.774.118 y 933.573), pero Gemini falló con los dos modelos y, tras dos videos fallidos seguidos, la corrida se detuvo; esos dos videos no se guardaron y la próxima corrida los reintenta. La base guarda solo el error del último modelo probado (503 «high demand»), porque entonces la corrida no anotaba más. La causa de fondo la vi al llamar justo después al primer modelo: 429 «limit: 20 requests per day on Free Tier». Desde ese arreglo la corrida anota el error de cada modelo para el video que la detiene (se ve en las corridas 6 y 7).

### Corrida 6 — 19:58 — celulares — 3 videos revisados, 1 referente nuevo

Primera corrida con las correcciones de la revisión. Reintentó los dos videos que la corrida 5 dejó sin guion (@Graduada.regaleria y @MarlonWireless) y revisó uno nuevo (@PabloPol7).

| Video | Cuenta | Publicado | Vistas | Likes | Guion |
|---|---|---|---|---|---|
| [a5fLMgGHHoc](https://www.youtube.com/shorts/a5fLMgGHHoc) | @Graduada.regaleria | 2024-01-31 | 54.774.133 | 933.573 | 5 bloques |

El original dura 11 s y el guion termina en el segundo 40: es la comprobación de duración funcionando con un video real. Los otros dos pasaban el filtro, pero Gemini respondió `503 … currently experiencing high demand` con los dos modelos y la corrida se detuvo tras el segundo fallo seguido; no se guardaron.

### Corrida 7 — 20:05 — celulares — se detuvo sola, 0 referentes nuevos

Revisó 2 videos, los mismos que quedaron pendientes: @PabloPol7 (10.411.327 vistas y 217.521 likes) y @MarlonWireless (12.652.795 y 227.011). La base guardó el error de cada modelo: `gemini-3.8-flash` respondió `429 … limit: 20 requests per day on Free Tier` y `gemini-4-hydrogen`, `503 … currently experiencing high demand`. Siguen pendientes para la próxima corrida.

### Comprobaciones sobre la base

- 16 referentes, 0 ids repetidos entre los 55 videos guardados (16 referentes, 35 que no pasaron el filtro y 4 que no eran del nicho, como unos acróbatas de circo con el hashtag del gimnasio).
- 0 referentes bajo el filtro: los mínimos guardados son 2.822.549 vistas y 30.010 likes. Ninguno tiene un dato vacío, y la base ya no lo admite: insertar un referente con 600.000 vistas y likes vacíos da `CHECK constraint failed`.
- 15 de los 16 guiones terminan entre el segundo 30 y el 45. El de `7J2-4Qx8nOc` (corrida 1) termina en el 22: Gemini copió la duración del original, que dura 21 s. Se guardó antes de que el código midiera la duración y se dejó tal cual para no alterar la evidencia de la corrida.
- Los 16 tienen guion; 15 tienen transcripción (el que no, `s-UqlphfEZw`, dura 8 segundos y no tiene voz).
