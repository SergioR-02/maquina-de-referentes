import { expect, test } from "vitest";
import { bloques, etiquetas, fecha, guionEnTexto, hora, motivo, pasa, plural, posicion } from "./formato";

const FILTRO = { vistas: 500_000, likes: 30_000 };

test("el motivo dice cuánto faltó, con las cifras reales de @phappham3786", () => {
  expect(motivo({ estado: "no_viral", vistas: 3_550_198, likes: 21_821 }, FILTRO)).toBe("Faltan 8.179 likes");
});

test("el motivo distingue cifras ocultas, las dos faltas y lo que no es del nicho", () => {
  expect(motivo({ estado: "no_viral", vistas: 2_667_372, likes: null }, FILTRO)).toBe("Likes ocultos");
  expect(motivo({ estado: "no_viral", vistas: null, likes: 40_000 }, FILTRO)).toBe("Vistas ocultas");
  expect(motivo({ estado: "no_viral", vistas: 400_000, likes: 29_000 }, FILTRO)).toBe("Faltan 100.000 vistas y faltan 1.000 likes");
  expect(motivo({ estado: "fuera_de_nicho", vistas: 73_648_262, likes: 650_430 }, FILTRO)).toBe("No es del nicho");
});

test("una cifra oculta no pasa el filtro y la que iguala el mínimo sí", () => {
  expect(pasa({ vistas: 500_000, likes: null }, "vistas", FILTRO)).toBe(true);
  expect(pasa({ vistas: 500_000, likes: null }, "likes", FILTRO)).toBe(false);
  expect(pasa({ vistas: 499_999, likes: 30_000 }, "vistas", FILTRO)).toBe(false);
});

test("el guion guardado se parte en tiempo, lo que se dice y lo que se ve", () => {
  expect(bloques("0-7 s | DICE: Nivel 1 | SE VE: una caminadora\n7-15 s | DICE: Nivel 2 | SE VE: un socio trepando")).toEqual([
    { tiempo: "0–7 s", dice: "Nivel 1", ve: "una caminadora" },
    { tiempo: "7–15 s", dice: "Nivel 2", ve: "un socio trepando" },
  ]);
  // Una línea sin el formato se muestra entera en vez de perderse.
  expect(bloques("Texto suelto")).toEqual([{ tiempo: "", dice: "Texto suelto", ve: "" }]);
  expect(bloques(null)).toEqual([]);
});

test("el texto que se copia lleva el negocio, el enlace y cada bloque", () => {
  const texto = guionEnTexto({ guion: "0-7 s | DICE: Nivel 1 | SE VE: una caminadora", url: "https://www.youtube.com/shorts/W-GK9m5f7FA" }, "un gimnasio de barrio en Bogotá");
  expect(texto).toBe("Guion para un gimnasio de barrio en Bogotá\n\nReferente: https://www.youtube.com/shorts/W-GK9m5f7FA\n\n0–7 s\nSe dice: Nivel 1\nSe ve: una caminadora");
});

test("fechas, horas y plurales como se leen en pantalla", () => {
  expect(fecha("2025-11-10")).toBe("10 nov 2025");
  expect(fecha(null)).toBe("Sin fecha");
  expect(hora("2026-12-05 15:19:03")).toBe("5 dic, 15:19");
  expect(plural(1, "referente", "referentes")).toBe("1 referente");
  expect(plural(23, "video revisado", "videos revisados")).toBe("23 videos revisados");
  expect(etiquetas(["gimnasio", "gym"])).toBe("#gimnasio y #gym");
  expect(etiquetas(["inmobiliaria", "realestate", "bienesraices"])).toBe("#inmobiliaria, #realestate y #bienesraices");
});

test("el medidor es logarítmico y no se sale de 0 a 100", () => {
  expect(posicion(100_000, "vistas")).toBe(0);
  expect(posicion(1_000_000_000, "vistas")).toBe(100);
  expect(posicion(5_000_000_000, "vistas")).toBe(100);
  expect(posicion(null, "likes")).toBe(0);
  expect(posicion(30_000, "likes")).toBeCloseTo(36.93, 1);
});
