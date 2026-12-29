/**
 * Title, meta, H1 e intro de fichas concretas.
 * No cambia el nombre de catálogo ni inventa precio, marca o ficha.
 */
import type { Locale } from '../i18n/utils';
import { seoZuowei } from './zuowei-catalogo';

export interface ProductoSeoCopy {
  title: string;
  description: string;
  /** Sin h1/intro la ficha conserva el nombre del producto como H1 y su descripción corta. */
  h1?: string;
  intro?: string;
}

// Locale ausente → getProductoSeoCopy usa el fallback (seoZuowei) para ese idioma.
const COPY: Record<string, { es?: ProductoSeoCopy; en?: ProductoSeoCopy }> = {
  // UniX AI (robots humanoides y cuadrúpedo). Solo title/description: el H1 no cambia.
  // Cifras de las fichas del fabricante ya publicadas en mock-productos.json.
  'unix-wanda-2-0-pro-robot-humanoide-ref-wanda-2-0-pro-unix': {
    es: {
      title: 'Robot humanoide UniX Wanda 2.0 Pro en Colombia | I-ME',
      description:
        'Robot humanoide UniX Wanda 2.0 Pro: 23 GDL, brazos biónicos de 8 GDL, LiDAR y Jetson Orin NX 16G. Cotización por proyecto con I-ME en Colombia.',
    },
    en: {
      title: 'UniX Wanda 2.0 Pro Humanoid Robot in Colombia | I-ME',
      description:
        'UniX Wanda 2.0 Pro humanoid robot: 23 DoF, 8-DoF bionic arms, LiDAR and Jetson Orin NX 16G. Project-based quote from I-ME in Colombia and LATAM.',
    },
  },
  'unix-panther-pro-robot-humanoide-ref-panther-pro-unix': {
    es: {
      title: 'UniX Panther Pro: robot humanoide con ruedas en Colombia | I-ME',
      description:
        'UniX Panther Pro: humanoide con base omnidireccional 4WD, 34 GDL, brazos de 8 GDL y Jetson Orin NX 16G. Cotización por proyecto con I-ME en Colombia.',
    },
    en: {
      title: 'UniX Panther Pro Wheeled Humanoid Robot in Colombia | I-ME',
      description:
        'UniX Panther Pro wheeled humanoid: omnidirectional 4WD base, 34 DoF, 8-DoF arms, Jetson Orin NX 16G. Project-based quote from I-ME in Colombia.',
    },
  },
  'unix-pioneer-h-robot-cuadrupedo-ref-pioneer-h-unix': {
    es: {
      title: 'UniX Pioneer H: robot cuadrúpedo industrial en Colombia | I-ME',
      description:
        'UniX Pioneer H: cuadrúpedo industrial IP67 de ~41 kg con ruedas en las patas, carga de 25 kg y dos LiDAR 3D. Cotización por proyecto con I-ME en Colombia.',
    },
    en: {
      title: 'UniX Pioneer H Industrial Quadruped Robot in Colombia | I-ME',
      description:
        'UniX Pioneer H industrial quadruped: IP67, ~41 kg, wheel-on-leg, 25 kg payload, two 3D LiDARs. Project-based quote from I-ME in Colombia.',
    },
  },
  // arreglos011126 — PadBot C3 (ES/EN). Fuente: ficha técnica del fabricante (parámetros básicos).
  'c3-robot-limpieza-autonoma-ref-c3-cleaning-robot': {
    es: {
      title: 'Robot de limpieza autónoma C3 en Colombia | I-ME',
      description:
        'Robot de limpieza autónoma C3: batería de 46 Ah, duración de 2 a 3,5 h y ruido menor de 70 dB. Cotice por WhatsApp o en línea.',
      h1: 'Robot de limpieza autónoma C3 en Colombia',
      intro:
        'Robot de limpieza autónoma C3 con batería de 46 Ah, duración de 2 a 3,5 h, ruido menor de 70 dB y estación de carga con tiempo de carga de 2,5 h. Precio bajo cotización.',
    },
    en: {
      title: 'C3 autonomous cleaning robot in Colombia | I-ME',
      description:
        'C3 autonomous cleaning robot: 46 Ah battery, 2 to 3.5 h runtime and noise below 70 dB. Quote by WhatsApp or online.',
      h1: 'C3 autonomous cleaning robot in Colombia',
      intro:
        'C3 autonomous cleaning robot with a 46 Ah battery, 2 to 3.5 h runtime, noise below 70 dB and a charging dock with a 2.5 h charging period. Price on request.',
    },
  },
  // arreglos011126 — Bastón KP4202-20 (ES)
  'baston-4-apoyos-base-pequena-color-negro-ref-kp4202-20-konfort-plus': {
    es: {
      title: 'Bastón 4 apoyos Konfort Plus KP4202-20 – Colombia | I-ME',
      description:
        'Bastón de 4 apoyos Konfort Plus KP4202-20 en Colombia. Cotice por WhatsApp o en línea. Envío y soporte técnico.',
      h1: 'Bastón de 4 apoyos Konfort Plus KP4202-20 en Colombia',
      intro:
        'Bastón de 4 apoyos Konfort Plus KP4202-20 en Colombia. Cotice por WhatsApp o en línea. Envío y soporte técnico.',
    },
  },
  // arreglos011126 — Mindray BC-10 y BC-30S (EN): título adaptado a cada modelo, ≤60 caracteres
  'analizador-hematologico-automatico-mindray-ref-bc-10-mindray': {
    en: {
      title: 'Mindray BC-10 analyzer in Colombia | I-ME',
      description:
        'Mindray BC-10 hematology analyzer in Colombia: 20 parameters, 3-part differential, up to 30 samples per hour, 8.4-inch touchscreen. Request a quote.',
      h1: 'Mindray BC-10 hematology analyzer in Colombia',
      intro:
        'Mindray BC-10 hematology analyzer in Colombia. Request a quote by WhatsApp or online. Documentation per reference.',
    },
  },
  'monitor-modular-de-paciente-ref-pm-200m-advanced': {
    es: {
      title: 'Monitor modular PM-200M en Colombia | I-ME',
      description:
        'Monitor modular de paciente PM-200M en Colombia. Precio bajo cotización. Ficha y soporte por WhatsApp +57 313 724 7353.',
      h1: 'Monitor modular de paciente PM-200M en Colombia',
      intro:
        'Monitor modular de paciente PM-200M en Colombia. Precio bajo cotización. La ficha y el soporte se confirman por referencia.',
    },
    en: {
      title: 'PM-200M 12-lead modular patient monitor | I-ME',
      description:
        'PM-200M modular patient monitor: 12-lead ECG, 4.5 kg and trends up to 168 h. Price on quotation. WhatsApp +57 313 724 7353.',
      h1: 'PM-200M modular patient monitor in Colombia',
      intro: 'PM-200M modular patient monitor in Colombia. Request a quote by WhatsApp or online.',
    },
  },
  'analizador-bioquimico-semiautomatico-rayto-ref-rt-1904c-rayto': {
    en: {
      title: 'Rayto RT-1904C analyzer in Colombia | I-ME',
      description:
        'Rayto RT-1904C semi-automatic biochemistry analyzer in Colombia: 7 wavelengths from 340 to 670 nm, 160 protocols, 7-inch color LCD. Request a quote.',
      h1: 'Rayto RT-1904C biochemistry analyzer in Colombia',
      intro:
        'Rayto RT-1904C semi-automatic biochemistry analyzer in Colombia. Request a quote by WhatsApp or online.',
    },
  },
  // Lámparas cielíticas: consultas de Search Console (sep-oct 2026): «lámpara cialítica»,
  // «lampara auxiliar de quirofano», «cialitica quirofano», «luces para quirofano».
  'lampara-cielitica-led-x3636-con-satelite-ref-led-x3636-ilumitec': {
    es: {
      title: 'Lámpara cielítica doble LED-X3636 en Colombia | I-ME',
      description:
        'Lámpara cialítica doble LED-X3636 de Ilumitec: dos cabezas de 36 LED, hasta 160.000 lux y trabajo de 60 a 200 cm. Asesoría para su quirófano.',
      h1: 'Lámpara cielítica doble LED-X3636 para quirófano',
    },
    en: {
      title: 'LED-X3636 dual surgical light in Colombia | I-ME',
      description:
        'LED-X3636 dual ceiling surgical light by Ilumitec: two 36-LED heads, up to 160,000 lux and 60 to 200 cm working distance. Advice for your OR.',
      h1: 'LED-X3636 dual ceiling surgical light',
    },
  },
  'lampara-cielitica-led-x3618-con-satelite-ref-led-x3618-ilumitec': {
    es: {
      title: 'Lámpara cielítica LED-X3618 con satélite | I-ME Colombia',
      description:
        'Lámpara cialítica LED-X3618 con lámpara auxiliar de quirófano: 160.000 lux en la principal y 80.000 en el satélite. Para salas desde 2,80 m.',
      h1: 'Lámpara cielítica LED-X3618 con satélite para quirófano',
    },
    en: {
      title: 'LED-X3618 surgical light with satellite | I-ME Colombia',
      description:
        'LED-X3618 ceiling surgical light with auxiliary head: 160,000 lux main and 80,000 lux satellite on a single mount. For rooms from 2.80 m high.',
      h1: 'LED-X3618 ceiling surgical light with satellite',
    },
  },
  'lampara-cielitica-ref-led-x36-ilumitec': {
    es: {
      title: 'Lámpara cielítica LED-X36 para quirófano | I-ME Colombia',
      description:
        'Lámpara cielítica o cialítica LED-X36 de techo: 36 LED, 25.000 a 160.000 lux, Ra 95 y cabeza de 62 cm. Hecha en Colombia por Ilumitec.',
      h1: 'Lámpara cielítica LED-X36 para quirófano',
    },
    en: {
      title: 'LED-X36 ceiling surgical light | I-ME Colombia',
      description:
        'LED-X36 ceiling surgical light: 36 LEDs, 25,000 to 160,000 lux, Ra 95 and a 62 cm head. Made in Colombia by Ilumitec.',
      h1: 'LED-X36 ceiling surgical light',
    },
  },
  'lampara-cielitica-ref-led-x18-100k-ilumitec': {
    es: {
      title: 'Lámpara cielítica compacta LED-X18 100K | I-ME Colombia',
      description:
        'Lámpara cialítica compacta LED-X18 de techo: 18 LED, hasta 100.000 lux, 4.500 K, cabeza de 40 cm y 35 kg. Para cirugía y procedimientos.',
      h1: 'Lámpara cielítica compacta LED-X18 100K',
    },
    en: {
      title: 'LED-X18 100K compact surgical light | I-ME Colombia',
      description:
        'LED-X18 100K compact ceiling surgical light: 18 LEDs, up to 100,000 lux, 4,500 K, 40 cm head and 35 kg. For surgery and procedure rooms.',
      h1: 'LED-X18 100K compact ceiling surgical light',
    },
  },
  'lampara-cialitica-led-doble-para-quirofano': {
    es: {
      title: 'Lámpara cialítica LED doble para quirófano | I-ME Colombia',
      description:
        'Lámpara cialítica LED doble de techo para quirófano: 120.000 lux, luz de 4.500 K y dos cabezas orientables. Asesoría de I-ME en Colombia.',
      h1: 'Lámpara cialítica LED doble para quirófano',
    },
    en: {
      title: 'Dual LED surgical light for the OR | I-ME Colombia',
      description:
        'Dual LED ceiling surgical light: 120,000 lux, 4,500 K light and two aimable heads for the operating room. Advice from I-ME in Colombia.',
      h1: 'Dual LED surgical light for the operating room',
    },
  },
  'silla-de-ruedas-de-transporte-basica-en-acero-ref-kbe-9125t-konfort-plus': {
    es: {
      title: 'Silla de ruedas KBE-9125T en Colombia | I-ME',
      description:
        'Silla de ruedas de transporte KBE-9125T, Konfort Plus, en Colombia. La ficha publica el precio con IVA. Envío por WhatsApp.',
      h1: 'Silla de ruedas de transporte KBE-9125T en Colombia',
      intro:
        'Silla de ruedas de transporte KBE-9125T, Konfort Plus, en Colombia. La ficha publica el precio con IVA. Envío por WhatsApp.',
    },
    en: {
      title: 'KBE-9125T wheelchair in Colombia | I-ME',
      description:
        'KBE-9125T transport wheelchair, Konfort Plus, in Colombia. The sheet publishes a VAT price. Ask about shipping by WhatsApp.',
      h1: 'KBE-9125T transport wheelchair in Colombia',
      intro:
        'KBE-9125T transport wheelchair, Konfort Plus, in Colombia. The sheet publishes a VAT price. Ask about shipping by WhatsApp.',
    },
  },
  'esterilizador-de-vapor-ref-sdl-d0313-saikang': {
    es: {
      title: 'Esterilizador de vapor SDL-D0313 Saikang | I-ME',
      description:
        'Esterilizador de vapor SDL-D0313 Saikang, horizontal cilíndrico a presión. Proceso automático y función de secado. Precio bajo cotización.',
      h1: 'Esterilizador de vapor SDL-D0313 Saikang',
    },
    en: {
      title: 'SDL-D0313 pressure steam sterilizer | I-ME',
      description:
        'SDL-D0313 horizontal cylindrical pressure steam sterilizer. Automatic cycle and drying function. Price on quotation.',
      h1: 'SDL-D0313 horizontal cylindrical pressure steam sterilizer',
    },
  },
  'aspirador-de-secreciones-portatil-ads100-ref-gmr-sm181': {
    es: {
      title: 'Aspirador portátil ADS100 GMR-SM181 | $\u00a0496.767 | I-ME',
      description:
        'Aspirador de secreciones portátil ADS100, ref. GMR-SM181. $\u00a0496.767 con IVA 19% incluido. Vacío ≥ 0,07 MPa y caudal ≥ 16 l/min.',
    },
    en: {
      title: 'ADS100 portable suction unit GMR-SM181 | COP\u00a0496,767 | I-ME',
      description:
        'ADS100 portable suction unit, ref. GMR-SM181. COP\u00a0496,767 with 19% VAT included. Vacuum ≥ 0.07 MPa and flow ≥ 16 l/min.',
    },
  },
  'cilindro-de-oxigeno-680-l-ref-me-2015': {
    en: {
      title: '680 L oxygen cylinder ME-2015 | COP\u00a0561,496 | I-ME',
      description:
        '680 L aluminium oxygen cylinder ME-2015, 3.4 kg empty. COP\u00a0561,496 with 19% VAT included. Medical oxygen tanks in Colombia.',
    },
  },
  'cilindro-de-oxigeno-416-l-ref-md15-015': {
    en: {
      title: '416 L oxygen cylinder Luxfer MD15-015 | I-ME',
      description:
        '416 L oxygen cylinder Luxfer, reference MD15-015. Request a quote for medical oxygen tanks in Colombia from I-ME.',
    },
  },
  'analizador-hematologico-automatico-mindray-ref-bc-30s-mindray': {
    en: {
      title: 'Mindray BC-30S Hematology Analyzer – Colombia | I-ME',
      description:
        'Mindray BC-30S hematology analyzer in Colombia. Request a quote by WhatsApp or online. Documentation per reference.',
      h1: 'Mindray BC-30S hematology analyzer in Colombia',
      intro:
        'Mindray BC-30S hematology analyzer in Colombia. Request a quote by WhatsApp or online. Documentation per reference.',
    },
  },
  // arreglos011126 — Monitor M12 (EN): meta con «Request a quote», sin plazos de respuesta
  'monitor-de-paciente-ref-m12-biolight': {
    es: {
      title: 'Monitor Biolight M12 en Colombia | I-ME',
      description:
        'Monitor de paciente Biolight M12 en Colombia: pantalla táctil de 12,1 pulgadas, ECG, SpO₂, NIBP y temperatura; IBP, CO₂ y C.O. opcionales. Bajo cotización.',
      h1: 'Monitor de paciente Biolight M12 en Colombia',
    },
    en: {
      title: 'Biolight M12 12.1-inch patient monitor | I-ME',
      description:
        'Biolight M12 patient monitor: 12.1-inch touchscreen, ECG, SpO₂, NIBP and temperature. Optional IBP, CO₂ and C.O. Price on quotation.',
      h1: 'Biolight M12 patient monitor in Colombia',
      intro:
        'Biolight M12 patient monitor in Colombia. Price on quotation. Shipping and technical support.',
    },
  },
  'monitor-de-paciente-ref-s12-biolight': {
    es: {
      title: 'Monitor Biolight S12 en Colombia | I-ME',
      description:
        'Monitor de paciente Biolight S12 en Colombia: pantalla táctil de 12,1 pulgadas para adultos, niños y neonatos; CO₂ e IBP opcionales. Precio por WhatsApp.',
      h1: 'Monitor de paciente Biolight S12 en Colombia',
      intro:
        'Monitor de paciente Biolight S12 en Colombia, pantalla HD de 12,1 pulgadas. Precio bajo cotización. Envío y soporte técnico.',
    },
    en: {
      title: 'Biolight S12 patient monitor in Colombia | I-ME',
      description:
        'Biolight S12 patient monitor in Colombia: 12.1-inch HD touchscreen for adults, children and newborns; optional CO₂ and IBP. Quote by WhatsApp.',
      h1: 'Biolight S12 patient monitor in Colombia',
      intro:
        'Biolight S12 patient monitor in Colombia, 12.1-inch HD display. Price on quotation. Shipping and technical support.',
    },
  },
  'silla-de-ruedas-estandar-con-rin-estrella-kp-ref-kbe-9000d': {
    es: {
      title: 'Silla de ruedas KBE-9000D en Colombia | I-ME',
      description:
        'Silla de ruedas estándar plegable KBE-9000D, Konfort Plus, en Colombia. Cotice por WhatsApp o en línea. Envío y soporte técnico.',
      h1: 'Silla de ruedas KBE-9000D en Colombia',
      intro:
        'Silla de ruedas estándar plegable KBE-9000D, Konfort Plus, en Colombia. Cotice por WhatsApp o en línea. Envío y soporte técnico.',
    },
    en: {
      title: 'KBE-9000D wheelchair in Colombia | I-ME',
      description:
        'Foldable standard wheelchair KBE-9000D, Konfort Plus, in Colombia. Quote by WhatsApp or online. Shipping and technical support.',
      h1: 'Wheelchair KBE-9000D in Colombia',
      intro:
        'Foldable standard wheelchair KBE-9000D, Konfort Plus, in Colombia. Quote by WhatsApp or online. Shipping and technical support.',
    },
  },
  'cama-uci-electrica-ref-y8t-saikang': {
    es: {
      title: 'Cama UCI eléctrica Y8T Saikang en Colombia | I-ME',
      description:
        'Cama UCI eléctrica Y8T de Saikang en Colombia: carga segura de 250 kg, 2140 × 1060 mm y respaldo hasta 75°. Precio bajo cotización.',
      h1: 'Cama UCI eléctrica Y8T Saikang',
      intro:
        'Cama UCI eléctrica Y8T de Saikang para hospitalización y cuidado intensivo. Precio bajo cotización. La configuración se confirma en la ficha.',
    },
    en: {
      title: 'Saikang Y8T electric ICU bed in Colombia | I-ME',
      description:
        'Saikang Y8T electric ICU bed in Colombia: 250 kg safe working load, 2140 × 1060 mm, backrest up to 75°. Price on quotation.',
      h1: 'Y8T electric ICU bed, Saikang',
      intro:
        'Saikang Y8T electric ICU bed for inpatient and intensive care. Price on quotation. Configuration is confirmed on the sheet.',
    },
  },
  'sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell': {
    es: {
      title: 'Sistema de rayos X DR móvil para hospitales en Colombia | I-ME',
      description:
        'Sistema de rayos X DR móvil para hospitales en Colombia, con pantalla táctil de 19 pulgadas. Precio bajo cotización. Instalación en la propuesta.',
      h1: 'Sistema de rayos X DR móvil para hospitales',
      intro:
        'Esta ficha es el sistema de rayos X DR móvil del catálogo. La descripción publicada incluye pantalla táctil de 19 pulgadas. El precio va bajo cotización; la instalación y el servicio técnico se confirman por referencia.',
    },
    en: {
      title: 'Mobile DR X-ray system for hospitals in Colombia | I-ME',
      description:
        'Mobile DR X-ray system for hospitals in Colombia, with a 19-inch touch screen. Price on quotation. Installation in the proposal.',
      h1: 'Mobile DR system for hospitals in Colombia',
      intro:
        'This page is the catalog mobile DR X-ray system. The published summary includes a 19-inch touch screen. The price is on quotation; installation and technical service are confirmed per reference.',
    },
  },
  'dr-dinamico-de-brazo-ref-dr-uc-arm-angell': {
    es: {
      title: 'DR de brazo UC-arm para hospitales en Colombia | I-ME',
      description:
        'DR dinámico de brazo UC-arm para hospitales en Colombia. Precio bajo cotización. La instalación se acuerda en la propuesta.',
      h1: 'DR de brazo UC-arm en Colombia',
      intro:
        'I-ME cotiza el DR dinámico de brazo por referencia. La instalación y el servicio técnico se escriben en la propuesta.',
    },
    en: {
      title: 'UC-arm DR for hospitals in Colombia | I-ME',
      description:
        'Dynamic UC-arm DR for hospitals in Colombia. Price on quotation. Installation is agreed in the proposal.',
      h1: 'UC-arm DR in Colombia',
      intro:
        'I-ME quotes the dynamic UC-arm DR by reference. Installation and technical service are written in the proposal.',
    },
  },
};

export function getProductoSeoCopy(slug: string, locale: Locale): ProductoSeoCopy | undefined {
  return COPY[slug]?.[locale] ?? seoZuowei(slug, locale);
}
