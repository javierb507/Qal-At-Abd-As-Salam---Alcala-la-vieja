import { PhaseId, VisualizationMode } from '../types/qalat';
import { localToLatLon } from '../utils/geo';

export interface TourStop {
  id: string;
  audioSlug: string;
  number: number;
  title: string;
  subtitle: string;
  phase: PhaseId;
  targetElementId: string;
  localX: number;
  localZ: number;
  lat: number;
  lon: number;
  triggerRadiusM: number;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  openCisternCutaway?: boolean;
  vizMode?: VisualizationMode;
  showModernCity?: boolean;
  sources: string[];
  narration: string;
}

function makeStop(
  raw: Omit<TourStop, 'lat' | 'lon' | 'triggerRadiusM'> & { triggerRadiusM?: number }
): TourStop {
  const { lat, lon } = localToLatLon(raw.localX, raw.localZ);
  return {
    ...raw,
    lat,
    lon,
    triggerRadiusM: raw.triggerRadiusM ?? 30,
  };
}

export const AUDIO_TOUR_STOPS: TourStop[] = [
  makeStop({
    id: 'STOP-1-FOSO',
    audioSlug: 'stop_1_foso',
    number: 1,
    title: 'El collado sur y el foso defensivo',
    subtitle: 'Aproximación histórica a Qal\'at \'Abd al-Salam (c. 980 d. C.)',
    phase: '980',
    targetElementId: 'DITCH-SW',
    localX: -38,
    localZ: 62,
    cameraPosition: [-76, 26, 118],
    cameraTarget: [-36, 2, 54],
    openCisternCutaway: false,
    vizMode: 'material',
    sources: ['SRC-RAMIREZ-2022', 'SRC-CM-DEC'],
    narration:
      'Bienvenido a Qal\'at \'Abd al-Salam, la fortaleza andalusí conocida hoy como Alcalá la Vieja. Nos encontramos ante el collado suroeste, el único flanco accesible de este cerro rodeado de barrancos naturales y el río Henares. Para aislar la alcazaba, los constructores excavaron un foso seco de unos cinco metros de anchura, cruzado por un puente desmontable de madera batido directamente desde las torres de la puerta.',
  }),
  makeStop({
    id: 'STOP-2-PUERTA',
    audioSlug: 'stop_2_puerta',
    number: 2,
    title: 'Puerta Suroeste, Torres 5 y 6 y arcos de herradura',
    subtitle: 'Modulación en codos andalusíes y sillares de Complutum',
    phase: '980',
    targetElementId: 'GATE-SW',
    localX: -35,
    localZ: 48,
    cameraPosition: [-54, 15, 78],
    cameraTarget: [-35, 4, 48],
    openCisternCutaway: false,
    vizMode: 'material',
    sources: ['SRC-LOPEZ-2013', 'SRC-CM-TOWERS'],
    narration:
      'La puerta principal suroeste es el nodo mejor documentado del yacimiento. Está flanqueada por dos torres asimétricas medidas en codos andalusíes por López Marcos y su equipo: la Torre 5 al oeste mide diez por doce codos, mientras la Torre 6 al este mide ocho por doce. Su fábrica combina un núcleo de calicanto revestido con grandes sillares de piedra caliza y granito reutilizados de la ciudad romana de Complutum, enmarcando un pasillo directo con doble arco de herradura.',
  }),
  makeStop({
    id: 'STOP-3-ALJIBE',
    audioSlug: 'stop_3_aljibe',
    number: 3,
    title: 'El aljibe subterráneo abovedado',
    subtitle: 'Ingeniería hidráulica para resistir asedios (~30 m² · 7 m prof.)',
    phase: '980',
    targetElementId: 'CISTERN-01',
    localX: 4,
    localZ: -14,
    cameraPosition: [16, 12, 8],
    cameraTarget: [4, -4, -14],
    openCisternCutaway: true,
    vizMode: 'material',
    sources: ['SRC-CM-SITE', 'SRC-TORRES-BALBAS-1959'],
    narration:
      'En el corazón de la alcazaba abrimos ahora la sección del gran aljibe subterráneo. Con una superficie aproximada de treinta metros cuadrados y siete metros de profundidad, esta obra de ingeniería andalusí recogía el agua de lluvia para garantizar la supervivencia de la guarnición durante un asedio. Observa su revestimiento hidráulico impermeabilizante y la sólida bóveda de cañón reforzada con tres arcos fajones.',
  }),
  makeStop({
    id: 'STOP-4-EVIDENCIA',
    audioSlug: 'stop_4_evidencia',
    number: 4,
    title: 'Silos, vida en la alcazaba y transparencia científica',
    subtitle: 'Cómo distinguimos restos reales (E1–E2) de hipótesis (E4–E5)',
    phase: '1100',
    targetElementId: 'SILOS-01',
    localX: -28,
    localZ: -8,
    cameraPosition: [-66, 36, 36],
    cameraTarget: [-14, 2, -10],
    openCisternCutaway: false,
    vizMode: 'evidence',
    sources: ['SRC-CM-SITE', 'SRC-CM-DEC'],
    narration:
      'Activamos ahora el modo de clasificación de evidencias arqueológicas. En verde y azul ves los restos medidos y excavados directamente en el terreno, como los silos subterráneos de grano, el aljibe y las cimentaciones de las murallas. En naranja y rojo se distinguen claramente las reconstrucciones comparativas y especulativas, como los cuarteles interiores y los arrabales, para que nunca se confunda una hipótesis con un dato excavado.',
  }),
  makeStop({
    id: 'STOP-5-ALBARRANA',
    audioSlug: 'stop_5_albarrana',
    number: 5,
    title: 'Fase cristiana: Iglesia Mudéjar y Torre Albarrana',
    subtitle: 'Reformas del arzobispo Pedro Tenorio (finales del siglo XIV)',
    phase: '1400',
    targetElementId: 'ALBARRANA-01',
    localX: -14,
    localZ: 62,
    cameraPosition: [-62, 40, 128],
    cameraTarget: [-10, 8, 48],
    openCisternCutaway: false,
    vizMode: 'material',
    sources: ['SRC-CM-SITE', 'SRC-CM-DEC'],
    narration:
      'Avanzamos al año mil cuatrocientos, ya bajo el señorío del Arzobispado de Toledo. A finales del siglo catorce, el arzobispo Pedro Tenorio impulsó una gran reforma en ladrillo mudéjar. Frente a ti se alza la emblemática Torre Albarrana de doce metros de altura, el resto mejor conservado hoy en día, con zócalo macizo de mampostería y cuerpo superior de ladrillo, mientras en el interior del recinto se levanta la iglesia medieval mudéjar.',
  }),
  makeStop({
    id: 'STOP-6-CIUDAD',
    audioSlug: 'stop_6_ciudad',
    number: 6,
    title: 'El asedio de 1118 y el nacimiento de la Alcalá actual',
    subtitle: 'Desde Cerro Malvecino y Los Cerros hacia la vega del Henares',
    phase: '1120',
    targetElementId: 'T3',
    localX: -62,
    localZ: -40,
    cameraPosition: [440, 520, 1180],
    cameraTarget: [-920, -35, 20],
    openCisternCutaway: false,
    vizMode: 'material',
    showModernCity: true,
    sources: ['SRC-RAMIREZ-2022', 'SRC-TORRES-BALBAS-1959'],
    narration:
      'Elevamos la vista sobre todo el valle del Henares. En el año mil ciento dieciocho, las tropas del arzobispo Bernardo de Sedirac sitiaron la fortaleza apoyándose en el cercano Cerro Malvecino. Tras la conquista cristiana, la población abandonó progresivamente este cerro y sus arrabales para trasladarse a la orilla opuesta del río, dando origen al casco histórico actual de Alcalá de Henares en torno a la Catedral Magistral y la Plaza de Cervantes.',
  }),
];
