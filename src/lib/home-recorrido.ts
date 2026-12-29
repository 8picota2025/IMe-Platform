/**
 * Movimiento de la portada «Recorrido». Sin escuchar el scroll: todo sale de
 * IntersectionObserver y de transiciones CSS.
 */
import { prefersReducedMotion } from './motion';

/** Posición visual de una carta: 0 al frente, 1-2 asomando, 3 oculta, -1 ya vista. */
export function posicionCarta(indice: number, activa: number): number {
  return Math.max(-1, Math.min(3, indice - activa));
}

function initAcordeon(raiz: HTMLElement): void {
  const paneles = Array.from(raiz.querySelectorAll<HTMLElement>('[data-panel]'));
  const abrir = (elegido: HTMLElement) => {
    // La foto de una franja cerrada llega pequeña; al abrirla se pide a su tamaño.
    const sizes = raiz.dataset['sizesAbierta'];
    if (sizes) elegido.querySelector('source')?.setAttribute('sizes', sizes);
    for (const panel of paneles) {
      const abierto = panel === elegido;
      panel.classList.toggle('is-on', abierto);
      panel.querySelector('button')?.setAttribute('aria-expanded', String(abierto));
    }
  };

  let espera: number | undefined;
  for (const panel of paneles) {
    panel.addEventListener('click', () => {
      window.clearTimeout(espera);
      abrir(panel);
    });
    // La pausa evita que se abran todas al cruzar la sección con el ratón.
    // Sin movimiento real no cuenta: al desplazarse, la página pasa bajo un ratón quieto.
    panel.addEventListener('pointermove', evento => {
      if (evento.pointerType !== 'mouse' || (!evento.movementX && !evento.movementY)) return;
      if (panel.classList.contains('is-on')) return;
      window.clearTimeout(espera);
      espera = window.setTimeout(() => abrir(panel), 90);
    });
    panel.addEventListener('pointerleave', () => window.clearTimeout(espera));
  }
}

function initBaraja(seccion: HTMLElement): void {
  const cartas = Array.from(seccion.querySelectorAll<HTMLElement>('.hr-carta'));
  const pasos = Array.from(seccion.querySelectorAll<HTMLElement>('[data-paso]'));
  const botones = Array.from(seccion.querySelectorAll<HTMLButtonElement>('[data-mover]'));
  const mazo = seccion.querySelector<HTMLElement>('[data-cartas]');
  let activa = 0;

  const mostrar = (indice: number) => {
    activa = Math.max(0, Math.min(cartas.length - 1, indice));
    cartas.forEach((carta, i) => {
      carta.dataset['pos'] = String(posicionCarta(i, activa));
      carta.inert = i !== activa;
    });
    for (const boton of botones) {
      const destino = activa + Number(boton.dataset['mover']);
      boton.disabled = destino < 0 || destino >= cartas.length;
    }
  };

  // Los pasos solo ocupan sitio cuando la sección queda fija (escritorio).
  const fijada = () => (pasos[0]?.offsetHeight ?? 0) > 0;

  const mover = (delta: number) => {
    const destino = Math.max(0, Math.min(cartas.length - 1, activa + delta));
    if (!fijada()) {
      mostrar(destino);
      return;
    }
    const caja = seccion.getBoundingClientRect();
    const recorrido = caja.height - window.innerHeight;
    window.scrollTo({
      top: window.scrollY + caja.top + (recorrido * destino) / (cartas.length - 1),
      behavior: 'smooth',
    });
  };

  for (const boton of botones) {
    boton.addEventListener('click', () => mover(Number(boton.dataset['mover'])));
  }

  const observador = new IntersectionObserver(
    entradas => {
      if (!fijada()) return;
      for (const entrada of entradas) {
        if (entrada.isIntersecting) {
          mostrar(Number((entrada.target as HTMLElement).dataset['paso']));
        }
      }
    },
    { rootMargin: '-50% 0px -50% 0px' }
  );
  pasos.forEach(paso => observador.observe(paso));

  let inicioX = 0;
  mazo?.addEventListener('touchstart', e => (inicioX = e.touches[0]?.clientX ?? 0), {
    passive: true,
  });
  mazo?.addEventListener(
    'touchend',
    e => {
      const dx = (e.changedTouches[0]?.clientX ?? inicioX) - inicioX;
      if (Math.abs(dx) > 45) mover(dx < 0 ? 1 : -1);
    },
    { passive: true }
  );
}

function initVideo(video: HTMLVideoElement): void {
  const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const sinVideo =
    prefersReducedMotion() ||
    conexion?.saveData === true ||
    !window.matchMedia('(min-width: 768px)').matches;
  if (sinVideo || !video.dataset['src']) return;

  video.addEventListener('playing', () => video.classList.add('is-on'), { once: true });
  const src = video.dataset['src'];
  const arrancar = () => {
    if (!video.isConnected) return;
    video.src = src;
    new IntersectionObserver(([entrada]) => {
      if (entrada?.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    }).observe(video);
  };
  // El vídeo pesa más que toda la página: espera a que lo demás haya cargado.
  if (document.readyState === 'complete') arrancar();
  else window.addEventListener('load', arrancar, { once: true });
}

function initEntradas(raiz: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const observador = new IntersectionObserver(
    entradas => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        entrada.target.classList.add('is-visible');
        observador.unobserve(entrada.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' }
  );
  raiz.querySelectorAll('.hr-rev').forEach(el => observador.observe(el));
  raiz.classList.add('con-movimiento');
}

export function initHomeRecorrido(): void {
  const raiz = document.querySelector<HTMLElement>('[data-home-recorrido]');
  if (!raiz || raiz.dataset['imeBound']) return;
  raiz.dataset['imeBound'] = '1';

  initEntradas(raiz);
  raiz.querySelectorAll<HTMLElement>('[data-acordeon]').forEach(initAcordeon);
  const baraja = raiz.querySelector<HTMLElement>('[data-baraja]');
  if (baraja) initBaraja(baraja);
  const video = raiz.querySelector<HTMLVideoElement>('.hr-hero video');
  if (video) initVideo(video);
}
