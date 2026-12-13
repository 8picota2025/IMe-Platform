import { describe, expect, it } from 'vitest';
import { detectarSpam, mensajeRechazo, productosNoListados } from './filtro-solicitudes';

describe('detectarSpam', () => {
  it.each([
    [
      'alta en directorios',
      'Just saw I-ME on Mcp Registry. Most founders mean to submit to the other launch and software directories.',
    ],
    ['listados con garantía', 'We do it for you: 100 live listings guaranteed for $99, one time.'],
    ['backlinks', 'Each one with a backlink to i-me.com.co'],
    ['SEO', 'Ofrecemos servicios de SEO y posicionamiento web para tu empresa'],
    [
      'invitación de proveedor falsa',
      'We are pleased to invite your esteemed company to register as a potential vendor and partner with the Healthcare City project.',
    ],
    ['cuestionario de proveedor', 'Please request the Vendor\nQuestionnaire and EOI documents.'],
    ['afiliado', 'Visite nuestro sitio web oficial: https://www.plataforma.test/aff?ref=ABC123'],
    ['stands', '¿Necesitas un stand, un mueble exhibidor o mobiliario para tu oficina?'],
    ['stands (2)', 'Llevamos 13 años diseñando y produciendo stands para congresos.'],
    ['web', 'We are a web development company offering website redesign services'],
    ['cripto', 'Aprende a invertir en criptomonedas'],
  ])('rechaza %s', (_caso, texto) => {
    expect(detectarSpam(texto)).not.toBeNull();
  });

  it.each([
    [
      'compra con firma y web propia',
      'Solicito su colaboración con la cotización, disponibilidad y ficha técnica del sistema de CPAP de burbujas neonatal.\nVentas | Distribuidora SAS\nwww.distribuidora.test',
    ],
    [
      'servicio con robots',
      'Busco empresas que presten el servicio de limpieza mediante robots autónomos. ¿Ofrecen alquiler? Agradezco costos y condiciones.',
    ],
    [
      'comprador extranjero',
      'We are interested in buying your product in a large quantity. Please send your product details and FOB price.',
    ],
    [
      'hospital que registra proveedores',
      'Queremos inscribirlos como proveedor de la clínica. ¿Pueden enviar RUT, cámara de comercio y portafolio?',
    ],
    [
      'fabricante que necesita INVIMA',
      'We are a manufacturer of syringes looking for a distributor and INVIMA registration in Colombia.',
    ],
    [
      'stand con equipos',
      'Tendremos un stand en el congreso y queremos alquilar un monitor para la demostración.',
    ],
    ['posicionamiento clínico', 'Necesito una mesa para posicionamiento del paciente en cirugía.'],
    ['casino que compra un DEA', 'Somos un casino en Medellín y necesitamos un desfibrilador.'],
    ['precio en dólares', 'We have a budget of $99,000 for two ventilators, guaranteed payment.'],
    ['resumen del asesor', 'Resumen de la conversación con IMEIA:\nPide 3 camas hospitalarias.'],
  ])('admite %s', (_caso, texto) => {
    expect(detectarSpam(texto)).toBeNull();
  });

  it('revisa todos los campos y tolera vacíos', () => {
    expect(detectarSpam('Hola', undefined, null, 'SEO Agency')).toBe('posicionamiento_web');
    expect(detectarSpam()).toBeNull();
  });
});

describe('productosNoListados', () => {
  const activos = new Map([['cama-x1', {}]]);

  it('señala los desconocidos y los que llegan sin identificar', () => {
    expect(
      productosNoListados([{ slug: 'cama-x1' }, { slug: '' }, { slug: 'no-existe' }], activos)
    ).toEqual([{ slug: '' }, { slug: 'no-existe' }]);
    expect(productosNoListados([], activos)).toEqual([]);
  });
});

describe('mensajeRechazo', () => {
  it('nombra hasta tres productos, recortados, en el idioma del formulario', () => {
    const texto = mensajeRechazo('no_listado', 'es', ['A', 'b'.repeat(200), ' ', 'C', 'D']);
    expect(texto).toContain(`: A, ${'b'.repeat(80)}, C.`);
    expect(texto).not.toContain('D.');
    expect(mensajeRechazo('no_listado', 'en')).toContain('our catalog.');
    expect(mensajeRechazo('spam', 'es')).toContain('WhatsApp');
  });
});
