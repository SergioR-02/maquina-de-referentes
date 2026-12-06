import { Progress } from "@base-ui/react/progress";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { etiquetas, motivo, plural } from "./formato";
import { abrirPestana, filtrarPorCorrida, type Maquina } from "./maquina";
import type { EstadoVivo, VideoVivo } from "./tipos";
import { Cifra, cx, Etiqueta, Miniatura, type Tono } from "./ui";

// Textos cortos: que el video pasa el filtro ya lo dicen sus dos barras verdes.
const EN_VIVO: Record<Exclude<EstadoVivo, "no_viral">, string> = {
  escribiendo: "Escribiendo su guion",
  referente: "Referente nuevo, con guion",
  fuera_de_nicho: "No es del nicho",
  fallo: "Falló el guion; se reintenta",
};

// En una corrida de prueba el guion no se escribe: se vuelve a comprobar el que ya estaba guardado.
const EN_PRUEBA: typeof EN_VIVO = {
  ...EN_VIVO,
  escribiendo: "Comprobando su guion",
  referente: "Referente, con guion",
  fallo: "Su guion no dura de 30 a 60 s",
};

const TONO: Record<EstadoVivo, Tono> = { escribiendo: "curso", referente: "pasa", no_viral: "falla", fuera_de_nicho: "neutro", fallo: "falla" };

const BOTON = "rounded-[0.875rem] bg-tarjeta px-4 py-2 font-extrabold text-accion-texto shadow-tarjeta hover:bg-accion hover:text-white";

function Aviso({ tono, titulo, children }: { tono: Tono; titulo: string; children?: ReactNode }) {
  const fondo = { curso: "bg-curso-tenue", pasa: "bg-pasa-tenue", falla: "bg-falla-tenue", neutro: "bg-tarjeta" }[tono];
  const color = { curso: "text-curso-texto", pasa: "text-pasa-texto", falla: "text-falla-texto", neutro: "text-tinta" }[tono];
  return (
    <div className={cx("rounded-tarjeta px-5 py-4", fondo)}>
      <p role="status" className={cx("text-lg leading-snug font-extrabold", color)}>{titulo}</p>
      {children}
    </div>
  );
}

function Cabeza({ m, nuevos }: { m: Maquina; nuevos: number }) {
  const { activa, videos, resultado, prueba } = m.vivo;
  const max = m.vivo.max ?? 0;
  const revisados = plural(videos.length, "video revisado", "videos revisados");
  const nota = "mt-1 max-w-[65ch] font-semibold text-tinta";

  if (activa) {
    if (!videos.length) {
      return <Aviso tono="curso" titulo={prueba ? "Leyendo los videos que las corridas reales guardaron de este nicho…" : `Buscando Shorts en ${etiquetas(m.nicho!.hashtags)}…`} />;
    }
    return (
      <Aviso tono="curso" titulo={`Van ${nuevos} de ${plural(max, "referente", "referentes")}`}>
        <Progress.Root value={nuevos} max={max} aria-label="Referentes encontrados" className="mt-2.5">
          <Progress.Track className="h-2 overflow-hidden rounded-full bg-curso/35">
            <Progress.Indicator className="rounded-full bg-curso-texto transition-[width] duration-500 ease-salida" />
          </Progress.Track>
        </Progress.Root>
        <p className={cx(nota, "mt-2.5")}>
          {prueba
            ? `Corrida de prueba, con ${revisados}. Repite videos ya guardados, sin llamar a YouTube ni a Gemini.`
            // «Entre 4 y 7 minutos» es lo que tardaron las corridas 1, 2 y 4 de gimnasios (5 referentes cada una).
            : `Con ${revisados}. Traer 5 ha tardado entre 4 y 7 minutos.`}
        </p>
      </Aviso>
    );
  }

  const error = resultado?.error;
  if (prueba) {
    const cuenta = `${plural(nuevos, "referente", "referentes")} entre ${revisados}`;
    if (error) return <Aviso tono="falla" titulo={`La corrida de prueba se detuvo con ${cuenta}.`}><p className={nota}>{error}</p></Aviso>;
    return (
      <Aviso tono="curso" titulo={`La corrida de prueba terminó con ${cuenta}.`}>
        <p className={nota}>No se guardó nada.{!m.real && " Las corridas reales necesitan una clave de Gemini, que este sitio no tiene."}</p>
        <button type="button" className={cx(BOTON, "mt-3")} onClick={() => { filtrarPorCorrida(null); abrirPestana("referentes"); }}>
          Ver los referentes guardados
        </button>
      </Aviso>
    );
  }

  const corridaId = resultado?.corrida_id;
  const cuenta = `${plural(nuevos, "referente nuevo", "referentes nuevos")} de ${revisados}`;
  if (error) {
    return (
      <Aviso tono="falla" titulo={corridaId ? `La corrida ${corridaId} se detuvo antes de tiempo con ${cuenta}.` : "La corrida no pudo empezar."}>
        <p className={nota}>{error}</p>
      </Aviso>
    );
  }
  return (
    <Aviso tono="pasa" titulo={`La corrida ${corridaId} terminó con ${cuenta}.`}>
      {nuevos > 0 && corridaId != null && (
        <button type="button" className={cx(BOTON, "mt-3")} onClick={() => filtrarPorCorrida(corridaId)}>Ver sus referentes</button>
      )}
    </Aviso>
  );
}

function Fila({ m, video }: { m: Maquina; video: VideoVivo }) {
  const texto = video.estado === "no_viral"
    ? `No pasa: ${motivo(video, m.filtro).toLowerCase()}`
    : (m.vivo.prueba ? EN_PRUEBA : EN_VIVO)[video.estado];
  return (
    <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 rounded-[1.125rem] bg-tarjeta p-2.5 pr-4 shadow-tarjeta sm:grid-cols-[2.75rem_minmax(0,1fr)_8rem_7rem_12.5rem]">
      <Miniatura id={video.video_id} />
      <span className="col-span-2 min-w-0 sm:col-span-1">
        <b className="block truncate font-extrabold">{video.cuenta || "Cuenta sin nombre"}</b>
        <span className="block truncate text-[0.8125rem] text-tinta-suave">{video.titulo}</span>
      </span>
      <Cifra valor={video.vistas} campo="vistas" filtro={m.filtro} orden={0} className="col-start-2 sm:col-start-auto" />
      <Cifra valor={video.likes} campo="likes" filtro={m.filtro} orden={0} />
      <span className="col-span-2 col-start-2 sm:col-span-1 sm:col-start-auto">
        <Etiqueta tono={TONO[video.estado]} latiendo={video.estado === "escribiendo"}>{texto}</Etiqueta>
      </span>
    </div>
  );
}

export function Vivo({ m }: { m: Maquina }) {
  const { videos } = m.vivo;
  const nuevos = videos.filter((v) => v.estado === "referente").length;
  return (
    <>
      <Cabeza m={m} nuevos={nuevos} />
      {/* La más reciente arriba; cada fila cambia de estado en su sitio. */}
      <ul className="mt-3 grid gap-2">
        <AnimatePresence initial={false}>
          {[...videos].reverse().map((video) => (
            <motion.li key={video.video_id} layout="position" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
              <Fila m={m} video={video} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
