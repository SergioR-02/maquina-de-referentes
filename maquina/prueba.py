"""Corrida de prueba: el recorrido de una corrida real sin llamar a YouTube ni a Gemini.

Repite los videos que las corridas reales ya guardaron de ese nicho, con sus cifras, y trabaja
sobre una base en memoria: nada se escribe en `referentes.db`. El filtro y la comprobación del
guion son los de siempre. Ejemplo, en gimnasios: @phappham3786 vuelve a quedar fuera con
21.821 likes («faltan 8.179») y el guion de `7J2-4Qx8nOc`, que termina en el segundo 22, se
rechaza como se rechazaría hoy en una corrida real.
"""
import time

from pydantic import ValidationError

from . import corrida, db, gemini, nichos


class SinGrabaciones(Exception):
    """El nicho no tiene videos guardados que repetir."""


def grabados(nicho_id, con=None):
    """Las filas de `videos` del nicho, en el orden en que las corridas reales las guardaron."""
    filas = (con or db.conectar()).execute(
        "SELECT * FROM videos WHERE nicho = ? ORDER BY rowid", (nicho_id,)
    ).fetchall()
    if not filas:
        raise SinGrabaciones(
            f"«{nichos.cargar()[nicho_id]['nombre']}» no tiene videos guardados, y la corrida de prueba "
            "repite los que ya trajeron las corridas reales. Elige un nicho que tenga corridas."
        )
    return [dict(f) for f in filas]


class _Grabadas:
    """Hace de YouTube y de Gemini con las filas guardadas."""

    PLATAFORMA = "youtube"

    def __init__(self, filas, pausa):
        self.filas = filas
        self.pausa = pausa  # 1 deja ver el avance en el dashboard; 0 no espera (tests y comando)

    def listar_shorts(self, hashtag):
        time.sleep(1.5 * self.pausa)
        return [{"video_id": f["video_id"], "vistas_aprox": f["vistas"]} for f in self.filas if f["hashtag"] == hashtag]

    def detalle(self, video_id):
        time.sleep(0.4 * self.pausa)
        fila = next(f for f in self.filas if f["video_id"] == video_id)
        campos = ("video_id", "url", "cuenta", "titulo", "fecha", "vistas", "likes", "duracion_s")
        return {campo: fila[campo] for campo in campos}

    def analizar(self, url, nicho):
        time.sleep(2.5 * self.pausa)
        fila = next(f for f in self.filas if f["url"] == url)
        try:
            return gemini.Analisis(
                es_del_nicho=fila["estado"] == "referente", de_que_trata=fila["de_que_trata"] or "",
                transcripcion=fila["transcripcion"] or "", guion=(fila["guion"] or "").splitlines(),
            )
        except ValidationError as e:
            # Como con Gemini de verdad: un guion que no dura lo pedido se anota como fuera de nicho.
            raise gemini.GuionInvalido(str(e)) from None


def correr(nicho_id, max_nuevos, filas, *, avisar=lambda video, estado: None, pausa=1.0):
    """Corre el código de `corrida.correr` sobre `filas` (las de `grabados`) y no guarda nada."""
    fuente = _Grabadas(filas, pausa)
    resumen = corrida.correr(
        nicho_id, max_nuevos, con=db.conectar(":memory:"), fuente=fuente, analizar=fuente.analizar, avisar=avisar,
    )
    # El id que dio la base en memoria (siempre 1) no es el de ninguna corrida guardada.
    return {**resumen, "corrida_id": None}
