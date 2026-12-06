import threading
import time

import pytest

import servidor
from maquina import db


@pytest.fixture
def cliente(tmp_path, monkeypatch):
    ruta = tmp_path / "prueba.db"
    conectar = db.conectar  # el original: `servidor.db` es este mismo módulo
    monkeypatch.setattr(db, "conectar", lambda: conectar(ruta))
    monkeypatch.setattr(servidor.gemini, "clave_lista", lambda: True)
    servidor.EN_CURSO.update(activa=False, nicho=None, videos=[], resultado=None)
    return servidor.app.test_client()


def esperar_fin(cliente):
    for _ in range(100):
        foto = cliente.get("/api/corrida").json
        if not foto["activa"]:
            return foto
        time.sleep(0.02)
    raise AssertionError("la corrida no terminó")


def test_el_nicho_devuelve_corridas_y_videos(cliente):
    con = db.conectar()
    corrida_id = db.abrir_corrida(con, "gimnasios")
    db.guardar_video(
        con, plataforma="youtube", video_id="a", nicho="gimnasios", estado="no_viral",
        corrida_id=corrida_id, url="u", vistas=900_000, likes=29_999,
    )
    db.cerrar_corrida(con, corrida_id, 1, 0, None)

    datos = cliente.get("/api/nichos/gimnasios").json

    assert [c["revisados"] for c in datos["corridas"]] == [1]
    assert [(v["video_id"], v["estado"], v["likes"]) for v in datos["videos"]] == [("a", "no_viral", 29_999)]
    assert cliente.get("/api/nichos/no_existe").status_code == 404


def test_la_corrida_muestra_cada_video_una_sola_vez_con_su_ultimo_estado(cliente, monkeypatch):
    def correr_falso(nicho_id, max_nuevos, avisar, al_abrir):
        al_abrir(7)
        avisar({"video_id": "a", "vistas": 900_000, "likes": 100}, "no_viral")
        avisar({"video_id": "b", "vistas": 900_000, "likes": 50_000}, "escribiendo")
        avisar({"video_id": "b", "vistas": 900_000, "likes": 50_000}, "referente")
        return {"corrida_id": 1, "revisados": 2, "nuevos": 1, "error": None}

    monkeypatch.setattr(servidor, "correr", correr_falso)

    lanzada = cliente.post("/api/nichos/gimnasios/corridas", json={"max": 3})
    assert (lanzada.status_code, lanzada.json["max"]) == (202, 3)  # la página muestra «van 1 de 3»
    foto = esperar_fin(cliente)

    assert [(v["video_id"], v["estado"]) for v in foto["videos"]] == [("a", "no_viral"), ("b", "referente")]
    assert foto["resultado"]["nuevos"] == 1
    assert foto["corrida_id"] == 7  # la página sabe qué barra es la que está en curso


def test_no_se_lanza_una_segunda_corrida_ni_una_peticion_mal_formada(cliente, monkeypatch):
    soltar = threading.Event()
    monkeypatch.setattr(servidor, "correr", lambda *a, **k: soltar.wait(5) and {"error": None})

    assert cliente.post("/api/nichos/gimnasios/corridas", json={"max": 0}).status_code == 400
    assert cliente.post("/api/nichos/gimnasios/corridas", data={"max": "3"}).status_code == 415  # formulario
    assert cliente.post("/api/nichos/gimnasios/corridas", json=[]).status_code == 400  # antes: error 500
    assert cliente.post("/api/nichos/gimnasios/corridas", json={"max": 3}).status_code == 202
    assert cliente.post("/api/nichos/gimnasios/corridas", json={"max": 3}).status_code == 409
    soltar.set()
    esperar_fin(cliente)


def test_ninguna_otra_pagina_puede_incrustar_el_dashboard(cliente):
    assert cliente.get("/").headers["Content-Security-Policy"] == "frame-ancestors 'none'"


def test_si_la_corrida_revienta_la_pagina_recibe_el_error(cliente, monkeypatch):
    def sin_red(*a, **k):
        raise ConnectionError("sin conexión")

    monkeypatch.setattr(servidor, "correr", sin_red)

    cliente.post("/api/nichos/gimnasios/corridas", json={"max": 3})

    assert esperar_fin(cliente)["resultado"]["error"] == "ConnectionError: sin conexión"


def test_la_corrida_de_prueba_no_pide_clave_y_la_real_si(cliente, monkeypatch):
    monkeypatch.setattr(servidor.gemini, "clave_lista", lambda: False)  # como en el sitio público
    monkeypatch.setattr(servidor.prueba, "grabados", lambda nicho_id: ["fila"])
    monkeypatch.setattr(
        servidor.prueba, "correr",
        lambda nicho_id, max_nuevos, grabados, avisar: {"corrida_id": None, "revisados": 0, "nuevos": 0, "error": None},
    )

    assert cliente.get("/api/nichos").json["corrida_real"] is False  # la página esconde «Corrida real»
    assert cliente.post("/api/nichos/gimnasios/corridas", json={"max": 3}).status_code == 400
    lanzada = cliente.post("/api/nichos/gimnasios/corridas", json={"max": 3, "prueba": True})
    assert (lanzada.status_code, lanzada.json["prueba"]) == (202, True)
    assert esperar_fin(cliente)["corrida_id"] is None  # no hay barra guardada que marcar «en curso»


def test_la_prueba_no_se_lanza_en_un_nicho_sin_videos_guardados(cliente):
    respuesta = cliente.post("/api/nichos/real_estate/corridas", json={"max": 3, "prueba": True})

    assert respuesta.status_code == 400
    assert "no tiene videos guardados" in respuesta.json["error"]


def test_sin_compilar_la_pagina_lo_dice_y_compilada_la_sirve(cliente, tmp_path, monkeypatch):
    monkeypatch.setattr(servidor, "PAGINA", tmp_path)
    falta = cliente.get("/")
    assert falta.status_code == 503 and "npm run build" in falta.get_data(as_text=True)

    (tmp_path / "index.html").write_text("<title>Máquina de referentes</title>", encoding="utf-8")
    (tmp_path / "assets").mkdir()
    (tmp_path / "assets" / "app.js").write_text("console.log(1)", encoding="utf-8")
    assert "Máquina de referentes" in cliente.get("/").get_data(as_text=True)
    assert cliente.get("/assets/app.js").status_code == 200
    assert cliente.get("/assets/no-existe.js").status_code == 404
    # La API sigue mandando sobre la ruta comodín de los archivos.
    assert cliente.get("/api/corrida").is_json
