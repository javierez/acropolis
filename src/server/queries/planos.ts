import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
import { env } from "~/env";
import { db } from "~/server/db";
import { documents, properties } from "~/server/db/schema";

/** Los de la galería del CRM (propiedades/[id]/page.tsx). */
const TIPOS_DE_IMAGEN = ["image/jpeg", "image/png", "image/gif", "image/webp"];

/**
 * Los planos que la agencia guardó como documento, no como foto con la
 * etiqueta «plano». Los mismos que pinta la galería del CRM: imágenes que nadie
 * ha ocultado con el ojo. Los PDF no: la galería no los enseña, así que no se
 * pueden ocultar, y entre ellos hay memorias y proyectos enteros.
 *
 * `documents` no tiene cuenta: el aislamiento entre agencias es el JOIN.
 * Ana Díaz tenía el plano en los portales y no en su web (23-dic-2026, #3580).
 */
export async function getPlanosDeDocumentos(
  propertyId: string,
): Promise<{ id: string; url: string }[]> {
  try {
    const filas = await db
      .select({ docId: documents.docId, url: documents.fileUrl })
      .from(documents)
      .innerJoin(properties, eq(documents.propertyId, properties.propertyId))
      .where(
        and(
          eq(documents.propertyId, BigInt(propertyId)),
          eq(properties.accountId, BigInt(env.NEXT_PUBLIC_ACCOUNT_ID)),
          eq(documents.documentTag, "planos"),
          eq(documents.isActive, true),
          eq(documents.hiddenFromPortals, false),
          inArray(documents.fileType, TIPOS_DE_IMAGEN),
        ),
      )
      .orderBy(asc(documents.documentOrder), asc(documents.docId));
    return filas.map((f) => ({ id: f.docId.toString(), url: f.url }));
  } catch (error) {
    console.error("Error fetching floor plan documents:", error);
    return [];
  }
}
