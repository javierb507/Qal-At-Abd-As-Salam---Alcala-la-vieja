import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { ThreeEvent } from '@react-three/fiber';
import {
  ArchitecturalElement,
  EVIDENCE_META,
  PhaseId,
  ReconstructionParams,
  TerrainMode,
  VisualizationMode,
} from '../types/qalat';
import { getTerrainHeight } from '../utils/terrain';
import { getSharedPBRTextures } from '../utils/materials';
import { OKABE_ITO_EVIDENCE_COLORS } from '../utils/i18n';

interface FortressElementProps {
  element: ArchitecturalElement;
  phase: PhaseId;
  vizMode: VisualizationMode;
  colorblindPalette: boolean;
  selected: boolean;
  showRuinsOverlay: boolean;
  cisternCutaway: boolean;
  cisternWaterLevelM: number;
  clippingPlanes: THREE.Plane[];
  terrainMode: TerrainMode;
  params: ReconstructionParams;
  measureActive: boolean;
  onSelect: (el: ArchitecturalElement) => void;
  onMeasureClick: (pt: THREE.Vector3) => void;
}

function getBaseTint(el: ArchitecturalElement, phase: PhaseId): string {
  if (el.category === 'albarrana' || el.category === 'church') return '#ffffff';
  if (el.category === 'cistern') return '#949ea3';
  if (el.category === 'ditch') return '#5c4936';
  if (el.category === 'silos') return '#8c765a';
  if (el.category === 'necropolis') return '#a39d90';
  if (el.category === 'settlement') return '#d4c2a5';
  if (el.category === 'internal') return '#d1bf9f';
  if (phase === '1300' || phase === '1400') return '#e3d5bf';
  return '#f5ebd8';
}

function createHorseshoeArchGeometry(span: number, impostH: number, depth: number): THREE.ExtrudeGeometry {
  const outerW = span + 1.6;
  const r = span * 0.52;
  const centerY = impostH + r * 0.35;
  const totalH = centerY + r + 1.0;

  const shape = new THREE.Shape();
  shape.moveTo(-outerW / 2, 0);
  shape.lineTo(outerW / 2, 0);
  shape.lineTo(outerW / 2, totalH);
  shape.lineTo(-outerW / 2, totalH);
  shape.closePath();

  const hole = new THREE.Path();
  const halfOpening = span * 0.44;
  hole.moveTo(-halfOpening, 0);
  hole.lineTo(-halfOpening, impostH);

  const startAngle = Math.PI + 0.36;
  const endAngle = -0.36;
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startAngle + (endAngle - startAngle) * t;
    hole.lineTo(Math.cos(a) * r, centerY + Math.sin(a) * r);
  }
  hole.lineTo(halfOpening, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createGableRoofGeometry(width: number, length: number, ridgeHeight: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = width / 2 + 0.45;
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(0, ridgeHeight);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: length + 0.7, bevelEnabled: false });
  geo.translate(0, 0, -(length + 0.7) / 2);
  return geo;
}

export const FortressElement: React.FC<FortressElementProps> = ({
  element,
  phase,
  vizMode,
  colorblindPalette,
  selected,
  showRuinsOverlay,
  cisternCutaway,
  cisternWaterLevelM,
  clippingPlanes,
  terrainMode,
  params,
  measureActive,
  onSelect,
  onMeasureClick,
}) => {
  const pbr = useMemo(() => getSharedPBRTextures(), []);
  const isPresent = phase === 'present';
  const isEvidenceMode = vizMode === 'evidence';

  const baseY = useMemo(() => {
    const ground = getTerrainHeight(element.position.local_x, element.position.local_z, terrainMode);
    if (element.category === 'cistern' || element.category === 'silos' || element.category === 'ditch') {
      return ground + element.position.local_y;
    }
    return ground;
  }, [element, terrainMode]);

  const height = useMemo(() => {
    if (isPresent) return element.dimensions.preserved_height_m;
    let h = element.dimensions.reconstructed_height_m;
    if (element.category === 'wall') h = Math.max(2.2, h + params.wallHeightDelta);
    else if (element.category === 'tower') h = Math.max(3.5, h + params.towerHeightDelta);
    if (phase === '1120') h *= 0.88;
    return h;
  }, [element, isPresent, params.wallHeightDelta, params.towerHeightDelta, phase]);

  const evidenceColor = colorblindPalette
    ? OKABE_ITO_EVIDENCE_COLORS[element.evidence_level]
    : EVIDENCE_META[element.evidence_level].color;
  const tint = isEvidenceMode ? evidenceColor : getBaseTint(element, phase);
  const emissive = selected ? '#f59e0b' : '#000000';
  const emissiveIntensity = selected ? 0.32 : 0;
  const rotRad = THREE.MathUtils.degToRad(element.position.rotation_deg);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (measureActive) {
      onMeasureClick(e.point.clone());
      return;
    }
    onSelect(element);
  };

  const horseshoeGeo = useMemo(() => {
    if (element.category !== 'arch') return null;
    const span = Number(element.parametric_spec.span_m ?? 3.0);
    const impost = Number(element.parametric_spec.impost_height_m ?? 2.3);
    return createHorseshoeArchGeometry(span, impost, element.dimensions.depth_m);
  }, [element]);

  const churchRoofGeo = useMemo(() => {
    if (element.category !== 'church') return null;
    return createGableRoofGeometry(element.dimensions.width_m, element.dimensions.depth_m, 2.5);
  }, [element]);

  const { width_m: w, depth_m: d, preserved_height_m: ph, height_uncertainty_m: uncH } = element.dimensions;

  const ashlarProps = isEvidenceMode
    ? { color: evidenceColor, roughness: 0.85, emissive, emissiveIntensity, clippingPlanes, side: THREE.DoubleSide }
    : {
        map: pbr.ashlar.map,
        bumpMap: pbr.ashlar.bumpMap,
        roughnessMap: pbr.ashlar.roughnessMap,
        bumpScale: 0.2,
        color: tint,
        roughness: 0.88,
        emissive,
        emissiveIntensity,
        clippingPlanes,
        side: THREE.DoubleSide,
      };

  const rubbleProps = isEvidenceMode
    ? { color: evidenceColor, roughness: 0.9, emissive, emissiveIntensity, clippingPlanes, side: THREE.DoubleSide }
    : {
        map: pbr.rubble.map,
        bumpMap: pbr.rubble.bumpMap,
        bumpScale: 0.25,
        color: '#e6dbc8',
        roughness: 0.94,
        emissive,
        emissiveIntensity,
        clippingPlanes,
        side: THREE.DoubleSide,
      };

  const brickProps = isEvidenceMode
    ? { color: evidenceColor, roughness: 0.85, emissive, emissiveIntensity, clippingPlanes, side: THREE.DoubleSide }
    : {
        map: pbr.brick.map,
        bumpMap: pbr.brick.bumpMap,
        bumpScale: 0.16,
        color: '#f2e4d8',
        roughness: 0.86,
        emissive,
        emissiveIntensity,
        clippingPlanes,
        side: THREE.DoubleSide,
      };

  const roofProps = isEvidenceMode
    ? { color: evidenceColor, roughness: 0.85, clippingPlanes, side: THREE.DoubleSide }
    : {
        map: pbr.roof.map,
        bumpMap: pbr.roof.bumpMap,
        bumpScale: 0.22,
        color: '#f0dfd0',
        roughness: 0.82,
        clippingPlanes,
        side: THREE.DoubleSide,
      };

  const timberProps = {
    map: pbr.timber.map,
    bumpMap: pbr.timber.bumpMap,
    bumpScale: 0.12,
    roughness: 0.9,
    clippingPlanes,
  };

  // Spaced merlons along curtain wall length
  const wallMerlons = useMemo(() => {
    if (element.category !== 'wall') return [];
    const count = Math.max(3, Math.floor(d / 3.4));
    const arr: number[] = [];
    for (let i = 0; i < count; i++) {
      arr.push(-d / 2 + 1.8 + (i * (d - 3.6)) / Math.max(1, count - 1));
    }
    return arr;
  }, [element.category, d]);

  const renderRuinsOverlay = () => {
    if (!showRuinsOverlay || isPresent || ph <= 0.1) return null;
    return (
      <mesh position={[0, ph / 2, 0]}>
        <boxGeometry args={[w + 0.35, ph, d + 0.35]} />
        <meshBasicMaterial color="#22c55e" wireframe transparent opacity={0.85} />
      </mesh>
    );
  };

  const renderUncertaintyEnvelope = () => {
    if (!params.showUncertaintyEnvelope || isPresent || uncH <= 0.2) return null;
    if (element.category === 'ditch' || element.category === 'necropolis' || element.category === 'silos') return null;
    return (
      <mesh position={[0, height + uncH / 2, 0]}>
        <boxGeometry args={[w, uncH, d]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.22} wireframe />
      </mesh>
    );
  };

  // Deep footing offset so no wall/tower floats on a hillside
  const FOOTING_DEPTH = 4.5;

  return (
    <group
      name={element.id}
      position={[element.position.local_x, baseY, element.position.local_z]}
      rotation={[0, rotRad, 0]}
      onClick={handleClick}
    >
      {/* 1. TORRES DEFENSIVAS (T1–T9) ANCLADAS EN LADERA CON ESQUINALES Y ALMENAS CALIFALES */}
      {element.category === 'tower' && (
        <>
          {/* Cimentación profunda en ladera + zócalo ataludado */}
          <mesh position={[0, (Math.min(height, ph) - FOOTING_DEPTH) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w + 0.6, Math.min(height, ph) + FOOTING_DEPTH, d + 0.6]} />
            <meshStandardMaterial {...rubbleProps} />
          </mesh>
          {/* Fuste en sillería caliza califal */}
          {height > ph && (
            <mesh position={[0, ph + (height - ph) / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, height - ph, d]} />
              <meshStandardMaterial {...ashlarProps} />
            </mesh>
          )}
          {/* Esquinales (corner quoins) sutiles en las 4 aristas */}
          {!isPresent &&
            [
              [-w / 2, -d / 2],
              [w / 2, -d / 2],
              [-w / 2, d / 2],
              [w / 2, d / 2],
            ].map(([qx, qz], idx) => (
              <mesh key={idx} position={[qx, height / 2, qz]} castShadow>
                <boxGeometry args={[0.36, height, 0.36]} />
                <meshStandardMaterial {...ashlarProps} />
              </mesh>
            ))}
          {/* Coronación, cornisa, terraza, saeteras y almenas escalonadas */}
          {!isPresent && (
            <>
              <mesh position={[0, height + 0.14, 0]} castShadow>
                <boxGeometry args={[w + 0.32, 0.28, d + 0.32]} />
                <meshStandardMaterial {...ashlarProps} />
              </mesh>
              {/* Trampilla de madera en terraza */}
              <mesh position={[0, height + 0.32, 0]} receiveShadow>
                <boxGeometry args={[1.4, 0.12, 1.4]} />
                <meshStandardMaterial {...timberProps} />
              </mesh>
              {/* Saeteras en dos caras */}
              <mesh position={[0, height * 0.68, d / 2 + 0.03]}>
                <boxGeometry args={[0.22, 1.15, 0.08]} />
                <meshStandardMaterial color="#18130f" roughness={1} />
              </mesh>
              <mesh position={[w / 2 + 0.03, height * 0.68, 0]}>
                <boxGeometry args={[0.08, 1.15, 0.22]} />
                <meshStandardMaterial color="#18130f" roughness={1} />
              </mesh>
              {params.merlonStyle === 'caliphal_merlons' &&
                [-w * 0.34, 0, w * 0.34].map((mx, i) => (
                  <React.Fragment key={i}>
                    {/* Almena escalonada frontal */}
                    <mesh position={[mx, height + 0.62, d / 2 - 0.22]} castShadow>
                      <boxGeometry args={[0.92, 0.72, 0.44]} />
                      <meshStandardMaterial {...ashlarProps} />
                    </mesh>
                    <mesh position={[mx, height + 1.1, d / 2 - 0.22]} castShadow>
                      <boxGeometry args={[0.52, 0.28, 0.4]} />
                      <meshStandardMaterial {...ashlarProps} />
                    </mesh>
                    {/* Almena escalonada posterior */}
                    <mesh position={[mx, height + 0.62, -d / 2 + 0.22]} castShadow>
                      <boxGeometry args={[0.92, 0.72, 0.44]} />
                      <meshStandardMaterial {...ashlarProps} />
                    </mesh>
                    <mesh position={[mx, height + 1.1, -d / 2 + 0.22]} castShadow>
                      <boxGeometry args={[0.52, 0.28, 0.4]} />
                      <meshStandardMaterial {...ashlarProps} />
                    </mesh>
                  </React.Fragment>
                ))}
            </>
          )}
          <Html position={[0, height + 2.3, 0]} center distanceFactor={165} zIndexRange={[4, 0]}>
            <div
              className="gmaps-tower-chip"
              style={{
                borderColor: selected ? '#f59e0b' : 'rgba(255,255,255,0.45)',
                background: selected ? 'rgba(217,119,6,0.92)' : 'rgba(15,23,42,0.82)',
              }}
            >
              {element.id}
            </div>
          </Html>
        </>
      )}

      {/* 2. LIENZOS DE MURALLA (W1–W9) ANCLADOS AL TERRENO CON ADARVE Y ALMENADO */}
      {element.category === 'wall' && (
        <>
          <mesh position={[0, (1.2 - FOOTING_DEPTH) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w + 0.65, 1.2 + FOOTING_DEPTH, d]} />
            <meshStandardMaterial {...rubbleProps} />
          </mesh>
          <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, height, d]} />
            <meshStandardMaterial {...ashlarProps} />
          </mesh>
          {!isPresent && (
            <>
              {/* Parapeto corrido del adarve */}
              <mesh position={[w / 2 - 0.28, height + 0.45, 0]} castShadow>
                <boxGeometry args={[0.56, 0.9, d]} />
                <meshStandardMaterial {...ashlarProps} />
              </mesh>
              {/* Almenas espaciadas a lo largo de la muralla */}
              {params.merlonStyle === 'caliphal_merlons' &&
                wallMerlons.map((mz, idx) => (
                  <mesh key={idx} position={[w / 2 - 0.28, height + 1.18, mz]} castShadow>
                    <boxGeometry args={[0.54, 0.62, 1.05]} />
                    <meshStandardMaterial {...ashlarProps} />
                  </mesh>
                ))}
            </>
          )}
        </>
      )}

      {/* 3. PUERTA PRINCIPAL SUROESTE CON PORTONES DE ROBLE Y HERRAJES */}
      {element.category === 'entrance' && element.id === 'GATE-SW' && (
        <>
          <mesh position={[-3.4, (height - FOOTING_DEPTH) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.6, height + FOOTING_DEPTH, d]} />
            <meshStandardMaterial {...ashlarProps} />
          </mesh>
          <mesh position={[3.4, (height - FOOTING_DEPTH) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.6, height + FOOTING_DEPTH, d]} />
            <meshStandardMaterial {...ashlarProps} />
          </mesh>
          {!isPresent && (
            <>
              <mesh position={[0, 4.4 + (height - 4.4) / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[10.4, Math.max(1.2, height - 4.4), d]} />
                <meshStandardMaterial {...ashlarProps} />
              </mesh>
              {/* Hojas de portón de roble con barras de hierro */}
              <mesh position={[-1.32, 1.95, 0.35]} rotation={[0, 0.62, 0]} castShadow>
                <boxGeometry args={[1.48, 3.7, 0.24]} />
                <meshStandardMaterial {...timberProps} />
              </mesh>
              <mesh position={[1.32, 1.95, 0.35]} rotation={[0, -0.52, 0]} castShadow>
                <boxGeometry args={[1.48, 3.7, 0.24]} />
                <meshStandardMaterial {...timberProps} />
              </mesh>
            </>
          )}
        </>
      )}

      {/* 4. PAVIMENTO DEL ZAGUÁN */}
      {element.category === 'entrance' && element.id === 'PASSAGE-SW' && (
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <boxGeometry args={[w, 0.32, d]} />
          <meshStandardMaterial {...rubbleProps} />
        </mesh>
      )}

      {/* 5. ARCOS DE HERRADURA CON ALFIZ CALIFAL SOBRIO */}
      {element.category === 'arch' && horseshoeGeo && (
        <group>
          <mesh geometry={horseshoeGeo} castShadow receiveShadow>
            <meshStandardMaterial {...ashlarProps} />
          </mesh>
          {/* Moldura rectilínea de alfiz califal (sin yeserías nazaríes) */}
          <mesh position={[0, 4.65, 0]} castShadow>
            <boxGeometry args={[w + 1.65, 0.22, d + 0.16]} />
            <meshStandardMaterial {...ashlarProps} />
          </mesh>
        </group>
      )}

      {/* 6. ALJIBE SUBTERRÁNEO ABOVEDADO CON SECCIÓN */}
      {element.category === 'cistern' && (
        <group>
          <mesh position={[0, 0.25, 0]} receiveShadow>
            <boxGeometry args={[w + 1.4, 0.5, d + 1.4]} />
            <meshStandardMaterial color={isEvidenceMode ? evidenceColor : '#8a6b58'} roughness={0.85} />
          </mesh>
          <mesh position={[0, height / 2, -d / 2 - 0.35]}>
            <boxGeometry args={[w + 1.4, height, 0.7]} />
            <meshStandardMaterial {...rubbleProps} />
          </mesh>
          {!cisternCutaway && (
            <mesh position={[0, height / 2, d / 2 + 0.35]}>
              <boxGeometry args={[w + 1.4, height, 0.7]} />
              <meshStandardMaterial {...rubbleProps} />
            </mesh>
          )}
          <mesh position={[-w / 2 - 0.35, height / 2, 0]}>
            <boxGeometry args={[0.7, height, d + 1.0]} />
            <meshStandardMaterial {...rubbleProps} />
          </mesh>
          <mesh position={[w / 2 + 0.35, height / 2, 0]}>
            <boxGeometry args={[0.7, height, d + 1.0]} />
            <meshStandardMaterial {...rubbleProps} />
          </mesh>
          <mesh position={[0, height - 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry
              args={[w / 2 + 0.4, w / 2 + 0.4, cisternCutaway ? d * 0.65 : d + 1.0, 24, 1, true, 0, Math.PI]}
            />
            <meshStandardMaterial {...rubbleProps} side={THREE.DoubleSide} />
          </mesh>
          {[-d * 0.3, 0, d * 0.3].map((rz, idx) => (
            <mesh key={idx} position={[0, height - 0.75, rz]}>
              <torusGeometry args={[w / 2, 0.24, 10, 22, Math.PI]} />
              <meshStandardMaterial {...ashlarProps} />
            </mesh>
          ))}
          {!isPresent && cisternWaterLevelM > 0.05 && (
            <mesh position={[0, 0.5 + cisternWaterLevelM / 2, 0]}>
              <boxGeometry args={[w - 0.1, cisternWaterLevelM, d - 0.1]} />
              <meshStandardMaterial color="#186d8a" transparent opacity={0.76} roughness={0.12} metalness={0.25} />
            </mesh>
          )}
          <mesh position={[0, height + 0.45, -1.2]} castShadow>
            <cylinderGeometry args={[0.78, 0.88, 0.9, 16]} />
            <meshStandardMaterial {...ashlarProps} />
          </mesh>
          {cisternCutaway && (
            <Html position={[0, height + 2.2, 0]} center distanceFactor={90}>
              <div className="gmaps-pin-label" style={{ borderColor: '#38bdf8' }}>
                Sección del Aljibe (~30 m² · 7 m prof. · Arcos fajones)
              </div>
            </Html>
          )}
        </group>
      )}

      {/* 7. SILOS DE ALMACENAMIENTO */}
      {element.category === 'silos' && (
        <group>
          {[-4, 0, 4].map((sx, ix) =>
            [-2.5, 2.5].map((sz, iz) => (
              <mesh key={`${ix}-${iz}`} position={[sx, 1.2, sz]}>
                <cylinderGeometry args={[0.75, 1.15, 2.4, 14]} />
                <meshStandardMaterial {...rubbleProps} />
              </mesh>
            ))
          )}
        </group>
      )}

      {/* 8. FOSO DEFENSIVO + PUENTE DESMONTABLE DE MADERA HACIA LA PUERTA SUROESTE */}
      {element.category === 'ditch' && (
        <group>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[w, 0.35, d]} />
            <meshStandardMaterial
              color={isEvidenceMode ? evidenceColor : '#5b4a38'}
              roughness={0.96}
              transparent
              opacity={0.68}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
            />
          </mesh>
          {/* Puente de madera desmontable cruzando el foso frente a la puerta */}
          {!isPresent && (
            <group position={[0, 2.45, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[w + 2.4, 0.32, 3.6]} />
                <meshStandardMaterial {...timberProps} />
              </mesh>
              {/* Barandillas laterales de madera */}
              <mesh position={[0, 0.6, 1.65]} castShadow>
                <boxGeometry args={[w + 2.4, 0.14, 0.14]} />
                <meshStandardMaterial {...timberProps} />
              </mesh>
              <mesh position={[0, 0.6, -1.65]} castShadow>
                <boxGeometry args={[w + 2.4, 0.14, 0.14]} />
                <meshStandardMaterial {...timberProps} />
              </mesh>
              {/* Pilotes de apoyo dentro del foso */}
              {[-1.5, 1.5].map((px, i) => (
                <React.Fragment key={i}>
                  <mesh position={[px, -1.4, 1.4]} castShadow>
                    <cylinderGeometry args={[0.18, 0.22, 2.8, 8]} />
                    <meshStandardMaterial {...timberProps} />
                  </mesh>
                  <mesh position={[px, -1.4, -1.4]} castShadow>
                    <cylinderGeometry args={[0.18, 0.22, 2.8, 8]} />
                    <meshStandardMaterial {...timberProps} />
                  </mesh>
                </React.Fragment>
              ))}
            </group>
          )}
        </group>
      )}

      {/* 9. TORRE ALBARRANA CRISTIANA (Zócalo de mampostería + Ladrillo mudéjar + Coracha) */}
      {element.category === 'albarrana' && (
        <>
          <mesh position={[0, (4.2 - FOOTING_DEPTH) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w + 0.65, 4.2 + FOOTING_DEPTH, d + 0.65]} />
            <meshStandardMaterial {...rubbleProps} />
          </mesh>
          <mesh position={[0, 4.2 + (height - 4.2) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, Math.max(1, height - 4.2), d]} />
            <meshStandardMaterial {...brickProps} />
          </mesh>
          {/* Saeteras y mechinales característicos */}
          <mesh position={[0, height - 2.4, d / 2 + 0.03]}>
            <boxGeometry args={[0.28, 1.4, 0.08]} />
            <meshStandardMaterial color="#18130f" roughness={1} />
          </mesh>
          <mesh position={[-w / 2 - 0.03, height - 2.4, 0]}>
            <boxGeometry args={[0.08, 1.4, 0.28]} />
            <meshStandardMaterial color="#18130f" roughness={1} />
          </mesh>
          {/* Puente/arco de enlace (coracha) en fase 1400 d. C. */}
          {phase === '1400' && (
            <mesh position={[-3.2, 5.2, -5.4]} rotation={[0, 0.35, 0]} castShadow>
              <boxGeometry args={[1.9, 1.5, 9.2]} />
              <meshStandardMaterial {...brickProps} />
            </mesh>
          )}
          <Html position={[0, height + 2.3, 0]} center distanceFactor={155} zIndexRange={[4, 0]}>
            <div className="gmaps-tower-chip" style={{ borderColor: '#fb923c', background: 'rgba(154,52,18,0.9)' }}>
              Torre Albarrana (E1 · 12 m)
            </div>
          </Html>
        </>
      )}

      {/* 10. IGLESIA MEDIEVAL MUDÉJAR CON CUBIERTA A DOS AGUAS, ÁBSIDE Y ESPADAÑA */}
      {element.category === 'church' && (
        <>
          <mesh position={[0, (height * 0.72 - FOOTING_DEPTH) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, height * 0.72 + FOOTING_DEPTH, d]} />
            <meshStandardMaterial {...brickProps} />
          </mesh>
          {!isPresent && churchRoofGeo && (
            <>
              {/* Cubierta a dos aguas realista con teja árabe */}
              <mesh geometry={churchRoofGeo} position={[0, height * 0.72, 0]} castShadow receiveShadow>
                <meshStandardMaterial {...roofProps} />
              </mesh>
              {/* Espadaña mudéjar de ladrillo en hastial occidental */}
              <mesh position={[0, height * 0.96, d / 2 - 0.25]} castShadow>
                <boxGeometry args={[3.2, 2.8, 0.55]} />
                <meshStandardMaterial {...brickProps} />
              </mesh>
              <mesh position={[-0.65, height * 0.96, d / 2 - 0.25]}>
                <boxGeometry args={[0.65, 1.1, 0.65]} />
                <meshStandardMaterial color="#18130f" />
              </mesh>
              <mesh position={[0.65, height * 0.96, d / 2 - 0.25]}>
                <boxGeometry args={[0.65, 1.1, 0.65]} />
                <meshStandardMaterial color="#18130f" />
              </mesh>
            </>
          )}
          {/* Ábside semicircular oriental con cubierta cónica de teja */}
          <mesh position={[0, height * 0.34, -d / 2 - 1.5]} castShadow>
            <cylinderGeometry args={[w * 0.42, w * 0.42, height * 0.68, 20]} />
            <meshStandardMaterial {...brickProps} />
          </mesh>
          {!isPresent && (
            <mesh position={[0, height * 0.78, -d / 2 - 1.5]} castShadow>
              <coneGeometry args={[w * 0.46, 1.8, 20]} />
              <meshStandardMaterial {...roofProps} />
            </mesh>
          )}
        </>
      )}

      {/* 11. ESTRUCTURAS INTERNAS (E4/E5) */}
      {element.category === 'internal' && (
        <group>
          <mesh position={[0, (height - 2.0) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, height + 2.0, d]} />
            <meshStandardMaterial
              {...ashlarProps}
              transparent={isEvidenceMode}
              opacity={isEvidenceMode ? 0.85 : 1}
            />
          </mesh>
          {!isPresent && (
            <mesh position={[0, height + 0.45, 0]} castShadow>
              <boxGeometry args={[w + 0.5, 0.9, d + 0.5]} />
              <meshStandardMaterial {...roofProps} />
            </mesh>
          )}
        </group>
      )}

      {/* 12. ARRABALES EXTRAMUROS ADAPTADOS INDIVIDUALMENTE A LA PENDIENTE */}
      {element.category === 'settlement' && (
        <group>
          {Array.from({ length: Number(element.parametric_spec.house_count ?? 10) }).map((_, i) => {
            const cols = 4;
            const row = Math.floor(i / cols);
            const col = i % cols;
            const hx = (col - 1.5) * 12.5 + ((i * 7) % 3) - 1;
            const hz = (row - 1) * 12.0 + ((i * 5) % 3) - 1;
            const hw = 5.5 + (i % 3) * 1.2;
            const hd = 4.8 + ((i + 1) % 3) * 1.1;
            const hh = height * (0.82 + (i % 3) * 0.12);

            // Calculate individual house elevation on the hillside so NONE floats!
            const cosR = Math.cos(rotRad);
            const sinR = Math.sin(rotRad);
            const worldX = element.position.local_x + hx * cosR + hz * sinR;
            const worldZ = element.position.local_z - hx * sinR + hz * cosR;
            const houseGroundY = getTerrainHeight(worldX, worldZ, terrainMode) - baseY;

            return (
              <group key={i} position={[hx, houseGroundY, hz]}>
                {/* Zócalo de adaptación a ladera */}
                <mesh position={[0, (hh - 2.4) / 2, 0]} castShadow receiveShadow>
                  <boxGeometry args={[hw, hh + 2.4, hd]} />
                  <meshStandardMaterial {...rubbleProps} transparent opacity={0.9} />
                </mesh>
                {/* Cubierta de teja árabe inclinada */}
                <mesh position={[0, hh + 0.45, 0]} rotation={[0.08, 0, 0]} castShadow>
                  <boxGeometry args={[hw + 0.45, 0.72, hd + 0.45]} />
                  <meshStandardMaterial {...roofProps} transparent opacity={0.92} />
                </mesh>
                {/* Puerta oscura */}
                <mesh position={[0, 0.9, hd / 2 + 0.03]}>
                  <boxGeometry args={[0.95, 1.8, 0.08]} />
                  <meshStandardMaterial color="#1f1710" />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* 13. NECRÓPOLIS DOCUMENTADA */}
      {element.category === 'necropolis' && (
        <group>
          {Array.from({ length: 18 }).map((_, i) => {
            const gx = ((i % 6) - 2.5) * 5.2;
            const gz = (Math.floor(i / 6) - 1) * 6.5;
            return (
              <mesh key={i} position={[gx, 0.25, gz]} castShadow>
                <boxGeometry args={[0.9, 0.45, 2.1]} />
                <meshStandardMaterial {...rubbleProps} />
              </mesh>
            );
          })}
        </group>
      )}

      {renderRuinsOverlay()}
      {renderUncertaintyEnvelope()}
    </group>
  );
};
