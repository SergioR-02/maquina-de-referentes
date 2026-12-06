---
name: Máquina de referentes
description: "Dashboard que deja comprobar a la vista que cada referente cumple el filtro y que cada corrida trae videos nuevos."
colors:
  papel: "#f2e8d9"
  arena: "#e6d9c5"
  tarjeta: "#ffffff"
  pozo: "#f7f1e8"
  riel: "#e6dccb"
  surco: "#ffffff"
  punto: "#9f8c70"
  tinta: "#1b1530"
  tinta-suave: "#5a5470"
  accion: "#2b44ff"
  accion-fuerte: "#1c2fd1"
  accion-texto: "#1c2fd1"
  accion-tenue: "#e7eaff"
  pasa: "#00a35c"
  pasa-texto: "#06713f"
  pasa-tenue: "#dcf5e6"
  falla: "#f0384a"
  falla-texto: "#b3182b"
  falla-tenue: "#ffe3e3"
  curso: "#ffb81f"
  curso-texto: "#7a4b00"
  curso-tenue: "#fff0cc"
  oscuro-papel: "#161128"
  oscuro-arena: "#3a3160"
  oscuro-tarjeta: "#261f42"
  oscuro-pozo: "#30284f"
  oscuro-riel: "#453b6e"
  oscuro-surco: "#120d22"
  oscuro-punto: "#8479b3"
  oscuro-tinta: "#f6eede"
  oscuro-tinta-suave: "#b8afd0"
  oscuro-accion: "#4f63ff"
  oscuro-accion-fuerte: "#3d50ea"
  oscuro-accion-texto: "#aeb9ff"
  oscuro-accion-tenue: "#2a2f73"
  oscuro-pasa: "#1fcf7c"
  oscuro-pasa-texto: "#6fe6ad"
  oscuro-pasa-tenue: "#113a2b"
  oscuro-falla: "#ff5468"
  oscuro-falla-texto: "#ffa0aa"
  oscuro-falla-tenue: "#4b1a26"
  oscuro-curso: "#ffc03d"
  oscuro-curso-texto: "#ffd684"
  oscuro-curso-tenue: "#45330e"
typography:
  display:
    fontFamily: "'Nunito Variable', ui-rounded, system-ui, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Nunito Variable', ui-rounded, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 900
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Nunito Variable', ui-rounded, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.25
  cifra-corrida:
    fontFamily: "'Nunito Variable', ui-rounded, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 900
    lineHeight: 1
    fontFeature: "'tnum'"
  cifra-grande:
    fontFamily: "'Nunito Variable', ui-rounded, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 900
    lineHeight: 1.25
    fontFeature: "'tnum'"
  cifra:
    fontFamily: "'Nunito Variable', ui-rounded, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 800
    lineHeight: 1.25
    fontFeature: "'tnum'"
  body:
    fontFamily: "'Nunito Variable', ui-rounded, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.45
    fontFeature: "'tnum'"
  label:
    fontFamily: "'Nunito Variable', ui-rounded, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 800
    lineHeight: 1.25
rounded:
  miniatura: "0.625rem"
  boton: "0.875rem"
  pozo: "1rem"
  fila: "1.125rem"
  tarjeta: "1.25rem"
  ficha: "1.5rem"
  pildora: "9999px"
spacing:
  punto: "0.25rem"
  fila: "0.5rem"
  tarjetas: "0.75rem"
  columnas: "1.25rem"
  margen-angosto: "1rem"
  margen: "2rem"
components:
  boton-principal:
    backgroundColor: "{colors.accion}"
    textColor: "{colors.tarjeta}"
    rounded: "{rounded.boton}"
    padding: "0 1.25rem"
    height: "2.75rem"
  boton-principal-hover:
    backgroundColor: "{colors.accion-fuerte}"
  boton-secundario:
    backgroundColor: "{colors.tarjeta}"
    textColor: "{colors.accion-texto}"
    rounded: "{rounded.boton}"
    padding: "0 1.25rem"
    height: "2.75rem"
  boton-secundario-hover:
    backgroundColor: "{colors.accion-tenue}"
  boton-tenue:
    backgroundColor: "{colors.accion-tenue}"
    textColor: "{colors.accion-texto}"
    rounded: "{rounded.boton}"
    padding: "0 1rem"
    height: "2.5rem"
  boton-tenue-hover:
    backgroundColor: "{colors.accion}"
    textColor: "{colors.tarjeta}"
  boton-tema:
    backgroundColor: "{colors.tarjeta}"
    textColor: "{colors.tinta-suave}"
    rounded: "{rounded.pildora}"
    size: "2.75rem"
  campo-maximo:
    backgroundColor: "{colors.tarjeta}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pildora}"
    padding: "0 0.25rem"
    height: "2.75rem"
  nicho-nav:
    backgroundColor: "{colors.arena}"
    textColor: "{colors.tinta-suave}"
    rounded: "{rounded.pildora}"
    padding: "0.5rem 1rem"
  nicho-nav-actual:
    backgroundColor: "{colors.tarjeta}"
    textColor: "{colors.tinta}"
  tarjeta-corrida:
    backgroundColor: "{colors.tarjeta}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.tarjeta}"
    padding: "1rem"
  pestana:
    textColor: "{colors.tinta-suave}"
    rounded: "{rounded.pildora}"
    padding: "0 1rem"
    height: "2.25rem"
  pestana-abierta:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.tarjeta}"
  fila-video:
    backgroundColor: "{colors.tarjeta}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.fila}"
    padding: "0.625rem 1rem 0.625rem 0.625rem"
  medidor:
    backgroundColor: "{colors.riel}"
    rounded: "{rounded.pildora}"
    height: "6px"
  etiqueta-pasa:
    backgroundColor: "{colors.pasa-tenue}"
    textColor: "{colors.pasa-texto}"
    rounded: "0.75rem"
    padding: "0.25rem 0.625rem"
  etiqueta-falla:
    backgroundColor: "{colors.falla-tenue}"
    textColor: "{colors.falla-texto}"
    rounded: "0.75rem"
    padding: "0.25rem 0.625rem"
  etiqueta-curso:
    backgroundColor: "{colors.curso-tenue}"
    textColor: "{colors.curso-texto}"
    rounded: "0.75rem"
    padding: "0.25rem 0.625rem"
  bloque-guion:
    backgroundColor: "{colors.pozo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pozo}"
    padding: "0.75rem 0.875rem"
  marca-tiempo:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.tarjeta}"
    rounded: "{rounded.miniatura}"
    padding: "0.125rem 0.5rem"
  ficha:
    backgroundColor: "{colors.tarjeta}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.ficha}"
    padding: "1.375rem"
---

# Sistema de diseño: Máquina de referentes

Este documento describe lo que está construido en `web/src` (React + Tailwind). Los valores salen de `web/src/index.css` (bloque `@theme` para el modo claro y `[data-tema="oscuro"]` para el oscuro) y de las clases de los componentes; si el código y este texto se contradicen, manda el código.

## Overview

**Norte: «Cada cifra contra su mínimo».** La máquina decide con dos números (500.000 vistas y 30.000 likes), así que la pantalla enseña cada cifra encima de una barra con una marca oscura en el mínimo: en la fila de @TheLyonBlackOfficiel, «2.069.383» va sobre una barra verde que pasa de largo la marca de 30.000; en la de @phappham3786, «21.821» va en rojo sobre una barra que se queda antes.

El mundo visual es el de una app de consumo cálida: papel arena de fondo, tarjetas blancas de esquinas amplias sin borde, tinta índigo muy oscura y cuatro colores vivos, cada uno con un solo oficio. Nació del boceto «App cálida» que eligió el usuario, con tres cambios que pidió: más personalidad, colores más vivos con mejor contraste y las barras con la marca del mínimo. Después pidió un modo oscuro: es el mismo mundo de noche, con el papel en índigo `#161128` y la tinta en crema `#f6eede`.

Características:

- **Un color, un oficio.** Cobalto es «se pulsa o está elegido» (el botón «Corrida real», el aro de la fila elegida); verde, «pasa el mínimo»; rojo coral, «no llega»; ámbar, «en curso o de prueba».
- **Cifras enteras.** «186.187.919» se escribe completo en la fila y en la ficha, con cifras tabulares para que las columnas cuadren.
- **Tarjetas sobre papel.** Todo lo que se puede leer o pulsar vive en una tarjeta (blanca de día, `#261f42` de noche); el papel solo separa.
- **Dos temas, los mismos nombres.** Ningún componente pregunta por el tema: `bg-tarjeta` o `text-pasa-texto` cambian de valor solos cuando `<html>` lleva `data-tema="oscuro"`.
- **Movimiento con motivo.** Lo único que se mueve solo son las barras al aparecer; lo demás responde a un clic (la píldora del nicho se desliza, las filas se reordenan).

## Colors

Todos están en `web/src/index.css` como `--color-<nombre>` y se usan con las clases de Tailwind `bg-<nombre>`, `text-<nombre>`, `ring-<nombre>`.

### Superficies

- **Papel** `#f2e8d9`: fondo de la página.
- **Arena** `#e6d9c5`: el surco de las píldoras de nicho y los huecos de carga.
- **Punto** `#9f8c70`: el aro de un video descartado en las tarjetas de corrida. Da 3,3:1 sobre la tarjeta (en oscuro, `#8479b3` da 4,0:1); con la arena daba 1,4:1 y en oscuro 1,3:1.
- **Tarjeta** `#ffffff`: corridas, filas, ficha, campo del máximo.
- **Pozo** `#f7f1e8`: bloques dentro de una tarjeta, como cada tramo del guion.
- **Riel** `#e6dccb`: el tramo vacío de las barras.
- **Surco** `#ffffff`: el tramo vacío cuando la barra va sobre un fondo de color, como la caja verde de «Vistas» en la ficha.

### Texto

- **Tinta** `#1b1530`: texto principal, la pestaña abierta y la marca de tiempo del guion. Sobre blanco da 17,5:1.
- **Tinta suave** `#5a5470`: títulos de video, fechas y rótulos. Da 7,1:1 sobre blanco, 5,9:1 sobre el papel y 5,1:1 sobre la arena, así que se puede usar en texto pequeño en las tres superficies.

### Los cuatro oficios

Cada uno tiene tres tonos: el vivo para rellenos, el «texto» para letras y el «tenue» para fondos. El cobalto tiene además un «fuerte» (`#1c2fd1`), que es el fondo del botón principal al pasar el cursor.

| Oficio | Vivo | Texto | Tenue | Ejemplo en pantalla |
|---|---|---|---|---|
| Acción y elección | `#2b44ff` | `#1c2fd1` | `#e7eaff` | Botón «Corrida real»; aro de 2 px de la fila elegida |
| Pasa el mínimo | `#00a35c` | `#06713f` | `#dcf5e6` | Barra de «2.069.383» likes; caja «Pasa el mínimo de 30.000» |
| No llega | `#f0384a` | `#b3182b` | `#ffe3e3` | «21.821» en rojo; etiqueta «Faltan 8.179 likes» |
| En curso o de prueba | `#ffb81f` | `#7a4b00` | `#fff0cc` | Punto que late junto a «Gimnasios»; aviso «Van 1 de 5 referentes» |

### Reglas con nombre

- **Regla «Un color, un oficio».** Ningún color hace dos trabajos: el verde nunca decora un botón y el cobalto nunca dice «pasa». Por eso «Copiar guion» es cobalto tenue y solo se vuelve verde dos segundos, cuando dice «Guion copiado».
- **Regla «Texto sobre tenue».** Las letras de color van siempre en el tono «texto» sobre su «tenue», nunca en el vivo: `#06713f` sobre `#dcf5e6` da 5,3:1, mientras que el verde vivo `#00a35c` sobre blanco daría 3,3:1 y solo vale para barras y puntos.

### Modo oscuro

Los mismos nombres, con estos valores (bloque `[data-tema="oscuro"]` de `web/src/index.css`):

| Nombre | Claro | Oscuro | Qué cambia |
|---|---|---|---|
| papel | `#f2e8d9` | `#161128` | El fondo pasa de arena a índigo de noche |
| tarjeta | `#ffffff` | `#261f42` | Las tarjetas son un paso más claras que el fondo, no más oscuras |
| pozo / riel / surco | `#f7f1e8` / `#e6dccb` / `#ffffff` | `#30284f` / `#453b6e` / `#120d22` | El riel aclara para verse sobre la tarjeta; el surco oscurece dentro de las cajas de color |
| arena / punto | `#e6d9c5` / `#9f8c70` | `#3a3160` / `#8479b3` | Surco de los nichos; aro de los videos descartados |
| tinta / tinta suave | `#1b1530` / `#5a5470` | `#f6eede` / `#b8afd0` | Texto crema: 13,4:1 sobre la tarjeta; el secundario, 7,4:1 |
| acción (vivo / fuerte / texto / tenue) | `#2b44ff` / `#1c2fd1` / `#1c2fd1` / `#e7eaff` | `#4f63ff` / `#3d50ea` / `#aeb9ff` / `#2a2f73` | El «texto» se separa del «fuerte»: de noche las letras cobalto son claras (8,2:1) y el fondo al pasar el cursor sigue oscuro |
| pasa (vivo / texto / tenue) | `#00a35c` / `#06713f` / `#dcf5e6` | `#1fcf7c` / `#6fe6ad` / `#113a2b` | «Pasa el mínimo de 30.000» da 8,2:1 sobre su caja |
| falla (vivo / texto / tenue) | `#f0384a` / `#b3182b` / `#ffe3e3` | `#ff5468` / `#ffa0aa` / `#4b1a26` | «Faltan 8.179 likes» da 7,4:1 |
| curso (vivo / texto / tenue) | `#ffb81f` / `#7a4b00` / `#fff0cc` | `#ffc03d` / `#ffd684` / `#45330e` | «Van 1 de 5 referentes» da 8,8:1 |

El texto peor parado del modo oscuro es el blanco sobre el botón cobalto, con 4,6:1; el del modo claro, la tinta suave sobre la arena, con 5,1:1.

- **Regla «Lo que va encima usa el nombre de abajo».** El texto sobre un fondo de tinta se escribe `text-tarjeta`, no `text-white`: la pestaña abierta es tinta con letra blanca de día y crema con letra índigo de noche. `text-white` queda solo sobre el cobalto vivo y sobre la foto del Short, que no cambian de tema.
- **El tema lo pone `index.html` antes de pintar**: lo último elegido con el botón (guardado en `localStorage` como `tema`) o, si nunca se tocó, el del sistema. Con el sistema en oscuro y «claro» guardado, la página abre en claro.

## Typography

Una sola familia, **Nunito** en su versión variable (pesos de 200 a 1000), servida desde el propio sitio con `@fontsource-variable/nunito`. Redonda y amable, sostiene el tono de app de consumo; la jerarquía sale del peso y del tamaño, no de cambiar de letra.

### Jerarquía

| Rol | Tamaño | Peso | Dónde |
|---|---|---|---|
| Display | 2,125 rem | 900 | El nombre del nicho: «Gimnasios» |
| Cifra de corrida | 2 rem | 900 | El «5» de cada tarjeta de corrida |
| Cifra grande | 1,625 rem | 900 | Vistas y likes en la ficha: «186.187.919» |
| Headline | 1,375 rem | 900 | La cuenta en la ficha: «@TheLyonBlackOfficiel» |
| Marca | 1,25 rem | 900 | «Máquina de referentes» |
| Title | 1,125 rem | 800 | «Guion para un gimnasio de barrio en Bogotá» |
| Cifra | 1,0625 rem | 800 | Vistas y likes en cada fila |
| Body | 0,9375 rem | 500 | Texto corriente; 700–800 para cuentas y botones |
| Label | 0,8125 rem | 800 | Rótulos de columna, etiquetas, título del video (500) |

### Reglas con nombre

- **Regla «Cifras tabulares».** `font-variant-numeric: tabular-nums` está puesto en `body`: «53.837.946» y «38.149.318» ocupan el mismo ancho y las columnas de la lista quedan alineadas a la derecha.
- **Regla «El apretado tiene tope».** El espaciado negativo solo va en display (−0,02 em) y headline (−0,01 em); el texto corriente no se aprieta.

## Layout

- **Dos columnas desde 80 rem** (`xl`): la lista a la izquierda (el ancho que sobre) y la ficha a la derecha, fija en 33 rem, o 35 rem desde 96 rem. A 1440 px la lista mide 818 px y la ficha 528.
- **Por debajo de 80 rem, una columna**: la ficha baja debajo de la lista y, al tocar una fila, la página se desplaza hasta ella. Ahí la ficha abre con «Lista» (vuelve a la fila elegida) y dos flechas con el puesto, «4 de 15», para pasar al video anterior o al siguiente.
- **Por debajo de 40 rem** (`sm`), cada fila pasa de una línea a tres: miniatura y cuenta; las dos cifras con su barra, cada una con su nombre («vistas», «likes») porque ya no hay encabezado de columnas; y la fecha o el motivo.
- **Los botones de corrida van junto al nombre del nicho**, no en la barra superior: «Corrida real» lanza la corrida de «Gimnasios», y los cuatro nombres reales de nicho ocupan 860 px de la barra. Arriba a la derecha queda el botón de tema; por debajo de 84 rem los nichos bajan a su propia fila.
- **La ficha termina dentro de la pantalla**: mide como mucho el alto de la ventana menos 5,875 rem (la cabecera y el margen), se desplaza por dentro y su borde inferior se desvanece cuando el guion sigue. A 1440 × 900 se ven dos tramos enteros del guion junto al Short.
- **Un nicho sin videos ocupa una sola columna**, sin tira de corridas ni ficha: en «Email marketing» hay una única caja que dice qué falta y ofrece «Ver Gimnasios, con 15 referentes».
- **Las corridas son una tira que se desplaza**: caben cinco tarjetas a 1440 px; con más, la tira arranca mostrando la más nueva.
- Márgenes laterales de 2 rem (1 rem en teléfono); 0,5 rem entre filas, 0,75 rem entre tarjetas de corrida y 1,25 rem entre columnas.

## Elevation & Depth

La profundidad se declara una sola vez, con sombra y sin borde. Hay dos alturas:

- **Tarjeta** (`--shadow-tarjeta`): `0 1px 2px rgb(27 21 48 / 0.05), 0 10px 24px -16px rgb(27 21 48 / 0.22)`. Es la sombra en reposo de corridas, filas y ficha.
- **Alta** (`--shadow-alta`): `0 2px 4px rgb(27 21 48 / 0.05), 0 16px 32px -16px rgb(27 21 48 / 0.3)`. Al pasar el cursor por una fila o una tarjeta de corrida, y en las ayudas flotantes.

Los colores de las dos sombras son variables (`--sombra-fina`, `--sombra`, `--sombra-alta`, `--filo`). En modo oscuro pasan a negro (`rgb(0 0 0 / 0.6)` la de reposo) y, como una sombra apenas se ve sobre un fondo `#161128`, la altura la da el tono de la tarjeta; al pasar el cursor la fila gana además un filo interior crema de 1 px (`--filo`), que de día es transparente.

### Reglas con nombre

- **Regla «El aro no es sombra».** Lo elegido se marca con un aro cobalto de 2 px (`ring-2 ring-accion`) y lo que tiene el foco del teclado, con un contorno cobalto de 2 px separado 2 px. Ninguno de los dos cambia la altura: la fila de @Zantumm elegida sigue con la misma sombra que sus vecinas.

## Shapes

Esquinas amplias que crecen con el tamaño de la pieza: 0,625 rem la miniatura y la marca de tiempo, 0,875 rem los botones, 1 rem los pozos, 1,125 rem las filas, 1,25 rem las tarjetas y 1,5 rem la ficha. La píldora completa queda para los controles pequeños: nichos, pestañas, el campo del máximo, los puntos y las barras.

El Short se muestra siempre en 9:16, con esquinas de 1,125 rem.

## Components

### Botones

- **Principal** («Corrida real»): cobalto con letra blanca, 2,75 rem de alto y una sombra cobalto bajo él. Es el único botón relleno de cobalto en reposo. Sin clave de Gemini en el servidor, «Corrida de prueba» toma este aspecto porque pasa a ser la única corrida posible.
- **Secundario** («Corrida de prueba»): blanco con letra cobalto; al pasar el cursor, cobalto tenue.
- **Tenue** («Copiar guion», «Ver todas las corridas», «Solo la corrida 4 ✕»): cobalto tenue con letra cobalto; al pasar el cursor se rellena de cobalto.
- Mientras hay una corrida en curso los dos botones de corrida se desactivan; el de la corrida que está en marcha conserva su color y dice «Probando…» o «Corriendo…» con un círculo que gira. «Corrida de prueba» también se desactiva en un nicho sin videos guardados, porque no tendría qué repetir.
- **Tema**: círculo de 2,75 rem del color de la tarjeta, arriba a la derecha, con una luna (pasar a oscuro) o un sol (pasar a claro).

### Campo del máximo

Una píldora blanca con «−», el número y «+» (`NumberField` de Base UI, de 1 a 20). El número también se puede escribir.

### Navegación de nichos

Píldoras dentro de un surco arena. La del nicho abierto es blanca y se desliza de una a otra al cambiar. Cada una lleva su cuenta de referentes («15») y, si su corrida está en curso, un punto ámbar que late.

### Tarjeta de corrida

Nombre, hora, el número de referentes nuevos en grande, «referentes nuevos de 8 videos» y un punto por video revisado: lleno y verde si quedó como referente, un aro vacío si se descartó (se distinguen por la forma, no solo por el color), ámbar latiendo mientras se escribe su guion y un punto a mitad de tamaño si no llegó a guardarse; el punto cambia de color en medio segundo cuando el video pasa a referente. Al pie, en cobalto, lo que hace el clic: «Ver sus videos», «Ver todas» si ya está elegida o «Ver su avance» si está en curso. Pulsarla filtra la lista y le pone el aro cobalto. La de una prueba terminada lleva la etiqueta ámbar «No se guardó».

### Pestañas

«Referentes 15», «Descartados 34» y, mientras exista, la de la corrida («Prueba en curso»). La abierta lleva una píldora de tinta que se desliza hasta la que se pulsa (`Tabs.Indicator` de Base UI).

### Medidor (firma)

Una barra de 6 px (8 px en la ficha) sobre un riel arena. Se llena hasta el valor en escala logarítmica, verde si pasa y roja si no, y una marca de tinta de 3 px señala el mínimo. La escala es fija: vistas de 100.000 a 1.000 millones y likes de 1.000 a 10 millones, así que la marca de 500.000 vistas cae al 17,5 % y la de 30.000 likes al 36,9 %. Al aparecer, cada barra crece desde cero en 0,8 s, 35 ms después de la anterior. En modo oscuro la marca es crema con un filo de 1,5 px del color del fondo (`--color-contorno`), porque sin él se perdía sobre el verde: crema contra `#1fcf7c` da 1,8:1. Como la escala no es proporcional, la lista lo dice al pie: «cada cuarto de barra multiplica la cifra por 10».

### Fila de video

Una tarjeta por video: miniatura, cuenta y título, vistas y likes con su medidor y, al final, la fecha (referentes) o una etiqueta roja con el motivo (descartados: «Faltan 8.179 likes», «Likes ocultos», «No es del nicho»).

### Etiqueta

Rectángulo de esquinas de 0,75 rem con letra de 0,8125 rem y peso 800, en los tonos pasa, falla, curso o neutro. La de «en curso» lleva delante un punto ámbar que late.

### Ficha

El Short a la izquierda (190 px de ancho) con el botón «Reproducir el original» sobre un degradado negro en el pie de la miniatura; a la derecha la cuenta, el título, las dos cifras grandes en una caja verde tenue o roja tenue según pasen (el nombre a la izquierda y «Pasa el mínimo de 500.000» a la derecha, en la misma línea), y cuatro datos (publicado, duración, hashtag, corrida). Debajo va primero el guion, para leerlo junto al Short: un pozo por tramo, con la marca de tiempo en tinta y los rótulos «Se dice» y «Se ve». Después, «De qué trata el original» y «Lo que dice el original».

Mientras está abierta la pestaña de una corrida, la ficha no muestra ningún video y lo dice: «Mientras miras el avance de la corrida no hay un video elegido…».

### Avisos y vacíos

El avance de una corrida es una caja ámbar tenue con el titular «Van 1 de 5 referentes» y una barra de avance; al terminar pasa a verde tenue, o a roja tenue si se detuvo. Una corrida de prueba es ámbar de principio a fin, también terminada («La corrida de prueba terminó con 5 referentes entre 23 videos revisados»), porque no guardó nada y el verde queda para lo guardado. Un vacío es una sola tarjeta que dice qué falta y qué hacer: «La corrida 3 no trajo referentes nuevos» con el botón «Ver todas las corridas».

### Marca

Un cuadro de 2 rem del color de la tarjeta con el medidor en pequeño: riel, barra verde que pasa de largo y la señal de tinta. Usa los mismos colores con el mismo oficio que en la lista, así que también cambia con el tema. `PRODUCT.md` dice que el producto no tiene logotipo: esto es el dibujo de su propia barra, no una identidad inventada, y se puede quitar sin tocar nada más (`Marca` en `web/src/Cabecera.tsx`).

## Do's and Don'ts

### Sí

- Sí: pon cada cifra sobre su medidor, como «632.461» sobre la barra verde con la marca de 30.000.
- Sí: usa el tono «texto» sobre el «tenue» para las letras de color, como «Faltan 8.179 likes» en `#b3182b` sobre `#ffe3e3`.
- Sí: da a cada estado su texto además de su color: la corrida 3 dice «Se detuvo antes», no solo se pinta de rojo.
- Sí: deja que el movimiento responda a una acción: al ordenar por likes, @jynfits sube al segundo puesto deslizándose.
- Sí: escribe en la tarjeta lo que hace su clic, en cobalto: «Ver sus videos» bajo los puntos de la corrida 4.

### No

- No: abrevies un número. «186 M» esconde justo lo que el evaluador viene a comprobar; se escribe «186.187.919».
- No: uses el cobalto para algo que no se pulsa ni está elegido, ni el verde para adornar: en esta pantalla verde significa «pasa el mínimo».
- No: añadas borde a una tarjeta que ya tiene sombra, ni sombra a un pozo: la altura se declara una vez.
- No: abras la pantalla con una fila de indicadores sobre una tabla gris: lo primero que se ve es el nicho, sus corridas y la lista con sus barras.
- No: escribas un color fijo en un componente. `text-white` sobre `bg-tinta` dejaba letra blanca sobre crema en modo oscuro; se escribe `text-tarjeta`.
- No: pintes de verde algo que no se guardó: la prueba terminada con «5 referentes» va en ámbar.
