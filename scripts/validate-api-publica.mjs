/**
 * Comprueba que la API pública no expone datos internos.
 * No llama a la red ni a la base: revisa el código fuente de la función.
 *
 *   node scripts/validate-api-publica.mjs
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const fuente = readFileSync(
  join(raiz, 'supabase/functions/api-publica/index.ts'),
  'utf8'
);

const fallos = [];
const exigir = (condicion, mensaje) => {
  if (!condicion) fallos.push(mensaje);
};

const cols = fuente.match(/const COLS =\s*\n?\s*'([^']+)'/);
exigir(cols, 'No se encontró la lista blanca de columnas.');
if (cols) {
  const lista = cols[1].split(',').map(c => c.trim());
  for (const prohibida of ['precio_costo', 'precio', 'proveedor', 'proveedor_id', 'stock']) {
    exigir(!lista.includes(prohibida), `La lista blanca incluye ${prohibida}.`);
  }
  for (const publica of ['slug', 'nombre_es', 'invima_estado', 'invima_rs', 'precio_regular']) {
    exigir(lista.includes(publica), `La lista blanca no incluye ${publica}.`);
  }
}

const selects = [...fuente.matchAll(/\.select\('([^']+)'\)/g)].map(m => m[1]);
exigir(selects.length >= 2, 'No se encontraron las consultas .select().');
for (const sel of selects) {
  for (const prohibida of ['precio_costo', 'proveedor', 'margen', 'invima_titular', 'invima_fuente']) {
    exigir(!sel.includes(prohibida), `Un select lee ${prohibida}: ${sel}`);
  }
}

exigir(fuente.includes('precio_publico_cop'), 'No devuelve el precio público de la web.');
exigir(fuente.includes('resolvePrecioPublico'), 'No usa el resolvedor de precio público.');
exigir(fuente.includes("origen: 'api_publica'"), 'La cotización no marca origen api_publica.');
exigir(fuente.includes('consentimiento_datos'), 'La cotización no exige consentimiento de datos.');
exigir(fuente.includes('LIMITE_HORA = 100'), 'El límite no es 100 por hora.');
exigir(fuente.includes('assertSinDatosInternos'), 'No hay comprobación de campos prohibidos en la respuesta.');

const tablas = [...fuente.matchAll(/\.from\('([^']+)'\)/g)].map(m => m[1]);
for (const tabla of tablas) {
  exigir(
    tabla === 'productos' || tabla === 'solicitudes_cotizacion',
    `Lee una tabla que no es pública: ${tabla}.`
  );
}

if (fallos.length) {
  console.error('validate:api falló:');
  for (const f of fallos) console.error(` - ${f}`);
  process.exit(1);
}
console.log('validate:api ok: la API pública no lee datos internos.');
