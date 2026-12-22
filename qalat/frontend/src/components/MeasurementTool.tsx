import React from 'react';
import * as THREE from 'three';
import { Html, Line } from '@react-three/drei';
import { MeasurePoint } from '../types/qalat';

interface MeasurementToolProps {
  points: MeasurePoint[];
}

export const MeasurementTool: React.FC<MeasurementToolProps> = ({ points }) => {
  if (points.length === 0) return null;

  const p1 = points[0];
  const p2 = points.length >= 2 ? points[1] : null;

  const horizDist = p2 ? Math.hypot(p2.x - p1.x, p2.z - p1.z) : 0;
  const dz = p2 ? p2.y - p1.y : 0;
  const slopeDist = p2 ? Math.hypot(horizDist, dz) : 0;
  const mid: [number, number, number] = p2
    ? [(p1.x + p2.x) / 2, (p1.y + p2.y) / 2 + 2.5, (p1.z + p2.z) / 2]
    : [p1.x, p1.y + 2, p1.z];

  return (
    <group name="QALAT_Measurement_Overlay">
      {points.map((pt, idx) => (
        <mesh key={idx} position={[pt.x, pt.y + 0.4, pt.z]}>
          <sphereGeometry args={[0.7, 14, 14]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      ))}
      {p2 && (
        <>
          <Line
            points={[
              new THREE.Vector3(p1.x, p1.y + 0.4, p1.z),
              new THREE.Vector3(p2.x, p2.y + 0.4, p2.z),
            ]}
            color="#38bdf8"
            lineWidth={2.5}
          />
          <Html position={mid} center>
            <div
              className="scene-label"
              style={{
                borderColor: '#38bdf8',
                background: 'rgba(12, 74, 110, 0.92)',
                fontSize: '11px',
                padding: '4px 8px',
              }}
            >
              Dist. horiz.: <strong>{horizDist.toFixed(1)} m</strong> · ΔZ: <strong>{dz >= 0 ? '+' : ''}{dz.toFixed(1)} m</strong> · 3D: <strong>{slopeDist.toFixed(1)} m</strong>
            </div>
          </Html>
        </>
      )}
    </group>
  );
};
