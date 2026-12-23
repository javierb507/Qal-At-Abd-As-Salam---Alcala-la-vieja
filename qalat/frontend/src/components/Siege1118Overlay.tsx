import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Html, Line } from '@react-three/drei';
import { TerrainMode } from '../types/qalat';
import { getTerrainHeight } from '../utils/terrain';

export type ViewshedOrigin = 'malvecino' | 'fortress_t5' | 'ecce_homo';

interface Siege1118OverlayProps {
  visible: boolean;
  origin: ViewshedOrigin;
  terrainMode: TerrainMode;
}

const ORIGINS: Record<ViewshedOrigin, { label: string; x: number; z: number; eyeOffset: number }> = {
  malvecino: { label: 'Cerro Malvecino (695 m · Asedio 1118)', x: -330, z: 155, eyeOffset: 3.5 },
  fortress_t5: { label: 'Torre 5 · Puerta Suroeste (654 m)', x: -44, z: 44, eyeOffset: 11.5 },
  ecce_homo: { label: 'Cerro Ecce Homo (835 m)', x: 420, z: -250, eyeOffset: 4.0 },
};

const TARGET_NODES = [
  { id: 'T5', label: 'Puerta SO / T5–T6', x: -35, z: 48, h: 9 },
  { id: 'T3', label: 'Torre 3 (NO)', x: -62, z: -40, h: 9 },
  { id: 'T7', label: 'Torre 7 (Sur)', x: 24, z: 48, h: 9 },
  { id: 'T8', label: 'Torre 8 (SE)', x: 68, z: 20, h: 9 },
  { id: 'MALV', label: 'Cerro Malvecino', x: -330, z: 155, h: 3 },
  { id: 'ECCE', label: 'Cerro Ecce Homo', x: 420, z: -250, h: 3 },
];

function checkLineOfSight(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  terrainMode: TerrainMode
): { clear: boolean; blockPoint: THREE.Vector3 | null } {
  const steps = 42;
  for (let i = 2; i < steps - 1; i++) {
    const t = i / steps;
    const x = ax + (bx - ax) * t;
    const z = az + (bz - az) * t;
    const rayY = ay + (by - ay) * t;
    const groundY = getTerrainHeight(x, z, terrainMode);
    if (groundY > rayY + 0.6) {
      return { clear: false, blockPoint: new THREE.Vector3(x, groundY + 1.0, z) };
    }
  }
  return { clear: true, blockPoint: null };
}

/**
 * Simulación arqueológica del asedio de 1118 (Ramírez Galán & Montalvo Laguna, 2022)
 * Calcula cuencas visuales (viewshed) y líneas de visión reales sobre el relieve.
 */
export const Siege1118Overlay: React.FC<Siege1118OverlayProps> = ({
  visible,
  origin,
  terrainMode,
}) => {
  const originData = ORIGINS[origin];

  const { viewshedGeo, rays, originPos } = useMemo(() => {
    const ox = originData.x;
    const oz = originData.z;
    const oy = getTerrainHeight(ox, oz, terrainMode) + originData.eyeOffset;
    const oVec = new THREE.Vector3(ox, oy, oz);

    // Build 48×48 terrain-draped viewshed heatmap grid around the fortress & Malvecino
    const gridSize = 680;
    const segs = 46;
    const geo = new THREE.PlaneGeometry(gridSize, gridSize, segs, segs);
    geo.rotateX(-Math.PI / 2);
    geo.translate(-80, 0, 30);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const col = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const gx = pos.getX(i);
      const gz = pos.getZ(i);
      const gy = getTerrainHeight(gx, gz, terrainMode);
      pos.setY(i, gy + 0.55);

      const { clear } = checkLineOfSight(ox, oy, oz, gx, gy + 1.8, gz, terrainMode);
      if (clear) {
        col.set('#22c55e'); // Visible from origin
      } else {
        col.set('#ef4444'); // Blind spot / dead ground
      }
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    // Compute tactical Line-of-Sight rays to key nodes
    const rayList = TARGET_NODES.filter((n) => Math.hypot(n.x - ox, n.z - oz) > 25).map((n) => {
      const ty = getTerrainHeight(n.x, n.z, terrainMode) + n.h;
      const dist = Math.hypot(n.x - ox, n.z - oz);
      const dz = ty - oy;
      const los = checkLineOfSight(ox, oy, oz, n.x, ty, n.z, terrainMode);
      return {
        id: n.id,
        label: n.label,
        from: oVec,
        to: new THREE.Vector3(n.x, ty, n.z),
        dist,
        dz,
        clear: los.clear,
        blockPoint: los.blockPoint,
      };
    });

    return { viewshedGeo: geo, rays: rayList, originPos: oVec };
  }, [originData, terrainMode]);

  if (!visible) return null;

  const malvY = getTerrainHeight(-330, 155, terrainMode);

  return (
    <group name="QALAT_Asedio1118_CuencaVisual">
      {/* Mapa semitransparente de cuenca visual (Verde = visible · Rojo = ángulo muerto) */}
      <mesh geometry={viewshedGeo}>
        <meshBasicMaterial
          vertexColors
          transparent
          opacity={0.28}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Rayos de línea de visión táctica */}
      {rays.map((r) => (
        <group key={r.id}>
          <Line
            points={[r.from, r.clear ? r.to : r.blockPoint ?? r.to]}
            color={r.clear ? '#4ade80' : '#f87171'}
            lineWidth={2.2}
            dashed={!r.clear}
            dashSize={8}
            gapSize={5}
          />
          {!r.clear && r.blockPoint && (
            <mesh position={r.blockPoint}>
              <sphereGeometry args={[2.2, 12, 12]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
          )}
        </group>
      ))}

      {/* Punto de observación activo */}
      <mesh position={originPos}>
        <sphereGeometry args={[3.5, 16, 16]} />
        <meshStandardMaterial color="#f59e0b" emissive="#fbbf24" emissiveIntensity={0.9} />
      </mesh>

      {/* Posición hipotética del campamento de asedio de 1118 en Cerro Malvecino (E3/E4) */}
      <group position={[-330, malvY, 155]}>
        <mesh position={[0, 0.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[18, 22, 32]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.75} side={THREE.DoubleSide} />
        </mesh>
        <Html position={[0, 22, 0]} center distanceFactor={360}>
          <div
            className="gmaps-pin-label"
            style={{ background: 'rgba(153,27,27,0.92)', color: '#fef2f2', borderColor: '#f87171' }}
          >
            Posición de Asedio 1118 (Bernardo de Sedirac · E3/E4)
          </div>
        </Html>
      </group>
    </group>
  );
};
