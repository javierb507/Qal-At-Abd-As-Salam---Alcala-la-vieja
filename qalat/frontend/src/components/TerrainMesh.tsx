import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { ThreeEvent } from '@react-three/fiber';
import { TerrainMode } from '../types/qalat';
import { getTerrainHeight, isHenaresRiver } from '../utils/terrain';
import { loadGeoreferencedMapTexture, MapStyle } from '../utils/mapTiles';

interface TerrainMeshProps {
  terrainMode: TerrainMode;
  demVersion: number;
  mapStyle: MapStyle;
  opacity: number;
  showContours: boolean;
  showLandmarks: boolean;
  cisternCutaway: boolean;
  measureActive: boolean;
  onMeasureClick: (pt: THREE.Vector3) => void;
}

const LANDMARK_MARKERS = [
  { id: 'hill', label: 'Cerro de la Fortaleza (644 m)', x: 0, z: -2, yOff: 16 },
  { id: 'river', label: 'Río Henares (584 m)', x: -60, z: -215, yOff: 12 },
  { id: 'ravine_w', label: 'Barranco Occidental', x: -112, z: -15, yOff: 10 },
  { id: 'ravine_e', label: 'Barranco Oriental', x: 118, z: 5, yOff: 10 },
  { id: 'malvecino', label: 'Cerro Malvecino (695 m · Asedio 1118)', x: -330, z: 155, yOff: 16 },
  { id: 'ecce', label: 'Cerro del Ecce Homo (835 m)', x: 420, z: -250, yOff: 18 },
  { id: 'arr_w', label: 'Arrabal Occidental', x: -135, z: 24, yOff: 11 },
  { id: 'arr_s', label: 'Arrabal Meridional', x: 14, z: 112, yOff: 11 },
];

/**
 * Multi-layered Mediterranean flora (encinas, chopos de ribera, matorral) & Miocene limestone boulders
 */
const SiteEcologyAndGeology: React.FC<{ terrainMode: TerrainMode; visible: boolean }> = ({
  terrainMode,
  visible,
}) => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownARef = useRef<THREE.InstancedMesh>(null);
  const crownBRef = useRef<THREE.InstancedMesh>(null);
  const scrubRef = useRef<THREE.InstancedMesh>(null);
  const rockRef = useRef<THREE.InstancedMesh>(null);

  const { trees, scrubs, rocks } = useMemo(() => {
    const tList: { x: number; y: number; z: number; scale: number; riparian: boolean }[] = [];
    const sList: { x: number; y: number; z: number; scale: number }[] = [];
    const rList: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number }[] = [];

    let s = 471419;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    const isClearZone = (x: number, z: number) => {
      if (Math.hypot((x - 2) / 94, (z + 2) / 74) < 1.0) return true; // Fortress plateau
      if (Math.hypot(x + 125, z - 22) < 36) return true; // Western arrabal
      if (Math.hypot(x - 12, z - 108) < 40) return true; // Southern arrabal
      if (Math.hypot(x - 76, z - 92) < 26) return true; // Necropolis
      if (Math.hypot(x + 36, z - 62) < 16) return true; // SW approach road & ditch
      return false;
    };

    for (let i = 0; i < 480; i++) {
      const x = (rand() - 0.5) * 840;
      const z = (rand() - 0.5) * 840;
      if (isClearZone(x, z) || isHenaresRiver(x, z)) continue;

      const y = getTerrainHeight(x, z, terrainMode);
      const riverCenterZ = -215 + 26 * Math.sin(x / 145);
      const nearRiver = Math.abs(z - riverCenterZ) < 48;

      if (!nearRiver && rand() > 0.36) continue;
      tList.push({
        x,
        y,
        z,
        scale: nearRiver ? 1.15 + rand() * 0.95 : 0.6 + rand() * 0.62,
        riparian: nearRiver,
      });
    }

    // Mediterranean low scrub (retama / tomillo)
    for (let i = 0; i < 360; i++) {
      const x = (rand() - 0.5) * 680;
      const z = (rand() - 0.5) * 680;
      if (isClearZone(x, z) || isHenaresRiver(x, z)) continue;
      const y = getTerrainHeight(x, z, terrainMode);
      sList.push({ x, y, z, scale: 0.5 + rand() * 0.85 });
    }

    // Weathered limestone/gypsum boulders along ravines & slopes
    for (let i = 0; i < 140; i++) {
      const x = (rand() - 0.5) * 420;
      const z = (rand() - 0.5) * 420;
      if (Math.hypot((x - 2) / 80, (z + 2) / 62) < 0.95 || isHenaresRiver(x, z)) continue;
      const y = getTerrainHeight(x, z, terrainMode);
      rList.push({
        x,
        y: y + 0.1,
        z,
        sx: 0.7 + rand() * 1.9,
        sy: 0.45 + rand() * 1.0,
        sz: 0.7 + rand() * 1.7,
        rot: rand() * Math.PI * 2,
      });
    }

    return { trees: tList, scrubs: sList, rocks: rList };
  }, [terrainMode]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (trunkRef.current && crownARef.current && crownBRef.current) {
      trees.forEach((t, i) => {
        dummy.position.set(t.x, t.y + 1.1 * t.scale, t.z);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.set(t.scale, t.scale, t.scale);
        dummy.updateMatrix();
        trunkRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, t.y + (t.riparian ? 3.8 : 2.9) * t.scale, t.z);
        dummy.scale.set(t.scale * 1.15, t.scale * (t.riparian ? 1.6 : 0.9), t.scale * 1.1);
        dummy.updateMatrix();
        crownARef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x + 0.7 * t.scale, t.y + (t.riparian ? 2.8 : 2.4) * t.scale, t.z - 0.5 * t.scale);
        dummy.scale.set(t.scale * 0.85, t.scale * 0.8, t.scale * 0.85);
        dummy.updateMatrix();
        crownBRef.current!.setMatrixAt(i, dummy.matrix);

        color.set(t.riparian ? '#3d6332' : '#4a5934');
        crownARef.current!.setColorAt(i, color);
        color.set(t.riparian ? '#4a7039' : '#58663f');
        crownBRef.current!.setColorAt(i, color);
      });
      trunkRef.current.instanceMatrix.needsUpdate = true;
      crownARef.current.instanceMatrix.needsUpdate = true;
      crownBRef.current.instanceMatrix.needsUpdate = true;
      if (crownARef.current.instanceColor) crownARef.current.instanceColor.needsUpdate = true;
      if (crownBRef.current.instanceColor) crownBRef.current.instanceColor.needsUpdate = true;
    }

    if (scrubRef.current) {
      scrubs.forEach((sc, i) => {
        dummy.position.set(sc.x, sc.y + 0.35 * sc.scale, sc.z);
        dummy.rotation.set(0, i * 1.3, 0);
        dummy.scale.set(sc.scale * 1.2, sc.scale * 0.55, sc.scale);
        dummy.updateMatrix();
        scrubRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(i % 2 === 0 ? '#656e43' : '#7a794c');
        scrubRef.current!.setColorAt(i, color);
      });
      scrubRef.current.instanceMatrix.needsUpdate = true;
      if (scrubRef.current.instanceColor) scrubRef.current.instanceColor.needsUpdate = true;
    }

    if (rockRef.current) {
      rocks.forEach((rk, i) => {
        dummy.position.set(rk.x, rk.y, rk.z);
        dummy.rotation.set(0.2, rk.rot, 0.15);
        dummy.scale.set(rk.sx, rk.sy, rk.sz);
        dummy.updateMatrix();
        rockRef.current!.setMatrixAt(i, dummy.matrix);
      });
      rockRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [trees, scrubs, rocks]);

  if (!visible) return null;

  return (
    <group name="QALAT_Ecologia_LosCerros">
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]} castShadow>
        <cylinderGeometry args={[0.22, 0.38, 2.5, 6]} />
        <meshStandardMaterial color="#4e3d2d" roughness={0.96} />
      </instancedMesh>
      <instancedMesh ref={crownARef} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[2.0, 1]} />
        <meshStandardMaterial roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={crownBRef} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.6, 1]} />
        <meshStandardMaterial roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={scrubRef} args={[undefined, undefined, scrubs.length]} receiveShadow>
        <dodecahedronGeometry args={[0.9, 0]} />
        <meshStandardMaterial roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={rockRef} args={[undefined, undefined, rocks.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color="#9c8d77" roughness={0.95} />
      </instancedMesh>
    </group>
  );
};

/**
 * Curving reflective Henares River ribbon following the real valley meander
 */
const HenaresRiverMesh: React.FC<{ opacity: number }> = ({ opacity }) => {
  const geo = useMemo(() => {
    const segs = 120;
    const width = 26;
    const positions: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = -520 + t * 1040;
      const cz = -215 + 26 * Math.sin(x / 145);
      positions.push(x, -59.0, cz - width / 2);
      positions.push(x, -59.0, cz + width / 2);
      uvs.push(t * 20, 0, t * 20, 1);

      if (i < segs) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial
        color="#1d5b78"
        roughness={0.14}
        metalness={0.35}
        transparent
        opacity={0.85 * opacity}
      />
    </mesh>
  );
};

/**
 * Historic dirt approach road winding up the southern saddle to the Southwestern Main Gate
 */
const ApproachRoadMesh: React.FC<{ terrainMode: TerrainMode }> = ({ terrainMode }) => {
  const geo = useMemo(() => {
    const waypoints = [
      new THREE.Vector2(-35, 48), // SW Gate threshold
      new THREE.Vector2(-38, 62), // Across Defensive Ditch
      new THREE.Vector2(-44, 78),
      new THREE.Vector2(-36, 98),
      new THREE.Vector2(-15, 118),
      new THREE.Vector2(8, 138), // Toward Southern Arrabal
    ];
    const curve = new THREE.SplineCurve(waypoints);
    const pts = curve.getPoints(48);
    const halfW = 2.1;
    const positions: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const next = pts[Math.min(i + 1, pts.length - 1)];
      const prev = pts[Math.max(i - 1, 0)];
      const tx = next.x - prev.x;
      const ty = next.y - prev.y;
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len;
      const ny = tx / len;

      const lx = p.x + nx * halfW;
      const lz = p.y + ny * halfW;
      const rx = p.x - nx * halfW;
      const rz = p.y - ny * halfW;

      const ly = getTerrainHeight(lx, lz, terrainMode) + 0.14;
      const ry = getTerrainHeight(rx, rz, terrainMode) + 0.14;

      positions.push(lx, ly, lz, rx, ry, rz);
      if (i < pts.length - 1) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, [terrainMode]);

  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial color="#b9a37e" roughness={0.96} metalness={0.0} />
    </mesh>
  );
};

export const TerrainMesh: React.FC<TerrainMeshProps> = ({
  terrainMode,
  demVersion,
  mapStyle,
  opacity,
  showContours,
  showLandmarks,
  cisternCutaway,
  measureActive,
  onMeasureClick,
}) => {
  const [mapTexture, setMapTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (mapStyle === 'geomorph') {
      setMapTexture(null);
      return;
    }
    loadGeoreferencedMapTexture(mapStyle, 1050, 16).then((tex) => {
      if (!cancelled) setMapTexture(tex);
    });
    return () => {
      cancelled = true;
    };
  }, [mapStyle]);

  const geometry = useMemo(() => {
    const size = 1050;
    const segments = 200;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      let y = getTerrainHeight(x, z, terrainMode);

      if (cisternCutaway && Math.hypot(x - 4, z + 14) < 11) {
        y = -8.5;
      }

      pos.setY(i, y);

      if (isHenaresRiver(x, z)) {
        color.set('#276182');
      } else if (y < -48) {
        color.set('#516640');
      } else if (y < -18) {
        color.set(terrainMode === 'medieval_hypothetical' ? '#8c785c' : '#947d60');
      } else if (y < 12) {
        color.set(terrainMode === 'medieval_hypothetical' ? '#a58c68' : '#ad9675');
      } else if (y < 80) {
        color.set('#8f7a5b');
      } else {
        color.set('#b8aa93');
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [terrainMode, cisternCutaway, demVersion]);

  const effectiveOpacity = cisternCutaway ? Math.min(opacity, 0.72) : opacity;
  const useSatelliteMap = mapTexture !== null && mapStyle !== 'geomorph';

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!measureActive) return;
    e.stopPropagation();
    onMeasureClick(e.point.clone());
  };

  return (
    <group name="QALAT_Terreno_EPSG25830">
      <mesh geometry={geometry} receiveShadow onClick={handleClick}>
        <meshStandardMaterial
          key={useSatelliteMap ? `tex-${mapStyle}` : 'vertex'}
          map={useSatelliteMap ? mapTexture : null}
          vertexColors={!useSatelliteMap}
          roughness={0.94}
          metalness={0.02}
          transparent={effectiveOpacity < 1}
          opacity={effectiveOpacity}
          side={THREE.DoubleSide}
        />
      </mesh>

      {showContours && (
        <mesh geometry={geometry} position={[0, 0.1, 0]}>
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.18} />
        </mesh>
      )}

      <HenaresRiverMesh opacity={effectiveOpacity} />
      <ApproachRoadMesh terrainMode={terrainMode} />

      <SiteEcologyAndGeology
        terrainMode={terrainMode}
        visible={mapStyle !== 'topo' && effectiveOpacity > 0.6}
      />

      {showLandmarks &&
        LANDMARK_MARKERS.map((lm) => {
          const y = getTerrainHeight(lm.x, lm.z, terrainMode) + lm.yOff;
          return (
            <Html
              key={lm.id}
              position={[lm.x, y, lm.z]}
              center
              distanceFactor={280}
              zIndexRange={[5, 0]}
            >
              <div className="gmaps-pin-label">{lm.label}</div>
            </Html>
          );
        })}
    </group>
  );
};
