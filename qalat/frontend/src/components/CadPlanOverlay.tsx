import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { SITE_ORIGIN_UTM, TerrainMode } from '../types/qalat';
import { getTerrainHeight } from '../utils/terrain';

export interface ImportedCadFeature {
  id: string;
  rings: [number, number][][]; // UTM EPSG:25830 [x, y] rings
}

interface CadPlanOverlayProps {
  features: ImportedCadFeature[];
  terrainMode: TerrainMode;
}

/**
 * Renderiza planimetrías CAD georreferenciadas (GeoJSON EPSG:25830) importadas
 * sobre el relieve 3D de Alcalá la Vieja (Issue #2).
 */
export const CadPlanOverlay: React.FC<CadPlanOverlayProps> = ({ features, terrainMode }) => {
  const polylines = useMemo(() => {
    const lines: THREE.Vector3[][] = [];
    for (const f of features) {
      for (const ring of f.rings) {
        if (ring.length < 2) continue;
        const pts = ring.map(([utmX, utmY]) => {
          const lx = utmX - SITE_ORIGIN_UTM.x;
          const lz = -(utmY - SITE_ORIGIN_UTM.y);
          const ly = getTerrainHeight(lx, lz, terrainMode) + 0.65;
          return new THREE.Vector3(lx, ly, lz);
        });
        lines.push(pts);
      }
    }
    return lines;
  }, [features, terrainMode]);

  if (polylines.length === 0) return null;

  return (
    <group name="QALAT_CAD_GeoJSON_EPSG25830">
      {polylines.map((pts, idx) => (
        <Line key={idx} points={pts} color="#22d3ee" lineWidth={2.8} />
      ))}
    </group>
  );
};
