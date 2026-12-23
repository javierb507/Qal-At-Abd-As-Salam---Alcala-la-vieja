import React, { useMemo } from 'react';
import { Mountain, X } from 'lucide-react';
import { MeasurePoint, SITE_ORIGIN_UTM, TerrainMode } from '../types/qalat';
import { getTerrainHeight } from '../utils/terrain';

interface ElevationProfileCardProps {
  points: MeasurePoint[];
  terrainMode: TerrainMode;
  leftPanelOpen: boolean;
  onClose: () => void;
}

/**
 * Gráfica SVG interactiva de perfil topográfico (Issue #16)
 * Muestrea 64 cotas reales entre los dos puntos medidos con la regla 3D.
 */
export const ElevationProfileCard: React.FC<ElevationProfileCardProps> = ({
  points,
  terrainMode,
  leftPanelOpen,
  onClose,
}) => {
  const profile = useMemo(() => {
    if (points.length < 2) return null;
    const [p1, p2] = points;
    const totalDist = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    if (totalDist < 0.5) return null;

    const samples = 64;
    const data: { dist: number; elev: number }[] = [];
    let minE = Infinity;
    let maxE = -Infinity;
    let maxSlopePct = 0;

    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = p1.x + (p2.x - p1.x) * t;
      const z = p1.z + (p2.z - p1.z) * t;
      const localY = getTerrainHeight(x, z, terrainMode);
      const elev = SITE_ORIGIN_UTM.z + localY;
      data.push({ dist: totalDist * t, elev });
      if (elev < minE) minE = elev;
      if (elev > maxE) maxE = elev;
      if (i > 0) {
        const dH = Math.abs(elev - data[i - 1].elev);
        const dX = totalDist / samples;
        const slope = (dH / dX) * 100;
        if (slope > maxSlopePct) maxSlopePct = slope;
      }
    }

    const deltaZ = data[data.length - 1].elev - data[0].elev;
    const avgSlopePct = (Math.abs(deltaZ) / totalDist) * 100;

    return { data, totalDist, minE, maxE, deltaZ, avgSlopePct, maxSlopePct };
  }, [points, terrainMode]);

  if (!profile) return null;

  const W = 310;
  const H = 92;
  const padX = 8;
  const padY = 10;
  const rangeE = Math.max(4, profile.maxE - profile.minE);

  const svgPoints = profile.data.map((pt, idx) => {
    const x = padX + (idx / (profile.data.length - 1)) * (W - padX * 2);
    const y = H - padY - ((pt.elev - profile.minE) / rangeE) * (H - padY * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const polyline = svgPoints.join(' ');
  const areaPolygon = `${padX},${H - padY} ${polyline} ${W - padX},${H - padY}`;

  return (
    <div className="elevation-profile-card" style={{ left: leftPanelOpen ? 312 : 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ color: '#7dd3fc', display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5 }}>
          <Mountain size={13} /> Perfil Topográfico (m s.n.m.)
        </strong>
        <button className="btn" style={{ padding: '2px 4px' }} onClick={onClose} title="Limpiar medición">
          <X size={12} />
        </button>
      </div>

      <svg width={W} height={H} style={{ background: 'rgba(15,23,42,0.75)', borderRadius: 6, width: '100%' }}>
        <defs>
          <linearGradient id="elevFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        <polygon points={areaPolygon} fill="url(#elevFill)" />
        <polyline points={polyline} fill="none" stroke="#38bdf8" strokeWidth="2.2" />
        <text x={padX + 2} y={14} fill="#94a3b8" fontSize="9" fontFamily="monospace">
          Máx: {profile.maxE.toFixed(1)} m
        </text>
        <text x={padX + 2} y={H - 3} fill="#94a3b8" fontSize="9" fontFamily="monospace">
          Mín: {profile.minE.toFixed(1)} m
        </text>
        <text x={W - 68} y={H - 3} fill="#cbd5e1" fontSize="9" fontFamily="monospace">
          {profile.totalDist.toFixed(1)} m
        </text>
      </svg>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#cbd5e1' }}>
        <span>ΔZ: <strong>{profile.deltaZ >= 0 ? '+' : ''}{profile.deltaZ.toFixed(1)} m</strong></span>
        <span>Pend. media: <strong>{profile.avgSlopePct.toFixed(1)}%</strong></span>
        <span>Máx: <strong>{profile.maxSlopePct.toFixed(0)}%</strong></span>
      </div>
    </div>
  );
};
