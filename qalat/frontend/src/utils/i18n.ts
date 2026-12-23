import { EvidenceLevel } from '../types/qalat';

export type Lang = 'es' | 'en' | 'ar';

/**
 * Paleta accesible para daltonismo Okabe-Ito (WCAG 2.1 AA) para niveles E1–E5
 */
export const OKABE_ITO_EVIDENCE_COLORS: Record<EvidenceLevel, string> = {
  E1: '#009E73', // Bluish green
  E2: '#0072B2', // Blue
  E3: '#F0E442', // Yellow
  E4: '#E69F00', // Orange
  E5: '#D55E00', // Vermilion
};

export const UI_STRINGS: Record<
  Lang,
  {
    controls: string;
    card: string;
    share: string;
    copied: string;
    searchPlaceholder: string;
    day: string;
    sunset: string;
    night: string;
    mist: string;
    siege1118: string;
    modernCity: string;
    viewSite: string;
    routes: string;
    audioguide: string;
    glossary: string;
    transparencyTitle: string;
    transparencyBody: string;
    tabEvidence: string;
    tabStructures: string;
    tabSources: string;
    tabHarris: string;
    proposeEdit: string;
  }
> = {
  es: {
    controls: 'Controles',
    card: 'Ficha',
    share: 'Compartir',
    copied: 'Copiado',
    searchPlaceholder: 'Buscar (T5, Aljibe, Plaza Cervantes, Catedral...)',
    day: 'Día',
    sunset: 'Atardecer',
    night: 'Noche',
    mist: 'Niebla',
    siege1118: 'Asedio 1118',
    modernCity: 'Ciudad actual',
    viewSite: 'Ver emplazamiento',
    routes: 'Rutas',
    audioguide: 'Audioguía',
    glossary: 'Glosario',
    transparencyTitle: 'Transparencia científica:',
    transparencyBody: 'Ortofoto aérea real (6,8 km) sobre MDT esquemático IGN y plantas provisionales pendientes de CAD.',
    tabEvidence: 'Evidencia',
    tabStructures: 'Estructuras',
    tabSources: 'Fuentes',
    tabHarris: 'Harris',
    proposeEdit: 'Proponer edición',
  },
  en: {
    controls: 'Controls',
    card: 'Inspector',
    share: 'Share',
    copied: 'Copied',
    searchPlaceholder: 'Search (T5, Cistern, Plaza Cervantes, Cathedral...)',
    day: 'Day',
    sunset: 'Sunset',
    night: 'Night',
    mist: 'Mist',
    siege1118: '1118 Siege',
    modernCity: 'Modern City',
    viewSite: 'Site Context',
    routes: 'Routes',
    audioguide: 'Audioguide',
    glossary: 'Glossary',
    transparencyTitle: 'Scientific Transparency:',
    transparencyBody: 'Real aerial imagery (6.8 km) over schematic IGN control-point DEM & provisional footprints pending CAD.',
    tabEvidence: 'Evidence',
    tabStructures: 'Structures',
    tabSources: 'Sources',
    tabHarris: 'Harris',
    proposeEdit: 'Propose Edit',
  },
  ar: {
    controls: 'التحكم',
    card: 'البطاقة',
    share: 'مشاركة',
    copied: 'تم النسخ',
    searchPlaceholder: 'بحث (البرج 5، الصهريج، القلعة...)',
    day: 'نهار',
    sunset: 'غروب',
    night: 'ليل',
    mist: 'ضباب',
    siege1118: 'حصار 1118',
    modernCity: 'المدينة الحالية',
    viewSite: 'الموقع العام',
    routes: 'المسارات',
    audioguide: 'الدليل الصوتي',
    glossary: 'المعجم',
    transparencyTitle: 'الشفافية العلمية:',
    transparencyBody: 'صور جوية حقيقية على نموذج ارتفاع تخطيطي ومخططات أثرية أولية قيد التوثيق الرقمي.',
    tabEvidence: 'الأدلة',
    tabStructures: 'المباني',
    tabSources: 'المصادر',
    tabHarris: 'الطبقات',
    proposeEdit: 'اقتراح تعديل',
  },
};
