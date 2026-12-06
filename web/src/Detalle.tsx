import { ArrowUp, Check, ChevronLeft, ChevronRight, Copy, ExternalLink, Play } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { bloques, cifra, fecha, guionEnTexto, motivo, pasa } from "./formato";
import { elegir, lista, type Maquina } from "./maquina";
import type { Campo, Video } from "./tipos";
import { cx, Medidor } from "./ui";

function Reproductor({ video }: { video: Video }) {
  const [viendo, setViendo] = useState(false);
  // oar2.jpg es la miniatura vertical del Short; si no existe se usa la de siempre, recortada.
  const [vertical, setVertical] = useState(true);
  const id = encodeURIComponent(video.video_id);
  const marco = "aspect-[9/16] w-full overflow-hidden rounded-[1.125rem] bg-black";

  if (viendo) {
    return (
      <iframe
        className={marco}
        src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0`}
        title={`Short original de ${video.cuenta || "la cuenta"}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setViendo(true)}
      className={cx(marco, "group relative block bg-cover bg-center")}
      // La miniatura pequeña (15 KB) se ve al instante de fondo mientras baja la vertical (más de 100 KB).
      style={{ backgroundImage: `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` }}
    >
      <img
        src={`https://i.ytimg.com/vi/${id}/${vertical ? "oar2" : "hqdefault"}.jpg`}
        onError={() => setVertical(false)}
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
      <span className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 bg-linear-to-t from-black/80 to-transparent p-3 pt-10 text-left text-sm leading-tight font-extrabold text-white">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-accion transition-transform duration-200 ease-salida group-hover:scale-110">
          <Play size={18} fill="currentColor" strokeWidth={0} className="translate-x-px" />
        </span>
        Reproducir el original
      </span>
    </button>
  );
}

function CifraGrande({ m, video, campo, nombre }: { m: Maquina; video: Video; campo: Campo; nombre: string }) {
  const valor = video[campo];
  const llega = pasa(video, campo, m.filtro);
  return (
    <div className={cx("grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 rounded-2xl px-4 pt-2.5 pb-3.5 text-[0.8125rem] font-bold", llega ? "bg-pasa-tenue" : "bg-falla-tenue")}>
      <dt className="text-tinta-suave">{nombre}</dt>
      <dd className="contents">
        <span className={cx("text-right", llega ? "text-pasa-texto" : "text-falla-texto")}>
          {llega ? `Pasa el mínimo de ${cifra(m.filtro[campo])}` : `No llega al mínimo de ${cifra(m.filtro[campo])}`}
        </span>
        <span className={cx("col-span-2 text-[1.625rem] leading-tight font-black", llega ? "text-tinta" : "text-falla-texto")}>{valor == null ? "Ocultos" : cifra(valor)}</span>
        <span className="col-span-2 mt-2"><Medidor valor={valor} campo={campo} filtro={m.filtro} alto riel="bg-surco" /></span>
      </dd>
    </div>
  );
}

function Copiar({ video, negocio }: { video: Video; negocio: string }) {
  const [resultado, setResultado] = useState<"copiado" | "error" | null>(null);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(guionEnTexto(video, negocio));
      setResultado("copiado");
    } catch {
      setResultado("error");
    }
    setTimeout(() => setResultado(null), 2000);
  }
  return (
    <button
      type="button"
      onClick={copiar}
      className={cx(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-[0.875rem] px-4 font-extrabold transition-colors",
        resultado === "copiado" ? "bg-pasa-tenue text-pasa-texto" : resultado === "error" ? "bg-falla-tenue text-falla-texto" : "bg-accion-tenue text-accion-texto hover:bg-accion hover:text-white",
      )}
    >
      {resultado === "copiado" ? <Check size={17} strokeWidth={3} /> : <Copy size={17} strokeWidth={2.5} />}
      <span aria-live="polite">{resultado === "copiado" ? "Guion copiado" : resultado === "error" ? "No se pudo copiar" : "Copiar guion"}</span>
    </button>
  );
}

function Guion({ video, negocio }: { video: Video; negocio: string }) {
  const rotulo = "text-xs font-extrabold text-tinta-suave";
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h3 className="min-w-0 text-lg leading-tight font-extrabold text-balance">Guion para {negocio}</h3>
        <Copiar video={video} negocio={negocio} />
      </div>
      <ol className="mt-3 grid gap-2">
        {bloques(video.guion).map((bloque, i) => (
          <li key={i} className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-3 rounded-2xl bg-pozo px-3.5 py-3">
            <span className="row-span-2">
              {bloque.tiempo && <span className="inline-block rounded-[0.625rem] bg-tinta px-2 py-0.5 text-[0.8125rem] font-extrabold whitespace-nowrap text-tarjeta">{bloque.tiempo}</span>}
            </span>
            <p><span className={rotulo}>Se dice </span><span className="font-semibold">{bloque.dice}</span></p>
            {bloque.ve && <p className="mt-1 text-sm text-tinta-suave"><span className={rotulo}>Se ve </span>{bloque.ve}</p>}
          </li>
        ))}
      </ol>
      {video.de_que_trata && (
        <>
          <h3 className="mt-6 text-lg leading-tight font-extrabold">De qué trata el original</h3>
          <p className="mt-1.5 max-w-[68ch] text-tinta-suave">{video.de_que_trata}</p>
        </>
      )}
      <h3 className="mt-6 text-lg leading-tight font-extrabold">Lo que dice el original</h3>
      <p className="mt-1.5 max-w-[68ch] text-tinta-suave">{video.transcripcion || "El original no tiene voz ni texto en pantalla."}</p>
    </>
  );
}

function Descarte({ m, video }: { m: Maquina; video: Video }) {
  return (
    <>
      <h3 className="text-lg leading-tight font-extrabold">Por qué no entró</h3>
      <p className="mt-1.5 max-w-[68ch] text-tinta-suave">
        {video.estado === "fuera_de_nicho"
          ? `Pasa el filtro de números, pero al ver el video se comprobó que no trata de ${m.nicho!.nombre}. ${video.de_que_trata || ""}`
          : `${motivo(video, m.filtro)}. Para entrar hacen falta las dos cifras: ${cifra(m.filtro.vistas)} vistas y ${cifra(m.filtro.likes)} likes. Si el autor oculta una, el video no pasa.`}
      </p>
    </>
  );
}

function Ficha({ m, video }: { m: Maquina; video: Video }) {
  const datos: [string, string][] = [
    ["Publicado", fecha(video.fecha)],
    ["Duración", video.duracion_s == null ? "Sin dato" : `${video.duracion_s} s`],
    ["Encontrado en", video.hashtag ? `#${video.hashtag}` : "Sin dato"],
    ["Lo trajo", `la corrida ${video.corrida_id}`],
  ];
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-[11.875rem_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-60 sm:max-w-none">
          {/* La clave reinicia el reproductor al cambiar de video; mientras sea el mismo, el Short sigue sonando. */}
          <Reproductor key={video.video_id} video={video} />
          {/^https:\/\//.test(video.url) && (
            <a href={video.url} target="_blank" rel="noopener" className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-extrabold text-accion-texto underline decoration-2 underline-offset-4 hover:text-tinta">
              Abrir en YouTube<ExternalLink size={15} strokeWidth={2.5} aria-hidden="true" />
            </a>
          )}
        </div>
        <div className="min-w-0">
          <h2 className="text-[1.375rem] leading-[1.15] font-black tracking-[-0.01em] [overflow-wrap:anywhere]">{video.cuenta || "Cuenta sin nombre"}</h2>
          {video.titulo && <p className="mt-1 text-tinta-suave [overflow-wrap:anywhere]">{video.titulo}</p>}
          <dl className="mt-3.5 grid gap-2.5">
            <CifraGrande m={m} video={video} campo="vistas" nombre="Vistas" />
            <CifraGrande m={m} video={video} campo="likes" nombre="Likes" />
          </dl>
          <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {datos.map(([nombre, valor]) => (
              <div key={nombre}>
                <dt className="text-xs font-extrabold text-tinta-suave">{nombre}</dt>
                <dd className="font-bold">{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="mt-5">
        {video.estado === "referente" ? <Guion video={video} negocio={m.nicho!.negocio} /> : <Descarte m={m} video={video} />}
      </div>
    </>
  );
}

// En pantallas angostas la ficha queda debajo de la lista: con estos botones se pasa de un video
// al siguiente sin subir y bajar cada vez (con 15 referentes eran 15 idas y vueltas).
function Pasos({ m }: { m: Maquina }) {
  const videos = lista(m);
  const puesto = videos.findIndex((v) => v.video_id === m.video);
  if (puesto < 0) return null;
  const paso = "grid size-10 place-items-center rounded-full bg-accion-tenue text-accion-texto enabled:hover:bg-accion enabled:hover:text-white disabled:opacity-40";
  function volver() {
    const fila = document.querySelector<HTMLElement>("[role=tabpanel] [aria-current=true]");
    fila?.scrollIntoView({ block: "center" });
    fila?.focus({ preventScroll: true });
  }
  return (
    <div className="mb-4 flex items-center gap-2 xl:hidden">
      <button type="button" onClick={volver} className="mr-auto inline-flex h-10 items-center gap-1.5 rounded-full bg-accion-tenue pr-4 pl-3 font-extrabold text-accion-texto hover:bg-accion hover:text-white">
        <ArrowUp size={17} strokeWidth={3} aria-hidden="true" />Lista
      </button>
      <button type="button" aria-label="Video anterior" disabled={puesto === 0} onClick={() => elegir(videos[puesto - 1].video_id)} className={paso}>
        <ChevronLeft size={19} strokeWidth={3} />
      </button>
      <span className="min-w-14 text-center text-sm font-bold text-tinta-suave">{puesto + 1} de {videos.length}</span>
      <button type="button" aria-label="Video siguiente" disabled={puesto === videos.length - 1} onClick={() => elegir(videos[puesto + 1].video_id)} className={paso}>
        <ChevronRight size={19} strokeWidth={3} />
      </button>
    </div>
  );
}

export function Detalle({ m }: { m: Maquina }) {
  // En la pestaña de la corrida la lista es el avance en vivo, no videos que se puedan elegir:
  // la ficha lo dice en vez de seguir mostrando un video de otra pestaña.
  const enCorrida = m.pestana === "vivo";
  const video = enCorrida ? undefined : m.videos.find((v) => v.video_id === m.video);
  const conGuion = video?.estado === "referente";
  return (
    <aside
      id="detalle"
      aria-label="Video elegido"
      className="scroll-mt-4 rounded-[1.5rem] bg-tarjeta p-5 shadow-tarjeta sm:p-[1.375rem] xl:sticky xl:top-4 xl:max-h-[calc(100dvh-5.875rem)] xl:overflow-y-auto"
    >
      {video ? (
        <>
          <Pasos m={m} />
          <motion.div key={video.video_id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={conGuion ? "xl:pb-12" : undefined}>
            <Ficha m={m} video={video} />
          </motion.div>
          {/* El guion sigue más abajo de lo que cabe: el borde de la ficha se desvanece para que se
              note. Al llegar al final, el degradado queda sobre el hueco de arriba y no tapa texto.
              La ficha de un descartado es corta y no lo lleva. */}
          {conGuion && <div aria-hidden="true" className="pointer-events-none sticky -bottom-[1.375rem] -mt-12 hidden h-12 bg-linear-to-t from-tarjeta to-transparent xl:block" />}
        </>
      ) : (
        <p className="max-w-[45ch] py-10 text-tinta-suave">
          {enCorrida
            ? "Mientras miras el avance de la corrida no hay un video elegido. Abre «Referentes» o «Descartados» y elige uno para ver el original con su guion."
            : m.videos.length
              ? "Elige un video de la lista para ver el original y su guion."
              : "Aquí se verán el Short original y su guion cuando una corrida traiga el primer referente."}
        </p>
      )}
    </aside>
  );
}
