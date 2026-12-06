export type Campo = "vistas" | "likes";
export type Estado = "referente" | "no_viral" | "fuera_de_nicho";
/** Estados que solo existen mientras una corrida avanza: el guion en escritura y el guion fallido. */
export type EstadoVivo = Estado | "escribiendo" | "fallo";

export interface Filtro {
  vistas: number;
  likes: number;
}

export interface Nicho {
  id: string;
  nombre: string;
  hashtags: string[];
  negocio: string;
  referentes: number;
}

export interface Corrida {
  id: number;
  nicho: string;
  inicio: string;
  fin: string | null;
  revisados: number;
  nuevos: number;
  error: string | null;
}

interface Cifras {
  video_id: string;
  url: string;
  cuenta: string | null;
  titulo: string | null;
  fecha: string | null;
  vistas: number | null;
  likes: number | null;
  duracion_s: number | null;
}

export interface Video extends Cifras {
  estado: Estado;
  corrida_id: number;
  hashtag: string | null;
  de_que_trata: string | null;
  transcripcion: string | null;
  guion: string | null;
}

export interface VideoVivo extends Cifras {
  estado: EstadoVivo;
}

export interface Vivo {
  activa: boolean;
  prueba: boolean;
  nicho: string | null;
  max: number | null;
  corrida_id: number | null;
  videos: VideoVivo[];
  resultado: { corrida_id?: number | null; error?: string | null } | null;
}

export type Pestana = "referentes" | "descartados" | "vivo";
export type CampoOrden = Campo | "fecha";
export interface Orden {
  campo: CampoOrden;
  sube: boolean;
}
