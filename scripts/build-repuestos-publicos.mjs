/**
 * Genera el catálogo público de repuestos (JSON + migración) a partir de la
 * lista normalizada. No copia precios, costos, fotos del proveedor ni el
 * nombre del proveedor. DOM-069 (equipo completo) queda fuera.
 *
 * Uso: node scripts/build-repuestos-publicos.mjs <ruta-json-normalizado>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fuente = process.argv[2];
if (!fuente) {
  console.error('Falta la ruta del JSON normalizado.');
  process.exit(1);
}

const raw = JSON.parse(readFileSync(fuente, 'utf8'));

const MARCA = { Drager: 'Dräger' };
const IMAGEN = {
  ecg: { src: '/assets/repuestos/cable-ecg.svg', w: 800, h: 800 },
  nibp: { src: '/assets/repuestos/brazalete-nibp.svg', w: 800, h: 800 },
  spo2: { src: '/assets/repuestos/sensor-spo2.svg', w: 800, h: 800 },
  temperatura: { src: '/assets/repuestos/sonda-temperatura.svg', w: 800, h: 800 },
  bateria: { src: '/assets/repuestos/bateria.svg', w: 800, h: 800 },
  kit: { src: '/assets/repuestos/kit-mantenimiento.svg', w: 800, h: 600 },
  transductor: { src: '/assets/repuestos/transductor.svg', w: 800, h: 800 },
  'via-gas': { src: '/assets/repuestos/via-gas.svg', w: 800, h: 800 },
  parte: { src: '/assets/repuestos/parte-interna.svg', w: 800, h: 800 },
  analizador: { src: '/assets/repuestos/analizador.svg', w: 800, h: 800 },
};
const GRUPO_LABEL = {
  ecg: 'Cables ECG',
  nibp: 'Brazaletes NIBP',
  spo2: 'Sensores SpO2',
  temperatura: 'Sondas de temperatura',
  bateria: 'Baterías',
  kit: 'Kits de mantenimiento',
  transductor: 'Transductores y sondas',
  'via-gas': 'Vía de gas, ventilación y anestesia',
  parte: 'Partes internas y estructurales',
  analizador: 'Partes de analizador',
};

function marcaDe(marca) {
  return MARCA[marca] ?? marca;
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function limpiar(texto) {
  return texto
    .replace(/\s*x?new\s*[,，]?\s*origin(?:al)?/gi, '')
    .replace(/\$\s?\d[\d.,]*\s*USD/gi, '')
    .replace(/®/g, '')
    .replace(/[（(]\s*[）)]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function clasificar(item) {
  const d = item.descripcion_excel;
  const cat = item.categoria_codigo;
  if (/rbc chamber/i.test(d)) {
    return { grupo: 'analizador', tipo: 'Cámara RBC', tipoSlug: 'camara-rbc' };
  }
  if (cat === 'B') return { grupo: 'bateria', tipo: 'Batería', tipoSlug: 'bateria' };
  if (cat === 'K') {
    return { grupo: 'kit', tipo: 'Kit de mantenimiento', tipoSlug: 'kit-mantenimiento' };
  }
  if (cat === 'T') {
    if (/toco/i.test(d)) {
      return { grupo: 'transductor', tipo: 'Transductor toco', tipoSlug: 'transductor-toco' };
    }
    return {
      grupo: 'transductor',
      tipo: 'Transductor ultrasónico',
      tipoSlug: 'transductor-ultrasonico',
    };
  }
  if (cat === 'G') {
    if (/water trap/i.test(d)) {
      return { grupo: 'via-gas', tipo: 'Trampa de agua', tipoSlug: 'trampa-de-agua' };
    }
    if (/sample line/i.test(d)) {
      return { grupo: 'via-gas', tipo: 'Línea de muestreo', tipoSlug: 'linea-de-muestreo' };
    }
    if (/expiratory valve/i.test(d)) {
      return { grupo: 'via-gas', tipo: 'Válvula espiratoria', tipoSlug: 'valvula-espiratoria' };
    }
    if (/oxygen sensor/i.test(d)) {
      return { grupo: 'via-gas', tipo: 'Sensor de oxígeno', tipoSlug: 'sensor-de-oxigeno' };
    }
    if (/flow sensor/i.test(d)) {
      return { grupo: 'via-gas', tipo: 'Sensor de flujo', tipoSlug: 'sensor-de-flujo' };
    }
    if (/expiratory cassette/i.test(d)) {
      return { grupo: 'via-gas', tipo: 'Casete espiratorio', tipoSlug: 'casete-espiratorio' };
    }
    if (/breathing circuit|tube assembly breathing/i.test(d)) {
      return {
        grupo: 'via-gas',
        tipo: 'Circuito de respiración',
        tipoSlug: 'circuito-de-respiracion',
      };
    }
    if (/absorbent canister|canister/i.test(d)) {
      return { grupo: 'via-gas', tipo: 'Canister de CO2', tipoSlug: 'canister-de-co2' };
    }
    if (/dust filter|foam/i.test(d)) {
      return { grupo: 'via-gas', tipo: 'Filtro de polvo', tipoSlug: 'filtro-de-polvo' };
    }
    if (/sevoflurane/i.test(d)) {
      return {
        grupo: 'via-gas',
        tipo: 'Adaptador de sevoflurano',
        tipoSlug: 'adaptador-sevoflurano',
      };
    }
    return { grupo: 'via-gas', tipo: 'Pieza de vía de gas', tipoSlug: 'via-de-gas' };
  }
  if (cat === 'A') {
    if (/spo2|spo₂/i.test(d))
      return { grupo: 'spo2', tipo: 'Sensor SpO2', tipoSlug: 'sensor-spo2' };
    if (/nibp|cuff/i.test(d)) {
      return { grupo: 'nibp', tipo: 'Brazalete NIBP', tipoSlug: 'brazalete-nibp' };
    }
    if (/temp/i.test(d)) {
      return {
        grupo: 'temperatura',
        tipo: 'Sonda de temperatura',
        tipoSlug: 'sonda-de-temperatura',
      };
    }
    if (/ecg|lead/i.test(d)) return { grupo: 'ecg', tipo: 'Cable ECG', tipoSlug: 'cable-ecg' };
    return { grupo: 'ecg', tipo: 'Accesorio de monitoreo', tipoSlug: 'accesorio-monitoreo' };
  }
  if (/control cable/i.test(d)) {
    return { grupo: 'parte', tipo: 'Cable de control', tipoSlug: 'cable-de-control' };
  }
  if (/air bubble/i.test(d)) {
    return { grupo: 'parte', tipo: 'Sensor de burbuja de aire', tipoSlug: 'sensor-burbuja' };
  }
  if (/peristaltic/i.test(d)) {
    return { grupo: 'parte', tipo: 'Bomba peristáltica', tipoSlug: 'bomba-peristaltica' };
  }
  if (/motor/i.test(d)) {
    return { grupo: 'parte', tipo: 'Ensamble de motor', tipoSlug: 'ensamble-de-motor' };
  }
  if (/ac-dc|power/i.test(d)) {
    return { grupo: 'parte', tipo: 'Fuente de poder', tipoSlug: 'fuente-de-poder' };
  }
  if (/keyboard|key pad|keypad/i.test(d)) {
    return { grupo: 'parte', tipo: 'Teclado', tipoSlug: 'teclado' };
  }
  if (/door pcb/i.test(d)) {
    return { grupo: 'parte', tipo: 'Placa de puerta', tipoSlug: 'placa-de-puerta' };
  }
  if (/nibp module|nbp assembly|board with nibp/i.test(d)) {
    return { grupo: 'parte', tipo: 'Módulo NIBP', tipoSlug: 'modulo-nibp' };
  }
  if (/fpc|connecting cable/i.test(d)) {
    return { grupo: 'parte', tipo: 'Cable interno', tipoSlug: 'cable-interno' };
  }
  if (/pcb|board/i.test(d)) {
    return { grupo: 'parte', tipo: 'Placa electrónica', tipoSlug: 'placa-electronica' };
  }
  if (/touch/i.test(d)) {
    return { grupo: 'parte', tipo: 'Pantalla táctil', tipoSlug: 'pantalla-tactil' };
  }
  if (/display/i.test(d)) return { grupo: 'parte', tipo: 'Pantalla', tipoSlug: 'pantalla' };
  if (/cover|casing/i.test(d)) return { grupo: 'parte', tipo: 'Carcasa', tipoSlug: 'carcasa' };
  if (/adapter|push-pull/i.test(d))
    return { grupo: 'parte', tipo: 'Adaptador', tipoSlug: 'adaptador' };
  return { grupo: 'parte', tipo: 'Parte interna', tipoSlug: 'parte-interna' };
}

function equipoPublico(item) {
  const equipo = item.equipo_compatible_segun_excel?.trim() ?? '';
  if (!equipo || /equipo no indicado/i.test(equipo)) return null;
  return equipo;
}

function familiaDe(item, clase) {
  const texto = `${equipoPublico(item) ?? ''} ${item.descripcion_excel}`.toLowerCase();
  if (/bc\s?5380|rbc|hematolog/.test(texto)) {
    return {
      familiaHref: '/es/familias/diagnostico-clinico-basico/',
      familiaLabel: 'Diagnóstico clínico básico',
    };
  }
  if (/mac-?2000/.test(texto)) {
    return { familiaHref: '/es/familias/cardiologia/', familiaLabel: 'Cardiología' };
  }
  if (/ventilador|sv300|ev20|vt20|savina|servo-/.test(texto)) {
    return { familiaHref: '/es/familias/ventiladores/', familiaLabel: 'Ventiladores' };
  }
  if (/\bmonitor\b|fetal|signos vitales/.test(texto)) {
    return { familiaHref: '/es/familias/monitores/', familiaLabel: 'Monitores de signos vitales' };
  }
  if (/anestesia|wato|fabius|sevoflurano|canister|circuito de respiración|breathing/.test(texto)) {
    return { familiaHref: '/es/familias/anestesia/', familiaLabel: 'Anestesia y ventilación' };
  }
  if (
    /bomba|infusi|jeringa|benefusion|\bsp5\b|\bsp1\b|hp-?30|hp-?60|mp-?30|sys-?6010|perist/.test(
      texto
    )
  ) {
    return { familiaHref: '/es/familias/soluciones-iv/', familiaLabel: 'Bombas de infusión' };
  }
  if (clase.grupo === 'via-gas' || clase.grupo === 'kit') {
    return { familiaHref: '/es/familias/anestesia/', familiaLabel: 'Anestesia y ventilación' };
  }
  if (
    clase.grupo === 'ecg' ||
    clase.grupo === 'nibp' ||
    clase.grupo === 'spo2' ||
    clase.grupo === 'temperatura' ||
    clase.grupo === 'transductor'
  ) {
    return { familiaHref: '/es/familias/monitores/', familiaLabel: 'Monitores de signos vitales' };
  }
  return { familiaHref: '/es/familias/insumos-accesorios/', familiaLabel: 'Insumos y accesorios' };
}

function datosVisibles(item) {
  const d = limpiar(item.descripcion_excel);
  const bits = [];
  const leads = d.match(/(\d+)\s*-?\s*lead/i);
  if (leads) bits.push(`${leads[1]} latiguillos`);
  const pin = d.match(/(\d+)\s*pin/i);
  if (pin) bits.push(`${pin[1]} pines`);
  const cm = d.match(/(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\s*cm/i);
  if (cm) {
    bits.push(`circunferencia ${cm[1].replace('.', ',')}–${cm[2].replace('.', ',')} cm`);
  }
  if (/large adult/i.test(d)) bits.push('adulto grande');
  else if (/small adult/i.test(d)) bits.push('adulto pequeño');
  else if (/\badult\b/i.test(d)) bits.push('adulto');
  const largo = d.match(/(\d+)\s*cm\b/i);
  if (largo && !cm) bits.push(`${largo[1]} cm`);
  const pack = d.match(/(\d+)\s*pcs\/(box|pack)/i);
  if (pack)
    bits.push(`${pack[1]} unidades por ${pack[2].toLowerCase() === 'box' ? 'caja' : 'paquete'}`);
  const box = d.match(/box of (\d+)/i);
  if (box) bits.push(`caja de ${box[1]} unidades`);
  const volt = d.match(/(\d+(?:[.,]\d+)?)\s*V\b/);
  if (volt) bits.push(`${volt[1].replace('.', ',')} V`);
  const mah = d.match(/(\d+)\s*mAh/i);
  if (mah) bits.push(`${mah[1]} mAh`);
  if (/split clip/i.test(d)) bits.push('clip dividido');
  if (/\bIEC\b/.test(item.descripcion_excel)) bits.push('conector IEC, según la referencia');
  if (/without battery/i.test(item.descripcion_excel))
    bits.push('la referencia indica que no incluye batería');
  if (/without ruby/i.test(item.descripcion_excel)) bits.push('descrita sin Ruby');
  const alt = item.descripcion_excel.match(/\((M3000-\d+)\)/);
  if (alt) bits.push(`también citada como ${alt[1]}`);
  if (/1-year|\b1yr\b/i.test(item.descripcion_excel)) {
    bits.push('el nombre de la referencia habla de un intervalo de 1 año');
  }
  if (/6 year/i.test(item.descripcion_excel)) {
    bits.push('el nombre de la referencia habla de un intervalo de 6 años');
  }
  if (/2 years/i.test(item.descripcion_excel)) {
    bits.push('el nombre de la referencia habla de un intervalo de 2 años');
  }
  if (/5000\s*HR/i.test(item.descripcion_excel)) {
    bits.push('el nombre de la referencia habla de 5000 horas');
  }
  if (/\bFRU\b/.test(item.descripcion_excel)) bits.push('ensamble de servicio (FRU)');
  return bits;
}

function titulo(tipo, marca, partNumber) {
  const pn = partNumber ? partNumber.split('/')[0].trim() : '';
  const full = pn ? `${tipo} ${marca} ${pn} | I-ME Colombia` : `${tipo} ${marca} | I-ME Colombia`;
  if (full.length <= 60) return full;
  const corto = pn ? `${tipo} ${marca} ${pn} | I-ME` : `${tipo} ${marca} | I-ME`;
  if (corto.length <= 60) return corto;
  throw new Error(`Title > 60: ${full}`);
}

function meta(tipo, marca, equipo, partNumber) {
  const tail = ' Disponibilidad bajo cotización. Solicite precio a I-ME, Medellín.';
  const ref = partNumber ? `, ref. ${partNumber}` : '';
  let asunto = equipo ? equipo : `equipos ${marca}`;
  const leadDe = value => `${tipo} compatible con ${value}${ref}.`;
  let lead = leadDe(asunto);
  if (lead.length + tail.length > 155) {
    asunto = asunto
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    lead = leadDe(asunto);
  }
  if (lead.length + tail.length > 155 && asunto.includes('/')) {
    asunto = asunto.split('/')[0]?.trim() ?? asunto;
    lead = leadDe(asunto);
  }
  if (lead.length + tail.length > 155) {
    const corto = partNumber ? (partNumber.split('/')[0]?.trim() ?? partNumber) : '';
    lead = corto ? `${tipo} ${marca}, ref. ${corto}.` : `${tipo} para equipos ${marca}.`;
  }
  const text = `${lead}${tail}`.replace(/\s+/g, ' ').trim();
  if (text.length > 155) throw new Error(`Meta > 155 (${text.length}): ${text}`);
  return text;
}

function describir(item, clase, marca) {
  const equipo = equipoPublico(item);
  const pn = item.part_number?.trim() || null;
  const compat = equipo ? `Compatible con ${equipo}.` : `Compatible con equipos ${marca}.`;
  const referencia = pn
    ? `Referencia del fabricante: ${pn}.`
    : `El número de parte no figura en la lista; para cotizar use este nombre y el código ${item.codigo_interno}.`;
  const bits = datosVisibles(item);
  const detalle = bits.length > 0 ? `Dato de la referencia: ${bits.join('; ')}.` : '';
  return [
    clase.tipo + '.',
    compat,
    referencia,
    detalle,
    'Disponibilidad bajo cotización; indique la marca del equipo y el número de parte.',
  ]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const items = raw
  .filter(item => item.codigo_interno !== 'DOM-069')
  .sort((a, b) => Number(a.codigo_interno.slice(4)) - Number(b.codigo_interno.slice(4)));

const catalogo = items.map(item => {
  const clase = clasificar(item);
  const marca = marcaDe(item.marca);
  const partNumber = item.part_number?.trim() || null;
  const slug = partNumber
    ? `${clase.tipoSlug}-${slugify(marca)}-ref-${slugify(partNumber.split('/')[0] ?? partNumber)}`
    : `${clase.tipoSlug}-${slugify(marca)}-${item.codigo_interno.toLowerCase()}`;
  const equipo = equipoPublico(item);
  const familia = familiaDe(item, clase);
  const imagen = IMAGEN[clase.grupo];
  const nombre = partNumber ? `${clase.tipo} ${marca} ${partNumber}` : `${clase.tipo} ${marca}`;
  const h1 = partNumber
    ? `${clase.tipo} para ${marca} — Ref. ${partNumber}`
    : `${clase.tipo} para ${marca}`;
  return {
    codigo: item.codigo_interno,
    slug,
    marca,
    partNumber,
    nombre,
    tipo: clase.tipo,
    tipoSlug: clase.tipoSlug,
    grupo: clase.grupo,
    grupoLabel: GRUPO_LABEL[clase.grupo],
    descripcion: describir(item, clase, marca),
    equipoCompatible: equipo,
    title: titulo(clase.tipo, marca, partNumber),
    metaDescription: meta(clase.tipo, marca, equipo, partNumber),
    h1,
    imagen: imagen.src,
    imagenAncho: imagen.w,
    imagenAlto: imagen.h,
    alt: `Ilustración genérica de ${clase.tipo.toLowerCase()} compatible con equipos ${marca}, sin logotipos. Imagen ilustrativa.`,
    ...familia,
    ancla: partNumber ? `${clase.tipo} ${marca} ${partNumber}` : `${clase.tipo} ${marca}`,
    orden: Number(item.codigo_interno.slice(4)),
  };
});

const slugs = new Set();
for (const item of catalogo) {
  if (slugs.has(item.slug)) throw new Error(`Slug duplicado ${item.slug}`);
  slugs.add(item.slug);
  if (item.title.length > 60) throw new Error(`Title ${item.codigo}: ${item.title.length}`);
  if (item.metaDescription.length > 155) {
    throw new Error(`Meta ${item.codigo}: ${item.metaDescription.length}`);
  }
}

const banned =
  /\boriginal\b|\boem\b|\binvima\b|\bautorizad|\bnuevo de fábrica\b|\bequitronic\b|\bnorthern\b|\bcrius\b|\bmonnal\b|\bt75\b|dommedical|equipo no indicado|\$\s?\d|\busd\b|\bcop\b/i;
for (const item of catalogo) {
  const blob = JSON.stringify(item);
  if (banned.test(blob))
    throw new Error(`Texto no publicable en ${item.codigo}: ${blob.match(banned)?.[0]}`);
}

writeFileSync(
  join(root, 'src/data/repuestos-publicos.json'),
  `${JSON.stringify(catalogo, null, 2)}\n`
);

function sqlText(value) {
  if (value === null || value === undefined) return 'NULL';
  return `$$${String(value).replace(/\$/g, 'US$')}$$`;
}

const columns = [
  'codigo',
  'slug',
  'marca',
  'part_number',
  'nombre',
  'tipo',
  'grupo',
  'grupo_label',
  'descripcion',
  'equipo_compatible',
  'title',
  'meta_description',
  'h1',
  'imagen',
  'imagen_ancho',
  'imagen_alto',
  'alt_imagen',
  'familia_href',
  'familia_label',
  'ancla',
  'orden',
];

const values = catalogo
  .map(item => {
    const row = [
      sqlText(item.codigo),
      sqlText(item.slug),
      sqlText(item.marca),
      sqlText(item.partNumber),
      sqlText(item.nombre),
      sqlText(item.tipo),
      sqlText(item.grupo),
      sqlText(item.grupoLabel),
      sqlText(item.descripcion),
      sqlText(item.equipoCompatible),
      sqlText(item.title),
      sqlText(item.metaDescription),
      sqlText(item.h1),
      sqlText(item.imagen),
      String(item.imagenAncho),
      String(item.imagenAlto),
      sqlText(item.alt),
      sqlText(item.familiaHref),
      sqlText(item.familiaLabel),
      sqlText(item.ancla),
      String(item.orden),
    ];
    return `  (${row.join(', ')})`;
  })
  .join(',\n');

const updates = columns
  .filter(column => column !== 'codigo')
  .map(column => `  ${column} = EXCLUDED.${column}`)
  .join(',\n');

const sql = `-- Catálogo público de repuestos biomédicos. Sin columnas de precio.
-- Se aplica en el deploy de producción, al fusionar a main. No ejecutarlo en el PR.
-- DOM-069 (equipo completo) no se carga. Las ilustraciones son genéricas.

CREATE TABLE IF NOT EXISTS public.repuestos_biomedicos (
  codigo text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  marca text NOT NULL,
  part_number text,
  nombre text NOT NULL,
  tipo text NOT NULL,
  grupo text NOT NULL,
  grupo_label text NOT NULL,
  descripcion text NOT NULL,
  equipo_compatible text,
  title text NOT NULL,
  meta_description text NOT NULL,
  h1 text NOT NULL,
  imagen text NOT NULL,
  imagen_ancho integer NOT NULL,
  imagen_alto integer NOT NULL,
  alt_imagen text NOT NULL,
  familia_href text NOT NULL,
  familia_label text NOT NULL,
  ancla text NOT NULL,
  orden integer NOT NULL,
  activo boolean NOT NULL DEFAULT true,
  CONSTRAINT repuestos_biomedicos_sin_dom_069 CHECK (codigo <> 'DOM-069')
);

ALTER TABLE public.repuestos_biomedicos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS repuestos_biomedicos_lectura_publica ON public.repuestos_biomedicos;
CREATE POLICY repuestos_biomedicos_lectura_publica
  ON public.repuestos_biomedicos
  FOR SELECT
  TO anon, authenticated
  USING (activo = true);

GRANT SELECT ON TABLE public.repuestos_biomedicos TO anon, authenticated;

INSERT INTO public.repuestos_biomedicos (
  ${columns.join(', ')}
) VALUES
${values}
ON CONFLICT (codigo) DO UPDATE SET
${updates};
`;

writeFileSync(
  join(root, 'supabase/migrations/20261210120000_repuestos_biomedicos_catalogo.sql'),
  sql
);

console.log(`Catalogo público: ${catalogo.length} fichas`);
for (const item of catalogo) {
  console.log(`${item.codigo}\t${item.title.length}\t${item.metaDescription.length}\t${item.slug}`);
}
