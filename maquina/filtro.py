MIN_VISTAS = 500_000
MIN_LIKES = 30_000


def es_viral(vistas, likes):
    """Filtro del enunciado: los dos números presentes y sobre el umbral.

    es_viral(4_030_879, 97_978) -> True
    es_viral(2_431_604, 16_134) -> False (le faltan likes)
    es_viral(2_431_604, None)   -> False (el autor oculta los likes: sin dato, no pasa)
    """
    return (
        vistas is not None
        and likes is not None
        and vistas >= MIN_VISTAS
        and likes >= MIN_LIKES
    )
