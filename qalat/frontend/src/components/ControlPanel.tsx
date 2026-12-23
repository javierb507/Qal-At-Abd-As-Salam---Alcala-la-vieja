import React from 'react';
import {
  Camera,
  Compass,
  Crosshair,
  Download,
  Eye,
  GitCompare,
  Layers,
  Mountain,
  Ruler,
  Scissors,
  Sliders,
  Sun,
} from 'lucide-react';
import { ViewshedOrigin } from './Siege1118Overlay';
import { OKABE_ITO_EVIDENCE_COLORS } from '../utils/i18n';
import {
  CameraMode,
  EVIDENCE_META,
  EvidenceLevel,
  HypothesisPreset,
  MeasurePoint,
  ReconstructionParams,
  TerrainMode,
  VisualizationMode,
} from '../types/qalat';

interface ControlPanelProps {
  cameraMode: CameraMode;
  onCameraMode: (m: CameraMode) => void;
  onFocusPreset: (preset: 'overview' | 'gate' | 'cistern' | 'albarrana' | 'malvecino') => void;
  vizMode: VisualizationMode;
  onVizMode: (v: VisualizationMode) => void;
  colorblindPalette: boolean;
  onColorblindPalette: (v: boolean) => void;
  hideSpeculative: boolean;
  onHideSpeculative: (v: boolean) => void;
  showRuinsOverlay: boolean;
  onShowRuinsOverlay: (v: boolean) => void;
  showFootprint: boolean;
  onShowFootprint: (v: boolean) => void;
  cisternCutaway: boolean;
  onCisternCutaway: (v: boolean) => void;
  measureActive: boolean;
  onMeasureActive: (v: boolean) => void;
  measurePoints: MeasurePoint[];
  onClearMeasure: () => void;
  params: ReconstructionParams;
  onParams: (p: ReconstructionParams) => void;
  hypothesis: HypothesisPreset;
  onHypothesis: (h: HypothesisPreset) => void;
  terrainMode: TerrainMode;
  onTerrainMode: (t: TerrainMode) => void;
  terrainOpacity: number;
  onTerrainOpacity: (v: number) => void;
  showContours: boolean;
  onShowContours: (v: boolean) => void;
  showLandmarks: boolean;
  onShowLandmarks: (v: boolean) => void;
  solarHour: number;
  onSolarHour: (h: number) => void;
  solarSeason: 'summer' | 'equinox' | 'winter';
  onSolarSeason: (s: 'summer' | 'equinox' | 'winter') => void;
  valleyMist: boolean;
  onValleyMist: (v: boolean) => void;
  showSiege1118: boolean;
  onShowSiege1118: (v: boolean) => void;
  viewshedOrigin: ViewshedOrigin;
  onViewshedOrigin: (o: ViewshedOrigin) => void;
  clippingEnabled: boolean;
  onClippingEnabled: (v: boolean) => void;
  clipY: number;
  onClipY: (v: number) => void;
  clipZ: number;
  onClipZ: (v: number) => void;
  clipX: number;
  onClipX: (v: number) => void;
  graphicsQuality: 'high' | 'lite';
  onGraphicsQuality: (q: 'high' | 'lite') => void;
  realDemLoaded: boolean;
  onImportDemFile: (file: File) => void;
  cadCount: number;
  onImportCadGeoJson: (file: File) => void;
  photogrammetryName: string;
  photogrammetryOpacity: number;
  onImportPhotogrammetry: (file: File) => void;
  onPhotogrammetryOpacity: (v: number) => void;
  onExportGLB: () => void;
  onExportJSON: () => void;
  onExportGeoJSON: () => void;
  onCapturePostcard: () => void;
}

const LEVELS: EvidenceLevel[] = ['E1', 'E2', 'E3', 'E4', 'E5'];

const SEASON_LABELS: Record<'summer' | 'equinox' | 'winter', string> = {
  summer: 'Verano',
  equinox: 'Equinoccio',
  winter: 'Invierno',
};

export const ControlPanel: React.FC<ControlPanelProps> = (p) => {
  const distSummary =
    p.measurePoints.length === 2
      ? Math.hypot(
          p.measurePoints[1].x - p.measurePoints[0].x,
          p.measurePoints[1].z - p.measurePoints[0].z
        ).toFixed(1)
      : null;

  return (
    <aside className="panel-left">
      <div className="panel-header">
        <span>Controles Arqueológicos</span>
        <span style={{ fontSize: 10, color: '#94a3b8' }}>15 Herramientas</span>
      </div>
      <div className="panel-scroll">
        {/* 1-3. Modos de cámara y exploración */}
        <div className="section-card">
          <div className="section-title">
            <Camera size={13} /> Cámara y Exploración
          </div>
          <div className="btn-row">
            <button
              className={`btn ${p.cameraMode === 'orbit' ? 'active' : ''}`}
              onClick={() => p.onCameraMode('orbit')}
            >
              Órbita
            </button>
            <button
              className={`btn ${p.cameraMode === 'first_person' ? 'active' : ''}`}
              onClick={() => p.onCameraMode('first_person')}
            >
              Primera persona
            </button>
            <button
              className={`btn ${p.cameraMode === 'drone' ? 'active' : ''}`}
              onClick={() => p.onCameraMode('drone')}
            >
              Dron aéreo
            </button>
          </div>
          {p.cameraMode !== 'orbit' && (
            <div style={{ fontSize: 10, color: '#94a3b8' }}>
              Mover: <strong>WASD / Flechas</strong> · Mirar: <strong>Arrastrar ratón</strong>
              {p.cameraMode === 'drone' ? ' · Altura: Q / E' : ' · Altura ocular 1,65 m'}
            </div>
          )}
          <div className="btn-row">
            <button className="btn" onClick={() => p.onFocusPreset('overview')}>
              <Compass size={11} /> Vista general
            </button>
            <button className="btn" onClick={() => p.onFocusPreset('gate')}>
              Puerta SO (T5–T6)
            </button>
            <button className="btn" onClick={() => p.onFocusPreset('cistern')}>
              Aljibe
            </button>
            <button className="btn" onClick={() => p.onFocusPreset('albarrana')}>
              Albarrana
            </button>
            <button className="btn" onClick={() => p.onFocusPreset('malvecino')}>
              Asedio 1118
            </button>
          </div>
        </div>

        {/* 5-6. Visualización por evidencias y superposición de ruinas */}
        <div className="section-card">
          <div className="section-title">
            <Eye size={13} /> Evidencias y Ruinas
          </div>
          <div className="btn-row">
            <button
              className={`btn ${p.vizMode === 'material' ? 'active' : ''}`}
              onClick={() => p.onVizMode('material')}
            >
              Materiales
            </button>
            <button
              className={`btn ${p.vizMode === 'evidence' ? 'active' : ''}`}
              onClick={() => p.onVizMode('evidence')}
            >
              Evidencia (E1–E5)
            </button>
          </div>
          <div className="legend-grid">
            {LEVELS.map((lv) => (
              <div
                key={lv}
                className="legend-chip"
                style={{
                  background: p.colorblindPalette
                    ? OKABE_ITO_EVIDENCE_COLORS[lv]
                    : EVIDENCE_META[lv].color,
                }}
                title={`${lv}: ${EVIDENCE_META[lv].label}`}
              >
                {lv}
              </div>
            ))}
          </div>
          <label className="toggle-row">
            <span>Paleta daltónicos (Okabe-Ito)</span>
            <input
              type="checkbox"
              checked={p.colorblindPalette}
              onChange={(e) => p.onColorblindPalette(e.target.checked)}
            />
          </label>
          <label className="toggle-row">
            <span>Ocultar especulativos (E4–E5)</span>
            <input
              type="checkbox"
              checked={p.hideSpeculative}
              onChange={(e) => p.onHideSpeculative(e.target.checked)}
            />
          </label>
          <label className="toggle-row">
            <span>Superponer restos arqueológicos</span>
            <input
              type="checkbox"
              checked={p.showRuinsOverlay}
              onChange={(e) => p.onShowRuinsOverlay(e.target.checked)}
            />
          </label>
          <label className="toggle-row">
            <span>Planta georreferenciada</span>
            <input
              type="checkbox"
              checked={p.showFootprint}
              onChange={(e) => p.onShowFootprint(e.target.checked)}
            />
          </label>
        </div>

        {/* 12. Sección del aljibe subterráneo */}
        <div className="section-card">
          <div className="section-title">
            <Scissors size={13} /> Sección del Aljibe Subterráneo
          </div>
          <button
            className={`btn ${p.cisternCutaway ? 'active' : ''}`}
            onClick={() => p.onCisternCutaway(!p.cisternCutaway)}
          >
            {p.cisternCutaway ? 'Cerrar sección del aljibe' : 'Abrir sección del aljibe'}
          </button>
          <div style={{ fontSize: 10, color: '#94a3b8' }}>
            Secciona el terreno y el muro frontal para inspeccionar el aljibe abovedado (~30 m², 7 m de profundidad) y sus arcos fajones.
          </div>
        </div>

        {/* 9. Herramienta de medición */}
        <div className="section-card">
          <div className="section-title">
            <Ruler size={13} /> Herramienta de Medición 3D
          </div>
          <div className="btn-row">
            <button
              className={`btn ${p.measureActive ? 'active' : ''}`}
              onClick={() => p.onMeasureActive(!p.measureActive)}
            >
              {p.measureActive ? 'Midiendo (clic en 2 pts)' : 'Activar regla'}
            </button>
            {p.measurePoints.length > 0 && (
              <button className="btn danger" onClick={p.onClearMeasure}>
                Limpiar
              </button>
            )}
          </div>
          {distSummary && (
            <div style={{ fontSize: 11, color: '#7dd3fc' }}>
              Distancia horizontal: <strong>{distSummary} m</strong>
            </div>
          )}
        </div>

        {/* 10. Parámetros de reconstrucción ajustables */}
        <div className="section-card">
          <div className="section-title">
            <Sliders size={13} /> Parámetros de Reconstrucción
          </div>
          <div className="slider-row">
            <label>
              <span>Altura de murallas Δ</span>
              <span>{p.params.wallHeightDelta >= 0 ? '+' : ''}{p.params.wallHeightDelta.toFixed(1)} m</span>
            </label>
            <input
              type="range"
              min={-2.0}
              max={2.0}
              step={0.2}
              value={p.params.wallHeightDelta}
              onChange={(e) => p.onParams({ ...p.params, wallHeightDelta: parseFloat(e.target.value) })}
            />
          </div>
          <div className="slider-row">
            <label>
              <span>Altura de torres Δ</span>
              <span>{p.params.towerHeightDelta >= 0 ? '+' : ''}{p.params.towerHeightDelta.toFixed(1)} m</span>
            </label>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step={0.2}
              value={p.params.towerHeightDelta}
              onChange={(e) => p.onParams({ ...p.params, towerHeightDelta: parseFloat(e.target.value) })}
            />
          </div>
          <div className="btn-row">
            <button
              className={`btn ${p.params.merlonStyle === 'caliphal_merlons' ? 'active' : ''}`}
              onClick={() => p.onParams({ ...p.params, merlonStyle: 'caliphal_merlons' })}
            >
              Almenas califales
            </button>
            <button
              className={`btn ${p.params.merlonStyle === 'flat_parapet' ? 'active' : ''}`}
              onClick={() => p.onParams({ ...p.params, merlonStyle: 'flat_parapet' })}
            >
              Parapeto liso
            </button>
          </div>
          <label className="toggle-row">
            <span>Mostrar rango de incertidumbre (±m)</span>
            <input
              type="checkbox"
              checked={p.params.showUncertaintyEnvelope}
              onChange={(e) =>
                p.onParams({ ...p.params, showUncertaintyEnvelope: e.target.checked })
              }
            />
          </label>
        </div>

        {/* 11. Comparación de hipótesis alternativas */}
        <div className="section-card">
          <div className="section-title">
            <GitCompare size={13} /> Hipótesis Alternativas
          </div>
          <div className="btn-row">
            <button
              className={`btn ${p.hypothesis === 'caliphal_standard' ? 'active' : ''}`}
              onClick={() => p.onHypothesis('caliphal_standard')}
            >
              Califal 980 (Principal)
            </button>
            <button
              className={`btn ${p.hypothesis === 'emiral_9th_century' ? 'active' : ''}`}
              onClick={() => p.onHypothesis('emiral_9th_century')}
            >
              Emiral s. IX (No conf.)
            </button>
            <button
              className={`btn ${p.hypothesis === 'open_albacar' ? 'active' : ''}`}
              onClick={() => p.onHypothesis('open_albacar')}
            >
              Albacar abierto
            </button>
            <button
              className={`btn ${p.hypothesis === 'built_garrison' ? 'active' : ''}`}
              onClick={() => p.onHypothesis('built_garrison')}
            >
              Guarnición edificada
            </button>
          </div>
        </div>

        {/* 13. Controles de visibilidad del terreno */}
        <div className="section-card">
          <div className="section-title">
            <Mountain size={13} /> Controles de Terreno (EPSG:25830)
          </div>
          <div className="btn-row">
            <button
              className={`btn ${p.terrainMode === 'present' ? 'active' : ''}`}
              onClick={() => p.onTerrainMode('present')}
            >
              Terreno actual
            </button>
            <button
              className={`btn ${p.terrainMode === 'medieval_hypothetical' ? 'active' : ''}`}
              onClick={() => p.onTerrainMode('medieval_hypothetical')}
            >
              Medieval hipotético
            </button>
          </div>
          <div className="slider-row">
            <label>
              <span>Opacidad del terreno</span>
              <span>{Math.round(p.terrainOpacity * 100)}%</span>
            </label>
            <input
              type="range"
              min={0.2}
              max={1.0}
              step={0.05}
              value={p.terrainOpacity}
              onChange={(e) => p.onTerrainOpacity(parseFloat(e.target.value))}
            />
          </div>
          <label className="toggle-row">
            <span>Malla / curvas de relieve</span>
            <input
              type="checkbox"
              checked={p.showContours}
              onChange={(e) => p.onShowContours(e.target.checked)}
            />
          </label>
          <label className="toggle-row">
            <span>Etiquetas topográficas</span>
            <input
              type="checkbox"
              checked={p.showLandmarks}
              onChange={(e) => p.onShowLandmarks(e.target.checked)}
            />
          </label>
        </div>

        {/* 14. Simulación Solar 24h, Noche y Neblina (Issue #14) */}
        <div className="section-card">
          <div className="section-title">
            <Sun size={13} /> Ciclo Día/Noche 24h (40,48° N)
          </div>
          <div className="slider-row">
            <label>
              <span>Hora solar</span>
              <span>
                {String(Math.floor(p.solarHour) % 24).padStart(2, '0')}:
                {String(Math.round((p.solarHour % 1) * 60)).padStart(2, '0')}
                {p.solarHour < 6.2 || p.solarHour > 20 ? ' · Noche' : ''}
              </span>
            </label>
            <input
              type="range"
              min={0}
              max={23.75}
              step={0.25}
              value={p.solarHour}
              onChange={(e) => p.onSolarHour(parseFloat(e.target.value))}
            />
          </div>
          <div className="btn-row">
            <button className="btn" onClick={() => p.onSolarHour(7.2)}>Amanecer</button>
            <button className="btn" onClick={() => p.onSolarHour(13.0)}>Mediodía</button>
            <button className="btn" onClick={() => p.onSolarHour(19.0)}>Atardecer</button>
            <button className="btn" onClick={() => p.onSolarHour(22.5)}>Noche</button>
          </div>
          <div className="btn-row">
            {(['summer', 'equinox', 'winter'] as const).map((s) => (
              <button
                key={s}
                className={`btn ${p.solarSeason === s ? 'active' : ''}`}
                onClick={() => p.onSolarSeason(s)}
              >
                {SEASON_LABELS[s]}
              </button>
            ))}
          </div>
          <label className="toggle-row">
            <span>Neblina en valle del Henares</span>
            <input
              type="checkbox"
              checked={p.valleyMist}
              onChange={(e) => p.onValleyMist(e.target.checked)}
            />
          </label>
        </div>

        {/* 4. Simulación del Asedio de 1118 y Cuencas Visuales (Issue #4) */}
        <div className="section-card">
          <div className="section-title">
            <Crosshair size={13} /> Asedio de 1118 y Cuenca Visual
          </div>
          <button
            className={`btn ${p.showSiege1118 ? 'active' : ''}`}
            onClick={() => p.onShowSiege1118(!p.showSiege1118)}
          >
            {p.showSiege1118 ? 'Ocultar Cuenca Visual 1118' : 'Activar Cuenca Visual 1118'}
          </button>
          {p.showSiege1118 && (
            <>
              <div className="btn-row">
                <button
                  className={`btn ${p.viewshedOrigin === 'malvecino' ? 'active' : ''}`}
                  onClick={() => p.onViewshedOrigin('malvecino')}
                >
                  Malvecino (695 m)
                </button>
                <button
                  className={`btn ${p.viewshedOrigin === 'fortress_t5' ? 'active' : ''}`}
                  onClick={() => p.onViewshedOrigin('fortress_t5')}
                >
                  Torre 5 (654 m)
                </button>
                <button
                  className={`btn ${p.viewshedOrigin === 'ecce_homo' ? 'active' : ''}`}
                  onClick={() => p.onViewshedOrigin('ecce_homo')}
                >
                  Ecce Homo (835 m)
                </button>
              </div>
              <div style={{ fontSize: 10, color: '#94a3b8' }}>
                Verde = zona visible · Rojo = ángulo muerto topográfico (Ramírez Galán &amp; Montalvo, 2022).
              </div>
            </>
          )}
        </div>

        {/* 15. Cortes Seccionales Libres 3D (Issue #15) */}
        <div className="section-card">
          <div className="section-title">
            <Scissors size={13} /> Cortes Seccionales 3D (X/Y/Z)
          </div>
          <label className="toggle-row">
            <span>Activar planos de corte 3D</span>
            <input
              type="checkbox"
              checked={p.clippingEnabled}
              onChange={(e) => p.onClippingEnabled(e.target.checked)}
            />
          </label>
          {p.clippingEnabled && (
            <>
              <div className="slider-row">
                <label><span>Corte Altura (Y)</span><span>{p.clipY.toFixed(1)} m</span></label>
                <input type="range" min={-5} max={18} step={0.5} value={p.clipY} onChange={(e) => p.onClipY(parseFloat(e.target.value))} />
              </div>
              <div className="slider-row">
                <label><span>Corte Norte–Sur (Z)</span><span>{p.clipZ.toFixed(0)} m</span></label>
                <input type="range" min={-80} max={90} step={2} value={p.clipZ} onChange={(e) => p.onClipZ(parseFloat(e.target.value))} />
              </div>
              <div className="slider-row">
                <label><span>Corte Este–Oeste (X)</span><span>{p.clipX.toFixed(0)} m</span></label>
                <input type="range" min={-90} max={90} step={2} value={p.clipX} onChange={(e) => p.onClipX(parseFloat(e.target.value))} />
              </div>
            </>
          )}
        </div>

        {/* 11. Calidad gráfica y rendimiento (Issue #11) */}
        <div className="section-card">
          <div className="section-title">
            <Sliders size={13} /> Calidad Gráfica (Rendimiento)
          </div>
          <div className="btn-row">
            <button
              className={`btn ${p.graphicsQuality === 'high' ? 'active' : ''}`}
              onClick={() => p.onGraphicsQuality('high')}
            >
              Alta (Sombras + HiDPI)
            </button>
            <button
              className={`btn ${p.graphicsQuality === 'lite' ? 'active' : ''}`}
              onClick={() => p.onGraphicsQuality('lite')}
            >
              Ligera (Máx. FPS)
            </button>
          </div>
        </div>

        {/* 1, 2, 3. Ingesta de Datos Científicos Reales: MDT IGN, CAD GeoJSON y Fotogrametría GLB */}
        <div className="section-card">
          <div className="section-title">
            <Layers size={13} /> Ingesta Científica (MDT / CAD / GLB)
          </div>
          <label className="btn" style={{ justifyContent: 'center' }}>
            <span>{p.realDemLoaded ? 'MDT IGN Cargado ✓ (Cambiar)' : 'Cargar MDT IGN (.json)'}</span>
            <input
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={(e) => e.target.files?.[0] && p.onImportDemFile(e.target.files[0])}
            />
          </label>
          <label className="btn" style={{ justifyContent: 'center' }}>
            <span>{p.cadCount > 0 ? `CAD GeoJSON (${p.cadCount} pol.) ✓` : 'Cargar Planimetría CAD (.geojson)'}</span>
            <input
              type="file"
              accept=".geojson,.json"
              style={{ display: 'none' }}
              onChange={(e) => e.target.files?.[0] && p.onImportCadGeoJson(e.target.files[0])}
            />
          </label>
          <label className="btn" style={{ justifyContent: 'center' }}>
            <span>{p.photogrammetryName ? `GLB: ${p.photogrammetryName}` : 'Cargar Fotogrametría E1 (.glb)'}</span>
            <input
              type="file"
              accept=".glb,.gltf"
              style={{ display: 'none' }}
              onChange={(e) => e.target.files?.[0] && p.onImportPhotogrammetry(e.target.files[0])}
            />
          </label>
          {p.photogrammetryName && (
            <div className="slider-row">
              <label><span>Opacidad Fotogrametría</span><span>{Math.round(p.photogrammetryOpacity * 100)}%</span></label>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={p.photogrammetryOpacity}
                onChange={(e) => p.onPhotogrammetryOpacity(parseFloat(e.target.value))}
              />
            </div>
          )}
        </div>

        {/* 15. Exportación de modelos, datos y Postal PNG */}
        <div className="section-card">
          <div className="section-title">
            <Download size={13} /> Exportación de Modelo y Datos
          </div>
          <div className="btn-row">
            <button className="btn" onClick={p.onExportGLB}>
              <Layers size={11} /> Exportar .GLB
            </button>
            <button className="btn" onClick={p.onCapturePostcard}>
              Postal PNG
            </button>
            <button className="btn" onClick={p.onExportGeoJSON}>
              GeoJSON
            </button>
            <button className="btn" onClick={p.onExportJSON}>
              Evidencias JSON
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
