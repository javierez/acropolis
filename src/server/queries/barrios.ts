import { sql, type AnyColumn, type SQL } from "drizzle-orm";
import { locations } from "~/server/db/schema";

/** `toLocationKey()` (~/lib/location-normalization) en SQL. Cambia los dos a la vez. */
const claveSql = (columna: AnyColumn | SQL) =>
  sql`REGEXP_REPLACE(LOWER(unaccent(TRIM(${columna}))), '[[:space:]]+', ' ', 'g')`;

/**
 * El piso está en uno de estos barrios, o en otro con el mismo nombre en la
 * misma ciudad: el desplegable los enseña como uno (~/lib/barrios-repetidos).
 * La provincia no se compara: la filtra ya la búsqueda, con sus alias.
 */
export function mismoBarrioQue(ids: bigint[]): SQL {
  const lista = sql.join(
    ids.map((id) => sql`${id}`),
    sql`, `,
  );
  return sql`(${claveSql(locations.city)}, ${claveSql(locations.neighborhood)}) IN (
    SELECT ${claveSql(sql`elegido.city`)}, ${claveSql(sql`elegido.neighborhood`)}
    FROM ${locations} AS elegido
    WHERE elegido.neighborhood_id IN (${lista})
  )`;
}
