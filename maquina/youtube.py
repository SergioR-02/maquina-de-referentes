import json
import os
import re
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import urlopen

import yt_dlp
from dotenv import load_dotenv
from yt_dlp.utils import DownloadError

load_dotenv()

PLATAFORMA = "youtube"
_OPCIONES = {"quiet": True, "no_warnings": True, "skip_download": True}
_API = "https://www.googleapis.com/youtube/v3/videos"


def listar_shorts(hashtag, limite=400):
    """Shorts de la pestaña pública del hashtag, con las vistas que muestra el listado.

    El listado trunca las vistas (enseña 569.000 para un video que tiene 569.172),
    así que solo sirve para descartar candidatos; el filtro usa las de `detalle`.
    """
    url = f"https://www.youtube.com/hashtag/{hashtag}/shorts"
    with yt_dlp.YoutubeDL({**_OPCIONES, "extract_flat": True, "playlistend": limite}) as ydl:
        entradas = ydl.extract_info(url, download=False).get("entries") or []
    return [{"video_id": e["id"], "vistas_aprox": e.get("view_count")} for e in entradas if e]


def detalle(video_id):
    """Datos exactos de un Short. `likes` llega en None si el autor los oculta.

    Con YOUTUBE_API_KEY las cifras salen de YouTube Data API. Desde un servidor la
    página del Short responde «not a bot» y yt-dlp no puede leerlas. Sin clave se
    sigue leyendo esa página, que en una conexión de casa sí responde.
    """
    if _clave():
        return _detalle_api(video_id)
    return _detalle_pagina(video_id)


def _clave():
    return (os.getenv("YOUTUBE_API_KEY") or "").strip()


def _detalle_pagina(video_id):
    url = f"https://www.youtube.com/shorts/{video_id}"
    with yt_dlp.YoutubeDL(_OPCIONES) as ydl:
        info = ydl.extract_info(url, download=False)
    f = info.get("upload_date")  # llega como "20261030"
    return {
        "video_id": video_id,
        "url": url,
        "cuenta": info.get("uploader_id") or info.get("channel"),
        "titulo": info.get("title"),
        "fecha": f"{f[:4]}-{f[4:6]}-{f[6:]}" if f else None,
        "vistas": info.get("view_count"),
        "likes": info.get("like_count"),
        "duracion_s": info.get("duration"),
    }


def _detalle_api(video_id):
    consulta = urlencode({
        "part": "snippet,statistics,contentDetails",
        "id": video_id,
        "key": _clave(),
    })
    try:
        with urlopen(f"{_API}?{consulta}", timeout=30) as respuesta:
            datos = json.load(respuesta)
    except HTTPError as e:
        # El mensaje no incluye la URL: la clave viaja en ella.
        cuerpo = e.read().decode("utf-8", "replace")
        raise DownloadError(f"YouTube Data API respondió {e.code}: {_mensaje_api(cuerpo)}") from None
    except URLError as e:
        raise DownloadError(f"No se pudo consultar YouTube Data API: {e.reason}") from None
    items = datos.get("items") or []
    if not items:
        raise DownloadError(f"YouTube Data API no devolvió el video {video_id}.")
    return _fila(video_id, items[0])


def _mensaje_api(cuerpo):
    try:
        return json.loads(cuerpo)["error"]["message"]
    except (json.JSONDecodeError, KeyError, TypeError):
        return cuerpo


def _fila(video_id, item):
    snippet = item.get("snippet") or {}
    stats = item.get("statistics") or {}
    publicado = (snippet.get("publishedAt") or "")[:10]
    return {
        "video_id": video_id,
        "url": f"https://www.youtube.com/shorts/{video_id}",
        "cuenta": snippet.get("channelTitle"),
        "titulo": snippet.get("title"),
        "fecha": publicado or None,
        "vistas": _entero(stats.get("viewCount")),
        "likes": _entero(stats.get("likeCount")),
        "duracion_s": _duracion_iso((item.get("contentDetails") or {}).get("duration")),
    }


def _entero(valor):
    if valor is None or valor == "":
        return None
    return int(valor)


def _duracion_iso(iso):
    """PT1H2M3S -> 3723. PT45S -> 45. Una duración que no se reconoce queda en None."""
    if not iso:
        return None
    marcas = re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso)
    if not marcas:
        return None
    horas, minutos, segundos = (int(parte or 0) for parte in marcas.groups())
    return horas * 3600 + minutos * 60 + segundos
