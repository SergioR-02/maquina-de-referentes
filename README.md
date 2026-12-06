# Máquina de referentes

Busca YouTube Shorts virales de un nicho, comprueba por código que lo son (500.000 vistas y 30.000 likes o más), los guarda y escribe un guion de 30 a 60 segundos para un negocio de ese nicho. Cada corrida trae videos que no estaban guardados.

![Dashboard con los referentes de gimnasios: una tarjeta por corrida, la lista con cada cifra sobre una barra que marca su mínimo y el Short original al lado de su guion](docs/referentes.png)

La evidencia de las siete corridas reales y el párrafo de entrega están en [ENTREGA.md](ENTREGA.md).

## Puesta en marcha

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
copy .env.example .env      # y pega tu clave de Gemini (https://aistudio.google.com/apikey)
npm ci --prefix web         # dependencias del dashboard (React, Tailwind, Vite)
npm run build --prefix web  # compila el dashboard en web\dist, que es lo que sirve servidor.py
```

Probado con Python 3.14 y Node 22.20 en Windows. El dashboard abre sin clave, porque `referentes.db` ya trae las siete corridas; la clave solo hace falta para las corridas reales: sin ella el dashboard ofrece únicamente «Corrida de prueba».

El dashboard hay que compilarlo una vez (los dos comandos `npm`) y de nuevo cada vez que se cambie algo en `web/src`. Si se abre sin compilar, en vez de una página en blanco el servidor responde «Falta compilar la página: entra en la carpeta web y ejecuta «npm ci» y «npm run build»».

## Uso

```powershell
.venv\Scripts\python correr.py gimnasios --max 5    # una corrida real por comando
.venv\Scripts\python correr.py gimnasios --prueba   # una corrida de prueba: no gasta cupo ni guarda nada
.venv\Scripts\python servidor.py                  # dashboard en http://127.0.0.1:5000
.venv\Scripts\python -m pytest                      # tests de Python (33)
npm test --prefix web                               # tests del dashboard (11)
```

Una corrida real imprime, por ejemplo, `Corrida 3 (gimnasios): 3 referentes nuevos, 11 videos revisados.`, y una de prueba, `Corrida de prueba (celulares): 1 referente entre 6 videos revisados. No se guardó nada.`

## Cómo se usa el dashboard

Arranca el servidor con `.venv\Scripts\python servidor.py` y abre http://127.0.0.1:5000. `servidor.py` (Flask) sirve la página compilada de `web/dist` y una API JSON sobre `referentes.db`. La página es una app de React + Tailwind cuyo código está en `web/src` (ver [El dashboard por dentro](#el-dashboard-por-dentro)).

1. **Elige el nicho** en las píldoras de arriba. El número de al lado es cuántos referentes tiene: «Gimnasios 15». Mientras un nicho tiene una corrida en curso, junto a su nombre late un punto ámbar.
2. **Lee las tarjetas de corridas.** Cada tarjeta dice cuántos referentes nuevos trajo y de cuántos videos, y pinta un punto por video revisado, lleno y verde si quedó como referente y un aro vacío si se descartó: la corrida 1 tiene 20 puntos y 5 verdes. La corrida 3 dice «0» y lleva la etiqueta «Se detuvo antes». Abajo, cada tarjeta dice qué hace el clic: «Ver sus videos».
3. **Abre un referente** con un clic en su fila, o con las flechas del teclado. A la derecha quedan el Short original, que se reproduce ahí mismo, sus dos cifras sobre una barra con la marca del mínimo («Pasa el mínimo de 30.000») y el guion por tiempos. «Copiar guion» lo deja en el portapapeles junto con el enlace del referente, y el botón responde «Guion copiado». Debajo del guion están de qué trata el original y lo que dice.
4. **Filtra y ordena.** Un clic en una tarjeta deja solo los videos de esa corrida; para volver a verlos todos se pulsa «Solo la corrida 4 ✕», que aparece junto a las pestañas. «Vistas», «Likes» y «Publicado» ordenan la lista de mayor a menor, de menor a mayor y de vuelta al orden original.
5. **Revisa los descartados.** La pestaña «Descartados» lista lo que una corrida revisó y no entró. La cifra que no llega al mínimo va en rojo, su barra se queda antes de la marca y la última columna dice cuánto faltó: @phappham3786 tiene 3.550.198 vistas pero 21.821 likes, «Faltan 8.179 likes». Los que pasan el filtro pero no tratan del nicho dicen «No es del nicho».

   ![Pestaña de descartados: la cifra de likes que no llega a 30.000 va en rojo, con la barra corta, y al lado se lee cuántos faltaron](docs/descartados.png)

6. **Lanza una corrida.** Elige el máximo de referentes con «−» y «+» (de 1 a 20) y pulsa «Corrida real» o «Corrida de prueba»; al dejar el cursor sobre cada botón se lee qué hace (la diferencia completa está en la sección siguiente). Arriba de la lista una barra de avance dice «Van 1 de 5 referentes» y debajo entran los videos uno por uno: «No pasa: faltan 4.937 likes», «Escribiendo su guion» y, cuando Gemini responde, «Referente nuevo, con guion». Mientras esa pestaña está abierta la ficha de la derecha no muestra ningún video; vuelve al abrir «Referentes» o «Descartados». Solo corre una a la vez, se lance desde aquí o con `correr.py`: la segunda recibe «Ya hay una corrida en curso». Una real de 5 referentes tardó entre 4 y 7 minutos (corridas 1, 2 y 4).

   ![Corrida de prueba en curso en gimnasios: va 1 de 5 referentes con 5 videos revisados; su tarjeta dice «En curso» y «No se guarda», y en la lista se lee por qué no pasa cada video](docs/corrida-en-vivo.png)

7. **Cambia a modo oscuro** con el botón de la luna, arriba a la derecha. La primera vez la página sigue el tema de tu sistema; después recuerda lo que elegiste en ese navegador: si pasas a claro con el sistema en oscuro, al recargar sigue en claro.

   ![El mismo dashboard en modo oscuro: fondo índigo, texto crema y las mismas barras verdes con la marca del mínimo](docs/oscuro.png)

## Corrida real y corrida de prueba

| | Corrida real | Corrida de prueba |
|---|---|---|
| De dónde salen los videos | De YouTube, en ese momento | De `referentes.db`: los que las corridas reales ya guardaron de ese nicho, en el mismo orden |
| Guion | Lo escribe Gemini (una petición por video que pasa el filtro) | Se vuelve a comprobar el que ya estaba guardado |
| Filtro y comprobación de duración | Los del código | Los mismos: es el mismo `corrida.correr` |
| Qué guarda | Los videos revisados y la corrida | Nada: trabaja sobre una base en memoria y su tarjeta desaparece al recargar |
| Clave de Gemini | Hace falta | No |
| Cómo se lanza | «Corrida real» o `correr.py celulares` | «Corrida de prueba» o `correr.py celulares --prueba` |

La de prueba sirve para ver la máquina funcionar cuando no hay cupo o no hay clave. En gimnasios, con máximo 5, repasa 23 videos y da 5 referentes: descarta otra vez el primero, de @Impactoconstantee (4.653 likes, «faltan 25.347»), y rechaza el guion guardado de `7J2-4Qx8nOc`, que termina en el segundo 22, tal como lo rechazaría hoy una corrida real. En el dashboard va con pausas puestas a propósito para que se vea el avance (1,5 s por búsqueda, 0,4 s por video y 2,5 s por guion, en `maquina/prueba.py`); por comando no espera.

Sin clave en el servidor, «Corrida real» no aparece y la de prueba pasa a ser el botón principal. Así queda el sitio publicado.

## Publicarlo en Render

El repositorio trae `render.yaml`, que describe un servicio web gratuito de [Render](https://render.com) servido con Waitress, y `.python-version` (3.14).

1. Crea una cuenta en Render con tu usuario de GitHub.
2. En el panel, **New → Blueprint**, elige este repositorio y confirma. Render lee `render.yaml`, instala `requirements.txt`, compila el dashboard (`npm ci` y `npm run build` dentro de `web`; el entorno de Python de Render ya trae Node y npm, y `NODE_VERSION` fija la 22.20.0, la misma de las pruebas en local) y arranca `waitress-serve --host=0.0.0.0 --port=$PORT servidor:app`.
3. Al terminar entrega una dirección como `https://maquina-de-referentes.onrender.com`.

El sitio no lleva `GEMINI_API_KEY` a propósito: muestra las siete corridas reales guardadas y deja lanzar solo corridas de prueba, de modo que nadie con el enlace puede gastar el cupo. Dos cosas del plan gratuito, según [su documentación](https://render.com/docs/free): el servicio se duerme tras 15 minutos sin visitas y la siguiente carga tarda cerca de un minuto; y el disco se borra en cada reinicio, lo que aquí no afecta porque `referentes.db` viaja en el repositorio y las pruebas no guardan nada.

Para probar en tu equipo el mismo servidor que correrá allí: `.venv\Scripts\waitress-serve --host=127.0.0.1 --port=8080 servidor:app` y abre http://127.0.0.1:8080. Si no has creado `.env`, verás lo mismo que el sitio publicado: solo «Corrida de prueba».

En una pantalla angosta la lista queda arriba y el detalle debajo. Al tocar una fila la página baja hasta su ficha, que trae «Lista» para volver y dos flechas para pasar al video anterior o al siguiente («4 de 15») sin subir cada vez:

<img src="docs/movil.png" alt="El dashboard en un teléfono: el nicho y los botones de corrida arriba, las corridas en una tira que se desplaza y la lista debajo" width="300">

## El dashboard por dentro

El dashboard es una app de React escrita en TypeScript. Vive entera en `web/`, y Python solo la sirve ya compilada:

| Pieza | Para qué se usa aquí |
|---|---|
| [React 19](https://react.dev) + [Vite 8](https://vite.dev) | Componentes y compilación: `npm run build` deja en `web/dist` un `index.html`, un `.js`, un `.css` y la tipografía |
| [Tailwind CSS 4](https://tailwindcss.com) | Estilos. Los colores, sombras y radios son variables en `web/src/index.css`: `bg-pasa` es el verde de «pasa el mínimo» en toda la página. El modo oscuro cambia el valor de esas variables y no toca los componentes: `bg-tarjeta` es blanco de día y `#261f42` de noche |
| [Base UI](https://base-ui.com) | Pestañas, campo numérico con «−» y «+», ayudas al pasar el cursor y barra de avance: traen el manejo de teclado y de lectores de pantalla hecho y ningún estilo propio |
| [Motion](https://motion.dev) | Movimiento que responde a una acción: al ordenar por likes las filas se deslizan a su nuevo puesto en vez de saltar. Con «reducir movimiento» activado en el sistema, se apaga |
| [Lucide](https://lucide.dev) | Iconos (reproducir, copiar, ordenar, sol y luna) |
| Nunito | Tipografía, servida desde el propio sitio (`@fontsource-variable/nunito`), sin pedirla a Google |

```
web/
  index.html        entrada de Vite; pone el tema (claro u oscuro) antes de pintar la página
  src/maquina.ts    estado de la página, sondeo de la corrida cada 1,5 s y acciones
  src/formato.ts    funciones puras: cifras, fechas, «Faltan 8.179 likes», partir el guion
  src/*.tsx         Cabecera, Corridas, Lista, Vivo (corrida en curso), Detalle y piezas comunes (ui.tsx)
  src/*.test.ts     tests de formato.ts y maquina.ts (Vitest)
  dist/             resultado de compilar; no se sube al repositorio
```

Para cambiar el dashboard se trabaja con dos terminales: `.venv\Scripts\python servidor.py` en una y `npm run dev --prefix web` en la otra. Se abre http://localhost:5173, que recarga al guardar y le pide los datos al servidor de Python del puerto 5000.

Qué cambió al pasar de la página anterior (HTML, CSS y JavaScript sin compilar) a esta:

- **Funcionamiento:** el mismo. Las rutas de la API, `maquina/` y `referentes.db` no se tocaron, y un enlace como `#gimnasios/W-GK9m5f7FA` sigue abriendo ese video. Lo nuevo es de uso: el modo oscuro y, en el teléfono, pasar de un video al siguiente desde la ficha; ordenar y filtrar por corrida ya existían.
- **Arquitectura:** aparece un paso de compilación y Node pasa a ser un requisito para construir, no para ejecutar: en marcha solo corre Python. `servidor.py` ya no sirve la carpeta `web/` sino `web/dist`.
- **Despliegue:** `render.yaml` suma la compilación a su `buildCommand`. El comando de arranque es el mismo.

El sistema visual (colores, tipografía y componentes) está descrito en [DESIGN.md](DESIGN.md).

## Nichos

Vienen los cuatro del enunciado en `nichos.json`. Para sumar otro se agrega una entrada y aparece sola en el selector y en el comando:

```json
"panaderias": {
  "nombre": "Panaderías",
  "negocio": "una panadería de barrio en Cali",
  "hashtags": ["panaderia", "bakery"]
}
```

## Cómo funciona

1. **Buscar** (`maquina/youtube.py`): lee la pestaña pública `youtube.com/hashtag/<hashtag>/shorts` con yt-dlp, hasta 400 Shorts por hashtag, sin clave.
2. **Filtrar** (`maquina/filtro.py`): compara las vistas y los likes exactos del video. Con los likes ocultos no pasa: `es_viral(2_431_604, None)` da `False`.
3. **Escribir** (`maquina/gemini.py`): Gemini ve el video desde su URL y devuelve de qué trata, la transcripción y el guion. También dice si el video es del nicho; un gol etiquetado con `#gym` se guarda como `fuera_de_nicho` y aparece entre los descartados. La duración del guion se comprueba por código: si el bloque que termina más tarde no cae entre el segundo 30 y el 60 (por ejemplo `16-22 s`), se rechaza y se prueba el otro modelo.
4. **Guardar** (`maquina/db.py`): SQLite en `referentes.db`. La clave primaria es plataforma + id del video, así que insertar dos veces `('youtube', 'FFIN-R3Zoes')` falla; y una restricción impide guardar un referente sin guion, por debajo del filtro o con un dato vacío (600.000 vistas y likes `NULL` da `CHECK constraint failed`).
5. **Repetir** (`maquina/corrida.py`): cada corrida salta los ids ya guardados y queda registrada con cuántos videos revisó y cuántos referentes nuevos trajo.
6. **Probar** (`maquina/prueba.py`): la corrida de prueba pasa por los pasos 2 a 5 con los videos guardados en lugar de YouTube y Gemini, sobre una base en memoria. `referentes.db` queda byte a byte igual después de una prueba.

## Límites conocidos

- Un video descartado por likes no se vuelve a revisar: si tenía 29.000 likes el día que se vio y luego llega a 40.000, no entra.
- Un video pertenece a un solo nicho: si se guardó en gimnasios como `fuera_de_nicho`, una corrida de celulares lo salta aunque salga en su hashtag.
- Cada corrida mira los primeros 400 Shorts de cada hashtag. Cuando ese tramo se agota, las corridas siguientes no traen nada hasta que YouTube cambie el listado; ahí toca sumar hashtags en `nichos.json`.
- 1 de los 16 guiones guardados no cumple la duración: el de `7J2-4Qx8nOc` termina en el segundo 22. Se guardó antes de que existiera la comprobación.
- Cada video se intenta con dos modelos de Gemini en orden (`gemini-3.8-flash` y luego `gemini-4-hydrogen`), porque uno solo cortó una corrida real con `503 … currently experiencing high demand`. La lista se cambia con la variable `GEMINI_MODELS`.
- El nivel gratis de Gemini da 20 peticiones al día en `gemini-3.8-flash`: la corrida 5 del 2026-12-05 se detuvo por eso. La base guardó solo el `503` del segundo modelo; el `429 … limit: 20 requests per day on Free Tier` del primero se vio al llamarlo aparte, y desde entonces se guardan los dos (la corrida 7 guardó el `429` de uno y el `503` del otro). Con ese cupo salen unas tres corridas de 5 referentes al día (estimado: cada corrida gasta 5 llamadas en referentes y alguna más en videos que no eran del nicho).
- Si aun así Gemini falla dos videos seguidos (clave inválida o cuota agotada), la corrida se detiene y muestra el error de cada modelo; lo que no alcanzó a tener guion no se guarda y se reintenta en la siguiente. Si Gemini responde pero el guion no sirve (termina en el segundo 22), el fallo es de ese video y la corrida sigue con el siguiente.
- Los reintentos van en el mismo orden, así que dos videos que Gemini no logre procesar frenan cada corrida en el mismo punto: las corridas 6 y 7 se detuvieron las dos en @PabloPol7 y @MarlonWireless (esa vez por cuota, `429`, y saturación, `503`). El código de error no sirve para separar «falla el video» de «falla la cuenta»: una clave inválida responde `400 … API key not valid` (medido con una clave falsa), y 400 es también el código genérico de una petición que el servicio no acepta.
- De un fallo suelto solo queda el aviso en pantalla («Falló la escritura del guion; se reintenta en la próxima corrida»); la base guarda el error del video que detuvo la corrida.
- Si YouTube niega el detalle de tres videos seguidos (por ejemplo `HTTP Error 429`), o de todos los que consultó aunque sean solo dos, la corrida se detiene con error en vez de quedar como «0 revisados».
- Si el servidor se cierra a mitad de una corrida, esa corrida queda sin hora de fin hasta que empieza la siguiente, que la cierra con lo que alcanzó a guardar (por ejemplo, 1 referente de 1 video) y el error «Interrumpida: el proceso se cerró antes de terminar». Los videos que revisó sin guardar no entran en esa cuenta.
- Una pestaña del dashboard que ya estaba abierta no se entera de una corrida lanzada desde otra pestaña o con `correr.py` hasta que se recarga; si ahí se pulsa «Corrida real» o «Corrida de prueba», la respuesta es «Ya hay una corrida en curso».
- La corrida de prueba solo existe en los nichos que ya tienen videos guardados: en real estate el botón «Corrida de prueba» sale desactivado y, por comando, responde «no tiene videos guardados». Y siempre empieza por los mismos, porque su base en memoria arranca vacía.
- El avance de una corrida es uno para todo el servidor: en el sitio publicado, dos visitantes ven la misma corrida de prueba y el segundo no puede lanzar otra hasta que termine.
- yt-dlp no es una API oficial: si YouTube cambia su página hay que actualizarlo (`pip install -U yt-dlp`).
