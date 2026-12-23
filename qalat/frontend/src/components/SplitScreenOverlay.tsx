import React from 'react';
import { Columns, X } from 'lucide-react';
import { HistoricalPhase, PhaseId } from '../types/qalat';

interface SplitScreenOverlayProps {
  active: boolean;
  splitPercent: number;
  leftPhase: PhaseId;
  rightPhase: PhaseId;
  phases: HistoricalPhase[];
  onSplitChange: (pct: number) => void;
  onLeftPhaseChange: (p: PhaseId) => void;
  onRightPhaseChange: (p: PhaseId) => void;
  onClose: () => void;
}

/**
 * Controles y cortinilla deslizante del Comparador Visual Split-Screen (Issue #5)
 */
export const SplitScreenOverlay: React.FC<SplitScreenOverlayProps> = ({
  active,
  splitPercent,
  leftPhase,
  rightPhase,
  phases,
  onSplitChange,
  onLeftPhaseChange,
  onRightPhaseChange,
  onClose,
}) => {
  if (!active) return null;

  return (
    <>
      {/* Línea divisoria vertical */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${splitPercent}%`,
          width: 3,
          background: '#f59e0b',
          boxShadow: '0 0 12px rgba(245,158,11,0.85)',
          zIndex: 15,
          pointerEvents: 'none',
        }}
      />

      {/* Barra flotante superior del comparador Split-Screen */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 21, 32, 0.94)',
          border: '1px solid rgba(245, 158, 11, 0.6)',
          borderRadius: 10,
          padding: '6px 10px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          zIndex: 22,
          backdropFilter: 'blur(10px)',
          boxShadow: '0 6px 20px rgba(0,0,0,0.45)',
        }}
      >
        <Columns size={14} color="#fbbf24" />
        <span style={{ fontSize: 11, fontWeight: 700, color: '#fde68a' }}>Izq:</span>
        <select
          value={leftPhase}
          onChange={(e) => onLeftPhaseChange(e.target.value as PhaseId)}
          style={{ background: '#1e293b', color: '#f8fafc', border: '1px solid #475569', borderRadius: 5, padding: '2px 5px', fontSize: 11 }}
        >
          {phases.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>

        <input
          type="range"
          min={10}
          max={90}
          value={splitPercent}
          onChange={(e) => onSplitChange(parseInt(e.target.value, 10))}
          style={{ width: 110, accentColor: '#f59e0b' }}
          title="Deslizar cortinilla comparativa"
        />

        <span style={{ fontSize: 11, fontWeight: 700, color: '#7dd3fc' }}>Der:</span>
        <select
          value={rightPhase}
          onChange={(e) => onRightPhaseChange(e.target.value as PhaseId)}
          style={{ background: '#1e293b', color: '#f8fafc', border: '1px solid #475569', borderRadius: 5, padding: '2px 5px', fontSize: 11 }}
        >
          {phases.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>

        <button className="btn" style={{ padding: '2px 5px' }} onClick={onClose} title="Cerrar comparador Split-Screen">
          <X size={13} />
        </button>
      </div>
    </>
  );
};
