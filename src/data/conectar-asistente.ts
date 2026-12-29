/**
 * Textos de la página que explica cómo conectar un asistente de IA al MCP público
 * (`mcp-cliente`). `conectar-asistente.test.ts` comprueba que la URL y las herramientas
 * coinciden con el servidor, con `llms.txt` y con `public/ia/server-card.json`.
 */
import type { ClientToolName } from '../lib/mcp-cliente-core';

export const MCP_PUBLICO_URL = 'https://nnfbucwiasuggyfoyydo.supabase.co/functions/v1/mcp-cliente';

export const CONECTAR_ASISTENTE_PATH = {
  es: '/es/conectar-asistente-ia/',
  en: '/en/connect-ai-assistant/',
} as const;

interface HerramientaPublica {
  nombre: ClientToolName;
  es: string;
  en: string;
  registro: boolean;
}

export const HERRAMIENTAS_PUBLICAS: HerramientaPublica[] = [
  {
    nombre: 'v1_client_list_catalog',
    es: 'Recorrer el catálogo activo, también por familia.',
    en: 'Browse the active catalog, optionally by family.',
    registro: false,
  },
  {
    nombre: 'v1_client_search_catalog',
    es: 'Buscar equipos por nombre, referencia o uso.',
    en: 'Search equipment by name, reference or use.',
    registro: false,
  },
  {
    nombre: 'v1_client_register_client',
    es: 'Registrar sus datos de contacto, con su autorización.',
    en: 'Register your contact details, with your consent.',
    registro: false,
  },
  {
    nombre: 'v1_client_get_product_sheet',
    es: 'Obtener un enlace temporal a la ficha técnica en PDF, si el producto la tiene.',
    en: 'Get a temporary link to the PDF datasheet, when the product has one.',
    registro: true,
  },
  {
    nombre: 'v1_client_request_quote',
    es: 'Pedir una cotización de uno o varios productos.',
    en: 'Request a quote for one or more products.',
    registro: true,
  },
  {
    nombre: 'v1_client_request_contact',
    es: 'Pedir que el equipo comercial se ponga en contacto con usted.',
    en: 'Ask the sales team to contact you.',
    registro: true,
  },
];

export const CONECTAR_ASISTENTE = {
  es: {
    title: 'Conecte su asistente de IA al catálogo',
    description:
      'Conecte Claude, ChatGPT u otro asistente con MCP al catálogo de I-ME para buscar equipos biomédicos, ver fichas técnicas y pedir cotización.',
    inicio: 'Inicio',
    h1: 'Conecte su asistente de IA al catálogo de I-ME',
    intro:
      'I-ME tiene un servidor MCP público. Con él, un asistente de IA puede buscar en el catálogo y enviar solicitudes de cotización en su nombre. No necesita clave ni cuenta para conectarlo.',
    urlTitulo: 'Dirección del servidor',
    urlNota:
      'Es una dirección para asistentes, no una página web: si la abre en el navegador, muestra un error. Transporte: HTTP (Streamable HTTP). Autenticación: ninguna.',
    pasosTitulo: 'Cómo conectarlo',
    pasos: [
      {
        nombre: 'Claude (planes individuales)',
        texto:
          'Abra Personalizar → Conectores, pulse «Añadir» y elija «Añadir conector personalizado». Pegue la dirección y continúe.',
      },
      {
        nombre: 'Claude (Team y Enterprise)',
        texto:
          'Un propietario lo añade en Configuración de la organización → Conectores → Añadir → Personalizado → Web.',
      },
      {
        nombre: 'ChatGPT (web)',
        texto:
          'En Plugins, pulse el botón «+» y elija añadir un servidor MCP personalizado. Pegue la dirección y seleccione «Sin autenticación». La opción puede depender de su plan.',
      },
      {
        nombre: 'Otros asistentes',
        texto:
          'Sirve cualquiera que admita servidores MCP remotos por HTTP. La conexión debe salir del servidor del asistente: las peticiones hechas desde una página web se rechazan.',
      },
    ],
    codigoTitulo: 'Claude Code',
    notaMenus: 'Los nombres de los menús pueden cambiar con cada versión del asistente.',
    lecturaNota:
      'Un asistente que solo lee páginas web no puede usar el servidor aunque encuentre esta página. Hay que añadirlo como conector.',
    herramientasTitulo: 'Qué puede hacer el asistente',
    colHerramienta: 'Herramienta',
    colUso: 'Para qué sirve',
    colRegistro: 'Requiere registro',
    si: 'Sí',
    no: 'No',
    limitesTitulo: 'Qué no puede hacer',
    limites: [
      'Hacer pedidos ni pagos. Para comprar un producto con precio publicado, use su página en la web.',
      'Comprometer precios o plazos. El precio en firme es el de la cotización formal de I-ME.',
      'Ver información interna de I-ME ni datos de otros clientes.',
      'Dar diagnósticos o consejos clínicos.',
    ],
    apiTitulo: 'Para programas y automatizaciones',
    apiTexto:
      'El catálogo completo también está en archivos JSON, en español e inglés. No necesitan clave ni registro y solo sirven para leer. Se actualizan cada vez que se publica la web.',
    apiProductos: 'Todos los productos',
    apiFamilias: 'Familias',
    apiSpec: 'Especificación OpenAPI',
    apiNota:
      'Si el precio aparece como «null», el producto se cotiza. Para no descargar el archivo sin cambios, envíe la cabecera If-None-Match con el último ETag recibido.',
    botsTitulo: 'Para bots personales y corporativos',
    botsTexto:
      'Un asistente personal o corporativo puede consultar el catálogo y las familias con la API JSON de solo lectura. También puede usar el servidor MCP público para buscar equipos y, si usted lo autoriza, pedir una cotización. La API JSON no recibe cotizaciones, pedidos ni pagos. La documentación regulatoria INVIMA de la referencia se confirma en la cotización.',
    whatsapp: 'Hablar por WhatsApp +57 313 724 7353',
    datosTitulo: 'Sus datos',
    datos:
      'Para descargar fichas o pedir una cotización, el asistente registra su nombre, correo, empresa y teléfono. Solo debe hacerlo después de que usted acepte la',
    privacidad: 'política de privacidad',
    privacidadHref: '/es/legal/privacidad/',
    contacto: 'Prefiero hablar con una persona',
    contactoHref: '/es/contacto/',
  },
  en: {
    title: 'Connect your AI assistant to the catalog',
    description:
      'Connect Claude, ChatGPT or another MCP assistant to the I-ME catalog to search medical equipment, get datasheets and request a quote in Colombia.',
    inicio: 'Home',
    h1: 'Connect your AI assistant to the I-ME catalog',
    intro:
      'I-ME runs a public MCP server. It lets an AI assistant search the catalog and send quote requests on your behalf. You do not need a key or an account to connect it.',
    urlTitulo: 'Server address',
    urlNota:
      'This address is for assistants, not a web page: opening it in a browser shows an error. Transport: HTTP (Streamable HTTP). Authentication: none.',
    pasosTitulo: 'How to connect it',
    pasos: [
      {
        nombre: 'Claude (individual plans)',
        texto:
          'Open Customize → Connectors, select “Add” and choose “Add custom connector”. Paste the address and continue.',
      },
      {
        nombre: 'Claude (Team and Enterprise)',
        texto: 'An owner adds it under Organization settings → Connectors → Add → Custom → Web.',
      },
      {
        nombre: 'ChatGPT (web)',
        texto:
          'In Plugins, select the “+” button and choose to add a custom MCP server. Paste the address and select “No authentication”. Availability may depend on your plan.',
      },
      {
        nombre: 'Other assistants',
        texto:
          'Any assistant that supports remote MCP servers over HTTP will work. The connection must come from the assistant’s server: requests made from a web page are rejected.',
      },
    ],
    codigoTitulo: 'Claude Code',
    notaMenus: 'Menu names may change between assistant versions.',
    lecturaNota:
      'An assistant that only reads web pages cannot use the server, even if it finds this page. It has to be added as a connector.',
    herramientasTitulo: 'What the assistant can do',
    colHerramienta: 'Tool',
    colUso: 'What it does',
    colRegistro: 'Registration required',
    si: 'Yes',
    no: 'No',
    limitesTitulo: 'What it cannot do',
    limites: [
      'Place orders or take payments. To buy a product with a published price, use its page on this site.',
      'Commit to prices or delivery dates. The firm price is the one in I-ME’s formal quote.',
      'See I-ME internal information or other customers’ data.',
      'Give diagnoses or clinical advice.',
    ],
    apiTitulo: 'For programs and automations',
    apiTexto:
      'The full catalog is also available as JSON files, in Spanish and English. They need no key or registration and are read-only. They are updated each time the website is published.',
    apiProductos: 'All products',
    apiFamilias: 'Families',
    apiSpec: 'OpenAPI specification',
    apiNota:
      'A price of “null” means the product needs a quote. To avoid downloading an unchanged file, send the If-None-Match header with the last ETag you received.',
    botsTitulo: 'For personal and corporate bots',
    botsTexto:
      'A personal or corporate assistant can query the catalog and families through the read-only JSON API. It can also use the public MCP server to search equipment and, if you authorize it, request a quote. The JSON API does not take quotes, orders or payments. INVIMA regulatory documentation for the reference is confirmed in the quote.',
    whatsapp: 'Talk on WhatsApp +57 313 724 7353',
    datosTitulo: 'Your data',
    datos:
      'To download datasheets or request a quote, the assistant registers your name, email, company and phone. It should only do so after you accept the',
    privacidad: 'privacy policy',
    privacidadHref: '/en/legal/privacy/',
    contacto: 'I would rather talk to a person',
    contactoHref: '/en/contact/',
  },
} as const;
