import type { InvimaLandingLocale } from '../i18n/invima-landings-rutas';

export interface InvimaLandingFotoAlts {
  hero: string;
  heroMovil: string;
  expediente: string;
  documentacion: string;
}

export const INVIMA_LANDING_FOTO_ALTS: Record<InvimaLandingLocale, InvimaLandingFotoAlts> = {
  es: {
    hero: 'Sala de diagnóstico por imagen con equipo de resonancia, en tonos claros',
    heroMovil: 'Equipo de resonancia en una sala clínica de tonos claros',
    expediente: 'Carpeta abierta con documentos y gafas sobre una mesa de madera',
    documentacion: 'Banco de trabajo con equipos de monitorización y hojas de revisión',
  },
  en: {
    hero: 'Bright diagnostic imaging room with an MRI scanner',
    heroMovil: 'MRI scanner in a bright clinical room',
    expediente: 'Open binder with papers and glasses on a wooden desk',
    documentacion: 'Workbench with monitoring equipment and review sheets',
  },
  zh: {
    hero: '浅色调的影像诊断室，内有磁共振设备',
    heroMovil: '浅色临床诊室内的磁共振设备',
    expediente: '木桌上打开的文件夹，内有文件和眼镜',
    documentacion: '放有监护设备和审核单据的工作台',
  },
  pt: {
    hero: 'Sala de diagnóstico por imagem com equipamento de ressonância, em tons claros',
    heroMovil: 'Equipamento de ressonância em uma sala clínica de tons claros',
    expediente: 'Pasta aberta com documentos e óculos sobre uma mesa de madeira',
    documentacion: 'Bancada com equipamentos de monitorização e folhas de revisão',
  },
  ja: {
    hero: '明るい色調の画像診断室とMRI装置',
    heroMovil: '明るい臨床室にあるMRI装置',
    expediente: '木の机の上に開いたバインダー、書類、眼鏡',
    documentacion: 'モニター機器と確認書類がある作業台',
  },
  de: {
    hero: 'Heller Raum für bildgebende Diagnostik mit einem MRT-Gerät',
    heroMovil: 'MRT-Gerät in einem hellen klinischen Raum',
    expediente: 'Geöffneter Ordner mit Unterlagen und Brille auf einem Holztisch',
    documentacion: 'Werkbank mit Überwachungsgeräten und Prüfblättern',
  },
  ko: {
    hero: '밝은 톤의 영상 진단실과 MRI 장비',
    heroMovil: '밝은 임상실의 MRI 장비',
    expediente: '나무 책상 위에 펼친 바인더, 서류, 안경',
    documentacion: '모니터링 장비와 검토 서류가 있는 작업대',
  },
};
