import { NumberField } from "@base-ui/react/number-field";
import { LoaderCircle, Minus, Moon, Plus, Sun } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { cifra, plural } from "./formato";
import { cambiarNicho, lanzar, type Maquina } from "./maquina";
import { Ayuda, cx } from "./ui";

/** La marca es el medidor de la página en pequeño, con sus mismos colores: una barra verde que
    pasa la señal oscura del mínimo. */
function Marca() {
  return (
    <svg viewBox="0 0 32 32" className="size-8 shrink-0 rounded-[0.5625rem] shadow-tarjeta" aria-hidden="true">
      <rect width="32" height="32" className="fill-tarjeta" />
      <rect x="5" y="13.5" width="22" height="5" rx="2.5" className="fill-riel" />
      <rect x="5" y="13.5" width="16" height="5" rx="2.5" className="fill-pasa" />
      <rect x="11" y="9" width="3" height="14" rx="1.5" className="fill-tinta" />
    </svg>
  );
}

/** Cambia entre fondo claro y oscuro. Al cargar ya viene puesto (lo decide index.html: lo último
    que se eligió aquí o, si nunca se tocó, el tema del sistema). */
function Tema() {
  const [oscuro, setOscuro] = useState(() => document.documentElement.dataset.tema === "oscuro");
  useEffect(() => {
    document.documentElement.dataset.tema = oscuro ? "oscuro" : "claro";
    // La barra del navegador del teléfono toma el color del fondo: arena de día, índigo de noche.
    const papel = getComputedStyle(document.documentElement).getPropertyValue("--color-papel").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", papel);
  }, [oscuro]);

  function cambiar() {
    setOscuro(!oscuro);
    try {
      localStorage.setItem("tema", oscuro ? "claro" : "oscuro");
    } catch {
      // Con el almacenamiento bloqueado el cambio vale solo para esta visita.
    }
  }
  return (
    <Ayuda texto={oscuro ? "Cambiar a fondo claro" : "Cambiar a fondo oscuro"}>
      <button type="button" aria-label="Modo oscuro" aria-pressed={oscuro} onClick={cambiar} className="ml-auto grid size-11 shrink-0 place-items-center rounded-full bg-tarjeta text-tinta-suave shadow-tarjeta transition-colors hover:text-tinta">
        {oscuro ? <Sun size={19} strokeWidth={2.5} /> : <Moon size={19} strokeWidth={2.5} />}
      </button>
    </Ayuda>
  );
}

function Nichos({ m }: { m: Maquina }) {
  if (!m.nichos.length) return <div className="h-11 w-96 max-w-full animate-latir rounded-full bg-arena" />;
  return (
    <nav aria-label="Nichos" className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-arena p-1 [scrollbar-width:none] max-[84rem]:order-last [&::-webkit-scrollbar]:hidden">
      {m.nichos.map((nicho) => {
        const activo = nicho.id === m.nicho?.id;
        const corriendo = m.vivo.activa && m.vivo.nicho === nicho.id;
        return (
          <button
            key={nicho.id}
            type="button"
            aria-current={activo ? "page" : undefined}
            aria-label={`${nicho.nombre}, ${plural(nicho.referentes, "referente", "referentes")}${corriendo ? ", con una corrida en curso" : ""}`}
            onClick={() => cambiarNicho(nicho.id)}
            className="relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 font-bold text-tinta-suave transition-colors hover:text-tinta aria-[current=page]:text-tinta"
          >
            {activo && <motion.span layoutId="nicho-activo" className="absolute inset-0 rounded-full bg-tarjeta shadow-tarjeta" />}
            <span className="relative">{nicho.nombre}</span>
            <span className={cx("relative rounded-full px-2 text-[0.8125rem] font-extrabold", activo ? "bg-accion-tenue text-accion-texto" : "bg-papel/70")}>
              {cifra(nicho.referentes)}
            </span>
            {corriendo && <span className="relative size-2 animate-latir rounded-full bg-curso" />}
          </button>
        );
      })}
    </nav>
  );
}

const PASO = "grid size-9 place-items-center rounded-full text-tinta-suave transition-colors enabled:hover:bg-pozo enabled:hover:text-tinta disabled:opacity-40";
const BOTON = "inline-flex h-11 items-center max-sm:flex-1 justify-center gap-2 rounded-[0.875rem] px-5 font-extrabold whitespace-nowrap transition-[background-color,box-shadow,translate] enabled:active:translate-y-px disabled:opacity-55";
const PRINCIPAL = "bg-accion text-white shadow-[0_8px_18px_-8px_rgb(43_68_255/0.75)] enabled:hover:bg-accion-fuerte";
const SECUNDARIO = "bg-tarjeta text-accion-texto shadow-tarjeta enabled:hover:bg-accion-tenue";

export function Lanzador({ m }: { m: Maquina }) {
  const [max, setMax] = useState<number | null>(5);
  const id = useId();
  const { activa, prueba } = m.vivo;
  const ocupado = activa || m.lanzando;
  const valido = max != null && max >= 1 && max <= 20;
  // La prueba repite los videos guardados del nicho: sin ninguno, el servidor la rechaza.
  const sinVideos = !m.videos.length;
  const correr = (dePrueba: boolean) => valido && lanzar(max, dePrueba);

  return (
    <form className="flex flex-wrap items-center gap-2.5 max-sm:w-full" onSubmit={(evento) => evento.preventDefault()}>
      <NumberField.Root id={id} value={max} onValueChange={setMax} min={1} max={20} disabled={ocupado} className="flex items-center gap-2.5 max-sm:w-full">
        <Ayuda texto="Cuántos referentes nuevos trae la corrida como mucho, de 1 a 20. Con 5 se detiene al quinto que pasa el filtro.">
          <label htmlFor={id} className="font-bold text-tinta-suave">Máximo</label>
        </Ayuda>
        <NumberField.Group className="flex h-11 items-center rounded-full bg-tarjeta px-1 shadow-tarjeta">
          <NumberField.Decrement aria-label="Un referente menos" className={PASO}><Minus size={16} strokeWidth={3} /></NumberField.Decrement>
          <NumberField.Input aria-label="Máximo de referentes" className="w-8 bg-transparent text-center text-base font-extrabold outline-none" />
          <NumberField.Increment aria-label="Un referente más" className={PASO}><Plus size={16} strokeWidth={3} /></NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>

      <Ayuda texto={sinVideos
        ? "Este nicho no tiene videos guardados que repetir. Pruébala en un nicho que ya tenga corridas."
        : "Repite videos que ya están guardados para mostrar cómo avanza una corrida. No llama a YouTube ni a Gemini y no guarda nada."}>
        {/* Sin clave de Gemini (el sitio público) es la única corrida posible y pasa a ser el botón principal. */}
        <button type="button" disabled={ocupado || !valido || sinVideos} onClick={() => correr(true)} className={cx(BOTON, m.real ? SECUNDARIO : PRINCIPAL, activa && prueba && "disabled:opacity-100")}>
          {activa && prueba && <LoaderCircle size={17} strokeWidth={3} className="animate-spin" />}
          {activa && prueba ? "Probando…" : "Corrida de prueba"}
        </button>
      </Ayuda>
      {m.real && (
        <Ayuda texto="Busca Shorts nuevos en YouTube, comprueba sus cifras y escribe un guion para cada referente con Gemini. Traer 5 ha tardado entre 4 y 7 minutos.">
          <button type="button" disabled={ocupado || !valido} onClick={() => correr(false)} className={cx(BOTON, PRINCIPAL, activa && !prueba && "disabled:opacity-100")}>
            {activa && !prueba && <LoaderCircle size={17} strokeWidth={3} className="animate-spin" />}
            {activa && !prueba ? "Corriendo…" : "Corrida real"}
          </button>
        </Ayuda>
      )}
    </form>
  );
}

export function Cabecera({ m }: { m: Maquina }) {
  return (
    <header className="flex flex-wrap items-center gap-x-7 gap-y-3 py-4">
      <h1 className="flex items-center gap-2.5 text-xl font-black tracking-[-0.01em]"><Marca />Máquina de referentes</h1>
      <Nichos m={m} />
      <Tema />
    </header>
  );
}
