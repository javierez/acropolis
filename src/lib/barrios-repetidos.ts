import { pickBestDisplayName, toLocationKey } from "./location-normalization";

// Un barrio puede estar dos veces en `locations`: el de todos («Centro», León,
// id 7) y el que se creó la agencia con el mismo nombre (id 3247). El buscador
// los enseña como uno solo, así que la búsqueda tiene que traer los pisos de
// los dos (ver `mismoBarrioQue` en queries/barrios.ts). Ana Díaz enseñaba 1
// piso en Centro y tenía 15 (23-dic-2026, #3581).

export interface FilaDeBarrio {
  neighborhoodId: bigint;
  city: string;
  neighborhood: string;
  /** Algún piso suyo pasa los demás filtros del buscador. */
  coincide: boolean;
}

interface Barrio {
  neighborhoodId: bigint;
  nombres: string[];
  coincide: boolean;
}

interface Ciudad {
  nombres: string[];
  barrios: Map<string, Barrio>;
}

/**
 * Ciudades con sus barrios para el desplegable, uno por nombre. El id es
 * siempre el menor de los repetidos, pasen o no los filtros: si cambiara al
 * marcar un tipo, el buscador daría por desaparecido el barrio ya elegido.
 */
export function agruparBarrios(filas: FilaDeBarrio[]) {
  const ciudades = new Map<string, Ciudad>();

  for (const fila of filas) {
    const claveCiudad = toLocationKey(fila.city);
    const ciudad: Ciudad = ciudades.get(claveCiudad) ?? {
      nombres: [],
      barrios: new Map(),
    };
    ciudades.set(claveCiudad, ciudad);
    if (!ciudad.nombres.includes(fila.city)) ciudad.nombres.push(fila.city);

    const claveBarrio = toLocationKey(fila.neighborhood);
    const barrio: Barrio = ciudad.barrios.get(claveBarrio) ?? {
      neighborhoodId: fila.neighborhoodId,
      nombres: [],
      coincide: false,
    };
    ciudad.barrios.set(claveBarrio, barrio);
    if (fila.neighborhoodId < barrio.neighborhoodId) {
      barrio.neighborhoodId = fila.neighborhoodId;
    }
    if (!barrio.nombres.includes(fila.neighborhood)) {
      barrio.nombres.push(fila.neighborhood);
    }
    barrio.coincide ||= fila.coincide;
  }

  return Array.from(ciudades.values())
    .map((ciudad) => ({
      city: pickBestDisplayName(ciudad.nombres),
      neighborhoods: Array.from(ciudad.barrios.values())
        .filter((barrio) => barrio.coincide)
        .map((barrio) => ({
          neighborhoodId: barrio.neighborhoodId,
          neighborhood: pickBestDisplayName(barrio.nombres),
        })),
    }))
    .filter((ciudad) => ciudad.neighborhoods.length > 0)
    .sort((a, b) => a.city.localeCompare(b.city, "es"));
}
