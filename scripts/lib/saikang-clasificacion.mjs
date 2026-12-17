/**
 * Clasificación de tipo Saikang.
 * «tabletop» contiene el texto «tablet»: una búsqueda sin límite de palabra
 * convierte un esterilizador de mesa en «Carro informático clínico» y el
 * enriquecedor le aplica después el párrafo de carro clínico.
 */

export function fuenteEsEsterilizador(source) {
  return /esteriliz|sterilizer|autoclave/i.test(String(source ?? ''));
}

/**
 * @param {string} source nombre ES + EN, ya en minúsculas o no
 * @returns {string | null} tipo visible, o null si esta fuente no lo decide
 */
export function tipoSaikangPorFuente(source) {
  const text = String(source ?? '').toLowerCase();
  if (/tabletop\s+sterilizer|esterilizador de mesa/.test(text)) return 'Esterilizador de mesa';
  if (/sterilizer|autoclave|esteriliz/.test(text)) return 'Esterilizador de vapor';
  if (/computer|laptop|workstation|information.*cart/.test(text) || /\btablet\b/.test(text)) {
    return 'Carro informático clínico';
  }
  return null;
}

/** Quita el perfil de carro cuando la fuente ya es un esterilizador. */
export function patronesSinCarroSiEsterilizador(source, patternSources) {
  if (!fuenteEsEsterilizador(source)) return patternSources;
  return patternSources.filter(pattern => !/\bcarro\b|trolley|\bcart\b/i.test(pattern));
}
