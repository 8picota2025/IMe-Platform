/**
 * Descripción de la ficha para el buscador: qué es, datos publicados en la propia ficha
 * y el nombre con el que se busca ese tipo de equipo. No añade cifras, usos ni funciones.
 */
import type { Locale } from '../i18n/utils';

const MAX = 155;

export interface DatoFicha {
  clave: string;
  valor: string;
}

/** Orden: lo específico antes que lo general. Texto: slug + nombre, sin tildes. */
const TERMINOS: Array<[RegExp, string, string]> = [
  [/\bglucometria|\bglucose monitoring/, 'glucómetros', 'glucose meters'],
  // La URL dice «cama hospitalaria», pero son mesas de terapia espinal.
  [/\bpb02[13]\b/, 'mesas de terapia', 'therapy tables'],
  [
    /\b(?:lanceta|tirilla|reactive strip)/,
    'lancetas y tirillas para glucómetro',
    'glucose meter lancets and strips',
  ],
  [
    /\b(?:repuestos?|recaton|llanta|rueda (?:delantera|trasera)|tapon|pata|actuador|adaptador|reposapies|carcasa|kit de nebulizacion|clenny kit|balde|deslizador(?:es)?|empaque|regulador|pad para|(?:frenos?|asiento|respaldo) para)\b/,
    'repuestos y accesorios médicos',
    'medical spare parts and accessories',
  ],
  [
    /\bsillas?[ -](?:de[ -])?ruedas[ -](?:motorizada|electrica)/,
    'sillas de ruedas eléctricas',
    'power wheelchairs',
  ],
  [/\bsillas?[ -](?:de[ -])?ruedas/, 'sillas de ruedas', 'wheelchairs'],
  [
    /\bsilla[ -](?:de[ -])?transferencia/,
    'sillas de transferencia para pacientes',
    'patient transfer chairs',
  ],
  [/\bscooter/, 'scooters eléctricos de movilidad', 'mobility scooters'],
  [/\bexoesqueleto/, 'exoesqueletos de rehabilitación', 'rehabilitation exoskeletons'],
  [/\brollator/, 'rollators y caminadores para adultos', 'rollators and walkers for adults'],
  [/\bcaminador/, 'caminadores para adultos', 'walkers for adults'],
  [/\bbaston/, 'bastones ortopédicos', 'walking canes'],
  [/\bmuleta/, 'muletas ortopédicas', 'crutches'],
  [/\bgrua|\bsit-to-stand/, 'grúas para pacientes', 'patient lifts'],
  [/\bcama.*uci\b/, 'camas UCI eléctricas', 'electric ICU beds'],
  [/\b(?:q5k|dialisis)\b/, 'sillones y camas de diálisis', 'dialysis chairs and beds'],
  [/\bcamas?\b.*pediatric/, 'camas hospitalarias pediátricas', 'pediatric hospital beds'],
  [/\bcama.*obstetric/, 'camas obstétricas eléctricas', 'electric obstetric beds'],
  [/\bcama.*domiciliari/, 'camas hospitalarias para casa', 'home care hospital beds'],
  [/\bcama.*manual/, 'camas hospitalarias manuales', 'manual hospital beds'],
  [/\bcama.*electric/, 'camas hospitalarias eléctricas', 'electric hospital beds'],
  [/\bcama\b/, 'camas hospitalarias', 'hospital beds'],
  [/\bcolchon/, 'colchones hospitalarios', 'hospital mattresses'],
  [/\bcamilla.*electric/, 'camillas eléctricas', 'electric stretchers'],
  [/\bcamilla.*(?:traslado|transport)/, 'camillas de traslado', 'patient transfer stretchers'],
  [/\bcamilla/, 'camillas médicas', 'medical stretchers'],
  [/\btabl(?:a|ero).*espinal/, 'tablas espinales', 'spine boards'],
  [
    /\bmesas?[ -](?:de[ -])?noche|\bmesita/,
    'mesas de noche hospitalarias',
    'hospital bedside cabinets',
  ],
  [/\bsobrecama|\bmesa de cama|\boverbed/, 'mesas de sobrecama', 'overbed tables'],
  [
    /\bmesa.*(?:quirurgic|operacion|cirugia)|\boperation table/,
    'mesas quirúrgicas',
    'operating tables',
  ],
  [/\bmesa.*(?:ginecolog|obstetric)/, 'mesas ginecológicas', 'gynecological examination tables'],
  [/\bmesa.*terapia espinal/, 'mesas de terapia', 'therapy tables'],
  [/\bmesa.*examen|\bexam table/, 'mesas de examen médico', 'medical examination tables'],
  [/\bcarr(?:o|ito).*(?:emergencia|paro)/, 'carros de paro y emergencias', 'emergency crash carts'],
  [/\bcarr(?:o|ito).*anestesia/, 'carros de anestesia', 'anesthesia carts'],
  [/\bcarr(?:o|ito).*medicamento/, 'carros de medicamentos', 'medication carts'],
  [/\bcarr(?:o|ito).*curacion/, 'carros de curaciones', 'dressing carts'],
  [/\bcarr(?:o|ito)\b/, 'carros clínicos hospitalarios', 'hospital carts'],
  [/\bodontolog/, 'sillones odontológicos', 'dental chairs'],
  [/\bdonacion/, 'sillones para donación de sangre', 'blood donation chairs'],
  [/\bsilla.*espera/, 'sillas de espera hospitalarias', 'hospital waiting chairs'],
  [/\bsill(?:on|a)\b/, 'sillones y sillas hospitalarias', 'hospital chairs'],
  [/\blampara.*(?:examen|rodable)/, 'lámparas de examen médico', 'medical examination lights'],
  [/\bcolumna.*techo/, 'columnas médicas de techo', 'medical ceiling pendants'],
  [/\btensiometro/, 'tensiómetros digitales', 'digital blood pressure monitors'],
  [/\bmonitor.*fetal/, 'monitores fetales', 'fetal monitors'],
  [/\bmonitor|\bmonitorizacion/, 'monitores de signos vitales', 'patient monitors'],
  [/\bdesfibrilador/, 'desfibriladores bifásicos', 'biphasic defibrillators'],
  [/\belectrocardiograf/, 'electrocardiógrafos', 'ECG machines'],
  [/\becograf|\bultrasonido|\bdus-/, 'ecógrafos y equipos de ultrasonido', 'ultrasound machines'],
  [/\bmamogra/, 'mamógrafos digitales', 'digital mammography systems'],
  [
    /\bradiogra|\brayos x|\barco en c|\bfluorosc|\bdr\b|\bdetector plano|\bdtp\d|\btelemando|\bc-arm\b/,
    'equipos de rayos X',
    'X-ray equipment',
  ],
  [/\btomogra/, 'equipos de tomografía', 'CT equipment'],
  [/\bbomba.*(?:infusion|jeringa)/, 'bombas de infusión', 'infusion pumps'],
  [/\bincubadora/, 'incubadoras neonatales', 'neonatal incubators'],
  [/\bcuna/, 'cunas hospitalarias', 'hospital bassinets'],
  [/\bfototerapia/, 'equipos de fototerapia neonatal', 'neonatal phototherapy units'],
  [/\bventilador/, 'ventiladores mecánicos', 'medical ventilators'],
  [/\banestesia/, 'máquinas de anestesia', 'anesthesia machines'],
  [/\baspirador|\bsuccionador|\bsuction/, 'aspiradores de secreciones', 'medical suction units'],
  [/\bnebulizador|\bnebuliza/, 'nebulizadores', 'nebulizers'],
  [/\bconcentrador/, 'concentradores de oxígeno', 'oxygen concentrators'],
  [/\bcilindro|\btanque.*oxigeno/, 'cilindros de oxígeno medicinal', 'medical oxygen tanks'],
  [/\bcpap|\bbipap/, 'equipos CPAP y BiPAP', 'CPAP and BiPAP devices'],
  [/\boximetro|\bpulsoximetro/, 'oxímetros de pulso', 'pulse oximeters'],
  [/\btermometro/, 'termómetros digitales', 'digital thermometers'],
  [/\bglucometro/, 'glucómetros', 'glucose meters'],
  [/\bbalanza|\bbascula/, 'básculas médicas', 'medical scales'],
  [/\banalizador/, 'analizadores de laboratorio clínico', 'clinical laboratory analyzers'],
  [/\bautoclave|\besteriliza/, 'autoclaves hospitalarios', 'hospital autoclaves'],
  [/\brobot|\bpadbot|\bkeenon|\bkleenbot/, 'robots de servicio', 'service robots'],
  [
    /\b(?:barra|asiento|silla).*(?:bano|ducha|seguridad)/,
    'ayudas para el baño',
    'bathroom safety aids',
  ],
  [/\bcomodo|\bsanitario/, 'sillas sanitarias', 'commode chairs'],
  [/\bfaja/, 'fajas ortopédicas', 'orthopedic support belts'],
  [/\brodillera/, 'rodilleras ortopédicas', 'knee braces'],
  [/\bholter/, 'equipos Holter', 'Holter monitors'],
  [/\bsofa/, 'sofás para acompañante', 'companion sofas'],
  [/\btaburete/, 'taburetes clínicos', 'clinical stools'],
  [/\bsoporte.*infusion|\bi\.?v\.? ?stand/, 'soportes para infusión', 'IV stands'],
  [/\bducha/, 'ayudas para el baño', 'bathroom safety aids'],
  [
    /\bestanteria|\bgabinete|\bcasillero|\bcabinet|\blocker/,
    'gabinetes y estanterías hospitalarias',
    'hospital cabinets and shelving',
  ],
  [/\bcollar cervical|\bcollarin/, 'collares cervicales', 'cervical collars'],
  [
    /\bbiombo|\bcortina|\b(?:steel|resin) screen/,
    'biombos y cortinas hospitalarias',
    'hospital screens and curtains',
  ],
];

const LAMPARA_QUIROFANO = /\blampara.*(?:cielitic|cialitic|quirurgic|quirofano)|\bled-?x/;
const CORTE_FIJO = /\s*(?:Resuelve necesidades|Address(?:es)? )[\s\S]*$/i;
const DISENADO = /\b(?:está|es una?|son|is (?:a|an|designed)|ha sido)\b/i;

const plano = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');

export function terminoBuscado(slug: string, nombre: string, locale: Locale): string | null {
  const texto = `${plano(nombre)} | ${plano(slug).replace(/-/g, ' ')}`;
  const regla = TERMINOS.find(([patron]) => patron.test(texto));
  if (!regla) return null;
  return locale === 'en' ? regla[2] : regla[1];
}

/** «SK-EM001 12-INCH PATIENT MONITOR» → «SK-EM001 12-inch patient monitor». */
function sinGritos(value: string): string {
  return value
    .replace(/(?<![\w-])[A-Za-zÁÉÍÓÚÑ]{4,}(?:-[A-Za-z]{4,})*(?![\w-])/g, palabra => {
      const mayus = palabra.replace(/[^A-ZÁÉÍÓÚÑ]/g, '').length;
      if (/^(?:CPAP|BIPAP|DICOM|PACS|INVIMA|MRSA)$/.test(palabra)) return palabra;
      return mayus / palabra.replace(/-/g, '').length > 0.7 ? palabra.toLowerCase() : palabra;
    })
    .replace(/\b(\d+)-INCH\b/g, '$1-inch')
    .replace(/\b(?:AND|FOR|WITH|BED|AIR)\b/g, palabra => palabra.toLowerCase())
    .replace(/(?<=\s)(?:De|Del|En|Para|Con|Por|Y|La|El)(?=\s)/g, palabra => palabra.toLowerCase());
}

function limpiarNombre(nombre: string): string {
  return sinGritos(
    nombre
      .replace(/\bRef\.?\s+/i, '')
      .replace(/\(SK[A-Z]-[A-Z]\)/g, '')
      .replace(/\s*\|\s*/g, ', ')
      .replace(/\s+/g, ' ')
      .replace(/[\s.,]+$/, '')
      .trim()
  );
}

const MEDIDA = /\d[\d.,]*\s*[×x*]\s*\d[\d.,]*(?:\s*[×x*]\s*\d[\d.,]*)?\s*(?:mm|cm)\b/i;

/** Solo cifras publicadas y con unidad; se escriben igual en los dos idiomas. */
export function datosDestacados(datos: DatoFicha[], locale: Locale): string[] {
  const en = locale === 'en';
  const salida: string[] = [];
  const pares = datos.map(({ clave, valor }) => {
    const partido =
      /^(?:caracter[ií]stica|par[aá]metro t[eé]cnico \d+|informaci[oó]n t[eé]cnica \d+|[ií]tem \d+)$/i.test(
        clave
      )
        ? /^([^:]{3,40}):\s*(.+)$/.exec(valor)
        : null;
    return partido
      ? { clave: plano(partido[1]!), valor: partido[2]! }
      : { clave: plano(clave), valor };
  });
  const buscar = (clave: RegExp, valor: RegExp) => {
    for (const par of pares) {
      const hallado = clave.test(par.clave) ? valor.exec(par.valor) : null;
      if (hallado) return hallado;
    }
    return null;
  };
  const carga = buscar(
    /^(?:capacidad(?: de (?:peso|carga))?|carga(?: maxima| segura| de trabajo segura)?|peso maximo|load capacity|safe working load)$/,
    /^\D{0,12}(\d[\d.,]*)\s*kg\b/i
  );
  if (carga) salida.push(en ? `${carga[1]} kg capacity` : `carga de ${carga[1]} kg`);
  const pantalla = buscar(
    /^pantalla(?: principal)?$|^display$/,
    /(\d{1,2}(?:[.,]\d)?)\s*(?:"|”|''|pulgadas|inch)/i
  );
  if (pantalla) salida.push(en ? `${pantalla[1]}-inch screen` : `pantalla de ${pantalla[1]}"`);
  const asiento = buscar(/^ancho de asiento$/, /^(\d[\d.,]*)\s*cm\b/i);
  if (asiento) salida.push(en ? `${asiento[1]} cm seat` : `asiento de ${asiento[1]} cm`);
  const medida = buscar(
    /^(?:dimensiones(?: totales| externas)?|tamano(?: total| externo)?(?: \(.*\))?|external size.*|cart dimensions|overall size.*)$/,
    MEDIDA
  );
  if (medida) salida.push(medida[0].replace(/\s*[x*×]\s*/gi, '×'));
  const peso = buscar(/^peso(?: neto)?$/, /^\D{0,8}(\d[\d.,]*)\s*kg\b/i);
  if (peso) salida.push(en ? `weighs ${peso[1]} kg` : `pesa ${peso[1]} kg`);
  return en ? salida.map(dato => dato.replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2')) : salida;
}

const frase = (value: string) => {
  const limpio = value.replace(/[\s,;:.]+$/, '').trim();
  return /[!?]$/.test(limpio) ? limpio : `${limpio}.`;
};

/** «Tablero Espinal SKB2A10» + «tablero espinal con 8 pasadores» → no repite el tipo. */
function unir(nombre: string, trozo: string): string {
  const enNombre = new Set(plano(nombre).split(' '));
  const palabras = trozo.split(' ');
  let i = 0;
  while (i < palabras.length && enNombre.has(plano(palabras[i]!).replace(/[,.]$/, ''))) i++;
  const resto = i > 1 ? palabras.slice(i).join(' ') : '';
  if (!resto) return `${nombre}: ${minuscula(trozo)}`;
  return /^(?:con|para|with|for)\s/i.test(resto)
    ? `${nombre} ${resto}`
    : /:\s/.test(resto)
      ? `${nombre}, ${minuscula(resto)}`
      : /^(?:de|del|en|of|in|y|and|a)\s/i.test(resto)
        ? `${nombre}: ${minuscula(trozo)}`
        : `${nombre}: ${minuscula(resto)}`;
}

const minuscula = (value: string) =>
  /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(value) ? value[0]!.toLowerCase() + value.slice(1) : value;

/** Versiones del texto, de la más completa a la más corta. Nunca cortan una palabra ni una cifra. */
function cuerpos(nombre: string, corta: string, datos: string[], y: 'y' | 'and'): string[] {
  const lista = (n: number) => datos.slice(0, n).join(', ');
  const conDatos = (base: string) => [
    ...[3, 2, 1].filter(n => datos.length >= n).map(n => `${base}: ${lista(n)}`),
    base,
  ];
  const plantilla = CORTE_FIJO.test(corta);
  const util = sinGritos(corta.replace(CORTE_FIJO, '').replace(/\s+/g, ' ').trim()).replace(
    /\.$/,
    ''
  );
  if (plantilla) {
    const uso = /.*\s((?:para|for)\s.+)$/i.exec(util)?.[1];
    const usos = uso ? uso.split(/,\s*|\s+(?:y|and)\s+/) : [];
    const cortos = usos.length > 1 ? [`${usos[0]} ${y} ${usos[1]}`, usos[0]!] : usos;
    return [...cortos.flatMap(u => conDatos(`${nombre} ${u}`)), ...conDatos(nombre)];
  }
  const repetida = !util || plano(nombre).includes(plano(util)) || util === util.toUpperCase();
  if (repetida || (DISENADO.test(util.slice(0, 110)) && /^(?:el|la|los|las|the)\s/i.test(util))) {
    return conDatos(nombre);
  }
  const frases = util.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿])/);
  const trozos: string[] = [];
  for (let i = frases.length; i > 0; i--) trozos.push(frases.slice(0, i).join(' '));
  const comas = frases[0]!.split(/(?<!\d),\s|;\s/);
  for (let i = comas.length - 1; i > 0; i--) {
    const lista = comas.slice(0, i);
    const ultima = lista.at(-1)!;
    // «con aspirado, trapeado» → «con aspirado y trapeado».
    trozos.push(
      i > 1 && /^[a-záéíóúñ]+$/.test(ultima)
        ? `${lista.slice(0, -1).join(', ')} ${y} ${ultima}`
        : lista.join(', ')
    );
  }
  // «diseñado para un uso práctico, …» cortado en la coma deja la frase coja.
  const enteros = trozos.filter(
    t => frases.includes(t) || !/\b(?:diseñad|ideal|designed|perfect)/i.test(t)
  );
  const codigo = nombre
    .split(' ')
    .filter(t => /\d/.test(t) || /^[A-Z]{2,}/.test(t))
    .at(-1);
  const distinta = plano(util).startsWith(plano(nombre)) || (codigo && util.includes(codigo));
  return [...enteros.map(t => (distinta ? t : unir(nombre, t))), ...conDatos(nombre)];
}

/** Una cama de menos de 1,5 m es la medida de otra cosa (embalaje, plataforma). */
function largoDeCama(medida: string): boolean {
  const mm = /cm$/i.test(medida) ? 10 : 1;
  return medida.split('×').some(n => parseFloat(n.replace(',', '.')) * mm >= 1500);
}

export function describirFicha(
  ficha: {
    slug: string;
    nombre: string;
    descripcion_corta: string | null;
    datos?: DatoFicha[];
    referencia?: string | null;
    /** Precio público ya formateado con IVA y plazo. */
    precioFrase?: string;
  },
  locale: Locale
): string {
  const en = locale === 'en';
  const termino = terminoBuscado(ficha.slug, ficha.nombre, locale);
  const lampara = LAMPARA_QUIROFANO.test(plano(`${ficha.nombre} ${ficha.slug}`));
  const mayus = termino ? termino[0]!.toUpperCase() + termino.slice(1) : '';
  const colas = ficha.precioFrase
    ? [
        ...(termino
          ? [`${ficha.precioFrase} ${mayus} ${en ? 'in Colombia' : 'en Colombia'}.`]
          : []),
        ficha.precioFrase,
      ]
    : lampara
      ? [
          en
            ? 'Surgical lights for operating rooms in Colombia: advice from I-ME.'
            : 'Lámparas cielíticas para quirófano en Colombia: asesoría de I-ME.',
          en ? 'Advice from I-ME in Colombia.' : 'Asesoría de I-ME en Colombia.',
        ]
      : [
          ...(termino
            ? [
                en
                  ? `Request a quote for ${termino} in Colombia from I-ME.`
                  : `Cotice ${termino} en Colombia con I-ME.`,
              ]
            : []),
          en ? 'Request a quote from I-ME in Colombia.' : 'Solicite cotización a I-ME en Colombia.',
        ];
  const ref = (
    ficha.referencia ??
    ficha.datos?.find(({ clave }) => /^modelo \/ sku$/i.test(clave))?.valor ??
    ''
  ).trim();
  // Dos repuestos pueden llamarse igual: la referencia los distingue y es lo que se busca.
  const nombreFicha =
    ref &&
    /repuestos/.test(terminoBuscado(ficha.slug, ficha.nombre, 'es') ?? '') &&
    !plano(ficha.nombre).includes(plano(ref))
      ? `${limpiarNombre(ficha.nombre)}, ref. ${ref.toUpperCase()}`
      : limpiarNombre(ficha.nombre);
  const esCama = /^(?:cama|camilla)/.test(ficha.slug);
  const opciones = cuerpos(
    nombreFicha,
    ficha.descripcion_corta ?? '',
    datosDestacados(ficha.datos ?? [], locale).filter(
      dato => !(esCama && /×/.test(dato) && !largoDeCama(dato))
    ),
    en ? 'and' : 'y'
  );
  for (const cola of colas) {
    const elegida = opciones.map(frase).find(o => o.length + 1 + cola.length <= MAX);
    if (elegida) return `${elegida} ${cola}`;
  }
  const cola = colas.at(-1)!;
  const hueco = MAX - cola.length - 2;
  const nombre = limpiarNombre(ficha.nombre);
  const corte = nombre.lastIndexOf(' ', hueco);
  return `${frase(
    nombre
      .slice(0, corte > 0 ? corte : hueco)
      .replace(/\s+(?:de|en|con|para|y|with|for|and|of|in)$/i, '')
  )} ${cola}`;
}
