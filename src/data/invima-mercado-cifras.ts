/**
 * Cifras de importación usadas en las landings INVIMA.
 * Fuente: UN Comtrade, importaciones de Colombia. HS 9018, 9019, 9021 y 9022.
 * No añadir otros datos.
 */
import type { InvimaLandingLocale } from '../i18n/invima-landings-rutas';

export const INVIMA_ORIGEN_2024 = [
  { key: 'us', pct: 28.4 },
  { key: 'cn', pct: 17.8 },
  { key: 'de', pct: 9.0 },
  { key: 'mx', pct: 5.0 },
  { key: 'ie', pct: 3.8 },
  { key: 'cr', pct: 3.4 },
  { key: 'jp', pct: 2.9 },
  { key: 'fr', pct: 2.6 },
  { key: 'kr', pct: 2.4 },
  { key: 'br', pct: 2.4 },
] as const;

export const INVIMA_TOTAL_ANUAL = [
  { year: 2018, value: 815.5 },
  { year: 2019, value: 840.7 },
  { year: 2020, value: 885.6 },
  { year: 2021, value: 979.2 },
  { year: 2022, value: 1053.0 },
  { year: 2023, value: 1069.0 },
  { year: 2024, value: 1096.6 },
] as const;

type PaisKey = (typeof INVIMA_ORIGEN_2024)[number]['key'];

export interface InvimaMercadoCopy {
  sectionTitle: string;
  origenTitle: string;
  totalTitle: string;
  fuente: string;
  paises: Record<PaisKey, string>;
}

const FUENTE = {
  es: 'Fuente: UN Comtrade, importaciones de Colombia, 2024. Suma de las partidas HS 9018, 9019, 9021 y 9022. El país de origen aduanero no siempre coincide con el país del fabricante.',
  en: 'Source: UN Comtrade, imports of Colombia, 2024. Sum of HS headings 9018, 9019, 9021 and 9022. The customs country of origin does not always match the manufacturer’s country.',
  zh: '来源：UN Comtrade，哥伦比亚进口，2024年。HS 9018、9019、9021和9022合计。海关原产国不一定等于制造商所在国。',
  pt: 'Fonte: UN Comtrade, importações da Colômbia, 2024. Soma das posições HS 9018, 9019, 9021 e 9022. O país de origem aduaneiro nem sempre coincide com o país do fabricante.',
  ja: '出典：UN Comtrade、コロンビアの輸入、2024年。HS 9018、9019、9021、9022の合計。通関上の原産国は、メーカーの所在国と一致しないことがあります。',
  de: 'Quelle: UN Comtrade, Einfuhren Kolumbiens, 2024. Summe der HS-Positionen 9018, 9019, 9021 und 9022. Das zollrechtliche Ursprungsland entspricht nicht immer dem Land des Herstellers.',
  ko: '출처: UN Comtrade, 콜롬비아 수입, 2024. HS 9018, 9019, 9021, 9022 합계. 세관 원산지는 제조사 소재국과 항상 일치하지는 않습니다.',
} as const;

export const INVIMA_MERCADO_COPY: Record<InvimaLandingLocale, InvimaMercadoCopy> = {
  es: {
    sectionTitle: 'El mercado colombiano en cifras',
    origenTitle:
      'Importaciones colombianas de dispositivos y equipos médicos por país de origen, 2024 (% del valor; total 1.096,6 millones US$)',
    totalTitle: 'Total importado, 2018–2024 (millones US$)',
    fuente: FUENTE.es,
    paises: {
      us: 'Estados Unidos',
      cn: 'China',
      de: 'Alemania',
      mx: 'México',
      ie: 'Irlanda',
      cr: 'Costa Rica',
      jp: 'Japón',
      fr: 'Francia',
      kr: 'Corea del Sur',
      br: 'Brasil',
    },
  },
  en: {
    sectionTitle: 'The Colombian market in figures',
    origenTitle:
      'Colombian imports of medical devices and equipment by country of origin, 2024 (% of value; total US$1,096.6 million)',
    totalTitle: 'Total imported, 2018–2024 (US$ million)',
    fuente: FUENTE.en,
    paises: {
      us: 'United States',
      cn: 'China',
      de: 'Germany',
      mx: 'Mexico',
      ie: 'Ireland',
      cr: 'Costa Rica',
      jp: 'Japan',
      fr: 'France',
      kr: 'South Korea',
      br: 'Brazil',
    },
  },
  zh: {
    sectionTitle: '哥伦比亚市场数据',
    origenTitle: '2024年哥伦比亚医疗器械与设备进口，按原产国（占金额百分比；总额10.966亿美元）',
    totalTitle: '2018–2024年进口总额（百万美元）',
    fuente: FUENTE.zh,
    paises: {
      us: '美国',
      cn: '中国',
      de: '德国',
      mx: '墨西哥',
      ie: '爱尔兰',
      cr: '哥斯达黎加',
      jp: '日本',
      fr: '法国',
      kr: '韩国',
      br: '巴西',
    },
  },
  pt: {
    sectionTitle: 'O mercado colombiano em números',
    origenTitle:
      'Importações colombianas de dispositivos e equipamentos médicos por país de origem, 2024 (% do valor; total 1.096,6 milhões US$)',
    totalTitle: 'Total importado, 2018–2024 (milhões US$)',
    fuente: FUENTE.pt,
    paises: {
      us: 'Estados Unidos',
      cn: 'China',
      de: 'Alemanha',
      mx: 'México',
      ie: 'Irlanda',
      cr: 'Costa Rica',
      jp: 'Japão',
      fr: 'França',
      kr: 'Coreia do Sul',
      br: 'Brasil',
    },
  },
  ja: {
    sectionTitle: 'コロンビア市場の数値',
    origenTitle:
      '原産国別のコロンビア医療機器・装置の輸入、2024年（金額比。合計10億9,660万米ドル）',
    totalTitle: '輸入総額、2018–2024年（百万米ドル）',
    fuente: FUENTE.ja,
    paises: {
      us: 'アメリカ合衆国',
      cn: '中国',
      de: 'ドイツ',
      mx: 'メキシコ',
      ie: 'アイルランド',
      cr: 'コスタリカ',
      jp: '日本',
      fr: 'フランス',
      kr: '韓国',
      br: 'ブラジル',
    },
  },
  de: {
    sectionTitle: 'Der kolumbianische Markt in Zahlen',
    origenTitle:
      'Kolumbianische Einfuhren von Medizinprodukten und Geräten nach Ursprungsland, 2024 (% des Wertes; Summe 1.096,6 Millionen US$)',
    totalTitle: 'Gesamteinfuhren, 2018–2024 (Millionen US$)',
    fuente: FUENTE.de,
    paises: {
      us: 'Vereinigte Staaten',
      cn: 'China',
      de: 'Deutschland',
      mx: 'Mexiko',
      ie: 'Irland',
      cr: 'Costa Rica',
      jp: 'Japan',
      fr: 'Frankreich',
      kr: 'Südkorea',
      br: 'Brasilien',
    },
  },
  ko: {
    sectionTitle: '콜롬비아 시장 수치',
    origenTitle: '원산지별 콜롬비아 의료기기 및 장비 수입, 2024(금액 비율, 합계 10억 9,660만 US$)',
    totalTitle: '수입 총액, 2018–2024(백만 US$)',
    fuente: FUENTE.ko,
    paises: {
      us: '미국',
      cn: '중국',
      de: '독일',
      mx: '멕시코',
      ie: '아일랜드',
      cr: '코스타리카',
      jp: '일본',
      fr: '프랑스',
      kr: '대한민국',
      br: '브라질',
    },
  },
};

export function formatoCifra(locale: InvimaLandingLocale, value: number, digits = 1): string {
  const fixed = value.toFixed(digits);
  if (locale === 'en' || locale === 'zh' || locale === 'ja' || locale === 'ko') {
    return fixed.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  return fixed.replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
