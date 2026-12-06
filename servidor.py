"""Dashboard web: sirve la página compilada de `web/dist` y una API JSON sobre `referentes.db`."""
import threading
from contextlib import closing
from pathlib import Path

from flask import Flask, request, send_from_directory

from maquina import db, gemini, nichos, prueba
from maquina.corrida import correr
from maquina.filtro import MIN_LIKES, MIN_VISTAS

# La página es una app de React: su código está en `web/src` y lo que se sirve es el resultado
# de compilarla (`npm run build` deja `index.html` y sus archivos en `web/dist`).
PAGINA = Path(__file__).resolve().parent / "web" / "dist"

app = Flask(__name__, static_folder=None)

# Solo una corrida a la vez. Dos a la vez leerían la misma lista de videos ya guardados,
# revisarían el mismo Short y la segunda fallaría al guardarlo (clave primaria repetida).
CANDADO = threading.Lock()
EN_CURSO = {"activa": False, "prueba": False, "nicho": None, "max": None, "corrida_id": None, "videos": [], "resultado": None}


def _foto():
    with CANDADO:
        return {**EN_CURSO, "videos": [dict(v) for v in EN_CURSO["videos"]]}


@app.after_request
def sin_marcos(respuesta):
    # Ninguna otra página puede incrustar el dashboard: sin esto, una web ajena podría ponerlo
    # en un marco invisible y hacer que un clic cayera sobre «Corrida real».
    respuesta.headers["Content-Security-Policy"] = "frame-ancestors 'none'"
    return respuesta


@app.get("/")
def pagina():
    if not (PAGINA / "index.html").exists():
        return "Falta compilar la página: entra en la carpeta web y ejecuta «npm ci» y «npm run build».", 503
    return send_from_directory(PAGINA, "index.html")


@app.get("/<path:archivo>")
def archivo_de_la_pagina(archivo):
    return send_from_directory(PAGINA, archivo)


@app.get("/api/nichos")
def lista_nichos():
    with closing(db.conectar()) as con:
        referentes = dict(con.execute(
            "SELECT nicho, COUNT(*) FROM videos WHERE estado = 'referente' GROUP BY nicho"
        ).fetchall())
    return {
        "filtro": {"vistas": MIN_VISTAS, "likes": MIN_LIKES},
        # Sin clave de Gemini (el sitio público) la página solo ofrece la corrida de prueba.
        "corrida_real": gemini.clave_lista(),
        "nichos": [
            {"id": clave, **nicho, "referentes": referentes.get(clave, 0)}
            for clave, nicho in nichos.cargar().items()
        ],
    }


@app.get("/api/nichos/<nicho_id>")
def nicho(nicho_id):
    if nicho_id not in nichos.cargar():
        return {"error": f"No existe el nicho «{nicho_id}»."}, 404
    with closing(db.conectar()) as con:
        videos = con.execute(
            "SELECT * FROM videos WHERE nicho = ? ORDER BY corrida_id DESC, vistas DESC", (nicho_id,)
        ).fetchall()
        return {
            "corridas": [dict(c) for c in db.corridas(con, nicho_id)],
            "videos": [dict(v) for v in videos],
        }


@app.get("/api/corrida")
def corrida_en_curso():
    return _foto()


@app.post("/api/nichos/<nicho_id>/corridas")
def lanzar(nicho_id):
    if nicho_id not in nichos.cargar():
        return {"error": f"No existe el nicho «{nicho_id}»."}, 404
    # get_json exige Content-Type JSON; así un formulario de otra página abierta en el
    # navegador no puede lanzar corridas (recibe 415) y gastar la cuota de Gemini.
    cuerpo = request.get_json()
    cuerpo = cuerpo if isinstance(cuerpo, dict) else {}  # un `[]` daba error 500
    max_nuevos = cuerpo.get("max")
    if type(max_nuevos) is not int or not 1 <= max_nuevos <= 20:
        return {"error": "El máximo de referentes debe ser un número entre 1 y 20."}, 400
    # La corrida de prueba repite videos guardados: no llama a Gemini y por eso no pide clave.
    grabados = None
    if cuerpo.get("prueba") is True:
        try:
            grabados = prueba.grabados(nicho_id)
        except prueba.SinGrabaciones as e:
            return {"error": str(e)}, 400
    elif not gemini.clave_lista():
        return {"error": "Falta la clave de Gemini: copia .env.example a .env y pega GEMINI_API_KEY."}, 400
    with CANDADO:
        if EN_CURSO["activa"]:
            return {"error": "Ya hay una corrida en curso. Espera a que termine."}, 409
        EN_CURSO.update(
            activa=True, prueba=grabados is not None, nicho=nicho_id, max=max_nuevos,
            corrida_id=None, videos=[], resultado=None,
        )
    threading.Thread(target=_trabajar, args=(nicho_id, max_nuevos, grabados), daemon=True).start()
    return _foto(), 202


def _trabajar(nicho_id, max_nuevos, grabados):
    def avisar(video, estado):
        # Un video avisa una o dos veces ("escribiendo" y luego su resultado): la segunda
        # vez se actualiza su fila en vez de añadir otra.
        with CANDADO:
            filas = EN_CURSO["videos"]
            if filas and filas[-1]["video_id"] == video["video_id"]:
                filas[-1]["estado"] = estado
            else:
                filas.append({**video, "estado": estado})

    def al_abrir(corrida_id):
        with CANDADO:
            EN_CURSO["corrida_id"] = corrida_id

    try:
        if grabados is None:
            resultado = correr(nicho_id, max_nuevos, avisar=avisar, al_abrir=al_abrir)
        else:
            resultado = prueba.correr(nicho_id, max_nuevos, grabados, avisar=avisar)
    except db.CorridaEnCurso as e:  # ya corre una lanzada con `correr.py`
        resultado = {"error": str(e)}
    except Exception as e:  # p. ej. YouTube sin conexión: la página lo muestra en vez de quedarse esperando
        resultado = {"error": f"{type(e).__name__}: {e}"}
    with CANDADO:
        EN_CURSO.update(activa=False, resultado=resultado)


if __name__ == "__main__":
    app.run(port=5000)
