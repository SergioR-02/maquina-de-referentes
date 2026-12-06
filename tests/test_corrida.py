import sqlite3

import pytest
from yt_dlp.utils import DownloadError

from maquina import db
from maquina.corrida import correr
from maquina.gemini import Analisis, GuionInvalido


class FuenteFalsa:
    """Devuelve el mismo listado para cualquier hashtag, como si un video saliera en varios."""

    PLATAFORMA = "youtube"

    def __init__(self, videos):
        self.videos = videos  # {video_id: (vistas, likes)}
        self.detalles_pedidos = []

    def listar_shorts(self, hashtag):
        return [{"video_id": v, "vistas_aprox": vistas} for v, (vistas, _) in self.videos.items()]

    def detalle(self, video_id):
        self.detalles_pedidos.append(video_id)
        vistas, likes = self.videos[video_id]
        return {
            "video_id": video_id, "url": f"https://www.youtube.com/shorts/{video_id}",
            "cuenta": "@cuenta", "titulo": "t", "fecha": "2026-10-30",
            "vistas": vistas, "likes": likes, "duracion_s": 25,
        }


def analisis_ok(url, nicho):
    return Analisis(es_del_nicho=True, de_que_trata="rutina", transcripcion="hola", guion=["0-3 s | DICE: hola", "3-30 s | DICE: adiós"])


@pytest.fixture
def con():
    return db.conectar(":memory:")


def estados(con):
    return dict(con.execute("SELECT video_id, estado FROM videos").fetchall())


def test_cada_corrida_trae_nuevos_y_no_repite(con):
    fuente = FuenteFalsa({f"v{i}": (900_000, 50_000) for i in range(5)})

    primera = correr("gimnasios", 2, con=con, fuente=fuente, analizar=analisis_ok)
    segunda = correr("gimnasios", 2, con=con, fuente=fuente, analizar=analisis_ok)
    tercera = correr("gimnasios", 2, con=con, fuente=fuente, analizar=analisis_ok)

    assert [primera["nuevos"], segunda["nuevos"], tercera["nuevos"]] == [2, 2, 1]
    guion = con.execute("SELECT guion FROM videos WHERE video_id = 'v0'").fetchone()[0]
    assert guion == "0-3 s | DICE: hola\n3-30 s | DICE: adiós"  # un bloque por línea
    assert estados(con) == {f"v{i}": "referente" for i in range(5)}
    assert sorted(fuente.detalles_pedidos) == [f"v{i}" for i in range(5)]  # ninguno se revisó dos veces


def test_solo_pasa_lo_que_cumple_los_dos_numeros(con):
    fuente = FuenteFalsa({
        "pasa": (500_000, 30_000),
        "pocos_likes": (900_000, 29_999),
        "likes_ocultos": (900_000, None),
        "pocas_vistas": (499_000, 80_000),
    })

    resumen = correr("gimnasios", 5, con=con, fuente=fuente, analizar=analisis_ok)

    assert resumen["nuevos"] == 1
    assert estados(con) == {"pasa": "referente", "pocos_likes": "no_viral", "likes_ocultos": "no_viral"}
    assert "pocas_vistas" not in fuente.detalles_pedidos


def test_fuera_de_nicho_no_es_referente(con):
    fuente = FuenteFalsa({"gol": (900_000, 50_000)})

    def no_es_del_nicho(url, nicho):
        return Analisis(es_del_nicho=False, de_que_trata="un gol", transcripcion="", guion=[])

    assert correr("gimnasios", 5, con=con, fuente=fuente, analizar=no_es_del_nicho)["nuevos"] == 0
    assert estados(con) == {"gol": "fuera_de_nicho"}


def test_si_gemini_falla_no_se_guarda_y_se_reintenta(con):
    fuente = FuenteFalsa({f"v{i}": (900_000, 50_000) for i in range(4)})

    def sin_cuota(url, nicho):
        raise RuntimeError("429 cuota agotada")

    fallida = correr("gimnasios", 5, con=con, fuente=fuente, analizar=sin_cuota)

    assert fallida["nuevos"] == 0
    assert "dos veces seguidas" in fallida["error"]
    assert fuente.detalles_pedidos == ["v0", "v1"]  # se detuvo, no recorrió los 4
    assert estados(con) == {}

    assert correr("gimnasios", 5, con=con, fuente=fuente, analizar=analisis_ok)["nuevos"] == 4


def test_la_base_rechaza_duplicados_y_referentes_bajo_el_filtro(con):
    corrida_id = db.abrir_corrida(con, "gimnasios")
    fila = dict(
        plataforma="youtube", video_id="a", nicho="gimnasios", estado="referente",
        corrida_id=corrida_id, url="u", vistas=600_000, likes=40_000, guion="g",
    )
    db.guardar_video(con, **fila)

    with pytest.raises(sqlite3.IntegrityError):
        db.guardar_video(con, **fila)
    with pytest.raises(sqlite3.IntegrityError):
        db.guardar_video(con, **{**fila, "video_id": "b", "vistas": 499_999})
    with pytest.raises(sqlite3.IntegrityError):
        db.guardar_video(con, **{**fila, "video_id": "c", "guion": None})
    with pytest.raises(sqlite3.IntegrityError):
        db.guardar_video(con, **{**fila, "video_id": "d", "likes": None})  # sin dato, no pasa
    with pytest.raises(sqlite3.IntegrityError):
        db.guardar_video(con, **{**fila, "video_id": "e", "vistas": "sin dato"})


def test_si_el_listado_no_trae_las_vistas_se_consulta_el_detalle(con):
    fuente = FuenteFalsa({"sin_dato": (700_000, 40_000)})
    fuente.listar_shorts = lambda hashtag: [{"video_id": "sin_dato", "vistas_aprox": None}]

    assert correr("gimnasios", 5, con=con, fuente=fuente, analizar=analisis_ok)["nuevos"] == 1


def test_si_youtube_niega_el_detalle_la_corrida_queda_con_error(con):
    fuente = FuenteFalsa({f"v{i}": (900_000, 50_000) for i in range(5)})

    def bloqueado(video_id):
        fuente.detalles_pedidos.append(video_id)
        raise DownloadError("HTTP Error 429: Too Many Requests")

    fuente.detalle = bloqueado

    resumen = correr("gimnasios", 5, con=con, fuente=fuente, analizar=analisis_ok)

    assert resumen["revisados"] == 0
    assert "tres videos seguidos" in resumen["error"]  # antes quedaba como «nada nuevo», sin error
    assert fuente.detalles_pedidos == ["v0", "v1", "v2"]


def test_si_youtube_niega_los_unicos_candidatos_tambien_queda_con_error(con):
    fuente = FuenteFalsa({"v0": (900_000, 50_000), "v1": (900_000, 50_000)})

    def bloqueado(video_id):
        raise DownloadError("HTTP Error 429: Too Many Requests")

    fuente.detalle = bloqueado

    resumen = correr("gimnasios", 5, con=con, fuente=fuente, analizar=analisis_ok)

    assert resumen["revisados"] == 0
    assert "ninguno de los 2" in resumen["error"]  # con solo dos fallos no se llegaba al tercero


def test_una_corrida_abandonada_se_cierra_al_abrir_la_siguiente(con):
    abandonada = db.abrir_corrida(con, "gimnasios")  # el proceso se cerró antes de cerrar_corrida
    fila = dict(plataforma="youtube", nicho="gimnasios", corrida_id=abandonada, url="u", vistas=900_000)
    db.guardar_video(con, video_id="a", estado="referente", likes=50_000, guion="g", **fila)
    db.guardar_video(con, video_id="b", estado="no_viral", likes=100, **fila)

    db.abrir_corrida(con, "celulares")

    c = con.execute("SELECT * FROM corridas WHERE id = ?", (abandonada,)).fetchone()
    assert (c["revisados"], c["nuevos"]) == (2, 1)  # antes: 0 y 0 para siempre
    assert c["fin"] and c["error"].startswith("Interrumpida")


def test_dos_corridas_no_corren_a_la_vez_sobre_la_misma_base(tmp_path):
    del_dashboard = db.conectar(tmp_path / "base.db")
    del_comando = db.conectar(tmp_path / "base.db")
    cerrojo = db.cerrojo_de_corrida(del_dashboard)

    with pytest.raises(db.CorridaEnCurso):  # antes: las dos revisaban los mismos videos
        db.cerrojo_de_corrida(del_comando)

    cerrojo.close()
    db.cerrojo_de_corrida(del_comando).close()  # al terminar la primera, la otra ya puede
    del_dashboard.close()
    del_comando.close()


def test_la_corrida_publica_su_id_al_abrirse(con):
    fuente = FuenteFalsa({"v0": (900_000, 50_000)})
    abiertas = []

    resumen = correr("gimnasios", 5, con=con, fuente=fuente, analizar=analisis_ok, al_abrir=abiertas.append)

    assert abiertas == [resumen["corrida_id"]]


def test_un_guion_fuera_de_30_a_60_segundos_se_rechaza():
    base = dict(es_del_nicho=True, de_que_trata="x", transcripcion="")

    assert Analisis(**base, guion=["00:00 - 00:07 | DICE: a", "00:36 - 00:45 | DICE: b"]).guion  # 45 s: vale
    for malo in (
        ["0-7 s | DICE: a", "16-22 s | DICE: b"],  # 22 s, como el guion real de 7J2-4Qx8nOc
        ["0-30 s | DICE: a", "30-75 s | DICE: b"],
        ["0-4.30 s | DICE: a"],  # 4,3 segundos: el punto decimal se leía como «30»
        ["0-90 s | DICE: a", "0-45 s | DICE: b"],  # un bloque anterior se pasa de 60
        [],
    ):
        with pytest.raises(ValueError):
            Analisis(**base, guion=malo)


def test_un_guion_invalido_no_detiene_la_corrida(con):
    fuente = FuenteFalsa({f"v{i}": (900_000, 50_000) for i in range(3)})

    def solo_sirve_el_tercero(url, nicho):
        if not url.endswith("v2"):
            raise GuionInvalido("el guion termina en el segundo 22")
        return analisis_ok(url, nicho)

    resumen = correr("gimnasios", 5, con=con, fuente=fuente, analizar=solo_sirve_el_tercero)

    assert (resumen["nuevos"], resumen["error"]) == (1, None)
    assert estados(con) == {"v2": "referente"}  # v0 y v1 no se guardan: la próxima corrida los reintenta


def test_avisa_cada_cambio_de_estado_para_el_avance_en_vivo(con):
    fuente = FuenteFalsa({"pasa": (900_000, 50_000), "pocos_likes": (900_000, 100)})
    avisos = []

    correr(
        "gimnasios", 5, con=con, fuente=fuente, analizar=analisis_ok,
        avisar=lambda video, estado: avisos.append((video["video_id"], estado)),
    )

    assert avisos == [("pasa", "escribiendo"), ("pasa", "referente"), ("pocos_likes", "no_viral")]
