import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Html, Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { loadGeoreferencedMapTexture, MapStyle } from '../utils/mapTiles';
import { CityLandmark, GeoLocationState, MODERN_CITY_LANDMARKS } from '../utils/geo';
import { getTerrainHeight } from '../utils/terrain';
import { TerrainMode } from '../types/qalat';

interface RegionalCityContextProps {
  mapStyle: MapStyle;
  showModernCity: boolean;
  showLandmarks: boolean;
  terrainMode: TerrainMode;
  userGeo: GeoLocationState | null;
  onSelectCityLandmark: (lm: CityLandmark) => void;
}

const REGIONAL_SIZE_M = 6800;

/**
 * Subtle modern urban massing silhouette on the north/west bank of the Henares
 * (Alcalá de Henares urban core) so the modern city is recognizable in 3D from the fortress hill.
 */
const ModernCityMassing: React.FC<{ visible: boolean }> = ({ visible }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);

  const blocks = useMemo(() => {
    const list: { x: number; z: number; w: number; h: number; d: number }[] = [];
    let s = 28801; // Código postal de Alcalá de Henares
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    const clusters = [
      { cx: -950, cz: -520, rx: 420, rz: 280, count: 75, avgH: 15 }, // El Val
      { cx: -1550, cz: 180, rx: 450, rz: 360, count: 85, avgH: 16 }, // Nueva Alcalá
      { cx: -2350, cz: 90, rx: 520, rz: 420, count: 110, avgH: 13 }, // Casco Histórico / Cervantes
      { cx: -2750, cz: 160, rx: 380, rz: 320, count: 65, avgH: 15 }, // Catedral / Reyes Católicos
    ];

    for (const c of clusters) {
      for (let i = 0; i < c.count; i++) {
        const angle = rand() * Math.PI * 2;
        const r = Math.sqrt(rand());
        const x = c.cx + Math.cos(angle) * c.rx * r;
        const z = c.cz + Math.sin(angle) * c.rz * r;
        if (Math.abs(x) < 540 && Math.abs(z) < 540) continue;
        list.push({
          x,
          z,
          w: 18 + rand() * 28,
          d: 18 + rand() * 28,
          h: c.avgH * (0.55 + rand() * 0.9),
        });
      }
    }
    return list;
  }, []);

  useEffect(() => {
    if (!meshRef.current || !roofRef.current) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    blocks.forEach((b, i) => {
      dummy.position.set(b.x, -58 + b.h / 2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      color.set(i % 3 === 0 ? '#dfd5c5' : i % 3 === 1 ? '#d4c3ad' : '#e5ded2');
      meshRef.current!.setColorAt(i, color);

      dummy.position.set(b.x, -58 + b.h + 0.9, b.z);
      dummy.scale.set(b.w + 0.8, 1.8, b.d + 0.8);
      dummy.updateMatrix();
      roofRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    roofRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [blocks]);

  if (!visible || blocks.length === 0) return null;

  const catedral = MODERN_CITY_LANDMARKS[2];

  return (
    <group name="QALAT_Skyline_AlcalaDeHenares">
      <instancedMesh ref={meshRef} args={[undefined, undefined, blocks.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.88} transparent opacity={0.76} />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, undefined, blocks.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#9e5338" roughness={0.86} transparent opacity={0.82} />
      </instancedMesh>
      {/* Silueta icónica de la Torre de la Catedral Magistral (~62 m con chapitel) */}
      <group position={[catedral.localX, -58, catedral.localZ]}>
        <mesh position={[0, 24, 0]}>
          <boxGeometry args={[12, 48, 12]} />
          <meshStandardMaterial color="#d2c3a8" roughness={0.85} />
        </mesh>
        <mesh position={[0, 56, 0]}>
          <coneGeometry args={[7.5, 18, 4]} />
          <meshStandardMaterial color="#475569" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Pulsing Google Maps-style blue GPS location marker
 */
const UserGpsMarker: React.FC<{ userGeo: GeoLocationState; terrainMode: TerrainMode }> = ({
  userGeo,
  terrainMode,
}) => {
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const t = (clock.getElapsedTime() % 1.8) / 1.8;
    const scale = 1 + t * 2.6;
    pulseRef.current.scale.set(scale, scale, 1);
    const mat = pulseRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.55 * (1 - t);
  });

  if (!userGeo.inMapBounds) return null;

  const isInner = Math.abs(userGeo.localX) < 520 && Math.abs(userGeo.localZ) < 520;
  const y = isInner ? getTerrainHeight(userGeo.localX, userGeo.localZ, terrainMode) + 0.6 : -57.2;

  return (
    <group position={[userGeo.localX, y, userGeo.localZ]} name="QALAT_GPS_UserLocation">
      {/* Pulsing accuracy halo */}
      <mesh ref={pulseRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
        <ringGeometry args={[3.5, 6.2, 32]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      {/* Solid blue GPS dot */}
      <mesh position={[0, 1.4, 0]}>
        <sphereGeometry args={[3.4, 20, 20]} />
        <meshStandardMaterial color="#2563eb" emissive="#3b82f6" emissiveIntensity={0.75} />
      </mesh>
      {/* Vertical beacon line to spot from afar */}
      <Line
        points={[new THREE.Vector3(0, 1.4, 0), new THREE.Vector3(0, 28, 0)]}
        color="#60a5fa"
        lineWidth={2}
      />
      <Html position={[0, 32, 0]} center>
        <div
          className="gmaps-pin-label"
          style={{
            background: '#1d4ed8',
            color: '#ffffff',
            borderColor: '#93c5fd',
          }}
        >
          {userGeo.isSimulated ? 'GPS Simulado (In situ)' : 'Tu ubicación GPS'} ·{' '}
          {userGeo.distanceKm < 1
            ? `${Math.round(userGeo.distanceKm * 1000)} m`
            : `${userGeo.distanceKm.toFixed(2)} km`}{' '}
          de Qal&apos;at
        </div>
      </Html>
    </group>
  );
};

export const RegionalCityContext: React.FC<RegionalCityContextProps> = ({
  mapStyle,
  showModernCity,
  showLandmarks,
  terrainMode,
  userGeo,
  onSelectCityLandmark,
}) => {
  const [regionalTex, setRegionalTex] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!showModernCity || mapStyle === 'geomorph') {
      setRegionalTex(null);
      return;
    }
    loadGeoreferencedMapTexture(mapStyle, REGIONAL_SIZE_M, 14).then((tex) => {
      if (!cancelled) setRegionalTex(tex);
    });
    return () => {
      cancelled = true;
    };
  }, [mapStyle, showModernCity]);

  if (!showModernCity) {
    return userGeo ? <UserGpsMarker userGeo={userGeo} terrainMode={terrainMode} /> : null;
  }

  return (
    <group name="QALAT_CiudadActual_AlcalaDeHenares">
      {/* Gran plano regional de 6,8 km × 6,8 km en la cota del valle del Henares (~586 m s.n.m.) */}
      <mesh position={[0, -58.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[REGIONAL_SIZE_M, REGIONAL_SIZE_M]} />
        <meshStandardMaterial
          key={regionalTex ? `reg-${mapStyle}` : 'reg-flat'}
          map={regionalTex}
          color={regionalTex ? '#ffffff' : '#7b7d6b'}
          roughness={0.95}
          metalness={0.02}
        />
      </mesh>

      {/* Silueta volumétrica sutil del casco urbano actual */}
      <ModernCityMassing visible={mapStyle !== 'topo'} />

      {/* Línea visual de referencia hacia la Catedral Magistral (traslado urbano post-1118) */}
      <Line
        points={[
          new THREE.Vector3(0, 6, 0),
          new THREE.Vector3(MODERN_CITY_LANDMARKS[2].localX, -42, MODERN_CITY_LANDMARKS[2].localZ),
        ]}
        color="#38bdf8"
        lineWidth={1.5}
        dashed
        dashSize={24}
        gapSize={16}
      />

      {/* Marcadores clicables de la ciudad actual de Alcalá de Henares */}
      {showLandmarks &&
        MODERN_CITY_LANDMARKS.map((lm) => {
          const pinColor =
            lm.type === 'roman'
              ? '#b45309'
              : lm.type === 'river'
              ? '#0369a1'
              : '#1e293b';
          return (
            <group key={lm.id} position={[lm.localX, -58, lm.localZ]}>
              <mesh position={[0, 12, 0]}>
                <cylinderGeometry args={[2.5, 2.5, 24, 10]} />
                <meshBasicMaterial color={pinColor} transparent opacity={0.65} />
              </mesh>
              <Html position={[0, 28, 0]} center distanceFactor={950} zIndexRange={[3, 0]}>
                <button
                  className="gmaps-city-pin"
                  style={{ borderColor: pinColor }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCityLandmark(lm);
                  }}
                >
                  <span style={{ fontWeight: 700 }}>{lm.name}</span>
                  <span style={{ fontSize: 9, opacity: 0.85 }}>{lm.subtitle}</span>
                </button>
              </Html>
            </group>
          );
        })}

      {userGeo && <UserGpsMarker userGeo={userGeo} terrainMode={terrainMode} />}
    </group>
  );
};
