import pytest

from maquina.filtro import es_viral


@pytest.mark.parametrize(
    "vistas, likes, esperado",
    [
        (500_000, 30_000, True),
        (4_030_879, 97_978, True),
        (499_999, 30_000, False),
        (500_000, 29_999, False),
        (2_431_604, None, False),
        (None, 97_978, False),
        (None, None, False),
    ],
)
def test_es_viral(vistas, likes, esperado):
    assert es_viral(vistas, likes) is esperado
