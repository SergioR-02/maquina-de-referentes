import json
from io import BytesIO
from urllib.error import HTTPError

import pytest
from yt_dlp.utils import DownloadError

from maquina import youtube


def _item(**cambios):
    item = {
        "snippet": {"title": "El short", "channelTitle": "Canal", "publishedAt": "2026-10-30T14:00:00Z"},
        "statistics": {"viewCount": "4030877", "likeCount": "97976"},
        "contentDetails": {"duration": "PT1M7S"},
    }
    item.update(cambios)
    return item


def test_la_api_traduce_cifras_fecha_y_duracion():
    fila = youtube._fila("abc", _item())

    assert fila == {
        "video_id": "abc",
        "url": "https://www.youtube.com/shorts/abc",
        "cuenta": "Canal",
        "titulo": "El short",
        "fecha": "2026-10-30",
        "vistas": 4_030_877,
        "likes": 97_976,
        "duracion_s": 67,
    }


def test_sin_likes_la_api_deja_none():
    fila = youtube._fila("abc", _item(statistics={"viewCount": "800000"}))

    assert fila["vistas"] == 800_000
    assert fila["likes"] is None


@pytest.mark.parametrize("iso, segundos", [
    ("PT45S", 45),
    ("PT1M", 60),
    ("PT1H2M3S", 3723),
    (None, None),
    ("raro", None),
])
def test_duracion_iso(iso, segundos):
    assert youtube._duracion_iso(iso) == segundos


def test_con_clave_el_detalle_sale_de_la_api(monkeypatch):
    monkeypatch.setenv("YOUTUBE_API_KEY", "clave-de-prueba")
    pedidos = []

    def api(video_id):
        pedidos.append(video_id)
        return {"video_id": video_id}

    monkeypatch.setattr(youtube, "_detalle_api", api)
    monkeypatch.setattr(youtube, "_detalle_pagina", lambda video_id: (_ for _ in ()).throw(AssertionError("pagina")))

    assert youtube.detalle("xyz") == {"video_id": "xyz"}
    assert pedidos == ["xyz"]


def test_sin_clave_el_detalle_lee_la_pagina(monkeypatch):
    monkeypatch.delenv("YOUTUBE_API_KEY", raising=False)
    monkeypatch.setattr(youtube, "_detalle_pagina", lambda video_id: {"video_id": video_id, "origen": "pagina"})
    monkeypatch.setattr(youtube, "_detalle_api", lambda video_id: (_ for _ in ()).throw(AssertionError("api")))

    assert youtube.detalle("abc") == {"video_id": "abc", "origen": "pagina"}


def test_un_video_que_la_api_no_devuelve_es_un_fallo_de_detalle(monkeypatch):
    monkeypatch.setattr(youtube, "_clave", lambda: "clave-de-prueba")

    class Respuesta:
        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def read(self):
            return b'{"items": []}'

    monkeypatch.setattr(youtube, "urlopen", lambda *args, **kwargs: Respuesta())

    with pytest.raises(DownloadError, match="no devolvió el video"):
        youtube._detalle_api("borrado")


def test_un_error_de_la_api_no_incluye_la_clave(monkeypatch):
    monkeypatch.setattr(youtube, "_clave", lambda: "clave-secreta")

    def falla(*args, **kwargs):
        raise HTTPError(
            "https://www.googleapis.com/youtube/v3/videos?key=clave-secreta",
            403,
            "Forbidden",
            hdrs=None,
            fp=BytesIO(json.dumps({"error": {"message": "quotaExceeded"}}).encode()),
        )

    monkeypatch.setattr(youtube, "urlopen", falla)

    with pytest.raises(DownloadError, match="quotaExceeded") as error:
        youtube._detalle_api("abc")
    assert "clave-secreta" not in str(error.value)
