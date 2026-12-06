import { Tabs } from "@base-ui/react/tabs";
import { ArrowDown, ArrowUp, ChevronsUpDown, X } from "lucide-react";
import { motion } from "motion/react";
import type { KeyboardEvent, ReactNode } from "react";
import { cifra, etiquetas, fecha, motivo, plural } from "./formato";
import { abrirPestana, cambiarNicho, elegir, filtrarPorCorrida, grupos, hayVivo, lista, type Maquina, ordenarPor } from "./maquina";
import type { CampoOrden, Pestana, Video } from "./tipos";
import { Cifra, cx, Etiqueta, Miniatura } from "./ui";
import { Vivo } from "./Vivo";

// Las mismas columnas en el encabezado y en cada fila. La última es más ancha en los descartados
// porque ahí va el motivo («Faltan 100.000 vistas y faltan 1.000 likes») y no una fecha.
const COLUMNAS = {
  referentes: "sm:grid-cols-[2.75rem_minmax(0,1fr)_8.5rem_7.5rem_6.5rem]",
  descartados: "sm:grid-cols-[2.75rem_minmax(0,1fr)_8rem_7rem_10.5rem]",
};

function Ordenar({ m, campo, texto, minimo }: { m: Maquina; campo: CampoOrden; texto: string; minimo?: number }) {
  const activo = m.orden?.campo === campo;
  const Icono = !activo ? ChevronsUpDown : m.orden!.sube ? ArrowUp : ArrowDown;
  const sentido = !activo ? "" : m.orden!.sube ? ", de menor a mayor" : ", de mayor a menor";
  return (
    <span className="flex flex-col items-end">
      <button
        type="button"
        aria-label={`Ordenar por ${texto.toLowerCase()}${sentido}`}
        aria-pressed={activo}
        onClick={() => ordenarPor(campo)}
        className="-mr-1.5 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.8125rem] font-extrabold text-tinta-suave transition-colors hover:text-tinta aria-pressed:bg-accion-tenue aria-pressed:text-accion-texto"
      >
        {texto}<Icono size={14} strokeWidth={3} />
      </button>
      {minimo != null && (
        <span className="hidden items-center gap-1 text-xs font-semibold text-tinta-suave sm:flex">
          <span aria-hidden="true" className="h-3 w-[3px] rounded-full bg-tinta" />mín. {cifra(minimo)}
        </span>
      )}
    </span>
  );
}

function moverConFlechas(evento: KeyboardEvent<HTMLButtonElement>) {
  if (evento.key !== "ArrowDown" && evento.key !== "ArrowUp") return;
  const fila = evento.currentTarget.closest("li");
  const destino = (evento.key === "ArrowDown" ? fila?.nextElementSibling : fila?.previousElementSibling)?.querySelector("button");
  if (!destino) return;
  evento.preventDefault();
  destino.focus();
  destino.click();
}

function alElegir(video: Video, conRaton: boolean) {
  elegir(video.video_id);
  // En pantallas angostas la ficha queda debajo de la lista: se lleva la vista hasta ella.
  if (conRaton && matchMedia("(max-width: 79.99rem)").matches) {
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("detalle")?.scrollIntoView({ block: "start", behavior: suave ? "smooth" : "auto" });
  }
}

function Fila({ m, video, orden, referente }: { m: Maquina; video: Video; orden: number; referente: boolean }) {
  return (
    <button
      type="button"
      aria-current={video.video_id === m.video ? "true" : undefined}
      // `detail` es 0 cuando el «clic» viene del teclado (Enter o las flechas): ahí no se mueve la vista.
      onClick={(evento) => alElegir(video, evento.detail > 0)}
      onKeyDown={moverConFlechas}
      className={cx(
        "grid w-full grid-cols-[2.75rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 rounded-[1.125rem] bg-tarjeta p-2.5 pr-4 text-left shadow-tarjeta transition-shadow hover:shadow-alta aria-[current=true]:ring-2 aria-[current=true]:ring-accion",
        COLUMNAS[referente ? "referentes" : "descartados"],
      )}
    >
      <Miniatura id={video.video_id} />
      <span className="col-span-2 min-w-0 sm:col-span-1">
        <b className="block truncate font-extrabold">{video.cuenta || "Cuenta sin nombre"}</b>
        <span className="block truncate text-[0.8125rem] text-tinta-suave">{video.titulo}</span>
      </span>
      <Cifra valor={video.vistas} campo="vistas" filtro={m.filtro} orden={orden} className="col-start-2 sm:col-start-auto" />
      <Cifra valor={video.likes} campo="likes" filtro={m.filtro} orden={orden} />
      <span className="col-span-2 col-start-2 sm:col-span-1 sm:col-start-auto sm:text-right">
        {referente
          ? <span className="text-sm font-semibold text-tinta-suave"><span className="sm:hidden">Publicado el </span>{fecha(video.fecha)}</span>
          : <Etiqueta tono="falla">{motivo(video, m.filtro)}</Etiqueta>}
      </span>
    </button>
  );
}

function Vacio({ children }: { children: ReactNode }) {
  return <div className="rounded-tarjeta bg-tarjeta px-6 py-8 text-tinta-suave shadow-tarjeta [&_p]:max-w-[62ch]">{children}</div>;
}

function Videos({ m, referente }: { m: Maquina; referente: boolean }) {
  const videos = lista(m);
  const nicho = m.nicho!;
  const marca = <span aria-hidden="true" className="h-3 w-[3px] shrink-0 rounded-full bg-tinta" />;
  if (!videos.length) {
    if (m.corrida != null) {
      return (
        <Vacio>
          <p>{referente ? `La corrida ${m.corrida} no trajo referentes nuevos.` : `La corrida ${m.corrida} no descartó ningún video.`}</p>
          <button type="button" onClick={() => filtrarPorCorrida(null)} className="mt-4 rounded-[0.875rem] bg-accion-tenue px-4 py-2 font-extrabold text-accion-texto hover:bg-accion hover:text-white">
            Ver todas las corridas
          </button>
        </Vacio>
      );
    }
    // La salida de un nicho vacío: el primero que sí tiene algo que ver.
    const conReferentes = m.nichos.find((otro) => otro.referentes > 0);
    return (
      <Vacio>
        {referente ? (
          <>
            <p className="text-lg font-extrabold text-tinta">Todavía no hay referentes de {nicho.nombre}.</p>
            <p className="mt-2">
              Una corrida busca Shorts en {etiquetas(nicho.hashtags)}, se queda con los que llegan a {cifra(m.filtro.vistas)} vistas
              y {cifra(m.filtro.likes)} likes, y les escribe un guion para {nicho.negocio}.
            </p>
            <p className="mt-2 font-bold text-tinta">
              {m.real
                ? "Para lanzar la primera, pulsa «Corrida real», junto al nombre del nicho."
                : m.videos.length
                  ? "Este sitio no lanza corridas reales: le falta la clave de Gemini."
                  : "Este sitio no lanza corridas reales (le falta la clave de Gemini) y la de prueba repite videos guardados, que este nicho todavía no tiene."}
            </p>
            {conReferentes && (
              <button type="button" onClick={() => cambiarNicho(conReferentes.id)} className="mt-4 rounded-[0.875rem] bg-accion-tenue px-4 py-2 font-extrabold text-accion-texto hover:bg-accion hover:text-white">
                Ver {conReferentes.nombre}, con {plural(conReferentes.referentes, "referente", "referentes")}
              </button>
            )}
          </>
        ) : (
          <p>Aquí aparecen los videos que una corrida revisó y no entraron, cada uno con la cifra que le faltó.</p>
        )}
      </Vacio>
    );
  }
  return (
    <>
      <div className={cx("mb-2 flex items-start justify-end gap-x-3.5 px-2.5 pr-4 sm:grid", COLUMNAS[referente ? "referentes" : "descartados"])}>
        <span className="mr-auto text-[0.8125rem] font-extrabold text-tinta-suave sm:col-span-2">
          <span className="sm:hidden">Ordenar por</span><span className="hidden sm:inline">Cuenta</span>
        </span>
        <Ordenar m={m} campo="vistas" texto="Vistas" minimo={m.filtro.vistas} />
        <Ordenar m={m} campo="likes" texto="Likes" minimo={m.filtro.likes} />
        {referente
          ? <Ordenar m={m} campo="fecha" texto="Publicado" />
          : <span className="hidden text-right text-[0.8125rem] font-extrabold text-tinta-suave sm:block">Por qué no entró</span>}
      </div>
      {/* En pantallas angostas no cabe «mín.» bajo cada columna: la marca se explica en una línea. */}
      <p className="mb-2 flex items-center gap-1.5 px-2.5 text-xs font-semibold text-tinta-suave sm:hidden">
        {marca}La marca es el mínimo: {cifra(m.filtro.vistas)} vistas y {cifra(m.filtro.likes)} likes.
      </p>
      <ul className="grid gap-2">
        {videos.map((video, i) => (
          <motion.li key={video.video_id} layout="position">
            <Fila m={m} video={video} orden={i} referente={referente} />
          </motion.li>
        ))}
      </ul>
      {/* La barra dice a la vista si la cifra pasa la marca; cuánto le falta lo dice el número. */}
      <p className="mt-3 max-w-[75ch] px-2.5 text-xs font-semibold text-tinta-suave">
        Las barras van por saltos de 10: cada cuarto de barra multiplica la cifra por 10, para que quepan en la misma
        escala {cifra(m.filtro.vistas)} vistas y {cifra(m.filtro.vistas * 1000)}. La distancia exacta al mínimo la da la cifra.
      </p>
    </>
  );
}

const PESTANA = "relative z-1 flex h-9 items-center gap-2 rounded-full px-4 font-extrabold whitespace-nowrap text-tinta-suave transition-colors duration-200 outline-offset-2 hover:text-tinta data-active:text-tarjeta";

export function Lista({ m }: { m: Maquina }) {
  const cuantos = grupos(m);
  const vivo = hayVivo(m);
  const corrida = m.corridas.find((c) => c.id === m.corrida);
  const rotuloVivo = m.vivo.prueba
    ? (m.vivo.activa ? "Prueba en curso" : "Corrida de prueba")
    : (m.vivo.activa ? "Corrida en curso" : "Última corrida");

  return (
    <Tabs.Root value={m.pestana} onValueChange={(valor) => abrirPestana(valor as Pestana)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Tabs.List className="relative z-0 flex max-w-full gap-1 overflow-x-auto">
          <Tabs.Tab value="referentes" className={PESTANA}>Referentes <span className="font-semibold">{cuantos.referentes.length}</span></Tabs.Tab>
          <Tabs.Tab value="descartados" className={PESTANA}>Descartados <span className="font-semibold">{cuantos.descartados.length}</span></Tabs.Tab>
          {vivo && (
            <Tabs.Tab value="vivo" className={PESTANA}>
              {m.vivo.activa && <span className="size-2 animate-latir rounded-full bg-curso shadow-[0_0_0_1.5px_var(--color-contorno)]" />}{rotuloVivo}
            </Tabs.Tab>
          )}
          <Tabs.Indicator className="absolute top-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-full bg-tinta transition-[translate,width] duration-300 ease-salida" />
        </Tabs.List>
        {corrida && m.pestana !== "vivo" && (
          <button type="button" onClick={() => filtrarPorCorrida(null)} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-accion-tenue pr-2.5 pl-3.5 text-sm font-extrabold text-accion-texto hover:bg-accion hover:text-white">
            Solo la corrida {corrida.id}<X size={15} strokeWidth={3} aria-hidden="true" /><span className="sr-only">: quitar el filtro y ver todas</span>
          </button>
        )}
      </div>

      {corrida?.error && m.pestana !== "vivo" && (
        <p className="mb-3 rounded-2xl bg-falla-tenue px-4 py-3 font-semibold text-falla-texto">
          La corrida {corrida.id} se detuvo antes de tiempo. {corrida.error}
        </p>
      )}

      <Tabs.Panel value={m.pestana} className="outline-offset-4">
        {m.pestana === "vivo" ? <Vivo m={m} /> : <Videos m={m} referente={m.pestana === "referentes"} />}
      </Tabs.Panel>
    </Tabs.Root>
  );
}
