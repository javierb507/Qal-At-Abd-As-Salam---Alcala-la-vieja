import React from 'react';
import { HistoricalPhase, PhaseId } from '../types/qalat';

interface TimelineBarProps {
  phases: HistoricalPhase[];
  activePhase: PhaseId;
  onSelectPhase: (id: PhaseId) => void;
}

export const TimelineBar: React.FC<TimelineBarProps> = ({
  phases,
  activePhase,
  onSelectPhase,
}) => {
  const current = phases.find((p) => p.id === activePhase);

  return (
    <footer className="timeline-bar">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ fontSize: 11, color: '#e2e8f0' }}>
          <strong>{current?.period}</strong> —{' '}
          <span style={{ color: '#94a3b8' }}>{current?.summary}</span>
        </div>
        {current?.is_alternative_hypothesis && (
          <span
            style={{
              background: 'rgba(180, 83, 9, 0.35)',
              border: '1px solid #f59e0b',
              color: '#fde68a',
              borderRadius: 6,
              padding: '2px 7px',
              fontSize: 10,
              whiteSpace: 'nowrap',
              fontWeight: 700,
            }}
          >
            HIPÓTESIS NO CONFIRMADA
          </span>
        )}
      </div>
      <div className="timeline-phases">
        {phases.map((ph) => (
          <button
            key={ph.id}
            className={`phase-btn ${ph.id === activePhase ? 'active' : ''} ${
              ph.is_alternative_hypothesis ? 'hyp' : ''
            }`}
            onClick={() => onSelectPhase(ph.id)}
          >
            <div className="phase-year">
              <span>{ph.id === 'present' ? 'Actualidad' : `${ph.year} d. C.`}</span>
              {ph.is_primary && (
                <span style={{ fontSize: 9, color: '#fbbf24' }}>PRINCIPAL</span>
              )}
              {ph.is_alternative_hypothesis && (
                <span style={{ fontSize: 9, color: '#f87171' }}>HIP.</span>
              )}
            </div>
            <div className="phase-sub">{ph.label}</div>
          </button>
        ))}
      </div>
    </footer>
  );
};
