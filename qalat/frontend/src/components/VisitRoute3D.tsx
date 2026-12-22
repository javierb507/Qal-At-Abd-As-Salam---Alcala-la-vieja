import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Html, Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { VisitRoute } from '../data/visitRoutes';
import { TerrainMode } from '../types/qalat';
import { getTerrainHeight } from '../utils/terrain';

interface VisitRoute3DProps {
  route: VisitRoute | null;
  terrainMode: TerrainMode;
  animateWalker: boolean;
}

function getWorldY(x: number, z: number, terrainMode: TerrainMode): number {
  const isInner = Math.abs(x) < 515 && Math.abs(z) < 515;
  return isInner ? getTerrainHeight(x, z, terrainMode) + 2.2 : -55.8;
}

export const VisitRoute3D: React.FC<VisitRoute3DProps> = ({
  route,
  terrainMode,
  animateWalker,
}) => {
  const walkerRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);

  const { curve, linePoints, wpPositions } = useMemo(() => {
    if (!route) return { curve: null, linePoints: [], wpPositions: [] };

    const wpPos = route.waypoints.map(
      (w) => new THREE.Vector3(w.localX, getWorldY(w.localX, w.localZ, terrainMode), w.localZ)
    );
    const c = new THREE.CatmullRomCurve3(wpPos, false, 'catmullrom', 0.25);
    const sampled = c.getPoints(120).map((pt) => {
      const y = getWorldY(pt.x, pt.z, terrainMode);
      return new THREE.Vector3(pt.x, y, pt.z);
    });
    const smoothCurve = new THREE.CatmullRomCurve3(sampled);
    return { curve: smoothCurve, linePoints: sampled, wpPositions: wpPos };
  }, [route, terrainMode]);

  useFrame((_, delta) => {
    if (!animateWalker || !curve || !walkerRef.current) return;
    progressRef.current = (progressRef.current + delta * 0.085) % 1;
    const pt = curve.getPointAt(progressRef.current);
    walkerRef.current.position.set(pt.x, pt.y + 3.5, pt.z);
  });

  if (!route || linePoints.length < 2) return null;

  const startWp = route.waypoints[0];
  const startPos = wpPositions[0];

  return (
    <group name={`QALAT_Ruta_${route.id}`}>
      {/* Trazado principal 3D de la ruta */}
      <Line points={linePoints} color={route.color} lineWidth={4.5} />

      {/* Puntos intermedios de referencia */}
      {route.waypoints.map((w, idx) => {
        const pos = wpPositions[idx];
        const isStart = idx === 0;
        const isEnd = idx === route.waypoints.length - 1;
        return (
          <group key={idx} position={[pos.x, pos.y, pos.z]}>
            <mesh position={[0, 1.8, 0]}>
              <sphereGeometry args={[isStart || isEnd ? 5.2 : 3.0, 16, 16]} />
              <meshStandardMaterial
                color={isStart ? route.color : isEnd ? '#f59e0b' : '#ffffff'}
                emissive={route.color}
                emissiveIntensity={0.6}
              />
            </mesh>
            {(isStart || idx % 2 === 1) && !isEnd && (
              <Html position={[0, 14, 0]} center distanceFactor={850} zIndexRange={[7, 0]}>
                <div
                  className="gmaps-pin-label"
                  style={{
                    background: isStart ? route.color : 'rgba(15,23,42,0.9)',
                    color: isStart ? '#0f172a' : '#f8fafc',
                    borderColor: route.color,
                  }}
                >
                  {isStart ? `Salida: ${startWp.label}` : w.label}
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* Marcador animado recorriendo la ruta */}
      {animateWalker && (
        <mesh ref={walkerRef} position={[startPos.x, startPos.y + 3.5, startPos.z]}>
          <sphereGeometry args={[6.5, 18, 18]} />
          <meshStandardMaterial color="#ffffff" emissive={route.color} emissiveIntensity={1.2} />
        </mesh>
      )}
    </group>
  );
};
