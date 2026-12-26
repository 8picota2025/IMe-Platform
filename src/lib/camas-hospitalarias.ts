/**
 * Camas eléctricas del catálogo (slug real) y las medidas que publica cada ficha.
 * Sin precios ni datos escritos a mano: lo que la ficha no trae se deja vacío.
 */
export const MIN_CAMAS_LANDING = 3;

export type GrupoCama = 'hospitalizacion' | 'uci' | 'casa';

/** La URL dice cama hospitalaria, pero son mesas de terapia espinal («electric chiro table»). */
const NO_SON_CAMA = new Set([
  'cama-hospitalaria-electrica-ref-sk-pb021-saikang',
  'cama-hospitalaria-electrica-ref-sk-pb023-saikang',
]);

export function grupoCama(slug: string): GrupoCama | null {
  if (NO_SON_CAMA.has(slug)) return null;
  if (/^cama-(?:hospitalaria-electrica|electrica-3-funciones)-/.test(slug)) {
    return 'hospitalizacion';
  }
  if (/^cama-uci-/.test(slug)) return 'uci';
  // HB421, HB422 y HB424 quedan fuera: su ficha no dice que sean eléctricas.
  if (
    /^cama-(?:electrica-para-cuidado-domiciliario|de-atencion-domiciliaria-vip-h6k)-/.test(slug)
  ) {
    return 'casa';
  }
  return null;
}

export function esCamaHospitalariaElectrica(slug: string): boolean {
  return grupoCama(slug) === 'hospitalizacion';
}

export interface MedidasCama {
  carga: string | null;
  medidas: string | null;
  altura: string | null;
  respaldo: string | null;
}

const SEPARADOR = String.raw`\s*(?:mm|cm)?\s*[x×]\s*`;
const RANGO = String.raw`\d+\s*[-–]\s*\d+`;

/** Lee las medidas en las especificaciones publicadas, en español o en el inglés del fabricante. */
export function medidasCama(
  especificaciones: ReadonlyArray<{ clave: string; valor: string }>
): MedidasCama {
  const lineas = especificaciones.map(item => `${item.clave}: ${item.valor}`);
  const leer = (patron: RegExp): string | null => {
    for (const linea of lineas) {
      const dato = linea.match(patron)?.[1];
      if (dato) return dato;
    }
    return null;
  };
  const rango = (texto: string | null): string | null =>
    texto?.replace(/\s*[-–]\s*/g, ' a ').trim() ?? null;

  const carga = leer(/(?:safe working ?load|carga[^:]*|capacidad[^:]*)\s*:+\s*(\d+)\s*kg/i);
  const externas = leer(
    new RegExp(
      String.raw`(?:\bsize\b|tamaño externo|dimensiones totales)[^:]*:+\s*(\d+${SEPARADOR}\d+(?:${SEPARADOR}${RANGO})?)`,
      'i'
    )
  );
  const partes = externas?.split(/[x×]/).map(parte => parte.replace(/mm|cm/g, '').trim()) ?? [];
  const altura =
    leer(new RegExp(String.raw`(?:altura[^:]*|height adjustment)\s*:+\s*(${RANGO})[^"]*mm`, 'i')) ??
    partes[2] ??
    null;
  const respaldo = leer(
    /(?:back-?rest adjustment|respaldo|espaldar)[^:]*:+\s*(\d+(?:\s*[-–]\s*\d+)?)\s*°/i
  );
  return {
    carga: carga ? `${carga} kg` : null,
    medidas: partes.length >= 2 ? `${partes[0]} × ${partes[1]} mm` : null,
    altura: altura ? `${rango(altura)} mm` : null,
    respaldo: respaldo ? `${rango(respaldo)}°` : null,
  };
}

/**
 * La familia de mobiliario ya posiciona por «cama hospitalaria eléctrica».
 * Esta página se titula como comparador para no competir con ella.
 */
export const SEO_CAMAS = {
  es: {
    title: 'Comparar camas eléctricas: carga, medidas y altura',
    description:
      'Compare camas hospitalarias eléctricas, de UCI y para casa en Colombia: carga, medidas, altura y respaldo de cada modelo. Cotice con I-ME.',
  },
  en: {
    title: 'Compare electric beds: load, size and height',
    description:
      'Compare electric hospital, ICU and home care beds in Colombia: load, size, height and backrest range of each model. Request a quote from I-ME.',
  },
} as const;

export const FAQ_CAMAS = {
  es: [
    {
      q: '¿Cuánto cuesta una cama hospitalaria eléctrica?',
      a: 'Depende del modelo y de la configuración. Si la ficha publica el precio, aparece en la tabla de esta página. Las demás camas se cotizan por WhatsApp o en línea.',
    },
    {
      q: '¿Qué diferencia hay entre una cama eléctrica y una de UCI?',
      a: 'La cama de hospitalización mueve el respaldo, las piernas y, según el modelo, la altura. La de UCI es otra línea, hecha para cuidado crítico. Compare la carga y las medidas de las dos fichas antes de pedir la cotización.',
    },
    {
      q: '¿Qué debo medir antes de comprar una cama eléctrica para la casa?',
      a: 'Mida el ancho de las puertas, el ascensor y el espacio de la habitación con las barandas puestas. Compare esas medidas con el largo y el ancho total de la cama y revise la toma eléctrica.',
    },
  ],
  en: [
    {
      q: 'How much does an electric hospital bed cost?',
      a: 'It depends on the model and the configuration. If the sheet publishes a price, it appears in the table on this page. The other beds are quoted on WhatsApp or online.',
    },
    {
      q: 'What is the difference between an electric bed and an ICU bed?',
      a: 'A ward bed moves the backrest, the legs and, depending on the model, the height. An ICU bed is a separate line, made for critical care. Compare the load and size on both sheets before asking for a quote.',
    },
    {
      q: 'What should I measure before buying an electric bed for home?',
      a: 'Measure the doors, the elevator and the room with the side rails up. Compare those figures with the total length and width of the bed, and check the power outlet.',
    },
  ],
} as const;
