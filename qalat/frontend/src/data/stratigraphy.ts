export interface StratigraphicUnit {
  ue: string;
  label: string;
  phase: string;
  dating: string;
  material: string;
  relationToNext?: string;
  color: string;
}

export const STRATIGRAPHY_BY_ELEMENT: Record<string, StratigraphicUnit[]> = {
  'GATE-SW': [
    {
      ue: 'UEM-105',
      label: 'Consolidación preventiva y restauración',
      phase: 'Actualidad',
      dating: '2009–2011 (Comunidad de Madrid)',
      material: 'Mortero de cal compatible y protección de coronaciones',
      relationToNext: 'cubre / protege a',
      color: '#64748b',
    },
    {
      ue: 'UEM-104',
      label: 'Reparaciones de asedio y reformas cristianas',
      phase: '1120–1400',
      dating: 'Siglos XII–XIV',
      material: 'Mampostería irregular y parches de ladrillo',
      relationToNext: 'se apoya sobre',
      color: '#a855f7',
    },
    {
      ue: 'UEM-103',
      label: 'Arco de herradura exterior y refuerzo califal',
      phase: '980 (Principal)',
      dating: 'Siglo X (Califato de Córdoba)',
      material: 'Sillares calizos retallados de Complutum + calicanto',
      relationToNext: 'se adosa a',
      color: '#d97706',
    },
    {
      ue: 'UEM-102',
      label: 'Arco de herradura interior y jambas primitivas',
      phase: '850 (Hip.) / 980',
      dating: 'Finales s. IX – inicios s. X (en debate)',
      material: 'Dovelas de caliza y bloques de granito reutilizados',
      relationToNext: 'se apoya sobre',
      color: '#eab308',
    },
    {
      ue: 'UEM-101',
      label: 'Zanja de cimentación y nivelación de arcillas miocenas',
      phase: 'Nivel fundacional',
      dating: 'Previo a s. X',
      material: 'Sustrato geológico mioceno + cascajo',
      color: '#78716c',
    },
  ],
  T5: [
    {
      ue: 'UEM-504',
      label: 'Consolidación arqueológica (López Marcos et al.)',
      phase: 'Actualidad',
      dating: '2009–2011',
      material: 'Mortero de cal hidráulica y drenaje',
      relationToNext: 'protege a',
      color: '#64748b',
    },
    {
      ue: 'UEM-503',
      label: 'Alzado en núcleo de calicanto con tablazones',
      phase: '980 (Principal)',
      dating: 'Siglo X (10 × 12 codos)',
      material: 'Calicanto encofrado con revestimiento de sillares calizos',
      relationToNext: 'se apoya sobre',
      color: '#d97706',
    },
    {
      ue: 'UEM-502',
      label: 'Zócalo de grandes sillares romanos (spolia)',
      phase: '980 (Principal)',
      dating: 'Siglo X (material de Complutum)',
      material: 'Sillares de piedra caliza y esquinales de granito',
      relationToNext: 'corta / asienta en',
      color: '#ca8a04',
    },
    {
      ue: 'UEM-501',
      label: 'Basamento geológico de arcillas y yesos',
      phase: 'Natural',
      dating: 'Mioceno',
      material: 'Arcillas ocres y margas yesíferas',
      color: '#78716c',
    },
  ],
  'ALBARRANA-01': [
    {
      ue: 'UEM-204',
      label: 'Consolidación patrimonial contemporánea',
      phase: 'Actualidad',
      dating: 'Siglos XX–XXI',
      material: 'Rejuntado de cal y estabilización de coronación',
      relationToNext: 'protege a',
      color: '#64748b',
    },
    {
      ue: 'UEM-203',
      label: 'Arranque de puente / arco de coracha',
      phase: '1400',
      dating: 'Finales s. XIV (Pedro Tenorio)',
      material: 'Fábrica de ladrillo mudéjar',
      relationToNext: 'traba con',
      color: '#ea580c',
    },
    {
      ue: 'UEM-202',
      label: 'Cuerpo superior de ladrillo mudéjar (~8 m)',
      phase: '1400',
      dating: 'c. 1377–1399 d. C.',
      material: 'Ladrillo cocido con gruesas llagas de cal y mechinales',
      relationToNext: 'se apoya sobre',
      color: '#c2410c',
    },
    {
      ue: 'UEM-201',
      label: 'Zócalo inferior macizo de mampostería (~4,2 m)',
      phase: '1400',
      dating: 'Finales s. XIV',
      material: 'Mampostería caliza con mortero de cal',
      color: '#78716c',
    },
  ],
  'CISTERN-01': [
    {
      ue: 'UEM-303',
      label: 'Bóveda de cañón y 3 arcos fajones',
      phase: '980 (Principal)',
      dating: 'Siglo X (mantenido hasta s. XV)',
      material: 'Mampostería y rosca de ladrillo/piedra',
      relationToNext: 'cubre a',
      color: '#0284c7',
    },
    {
      ue: 'UEM-302',
      label: 'Revestimiento hidráulico impermeable (almagra)',
      phase: '980 (Principal)',
      dating: 'Siglo X',
      material: 'Mortero hidráulico con óxido de hierro (opus signinum)',
      relationToNext: 'reviste a',
      color: '#0ea5e9',
    },
    {
      ue: 'UEM-301',
      label: 'Fosa excavada de ~30 m² × 7 m de profundidad',
      phase: '980 (Principal)',
      dating: 'Siglo X',
      material: 'Sustrato arcilloso mioceno excavado',
      color: '#78716c',
    },
  ],
};

export function getStratigraphyForElement(id: string, category: string, originPhase: string): StratigraphicUnit[] {
  if (STRATIGRAPHY_BY_ELEMENT[id]) return STRATIGRAPHY_BY_ELEMENT[id];
  if (id === 'T6' || id === 'ARCH-EXT' || id === 'ARCH-INT' || id === 'PASSAGE-SW') {
    return STRATIGRAPHY_BY_ELEMENT['GATE-SW'];
  }
  return [
    {
      ue: `UEM-${id}-03`,
      label: 'Niveles de derrumbe y consolidación actual',
      phase: 'Actualidad',
      dating: 'Siglos XVI–XXI',
      material: 'Erosión superficial y consolidación arqueológica',
      relationToNext: 'cubre a',
      color: '#64748b',
    },
    {
      ue: `UEM-${id}-02`,
      label: `Fábrica estructural principal (${category})`,
      phase: originPhase,
      dating: originPhase === '980' ? 'Siglo X (Califal)' : `Fase ${originPhase}`,
      material: originPhase === '1300' || originPhase === '1400' ? 'Ladrillo mudéjar y mampostería' : 'Sillería caliza y calicanto',
      relationToNext: 'se apoya sobre',
      color: '#d97706',
    },
    {
      ue: `UEM-${id}-01`,
      label: 'Cimentación en sustrato mioceno del cerro',
      phase: 'Nivel fundacional',
      dating: 'Base estratigráfica',
      material: 'Arcillas y yesos miocenos',
      color: '#78716c',
    },
  ];
}
