import json
from pathlib import Path

RUTA = Path(__file__).resolve().parent.parent / "nichos.json"


def cargar():
    return json.loads(RUTA.read_text(encoding="utf-8"))
