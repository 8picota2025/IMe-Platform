import { describe, expect, it } from 'vitest';
import { formatMoneda } from './format';
import {
  buildProductJsonLd,
  buildProductoPageTitle,
  buildProductoSeo,
  resolverSeoFicha,
  truncateMetaDescription,
  buildServiciosSeo,
  buildServiciosFaqItems,
  buildServiciosJsonLd,
  buildOrganizationJsonLd,
  ensureSingleOrganizationJsonLd,
  ORGANIZATION_ID,
  PRODUCT_TITLE_MAX,
  resolveRobotsContent,
} from './seo';

describe('buildOrganizationJsonLd', () => {
  it('evita promesas regulatorias o de cobertura sin evidencia por referencia', () => {
    const description = String(buildOrganizationJsonLd().description);
    expect(description).not.toMatch(/15 años|32 departamentos|certificados \(INVIMA, CE, FDA\)/i);
    expect(description).toMatch(/se confirma por referencia/i);
    expect(description).toMatch(/distribuidor e importador/i);
    expect(description).toMatch(/Medellín/);
    expect(description).toMatch(/hospitales, clínicas, IPS, laboratorios y consultorios/);
    const knows = buildOrganizationJsonLd().knowsAbout as string[];
    expect(knows).toEqual(
      expect.arrayContaining([
        'Imagenología',
        'Esterilización hospitalaria',
        'Equipos de quirófano',
        'Repuestos de equipos biomédicos',
        'Robots de recepción y servicio',
        'Registro sanitario INVIMA para fabricantes',
      ])
    );
    expect(JSON.stringify(buildOrganizationJsonLd())).not.toContain('MerchantReturnPolicy');
  });

  it('usa el WhatsApp Business oficial +57 313 724 7353', () => {
    const org = buildOrganizationJsonLd();
    const contact = (org.contactPoint as Array<{ telephone?: string }>)[0];
    expect(contact?.telephone).toBe('+57-313-724-7353');
    expect(org.sameAs).toEqual([
      'https://wa.me/573137247353',
      'https://www.instagram.com/imebiomed/',
      'https://x.com/IMEbiomed',
      'https://www.linkedin.com/company/ime-international-medical-enterprise/',
      'https://www.youtube.com/@IMEbiomed',
      'https://www.facebook.com/profile.php?id=61592213295039',
      'https://www.wikidata.org/wiki/Q143297189',
    ]);
    expect(org.sameAs).toContain('https://www.wikidata.org/wiki/Q143297189');
    expect(org.sameAs).not.toContain('https://www.facebook.com/imebiomed');
    expect(JSON.stringify(org)).not.toContain('310-333-2607');
    expect(JSON.stringify(org)).not.toContain('TollFree');
  });

  it('publica razón social, NIT y matrícula sin alterar sameAs ni alternateName', () => {
    const org = buildOrganizationJsonLd();
    expect(org.legalName).toBe('International Medical Enterprise IME S.A.S.');
    expect(org.email).toBe('info@i-me.com.co');
    expect(org.telephone).toBe('+57-313-724-7353');
    expect(org.foundingDate).toBe('2024-09-18');
    expect(org.identifier).toEqual([
      {
        '@type': 'PropertyValue',
        propertyID: 'NIT',
        value: '901871720-1',
      },
      {
        '@type': 'PropertyValue',
        propertyID: 'Matrícula mercantil',
        value: '277293 – Cámara de Comercio Aburrá Sur',
      },
    ]);
    const address = org.address as { streetAddress: string; addressLocality: string };
    expect(address.streetAddress).toBe('CR 43 A 1 50');
    expect(address.addressLocality).toBe('Medellín');
    const locations = org.location as Array<{
      name: string;
      address: { streetAddress: string; addressLocality: string };
    }>;
    expect(locations.map(place => place.name)).toEqual([
      'Sede operativa',
      'Domicilio registrado (Cámara de Comercio Aburrá Sur)',
    ]);
    expect(locations[0]?.address.streetAddress).toBe('CR 43 A 1 50');
    expect(locations[1]?.address).toMatchObject({
      streetAddress: 'Calle 28 Sur 29 83',
      addressLocality: 'Envigado',
    });
    const contacts = org.contactPoint as Array<{
      telephone?: string;
      email?: string;
      contactType?: string;
      areaServed?: string;
      availableLanguage?: string[];
    }>;
    expect(contacts.map(point => point.contactType)).toEqual(['sales', 'customer service']);
    for (const point of contacts) {
      expect(point.telephone).toBe('+57-313-724-7353');
      expect(point.email).toBe('info@i-me.com.co');
      expect(point.areaServed).toBe('CO');
      expect(point.availableLanguage).toEqual(['es', 'en']);
    }
    const phones = JSON.stringify(org).match(/\+57[-\s]?\d[\d\s-]{8,}/g) ?? [];
    expect(new Set(phones.map(phone => phone.replace(/[-\s]/g, '')))).toEqual(
      new Set(['+573137247353'])
    );
    expect(org.alternateName).toEqual([
      'I-ME',
      'I-ME Biomedical',
      'IME',
      'I ME',
      'i-me.com',
      'i-me.com.co',
      'i.me.com',
    ]);
    expect(org.openingHours).toBeUndefined();
  });

  it('deja un solo nodo de organización aunque la página ya lo traiga', () => {
    const page = ensureSingleOrganizationJsonLd(
      JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          buildOrganizationJsonLd(12),
          {
            '@type': 'Article',
            headline: 'Guía',
            author: { '@id': ORGANIZATION_ID },
            publisher: { '@id': ORGANIZATION_ID },
          },
        ],
      })
    );
    const graph = JSON.parse(page) as { '@graph': Array<Record<string, unknown>> };
    const defining = graph['@graph'].filter(
      node => node['@id'] === ORGANIZATION_ID && node['@type'] != null
    );
    expect(defining).toHaveLength(1);
    expect(defining[0]?.legalName).toBe('International Medical Enterprise IME S.A.S.');
    const catalog = defining[0]?.hasOfferCatalog as { numberOfItems?: number };
    expect(catalog.numberOfItems).toBe(12);
    expect(page).not.toContain('""');
    expect(page).not.toContain(':null');
  });
});

describe('buildProductJsonLd', () => {
  const producto = {
    nombre: 'Monitor de Paciente Biolight M12',
    descripcion_corta: 'Monitor de paciente compacto.',
    imagen_principal: '/assets/productos/monitor-paciente.jpg',
    slug: 'eq-monitor-de-paciente-m12-biolight',
    precio: 12500000,
    moneda: 'COP',
  };

  function expectProductJsonLd(
    ...args: Parameters<typeof buildProductJsonLd>
  ): Record<string, unknown> {
    const jsonLd = buildProductJsonLd(...args);
    expect(jsonLd).not.toBeNull();
    return jsonLd as Record<string, unknown>;
  }

  it('usa la marca del fabricante cuando esta presente', () => {
    const jsonLd = expectProductJsonLd(producto, 'es', 'Monitores', 'Biolight');
    expect((jsonLd.brand as { name: string }).name).toBe('Biolight');
  });

  it('omite marca y fabricante cuando el catálogo no los trae', () => {
    const jsonLd = expectProductJsonLd(producto, 'es', 'Monitores', null);
    expect(jsonLd.brand).toBeUndefined();
    expect(jsonLd.manufacturer).toBeUndefined();
  });

  it('publica Product con ficha técnica y sin tipo de dispositivo ni reseñas', () => {
    const plain = expectProductJsonLd(producto, 'es', 'Monitores', 'Biolight');
    expect(plain['@type']).toBe('Product');
    expect(plain['@id']).toBe(
      'https://i-me.com.co/es/productos/eq-monitor-de-paciente-m12-biolight/#product'
    );
    expect(plain.inLanguage).toBe('es-CO');
    expect(plain.aggregateRating).toBeUndefined();
    expect(plain.review).toBeUndefined();
    expect(plain.gtin).toBeUndefined();
    const withCert = expectProductJsonLd(producto, 'es', 'Monitores', 'Biolight', {
      certificaciones: ['CE'],
      familiaSlug: 'monitores',
      especificaciones: [{ clave: 'Pantalla', valor: '12 pulgadas' }],
    });
    expect(withCert['@type']).toBe('Product');
    expect(withCert.additionalType).toContain('/es/familias/monitores/');
    expect(withCert.additionalProperty).toEqual([
      { '@type': 'PropertyValue', name: 'Pantalla', value: '12 pulgadas' },
    ]);
    expect(JSON.stringify(withCert)).not.toContain('INVIMA');
  });

  it('incluye precio y moneda cuando el producto los tiene visibles', () => {
    const jsonLd = expectProductJsonLd(producto, 'es', 'Monitores', 'Biolight');
    expect((jsonLd.offers as { price: number }).price).toBe(12500000);
    expect((jsonLd.offers as { priceCurrency: string }).priceCurrency).toBe('COP');
  });

  it('usa COP cuando la moneda no contiene un código ISO de tres letras', () => {
    const jsonLd = expectProductJsonLd({ ...producto, moneda: 'COP$' }, 'es');
    expect((jsonLd.offers as { priceCurrency: string }).priceCurrency).toBe('COP');
  });

  it('conserva una moneda ISO configurada', () => {
    const jsonLd = expectProductJsonLd({ ...producto, moneda: 'USD' }, 'en');
    expect((jsonLd.offers as { priceCurrency: string }).priceCurrency).toBe('USD');
  });

  it.each([0, null, undefined, NaN, 'invalido' as unknown as number])(
    'sin precio público emite Product y omite Offer: %s',
    precio => {
      const jsonLd = buildProductJsonLd(
        {
          ...producto,
          precio,
          nombre: 'Lámpara Cielítica LED-X36',
          slug: 'lampara-cielitica-ref-led-x36-ilumitec',
        },
        'es'
      );
      expect(jsonLd).not.toBeNull();
      expect(jsonLd?.['@type']).toBe('Product');
      expect(jsonLd?.offers).toBeUndefined();
      expect(JSON.stringify(jsonLd)).not.toMatch(/"price"/);
    }
  );

  it('Offer con precio incluye IVA y disponibilidad solo si la ficha documenta stock', () => {
    const jsonLd = expectProductJsonLd(
      { ...producto, disponible: true, stock: 4 },
      'es',
      'Monitores',
      'Biolight'
    );
    const offers = jsonLd.offers as Record<string, unknown>;
    expect(offers.priceValidUntil).toBeUndefined();
    expect(offers.itemCondition).toBeUndefined();
    expect(offers.availability).toBe('https://schema.org/InStock');
    expect(offers.priceCurrency).toBe('COP');
    expect(offers.valueAddedTaxIncluded).toBe(true);
    expect(offers.seller).toEqual({ '@id': 'https://i-me.com.co/#organization' });
    expect(offers.hasMerchantReturnPolicy).toBeUndefined();
    expect(offers.shippingDetails).toBeUndefined();
  });

  it('no marca InStock si disponible no viene como booleano', () => {
    const jsonLd = expectProductJsonLd(producto, 'es');
    expect((jsonLd.offers as { availability?: string }).availability).toBeUndefined();
  });

  it('marca agotado solo cuando disponible es false', () => {
    const jsonLd = expectProductJsonLd({ ...producto, disponible: false }, 'es');
    expect((jsonLd.offers as { availability: string }).availability).toBe(
      'https://schema.org/OutOfStock'
    );
  });

  it('no añade reviews ni aggregateRating sin datos reales', () => {
    const jsonLd = expectProductJsonLd(producto, 'es');
    expect(jsonLd.review).toBeUndefined();
    expect(jsonLd.aggregateRating).toBeUndefined();
  });

  it('incluye SKU únicamente cuando existe en datos de producto', () => {
    const jsonLd = expectProductJsonLd({ ...producto, sku: 'M12-BIOLIGHT' }, 'es');
    expect(jsonLd.sku).toBe('M12-BIOLIGHT');
  });

  it('ficha Zuowei sin venta emite Product y omite Offer y el sello no verificado', () => {
    const jsonLd = buildProductJsonLd(
      {
        ...producto,
        precio: null,
        disponible: false,
        sku: 'ZW568',
        slug: 'exoesqueleto-rehabilitacion-marcha-zuowei-zw568',
        nombre: 'Exoesqueleto de asistencia de marcha Zuowei ZW568',
      },
      'es',
      'Robots',
      'Zuowei',
      { certificaciones: ['INVIMA en trámite'] }
    );
    expect(jsonLd).not.toBeNull();
    expect(jsonLd?.['@type']).toBe('Product');
    expect(jsonLd?.offers).toBeUndefined();
    expect(JSON.stringify(jsonLd)).not.toMatch(/invima/i);
  });

  it('sin precio emite Product y omite Offer en las fichas de catálogo', () => {
    const muestras = [
      {
        slug: 'lampara-cielitica-ref-led-x36-ilumitec',
        nombre: 'Lámpara Cielítica LED-X36',
        familia: 'anestesia',
      },
      {
        slug: 'monitor-de-paciente-ref-m12-biolight',
        nombre: 'Monitor de paciente Biolight M12',
        familia: 'monitores',
      },
      {
        slug: 'detector-plano-inalambrico-ref-tcq-iii-angell',
        nombre: 'Detector Plano Inalámbrico TCQ-III',
        familia: 'radiologia',
      },
      {
        slug: 'analizador-hematologico-automatico-mindray-ref-bc-30s-mindray',
        nombre: 'Analizador hematológico automático Mindray BC-30s',
        familia: 'diagnostico-clinico-basico',
      },
    ];
    for (const muestra of muestras) {
      const jsonLd = buildProductJsonLd(
        { ...producto, precio: null, slug: muestra.slug, nombre: muestra.nombre, sku: null },
        'es',
        'Catálogo',
        'I-ME',
        { familiaSlug: muestra.familia }
      );
      expect(jsonLd?.['@type']).toBe('Product');
      expect(jsonLd?.offers).toBeUndefined();
    }
    for (const familiaSlug of ['radiologia', 'esterilizacion-control-infecciones', 'robots']) {
      const jsonLd = buildProductJsonLd(
        { ...producto, precio: null, sku: familiaSlug === 'robots' ? 'PADBOT-P2' : null },
        'es',
        'Imagen',
        'Angell',
        { familiaSlug, model: 'ALC-280' }
      );
      expect(jsonLd?.['@type']).toBe('Product');
      expect(jsonLd?.offers).toBeUndefined();
      expect(jsonLd?.mpn).toBe('ALC-280');
    }
  });
});

describe('buildProductoPageTitle', () => {
  it('añade categoría sin declarar certificación no verificada', () => {
    const title = buildProductoPageTitle('Bomba IP-200', 'es', 'Soluciones IV', null);
    expect(title).toContain('Bomba IP-200');
    expect(title).toContain('I-ME');
    expect(title).toMatch(/Soluciones IV/i);
    expect(title).not.toContain('INVIMA');
  });

  it('no duplica categoría si ya está en el nombre', () => {
    const title = buildProductoPageTitle(
      'Monitor Multiparamétrico UCI Avanzado',
      'es',
      'Monitores',
      null,
      'monitores multiparamétricos UCI'
    );
    expect(title.endsWith('| I-ME')).toBe(true);
    expect(title).not.toMatch(/Monitores INVIMA/i);
  });

  it('no duplica marca I-ME al final del nombre', () => {
    const title = buildProductoPageTitle('Ecógrafo Portátil | I-ME', 'es', 'Ultrasonido', null);
    expect(title.match(/I-ME/g)?.length).toBe(1);
  });

  it('mantiene títulos hermanos distintos con misma categoría', () => {
    const a = buildProductoPageTitle('Bomba SK-EM211', 'es', 'Terapia de Infusión', 'Saikang');
    const b = buildProductoPageTitle('Bomba SK-EM215', 'es', 'Terapia de Infusión', 'Saikang');
    expect(a).not.toBe(b);
    expect(a).toContain('SK-EM211');
    expect(b).toContain('SK-EM215');
  });

  it('trunca nombres muy largos cerca del presupuesto', () => {
    const long =
      'Ventilador Cuidado Intensivo Adulto Pediátrico Modelo Ref. T75 Air Liquide Medical Systems';
    const title = buildProductoPageTitle(long, 'es', 'Ventiladores', 'Air Liquide');
    expect(title.endsWith('| I-ME')).toBe(true);
    expect(title.length).toBeLessThanOrEqual(PRODUCT_TITLE_MAX + 12);
  });

  it('mantiene la referencia cuando el nombre no cabe con la categoría', () => {
    // GSC 2026-09-16: 36 PDP compartían "Carro clínico Ref. | Mobiliario hospitalario e | I-ME".
    const a = buildProductoPageTitle(
      'Cama hospitalaria Ref. SK-A2 Saikang',
      'es',
      'Mobiliario hospitalario e insumos',
      'Saikang'
    );
    const b = buildProductoPageTitle(
      'Cama hospitalaria Ref. SK-A3 Saikang',
      'es',
      'Mobiliario hospitalario e insumos',
      'Saikang'
    );
    expect(a).toContain('SK-A2');
    expect(b).toContain('SK-A3');
    expect(a).not.toBe(b);
  });

  it('no deja "Ref." ni conjunción colgante en el título', () => {
    const title = buildProductoPageTitle(
      'Carro clínico Ref. SKB041-10 Saikang',
      'es',
      'Mobiliario hospitalario e insumos',
      'Saikang'
    );
    expect(title).not.toMatch(/Ref\.\s*\|/i);
    expect(title).not.toMatch(/\s(e|y|de|con)\s*\|/i);
  });

  it('conserva el código de modelo aunque el nombre exceda el máximo duro', () => {
    const title = buildProductoPageTitle(
      'Sistema de Radiografía Digital Dinámica Multipropósito UC-ARM DTP580 Series Fanghua',
      'es',
      'Radiología',
      'Fanghua'
    );
    expect(title).toContain('DTP580');
    expect(title.endsWith('| I-ME')).toBe(true);
  });

  it('no deja preposición colgante al truncar', () => {
    const title = buildProductoPageTitle(
      'Desfibrilador Bifásico con Monitor',
      'es',
      'Cardiología / reanimación',
      null
    );
    expect(title).not.toMatch(/\scon\s*\|/i);
    expect(title).toMatch(/Cardiología \| I-ME|Desfibrilador/);
    expect(title).not.toContain('Cardiología /');
  });
});

describe('buildProductoSeo', () => {
  it('usa keyword editorial en title/description cuando existe', () => {
    const seo = buildProductoSeo(
      {
        nombre: 'Bomba de Infusión IP-200',
        descripcion_corta: 'Bomba volumétrica para terapia IV hospitalaria.',
        imagen_principal: null,
        slug: 'bomba-de-infusion-ref-ip-200-advanced',
        seo_keywords: ['bombas infusión hospitalarias', 'terapia IV UCI'],
      },
      'es',
      'Soluciones IV',
      null
    );
    expect(seo.title).toContain('I-ME');
    expect(seo.description.toLowerCase()).toContain('bombas');
    expect(seo.canonical).toContain('/es/productos/bomba-de-infusion-ref-ip-200-advanced');
  });

  it('no mete «quote» ni «cotización» en el title', () => {
    const seo = buildProductoSeo(
      {
        nombre: 'Biolight S12 patient monitor',
        descripcion_corta: 'Biolight S12 patient monitor with a 12.1-inch display.',
        imagen_principal: null,
        slug: 'monitor-de-paciente-ref-s12-biolight',
        seo_keywords: ['biolight s12 patient monitor', 'biolight', 'quote', 'hospital equipment'],
      },
      'en',
      'Patient monitors',
      'Biolight'
    );
    expect(seo.title.toLowerCase()).not.toContain('quote');
    expect(seo.title).not.toContain('hospital equipment');
  });

  it('cae a categoría como intent si no hay seo_keywords', () => {
    const seo = buildProductoSeo(
      {
        nombre: 'Autoclave Horizontal 5075',
        descripcion_corta: 'Esterilización a vapor para CSSD.',
        imagen_principal: null,
        slug: 'autoclave-horizontal-ref-5075-tuttnauer',
        seo_keywords: [],
      },
      'es',
      'Esterilización',
      null
    );
    expect(seo.description.toLowerCase()).toContain('esterilización');
    expect(seo.title).toMatch(/Esterilización/);
  });

  it('muestra la cifra publicada y descarta un title que dice precio sin número', () => {
    const precio = 339150;
    const seo = buildProductoSeo(
      {
        nombre: 'Silla De Ruedas Estándar Con Rin Estrella KP',
        descripcion_corta: 'Silla de ruedas plegable Konfort Plus.',
        imagen_principal: null,
        slug: 'silla-de-ruedas-estandar-con-rin-estrella-kp-ref-kbe-9000d',
        precio,
        moneda: 'COP',
        referencia: 'KBE-9000D',
      },
      'es',
      'Movilidad',
      'Konfort Plus'
    );
    const cifra = formatMoneda(precio, 'COP', 'es');
    expect(cifra).toBeTruthy();
    expect(seo.title).toContain('KBE-9000D');
    expect(seo.title.toLowerCase()).toContain('silla');
    expect(seo.title).toContain(cifra!);
    expect(seo.title.length).toBeLessThanOrEqual(60);
    expect(seo.description).toContain(cifra!);
    expect(seo.description).toContain('IVA 19% incluido');
    expect(seo.description).toContain('Entrega en menos de 10 días hábiles');
    expect(seo.description.toLowerCase()).toContain('silla');
    expect(seo.description.length).toBeLessThanOrEqual(155);
    const resuelto = resolverSeoFicha(
      seo,
      {
        title: 'KBE-9000D silla en Colombia | precio | I-ME',
        description: 'Cotice por WhatsApp. Sin precio publicado en la ficha.',
      },
      cifra
    );
    expect(resuelto.title).toBe(seo.title);
    expect(resuelto.description).toContain(cifra!);
  });

  it('una descripción larga conserva el nombre junto al precio publicado', () => {
    const larga =
      'El Bastón Plegable con Empuñadura en T Konfort Plus está diseñado para ofrecer un apoyo seguro y estable a las personas con movilidad reducida.';
    const seo = buildProductoSeo(
      {
        nombre: 'Baston Plegable Con Empuñadura En T Color Negro Konfort Plus',
        descripcion_corta: larga,
        imagen_principal: null,
        slug: 'baston-plegable-kp4',
        precio: 30940,
        moneda: 'COP',
        referencia: 'KP4-76085-20',
      },
      'es'
    );
    expect(seo.description.toLowerCase()).toContain('bast');
    expect(seo.description).not.toMatch(/\ben\./i);
    expect(seo.description).toContain('IVA 19% incluido');
    expect(seo.description.length).toBeLessThanOrEqual(155);
  });

  it('un repuesto con precio no promete entrega en 10 días', () => {
    const seo = buildProductoSeo(
      {
        nombre: 'Repuesto de cable ECG',
        descripcion_corta: 'Cable de paciente.',
        imagen_principal: null,
        slug: 'repuesto-cable-ecg',
        precio: 50000,
        moneda: 'COP',
        referencia: 'C-1',
      },
      'es'
    );
    expect(seo.description).toContain('sujeto a disponibilidad tras el pedido');
    expect(seo.description).not.toContain('10 días hábiles');
  });

  it('no corta «3 funciones» en el title ni en la meta de la cama KPC-BD02', () => {
    const precio = 4211214;
    const cifra = formatMoneda(precio, 'COP', 'es');
    const seo = buildProductoSeo(
      {
        nombre: 'Cama Eléctrica 3 funciones',
        descripcion_corta:
          'La cama eléctrica de 3 funciones está diseñada para ofrecer comodidad al paciente y facilitar las labores de cuidado.',
        imagen_principal: null,
        slug: 'cama-electrica-3-funciones-ref-kpc-bd02',
        precio,
        moneda: 'COP',
        referencia: 'KPC-BD02',
        seo_keywords: ['cama hospitalaria eléctrica'],
      },
      'es',
      'Mobiliario hospitalario',
      'Konfort Plus'
    );
    expect(cifra).toBeTruthy();
    expect(seo.title).toContain('3 funciones');
    expect(seo.title).toContain('KPC-BD02');
    expect(seo.title).toContain(cifra!);
    expect(seo.title.length).toBeLessThanOrEqual(60);
    expect(seo.description).toMatch(/3 funciones/i);
    expect(seo.description).toContain(cifra!);
    expect(seo.description).toContain('IVA 19% incluido');
    expect(`${seo.title} ${seo.description}`).not.toMatch(
      /\bcotice\b|sin precio|sin cifra inventada/i
    );
  });
});

describe('descripciones hermanas', () => {
  const base = {
    descripcion_corta:
      'La Faja Abdominal Konfort Plus está diseñada para brindar soporte y mejorar la postura.',
    imagen_principal: null,
  };

  it('distingue productos que comparten la misma descripcion_corta', () => {
    const a = buildProductoSeo(
      { ...base, nombre: 'Faja Abdominal De 30 cm Talla S/M', slug: 'faja-30-sm' },
      'es',
      'Ortopedia',
      'Konfort Plus'
    );
    const b = buildProductoSeo(
      { ...base, nombre: 'Faja Abdominal De 30 cm Talla L/XL', slug: 'faja-30-lxl' },
      'es',
      'Ortopedia',
      'Konfort Plus'
    );
    expect(a.description).not.toBe(b.description);
    expect(a.description).toContain('S/M');
    expect(b.description).toContain('L/XL');
  });

  it('no antepone el nombre cuando la descripción ya lo distingue', () => {
    const seo = buildProductoSeo(
      {
        nombre: 'Monitor de Paciente P22 Biolight',
        descripcion_corta: 'El monitor P22 Biolight ofrece monitoreo multiparamétrico continuo.',
        imagen_principal: null,
        slug: 'monitor-p22',
      },
      'es',
      'Monitorización',
      'Biolight'
    );
    expect(seo.description.startsWith('El monitor P22')).toBe(true);
  });
});

describe('buildProductoPageTitle · títulos muy cortos', () => {
  it('añade la marca del fabricante cuando el título completo queda por debajo de 30 caracteres', () => {
    expect(buildProductoPageTitle('Cama Manual K3k', 'es', undefined, 'Saikang')).toBe(
      'Cama Manual K3k Saikang | I-ME'
    );
    expect(buildProductoPageTitle('Autoclave T-Max 6', 'es', undefined, 'Tuttnauer')).toBe(
      'Autoclave T-Max 6 Tuttnauer | I-ME'
    );
  });

  it('no repite la marca si el nombre ya la incluye', () => {
    expect(buildProductoPageTitle('Cama Saikang K3k', 'es', undefined, 'Saikang')).toBe(
      'Cama Saikang K3k | I-ME'
    );
  });

  it('no toca los títulos que ya tienen longitud suficiente', () => {
    const title = buildProductoPageTitle(
      'Monitor de paciente Ref. SK-EM005',
      'es',
      undefined,
      'Saikang'
    );
    expect(title).toBe('Monitor de paciente Ref. SK-EM005 | I-ME');
  });

  it('sin marca conserva el comportamiento anterior', () => {
    expect(buildProductoPageTitle('Cama Manual K3k', 'es')).toBe('Cama Manual K3k | I-ME');
  });
});

describe('resolveRobotsContent', () => {
  it('por defecto la página se indexa', () => {
    expect(resolveRobotsContent(false, false)).toBe('index, follow, max-image-preview:large');
    expect(resolveRobotsContent(undefined, false)).toBe('index, follow, max-image-preview:large');
  });

  it('una página que pide noindex lo conserva', () => {
    expect(resolveRobotsContent(true, false)).toBe('noindex, nofollow');
  });

  it('un build de vista previa (PUBLIC_NOINDEX=1) no indexa nada aunque la página lo permita', () => {
    expect(resolveRobotsContent(false, true)).toBe('noindex, nofollow');
    expect(resolveRobotsContent(undefined, true)).toBe('noindex, nofollow');
    expect(resolveRobotsContent(true, true, true)).toBe('noindex, nofollow');
  });

  it('la paginación N>1 es noindex, follow', () => {
    expect(resolveRobotsContent(true, false, true)).toBe('noindex, follow');
  });
});

describe('truncateMetaDescription', () => {
  it('recorta en el último espacio y no añade elipsis', () => {
    const head = 'palabra '.repeat(14);
    const value = `${head}${'Z'.repeat(50)} fin`;
    const out = truncateMetaDescription(value, 155);
    expect(out.length).toBeLessThanOrEqual(155);
    expect(out.endsWith('palabra')).toBe(true);
    expect(out).not.toContain('Z');
    expect(out).not.toMatch(/…|\.\.\./);
  });

  it('deja intacto un texto que ya cabe', () => {
    expect(truncateMetaDescription('Cotice por WhatsApp.')).toBe('Cotice por WhatsApp.');
  });
});

describe('buildServiciosSeo', () => {
  it('no afirma registro INVIMA ni ingenieros certificados', () => {
    for (const locale of ['es', 'en'] as const) {
      const seo = buildServiciosSeo(locale);
      const faq = buildServiciosFaqItems(locale)
        .map(item => `${item.q} ${item.a}`)
        .join(' ');
      const json = JSON.stringify(buildServiciosJsonLd(locale));
      const blob = `${seo.description} ${faq} ${json}`;
      expect(seo.description.length).toBeLessThanOrEqual(155);
      expect(blob).not.toMatch(/registro INVIMA|INVIMA-registered|ingenieros certificados/i);
      expect(blob.toLowerCase()).not.toContain('certified engineers');
    }
    expect(buildServiciosSeo('es').description.toLowerCase()).toContain('calibración incluida');
    expect(buildServiciosSeo('en').description.toLowerCase()).toContain('calibration included');
    expect(buildServiciosSeo('es').description).not.toMatch(/venta,\s*calibración/i);
    expect(buildServiciosSeo('en').title.toLowerCase()).toContain('renewal');
    expect(buildServiciosSeo('en').title.toLowerCase()).toContain('health sector');
    expect(buildServiciosSeo('en').title.toLowerCase()).toContain('services');
  });
});

describe('buildProductoSeo · meta description sin cortes a mitad de palabra', () => {
  // Regresión: la meta salía como "…movilidad co. silla de ruedas…" y "Konfort Plu.".
  const source =
    'La Silla de Ruedas Estándar con Rin Estrella KP está diseñada para ofrecer movilidad confiable, confort y resistencia para uso diario en hogares y clínicas de Colombia.';

  it('la parte inicial de la descripción termina en una palabra completa', () => {
    const seo = buildProductoSeo(
      {
        nombre: 'Silla De Ruedas Estándar Con Rin Estrella KP',
        descripcion_corta: source,
        imagen_principal: null,
        slug: 'silla-de-ruedas-estandar-con-rin-estrella-kp-ref-kbe-9000',
        seo_keywords: ['silla de ruedas estándar KP'],
      },
      'es',
      'Sillas de ruedas',
      'Konfort Plus'
    );
    // Cada palabra del texto existe entera en la ficha o en la frase final.
    const conocidas = new Set(
      `${source} Cotice sillas de ruedas en Colombia con I-ME`.toLowerCase().match(/[\p{L}-]+/gu)
    );
    const palabras = seo.description.toLowerCase().match(/[\p{L}-]+/gu) ?? [];
    expect(palabras.filter(palabra => !conocidas.has(palabra))).toEqual([]);
    expect(seo.description).toMatch(/^Silla de Ruedas Estándar con Rin Estrella KP\. /);
  });

  it('orienta la meta a cotización sin poner precio ni la palabra quote en el title', () => {
    const seo = buildProductoSeo(
      {
        nombre: 'Detector plano inalámbrico Ref. TCQ-III Angell',
        descripcion_corta: 'Detector plano inalámbrico para radiografía digital.',
        imagen_principal: null,
        slug: 'detector-plano-inalambrico-ref-tcq-iii-angell',
        seo_keywords: ['flat panel detector'],
      },
      'en',
      'Imaging',
      'Angell'
    );
    expect(seo.description.toLowerCase()).toContain('request a quote');
    expect(seo.description.length).toBeLessThanOrEqual(155);
    expect(seo.title.toLowerCase()).not.toContain('quote');
    expect(seo.title).toContain('TCQ-III');
  });
});
