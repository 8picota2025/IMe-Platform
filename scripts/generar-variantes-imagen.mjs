#!/usr/bin/env node
/**
 * Variantes AVIF de las imágenes locales, para no enviar al móvil la foto grande.
 *
 * Lee los originales de public/assets, escribe public/assets/r/<ruta>-<ancho>.avif y deja el
 * inventario en src/data/imagenes-variantes.json, que usan src/lib/imagen-local.ts y
 * components/Imagen.astro. El original no se toca y sigue siendo el respaldo.
 *
 * Uso: npm run images:variantes      (solo genera lo que falta)
 *      npm run images:variantes -- --todo   (rehace todo)
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const PUBLICO = path.resolve('public');
const INVENTARIO = path.resolve('src/data/imagenes-variantes.json');
const rehacer = process.argv.includes('--todo');

/** Fotos de la portada: anchos según el hueco que ocupan. */
const PORTADA = {
  '/assets/img/quirofano-claro.webp': [1600],
  '/assets/img/central-monitoreo-multicama.webp': [800, 1168],
  '/assets/img/torre-laparoscopia-quirofano-colombia.webp': [800, 1168, 1600],
  '/assets/img/imagenologia-radiologia-diagnostica-colombia.webp': [800, 1168, 1600],
  '/assets/img/monitores-uci-adulto-pediatrica-neonatal.webp': [800, 1168],
  '/assets/img/esterilizacion-central-hospitalaria-colombia.webp': [800, 1168, 1600],
  '/assets/img/venta-distribucion-equipos-biomedicos-opt.webp': [480, 800],
  '/assets/img/soporte-tecnico-especializado-recorte.webp': [480, 800],
  '/assets/img/asesoramiento-tecnico-especializado-opt.webp': [480, 800],
  '/assets/img/asesoramiento-integral-biomedico-recorte.webp': [480, 800],
  '/assets/img/robotica-rehabilitacion-institucional-colombia.webp': [800, 1168, 1600],
};

/** En móvil la portada solo enseña el centro de la foto: se envía ese recorte, a la misma altura. */
const RECORTES = [
  {
    origen: '/assets/img/quirofano-claro.webp',
    destino: '/assets/r/img/quirofano-claro-movil.avif',
    ancho: 720,
    alto: 900,
  },
];

/** Tarjeta (400 px) y foto principal de la ficha (960 px), como las de Supabase. */
const ANCHOS_PRODUCTO = [400, 960];
const PRODUCTO_PORTADA = [400, 800, 1168];
const MINIMO_PRODUCTO = 24_000;
/** Una variante que no ahorra al menos esto no merece otro archivo. */
const AHORRO_MINIMO = 0.25;

function listar(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? listar(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}

const rutaVariante = (url, ancho) =>
  `${url.replace(/^\/assets\//, '/assets/r/').replace(/\.[a-z]+$/i, '')}-${ancho}.avif`;

const trabajos = Object.entries(PORTADA).map(([url, anchos]) => ({
  url,
  anchos,
  calidad: 55,
  completas: true,
}));
for (const archivo of listar(path.join(PUBLICO, 'assets/productos'))) {
  if (!/\.(?:jpe?g|png|webp)$/i.test(archivo) || statSync(archivo).size < MINIMO_PRODUCTO) continue;
  const url = `/${path.relative(PUBLICO, archivo).split(path.sep).join('/')}`;
  const completas = url.startsWith('/assets/productos/seo/');
  trabajos.push({
    url,
    anchos: completas ? PRODUCTO_PORTADA : ANCHOS_PRODUCTO,
    calidad: 60,
    completas,
  });
}

const previo =
  !rehacer && existsSync(INVENTARIO) ? JSON.parse(readFileSync(INVENTARIO, 'utf8')) : {};
const inventario = {};
let nuevas = 0;

async function procesar({ url, anchos, calidad, completas = false }) {
  const origen = path.join(PUBLICO, url);
  const hechas = previo[url];
  if (hechas?.anchos.every(ancho => existsSync(path.join(PUBLICO, rutaVariante(url, ancho))))) {
    inventario[url] = hechas;
    return;
  }
  const { width = 0 } = await sharp(origen).metadata();
  // Sin subir de tamaño: el original es el tope.
  const peso = statSync(origen).size;
  const validas = [];
  for (const ancho of new Set(anchos.map(a => Math.min(a, width)))) {
    const datos = await sharp(origen)
      .rotate()
      .resize({ width: ancho })
      .avif({ quality: calidad, effort: 5 })
      .toBuffer();
    // En la portada van todas: sin la mayor, una pantalla grande recibiría la mediana.
    if (!completas && datos.length > peso * (1 - AHORRO_MINIMO)) continue;
    const destino = path.join(PUBLICO, rutaVariante(url, ancho));
    await mkdir(path.dirname(destino), { recursive: true });
    await writeFile(destino, datos);
    validas.push(ancho);
    nuevas += 1;
  }
  inventario[url] = { original: width, anchos: validas };
}

const cola = [...trabajos];
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let t = cola.shift(); t; t = cola.shift()) await procesar(t);
  })
);

for (const { origen, destino, ancho, alto } of RECORTES) {
  const salida = path.join(PUBLICO, destino);
  if (!rehacer && existsSync(salida)) continue;
  await mkdir(path.dirname(salida), { recursive: true });
  await sharp(path.join(PUBLICO, origen))
    .resize(ancho, alto, { fit: 'cover' })
    .avif({ quality: 55, effort: 6 })
    .toFile(salida);
  nuevas += 1;
}

const ordenado = Object.fromEntries(
  Object.entries(inventario).sort(([a], [b]) => (a < b ? -1 : 1))
);
await writeFile(INVENTARIO, `${JSON.stringify(ordenado, null, 2)}\n`);
console.log(`variantes: ${nuevas} nuevas · ${trabajos.length} originales`);
