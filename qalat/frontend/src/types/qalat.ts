export type EvidenceLevel = 'E1' | 'E2' | 'E3' | 'E4' | 'E5';

export type PhaseId = '850_hyp' | '980' | '1100' | '1120' | '1300' | '1400' | 'present';

export type CameraMode = 'orbit' | 'first_person' | 'drone';

export type VisualizationMode = 'material' | 'evidence';

export type TerrainMode = 'present' | 'medieval_hypothetical';

export type HypothesisPreset =
  | 'caliphal_standard'
  | 'emiral_9th_century'
  | 'open_albacar'
  | 'built_garrison';

export interface ArchitecturalElement {
  id: string;
  name: string;
  category:
    | 'tower'
    | 'wall'
    | 'entrance'
    | 'arch'
    | 'cistern'
    | 'silos'
    | 'ditch'
    | 'internal'
    | 'albarrana'
    | 'church'
    | 'settlement'
    | 'necropolis';
  origin_phase: PhaseId;
  active_phases: PhaseId[];
  evidence_level: EvidenceLevel;
  geometry_source: string;
  is_placeholder_geometry: boolean;
  position: {
    utm_x: number;
    utm_y: number;
    utm_z: number;
    local_x: number;
    local_y: number;
    local_z: number;
    rotation_deg: number;
  };
  dimensions: {
    width_m: number;
    depth_m: number;
    preserved_height_m: number;
    reconstructed_height_m: number;
    height_uncertainty_m: number;
  };
  construction_material: string;
  bibliographic_reference: string[];
  archaeological_evidence: string;
  alternative_interpretations: string[];
  uncertainty_range: {
    horizontal_m: number;
    vertical_m: number;
    chronological_years: string;
    confidence_notes: string;
  };
  parametric_spec: Record<string, unknown>;
}

export interface HistoricalPhase {
  id: PhaseId;
  year: number;
  label: string;
  period: string;
  is_primary: boolean;
  is_alternative_hypothesis: boolean;
  confidence: string;
  summary: string;
  dominant_materials: string[];
  key_events: string[];
}

export interface BibliographicSource {
  id: string;
  title: string;
  author: string;
  year?: number;
  journal?: string;
  volume?: string;
  pages?: string;
  publisher?: string;
  doi?: string;
  isbn?: string;
  type: string;
  url?: string;
  local_file?: string;
  status: string;
  key_contributions: string[];
}

export interface TerrainLandmark {
  id: string;
  name: string;
  utm_x: number;
  utm_y: number;
  elevation_m: number;
  local_x: number;
  local_z: number;
  source: string;
}

export interface MeasurePoint {
  x: number;
  y: number;
  z: number;
}

export interface ReconstructionParams {
  wallHeightDelta: number;
  towerHeightDelta: number;
  merlonStyle: 'flat_parapet' | 'caliphal_merlons';
  showUncertaintyEnvelope: boolean;
}

export const EVIDENCE_META: Record<
  EvidenceLevel,
  { label: string; color: string; isSpeculative: boolean; description: string }
> = {
  E1: {
    label: 'Restos existentes medidos',
    color: '#2ecc71',
    isSpeculative: false,
    description: 'Estructuras arqueológicas en pie o consolidadas directamente medibles en el yacimiento.',
  },
  E2: {
    label: 'Excavado y documentado',
    color: '#3498db',
    isSpeculative: false,
    description: 'Estructuras confirmadas mediante excavación arqueológica y planimetría publicada.',
  },
  E3: {
    label: 'Documentación histórica / iconográfica',
    color: '#f1c40f',
    isSpeculative: false,
    description: 'Elementos atestiguados en crónicas árabes o castellanas y fuentes documentales.',
  },
  E4: {
    label: 'Reconstrucción comparativa',
    color: '#e67e22',
    isSpeculative: true,
    description: 'Morfología inferida a partir de paralelos califales contemporáneos de la Marca Media.',
  },
  E5: {
    label: 'Reconstrucción especulativa',
    color: '#e74c3c',
    isSpeculative: true,
    description: 'Compleción hipotética donde no existe evidencia arqueológica directa.',
  },
};

export const CATEGORY_LABELS: Record<ArchitecturalElement['category'], string> = {
  tower: 'Torre defensiva',
  wall: 'Lienzo de muralla',
  entrance: 'Acceso / Puerta',
  arch: 'Arco de herradura',
  cistern: 'Aljibe subterráneo',
  silos: 'Silos de almacenamiento',
  ditch: 'Foso defensivo',
  internal: 'Estructura interna',
  albarrana: 'Torre albarrana',
  church: 'Iglesia medieval',
  settlement: 'Arrabal extramuros',
  necropolis: 'Necrópolis',
};

export const SITE_ORIGIN_UTM = {
  x: 471419.0,
  y: 4481435.0,
  z: 644.0,
};

export function localToUtm(localX: number, localY: number, localZ: number) {
  return {
    utmX: SITE_ORIGIN_UTM.x + localX,
    utmY: SITE_ORIGIN_UTM.y - localZ,
    elevation: SITE_ORIGIN_UTM.z + localY,
  };
}
