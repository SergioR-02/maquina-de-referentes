import pytest

from maquina import db, prueba


def grabado(video_id, estado, likes=50_000, guion=None, hashtag="gimnasio"):
    """Una fila de `videos` como las que dejan las corridas reales."""
    return {
        "plataforma": "youtube", "video_id": video_id, "nicho": "gimnasios", "estado": estado,
        "corrida_id": 1, "hashtag": hashtag, "url": f"https://www.youtube.com/shorts/{video_id}",
        "cuenta": "@cuenta", "titulo": "t", "fecha": "2026-10-30", "vistas": 900_000, "likes": likes,
        "duracion_s": 21, "de_que_trata": "rutina", "transcripcion": "hola", "guion": guion,
    }


BUENO = "0-3 s | DICE: hola | SE VE: plano\n3-35 s | DICE: adiós | SE VE: cierre"
CORTO = "0-7 s | DICE: hola | SE VE: plano\n16-22 s | DICE: adiós | SE VE: cierre"  # como el de 7J2-4Qx8nOc

GRABADOS = [
    grabado("corto_de_likes", "no_viral", likes=21_821),
    grabado("guion_corto", "referente", guion=CORTO),
    grabado("circo", "fuera_de_nicho"),
    grabado("bueno", "referente", guion=BUENO),
    grabado("otro", "referente", guion=BUENO, hashtag="gym"),
]


def test_la_prueba_repite_el_recorrido_con_lo_grabado():
    avisos = []

    resumen = prueba.correr("gimnasios", 5, GRABADOS, pausa=0, avisar=lambda v, e: avisos.append((v["video_id"], e)))

    assert avisos == [
        ("corto_de_likes", "no_viral"),  # el filtro de siempre: 21.821 likes no llegan a 30.000
        ("guion_corto", "escribiendo"), ("guion_corto", "fuera_de_nicho"),  # el guion no dura: se anota como fuera de nicho
        ("circo", "escribiendo"), ("circo", "fuera_de_nicho"),
        ("bueno", "escribiendo"), ("bueno", "referente"),
        ("otro", "escribiendo"), ("otro", "referente"),  # el del segundo hashtag del nicho
    ]
    assert (resumen["revisados"], resumen["nuevos"], resumen["error"]) == (5, 2, None)


def test_la_prueba_se_detiene_al_llegar_al_maximo():
    resumen = prueba.correr("gimnasios", 1, GRABADOS, pausa=0)

    assert (resumen["revisados"], resumen["nuevos"]) == (4, 1)  # no llega a «otro»


def test_la_prueba_no_abre_la_base_real(monkeypatch):
    abiertas = []
    conectar = db.conectar
    monkeypatch.setattr(db, "conectar", lambda ruta=db.RUTA: abiertas.append(ruta) or conectar(ruta))

    prueba.correr("gimnasios", 5, GRABADOS, pausa=0)

    assert abiertas == [":memory:"]  # lo que «guarda» se pierde al terminar


def test_los_grabados_salen_de_la_base_en_el_orden_en_que_se_guardaron():
    con = db.conectar(":memory:")
    corrida_id = db.abrir_corrida(con, "gimnasios")
    for video_id in ("segundo_por_nombre", "primero_por_nombre"):
        db.guardar_video(con, plataforma="youtube", video_id=video_id, nicho="gimnasios", estado="no_viral",
                         corrida_id=corrida_id, url="u", vistas=1, likes=1)

    assert [f["video_id"] for f in prueba.grabados("gimnasios", con)] == ["segundo_por_nombre", "primero_por_nombre"]
    with pytest.raises(prueba.SinGrabaciones):  # real estate no tiene corridas reales que repetir
        prueba.grabados("real_estate", con)
