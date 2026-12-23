// Un barrio que está dos veces (el de todos y el de la agencia) sale una vez en
// el buscador, y su id no cambia con los demás filtros. Sin framework: afirma,
// imprime un resumen y sale != 0, como el resto de tests.
//
//   pnpm tsx src/lib/barrios-repetidos.test.ts
import { agruparBarrios, type FilaDeBarrio } from "./barrios-repetidos";

let failed = 0;

function eq(actual: unknown, expected: unknown, what: string): void {
  if (actual === expected) {
    console.log(`  ✓ ${what}`);
    return;
  }
  failed++;
  console.error(`  ✗ ${what}\n      esperado: ${String(expected)}\n      obtenido: ${String(actual)}`);
}

const fila = (id: number, city: string, neighborhood: string, coincide = true): FilaDeBarrio => ({
  neighborhoodId: BigInt(id),
  city,
  neighborhood,
  coincide,
});

console.log("agruparBarrios");
// Ana Díaz, León, 23-dic-2026 (#3581).
const leon = agruparBarrios([
  fila(3247, "León", "Centro"),
  fila(7, "León", "Centro"),
  fila(5735, "León", "Crucero"),
]);
eq(leon.length, 1, "una ciudad");
eq(leon[0]?.neighborhoods.length, 2, "Centro sale una vez, y Crucero");
eq(leon[0]?.neighborhoods[0]?.neighborhoodId, 7n, "el id es el menor de los dos");

const conFiltro = agruparBarrios([
  fila(7, "León", "Centro", false),
  fila(3247, "León", "Centro", true),
]);
eq(conFiltro[0]?.neighborhoods[0]?.neighborhoodId, 7n, "el id no cambia si el 7 no tiene de ese tipo");

eq(
  agruparBarrios([fila(1, "LEON", "eras  de renueva"), fila(2, "León", "Eras de Renueva")])[0]
    ?.neighborhoods.length,
  1,
  "ni tildes, ni mayúsculas, ni espacios dobles hacen otro barrio",
);
eq(
  agruparBarrios([fila(1, "León", "Centro"), fila(2, "Benavente", "Centro")]).length,
  2,
  "el Centro de otra ciudad es otro",
);
eq(agruparBarrios([fila(1, "León", "Centro", false)]).length, 0, "sin pisos que encajen no sale");

if (failed > 0) {
  console.error(`\n${failed} fallo(s)`);
  process.exit(1);
}
console.log("\nTodo bien");
