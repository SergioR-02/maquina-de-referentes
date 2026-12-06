import yt_dlp

PLATAFORMA = "youtube"
_OPCIONES = {"quiet": True, "no_warnings": True, "skip_download": True}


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
    """Datos exactos de un Short. `likes` llega en None si el autor los oculta."""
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
