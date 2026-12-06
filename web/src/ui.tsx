// Piezas pequeñas que se repiten en toda la página.
import { Tooltip } from "@base-ui/react/tooltip";
import { type ReactElement, type ReactNode, useId } from "react";
import { cifra, posicion } from "./formato";
import type { Campo, Filtro } from "./tipos";

export const cx = (...clases: (string | false | null | undefined)[]) => clases.filter(Boolean).join(" ");

/** La barra bajo cada cifra: se llena hasta el valor y la marca oscura señala el mínimo.
    Con 21.821 likes la barra roja se queda antes de la marca de 30.000. */
export function Medidor({ valor, campo, filtro, orden = 0, alto = false, riel = "bg-riel" }: {
  valor: number | null;
  campo: Campo;
  filtro: Filtro;
  /** Puesto en la lista: cada barra arranca 35 ms después de la anterior, hasta la número 12. */
  orden?: number;
  alto?: boolean;
  /** Color del tramo vacío; sobre un fondo de color hace falta uno distinto del de las tarjetas blancas. */
  riel?: string;
}) {
  const llega = valor != null && valor >= filtro[campo];
  return (
    <span aria-hidden="true" className={cx("relative block rounded-full", riel, alto ? "h-2" : "h-1.5")}>
      <span
        className={cx("absolute inset-y-0 left-0 origin-left animate-crecer rounded-full", llega ? "bg-pasa" : "bg-falla")}
        style={{ width: `${posicion(valor, campo)}%`, animationDelay: `${Math.min(orden, 12) * 35}ms` }}
      />
      <span
        className={cx("absolute top-1/2 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-tinta shadow-[0_0_0_1.5px_var(--color-contorno)]", alto ? "h-4" : "h-3")}
        style={{ left: `${posicion(filtro[campo], campo)}%` }}
      />
    </span>
  );
}

const TONOS = {
  pasa: "bg-pasa-tenue text-pasa-texto",
  falla: "bg-falla-tenue text-falla-texto",
  curso: "bg-curso-tenue text-curso-texto",
  neutro: "bg-pozo text-tinta-suave",
};
export type Tono = keyof typeof TONOS;

export function Etiqueta({ tono, latiendo, className, children }: { tono: Tono; latiendo?: boolean; className?: string; children: ReactNode }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[0.8125rem] font-extrabold leading-tight", TONOS[tono], className)}>
      {latiendo && <span className="size-2 shrink-0 animate-latir rounded-full bg-curso" />}
      {children}
    </span>
  );
}

/** Explicación que aparece al pasar el cursor o al llegar con el teclado. El mismo texto queda
    en un elemento oculto para que un lector de pantalla lo lea junto al botón. */
export function Ayuda({ texto, children }: { texto: string; children: ReactElement }) {
  const id = useId();
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} aria-describedby={id} />
      <span id={id} className="sr-only">{texto}</span>
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={10} className="z-20">
          <Tooltip.Popup className="max-w-72 origin-(--transform-origin) rounded-2xl bg-tinta px-3.5 py-2.5 text-[0.8125rem] leading-snug font-semibold text-tarjeta shadow-alta transition-[transform,opacity] duration-150 ease-salida data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            {texto}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/** Miniatura del Short para las listas. */
export function Miniatura({ id }: { id: string }) {
  return (
    <img
      src={`https://i.ytimg.com/vi/${encodeURIComponent(id)}/default.jpg`}
      alt=""
      loading="lazy"
      className="h-14 w-11 rounded-[0.625rem] bg-riel object-cover"
    />
  );
}

/** Una cifra con su barra, para las filas de las listas. */
export function Cifra({ valor, campo, filtro, orden, className }: {
  valor: number | null;
  campo: Campo;
  filtro: Filtro;
  orden: number;
  className?: string;
}) {
  const llega = valor != null && valor >= filtro[campo];
  return (
    <span className={cx("block min-w-0", className)}>
      <span className={cx("block text-right text-[1.0625rem] leading-tight font-extrabold", !llega && "text-falla-texto")}>
        {valor == null ? "Ocultos" : cifra(valor)}
        {/* En pantallas angostas no hay encabezado de columnas: cada cifra lleva su nombre. */}
        <span className="ml-1 text-xs font-bold text-tinta-suave sm:hidden">{campo}</span>
      </span>
      <span className="mt-1.5 block">
        <Medidor valor={valor} campo={campo} filtro={filtro} orden={orden} />
      </span>
    </span>
  );
}
