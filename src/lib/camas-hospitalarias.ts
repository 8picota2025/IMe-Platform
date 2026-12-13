/**
 * Camas hospitalarias eléctricas del catálogo (slug real). Sin precios escritos a mano.
 */
export const MIN_CAMAS_LANDING = 3;

export function esCamaHospitalariaElectrica(slug: string): boolean {
  return slug.includes('cama-hospitalaria-electrica');
}

export const FAQ_CAMAS = {
  es: [
    {
      q: '¿Las camas eléctricas del catálogo tienen precio publicado?',
      a: 'Solo si la ficha lo muestra. Si la ficha no trae precio, la referencia está bajo cotización.',
    },
    {
      q: '¿Esta página dice qué cama comprar para un paciente?',
      a: 'No. Lista las camas eléctricas publicadas para comparar en una cotización institucional. No indica un tratamiento.',
    },
    {
      q: '¿Dónde está la guía de compra?',
      a: 'En la guía para elegir una cama hospitalaria eléctrica. El listado de toda la familia, incluidas otras piezas de mobiliario, está en la página de mobiliario.',
    },
  ],
  en: [
    {
      q: 'Do the electric beds in the catalog show a price?',
      a: 'Only when the sheet shows one. If the sheet has no price, the reference is on quotation.',
    },
    {
      q: 'Does this page say which bed to buy for a patient?',
      a: 'No. It lists the published electric beds so an institution can compare them in a quote. It does not recommend a treatment.',
    },
    {
      q: 'Where is the buying guide?',
      a: 'On the guide to choosing an electric hospital bed. The rest of the furniture family is on the furniture page.',
    },
  ],
} as const;
