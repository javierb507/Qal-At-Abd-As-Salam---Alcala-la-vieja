import React from 'react';
import { BookOpen, Compass, GraduationCap, X } from 'lucide-react';
import { PhaseId } from '../types/qalat';

export interface GlossaryEntry {
  term: string;
  origin: string;
  definition: string;
  exampleElementId: string;
  examplePhase: PhaseId;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  openCistern?: boolean;
}

export const GLOSSARY_TERMS: GlossaryEntry[] = [
  {
    term: 'Alcazaba (al-qasaba)',
    origin: 'Árabe andalusí',
    definition: 'Recinto militar fortificado situado en una elevación estratégica para controlar el territorio y albergar a la guarnición y al alcaide.',
    exampleElementId: 'T5',
    examplePhase: '980',
    cameraPosition: [-125, 82, 155],
    cameraTarget: [0, 0, 0],
  },
  {
    term: 'Albacar',
    origin: 'Árabe (al-baqar)',
    definition: 'Espacio amplio y mayoritariamente diáfano dentro de la muralla destinado a refugiar a la población de los arrabales y el ganado en caso de ataque.',
    exampleElementId: 'SILOS-01',
    examplePhase: '980',
    cameraPosition: [-70, 58, 55],
    cameraTarget: [0, 0, -10],
  },
  {
    term: 'Arco de herradura y Alfiz',
    origin: 'Arquitectura califal',
    definition: 'Arco cuya curva sobrepasa el semicírculo (característico de al-Ándalus), frecuentemente enmarcado por una moldura rectangular sobria llamada alfiz.',
    exampleElementId: 'ARCH-EXT',
    examplePhase: '980',
    cameraPosition: [-50, 11, 70],
    cameraTarget: [-35, 3, 48],
  },
  {
    term: 'Calicanto y Sillares reutilizados (spolia)',
    origin: 'Técnica constructiva califal',
    definition: 'Núcleo de mampostería y mortero de cal encofrado con tablazones, revestido exteriormente por grandes sillares calizos y de granito reaprovechados de la Complutum romana.',
    exampleElementId: 'T5',
    examplePhase: '980',
    cameraPosition: [-60, 14, 62],
    cameraTarget: [-44, 5, 44],
  },
  {
    term: 'Aljibe y Arcos fajones',
    origin: 'Ingeniería hidráulica andalusí',
    definition: 'Depósito subterráneo revestido de mortero hidráulico impermeable para recoger agua de lluvia, cubierto por bóveda de cañón reforzada con arcos transversales (fajones).',
    exampleElementId: 'CISTERN-01',
    examplePhase: '980',
    cameraPosition: [16, 12, 8],
    cameraTarget: [4, -4, -14],
    openCistern: true,
  },
  {
    term: 'Adarve y Almenas escalonadas',
    origin: 'Poliorcética medieval',
    definition: 'Camino de ronda en lo alto de la muralla protegido por un parapeto y rematado con almenas escalonadas propias de las fortificaciones califales de la Marca Media.',
    exampleElementId: 'W4',
    examplePhase: '980',
    cameraPosition: [-95, 24, 50],
    cameraTarget: [-58, 6, 25],
  },
  {
    term: 'Torre Albarrana y Coracha',
    origin: 'Árabe (al-barrani = exterior)',
    definition: 'Torre avanzada fuera del recinto principal y conectada a la muralla mediante un puente o muro (coracha) para flanquear el foso y el acceso. En Alcalá la Vieja data del s. XIV (ladrillo mudéjar).',
    exampleElementId: 'ALBARRANA-01',
    examplePhase: '1400',
    cameraPosition: [-62, 40, 128],
    cameraTarget: [-10, 8, 48],
  },
  {
    term: 'Arrabal y Maqbara',
    origin: 'Urbanismo islámico',
    definition: 'Barrios civiles sin fortificar situados en las laderas exteriores de la alcazaba (arrabales) junto a la necrópolis islámica (maqbara) con inhumaciones orientadas hacia La Meca.',
    exampleElementId: 'NECROPOLIS-S',
    examplePhase: '980',
    cameraPosition: [120, 48, 175],
    cameraTarget: [42, -8, 100],
  },
];

interface GlossaryModalProps {
  open: boolean;
  classroomMode: boolean;
  leftPanelOpen: boolean;
  onClose: () => void;
  onToggleClassroomMode: (v: boolean) => void;
  onFocusTerm: (entry: GlossaryEntry) => void;
}

export const GlossaryModal: React.FC<GlossaryModalProps> = ({
  open,
  classroomMode,
  leftPanelOpen,
  onClose,
  onToggleClassroomMode,
  onFocusTerm,
}) => {
  if (!open) return null;

  return (
    <section
      className="routes-panel"
      style={{ left: leftPanelOpen ? 312 : 14, borderColor: 'rgba(168, 85, 247, 0.55)' }}
      aria-label="Glosario interactivo y Modo Aula"
    >
      <div className="audioguide-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <GraduationCap size={16} color="#c084fc" />
          <strong style={{ color: '#e9d5ff' }}>Modo Aula y Glosario 3D</strong>
        </div>
        <button className="btn" style={{ padding: '2px 5px' }} onClick={onClose} title="Cerrar glosario">
          <X size={13} />
        </button>
      </div>

      <label className="toggle-row" style={{ fontSize: 11.5, background: 'rgba(88,28,135,0.28)', padding: '6px 8px', borderRadius: 7 }}>
        <span>Modo Presentación / Aula (interfaz limpia)</span>
        <input
          type="checkbox"
          checked={classroomMode}
          onChange={(e) => onToggleClassroomMode(e.target.checked)}
        />
      </label>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {GLOSSARY_TERMS.map((entry) => (
          <div key={entry.term} className="route-detail-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <strong style={{ fontSize: 12, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 5 }}>
                <BookOpen size={11} color="#c084fc" /> {entry.term}
              </strong>
              <button
                className="btn active"
                style={{ padding: '2px 7px', fontSize: 10 }}
                onClick={() => onFocusTerm(entry)}
              >
                <Compass size={10} /> Ver en 3D
              </button>
            </div>
            <div style={{ fontSize: 10, color: '#c084fc' }}>{entry.origin}</div>
            <div style={{ fontSize: 11, color: '#cbd5e1', lineHeight: 1.42 }}>{entry.definition}</div>
          </div>
        ))}
      </div>
    </section>
  );
};
