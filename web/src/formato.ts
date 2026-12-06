import type { Campo, Filtro, Video, VideoVivo } from "./tipos";

const numero = new Intl.NumberFormat("es-CO");
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** 186187919 -> "186.187.919". */
export const cifra = (n: number) => numero.format(n);

/** plural(1, "referente", "referentes") -> "1 referente"; con 5 -> "5 referentes". */
export const plural = (n: number, uno: string, varios: string) => `${cifra(n)} ${n === 1 ? uno : varios}`;

const lectorDeListas = new Intl.ListFormat("es", { type: "conjunction" });

/** ["gimnasio", "gym"] -> "#gimnasio y #gym". */
export const etiquetas = (hashtags: string[]) => lectorDeListas.format(hashtags.map((etiqueta) => `#${etiqueta}`));

/** "2025-11-10" -> "10 nov 2025". */
export function fecha(iso: string | null) {
  if (!iso) return "Sin fecha";
  const [a, m, d] = iso.split("-").map(Number);
  return `${d} ${MESES[m - 1]} ${a}`;
}

/** "2026-12-05 15:19:03" -> "5 dic, 15:19". */
export function hora(inicio: string) {
  const [dia, reloj] = inicio.split(" ");
  const [, m, d] = dia.split("-").map(Number);
  return `${d} ${MESES[m - 1]}, ${reloj.slice(0, 5)}`;
}

// Los medidores usan una escala fija y logarítmica (exponentes de 10): vistas de 100.000 a
// 1.000 millones y likes de 1.000 a 10 millones. Con una escala lineal, 2,8 millones de
// vistas quedarían pegados al mínimo al lado de 186 millones.
const ESCALA: Record<Campo, [number, number]> = { vistas: [5, 9], likes: [3, 7] };

/** Posición de una cifra en su medidor, de 0 a 100. 30.000 likes -> 36,9. */
export function posicion(valor: number | null, campo: Campo) {
  if (!valor) return 0;
  const [desde, hasta] = ESCALA[campo];
  return Math.max(0, Math.min(100, ((Math.log10(valor) - desde) / (hasta - desde)) * 100));
}

/** Una cifra oculta (null) o por debajo del mínimo no pasa. */
export function pasa(video: Pick<Video, Campo>, campo: Campo, filtro: Filtro) {
  const valor = video[campo];
  return valor != null && valor >= filtro[campo];
}

/** Por qué un video no entró. Ejemplo: 21.821 likes con mínimo de 30.000 -> "Faltan 8.179 likes". */
export function motivo(video: Pick<Video | VideoVivo, Campo | "estado">, filtro: Filtro) {
  if (video.estado === "fuera_de_nicho") return "No es del nicho";
  const faltas = (["vistas", "likes"] as const).flatMap((campo) => {
    const valor = video[campo];
    if (valor == null) return [campo === "vistas" ? "vistas ocultas" : "likes ocultos"];
    const falta = filtro[campo] - valor;
    return falta > 0 ? [`faltan ${cifra(falta)} ${campo}`] : [];
  });
  const frase = faltas.join(" y ");
  return frase.charAt(0).toUpperCase() + frase.slice(1);
}

export interface Bloque {
  tiempo: string;
  dice: string;
  ve: string;
}

// Una línea del guion guardado: "0-3 s | DICE: ¿Sigues así? | SE VE: plano corto".
const BLOQUE = /^\s*(.+?)\s*\|\s*DICE:\s*(.*?)\s*\|\s*SE VE:\s*(.*)$/;

export function bloques(guion: string | null): Bloque[] {
  return (guion ?? "").split("\n").filter(Boolean).map((linea) => {
    const partes = linea.match(BLOQUE);
    return partes
      ? { tiempo: partes[1].replace(/\s*-\s*/, "–"), dice: partes[2], ve: partes[3] }
      : { tiempo: "", dice: linea, ve: "" };
  });
}

/** El guion en texto llano, como queda en el portapapeles al pulsar «Copiar guion». */
export function guionEnTexto(video: Pick<Video, "guion" | "url">, negocio: string) {
  return [
    `Guion para ${negocio}`,
    `Referente: ${video.url}`,
    ...bloques(video.guion).map((b) =>
      [b.tiempo, b.dice && `Se dice: ${b.dice}`, b.ve && `Se ve: ${b.ve}`].filter(Boolean).join("\n")),
  ].join("\n\n");
}
