import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Html, Lightformer, Line, Sky, Stars } from '@react-three/drei';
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
import { Siege1118Overlay, ViewshedOrigin } from './Siege1118Overlay';
import { PhotogrammetryConfig, PhotogrammetryOverlay } from './PhotogrammetryOverlay';
import { CadPlanOverlay, ImportedCadFeature } from './CadPlanOverlay';
import { CityLandmark, GeoLocationState } from '../utils/geo';
import { AUDIO_TOUR_STOPS } from '../data/audioTour';
import { VisitRoute } from '../data/visitRoutes';

export interface Scene3DHandle {
  exportGLB: (filename: string) => void;
  capturePostcard: (phaseLabel: string, coordText: string, filename: string) => void;
}

interface Scene3DProps {
  elements: ArchitecturalElement[];
  splitRightElements: ArchitecturalElement[];
  allTowers: ArchitecturalElement[];
  phase: PhaseId;
  splitActive: boolean;
  splitPercent: number;
  splitRightPhase: PhaseId;
  demVersion: number;
  photogrammetry: PhotogrammetryConfig;
  cadFeatures: ImportedCadFeature[];
  cameraMode: CameraMode;
  vizMode: VisualizationMode;
  colorblindPalette: boolean;
  mapStyle: MapStyle;
  selectedId: string | null;
  showRuinsOverlay: boolean;
  showFootprint: boolean;
  cisternCutaway: boolean;
  cisternWaterLevelM: number;
  clippingEnabled: boolean;
  clipY: number;
  clipZ: number;
  clipX: number;
  graphicsQuality: 'high' | 'lite';
  terrainMode: TerrainMode;
  terrainOpacity: number;
  showContours: boolean;
  showLandmarks: boolean;
  showModernCity: boolean;
  showSiege1118: boolean;
  viewshedOrigin: ViewshedOrigin;
  valleyMist: boolean;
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
  const alt = Math.asin(Math.max(-0.35, Math.min(1, sinAlt)));

  const cosAz =
    (Math.sin(decRad) - Math.sin(alt) * Math.sin(latRad)) /
    (Math.cos(alt) * Math.cos(latRad) + 1e-6);
  let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  if (hour > 12) az = 2 * Math.PI - az;

  const dist = 420;
  const x = dist * Math.cos(alt) * Math.sin(az);
  const y = dist * Math.sin(alt);
  const z = -dist * Math.cos(alt) * Math.cos(az);
  return [x, y, z];
}

/**
 * Antorchas / hogueras nocturnas medievales en la Puerta Suroeste y torres clave (Issue #14)
 */
const MedievalNightTorches: React.FC<{ active: boolean; phase: PhaseId; terrainMode: TerrainMode }> = ({
  active,
  phase,
  terrainMode,
}) => {
  const lightRef1 = useRef<THREE.PointLight>(null);
  const lightRef2 = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (!active) return;
    const t = clock.getElapsedTime();
    if (lightRef1.current) {
      lightRef1.current.intensity = 38 + Math.sin(t * 7.5) * 6 + Math.cos(t * 13) * 3;
    }
    if (lightRef2.current) {
      lightRef2.current.intensity = 32 + Math.cos(t * 6.2) * 5;
    }
  });

  if (!active || phase === 'present') return null;

  const torchSpots: [number, number, number][] = [
    [-40, getTerrainHeight(-40, 48, terrainMode) + 4.8, 48], // Puerta SO Oeste
    [-30, getTerrainHeight(-30, 50, terrainMode) + 4.8, 50], // Puerta SO Este
    [-44, getTerrainHeight(-44, 44, terrainMode) + 11.4, 44], // Torre 5
    [-26, getTerrainHeight(-26, 52, terrainMode) + 11.4, 52], // Torre 6
    [38, getTerrainHeight(38, -54, terrainMode) + 9.4, -54], // Torre 1
  ];
  if (phase === '1400') {
    torchSpots.push([-14, getTerrainHeight(-14, 62, terrainMode) + 14.2, 62]); // Albarrana
  }

  return (
    <group name="QALAT_Antorchas_Nocturnas">
      <pointLight
        ref={lightRef1}
        position={[-35, getTerrainHeight(-35, 49, terrainMode) + 6, 49]}
        color="#ff9333"
        intensity={40}
        distance={85}
        decay={1.8}
      />
      <pointLight
        ref={lightRef2}
        position={[4, getTerrainHeight(4, -14, terrainMode) + 8, -14]}
        color="#ff8c2e"
        intensity={30}
        distance={75}
        decay={1.8}
      />
      {torchSpots.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <coneGeometry args={[0.45, 1.35, 8]} />
          <meshBasicMaterial color="#ffb347" />
        </mesh>
      ))}
    </group>
  );
};

export const Scene3D = forwardRef<Scene3DHandle, Scene3DProps>((props, ref) => {
  const exportGroupRef = useRef<THREE.Group | null>(null);
  const canvasDomRef = useRef<HTMLCanvasElement | null>(null);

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
    capturePostcard: (phaseLabel: string, coordText: string, filename: string) => {
      const srcCanvas = canvasDomRef.current;
      if (!srcCanvas) return;
      const out = document.createElement('canvas');
      out.width = srcCanvas.width;
      out.height = srcCanvas.height;
      const ctx = out.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(srcCanvas, 0, 0);

      // Scientific postcard footer strip
      const barH = Math.max(46, Math.round(out.height * 0.065));
      ctx.fillStyle = 'rgba(12, 16, 23, 0.86)';
      ctx.fillRect(0, out.height - barH, out.width, barH);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, out.height - barH, out.width, 3);

      const fontSize = Math.max(14, Math.round(barH * 0.34));
      ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`QALAT · Alcalá la Vieja (Qal'at 'Abd al-Salam) — ${phaseLabel}`, 18, out.height - barH * 0.42);

      ctx.font = `500 ${Math.round(fontSize * 0.85)}px ui-monospace, monospace`;
      ctx.fillStyle = '#cbd5e1';
      ctx.textAlign = 'right';
      ctx.fillText(coordText, out.width - 18, out.height - barH * 0.42);

      const a = document.createElement('a');
      a.href = out.toDataURL('image/png');
      a.download = filename;
      a.click();
    },
  }));

  const sunPos = useMemo(
    () => computeSunPosition(props.solarHour, props.solarSeason),
    [props.solarHour, props.solarSeason]
  );

  const isNight = props.solarHour < 6.2 || props.solarHour > 20.0;
  const isTwilight = !isNight && (props.solarHour < 7.8 || props.solarHour > 18.2);

  const footprintPoints = useMemo(() => {
    const pts = props.allTowers.map((t) => {
      const y = getTerrainHeight(t.position.local_x, t.position.local_z, props.terrainMode) + 0.55;
      return new THREE.Vector3(t.position.local_x, y, t.position.local_z);
    });
    if (pts.length > 0) pts.push(pts[0].clone());
    return pts;
  }, [props.allTowers, props.terrainMode]);

  const sunIntensity = useMemo(() => {
    if (isNight) return 0.35; // Moonlight
    const norm = Math.max(0.15, Math.min(1, sunPos[1] / 260));
    return 0.75 + norm * 1.55;
  }, [sunPos, isNight]);

  const bgColor = isNight ? '#060a14' : isTwilight ? '#cf9e7e' : '#c9d9ea';
  const fogNear = props.valleyMist ? 320 : 1800;
  const fogFar = props.valleyMist ? 2600 : 6800;

  const clippingPlanes = useMemo(() => {
    if (!props.clippingEnabled) return [];
    return [
      new THREE.Plane(new THREE.Vector3(0, -1, 0), props.clipY),
      new THREE.Plane(new THREE.Vector3(0, 0, -1), props.clipZ),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), props.clipX),
    ];
  }, [props.clippingEnabled, props.clipY, props.clipZ, props.clipX]);

  const splitWorldX = ((props.splitPercent - 50) / 50) * 85;
  const leftSplitPlanes = useMemo(
    () =>
      props.splitActive
        ? [...clippingPlanes, new THREE.Plane(new THREE.Vector3(-1, 0, 0), splitWorldX)]
        : clippingPlanes,
    [props.splitActive, clippingPlanes, splitWorldX]
  );
  const rightSplitPlanes = useMemo(
    () =>
      props.splitActive
        ? [...clippingPlanes, new THREE.Plane(new THREE.Vector3(1, 0, 0), -splitWorldX)]
        : [],
    [props.splitActive, clippingPlanes, splitWorldX]
  );

  return (
    <Canvas
      shadows={props.graphicsQuality === 'high' ? 'percentage' : false}
      dpr={props.graphicsQuality === 'high' ? [1, 2] : [1, 1]}
      camera={{ position: [-115, 78, 150], fov: 44, near: 0.4, far: 14000 }}
      gl={{
        antialias: true,
        preserveDrawingBuffer: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: isNight ? 0.92 : 1.05,
      }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
        canvasDomRef.current = gl.domElement;
      }}
    >
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, fogNear, fogFar]} />

      {!isNight ? (
        <Sky
          distance={12000}
          sunPosition={[sunPos[0], Math.max(8, sunPos[1]), sunPos[2]]}
          turbidity={isTwilight ? 8.5 : 5.5}
          rayleigh={isTwilight ? 2.4 : 1.3}
          mieCoefficient={0.0045}
          mieDirectionalG={0.82}
        />
      ) : (
        <Stars radius={1600} depth={120} count={3000} factor={5} saturation={0.2} fade />
      )}

      {/* Iluminación ambiental PBR física sin dependencias externas */}
      <Environment resolution={256} frames={1} environmentIntensity={isNight ? 0.14 : 0.48}>
        <Lightformer
          form="ring"
          intensity={isNight ? 0.6 : 1.6}
          color={isNight ? '#4768a8' : '#cfe6ff'}
          scale={20}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={isNight ? 0.4 : 3.0}
          color={isNight ? '#93c5fd' : '#fff1d6'}
          scale={8}
          position={[10, 8, 6]}
        />
        <Lightformer
          form="rect"
          intensity={isNight ? 0.2 : 0.9}
          color="#9c7e5a"
          scale={[30, 30, 1]}
          position={[0, -10, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={isNight ? 0.16 : 0.28} color={isNight ? '#8ab4f8' : '#ffffff'} />
      <hemisphereLight
        args={[isNight ? '#1e3a5f' : '#e0f2fe', isNight ? '#1c1917' : '#7c6952', isNight ? 0.28 : 0.52]}
      />
      <directionalLight
        position={isNight ? [-220, 260, 180] : [sunPos[0], Math.max(14, sunPos[1]), sunPos[2]]}
        intensity={sunIntensity}
        color={isNight ? '#a5c4f7' : isTwilight ? '#ffbe86' : '#fff8ed'}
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

      {/* Neblina matinal translúcida sobre la vega del Henares (Issue #14) */}
      {props.valleyMist && (
        <mesh position={[0, -45, -215]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1800, 380]} />
          <meshBasicMaterial color={isNight ? '#334155' : '#e2e8f0'} transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}

      <MedievalNightTorches active={isNight || isTwilight} phase={props.phase} terrainMode={props.terrainMode} />

      <group ref={exportGroupRef} name={`QALAT_AlcalaLaVieja_${props.phase}`}>
        <TerrainMesh
          terrainMode={props.terrainMode}
          demVersion={props.demVersion}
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

        <CadPlanOverlay features={props.cadFeatures} terrainMode={props.terrainMode} />
        <PhotogrammetryOverlay config={props.photogrammetry} />

        {props.elements.map((el) => (
          <FortressElement
            key={`L-${el.id}`}
            element={el}
            phase={props.phase}
            vizMode={props.vizMode}
            colorblindPalette={props.colorblindPalette}
            selected={props.selectedId === el.id}
            showRuinsOverlay={props.showRuinsOverlay}
            cisternCutaway={props.cisternCutaway}
            cisternWaterLevelM={props.cisternWaterLevelM}
            clippingPlanes={leftSplitPlanes}
            terrainMode={props.terrainMode}
            params={props.params}
            measureActive={props.measureActive}
            onSelect={props.onSelectElement}
            onMeasureClick={props.onMeasureClick}
          />
        ))}

        {/* Mitad derecha del Comparador Split-Screen (Issue #5) */}
        {props.splitActive &&
          props.splitRightElements.map((el) => (
            <FortressElement
              key={`R-${el.id}`}
              element={el}
              phase={props.splitRightPhase}
              vizMode={props.vizMode}
              colorblindPalette={props.colorblindPalette}
              selected={props.selectedId === el.id}
              showRuinsOverlay={false}
              cisternCutaway={props.cisternCutaway}
              cisternWaterLevelM={props.cisternWaterLevelM}
              clippingPlanes={rightSplitPlanes}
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

      <Siege1118Overlay
        visible={props.showSiege1118}
        origin={props.viewshedOrigin}
        terrainMode={props.terrainMode}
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
