import { expect, test } from "vitest";
import { ajustar, grupos, hayVivo, lista, type Maquina, ordenar } from "./maquina";
import type { Video } from "./tipos";

const video = (video_id: string, extra: Partial<Video> = {}): Video => ({
  video_id, url: `https://www.youtube.com/shorts/${video_id}`, cuenta: `@${video_id}`, titulo: null, fecha: null,
  vistas: 1_000_000, likes: 50_000, duracion_s: 30, estado: "referente", corrida_id: 1, hashtag: "gym",
  de_que_trata: null, transcripcion: null, guion: null, ...extra,
});

const VIDEOS = [
  video("a", { likes: 632_461, fecha: "2026-06-24", corrida_id: 4 }),
  video("b", { likes: 2_069_383, fecha: "2025-11-10", corrida_id: 4 }),
  video("c", { likes: null, estado: "no_viral", corrida_id: 3 }),
  video("d", { likes: 35_910, fecha: "2026-11-11", corrida_id: 1 }),
];

const maquina = (extra: Partial<Maquina> = {}): Maquina => ({
  listo: true, cargando: false, lanzando: false, filtro: { vistas: 500_000, likes: 30_000 }, nichos: [], real: true,
  nicho: { id: "gimnasios", nombre: "Gimnasios", hashtags: ["gimnasio", "gym"], negocio: "un gimnasio de barrio", referentes: 3 },
  corridas: [], videos: VIDEOS,
  vivo: { activa: false, prueba: false, nicho: null, max: null, corrida_id: null, videos: [], resultado: null },
  pestana: "referentes", corrida: null, video: null, orden: null, alerta: null, ...extra,
});

const ids = (videos: Video[]) => videos.map((v) => v.video_id).join("");

test("ordenar: de mayor a menor, de menor a mayor y sin orden deja la lista como llegó", () => {
  expect(ids(ordenar(VIDEOS, { campo: "likes", sube: false }))).toBe("badc");
  // Los likes ocultos (null) cuentan como menos que cualquier cifra.
  expect(ids(ordenar(VIDEOS, { campo: "likes", sube: true }))).toBe("cdab");
  expect(ids(ordenar(VIDEOS, { campo: "fecha", sube: false }))).toBe("dabc");
  expect(ordenar(VIDEOS, null)).toBe(VIDEOS);
});

test("los grupos separan referentes de descartados y respetan el filtro por corrida", () => {
  expect(ids(grupos(maquina()).referentes)).toBe("abd");
  expect(ids(grupos(maquina()).descartados)).toBe("c");
  expect(ids(grupos(maquina({ corrida: 4 })).referentes)).toBe("ab");
  expect(grupos(maquina({ corrida: 4 })).descartados).toEqual([]);
});

test("el video elegido sigue a la lista: si deja de verse se elige el primero, y sin lista no queda ninguno", () => {
  expect(ajustar(maquina({ video: "d", corrida: 4 })).video).toBe("a");
  expect(ajustar(maquina({ video: "a", pestana: "descartados" })).video).toBe("c");
  expect(ajustar(maquina({ video: "a", pestana: "descartados", corrida: 4 })).video).toBeNull();
  // Si el elegido sigue a la vista no se toca nada (ni siquiera se crea otro objeto).
  const igual = maquina({ video: "b" });
  expect(ajustar(igual)).toBe(igual);
});

test("la pestaña de la corrida solo existe mientras haya una corrida de este nicho que mostrar", () => {
  const corriendo = { activa: true, prueba: true, nicho: "gimnasios", max: 5, corrida_id: null, videos: [], resultado: null };
  expect(hayVivo(maquina({ vivo: corriendo }))).toBe(true);
  expect(hayVivo(maquina({ vivo: { ...corriendo, nicho: "real_estate" } }))).toBe(false);
  expect(ajustar(maquina({ pestana: "vivo", vivo: corriendo })).pestana).toBe("vivo");
  expect(ajustar(maquina({ pestana: "vivo" })).pestana).toBe("referentes");
  expect(lista(maquina({ pestana: "vivo", vivo: corriendo }))).toEqual([]);
});
