import os
import re

from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, model_validator

load_dotenv()

# Se prueban en orden: si el primero falla, el mismo video se intenta con el siguiente.
# Caso real del 2026-12-05: gemini-4-hydrogen respondió 503 "currently experiencing high
# demand" dos veces y cortó una corrida que con el otro modelo habría seguido.
MODELOS = os.getenv("GEMINI_MODELS", "gemini-3.8-flash,gemini-4-hydrogen").split(",")

PROMPT = """Eres guionista de videos cortos para redes. Mira el video completo, imagen y audio.

Nicho: {nombre}
Negocio para el que escribes: {negocio}

Devuelve estos campos:

- es_del_nicho: true si el contenido del video trata del nicho y ese negocio podría grabar su \
propia versión. false si el hashtag solo se usó para ganar alcance. Ejemplo para "Gimnasios": \
una rutina de piernas o un chiste sobre la vida en el gimnasio, true; un gol de fútbol \
etiquetado con #gym, false.
- de_que_trata: una o dos frases en español.
- transcripcion: lo que se dice en el video, literal y en su idioma original. Si no hay voz, \
el texto que aparece en pantalla. Si tampoco hay, cadena vacía.
- guion: guion en español, de 30 a 60 segundos, para ese negocio. Tiene que seguir la \
estructura del video original paso a paso: el mismo tipo de gancho, el mismo orden de ideas \
y el mismo tipo de cierre. Es una lista con un elemento por bloque; cada elemento lleva el \
tiempo, lo que se dice y lo que se ve. Ejemplo de elemento: "0-3 s | DICE: ¿Sigues haciendo \
sentadillas así? | SE VE: plano corto de una sentadilla mal hecha". El último bloque tiene que \
terminar entre el segundo 30 y el 60, aunque el video original dure menos. Si es_del_nicho es \
false, lista vacía.
"""


def fin_del_guion(guion):
    """Segundo en que termina el guion: el final más tardío de sus bloques.

    ["0-7 s | …", "00:16 - 00:22 | …"] -> 22. Se miran todos los bloques y se leen los
    decimales: mirando solo el último número del último bloque, "0-4.30 s" contaba como 30
    y ["0-90 s | …", "0-45 s | …"] como 45.
    """
    finales = []
    for bloque in guion:
        marcas = re.findall(r"(?:(\d+):)?(\d+(?:[.,]\d+)?)", bloque.split("|")[0])
        if marcas:
            minutos, segundos = marcas[-1]
            finales.append(int(minutos or 0) * 60 + float(segundos.replace(",", ".")))
    return max(finales, default=None)


class GuionInvalido(Exception):
    """Gemini respondió, pero lo que devolvió no sirve como guion."""


class Analisis(BaseModel):
    es_del_nicho: bool
    de_que_trata: str
    transcripcion: str
    guion: list[str]

    @model_validator(mode="after")
    def _dura_lo_que_pide_el_enunciado(self):
        # El enunciado pide guiones de 30 a 60 segundos y se comprueba por código. Caso real:
        # el guion guardado de 7J2-4Qx8nOc (corrida 1) termina en el segundo 22, porque Gemini
        # copió la duración del original, que dura 21.
        if self.es_del_nicho:
            fin = fin_del_guion(self.guion)
            if fin is None or not 30 <= fin <= 60:
                raise ValueError(f"el guion termina en el segundo {fin:g}; debe terminar entre el 30 y el 60" if fin else "el guion no trae tiempos")
        return self


def clave_lista():
    return bool(os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"))


def analizar(url, nicho):
    """Gemini ve el Short desde su URL pública y devuelve tema, transcripción y guion."""
    # El cliente se guarda en una variable: con `genai.Client().interactions.create(...)`
    # Python lo destruye antes de enviar y falla con "the client has been closed".
    # attempts=1 apaga los reintentos internos de la librería: con ellos, la tercera corrida
    # del 2026-12-05 estuvo 15 minutos parada en un solo video esperando para reintentar.
    cliente = genai.Client(
        http_options=types.HttpOptions(retry_options=types.HttpRetryOptions(attempts=1))
    )
    errores = []
    respondio = False
    for modelo in MODELOS:
        try:
            interaccion = cliente.interactions.create(
                model=modelo,
                input=[
                    {"type": "video", "uri": url, "mime_type": "video/mp4"},
                    {"type": "text", "text": PROMPT.format(nombre=nicho["nombre"], negocio=nicho["negocio"])},
                ],
                response_format={
                    "type": "text",
                    "mime_type": "application/json",
                    "schema": Analisis.model_json_schema(),
                },
                timeout=180,  # segundos; lo medido va de 13 (normal) a 91 (servicio saturado)
            )
            respondio = True
            return Analisis.model_validate_json(interaccion.output_text)
        except Exception as e:
            errores.append(f"{modelo}: {e}")
    # Se informan los fallos de todos los modelos. El 2026-12-05 solo se veía el del último
    # (503 "high demand") y tapaba la causa real, que era el primero: 429 "limit: 20
    # requests per day on Free Tier".
    # Si algún modelo respondió, la cuenta funciona y el problema es el guion de este video
    # (p. ej. termina en el segundo 22): la corrida sigue con el siguiente en vez de detenerse.
    raise (GuionInvalido if respondio else RuntimeError)(" | ".join(errores))
