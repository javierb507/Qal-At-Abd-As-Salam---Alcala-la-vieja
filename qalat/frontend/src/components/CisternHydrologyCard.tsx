import React from 'react';
import { Droplets, ShieldAlert, X } from 'lucide-react';

interface CisternHydrologyCardProps {
  visible: boolean;
  waterLevelM: number;
  garrisonSize: number;
  leftPanelOpen: boolean;
  onWaterLevelChange: (m: number) => void;
  onGarrisonSizeChange: (n: number) => void;
  onClose: () => void;
}

/**
 * Simulador hidrológico del Aljibe subterráneo (Issue #9)
 * Dimensiones documentadas: ~30 m² (5,0 m × 6,2 m) × ~7 m de profundidad (altura útil máx. ~6,2 m).
 */
export const CisternHydrologyCard: React.FC<CisternHydrologyCardProps> = ({
  visible,
  waterLevelM,
  garrisonSize,
  leftPanelOpen,
  onWaterLevelChange,
  onGarrisonSizeChange,
  onClose,
}) => {
  if (!visible) return null;

  const areaM2 = 5.0 * 6.2; // 31 m²
  const volumeM3 = areaM2 * waterLevelM;
  const liters = Math.round(volumeM3 * 1000);
  const dailyConsumptionL = garrisonSize * 3.5; // 3.5 L/persona/día (ración de asedio)
  const siegeDays = Math.floor(liters / Math.max(1, dailyConsumptionL));
  // Pluviometría media corredor del Henares (~420 mm/año) sobre ~520 m² de captación hipotética (E4)
  const annualCatchmentM3 = Math.round(0.42 * 520 * 0.78);

  return (
    <div
      className="elevation-profile-card"
      style={{ left: leftPanelOpen ? 312 : 14, borderColor: 'rgba(14, 165, 233, 0.65)', width: 348 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ color: '#38bdf8', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
          <Droplets size={14} /> Simulación Hidrológica del Aljibe
        </strong>
        <button className="btn" style={{ padding: '2px 4px' }} onClick={onClose} title="Cerrar sección del aljibe">
          <X size={12} />
        </button>
      </div>

      <div className="slider-row">
        <label>
          <span>Nivel de agua en el aljibe</span>
          <strong>{waterLevelM.toFixed(1)} m ({volumeM3.toFixed(0)} m³)</strong>
        </label>
        <input
          type="range"
          min={0.2}
          max={6.2}
          step={0.2}
          value={waterLevelM}
          onChange={(e) => onWaterLevelChange(parseFloat(e.target.value))}
        />
      </div>

      <div className="slider-row">
        <label>
          <span>Guarnición sitiada (hipotética)</span>
          <strong>{garrisonSize} personas</strong>
        </label>
        <input
          type="range"
          min={20}
          max={300}
          step={10}
          value={garrisonSize}
          onChange={(e) => onGarrisonSizeChange(parseInt(e.target.value, 10))}
        />
      </div>

      <div
        style={{
          background: 'rgba(14, 116, 144, 0.25)',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          borderRadius: 7,
          padding: '6px 8px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6,
          fontSize: 11,
        }}
      >
        <div>
          <div style={{ fontSize: 9.5, color: '#94a3b8' }}>VOLUMEN ALMACENADO</div>
          <strong style={{ color: '#e0f2fe' }}>{liters.toLocaleString('es-ES')} L</strong>
        </div>
        <div>
          <div style={{ fontSize: 9.5, color: '#94a3b8' }}>AUTONOMÍA EN ASEDIO</div>
          <strong style={{ color: '#fde68a' }}>
            <ShieldAlert size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />
            ~{siegeDays} días
          </strong>
        </div>
      </div>

      <div style={{ fontSize: 10, color: '#94a3b8', lineHeight: 1.4 }}>
        Planta ~31 m² × 7 m prof. (E1). Captación pluvial anual estimada (420 mm/año en Henares, E4):{' '}
        <strong>~{annualCatchmentM3} m³/año</strong>.
      </div>
    </div>
  );
};
