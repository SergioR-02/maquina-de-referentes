import { Tooltip } from "@base-ui/react/tooltip";
import { X } from "lucide-react";
import { MotionConfig } from "motion/react";
import { Cabecera, Lanzador } from "./Cabecera";
import { Corridas } from "./Corridas";
import { Detalle } from "./Detalle";
import { cifra, etiquetas } from "./formato";
import { Lista } from "./Lista";
import { cerrarAlerta, hayVivo, type Maquina, useMaquina } from "./maquina";
import { cx } from "./ui";

const COLUMNAS = "grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_33rem] 2xl:grid-cols-[minmax(0,1fr)_35rem]";

/** Lo que se ve mientras llega la primera respuesta del servidor: la forma de la página, vacía. */
function Esqueleto() {
  const hueco = "animate-latir rounded-tarjeta bg-arena";
  return (
    <div className={COLUMNAS} aria-busy="true" aria-label="Cargando los referentes">
      <div>
        <div className={cx(hueco, "h-10 w-56")} />
        <div className={cx(hueco, "mt-3 h-5 w-full max-w-xl")} />
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className={cx(hueco, "h-32")} />)}
        </div>
        <div className="mt-6 grid gap-2">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className={cx(hueco, "h-[4.75rem]")} />)}
        </div>
      </div>
      <div className={cx(hueco, "h-[38rem]")} />
    </div>
  );
}

function Tablero({ m }: { m: Maquina }) {
  const nicho = m.nicho!;
  // Un nicho sin videos ni corrida en marcha no tiene nada que poner en la ficha: queda una sola
  // columna, con lo que falta y qué hacer dicho una vez en la lista.
  const vacio = !m.videos.length && !hayVivo(m);
  return (
    <main className={cx(vacio ? "max-w-[60rem]" : COLUMNAS, "transition-opacity duration-200", m.cargando && "opacity-50")} aria-busy={m.cargando}>
      <div className="min-w-0">
        {/* Los botones de corrida van junto al nombre del nicho porque la corrida es de ese nicho, y
            porque los cuatro nombres de nicho ya ocupan la barra superior. */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 className="text-[2.125rem] leading-[1.1] font-black tracking-[-0.02em]">{nicho.nombre}</h2>
          <Lanzador m={m} />
        </div>
        <p className="mt-2 max-w-[72ch] text-tinta-suave">
          Shorts de {etiquetas(nicho.hashtags)} con {cifra(m.filtro.vistas)} vistas y {cifra(m.filtro.likes)} likes como mínimo,
          cada uno con su guion para {nicho.negocio}.
        </p>
        <div className="mt-4"><Corridas m={m} /></div>
        <div className="mt-5"><Lista m={m} /></div>
      </div>
      {!vacio && <Detalle m={m} />}
    </main>
  );
}

export function App() {
  const m = useMaquina();
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
      <Tooltip.Provider delay={250}>
        <div className="mx-auto max-w-[105rem] px-4 pb-12 sm:px-8">
          <Cabecera m={m} />
          {m.alerta && (
            <div role="alert" className="mb-4 flex items-start gap-3 rounded-2xl bg-falla-tenue py-3 pr-3 pl-4 font-bold text-falla-texto">
              <p className="mr-auto max-w-[80ch] self-center">{m.alerta}</p>
              <button type="button" aria-label="Cerrar el aviso" onClick={cerrarAlerta} className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-falla-texto hover:text-falla-tenue">
                <X size={17} strokeWidth={3} />
              </button>
            </div>
          )}
          {m.listo && m.nicho ? <Tablero m={m} /> : !m.alerta && <Esqueleto />}
        </div>
      </Tooltip.Provider>
    </MotionConfig>
  );
}
