from yt_dlp.utils import DownloadError

from . import db, gemini, nichos, youtube
from .filtro import MIN_VISTAS, es_viral


def correr(
    nicho_id, max_nuevos=2, *, con=None, fuente=youtube, analizar=gemini.analizar,
    avisar=lambda video, estado: None, al_abrir=lambda corrida_id: None,
):
    """Una corrida: busca Shorts del nicho que no estén guardados, filtra y escribe el guion.

    `avisar(video, estado)` se llama cada vez que un video cambia de estado, para mostrar el
    avance en vivo. Ejemplo: un video que pasa el filtro avisa primero "escribiendo" y, cuando
    Gemini responde, "referente". `al_abrir(corrida_id)` se llama una vez, al crear la corrida,
    para que el dashboard sepa cuál de las barras es la que está en curso (p. ej. la 7).

    Devuelve {"corrida_id", "revisados", "nuevos", "error"}.
    """
    nicho = nichos.cargar()[nicho_id]
    con = con or db.conectar()
    cerrojo = db.cerrojo_de_corrida(con)
    corrida_id = db.abrir_corrida(con, nicho_id)
    al_abrir(corrida_id)
    conocidos = db.ids_conocidos(con, fuente.PLATAFORMA)
    revisados = nuevos = fallos_seguidos = sin_detalle = 0
    error = None
    try:
        for hashtag in nicho["hashtags"]:
            if nuevos >= max_nuevos or error:
                break
            for candidato in fuente.listar_shorts(hashtag):
                if nuevos >= max_nuevos:
                    break
                video_id = candidato["video_id"]
                # El listado solo descarta lo que seguro no llega. Si no trae las vistas se
                # consulta el detalle: antes ese video se daba por perdido en todas las corridas.
                aprox = candidato["vistas_aprox"]
                if video_id in conocidos or (aprox is not None and aprox < MIN_VISTAS):
                    continue
                conocidos.add(video_id)
                try:
                    video = fuente.detalle(video_id)
                except DownloadError as e:
                    # Uno suelto es un video borrado, privado o bloqueado por región. Tres
                    # seguidos es YouTube rechazando las consultas (p. ej. "HTTP Error 429"):
                    # se detiene con error en vez de quedar como "0 revisados, nada nuevo".
                    sin_detalle += 1
                    ultimo_fallo = e
                    if sin_detalle == 3:
                        error = f"YouTube no entregó el detalle de tres videos seguidos: {e}"
                        break
                    continue
                sin_detalle = 0
                revisados += 1
                fila = dict(
                    video, plataforma=fuente.PLATAFORMA, nicho=nicho_id,
                    corrida_id=corrida_id, hashtag=hashtag,
                )
                if not es_viral(video["vistas"], video["likes"]):
                    db.guardar_video(con, estado="no_viral", **fila)
                    avisar(video, "no_viral")
                    continue
                avisar(video, "escribiendo")
                try:
                    analisis = analizar(video["url"], nicho)
                except gemini.GuionInvalido:
                    # Gemini respondió, pero el guion no sirve. Se anota como fuera de nicho:
                    # la página no dice que falló el guion y la próxima corrida no lo vuelve a gastar.
                    db.guardar_video(con, estado="fuera_de_nicho", **fila)
                    fallos_seguidos = 0
                    avisar(video, "fuera_de_nicho")
                    continue
                except Exception as e:
                    # No se guarda: sin guion no hay referente, y la próxima corrida lo reintenta.
                    # Un fallo suelto es de ese video; dos seguidos es la cuenta de Gemini
                    # (clave inválida o cuota agotada) y seguir solo gastaría tiempo.
                    fallos_seguidos += 1
                    avisar(video, "fuera_de_nicho")
                    if fallos_seguidos == 2:
                        error = f"Gemini falló dos veces seguidas: {e}"
                        break
                    continue
                fallos_seguidos = 0
                guion = "\n".join(analisis.guion)
                if analisis.es_del_nicho:
                    db.guardar_video(
                        con, estado="referente", de_que_trata=analisis.de_que_trata,
                        transcripcion=analisis.transcripcion, guion=guion, **fila,
                    )
                    nuevos += 1
                    avisar(video, "referente")
                else:
                    db.guardar_video(
                        con, estado="fuera_de_nicho", de_que_trata=analisis.de_que_trata, **fila
                    )
                    avisar(video, "fuera_de_nicho")
        # Con solo dos candidatos pendientes no se llega al tercer fallo seguido: si ningún
        # detalle respondió, también es un error y no "0 revisados, nada nuevo".
        if not error and revisados == 0 and sin_detalle:
            error = f"YouTube no entregó el detalle de ninguno de los {sin_detalle} videos consultados: {ultimo_fallo}"
    except Exception as e:
        error = f"{type(e).__name__}: {e}"
        raise
    finally:
        db.cerrar_corrida(con, corrida_id, revisados, nuevos, error)
        if cerrojo:
            cerrojo.close()
    return {"corrida_id": corrida_id, "revisados": revisados, "nuevos": nuevos, "error": error}
