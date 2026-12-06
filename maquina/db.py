import sqlite3
from datetime import datetime
from pathlib import Path

from .filtro import MIN_LIKES, MIN_VISTAS

RUTA = Path(__file__).resolve().parent.parent / "referentes.db"

# La propia base rechaza lo que el enunciado prohíbe:
# - PRIMARY KEY: el mismo video no entra dos veces (insertar otra vez
#   ('youtube', 'FFIN-R3Zoes') da IntegrityError).
# - CHECK: no existe un referente sin guion, por debajo del filtro o sin un dato
#   (un 'referente' con 499.999 vistas da IntegrityError, y con likes NULL también).
#   Se exige typeof = 'integer' porque para SQLite una comparación con NULL no es falsa:
#   con solo `likes >= 30000`, un referente con likes NULL pasaba la restricción.
ESQUEMA = f"""
CREATE TABLE IF NOT EXISTS corridas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nicho TEXT NOT NULL,
    inicio TEXT NOT NULL,
    fin TEXT,
    revisados INTEGER NOT NULL DEFAULT 0,
    nuevos INTEGER NOT NULL DEFAULT 0,
    error TEXT
);
CREATE TABLE IF NOT EXISTS videos (
    plataforma TEXT NOT NULL,
    video_id TEXT NOT NULL,
    nicho TEXT NOT NULL,
    estado TEXT NOT NULL CHECK (estado IN ('referente', 'no_viral', 'fuera_de_nicho')),
    corrida_id INTEGER NOT NULL REFERENCES corridas(id),
    hashtag TEXT,
    url TEXT NOT NULL,
    cuenta TEXT,
    titulo TEXT,
    fecha TEXT,
    vistas INTEGER,
    likes INTEGER,
    duracion_s INTEGER,
    de_que_trata TEXT,
    transcripcion TEXT,
    guion TEXT,
    PRIMARY KEY (plataforma, video_id),
    CHECK (estado != 'referente' OR (
        typeof(vistas) = 'integer' AND typeof(likes) = 'integer'
        AND vistas >= {MIN_VISTAS} AND likes >= {MIN_LIKES} AND guion IS NOT NULL AND guion != ''
    ))
);
"""


def _ahora():
    return datetime.now().isoformat(sep=" ", timespec="seconds")


def conectar(ruta=RUTA):
    con = sqlite3.connect(ruta)
    con.row_factory = sqlite3.Row
    con.executescript(ESQUEMA)
    return con


class CorridaEnCurso(Exception):
    """Otro proceso ya está corriendo sobre esta base."""


def cerrojo_de_corrida(con):
    """Cerrojo entre procesos: una sola corrida a la vez sobre el mismo archivo de base.

    Ejemplo: con el dashboard a mitad de una corrida, `python correr.py gimnasios` termina con
    «Ya hay una corrida en curso» en vez de revisar los mismos videos y fallar al guardar uno
    repetido. Es una transacción exclusiva sobre `referentes.db.lock`: si el proceso muere, el
    sistema operativo la suelta sola. Una base en memoria (los tests) no tiene archivo ni cerrojo.
    """
    archivo = con.execute("PRAGMA database_list").fetchone()[2]
    if not archivo:
        return None
    cerrojo = sqlite3.connect(archivo + ".lock", timeout=0, isolation_level=None)
    try:
        cerrojo.execute("BEGIN EXCLUSIVE")
    except sqlite3.OperationalError:
        cerrojo.close()
        raise CorridaEnCurso("Ya hay una corrida en curso sobre esta base. Espera a que termine.") from None
    return cerrojo


def ids_conocidos(con, plataforma):
    filas = con.execute("SELECT video_id FROM videos WHERE plataforma = ?", (plataforma,))
    return {f["video_id"] for f in filas}


def abrir_corrida(con, nicho):
    # Una corrida que sigue abierta cuando empieza otra quedó abandonada (el proceso se cerró a
    # mitad). Se cierra con lo que alcanzó a guardar, p. ej. 2 videos y 1 referente, en vez de
    # quedarse para siempre con los contadores en 0 y sin hora de fin.
    con.execute(
        """UPDATE corridas SET fin = ?, error = 'Interrumpida: el proceso se cerró antes de terminar.',
               revisados = (SELECT COUNT(*) FROM videos WHERE corrida_id = corridas.id),
               nuevos = (SELECT COUNT(*) FROM videos WHERE corrida_id = corridas.id AND estado = 'referente')
           WHERE fin IS NULL""",
        (_ahora(),),
    )
    cur = con.execute("INSERT INTO corridas (nicho, inicio) VALUES (?, ?)", (nicho, _ahora()))
    con.commit()
    return cur.lastrowid


def cerrar_corrida(con, corrida_id, revisados, nuevos, error):
    con.execute(
        "UPDATE corridas SET fin = ?, revisados = ?, nuevos = ?, error = ? WHERE id = ?",
        (_ahora(), revisados, nuevos, error, corrida_id),
    )
    con.commit()


def guardar_video(con, **campos):
    columnas = ", ".join(campos)
    marcas = ", ".join(f":{c}" for c in campos)
    con.execute(f"INSERT INTO videos ({columnas}) VALUES ({marcas})", campos)
    con.commit()


def corridas(con, nicho):
    return con.execute("SELECT * FROM corridas WHERE nicho = ? ORDER BY id DESC", (nicho,)).fetchall()
