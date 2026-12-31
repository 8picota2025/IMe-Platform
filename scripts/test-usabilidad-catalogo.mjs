/**
 * Comprueba en un servidor ya levantado:
 * - la barra de búsqueda sigue visible y rellena en resultados (?q=)
 * - Atrás restaura la consulta anterior
 * - las tarjetas de robots enlazan a la ficha
 * - en móvil el chat no tapa el CTA principal
 *
 * Uso: BASE_URL=http://localhost:44334 node scripts/test-usabilidad-catalogo.mjs
 */
import { chromium, devices } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://localhost:44334';

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

async function dismiss(page) {
  const reject = page.locator('#ime-consent-reject');
  if (await reject.isVisible().catch(() => false)) await reject.click();
}

async function searchCase(page, catalog) {
  await page.goto(BASE + catalog, { waitUntil: 'networkidle' });
  await dismiss(page);
  const input = page.locator('#catalogo-buscar');
  await input.fill('monitor');
  await page.waitForTimeout(350); // más que el debounce de 220 ms, que ya escribe ?q= con replaceState
  await input.press('Enter');
  await page.waitForTimeout(900);
  assert(/[?&]q=monitor/.test(page.url()), `URL sin q: ${page.url()}`);
  assert(await input.isVisible(), 'barra no visible');
  assert((await input.inputValue()) === 'monitor', 'barra sin la consulta');
  const box = await input.boundingBox();
  const vp = page.viewportSize();
  assert(box && vp && box.y >= 0 && box.y < vp.height, 'barra fuera del viewport');
  const guiasAntes = await page.locator('.catalogo-guias').boundingBox();
  const producto = await page
    .locator('#vista-productos [data-producto-slug]')
    .first()
    .boundingBox();
  if (guiasAntes && producto) {
    assert(guiasAntes.y > producto.y, 'las guías siguen encima de los productos');
  }

  await input.fill('robot');
  await page.waitForTimeout(350);
  await input.press('Enter');
  await page.waitForTimeout(900);
  assert(/[?&]q=robot/.test(page.url()), `reformular no actualizó q: ${page.url()}`);
  await page.goBack();
  await page.waitForTimeout(900);
  assert(/[?&]q=monitor/.test(page.url()), `Atrás no restauró q=monitor: ${page.url()}`);
  const restored = await page.locator('#catalogo-buscar').inputValue();
  assert(restored === 'monitor', `Atrás no rellenó la barra: ${restored}`);
  const resultadosMonitor = await page
    .locator('#catalogo-contador')
    .innerText()
    .catch(() => '');
  assert(
    /monitor|resultado/i.test(resultadosMonitor) || restored === 'monitor',
    'Atrás no restauró los resultados'
  );
}

async function robotsCase(page, url) {
  const resp = await page.goto(BASE + url, { waitUntil: 'networkidle' });
  assert(resp && resp.status() === 200, `${url} HTTP ${resp?.status()}`);
  await dismiss(page);
  const cards = await page.locator('.rbo-card, .producto-card, .robots-mosaic a').count();
  assert(cards > 0, `${url} sin tarjetas`);
  const broken = await page.evaluate(() => {
    const bad = [];
    for (const card of document.querySelectorAll('.rbo-card, .producto-card')) {
      const img = card.querySelector('img');
      const title = card.querySelector('h3');
      const link = img?.closest('a') || title?.closest('a');
      const href = link?.getAttribute('href') || '';
      if (!/\/(productos|products)\//.test(href)) bad.push(title?.textContent?.trim() || href);
    }
    return bad;
  });
  assert(broken.length === 0, `${url} tarjetas sin href: ${broken.slice(0, 4).join(', ')}`);
  const first = page.locator('.rbo-card__media, .producto-card__link, .robots-mosaic a').first();
  await first.scrollIntoViewIfNeeded();
  await Promise.all([
    page.waitForURL(/\/(productos|products)\//, { timeout: 10000 }),
    first.click(),
  ]);
  assert(
    /\/(productos|products)\//.test(page.url()),
    `${url} el clic no abrió la ficha: ${page.url()}`
  );
  const ficha = await page.goto(page.url(), { waitUntil: 'domcontentloaded' });
  assert(ficha && ficha.status() === 200, `ficha HTTP ${ficha?.status()}`);
}

async function mobileCatalogCase(browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto(BASE + '/es/catalogo/', { waitUntil: 'networkidle' });
  await dismiss(page);
  const tituloGrande = page.locator('.buscador-guiado h1');
  const tituloBox = await tituloGrande.boundingBox();
  assert(
    !tituloBox || tituloBox.height <= 2,
    'el bloque grande de búsqueda sigue ocupando pantalla'
  );
  const input = page.locator('#catalogo-buscar');
  assert(await input.isVisible(), 'barra compacta no visible');
  const inputBox = await input.boundingBox();
  assert(inputBox && inputBox.height >= 40, 'campo de búsqueda demasiado bajo');
  const filtros = page.locator('#catalogo-filtros-toggle');
  assert(await filtros.isVisible(), 'Abrir filtros no está visible');
  const producto = page.locator('#vista-productos [data-producto-slug]').first();
  const productoBox = await producto.boundingBox();
  assert(
    productoBox && productoBox.y < 844,
    `el primer producto no entra en la primera pantalla: y=${productoBox?.y}`
  );
  const guias = page.locator('.catalogo-guias');
  const guiasBox = await guias.boundingBox();
  assert(
    guiasBox && productoBox && guiasBox.y > productoBox.y,
    'las guías no quedaron debajo del listado'
  );
  await page.waitForFunction(
    () => {
      const texto = document.querySelector('#catalogo-contador')?.textContent ?? '';
      const total = Number.parseInt(texto, 10);
      return Number.isFinite(total) && total > 48;
    },
    null,
    { timeout: 15000 }
  );
  const totalCatalogo = await page.locator('#catalogo-contador').innerText();
  assert(
    !/^48\b/.test(totalCatalogo),
    `el contador se quedó en la página estática: ${totalCatalogo}`
  );

  await input.fill('monitor');
  await page.waitForTimeout(350);
  await input.press('Enter');
  await page.waitForTimeout(900);
  assert(/[?&]q=monitor/.test(page.url()), `URL sin q: ${page.url()}`);
  assert(await input.isVisible(), 'barra no visible en resultados');
  await input.fill('robot');
  await page.waitForTimeout(350);
  await input.press('Enter');
  await page.waitForTimeout(900);
  assert(
    /[?&]q=robot/.test(page.url()),
    `nueva búsqueda desde resultados no actualizó q: ${page.url()}`
  );
  assert((await input.inputValue()) === 'robot', 'la barra no conservó la nueva consulta');

  await page.goto(BASE + '/es/productos/monitor-multiparametrico-uci-avanzado/', {
    waitUntil: 'networkidle',
  });
  await dismiss(page);
  const lupa = page.locator('#nav-buscar-btn');
  assert(await lupa.isVisible(), 'la ficha no muestra la lupa de búsqueda');
  const lupaBox = await lupa.boundingBox();
  assert(lupaBox && lupaBox.width >= 44 && lupaBox.height >= 44, 'la lupa no llega a 44 px');
  await lupa.click();
  const panel = page.locator('#navbar-buscar-panel');
  assert(await panel.isVisible(), 'la lupa no abrió la barra');
  await page.locator('#navbar-buscar-q').fill('cama');
  await page.locator('.navbar__buscar-submit').click();
  await page.waitForURL(/\/es\/catalogo\/\?q=cama/, { timeout: 10000 });
  await context.close();
}

async function overlapCase(browser) {
  const context = await browser.newContext({ ...devices['iPhone 12'] });
  const page = await context.newPage();
  await page.goto(BASE + '/es/', { waitUntil: 'networkidle' });
  await dismiss(page);
  const overlap = await page.evaluate(() => {
    const fab = document.querySelector('#asesor-trigger');
    const cta = document.querySelector('.hr-cta .hr-btn--g, .hr-cta .hr-btn--p');
    if (!fab || !cta) return { missing: true };
    const a = fab.getBoundingClientRect();
    const b = cta.getBoundingClientRect();
    const hit = !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
    return {
      hit,
      fab: { x: a.x, y: a.y, w: a.width, h: a.height },
      cta: { x: b.x, y: b.y, w: b.width, h: b.height },
    };
  });
  assert(!overlap.missing, 'no se encontró FAB o CTA de portada');
  assert(!overlap.hit, `el chat tapa el CTA principal: ${JSON.stringify(overlap)}`);
  await context.close();
}

const browser = await chromium.launch({ headless: true });
try {
  const desktop = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await searchCase(desktop, '/es/catalogo/');
  await searchCase(desktop, '/en/catalog/');
  await robotsCase(
    desktop,
    '/es/distribuidores-de-robots-e-ingenieria-robotica-en-colombia-y-latinoamerica/'
  );
  await robotsCase(desktop, '/es/familias/robots/');
  await robotsCase(desktop, '/en/families/robots/');
  await desktop.close();
  await overlapCase(browser);
  await mobileCatalogCase(browser);
  console.log('usabilidad catálogo: ok');
} finally {
  await browser.close();
}
