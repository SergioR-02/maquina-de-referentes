import argparse
import sys

from maquina import corrida, db, gemini, nichos, prueba

parser = argparse.ArgumentParser(description="Corre la máquina de referentes para un nicho.")
parser.add_argument("nicho", choices=sorted(nichos.cargar()))
parser.add_argument("--max", type=int, default=5, help="referentes nuevos a traer (por defecto 5)")
parser.add_argument(
    "--prueba", action="store_true",
    help="corrida de prueba: repite los videos ya guardados, sin llamar a YouTube ni a Gemini y sin guardar nada",
)
args = parser.parse_args()

if args.prueba:
    try:
        r = prueba.correr(args.nicho, args.max, prueba.grabados(args.nicho), pausa=0)
    except prueba.SinGrabaciones as e:
        sys.exit(str(e))
    referentes = "1 referente" if r["nuevos"] == 1 else f"{r['nuevos']} referentes"
    print(f"Corrida de prueba ({args.nicho}): {referentes} entre {r['revisados']} videos revisados. No se guardó nada.")
    sys.exit()

if not gemini.clave_lista():
    sys.exit("Falta GEMINI_API_KEY: copia .env.example a .env y pega ahí tu clave.")

try:
    r = corrida.correr(args.nicho, args.max)
except db.CorridaEnCurso as e:  # el dashboard u otro comando ya está corriendo
    sys.exit(str(e))
print(f"Corrida {r['corrida_id']} ({args.nicho}): {r['nuevos']} referentes nuevos, {r['revisados']} videos revisados.")
if r["error"]:
    sys.exit(f"Se detuvo antes de tiempo. {r['error']}")
