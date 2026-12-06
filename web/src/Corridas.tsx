import { useEffect, useRef } from "react";
import { hora, plural } from "./formato";
import { corridaViva, filtrarPorCorrida, hayVivo, type Maquina, verCorridaEnCurso } from "./maquina";
import type { Corrida, EstadoVivo } from "./tipos";
import { cx, Etiqueta } from "./ui";

// Un punto por video revisado: lleno y verde si quedó como referente, un aro vacío si se
// descartó (se distinguen por la forma, no solo por el color), ámbar latiendo mientras se escribe
// su guion y un punto pequeño si no llegó a guardarse.
const PUNTO: Record<EstadoVivo | "sin_guardar", string> = {
  referente: "bg-pasa",
  no_viral: "border-2 border-punto",
  fuera_de_nicho: "border-2 border-punto",
  escribiendo: "bg-curso animate-latir",
  fallo: "scale-50 bg-punto",
  sin_guardar: "scale-50 bg-punto",
};

const TARJETA = "flex flex-col rounded-tarjeta bg-tarjeta p-4 text-left shadow-tarjeta transition-shadow hover:shadow-alta aria-pressed:ring-2 aria-pressed:ring-accion";

// Lo que hace el clic va escrito en la tarjeta, en el cobalto de lo que se pulsa.
const ACCION = "mt-auto pt-2.5 text-[0.8125rem] font-extrabold text-accion-texto";

function Puntos({ estados }: { estados: (EstadoVivo | "sin_guardar")[] }) {
  return (
    <span aria-hidden="true" className="mt-3 flex flex-wrap gap-1">
      {estados.map((estado, i) => <span key={i} className={cx("size-2.5 rounded-full transition-colors duration-500", PUNTO[estado])} />)}
    </span>
  );
}

function Guardada({ m, corrida }: { m: Maquina; corrida: Corrida }) {
  const viva = corridaViva(m, corrida);
  // En curso, los puntos van en el orden en que se revisan; al terminar, los referentes primero.
  const estados: (EstadoVivo | "sin_guardar")[] = viva
    ? m.vivo.videos.map((v) => v.estado)
    : m.videos.filter((v) => v.corrida_id === corrida.id).map((v) => v.estado).sort((a, b) => Number(b === "referente") - Number(a === "referente"));
  // Si el proceso se cerró a mitad de corrida, la base tiene sus videos pero el contador en 0:
  // se cuenta al menos lo guardado, para no mostrar «2 referentes nuevos de 0 videos».
  const revisados = viva ? estados.length : Math.max(corrida.revisados, estados.length);
  const nuevos = estados.filter((estado) => estado === "referente").length;
  const detenida = !viva && (corrida.error || !corrida.fin);
  while (estados.length < revisados) estados.push("sin_guardar");
  const elegida = viva ? m.pestana === "vivo" : m.corrida === corrida.id;

  return (
    <button
      type="button"
      aria-pressed={elegida}
      onClick={() => (viva ? verCorridaEnCurso() : filtrarPorCorrida(m.corrida === corrida.id ? null : corrida.id))}
      className={TARJETA}
    >
      <b className="font-extrabold">Corrida {corrida.id}</b>
      {viva
        ? <Etiqueta tono="curso" latiendo className="mt-1 self-start">En curso</Etiqueta>
        : <span className="text-[0.8125rem] font-semibold text-tinta-suave">{hora(corrida.inicio)}</span>}
      <span className="mt-2.5 text-[2rem] leading-none font-black">{nuevos}</span>
      <span className="mt-1 text-sm text-tinta-suave">
        {nuevos === 1 ? "referente nuevo" : "referentes nuevos"} de {plural(revisados, "video", "videos")}
      </span>
      {detenida && <Etiqueta tono="falla" className="mt-2 self-start">Se detuvo antes</Etiqueta>}
      <Puntos estados={estados} />
      <span className={ACCION}>{viva ? "Ver su avance" : elegida ? "Ver todas" : "Ver sus videos"}</span>
    </button>
  );
}

// La corrida de prueba no está en la base: su tarjeta sale de lo que va contando el servidor y
// desaparece al recargar la página.
function DePrueba({ m }: { m: Maquina }) {
  const { activa, videos } = m.vivo;
  const referentes = videos.filter((v) => v.estado === "referente").length;
  return (
    <button type="button" aria-pressed={m.pestana === "vivo"} onClick={verCorridaEnCurso} className={TARJETA}>
      <b className="font-extrabold">Corrida de prueba</b>
      {activa
        ? <Etiqueta tono="curso" latiendo className="mt-1 self-start">En curso</Etiqueta>
        : <Etiqueta tono="curso" className="mt-1 self-start">No se guardó</Etiqueta>}
      <span className="mt-2.5 text-[2rem] leading-none font-black">{referentes}</span>
      <span className="mt-1 text-sm text-tinta-suave">
        {referentes === 1 ? "referente" : "referentes"} entre {plural(videos.length, "video", "videos")}
      </span>
      {activa && <span className="mt-1 text-[0.8125rem] font-bold text-curso-texto">No se guarda</span>}
      <Puntos estados={videos.map((v) => v.estado)} />
      <span className={ACCION}>{activa ? "Ver su avance" : "Ver qué revisó"}</span>
    </button>
  );
}

export function Corridas({ m }: { m: Maquina }) {
  const franja = useRef<HTMLDivElement>(null);
  const dePrueba = m.vivo.prueba && hayVivo(m);
  const cuantas = m.corridas.length + Number(dePrueba);
  // Si no caben todas, se ve la más nueva: gimnasios con 9 corridas abriría mostrando la 1.
  useEffect(() => {
    if (franja.current) franja.current.scrollLeft = franja.current.scrollWidth;
  }, [cuantas, m.nicho?.id]);

  // Sin corridas no hay franja: lo que falta y qué hacer lo dice la lista, una sola vez.
  if (!cuantas) return null;
  return (
    <div ref={franja} role="group" aria-label="Corridas" className="-m-1.5 grid auto-cols-[minmax(9.25rem,1fr)] grid-flow-col gap-3 overflow-x-auto p-1.5 pb-3">
      {m.corridas.map((corrida) => <Guardada key={corrida.id} m={m} corrida={corrida} />)}
      {dePrueba && <DePrueba m={m} />}
    </div>
  );
}
