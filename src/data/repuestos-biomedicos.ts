/**
 * Catálogo público de repuestos. Los textos salen de la lista normalizada:
 * sin precios, sin fotos del proveedor y sin el nombre del proveedor.
 * DOM-069 no entra: es un equipo completo, no un repuesto.
 */
import catalogoJson from './repuestos-publicos.json';
import fotosJson from './repuestos-fotos.json';
import {
  TEXTO_COTIZACION_REPUESTO,
  TEXTO_PLAZO_REPUESTO,
  precioCopDe,
} from './repuestos-precio';

export const PILAR_PATH = '/es/repuestos-equipos-biomedicos/';
export const PILAR_TITLE = 'Repuestos de equipos biomédicos en Colombia | I-ME';
export const PILAR_META =
  'Repuestos y partes para monitores, ventiladores, bombas de infusión y anestesia. Cotice por marca y número de parte con I-ME, Medellín.';
export const PILAR_H1 = 'Repuestos de equipos biomédicos en Colombia';

export const GRUPOS_REPUESTO = [
  'ecg',
  'nibp',
  'spo2',
  'temperatura',
  'bateria',
  'kit',
  'transductor',
  'via-gas',
  'parte',
  'analizador',
] as const;

export type GrupoRepuesto = (typeof GRUPOS_REPUESTO)[number];

export interface RepuestoPublico {
  codigo: string;
  slug: string;
  marca: string;
  partNumber: string | null;
  nombre: string;
  tipo: string;
  tipoSlug: string;
  grupo: GrupoRepuesto;
  grupoLabel: string;
  descripcion: string;
  equipoCompatible: string | null;
  title: string;
  metaDescription: string;
  h1: string;
  imagen: string;
  imagenAncho: number;
  imagenAlto: number;
  alt: string;
  familiaHref: string;
  familiaLabel: string;
  ancla: string;
  orden: number;
  /** PVP en COP con IVA incluido. Null si la lista no trae precio de fábrica. */
  precioCop: number | null;
  galeria: Array<{ src: string; ancho: number; alto: number; alt: string }>;
  creditoFoto: string | null;
}

export interface PreguntaVisible {
  q: string;
  a: string;
}

export interface FiltroRepuesto {
  id: string;
  label: string;
  grupos: GrupoRepuesto[] | null;
}

const PROHIBIDO =
  /\boriginal\b|\boem\b|\binvima\b|\bautorizad|\bnuevo de fábrica\b|\bequitronic\b|\bnorthern\b|\bcrius\b|\bmonnal\b|\bt75\b|dommedical|equipo no indicado|\$\s?\d|\busd\b|\bcop\b/i;

export const FILTROS_REPUESTO: FiltroRepuesto[] = [
  { id: 'todos', label: 'Todos', grupos: null },
  {
    id: 'monitoreo',
    label: 'Accesorios de monitoreo',
    grupos: ['ecg', 'nibp', 'spo2', 'temperatura'],
  },
  { id: 'ecg', label: 'Cables ECG', grupos: ['ecg'] },
  { id: 'nibp', label: 'Brazaletes NIBP', grupos: ['nibp'] },
  { id: 'spo2', label: 'Sensores SpO2', grupos: ['spo2'] },
  { id: 'temperatura', label: 'Sondas de temperatura', grupos: ['temperatura'] },
  { id: 'bateria', label: 'Baterías', grupos: ['bateria'] },
  { id: 'kit', label: 'Kits de mantenimiento', grupos: ['kit'] },
  { id: 'transductor', label: 'Transductores y sondas', grupos: ['transductor'] },
  { id: 'via-gas', label: 'Vía de gas y ventilación', grupos: ['via-gas'] },
  { id: 'parte', label: 'Partes internas', grupos: ['parte'] },
  { id: 'analizador', label: 'Partes de analizador', grupos: ['analizador'] },
];

/** Las ocho respuestas bajo los H2 de la pilar. 40 a 60 palabras cada una. */
export const RESPUESTAS_PILAR: PreguntaVisible[] = [
  {
    q: '¿Qué repuestos de equipos biomédicos puede cotizar I-ME?',
    a: 'I-ME publica el precio en pesos, con IVA incluido, de cables ECG, brazaletes NIBP, sensores SpO2, sondas de temperatura, baterías, kits, transductores, vía de gas y partes internas cuando la lista trae precio de fábrica. El plazo de entrega queda sujeto a disponibilidad tras el pedido. Si la ficha no trae ese precio, sigue bajo cotización.',
  },
  {
    q: '¿Para qué marcas y equipos tenemos repuestos?',
    a: 'Las fichas indican compatibilidad con equipos Mindray, Philips, GE, Dräger, Getinge, Maquet, Edan, Biolight y Medcaptain: monitores, ventiladores, máquinas de anestesia, bombas de infusión o de jeringa, y un analizador. La marca se usa solo como referencia de compatibilidad. Abra la ficha y confirme el modelo y el número de parte en la etiqueta de su equipo.',
  },
  {
    q: '¿Cómo encuentro la referencia correcta de mi repuesto?',
    a: 'Filtre esta página por marca y por tipo, o busque el número de parte. Si la etiqueta no trae número, envíe marca, modelo y una foto de la etiqueta por el formulario o por WhatsApp. No use una ficha distinta a la de su equipo: la página no sustituye esa verificación.',
  },
  {
    q: '¿Cómo cotizo y en cuánto tiempo recibo respuesta?',
    a: 'Escriba por el formulario de contacto o por WhatsApp al +57 313 724 7353 e indique marca, modelo y número de parte. El precio publicado incluye IVA. El plazo de entrega queda sujeto a disponibilidad tras el pedido. Esta página no publica un plazo en días: ese dato se confirma al pedir la referencia.',
  },
  {
    q: '¿Qué diferencia hay entre repuesto original, equivalente y compatible?',
    a: 'En una compra se distingue la pieza del fabricante del equipo, un equivalente de otro fabricante y una pieza compatible con un modelo. I-ME describe estas fichas solo como compatibles con el equipo indicado. No las califica como piezas del fabricante ni como equivalentes certificados. Verifique la etiqueta antes de cotizar.',
  },
  {
    q: '¿Los repuestos requieren registro INVIMA?',
    a: 'I-ME no publica en esta página un registro sanitario para estos repuestos. La documentación aplicable a cada referencia se confirma con el comprador antes del suministro. Este texto no es un concepto jurídico ni un permiso de importación. Si necesita el soporte de una referencia, indíquelo en la cotización.',
  },
  {
    q: '¿Hacen entregas en Medellín y todo Colombia?',
    a: 'I-ME tiene sede en CR 43 A 1 50, Medellín, y atiende instituciones en Colombia. La cotización puede incluir el destino que usted indique. Esta página no publica tiempos de entrega ni una cobertura por ciudad: esos datos se confirman en la propuesta, cuando la referencia y el lugar ya están definidos.',
  },
  {
    q: '¿Qué garantía tienen los repuestos?',
    a: 'Las condiciones de garantía de estos repuestos no están publicadas en esta página. Si una referencia incluye garantía, el plazo y el alcance quedan por escrito en la cotización formal. No hay un plazo general que esta página pueda afirmar. Pida que la propuesta lo deje explícito antes de aceptar el suministro.',
  },
];

export const FAQ_EXTRA_REPUESTOS: PreguntaVisible[] = [
  {
    q: '¿Puedo cotizar solo con el número de parte?',
    a: 'Sí. Envíe el número de parte por el formulario de contacto o al +57 313 724 7353. Si la ficha no muestra número, envíe el nombre descriptivo, la marca y el modelo del equipo. Con eso I-ME prepara la cotización. Esta página no publica un pedido mínimo.',
  },
  {
    q: '¿Venden piezas para bombas de infusión Medcaptain?',
    a: 'Hay fichas de partes internas y baterías compatibles con equipos Medcaptain, incluidas referencias de bombas de infusión. No está publicada una bomba completa. Indique el modelo, por ejemplo HP-30, HP-60, MP-30 o SYS-6010, y el número de parte si lo tiene.',
  },
  {
    q: '¿Cómo sé si una batería es compatible?',
    a: 'Compare la marca, el modelo del equipo y el número de parte de la etiqueta con la ficha. La ficha dice compatible con el equipo indicado. No basta el voltaje ni el aspecto del paquete. Si el número no coincide, envíe la foto de la etiqueta para cotizar.',
  },
];

export function preguntasVisiblesRepuestos(): PreguntaVisible[] {
  return [...RESPUESTAS_PILAR, ...FAQ_EXTRA_REPUESTOS];
}

export function palabras(texto: string): number {
  const limpio = texto.trim();
  if (!limpio) return 0;
  return limpio.split(/\s+/).length;
}

export function textoProhibido(texto: string): string | null {
  return texto.match(PROHIBIDO)?.[0] ?? null;
}

function esGrupo(valor: string): valor is GrupoRepuesto {
  return (GRUPOS_REPUESTO as readonly string[]).includes(valor);
}

function assertRepuesto(valor: unknown, indice: number): RepuestoPublico {
  if (!valor || typeof valor !== 'object') {
    throw new Error(`Repuesto ${indice}: fila inválida`);
  }
  const fila = valor as Record<string, unknown>;
  const grupo = fila['grupo'];
  if (typeof grupo !== 'string' || !esGrupo(grupo)) {
    throw new Error(`Repuesto ${indice}: grupo inválido`);
  }
  const partNumber = fila['partNumber'];
  const equipo = fila['equipoCompatible'];
  const item: RepuestoPublico = {
    codigo: String(fila['codigo'] ?? ''),
    slug: String(fila['slug'] ?? ''),
    marca: String(fila['marca'] ?? ''),
    partNumber: typeof partNumber === 'string' && partNumber.trim() ? partNumber : null,
    nombre: String(fila['nombre'] ?? ''),
    tipo: String(fila['tipo'] ?? ''),
    tipoSlug: String(fila['tipoSlug'] ?? ''),
    grupo,
    grupoLabel: String(fila['grupoLabel'] ?? ''),
    descripcion: String(fila['descripcion'] ?? ''),
    equipoCompatible: typeof equipo === 'string' && equipo.trim() ? equipo : null,
    title: String(fila['title'] ?? ''),
    metaDescription: String(fila['metaDescription'] ?? ''),
    h1: String(fila['h1'] ?? ''),
    imagen: String(fila['imagen'] ?? ''),
    imagenAncho: Number(fila['imagenAncho']),
    imagenAlto: Number(fila['imagenAlto']),
    alt: String(fila['alt'] ?? ''),
    familiaHref: String(fila['familiaHref'] ?? ''),
    familiaLabel: String(fila['familiaLabel'] ?? ''),
    ancla: String(fila['ancla'] ?? ''),
    orden: Number(fila['orden']),
    precioCop: null,
    galeria: [],
    creditoFoto: null,
  };
  if (!/^DOM-\d{3}$/.test(item.codigo) || item.codigo === 'DOM-069') {
    throw new Error(`Repuesto ${item.codigo || indice}: código no publicable`);
  }
  if (!item.slug || !item.marca || !item.nombre || !item.descripcion || !item.h1) {
    throw new Error(`Repuesto ${item.codigo}: faltan campos públicos`);
  }
  if (
    item.title.length > 60 ||
    item.metaDescription.length > 155 ||
    item.metaDescription.length < 50
  ) {
    throw new Error(`Repuesto ${item.codigo}: title o meta fuera de rango`);
  }
  const prohibido = textoProhibido(
    [item.nombre, item.descripcion, item.title, item.metaDescription, item.h1, item.alt].join(' ')
  );
  if (prohibido) throw new Error(`Repuesto ${item.codigo}: texto no publicable (${prohibido})`);
  if (!item.partNumber && /Ref\./.test(item.h1)) {
    throw new Error(`Repuesto ${item.codigo}: número de parte inventado`);
  }
  return item;
}

function metaConPlazo(meta: string, codigo: string): string {
  const cola = `${TEXTO_PLAZO_REPUESTO}. I-ME, Medellín.`;
  const lead = meta
    .replace(` ${cola}`, '')
    .replace('Disponibilidad bajo cotización. Solicite precio a I-ME, Medellín.', '')
    .replace('Disponibilidad bajo cotización.', '')
    .trim()
    .replace(/[.]+$/u, '')
    .trim();
  const maximo = 155 - cola.length - 1;
  const recortado =
    lead.length <= maximo
      ? lead
      : lead
          .slice(0, Math.max(lead.lastIndexOf(' ', maximo), 0) || maximo)
          .replace(/[,;:.]+$/u, '')
          .trim();
  const texto = `${recortado}. ${cola}`.replace(/\s+/g, ' ').trim();
  if (texto.length > 155 || !texto.endsWith('Medellín.')) {
    throw new Error(`Meta de ${codigo} no cabe con el plazo (${texto.length}): ${texto}`);
  }
  return texto;
}

/** El precio sale de la tabla del repositorio, no del CMS. */
export function conPrecioPublico(item: RepuestoPublico): RepuestoPublico {
  const precioCop = precioCopDe(item.codigo);
  if (!precioCop) return { ...item, precioCop: null };
  const descripcion = item.descripcion
    .replace(
      'Disponibilidad bajo cotización; indique la marca del equipo y el número de parte.',
      `${TEXTO_PLAZO_REPUESTO}.`
    )
    .replaceAll(TEXTO_COTIZACION_REPUESTO, TEXTO_PLAZO_REPUESTO);
  return {
    ...item,
    precioCop,
    descripcion,
    metaDescription: metaConPlazo(item.metaDescription, item.codigo),
  };
}

interface FotoArchivo {
  src: string;
  ancho: number;
  alto: number;
}

interface FichaFoto {
  principal: FotoArchivo;
  galeria: FotoArchivo[];
  credito: string | null;
}

const FOTOS = fotosJson as Record<string, FichaFoto>;

export function altRepuesto(item: Pick<RepuestoPublico, 'nombre' | 'equipoCompatible' | 'marca'>): string {
  const equipo = item.equipoCompatible ?? `equipos ${item.marca}`;
  return `${item.nombre} compatible con ${equipo}`;
}

export function conFotos(item: RepuestoPublico): RepuestoPublico {
  const foto = FOTOS[item.codigo];
  if (!foto?.principal?.src) throw new Error(`Repuesto ${item.codigo}: falta la fotografía`);
  const alt = altRepuesto(item);
  return {
    ...item,
    imagen: foto.principal.src,
    imagenAncho: foto.principal.ancho,
    imagenAlto: foto.principal.alto,
    alt,
    galeria: foto.galeria.map(imagen => ({
      src: imagen.src,
      ancho: imagen.ancho,
      alto: imagen.alto,
      alt: `Segunda vista de ${alt}`,
    })),
    creditoFoto: foto.credito,
  };
}

export function catalogoRepuestosLocal(): RepuestoPublico[] {
  const filas = catalogoJson as unknown[];
  const items = filas.map((fila, indice) => conFotos(conPrecioPublico(assertRepuesto(fila, indice))));
  if (items.length !== 76) throw new Error(`Se esperaban 76 repuestos y hay ${items.length}`);
  return items;
}

export function marcasRepuesto(items: RepuestoPublico[]): string[] {
  return [...new Set(items.map(item => item.marca))].sort((a, b) => a.localeCompare(b, 'es'));
}

export function gruposDe(item: RepuestoPublico): string[] {
  const ids: string[] = [item.grupo];
  if (
    item.grupo === 'ecg' ||
    item.grupo === 'nibp' ||
    item.grupo === 'spo2' ||
    item.grupo === 'temperatura'
  ) {
    ids.push('monitoreo');
  }
  return ids;
}

const DESTACADOS = [
  'sensor-spo2-philips-ref-m1191bl',
  'cable-ecg-philips-ref-m1672a',
  'brazalete-nibp-philips-ref-m4556b',
  'bateria-mindray-ref-li23i003a',
  'kit-mantenimiento-drager-ref-mx08861',
  'sensor-de-flujo-drager-ref-6871980',
  'transductor-toco-philips-ref-m2734b',
  'modulo-nibp-philips-ref-4535-647-48091',
];

export function referenciasDestacadas(items: RepuestoPublico[]): RepuestoPublico[] {
  return DESTACADOS.flatMap(slug => {
    const item = items.find(repuesto => repuesto.slug === slug);
    return item ? [item] : [];
  });
}

export function hrefProductoRepuesto(slug: string): string {
  return `/es/productos/${slug}/`;
}

/** Con precio: Offer en COP y BackOrder. Sin precio de fábrica: Product sin offers. */
export function buildRepuestoProductJsonLd(item: RepuestoPublico): Record<string, unknown> {
  const url = `https://i-me.com.co${hrefProductoRepuesto(item.slug)}`;
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.h1,
    description: item.descripcion,
    image: item.galeria.length
      ? [item.imagen, ...item.galeria.map(foto => foto.src)].map(src => `https://i-me.com.co${src}`)
      : `https://i-me.com.co${item.imagen}`,
    url,
    brand: { '@type': 'Brand', name: item.marca },
    category: item.grupoLabel,
  };
  if (item.partNumber) {
    jsonLd['sku'] = item.partNumber;
    jsonLd['mpn'] = item.partNumber;
  }
  if (item.equipoCompatible) {
    jsonLd['additionalProperty'] = [
      { '@type': 'PropertyValue', name: 'Equipo compatible', value: item.equipoCompatible },
    ];
  }
  if (item.precioCop) {
    const hasta = new Date();
    hasta.setUTCFullYear(hasta.getUTCFullYear() + 1);
    jsonLd['offers'] = {
      '@type': 'Offer',
      url,
      price: item.precioCop,
      priceCurrency: 'COP',
      priceValidUntil: hasta.toISOString().slice(0, 10),
      availability: 'https://schema.org/BackOrder',
      seller: {
        '@type': 'Organization',
        name: 'I-ME International Medical Enterprise',
        '@id': 'https://i-me.com.co/#organization',
      },
    };
  }
  return jsonLd;
}

export function textoBusqueda(item: RepuestoPublico): string {
  return [
    item.ancla,
    item.codigo,
    item.partNumber ?? '',
    item.equipoCompatible ?? '',
    item.marca,
    item.tipo,
  ]
    .join(' ')
    .toLowerCase();
}

export interface FilaCmsRepuesto {
  codigo: string;
  slug: string;
  marca: string;
  part_number: string | null;
  nombre: string;
  tipo: string;
  grupo: string;
  grupo_label: string;
  descripcion: string;
  equipo_compatible: string | null;
  title: string;
  meta_description: string;
  h1: string;
  imagen: string;
  imagen_ancho: number;
  imagen_alto: number;
  alt_imagen: string;
  familia_href: string;
  familia_label: string;
  ancla: string;
  orden: number;
  activo?: boolean;
}

/** El CMS puede ajustar textos. Código, slug, número de parte e imagen siguen al catálogo del repositorio. */
export function aplicarFilasCms(
  filas: FilaCmsRepuesto[],
  local: RepuestoPublico[]
): RepuestoPublico[] {
  const porCodigo = new Map(local.map(item => [item.codigo, item]));
  if (filas.length !== local.length) {
    throw new Error(
      `CMS de repuestos: se esperaban ${local.length} filas y llegaron ${filas.length}`
    );
  }
  const vistos = new Set<string>();
  const salida = filas.map(fila => {
    const base = porCodigo.get(fila.codigo);
    if (!base) throw new Error(`CMS de repuestos: código desconocido ${fila.codigo}`);
    if (vistos.has(fila.codigo))
      throw new Error(`CMS de repuestos: código repetido ${fila.codigo}`);
    vistos.add(fila.codigo);
    if (fila.slug !== base.slug || fila.grupo !== base.grupo) {
      throw new Error(`CMS de repuestos: ${fila.codigo} cambió slug o grupo`);
    }
    const part = fila.part_number?.trim() || null;
    if (part !== base.partNumber) {
      throw new Error(`CMS de repuestos: ${fila.codigo} cambió el número de parte`);
    }
    const item = assertRepuesto(
      {
        ...base,
        nombre: fila.nombre,
        tipo: fila.tipo,
        grupoLabel: fila.grupo_label,
        descripcion: fila.descripcion,
        equipoCompatible: fila.equipo_compatible,
        title: fila.title,
        metaDescription: fila.meta_description,
        h1: fila.h1,
        alt: fila.alt_imagen,
        familiaHref: fila.familia_href,
        familiaLabel: fila.familia_label,
        ancla: fila.ancla,
        orden: fila.orden,
      },
      fila.orden
    );
    return conFotos(conPrecioPublico(item));
  });
  if (vistos.size !== local.length) throw new Error('CMS de repuestos: faltan códigos');
  return salida.sort((a, b) => a.orden - b.orden);
}
