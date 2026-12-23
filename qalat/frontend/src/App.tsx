import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  Building2,
  Camera,
  Check,
  CloudFog,
  Columns,
  Compass,
  Crosshair,
  GraduationCap,
  Headphones,
  Landmark,
  Layers,
  LocateFixed,
  Minus,
  Moon,
  Navigation,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  PersonStanding,
  Plus,
  Route,
  Search,
  Share2,
  Sun,
  Sunrise,
  X,
} from 'lucide-react';
import elementsData from '../../data/evidence/elements.json';
import phasesData from '../../data/historical_phases/phases.json';
import bibliographyData from '../../research/publications/bibliography.json';
import footprintGeoJson from '../../data/geometry/fortress_footprint.geojson?raw';
import {
  ArchitecturalElement,
  BibliographicSource,
  CameraMode,
  EVIDENCE_META,
  HistoricalPhase,
  HypothesisPreset,
  MeasurePoint,
  PhaseId,
  ReconstructionParams,
  TerrainMode,
  VisualizationMode,
  localToUtm,
} from './types/qalat';
import { MapStyle } from './utils/mapTiles';
import { Lang, UI_STRINGS } from './utils/i18n';
import {
  CityLandmark,
  GeoLocationState,
  MODERN_CITY_LANDMARKS,
  computeDistanceAndBearingToSite,
  latLonToLocal,
  localToLatLon,
} from './utils/geo';
import { Scene3D, Scene3DHandle } from './components/Scene3D';
import { ControlPanel } from './components/ControlPanel';
import { InspectorPanel } from './components/InspectorPanel';
import { TimelineBar } from './components/TimelineBar';
import { AudioGuidePanel } from './components/AudioGuidePanel';
import { RoutesPanel } from './components/RoutesPanel';
import { ElevationProfileCard } from './components/ElevationProfileCard';
import { CisternHydrologyCard } from './components/CisternHydrologyCard';
import { GlossaryEntry, GlossaryModal } from './components/GlossaryModal';
import { SplitScreenOverlay } from './components/SplitScreenOverlay';
import { PhotogrammetryConfig } from './components/PhotogrammetryOverlay';
import { ImportedCadFeature } from './components/CadPlanOverlay';
import { ViewshedOrigin } from './components/Siege1118Overlay';
import { RealDemGrid, setRealDemGrid } from './utils/terrain';
import { CameraCommand, CameraFocusTarget, CameraTelemetry } from './components/CameraRig';
import { AUDIO_TOUR_STOPS, TourStop } from './data/audioTour';
import { VISIT_ROUTES, VisitRoute, RouteWaypoint } from './data/visitRoutes';

const ALL_ELEMENTS = elementsData as unknown as ArchitecturalElement[];
const PHASES = phasesData.phases as unknown as HistoricalPhase[];
const SOURCES = bibliographyData.sources as unknown as BibliographicSource[];

const MAP_STYLE_OPTIONS: { id: MapStyle; label: string; title?: string }[] = [
  { id: 'satellite', label: 'Satélite', title: 'Ortofoto satelital global' },
  { id: 'pnoa', label: 'PNOA IGN', title: 'Ortofoto oficial IGN PNOA Máxima Actualidad' },
  { id: 'vuelo_1956', label: '1956', title: 'Ortofoto histórica Vuelo Americano 1956–1957 (IGN)' },
  { id: 'ign_mtn', label: 'MTN IGN', title: 'Mapa Topográfico Nacional Raster (IGN)' },
  { id: 'hybrid', label: 'Híbrido', title: 'Satélite + toponimia' },
  { id: 'geomorph', label: 'Relieve', title: 'Sombreado geomorfológico arqueológico' },
];

function readInitialUrlParams() {
  if (typeof window === 'undefined') return {};
  const sp = new URLSearchParams(window.location.search);
  const validPhases: PhaseId[] = ['850_hyp', '980', '1100', '1120', '1300', '1400', 'present'];
  const validMaps: MapStyle[] = ['satellite', 'pnoa', 'vuelo_1956', 'ign_mtn', 'hybrid', 'topo', 'geomorph'];
  const p = sp.get('phase') as PhaseId | null;
  const m = sp.get('map') as MapStyle | null;
  const v = sp.get('viz') as VisualizationMode | null;
  const h = sp.get('hour');
  return {
    phase: p && validPhases.includes(p) ? p : undefined,
    mapStyle: m && validMaps.includes(m) ? m : undefined,
    vizMode: v === 'material' || v === 'evidence' ? v : undefined,
    selectedId: sp.get('el') || undefined,
    solarHour: h && Number.isFinite(parseFloat(h)) ? Math.max(0, Math.min(23.75, parseFloat(h))) : undefined,
    showSiege1118: sp.get('siege') === '1',
  };
}

export function App() {
  const sceneRef = useRef<Scene3DHandle | null>(null);
  const initialUrl = useMemo(() => readInitialUrlParams(), []);

  const [phase, setPhase] = useState<PhaseId>(initialUrl.phase ?? '980');
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [vizMode, setVizMode] = useState<VisualizationMode>(initialUrl.vizMode ?? 'material');
  const [mapStyle, setMapStyle] = useState<MapStyle>(initialUrl.mapStyle ?? 'satellite');
  const [showModernCity, setShowModernCity] = useState(true);
  const [showSiege1118, setShowSiege1118] = useState(Boolean(initialUrl.showSiege1118));
  const [viewshedOrigin, setViewshedOrigin] = useState<ViewshedOrigin>('malvecino');
  const [valleyMist, setValleyMist] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [cisternWaterLevelM, setCisternWaterLevelM] = useState(4.2);
  const [garrisonSize, setGarrisonSize] = useState(80);
  const [clippingEnabled, setClippingEnabled] = useState(false);
  const [clipY, setClipY] = useState(14.0);
  const [clipZ, setClipZ] = useState(85.0);
  const [clipX, setClipX] = useState(85.0);
  const [graphicsQuality, setGraphicsQuality] = useState<'high' | 'lite'>('high');
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [classroomMode, setClassroomMode] = useState(false);
  const [lang, setLang] = useState<Lang>('es');
  const [colorblindPalette, setColorblindPalette] = useState(false);
  const [splitActive, setSplitActive] = useState(false);
  const [splitPercent, setSplitPercent] = useState(50);
  const [splitRightPhase, setSplitRightPhase] = useState<PhaseId>('present');
  const [realDemLoaded, setRealDemLoaded] = useState(false);
  const [demVersion, setDemVersion] = useState(0);
  const [cadFeatures, setCadFeatures] = useState<ImportedCadFeature[]>([]);
  const [photogrammetry, setPhotogrammetry] = useState<PhotogrammetryConfig>({
    url: null,
    filename: '',
    opacity: 0.9,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    offsetZ: 0,
    visible: true,
  });
  const [hideSpeculative, setHideSpeculative] = useState(false);
  const [showRuinsOverlay, setShowRuinsOverlay] = useState(false);
  const [showFootprint, setShowFootprint] = useState(true);
  const [cisternCutaway, setCisternCutaway] = useState(false);
  const [terrainMode, setTerrainMode] = useState<TerrainMode>('present');
  const [terrainOpacity, setTerrainOpacity] = useState(1.0);
  const [showContours, setShowContours] = useState(false);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [solarHour, setSolarHour] = useState(initialUrl.solarHour ?? 11.0);
  const [solarSeason, setSolarSeason] = useState<'summer' | 'equinox' | 'winter'>('equinox');
  const [hypothesis, setHypothesis] = useState<HypothesisPreset>('caliphal_standard');
  const [params, setParams] = useState<ReconstructionParams>({
    wallHeightDelta: 0,
    towerHeightDelta: 0,
    merlonStyle: 'caliphal_merlons',
    showUncertaintyEnvelope: false,
  });

  // Paneles plegables y buscador tipo Google Maps
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Estado de geolocalización GPS y Audioguía científica
  const [userGeo, setUserGeo] = useState<GeoLocationState | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [showGeoCard, setShowGeoCard] = useState(false);
  const [audioGuideOpen, setAudioGuideOpen] = useState(false);
  const [activeTourStopIndex, setActiveTourStopIndex] = useState(0);
  const [gpsProximityEnabled, setGpsProximityEnabled] = useState(false);
  const [nearestStopInfo, setNearestStopInfo] = useState<{ stop: TourStop; distanceM: number } | null>(null);
  const lastAutoTriggeredStopRef = useRef<number | null>(null);

  // Estado de Rutas de Visita desde lugares conocidos de Alcalá de Henares
  const [routesPanelOpen, setRoutesPanelOpen] = useState(false);
  const [activeVisitRoute, setActiveVisitRoute] = useState<VisitRoute | null>(null);
  const [animateRouteWalker, setAnimateRouteWalker] = useState(true);

  const [selectedId, setSelectedId] = useState<string | null>(initialUrl.selectedId ?? 'T5');
  const [measureActive, setMeasureActive] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<MeasurePoint[]>([]);
  const [focusTarget, setFocusTarget] = useState<CameraFocusTarget | null>(null);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [telemetry, setTelemetry] = useState<CameraTelemetry>({
    x: -115,
    y: 78,
    z: 150,
    azimuthDeg: -37,
    distanceM: 205,
    is2D: false,
  });

  const allTowers = useMemo(
    () => ALL_ELEMENTS.filter((el) => el.category === 'tower'),
    []
  );

  const visibleElements = useMemo(() => {
    return ALL_ELEMENTS.filter((el) => {
      if (!el.active_phases.includes(phase)) return false;
      if (hideSpeculative && EVIDENCE_META[el.evidence_level].isSpeculative) return false;
      if (hypothesis === 'open_albacar' && el.category === 'internal') return false;
      return true;
    });
  }, [phase, hideSpeculative, hypothesis]);

  const splitRightElements = useMemo(() => {
    if (!splitActive) return [];
    return ALL_ELEMENTS.filter((el) => {
      if (!el.active_phases.includes(splitRightPhase)) return false;
      if (hideSpeculative && EVIDENCE_META[el.evidence_level].isSpeculative) return false;
      return true;
    });
  }, [splitActive, splitRightPhase, hideSpeculative]);

  const handleImportDemFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RealDemGrid;
        if (parsed.grid_width && parsed.elevations_m?.length) {
          setRealDemGrid(parsed);
          setRealDemLoaded(true);
          setDemVersion((v) => v + 1);
        }
      } catch (e) {
        console.error('Error al importar MDT JSON:', e);
      }
    };
    reader.readAsText(file);
  };

  const handleImportCadGeoJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const gj = JSON.parse(String(reader.result));
        const feats: ImportedCadFeature[] = [];
        for (const f of gj.features ?? []) {
          const g = f.geometry;
          if (!g) continue;
          if (g.type === 'Polygon') {
            feats.push({ id: f.properties?.id ?? `cad-${feats.length}`, rings: g.coordinates });
          } else if (g.type === 'LineString') {
            feats.push({ id: f.properties?.id ?? `cad-${feats.length}`, rings: [g.coordinates] });
          } else if (g.type === 'MultiPolygon') {
            for (const poly of g.coordinates) {
              feats.push({ id: f.properties?.id ?? `cad-${feats.length}`, rings: poly });
            }
          }
        }
        setCadFeatures(feats);
      } catch (e) {
        console.error('Error al importar GeoJSON CAD:', e);
      }
    };
    reader.readAsText(file);
  };

  const handleImportPhotogrammetry = (file: File) => {
    const url = URL.createObjectURL(file);
    setPhotogrammetry((prev) => ({
      ...prev,
      url,
      filename: file.name,
      visible: true,
    }));
  };

  // Búsqueda unificada: estructuras de la fortaleza + hitos de la ciudad actual de Alcalá de Henares
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchedCity = MODERN_CITY_LANDMARKS.filter(
      (lm) => !q || lm.name.toLowerCase().includes(q) || lm.subtitle.toLowerCase().includes(q)
    ).slice(0, q ? 5 : 3);

    const matchedEls = ALL_ELEMENTS.filter(
      (el) =>
        !q ||
        el.id.toLowerCase().includes(q) ||
        el.name.toLowerCase().includes(q) ||
        el.category.toLowerCase().includes(q)
    ).slice(0, q ? 8 : 5);

    return { matchedCity, matchedEls };
  }, [searchQuery]);

  const selectedElement = useMemo(
    () => ALL_ELEMENTS.find((e) => e.id === selectedId) ?? null,
    [selectedId]
  );

  const flyToElement = (el: ArchitecturalElement) => {
    setCameraMode('orbit');
    setSelectedId(el.id);
    setRightOpen(true);
    if (!el.active_phases.includes(phase)) {
      setPhase(el.origin_phase);
    }
    const { local_x: x, local_z: z } = el.position;
    setFocusTarget({
      position: [x - 28, 26, z + 34],
      target: [x, 2, z],
      nonce: Date.now(),
    });
  };

  const flyToCityLandmark = (lm: CityLandmark) => {
    setCameraMode('orbit');
    setShowModernCity(true);
    // Posicionar cámara en ángulo panorámico mostrando tanto el hito urbano como Alcalá la Vieja
    setFocusTarget({
      position: [lm.localX * 0.65, 380, lm.localZ * 0.65 + 750],
      target: [lm.localX * 0.45, -35, lm.localZ * 0.45],
      nonce: Date.now(),
    });
  };

  const flyToCityOverview = () => {
    setCameraMode('orbit');
    setShowModernCity(true);
    // Vista panorámica regional: Alcalá la Vieja en primer plano y toda Alcalá de Henares al oeste/norte
    setFocusTarget({
      position: [480, 560, 1250],
      target: [-950, -35, 20],
      nonce: Date.now(),
    });
  };

  const activateTourStop = (index: number) => {
    const st = AUDIO_TOUR_STOPS[index];
    if (!st) return;
    setActiveTourStopIndex(index);
    setAudioGuideOpen(true);
    setRoutesPanelOpen(false);
    setShowGeoCard(false);
    setCameraMode('orbit');
    setPhase(st.phase);
    setSelectedId(st.targetElementId);
    setCisternCutaway(Boolean(st.openCisternCutaway));
    setVizMode(st.vizMode ?? 'material');
    if (st.showModernCity !== undefined) setShowModernCity(st.showModernCity);
    setFocusTarget({
      position: st.cameraPosition,
      target: st.cameraTarget,
      nonce: Date.now(),
    });
  };

  const handleSelectVisitRoute = (route: VisitRoute | null) => {
    setActiveVisitRoute(route);
    if (!route) return;
    setRoutesPanelOpen(true);
    setAudioGuideOpen(false);
    setShowGeoCard(false);
    setShowModernCity(true);
    setCameraMode('orbit');
    setFocusTarget({
      position: route.overviewCam,
      target: route.overviewTarget,
      nonce: Date.now(),
    });
  };

  const handleFocusWaypoint = (wp: RouteWaypoint) => {
    setCameraMode('orbit');
    setShowModernCity(true);
    const isInner = Math.abs(wp.localX) < 515 && Math.abs(wp.localZ) < 515;
    setFocusTarget({
      position: [wp.localX - 110, isInner ? 95 : 140, wp.localZ + 180],
      target: [wp.localX, isInner ? 0 : -52, wp.localZ],
      nonce: Date.now(),
    });
  };

  // Seguimiento GPS en vivo (watchPosition) para disparar paradas in situ (< 30 m)
  useEffect(() => {
    if (!gpsProximityEnabled || !('geolocation' in navigator)) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { localX, localZ } = latLonToLocal(pos.coords.latitude, pos.coords.longitude);
        const { distanceKm, bearingDeg, bearingLabel } = computeDistanceAndBearingToSite(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setUserGeo({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracyM: pos.coords.accuracy,
          distanceKm,
          bearingDeg,
          bearingLabel,
          localX,
          localZ,
          inMapBounds: Math.abs(localX) <= 3300 && Math.abs(localZ) <= 3300,
          isSimulated: false,
        });

        let bestIdx = 0;
        let bestDist = Infinity;
        AUDIO_TOUR_STOPS.forEach((st, idx) => {
          const d = Math.hypot(localX - st.localX, localZ - st.localZ);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        setNearestStopInfo({ stop: AUDIO_TOUR_STOPS[bestIdx], distanceM: bestDist });
        if (bestDist <= AUDIO_TOUR_STOPS[bestIdx].triggerRadiusM && lastAutoTriggeredStopRef.current !== bestIdx) {
          lastAutoTriggeredStopRef.current = bestIdx;
          activateTourStop(bestIdx);
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gpsProximityEnabled]);

  const simulateArrivalAtStop = (index: number) => {
    const st = AUDIO_TOUR_STOPS[index];
    if (!st) return;
    applyGeoPosition(st.lat, st.lon, 6, true);
    setNearestStopInfo({ stop: st, distanceM: 4 });
    activateTourStop(index);
  };

  const applyGeoPosition = (lat: number, lon: number, accuracyM: number, isSimulated = false) => {
    const { localX, localZ } = latLonToLocal(lat, lon);
    const { distanceKm, bearingDeg, bearingLabel } = computeDistanceAndBearingToSite(lat, lon);
    const inMapBounds = Math.abs(localX) <= 3300 && Math.abs(localZ) <= 3300;
    const state: GeoLocationState = {
      lat,
      lon,
      accuracyM,
      distanceKm,
      bearingDeg,
      bearingLabel,
      localX,
      localZ,
      inMapBounds,
      isSimulated,
    };
    setUserGeo(state);
    setGeoError(null);
    setShowGeoCard(true);

    if (inMapBounds) {
      setCameraMode('orbit');
      setShowModernCity(true);
      setFocusTarget({
        position: [localX - 90, 140, localZ + 180],
        target: [localX, Math.abs(localX) < 520 ? 0 : -55, localZ],
        nonce: Date.now(),
      });
    }
  };

  const requestRealGeolocation = () => {
    setShowGeoCard(true);
    if (!('geolocation' in navigator)) {
      setGeoError('Tu navegador no soporta geolocalización GPS.');
      return;
    }
    setGeoLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        applyGeoPosition(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, false);
      },
      (err) => {
        setGeoLoading(false);
        setGeoError(
          err.code === 1
            ? 'Permiso de ubicación denegado. Puedes activar el GPS en el navegador o simular una visita in situ.'
            : 'No se pudo obtener la señal GPS actual. Puedes simular una visita in situ.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  const handleHypothesisChange = (h: HypothesisPreset) => {
    setHypothesis(h);
    if (h === 'emiral_9th_century') {
      setPhase('850_hyp');
      setHideSpeculative(false);
    } else if (h === 'caliphal_standard' || h === 'open_albacar') {
      setPhase('980');
    } else if (h === 'built_garrison') {
      setPhase('980');
      setHideSpeculative(false);
    }
  };

  const handleFocusPreset = (preset: 'overview' | 'gate' | 'cistern' | 'albarrana' | 'malvecino') => {
    setCameraMode('orbit');
    const nonce = Date.now();
    if (preset === 'overview') {
      setFocusTarget({ position: [-115, 78, 150], target: [0, 0, 0], nonce });
    } else if (preset === 'gate') {
      setFocusTarget({ position: [-58, 18, 86], target: [-35, 3, 48], nonce });
      setSelectedId('GATE-SW');
      setRightOpen(true);
    } else if (preset === 'cistern') {
      setFocusTarget({ position: [14, 10, 4], target: [4, -4, -14], nonce });
      setSelectedId('CISTERN-01');
      setRightOpen(true);
    } else if (preset === 'albarrana') {
      setPhase('1400');
      setFocusTarget({ position: [-62, 40, 128], target: [-10, 8, 48], nonce });
      setSelectedId('ALBARRANA-01');
      setRightOpen(true);
    } else if (preset === 'malvecino') {
      setShowSiege1118(true);
      setViewshedOrigin('malvecino');
      setFocusTarget({ position: [-300, 92, 145], target: [-20, 4, 25], nonce });
    }
  };

  const handleShareDeepLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('phase', phase);
    url.searchParams.set('map', mapStyle);
    url.searchParams.set('viz', vizMode);
    url.searchParams.set('hour', solarHour.toFixed(2));
    if (selectedId) url.searchParams.set('el', selectedId);
    if (showSiege1118) url.searchParams.set('siege', '1');
    else url.searchParams.delete('siege');

    window.history.replaceState({}, '', url.toString());
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url.toString()).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleCapturePostcard = () => {
    const ph = PHASES.find((p) => p.id === phase);
    const utmNow = localToUtm(telemetry.x, telemetry.y, telemetry.z);
    sceneRef.current?.capturePostcard(
      ph?.label ?? phase,
      `ETRS89/UTM 30N · X:${utmNow.utmX.toFixed(0)} Y:${utmNow.utmY.toFixed(0)} · Z:${utmNow.elevation.toFixed(0)}m`,
      `qalat_postal_${phase}.png`
    );
  };

  const handleCisternCutaway = (active: boolean) => {
    setCisternCutaway(active);
    if (active) handleFocusPreset('cistern');
  };

  const handleFocusGlossaryTerm = (entry: GlossaryEntry) => {
    setCameraMode('orbit');
    setPhase(entry.examplePhase);
    setSelectedId(entry.exampleElementId);
    setCisternCutaway(Boolean(entry.openCistern));
    setFocusTarget({
      position: entry.cameraPosition,
      target: entry.cameraTarget,
      nonce: Date.now(),
    });
  };

  const handleMeasureClick = (pt: THREE.Vector3) => {
    setMeasurePoints((prev) => {
      const nextPt = { x: pt.x, y: pt.y, z: pt.z };
      if (prev.length >= 2) return [nextPt];
      return [...prev, nextPt];
    });
  };

  const triggerCommand = (type: CameraCommand['type']) => {
    setCameraMode('orbit');
    setCameraCommand({ type, nonce: Date.now() });
  };

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const utm = localToUtm(telemetry.x, telemetry.y, telemetry.z);
  const camLatLon = localToLatLon(telemetry.x, telemetry.z);
  const scaleMeters = Math.max(10, Math.round((telemetry.distanceM * 0.22) / 10) * 10);
  const t = UI_STRINGS[lang];

  return (
    <div className="qalat-shell">
      {/* Barra superior estilo Google Maps */}
      <header className="hud-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'auto' }}>
          <button
            className="btn"
            style={{ height: 34, padding: '0 10px' }}
            onClick={() => setLeftOpen((v) => !v)}
            title="Mostrar/ocultar panel de controles arqueológicos"
          >
            {leftOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
            <span>{t.controls}</span>
          </button>

          {/* Buscador flotante: Fortaleza + Ciudad actual de Alcalá de Henares */}
          <div className="gmaps-search-box">
            <Search
              size={14}
              color="#94a3b8"
              style={{ position: 'absolute', left: 12, top: 10, pointerEvents: 'none' }}
            />
            <input
              className="gmaps-search-input"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchFocused && (
              <div className="gmaps-search-results">
                {searchResults.matchedCity.length > 0 && (
                  <div style={{ padding: '4px 10px', fontSize: 10, color: '#38bdf8', fontWeight: 700 }}>
                    ALCALÁ DE HENARES (CIUDAD ACTUAL)
                  </div>
                )}
                {searchResults.matchedCity.map((lm) => (
                  <button
                    key={lm.id}
                    className="gmaps-search-item"
                    onMouseDown={() => {
                      flyToCityLandmark(lm);
                      setSearchQuery(lm.name);
                      setSearchFocused(false);
                    }}
                  >
                    <span>
                      <Building2 size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                      <strong>{lm.name}</strong>
                    </span>
                    <span style={{ fontSize: 9, color: '#94a3b8' }}>{lm.subtitle.split('·')[1] ?? ''}</span>
                  </button>
                ))}
                {searchResults.matchedEls.length > 0 && (
                  <div style={{ padding: '4px 10px', fontSize: 10, color: '#fbbf24', fontWeight: 700 }}>
                    FORTALEZA DE ALCALÁ LA VIEJA
                  </div>
                )}
                {searchResults.matchedEls.map((el) => (
                  <button
                    key={el.id}
                    className="gmaps-search-item"
                    onMouseDown={() => {
                      flyToElement(el);
                      setSearchQuery(el.name);
                      setSearchFocused(false);
                    }}
                  >
                    <span>
                      <strong>{el.id}</strong> · {el.name}
                    </span>
                    <span
                      className="evidence-badge"
                      style={{ background: EVIDENCE_META[el.evidence_level].color, fontSize: 9 }}
                    >
                      {el.evidence_level}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {!classroomMode && (
          <div className="transparency-banner" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <AlertTriangle size={14} style={{ flexShrink: 0 }} />
            <span>
              <strong>{t.transparencyTitle}</strong> {t.transparencyBody}
            </span>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, pointerEvents: 'auto' }}>
          {/* Selector de idioma ES | EN | AR (Issue #18) */}
          <div style={{ display: 'flex', gap: 2, background: 'rgba(15,21,32,0.9)', border: '1px solid rgba(148,163,184,0.28)', borderRadius: 8, padding: 2 }}>
            {(['es', 'en', 'ar'] as Lang[]).map((code) => (
              <button
                key={code}
                className={`btn ${lang === code ? 'active' : ''}`}
                style={{ padding: '3px 6px', fontSize: 10, border: 'none' }}
                onClick={() => setLang(code)}
                title={`Cambiar idioma a ${code.toUpperCase()}`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="utm-telemetry" title="Coordenadas WGS84 y ETRS89 / UTM Huso 30N (EPSG:25830)">
            <Landmark size={11} color="#f59e0b" style={{ verticalAlign: 'middle', marginRight: 5 }} />
            {camLatLon.lat.toFixed(4)}° N, {Math.abs(camLatLon.lon).toFixed(4)}° O · UTM X:{utm.utmX.toFixed(0)} Y:{utm.utmY.toFixed(0)}
          </div>
          <button
            className={`btn ${copiedLink ? 'active' : ''}`}
            style={{ height: 34, padding: '0 9px' }}
            onClick={handleShareDeepLink}
            title="Copiar enlace profundo con la fase, mapa y estructura actual"
          >
            {copiedLink ? <Check size={14} /> : <Share2 size={14} />}
            <span>{copiedLink ? t.copied : t.share}</span>
          </button>
          <button
            className="btn"
            style={{ height: 34, padding: '0 9px' }}
            onClick={handleCapturePostcard}
            title="Descargar Postal 3D en PNG con pie científico y coordenadas EPSG:25830"
          >
            <Camera size={14} />
          </button>
          <button
            className="btn"
            style={{ height: 34, padding: '0 10px' }}
            onClick={() => setRightOpen((v) => !v)}
            title="Mostrar/ocultar ficha de evidencia"
          >
            <span>{t.card}</span>
            {rightOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
          </button>
        </div>
      </header>

      {/* Barra rápida flotante visible siempre: Día / Atardecer / Noche (estrellas y antorchas) / Niebla / Asedio 1118 */}
      <div className="quick-atmosphere-pill">
        <button
          className={`btn ${solarHour >= 8 && solarHour < 18 ? 'active' : ''}`}
          style={{ padding: '3px 8px', borderRadius: 999 }}
          onClick={() => setSolarHour(12.5)}
          title="Luz diurna (12:30)"
        >
          <Sun size={12} /> {t.day}
        </button>
        <button
          className={`btn ${solarHour >= 18 && solarHour <= 20 ? 'active' : ''}`}
          style={{ padding: '3px 8px', borderRadius: 999 }}
          onClick={() => setSolarHour(19.0)}
          title="Atardecer dorado con antorchas (19:00)"
        >
          <Sunrise size={12} /> {t.sunset}
        </button>
        <button
          className={`btn ${solarHour < 6.2 || solarHour > 20 ? 'active' : ''}`}
          style={{ padding: '3px 8px', borderRadius: 999 }}
          onClick={() => setSolarHour(22.5)}
          title="Noche estrellada con antorchas medievales (22:30)"
        >
          <Moon size={12} /> {t.night}
        </button>
        <button
          className={`btn ${valleyMist ? 'active' : ''}`}
          style={{ padding: '3px 8px', borderRadius: 999 }}
          onClick={() => setValleyMist((v) => !v)}
          title="Activar/desactivar neblina en el valle del Henares"
        >
          <CloudFog size={12} /> {t.mist}
        </button>
        <div style={{ width: 1, height: 16, background: 'rgba(148,163,184,0.3)' }} />
        <button
          className={`btn ${showSiege1118 ? 'active' : ''}`}
          style={{ padding: '3px 8px', borderRadius: 999 }}
          onClick={() => setShowSiege1118((v) => !v)}
          title="Activar/desactivar Cuenca Visual y Asedio de 1118 (Cerro Malvecino)"
        >
          <Crosshair size={12} /> {t.siege1118}
        </button>
        <button
          className={`btn ${splitActive ? 'active' : ''}`}
          style={{ padding: '3px 8px', borderRadius: 999 }}
          onClick={() => setSplitActive((v) => !v)}
          title="Comparador visual Split-Screen (cortinilla antes/después entre dos fases históricas)"
        >
          <Columns size={12} /> Comparar
        </button>
      </div>

      {/* Cortinilla del Comparador Visual Split-Screen (Issue #5) */}
      <SplitScreenOverlay
        active={splitActive}
        splitPercent={splitPercent}
        leftPhase={phase}
        rightPhase={splitRightPhase}
        phases={PHASES}
        onSplitChange={setSplitPercent}
        onLeftPhaseChange={setPhase}
        onRightPhaseChange={setSplitRightPhase}
        onClose={() => setSplitActive(false)}
      />

      {/* Escena 3D a pantalla completa */}
      <div className="qalat-canvas-wrap">
        <Scene3D
          ref={sceneRef}
          elements={visibleElements}
          splitRightElements={splitRightElements}
          allTowers={allTowers}
          phase={phase}
          splitActive={splitActive}
          splitPercent={splitPercent}
          splitRightPhase={splitRightPhase}
          demVersion={demVersion}
          photogrammetry={photogrammetry}
          cadFeatures={cadFeatures}
          cameraMode={cameraMode}
          vizMode={vizMode}
          colorblindPalette={colorblindPalette}
          mapStyle={mapStyle}
          selectedId={selectedId}
          showRuinsOverlay={showRuinsOverlay}
          showFootprint={showFootprint}
          cisternCutaway={cisternCutaway}
          cisternWaterLevelM={cisternWaterLevelM}
          clippingEnabled={clippingEnabled}
          clipY={clipY}
          clipZ={clipZ}
          clipX={clipX}
          graphicsQuality={graphicsQuality}
          terrainMode={terrainMode}
          terrainOpacity={terrainOpacity}
          showContours={showContours}
          showLandmarks={showLandmarks}
          showModernCity={showModernCity}
          showSiege1118={showSiege1118}
          viewshedOrigin={viewshedOrigin}
          valleyMist={valleyMist}
          audioGuideOpen={audioGuideOpen}
          activeTourStopIndex={activeTourStopIndex}
          activeVisitRoute={activeVisitRoute}
          animateRouteWalker={animateRouteWalker}
          userGeo={userGeo}
          solarHour={solarHour}
          solarSeason={solarSeason}
          params={params}
          measureActive={measureActive}
          measurePoints={measurePoints}
          focusTarget={focusTarget}
          cameraCommand={cameraCommand}
          onSelectElement={(el) => {
            setSelectedId(el.id);
            setRightOpen(true);
          }}
          onSelectCityLandmark={flyToCityLandmark}
          onSelectTourStop={activateTourStop}
          onMeasureClick={handleMeasureClick}
          onTelemetry={setTelemetry}
        />
      </div>

      {/* Tarjeta flotante de Geolocalización GPS */}
      {showGeoCard && (
        <div className="geo-status-card" style={{ left: leftOpen ? 312 : 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ color: '#93c5fd', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Navigation size={13} /> Geolocalización GPS
            </strong>
            <button
              className="btn"
              style={{ padding: '2px 4px' }}
              onClick={() => setShowGeoCard(false)}
            >
              <X size={12} />
            </button>
          </div>
          {geoLoading && <div style={{ color: '#cbd5e1' }}>Obteniendo señal GPS del dispositivo…</div>}
          {geoError && <div style={{ color: '#fca5a5' }}>{geoError}</div>}
          {userGeo && (
            <>
              <div style={{ fontFamily: 'monospace', fontSize: 10, color: '#cbd5e1' }}>
                WGS84: {userGeo.lat.toFixed(5)}° N, {userGeo.lon.toFixed(5)}° E (±{Math.round(userGeo.accuracyM)} m)
              </div>
              <div>
                Distancia a <strong>Alcalá la Vieja</strong>:{' '}
                <strong style={{ color: '#fde68a' }}>
                  {userGeo.distanceKm < 1
                    ? `${Math.round(userGeo.distanceKm * 1000)} m`
                    : `${userGeo.distanceKm.toFixed(2)} km`}
                </strong>{' '}
                (rumbo {userGeo.bearingLabel} · {Math.round(userGeo.bearingDeg)}°)
              </div>
              {!userGeo.inMapBounds && (
                <div style={{ fontSize: 10, color: '#94a3b8' }}>
                  Tu posición actual está fuera del radio de 3,3 km del entorno de Alcalá de Henares.
                </div>
              )}
            </>
          )}
          <div className="btn-row" style={{ marginTop: 2 }}>
            <button
              className="btn"
              onClick={() => applyGeoPosition(40.4819, -3.3376, 8, true)}
            >
              Simular GPS en el yacimiento
            </button>
            <button
              className="btn"
              onClick={() => applyGeoPosition(40.4818, -3.3638, 12, true)}
            >
              Simular en Plaza Cervantes
            </button>
          </div>
        </div>
      )}

      {/* Audioguía científica y ruta guiada (Issue #6) */}
      <AudioGuidePanel
        open={audioGuideOpen}
        activeStopIndex={activeTourStopIndex}
        leftPanelOpen={leftOpen}
        gpsProximityEnabled={gpsProximityEnabled}
        nearestStopInfo={nearestStopInfo}
        onClose={() => setAudioGuideOpen(false)}
        onSelectStop={activateTourStop}
        onToggleGpsProximity={setGpsProximityEnabled}
        onSimulateProximityStop={simulateArrivalAtStop}
      />

      {/* Panel de Rutas de Visita desde lugares conocidos */}
      <RoutesPanel
        open={routesPanelOpen}
        activeRoute={activeVisitRoute}
        animateWalker={animateRouteWalker}
        leftPanelOpen={leftOpen}
        onClose={() => {
          setRoutesPanelOpen(false);
          setActiveVisitRoute(null);
        }}
        onSelectRoute={handleSelectVisitRoute}
        onFocusWaypoint={handleFocusWaypoint}
        onToggleAnimateWalker={setAnimateRouteWalker}
        onStartAudioGuide={() => {
          setRoutesPanelOpen(false);
          activateTourStop(0);
        }}
      />

      {/* Simulador hidrológico del Aljibe (Issue #9) */}
      <CisternHydrologyCard
        visible={cisternCutaway && !audioGuideOpen && !routesPanelOpen && !glossaryOpen}
        waterLevelM={cisternWaterLevelM}
        garrisonSize={garrisonSize}
        leftPanelOpen={leftOpen}
        onWaterLevelChange={setCisternWaterLevelM}
        onGarrisonSizeChange={setGarrisonSize}
        onClose={() => setCisternCutaway(false)}
      />

      {/* Modo Aula y Glosario 3D (Issue #17) */}
      <GlossaryModal
        open={glossaryOpen}
        classroomMode={classroomMode}
        leftPanelOpen={leftOpen}
        onClose={() => setGlossaryOpen(false)}
        onToggleClassroomMode={(v) => {
          setClassroomMode(v);
          if (v) {
            setLeftOpen(false);
            setRightOpen(false);
          }
        }}
        onFocusTerm={handleFocusGlossaryTerm}
      />

      {/* Perfil topográfico interactivo al medir 2 puntos (Issue #16) */}
      <ElevationProfileCard
        points={measurePoints}
        terrainMode={terrainMode}
        leftPanelOpen={leftOpen}
        onClose={() => setMeasurePoints([])}
      />

      {/* Selector de capas de mapa + Contexto Ciudad Actual + Rutas + Audioguía (abajo izquierda) */}
      <div className="gmaps-layers-pill" style={{ left: leftOpen ? 312 : 14 }}>
        <Layers size={14} color="#f59e0b" style={{ marginLeft: 4 }} />
        {MAP_STYLE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            className={`btn ${mapStyle === opt.id ? 'active' : ''}`}
            style={{ padding: '4px 7px' }}
            title={opt.title}
            onClick={() => setMapStyle(opt.id)}
          >
            {opt.label}
          </button>
        ))}
        <div style={{ width: 1, height: 18, background: 'rgba(148,163,184,0.28)', margin: '0 2px' }} />
        <button
          className={`btn ${showModernCity ? 'active' : ''}`}
          style={{ padding: '4px 8px' }}
          onClick={() => setShowModernCity((v) => !v)}
          title="Mostrar u ocultar el entorno urbano actual de Alcalá de Henares (6,8 km)"
        >
          <Building2 size={12} /> Ciudad actual
        </button>
        <button
          className="btn"
          style={{ padding: '4px 8px' }}
          onClick={flyToCityOverview}
          title="Vista panorámica mostrando Alcalá la Vieja y la ciudad actual de Alcalá de Henares"
        >
          Ver emplazamiento
        </button>
        <button
          className={`btn ${routesPanelOpen ? 'active' : ''}`}
          style={{ padding: '4px 8px' }}
          onClick={() => {
            if (!routesPanelOpen) {
              handleSelectVisitRoute(activeVisitRoute ?? VISIT_ROUTES[0]);
            } else {
              setRoutesPanelOpen(false);
              setActiveVisitRoute(null);
            }
          }}
          title="Ver rutas a pie desde lugares conocidos de Alcalá de Henares"
        >
          <Route size={12} /> Rutas
        </button>
        <button
          className={`btn ${audioGuideOpen ? 'active' : ''}`}
          style={{ padding: '4px 8px' }}
          onClick={() => {
            if (!audioGuideOpen) {
              setGlossaryOpen(false);
              activateTourStop(activeTourStopIndex);
            } else {
              setAudioGuideOpen(false);
            }
          }}
          title="Abrir ruta guiada inmersiva y audioguía científica en español (6 paradas)"
        >
          <Headphones size={12} /> Audioguía
        </button>
        <button
          className={`btn ${glossaryOpen ? 'active' : ''}`}
          style={{ padding: '4px 8px' }}
          onClick={() => {
            setGlossaryOpen((v) => !v);
            setAudioGuideOpen(false);
            setRoutesPanelOpen(false);
          }}
          title="Abrir Modo Aula y glosario interactivo de arquitectura andalusí y mudéjar"
        >
          <GraduationCap size={12} /> Glosario
        </button>
      </div>

      {/* Controles flotantes estilo Google Maps (abajo derecha) */}
      <div className="gmaps-nav-cluster" style={{ right: rightOpen ? 364 : 14 }}>
        <div className="gmaps-nav-stack">
          <button
            className="gmaps-nav-btn"
            title="Mi ubicación GPS (Geolocalización)"
            style={{ color: userGeo ? '#60a5fa' : '#f1f5f9' }}
            onClick={requestRealGeolocation}
          >
            <LocateFixed size={17} />
          </button>
          <button
            className="gmaps-nav-btn"
            title="Alinear al Norte"
            onClick={() => triggerCommand('reset_north')}
          >
            <Compass
              size={18}
              color="#ef4444"
              style={{ transform: `rotate(${-telemetry.azimuthDeg}deg)`, transition: 'transform 0.12s' }}
            />
          </button>
          <button
            className="gmaps-nav-btn"
            title="Alternar vista 2D (cenital) / 3D (inclinada)"
            onClick={() => triggerCommand('toggle_2d_3d')}
          >
            {telemetry.is2D ? '3D' : '2D'}
          </button>
          <button
            className="gmaps-nav-btn"
            title="Acercar zoom"
            onClick={() => triggerCommand('zoom_in')}
          >
            <Plus size={16} />
          </button>
          <button
            className="gmaps-nav-btn"
            title="Alejar zoom"
            onClick={() => triggerCommand('zoom_out')}
          >
            <Minus size={16} />
          </button>
          <button
            className="gmaps-nav-btn"
            title="Explorar a pie (Primera Persona en la Puerta Suroeste)"
            style={{ color: cameraMode === 'first_person' ? '#fbbf24' : '#f1f5f9' }}
            onClick={() => setCameraMode(cameraMode === 'first_person' ? 'orbit' : 'first_person')}
          >
            <PersonStanding size={17} />
          </button>
        </div>

        <div className="gmaps-scale-bar">
          <span>{scaleMeters >= 1000 ? `${(scaleMeters / 1000).toFixed(1)} km` : `${scaleMeters} m`}</span>
          <div className="gmaps-scale-line" />
        </div>
      </div>

      {/* Panel izquierdo plegable: Controles arqueológicos */}
      {leftOpen && (
        <ControlPanel
          cameraMode={cameraMode}
          onCameraMode={setCameraMode}
          onFocusPreset={handleFocusPreset}
          vizMode={vizMode}
          onVizMode={setVizMode}
          colorblindPalette={colorblindPalette}
          onColorblindPalette={setColorblindPalette}
          hideSpeculative={hideSpeculative}
          onHideSpeculative={setHideSpeculative}
          showRuinsOverlay={showRuinsOverlay}
          onShowRuinsOverlay={setShowRuinsOverlay}
          showFootprint={showFootprint}
          onShowFootprint={setShowFootprint}
          cisternCutaway={cisternCutaway}
          onCisternCutaway={handleCisternCutaway}
          measureActive={measureActive}
          onMeasureActive={(v) => {
            setMeasureActive(v);
            if (!v) setMeasurePoints([]);
          }}
          measurePoints={measurePoints}
          onClearMeasure={() => setMeasurePoints([])}
          params={params}
          onParams={setParams}
          hypothesis={hypothesis}
          onHypothesis={handleHypothesisChange}
          terrainMode={terrainMode}
          onTerrainMode={setTerrainMode}
          terrainOpacity={terrainOpacity}
          onTerrainOpacity={setTerrainOpacity}
          showContours={showContours}
          onShowContours={setShowContours}
          showLandmarks={showLandmarks}
          onShowLandmarks={setShowLandmarks}
          solarHour={solarHour}
          onSolarHour={setSolarHour}
          solarSeason={solarSeason}
          onSolarSeason={setSolarSeason}
          valleyMist={valleyMist}
          onValleyMist={setValleyMist}
          showSiege1118={showSiege1118}
          onShowSiege1118={setShowSiege1118}
          viewshedOrigin={viewshedOrigin}
          onViewshedOrigin={setViewshedOrigin}
          clippingEnabled={clippingEnabled}
          onClippingEnabled={setClippingEnabled}
          clipY={clipY}
          onClipY={setClipY}
          clipZ={clipZ}
          onClipZ={setClipZ}
          clipX={clipX}
          onClipX={setClipX}
          graphicsQuality={graphicsQuality}
          onGraphicsQuality={setGraphicsQuality}
          realDemLoaded={realDemLoaded}
          onImportDemFile={handleImportDemFile}
          cadCount={cadFeatures.length}
          onImportCadGeoJson={handleImportCadGeoJson}
          photogrammetryName={photogrammetry.filename}
          photogrammetryOpacity={photogrammetry.opacity}
          onImportPhotogrammetry={handleImportPhotogrammetry}
          onPhotogrammetryOpacity={(v) => setPhotogrammetry((p) => ({ ...p, opacity: v }))}
          onExportGLB={() => sceneRef.current?.exportGLB(`qalat_alcala_la_vieja_${phase}.glb`)}
          onCapturePostcard={handleCapturePostcard}
          onExportJSON={() =>
            downloadBlob(JSON.stringify(ALL_ELEMENTS, null, 2), 'qalat_evidencias.json', 'application/json')
          }
          onExportGeoJSON={() =>
            downloadBlob(footprintGeoJson, 'qalat_planta_epsg25830.geojson', 'application/geo+json')
          }
        />
      )}

      {/* Panel derecho plegable: Inspector de evidencias */}
      {rightOpen && (
        <InspectorPanel
          selected={selectedElement}
          allElements={visibleElements}
          sources={SOURCES}
          lang={lang}
          colorblindPalette={colorblindPalette}
          onSelectElement={flyToElement}
        />
      )}

      {/* Línea temporal histórica inferior */}
      <TimelineBar
        phases={PHASES}
        activePhase={phase}
        onSelectPhase={setPhase}
      />
    </div>
  );
}

export default App;
