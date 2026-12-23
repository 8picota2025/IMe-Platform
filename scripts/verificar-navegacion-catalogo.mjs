/**
 * Comprueba en Chrome el catálogo con <ClientRouter />: primera carga, búsqueda
 * con filtro, volver por enlace y Atrás/Adelante, en ES y EN, móvil y escritorio.
 *
 * Uso: node scripts/verificar-navegacion-catalogo.mjs http://localhost:4321
 * Solo lectura: se corta toda petición a otro origen o que no sea GET.
 */
import { chromium } from 'playwright';

const origen = new URL(process.argv[2] ?? 'http://localhost:44334').origin;
const navegador = await chromium.launch({ channel: 'chrome' });
let fallos = 0;

const PAGINAS = {
  es: { catalogo: '/es/catalogo/', otra: '/es/nosotros/', texto: 'monitor' },
  en: { catalogo: '/en/catalog/', otra: '/en/about/', texto: 'blood' },
};
const PANTALLAS = {
  movil: { width: 390, height: 844 },
  escritorio: { width: 1280, height: 900 },
};

/** Cuenta listeners vivos: descuenta los retirados y los de señales abortadas. */
function contarListeners() {
  const { addEventListener: alta, removeEventListener: baja } = EventTarget.prototype;
  EventTarget.prototype.addEventListener = function (tipo, fn, opciones) {
    (this.__oyentes ??= []).push({ tipo, fn, senal: opciones?.signal });
    return alta.call(this, tipo, fn, opciones);
  };
  EventTarget.prototype.removeEventListener = function (tipo, fn, opciones) {
    const i = (this.__oyentes ?? []).findIndex(o => o.tipo === tipo && o.fn === fn);
    if (i >= 0) this.__oyentes.splice(i, 1);
    return baja.call(this, tipo, fn, opciones);
  };
  window.__contar = (nodo, tipo) =>
    (nodo?.__oyentes ?? []).filter(o => o.tipo === tipo && !o.senal?.aborted).length;
}

async function abrir(viewport, ruta) {
  const contexto = await navegador.newContext({ viewport, serviceWorkers: 'block' });
  await contexto.addInitScript(contarListeners);
  await contexto.route('**/*', r =>
    new URL(r.request().url()).origin === origen && r.request().method() === 'GET'
      ? r.continue()
      : r.abort()
  );
  const pagina = await contexto.newPage();
  await pagina.goto(origen + ruta);
  await pagina.waitForTimeout(500);
  return pagina;
}

/** Ejecuta la acción y espera la navegación de Astro (o 4 s si no llega). */
async function navegar(pagina, accion) {
  const llego = pagina
    .evaluate(
      () =>
        new Promise(listo => {
          document.addEventListener('astro:page-load', () => listo(true), { once: true });
          setTimeout(() => listo(false), 4000);
        })
    )
    .catch(() => false);
  await accion();
  await llego;
  await pagina.waitForTimeout(700);
}

const irPorEnlace = (pagina, href) =>
  navegar(pagina, () =>
    pagina.evaluate(h => {
      const a = document.body.appendChild(document.createElement('a'));
      a.href = h;
      a.click();
    }, href)
  );

const estado = pagina =>
  pagina.evaluate(() => {
    const visibles = [...document.querySelectorAll('#vista-productos [data-producto-slug]')].filter(
      c => !c.hidden
    );
    return {
      catalogo: Boolean(document.getElementById('catalogo-root')),
      url: location.pathname + location.search,
      visibles: visibles.length,
      soloConsumibles: visibles.every(c => c.dataset.comercial === 'consumible'),
      texto: document.getElementById('catalogo-buscar')?.value ?? null,
      consumible: document.querySelector('[data-filtro-comercial="consumible"]')?.checked ?? null,
      chip: document.querySelector('[data-buscador-chip].is-active')?.dataset.buscadorChip ?? null,
      y: Math.round(scrollY),
    };
  });

const listeners = pagina =>
  pagina.evaluate(() => {
    const n = (s, t) => window.__contar(document.querySelector(s), t);
    return {
      filtro: n('[data-filtro-comercial]', 'change'),
      orden: n('#catalogo-orden', 'change'),
      docClick: window.__contar(document, 'click'),
      docTecla: window.__contar(document, 'keydown'),
      docCambio: window.__contar(document, 'change'),
    };
  });

async function alternarPanel(pagina) {
  const pulsar = () =>
    pagina.evaluate(() => {
      const b = document.getElementById('catalogo-filtros-toggle');
      b.click();
      return b.getAttribute('aria-expanded');
    });
  return [await pulsar(), await pulsar()].join();
}

async function buscarYFiltrar(pagina, texto) {
  await pagina.locator('#catalogo-buscar').fill(texto);
  await pagina.waitForTimeout(700);
  const soloTexto = await estado(pagina);
  await pagina.evaluate(() =>
    document.querySelector('[data-filtro-comercial="consumible"]').click()
  );
  await pagina.waitForTimeout(700);
  return { soloTexto, ambos: await estado(pagina) };
}

for (const [idioma, rutas] of Object.entries(PAGINAS)) {
  for (const [pantalla, viewport] of Object.entries(PANTALLAS)) {
    const comprobar = (nombre, ok, detalle) => {
      if (!ok) fallos += 1;
      console.log(`${ok ? 'OK   ' : 'FALLO'} ${idioma} ${pantalla} · ${nombre}`, ok ? '' : detalle);
    };
    const pagina = await abrir(viewport, rutas.catalogo);
    const directoAlCatalogo = await abrir(viewport, rutas.catalogo);
    const errores = [];
    pagina.on('pageerror', e => errores.push(e.message));

    const iniciales = await listeners(pagina);
    comprobar(
      'un listener por control en la primera carga',
      iniciales.filtro === 1 && iniciales.orden === 1,
      iniciales
    );
    const panel = await alternarPanel(pagina);
    comprobar('el botón Filtros abre y cierra', panel === 'true,false', panel);

    const { soloTexto, ambos } = await buscarYFiltrar(pagina, rutas.texto);
    const filtrado = e =>
      e.url.includes(`q=${rutas.texto}`) &&
      e.url.includes('comercial=consumible') &&
      e.soloConsumibles;
    comprobar(
      'búsqueda y filtro se combinan',
      filtrado(ambos) && ambos.visibles > 0 && ambos.visibles < soloTexto.visibles,
      { soloTexto, ambos }
    );
    const directa = await abrir(viewport, ambos.url);
    const esperado = await estado(directa);
    await directa.context().close();
    comprobar('mismo resultado al abrir esa URL', esperado.visibles === ambos.visibles, {
      esperado,
      ambos,
    });

    // Atrás desde la ficha, con el filtro puesto.
    await navegar(pagina, () =>
      pagina.evaluate(() =>
        [...document.querySelectorAll('#vista-productos [data-producto-slug]')]
          .find(c => !c.hidden)
          .querySelector('a[href]')
          .click()
      )
    );
    const ficha = await estado(pagina);
    await navegar(pagina, () => pagina.goBack());
    const atras = await estado(pagina);
    comprobar(
      'Atrás muestra el catálogo con su búsqueda y filtro',
      !ficha.catalogo &&
        atras.catalogo &&
        atras.url === ambos.url &&
        atras.visibles === ambos.visibles &&
        atras.texto === rutas.texto &&
        atras.consumible === true,
      { ficha, atras }
    );
    await navegar(pagina, () => pagina.goForward());
    const adelante = await estado(pagina);
    comprobar('Adelante vuelve a la ficha', !adelante.catalogo && adelante.url === ficha.url, {
      adelante,
    });

    // Volver por enlace, varias veces.
    for (let i = 0; i < 3; i++) {
      await irPorEnlace(pagina, rutas.otra);
      await irPorEnlace(pagina, rutas.catalogo);
    }
    const finales = await listeners(pagina);
    comprobar(
      'los listeners no se pierden ni se acumulan tras 3 vueltas',
      JSON.stringify(finales) === JSON.stringify(iniciales),
      { iniciales, finales }
    );
    const panelVuelta = await alternarPanel(pagina);
    const vuelta = await buscarYFiltrar(pagina, rutas.texto);
    comprobar(
      'al volver por enlace todo responde',
      panelVuelta === 'true,false' && vuelta.ambos.visibles === ambos.visibles,
      { panelVuelta, ...vuelta }
    );

    // Familia (no va en la URL) y posición de lectura.
    await irPorEnlace(pagina, rutas.otra);
    await irPorEnlace(pagina, rutas.catalogo);
    await pagina.evaluate(() => document.querySelector('[data-buscador-chip]').click());
    await pagina.waitForTimeout(1500);
    await pagina.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await pagina.waitForTimeout(600);
    const familia = await estado(pagina);
    await irPorEnlace(pagina, rutas.otra);
    await navegar(pagina, () => pagina.goBack());
    const familiaAtras = await estado(pagina);
    comprobar(
      'Atrás conserva la familia y el scroll',
      familia.chip !== null &&
        familiaAtras.chip === familia.chip &&
        familiaAtras.visibles === familia.visibles &&
        Math.abs(familiaAtras.y - familia.y) < 40,
      { familia, familiaAtras }
    );

    // Enlace «Catálogo» del menú, estando ya en el catálogo con una familia.
    const total = (await estado(directoAlCatalogo)).visibles;
    await irPorEnlace(pagina, rutas.catalogo);
    const deCero = await estado(pagina);
    comprobar(
      'el enlace al catálogo quita la familia y muestra todo',
      familiaAtras.chip !== null && !deCero.chip && deCero.visibles === total,
      { total, deCero }
    );

    // Lo mismo tras llegar con ?familia= (el catálogo la quita de la URL), con el enlace del menú.
    const profunda = await abrir(viewport, `${rutas.catalogo}?familia=${familia.chip}`);
    const conFamilia = await estado(profunda);
    await navegar(profunda, () =>
      profunda.evaluate(
        href => document.querySelector(`header a[href="${href}"], nav a[href="${href}"]`).click(),
        rutas.catalogo
      )
    );
    const trasMenu = await estado(profunda);
    await profunda.context().close();
    comprobar(
      'llegar con ?familia= y pulsar el menú muestra todo',
      conFamilia.chip === familia.chip && !trasMenu.chip && trasMenu.visibles === total,
      { conFamilia, trasMenu }
    );

    // Salir con una búsqueda a medias: no debe tocar la URL de la otra página.
    await pagina.locator('#catalogo-buscar').fill('cama');
    await irPorEnlace(pagina, rutas.otra);
    const otra = await estado(pagina);
    comprobar('una búsqueda a medias no cambia la URL de destino', otra.url === rutas.otra, otra);

    comprobar('sin errores de página', errores.length === 0, errores);
    await directoAlCatalogo.context().close();
    await pagina.context().close();
  }
}

await navegador.close();
console.log(fallos ? `${fallos} comprobaciones fallidas` : 'Todo correcto');
process.exit(fallos ? 1 : 0);
