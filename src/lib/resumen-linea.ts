/**
 * Resumen de ficha para PadBot, Cruzr, UniX, Zuowei y C3.
 * Las frases salen del rol, el resumen y la ficha ya publicados. Sin precio
 * inventado y sin la palabra reservada a la ruta histórica del PadBot P2.
 */
import type { Locale } from '../i18n/utils';
import {
  ROBOTS,
  UNIX_ROBOTS,
  type CatalogRobot,
  type UnixRobot,
} from '../data/robotica-ingenieria';
import { ZUOWEI_PRODUCTOS } from '../data/zuowei-catalogo';
import { esZuoweiInvimaEnTramite, NOTA_TRAMITE_EN, NOTA_TRAMITE_ES } from './zuowei-sin-venta';

export interface ResumenLinea {
  hace: string[];
  paraQuien: string[];
  beneficios: string[];
  precio: string;
  invima: string | null;
}

const AUDIENCIA_SERVICIO: Record<Locale, string> = {
  es: 'Clínicas, hoteles, universidades y empresas en Colombia',
  en: 'Clinics, hotels, universities and companies in Colombia',
};

const INVIMA_TRAMITE: Record<Locale, string> = {
  es: `${NOTA_TRAMITE_ES}.`,
  en: `${NOTA_TRAMITE_EN}.`,
};

function oraciones(texto: string, max: number): string[] {
  const partes = texto
    .split(/(?<=[.!?])\s+/)
    .map(item => item.trim())
    .filter(item => item.length > 0);
  const base = partes.length > 0 ? partes : [texto.trim()].filter(item => item.length > 0);
  return base.slice(0, max);
}

function audienciaDesdeRol(rol: string): string[] {
  const detalle = (rol.includes(':') ? rol.split(':').slice(1).join(':') : rol).trim();
  if (!detalle) return [rol.trim()];
  return [detalle.charAt(0).toLocaleUpperCase('es') + detalle.slice(1)];
}

function beneficiosDe(
  resumen: string,
  specs: ReadonlyArray<{ label: { es: string; en: string }; value: string }>,
  locale: Locale
): string[] {
  const frases = oraciones(resumen, 4);
  if (frases.length > 1) return frases.slice(1, 4);
  const utiles = specs
    .filter(
      spec => !/dimens|size and weight|weight and size|peso y tamaño/i.test(spec.label[locale])
    )
    .slice(0, 3)
    .map(spec => `${spec.label[locale]}: ${spec.value}`);
  return utiles.length > 0 ? utiles : frases;
}

function resumenRobot(
  robot: CatalogRobot | UnixRobot,
  locale: Locale,
  servicio: boolean
): ResumenLinea {
  const rol = robot.role[locale];
  const resumen = robot.summary[locale];
  const primera = oraciones(resumen, 1);
  const hace = [rol, ...primera].slice(0, 3);
  return {
    hace,
    paraQuien: servicio ? [AUDIENCIA_SERVICIO[locale]] : audienciaDesdeRol(rol),
    beneficios: beneficiosDe(resumen, robot.specs, locale),
    precio: locale === 'en' ? 'Price: on quote.' : 'Precio: bajo cotización.',
    invima: null,
  };
}

function resumenZuowei(producto: (typeof ZUOWEI_PRODUCTOS)[number], locale: Locale): ResumenLinea {
  const en = locale === 'en';
  const tramite = esZuoweiInvimaEnTramite(producto);
  return {
    hace: oraciones(en ? producto.descripcion_corta_en : producto.descripcion_corta_es, 3),
    paraQuien: (en ? producto.aplicaciones_en : producto.aplicaciones_es).slice(0, 3),
    beneficios: (en ? producto.beneficios_en : producto.beneficios_es).slice(0, 3),
    precio: tramite
      ? INVIMA_TRAMITE[locale]
      : en
        ? 'Not available for sale.'
        : 'No está a la venta.',
    invima: tramite ? null : INVIMA_TRAMITE[locale],
  };
}

export function resumenLinea(slug: string, locale: Locale): ResumenLinea | null {
  const servicio = ROBOTS.find(robot => robot.slug === slug);
  if (servicio) return resumenRobot(servicio, locale, true);
  const unix = UNIX_ROBOTS.find(robot => robot.slug === slug);
  if (unix) return resumenRobot(unix, locale, false);
  const zuowei = ZUOWEI_PRODUCTOS.find(producto => producto.slug === slug);
  if (zuowei) return resumenZuowei(zuowei, locale);
  return null;
}
