import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, Html, Lightformer, Line, Sky } from '@react-three/drei';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import {
  ArchitecturalElement,
  CameraMode,
  MeasurePoint,
  PhaseId,
  ReconstructionParams,
  TerrainMode,
  VisualizationMode,
} from '../types/qalat';
import { getTerrainHeight } from '../utils/terrain';
import { MapStyle } from '../utils/mapTiles';
import { TerrainMesh } from './TerrainMesh';
import { RegionalCityContext } from './RegionalCityContext';
import { FortressElement } from './FortressElement';
import { CameraCommand, CameraFocusTarget, CameraRig, CameraTelemetry } from './CameraRig';
import { MeasurementTool } from './MeasurementTool';
import { VisitRoute3D } from './VisitRoute3D';
import { CityLandmark, GeoLocationState } from '../utils/geo';
import { AUDIO_TOUR_STOPS } from '../data/audioTour';
import { VisitRoute } from '../data/visitRoutes';

export interface Scene3DHandle {
  exportGLB: (filename: string) => void;
}

interface Scene3DProps {
  elements: ArchitecturalElement[];
  allTowers: ArchitecturalElement[];
  phase: PhaseId;
  cameraMode: CameraMode;
  vizMode: VisualizationMode;
  mapStyle: MapStyle;
  selectedId: string | null;
  showRuinsOverlay: boolean;
  showFootprint: boolean;
  cisternCutaway: boolean;
  terrainMode: TerrainMode;
  terrainOpacity: number;
  showContours: boolean;
  showLandmarks: boolean;
  showModernCity: boolean;
  audioGuideOpen: boolean;
  activeTourStopIndex: number;
  activeVisitRoute: VisitRoute | null;
  animateRouteWalker: boolean;
  userGeo: GeoLocationState | null;
  solarHour: number;
  solarSeason: 'summer' | 'equinox' | 'winter';
  params: ReconstructionParams;
  measureActive: boolean;
  measurePoints: MeasurePoint[];
  focusTarget: CameraFocusTarget | null;
  cameraCommand: CameraCommand | null;
  onSelectElement: (el: ArchitecturalElement) => void;
  onSelectCityLandmark: (lm: CityLandmark) => void;
  onSelectTourStop: (idx: number) => void;
  onMeasureClick: (pt: THREE.Vector3) => void;
  onTelemetry: (t: CameraTelemetry) => void;
}

function computeSunPosition(hour: number, season: 'summer' | 'equinox' | 'winter'): [number, number, number] {
  const latRad = THREE.MathUtils.degToRad(40.48);
  const declinationDeg = season === 'summer' ? 23.4 : season === 'winter' ? -23.4 : 0;
  const decRad = THREE.MathUtils.degToRad(declinationDeg);
  const hourAngleRad = THREE.MathUtils.degToRad((hour - 12) * 15);

  const sinAlt =
    Math.sin(latRad) * Math.sin(decRad) +
    Math.cos(latRad) * Math.cos(decRad) * Math.cos(hourAngleRad);
  const alt = Math.asin(Math.max(-0.1, Math.min(1, sinAlt)));

  const cosAz =
    (Math.sin(decRad) - Math.sin(alt) * Math.sin(latRad)) /
    (Math.cos(alt) * Math.cos(latRad) + 1e-6);
  let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  if (hour > 12) az = 2 * Math.PI - az;

  const dist = 420;
  const x = dist * Math.cos(alt) * Math.sin(az);
  const y = Math.max(14, dist * Math.sin(alt));
  const z = -dist * Math.cos(alt) * Math.cos(az);
  return [x, y, z];
}

export const Scene3D = forwardRef<Scene3DHandle, Scene3DProps>((props, ref) => {
  const exportGroupRef = useRef<THREE.Group | null>(null);

  useImperativeHandle(ref, () => ({
    exportGLB: (filename: string) => {
      if (!exportGroupRef.current) return;
      const exporter = new GLTFExporter();
      exporter.parse(
        exportGroupRef.current,
        (result) => {
          const blob =
            result instanceof ArrayBuffer
              ? new Blob([result], { type: 'model/gltf-binary' })
              : new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(url);
        },
        (err) => {
          console.error('Error al exportar GLB:', err);
        },
        { binary: true }
      );
    },
  }));

  const sunPos = useMemo(
    () => computeSunPosition(props.solarHour, props.solarSeason),
    [props.solarHour, props.solarSeason]
  );

  const footprintPoints = useMemo(() => {
    const pts = props.allTowers.map((t) => {
      const y = getTerrainHeight(t.position.local_x, t.position.local_z, props.terrainMode) + 0.55;
      return new THREE.Vector3(t.position.local_x, y, t.position.local_z);
    });
    if (pts.length > 0) pts.push(pts[0].clone());
    return pts;
  }, [props.allTowers, props.terrainMode]);

  const sunIntensity = useMemo(() => {
    const norm = Math.max(0.18, Math.min(1, sunPos[1] / 260));
    return 0.75 + norm * 1.55;
  }, [sunPos]);

  const fogColor = props.solarHour < 8 || props.solarHour > 18 ? '#d4b499' : '#c9d9ea';

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [-115, 78, 150], fov: 44, near: 0.4, far: 14000 }}
      gl={{
        antialias: true,
        preserveDrawingBuffer: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
    >
      <color attach="background" args={[fogColor]} />
      <fog attach="fog" args={[fogColor, 1800, 6800]} />

      <Sky
        distance={12000}
        sunPosition={sunPos}
        turbidity={5.5}
        rayleigh={1.3}
        mieCoefficient={0.0045}
        mieDirectionalG={0.82}
      />

      {/* Iluminación ambiental PBR física sin dependencias externas (sky + sun + tierra ocre) */}
      <Environment resolution={256} frames={1} environmentIntensity={0.48}>
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#cfe6ff"
          scale={20}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={3.0}
          color="#fff1d6"
          scale={8}
          position={[10, 8, 6]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#9c7e5a"
          scale={[30, 30, 1]}
          position={[0, -10, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.28} />
      <hemisphereLight args={['#e0f2fe', '#7c6952', 0.52]} />
      <directionalLight
        position={sunPos}
        intensity={sunIntensity}
        color={props.solarHour < 8.5 || props.solarHour > 17.5 ? '#ffd6a5' : '#fff8ed'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-camera-left={-220}
        shadow-camera-right={220}
        shadow-camera-top={220}
        shadow-camera-bottom={-220}
        shadow-camera-near={10}
        shadow-camera-far={950}
      />

      <group ref={exportGroupRef} name={`QALAT_AlcalaLaVieja_${props.phase}`}>
        <TerrainMesh
          terrainMode={props.terrainMode}
          mapStyle={props.mapStyle}
          opacity={props.terrainOpacity}
          showContours={props.showContours}
          showLandmarks={props.showLandmarks}
          cisternCutaway={props.cisternCutaway}
          measureActive={props.measureActive}
          onMeasureClick={props.onMeasureClick}
        />

        {props.showFootprint && footprintPoints.length > 2 && (
          <Line
            points={footprintPoints}
            color="#f59e0b"
            lineWidth={2.4}
            dashed
            dashSize={3}
            gapSize={1.5}
          />
        )}

        {props.elements.map((el) => (
          <FortressElement
            key={el.id}
            element={el}
            phase={props.phase}
            vizMode={props.vizMode}
            selected={props.selectedId === el.id}
            showRuinsOverlay={props.showRuinsOverlay}
            cisternCutaway={props.cisternCutaway}
            terrainMode={props.terrainMode}
            params={props.params}
            measureActive={props.measureActive}
            onSelect={props.onSelectElement}
            onMeasureClick={props.onMeasureClick}
          />
        ))}
      </group>

      <RegionalCityContext
        mapStyle={props.mapStyle}
        showModernCity={props.showModernCity}
        showLandmarks={props.showLandmarks}
        terrainMode={props.terrainMode}
        userGeo={props.userGeo}
        onSelectCityLandmark={props.onSelectCityLandmark}
      />

      {/* Marcadores 3D numerados de la Audioguía Científica (1–6) */}
      {props.audioGuideOpen &&
        AUDIO_TOUR_STOPS.map((st, idx) => {
          const y = getTerrainHeight(st.localX, st.localZ, props.terrainMode) + 12.5;
          const isActive = idx === props.activeTourStopIndex;
          return (
            <Html key={st.id} position={[st.localX, y, st.localZ]} center zIndexRange={[10, 0]}>
              <button
                className={`tour-pin-3d ${isActive ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  props.onSelectTourStop(idx);
                }}
                title={`Parada ${st.number}: ${st.title}`}
              >
                {st.number}
              </button>
            </Html>
          );
        })}

      <VisitRoute3D
        route={props.activeVisitRoute}
        terrainMode={props.terrainMode}
        animateWalker={props.animateRouteWalker}
      />

      <MeasurementTool points={props.measurePoints} />

      <CameraRig
        mode={props.cameraMode}
        terrainMode={props.terrainMode}
        focusTarget={props.focusTarget}
        command={props.cameraCommand}
        onTelemetry={props.onTelemetry}
      />
    </Canvas>
  );
});

Scene3D.displayName = 'Scene3D';
