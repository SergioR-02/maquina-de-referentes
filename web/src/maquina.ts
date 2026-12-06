// Estado de la página y lo que se puede hacer con él. Vive fuera de los componentes porque el
// sondeo de la corrida sigue su curso aunque cambie lo que hay en pantalla.
import { useSyncExternalStore } from "react";
import type { CampoOrden, Corrida, Filtro, Nicho, Orden, Pestana, Video, Vivo } from "./tipos";

export interface Maquina {
  /** Llegó la primera carga: hasta entonces se muestran los huecos de carga. */
  listo: boolean;
  /** Se está trayendo otro nicho. */
  cargando: boolean;
  /** Se pulsó un botón de corrida y el servidor aún no respondió. */
  lanzando: boolean;
  filtro: Filtro;
  nichos: Nicho[];
  /** El servidor tiene clave de Gemini: se pueden lanzar corridas reales. */
  real: boolean;
  nicho: Nicho | null;
  /** De la más antigua a la más nueva. */
  corridas: Corrida[];
  videos: Video[];
  vivo: Vivo;
  pestana: Pestana;
  /** Id de la corrida que filtra la lista; null son todas. */
  corrida: number | null;
  /** Id del video elegido. */
  video: string | null;
  orden: Orden | null;
  alerta: string | null;
}

const SIN_CORRIDA: Vivo = { activa: false, prueba: false, nicho: null, max: null, corrida_id: null, videos: [], resultado: null };

let estado: Maquina = {
  listo: false, cargando: false, lanzando: false,
  filtro: { vistas: 0, likes: 0 }, nichos: [], real: false, nicho: null, corridas: [], videos: [],
  vivo: SIN_CORRIDA, pestana: "referentes", corrida: null, video: null, orden: null, alerta: null,
};

// ---------- lo que se deduce del estado ----------

/** Hay una corrida de este nicho en curso o recién terminada: existe la pestaña de la corrida. */
export const hayVivo = (m: Maquina) => !!m.nicho && m.vivo.nicho === m.nicho.id && (m.vivo.activa || !!m.vivo.resultado);

// El servidor dice qué corrida está en curso. Antes se deducía («la última sin hora de fin»),
// y una corrida 10 abandonada se quedaba con los videos de la 11 mientras esta corría.
export const corridaViva = (m: Maquina, corrida: Corrida) => m.vivo.activa && corrida.id === m.vivo.corrida_id;

/** Los videos a la vista (todos o los de la corrida elegida), partidos en las dos pestañas. */
export function grupos(m: Maquina) {
  const visibles = m.videos.filter((v) => m.corrida == null || v.corrida_id === m.corrida);
  return {
    referentes: visibles.filter((v) => v.estado === "referente"),
    descartados: visibles.filter((v) => v.estado !== "referente"),
  };
}

export function ordenar(videos: Video[], orden: Orden | null) {
  if (!orden) return videos;
  const { campo, sube } = orden;
  const comparar = campo === "fecha"
    ? (a: Video, b: Video) => (a.fecha || "").localeCompare(b.fecha || "")
    : (a: Video, b: Video) => (a[campo] ?? -1) - (b[campo] ?? -1);
  return [...videos].sort((a, b) => (sube ? comparar(a, b) : comparar(b, a)));
}

/** La lista de la pestaña abierta, ya ordenada. En la pestaña de la corrida no hay lista guardada. */
export const lista = (m: Maquina) => (m.pestana === "vivo" ? [] : ordenar(grupos(m)[m.pestana], m.orden));

// El detalle sigue a la lista: si el video elegido ya no está a la vista (otra pestaña u otra
// corrida) se elige el primero de los que sí están, y con la lista vacía no queda ninguno. Y la
// pestaña de la corrida solo existe mientras haya una corrida que mostrar.
export function ajustar(m: Maquina): Maquina {
  let { pestana, video } = m;
  if (pestana === "vivo" && !hayVivo(m)) pestana = "referentes";
  if (pestana !== "vivo") {
    const suya = lista({ ...m, pestana });
    if (!suya.some((v) => v.video_id === video)) video = suya.length ? suya[0].video_id : null;
  }
  return pestana === m.pestana && video === m.video ? m : { ...m, pestana, video };
}

// ---------- almacén ----------

const oyentes = new Set<() => void>();

function cambiar(parcial: Partial<Maquina>) {
  estado = ajustar({ ...estado, ...parcial });
  // La dirección guarda el nicho y el video para poder compartir el enlace: #gimnasios/W-GK9m5f7FA.
  if (estado.nicho) history.replaceState(null, "", `#${estado.nicho.id}${estado.video ? `/${estado.video}` : ""}`);
  oyentes.forEach((avisar) => avisar());
}

export function useMaquina() {
  return useSyncExternalStore((avisar) => (oyentes.add(avisar), () => oyentes.delete(avisar)), () => estado);
}

async function pedir<T>(url: string, opciones?: RequestInit): Promise<T> {
  const respuesta = await fetch(url, opciones);
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error || `El servidor respondió ${respuesta.status}.`);
  return datos;
}

const mensaje = (error: unknown) => (error instanceof Error ? error.message : String(error));

// ---------- datos ----------

async function abrirNicho(id: string, videoId?: string | null) {
  const datos = await pedir<{ corridas: Corrida[]; videos: Video[] }>(`/api/nichos/${encodeURIComponent(id)}`);
  const elegido = datos.videos.find((v) => v.video_id === videoId) ?? datos.videos.find((v) => v.estado === "referente");
  cambiar({
    nicho: estado.nichos.find((n) => n.id === id) ?? null,
    corridas: [...datos.corridas].reverse(),
    videos: datos.videos,
    video: elegido ? elegido.video_id : null,
    // Un enlace directo a un video descartado abre la pestaña donde está.
    pestana: elegido && elegido.estado !== "referente" && estado.pestana === "referentes" ? "descartados" : estado.pestana,
    cargando: false,
  });
}

async function recargar() {
  const catalogo = await pedir<{ nichos: Nicho[] }>("/api/nichos");
  cambiar({ nichos: catalogo.nichos });
  if (estado.nicho) await abrirNicho(estado.nicho.id, estado.video);
}

let reloj: ReturnType<typeof setTimeout> | undefined;

async function sondear() {
  clearTimeout(reloj);
  try {
    const vivo = await pedir<Vivo>("/api/corrida");
    // Solo se avisa si algo cambió: avisar cada segundo y medio reiniciaría las animaciones.
    if (JSON.stringify(vivo) !== JSON.stringify(estado.vivo)) cambiar({ vivo });
    if (!vivo.activa) return await recargar();
    // La fila de la corrida nueva aparece en la base un instante después de lanzarla.
    const { nicho } = estado;
    if (nicho && vivo.nicho === nicho.id && vivo.corrida_id && !estado.corridas.some((c) => c.id === vivo.corrida_id)) {
      await abrirNicho(nicho.id, estado.video);
    }
  } catch {
    cambiar({ alerta: "Se perdió la conexión con el servidor. Recarga la página; si lo tienes en tu equipo, arráncalo antes con «python servidor.py»." });
    return;
  }
  reloj = setTimeout(sondear, 1500);
}

export async function iniciar() {
  try {
    const [catalogo, vivo] = await Promise.all([
      pedir<{ filtro: Filtro; corrida_real: boolean; nichos: Nicho[] }>("/api/nichos"),
      pedir<Vivo>("/api/corrida"),
    ]);
    // Una corrida de prueba ya terminada no se guardó: al recargar no queda rastro de ella.
    const corrida = vivo.prueba && !vivo.activa ? SIN_CORRIDA : vivo;
    const [nichoPedido, videoPedido] = decodeURIComponent(location.hash.slice(1)).split("/");
    const inicial = catalogo.nichos.find((n) => n.id === nichoPedido)
      ?? catalogo.nichos.find((n) => corrida.activa && n.id === corrida.nicho)
      ?? catalogo.nichos[0];
    estado = {
      ...estado, filtro: catalogo.filtro, nichos: catalogo.nichos, real: catalogo.corrida_real, vivo: corrida,
      pestana: corrida.activa && corrida.nicho === inicial.id ? "vivo" : "referentes",
    };
    await abrirNicho(inicial.id, videoPedido);
    cambiar({ listo: true });
    if (corrida.activa) sondear();
  } catch (error) {
    cambiar({ alerta: `No se pudo cargar el dashboard. ${mensaje(error)}` });
  }
}

// ---------- acciones ----------

export async function cambiarNicho(id: string) {
  if (id === estado.nicho?.id) return;
  cambiar({ corrida: null, orden: null, cargando: true, pestana: estado.vivo.activa && estado.vivo.nicho === id ? "vivo" : "referentes" });
  await abrirNicho(id).catch((error) => cambiar({ cargando: false, alerta: mensaje(error) }));
}

export const elegir = (videoId: string) => cambiar({ video: videoId });
export const abrirPestana = (pestana: Pestana) => cambiar({ pestana });
export const cerrarAlerta = () => cambiar({ alerta: null });

/** Deja en la lista solo los videos de una corrida; con null vuelven todas. */
export function filtrarPorCorrida(id: number | null) {
  let pestana = id != null && estado.pestana === "vivo" ? "referentes" : estado.pestana;
  // Si la pestaña abierta queda vacía se pasa a la otra: la corrida 3 de gimnasios no trajo
  // referentes, así que se abre directo en sus descartados.
  const suyos = estado.videos.filter((v) => v.corrida_id === id);
  const hay = (p: Pestana) => suyos.some((v) => (v.estado === "referente") === (p === "referentes"));
  if (suyos.length && pestana !== "vivo" && !hay(pestana)) pestana = pestana === "referentes" ? "descartados" : "referentes";
  cambiar({ corrida: id, pestana });
}

/** Abre la pestaña de la corrida en curso (o de la que acaba de terminar). */
export const verCorridaEnCurso = () => cambiar({ pestana: "vivo", corrida: null });

/** Primer clic: de mayor a menor. Segundo: de menor a mayor. Tercero: el orden original. */
export function ordenarPor(campo: CampoOrden) {
  const activo = estado.orden?.campo === campo;
  cambiar({ orden: !activo ? { campo, sube: false } : estado.orden!.sube ? null : { campo, sube: true } });
}

export async function lanzar(max: number, prueba: boolean) {
  if (!estado.nicho || estado.lanzando || estado.vivo.activa) return;
  cambiar({ lanzando: true });
  try {
    const vivo = await pedir<Vivo>(`/api/nichos/${encodeURIComponent(estado.nicho.id)}/corridas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ max, prueba }),
    });
    cambiar({ vivo, lanzando: false, alerta: null, pestana: "vivo", corrida: null });
    sondear();
  } catch (error) {
    cambiar({ lanzando: false, alerta: `No se lanzó la corrida. ${mensaje(error)}` });
  }
}

// Pegar en la misma pestaña un enlace a otro nicho o video solo cambia lo que va tras «#».
if (typeof window !== "undefined") addEventListener("hashchange", () => location.reload());
