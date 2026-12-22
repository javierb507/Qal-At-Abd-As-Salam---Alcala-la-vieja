#!/usr/bin/env python3
"""
Proyecto de Arqueología Virtual QALAT — Generador de Base de Datos de Evidencias y GeoJSON
Genera:
  - qalat/data/evidence/qalat_evidence.sqlite
  - qalat/data/evidence/elements.json
  - qalat/data/geometry/fortress_footprint.geojson (EPSG:25830)
  - qalat/data/terrain/terrain_control_points.json (EPSG:25830)

Toda geometría esquemática provisional queda explícitamente marcada (`is_placeholder_geometry: true`)
hasta la digitalización CAD georreferenciada de las planimetrías arqueológicas y la ingesta del MDT02 / PNOA-LiDAR.
"""

import json
import math
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
RESEARCH_DIR = BASE_DIR / "research" / "publications"

# Origen de referencia del yacimiento en ETRS89 / UTM Huso 30N (EPSG:25830)
ORIGIN_UTM_X = 471419.0
ORIGIN_UTM_Y = 4481435.0
ORIGIN_UTM_Z = 644.0


def to_utm(local_x: float, local_z: float, elev_offset: float = 0.0):
    """Convierte coordenadas locales Three.js (+X Este, -Z Norte) a UTM EPSG:25830."""
    return {
        "utm_x": round(ORIGIN_UTM_X + local_x, 2),
        "utm_y": round(ORIGIN_UTM_Y - local_z, 2),
        "utm_z": round(ORIGIN_UTM_Z + elev_offset, 2),
    }


TOWER_COORDS = [
    ("T1", "Torre 1 (Torre del escarpe norte-noreste)", 38.0, -54.0, 15, 5.2, 5.0, 1.4, 8.5, "E2"),
    ("T2", "Torre 2 (Torre norte sobre el valle del Henares)", -8.0, -58.0, 0, 5.4, 5.0, 1.6, 8.5, "E2"),
    ("T3", "Torre 3 (Torre angular noroeste sobre el barranco)", -62.0, -40.0, -35, 5.5, 5.2, 1.8, 9.0, "E2"),
    ("T4", "Torre 4 (Torre del flanco occidental)", -74.0, 6.0, -82, 5.2, 4.8, 1.5, 8.5, "E2"),
    ("T5", "Torre 5 (Torre oeste de flanqueo · 10×12 codos)", -44.0, 44.0, -145, 5.4, 6.5, 2.8, 10.5, "E1"),
    ("T6", "Torre 6 (Torre este de flanqueo · 8×12 codos)", -26.0, 52.0, -155, 4.4, 6.5, 2.6, 10.5, "E1"),
    ("T7", "Torre 7 (Torre sur-sureste sobre el collado)", 24.0, 48.0, 170, 5.4, 5.0, 1.9, 9.0, "E2"),
    ("T8", "Torre 8 (Torre angular sureste)", 68.0, 20.0, 120, 5.6, 5.2, 1.7, 9.0, "E2"),
    ("T9", "Torre 9 (Torre del flanco oriental)", 70.0, -24.0, 75, 5.2, 4.8, 1.5, 8.5, "E2"),
]


def build_elements():
    elements = []

    # 1. Nueve torres defensivas documentadas
    for tid, name, lx, lz, rot, w, d, ph, rh, ev in TOWER_COORDS:
        utm = to_utm(lx, lz, 0.0)
        is_gate_tower = tid in ("T5", "T6")
        refs = ["SRC-LOPEZ-2013", "SRC-CM-TOWERS", "SRC-CM-SITE"] if is_gate_tower else ["SRC-CM-TOWERS", "SRC-CM-SITE", "SRC-CM-DEC"]
        evidence_text = (
            (
                "Torre rectangular occidental de flanqueo de la puerta suroeste, excavada y consolidada (campañas 2009–2011). "
                "Según López Marcos et al. (2013), responde a una modulación de 10 codos de frente × 12 codos de fondo (~5,4 × 6,5 m), mayor que la Torre 6. "
                "Emplea núcleo de calicanto con tablazones de armadura revestido de sillares calizos y de granito reutilizados de Complutum."
                if tid == "T5"
                else "Torre rectangular oriental de flanqueo de la puerta suroeste, excavada y consolidada (campañas 2009–2011). "
                "Según López Marcos et al. (2013), responde a una modulación de 8 codos de frente × 12 codos de fondo (~4,4 × 6,5 m), más estrecha que la Torre 5 pero con igual fondo. "
                "Conserva basamento de sillares calizos y de granito reutilizados de Complutum sobre núcleo de calicanto."
            )
            if is_gate_tower
            else f"Torre perimetral documentada ({tid}) en el borde irregular de ~2 ha de la alcazaba. Basamentos de sillería y mampostería confirmados en prospecciones y excavaciones recientes de la Comunidad de Madrid; el alzado superior es una reconstrucción comparativa."
        )
        alts = (
            [
                "Núcleo emiral del siglo IX reforzado durante la fase califal del siglo X (en debate).",
                "Terraza plana con parapeto corrido frente a almenado califal escalonado (comparativa E4)."
            ]
            if is_gate_tower
            else [
                "Altura original estimada entre 7,5 m y 10,5 m según paralelos califales de la Marca Media (Gormaz, Vascos).",
                "Posible cuerpo inferior macizo de mampostería con cámara de guardia superior."
            ]
        )
        elements.append({
            "id": tid,
            "name": name,
            "category": "tower",
            "origin_phase": "980",
            "active_phases": ["850_hyp", "980", "1100", "1120", "1300", "1400", "present"] if is_gate_tower else ["980", "1100", "1120", "1300", "1400", "present"],
            "evidence_level": ev,
            "geometry_source": "DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL (pendiente de importación CAD georreferenciada de planos de la Comunidad de Madrid)",
            "is_placeholder_geometry": True,
            "position": {**utm, "local_x": lx, "local_y": 0.0, "local_z": lz, "rotation_deg": rot},
            "dimensions": {
                "width_m": w,
                "depth_m": d,
                "preserved_height_m": ph,
                "reconstructed_height_m": rh,
                "height_uncertainty_m": 1.8 if is_gate_tower else 2.2
            },
            "construction_material": "Sillería caliza de doble paramento (reutilizada de la Complutum romana) con esquinales puntuales de granito y núcleo de mampostería y cal; sin decoración nazarí ni gótica.",
            "bibliographic_reference": refs,
            "archaeological_evidence": evidence_text,
            "alternative_interpretations": alts,
            "uncertainty_range": {
                "horizontal_m": 1.5 if is_gate_tower else 3.0,
                "vertical_m": 1.8 if is_gate_tower else 2.2,
                "chronological_years": "±40 años (consolidación califal c. 950–990 d. C.)",
                "confidence_notes": "Planta horizontal anclada a descripciones publicadas; la altura exacta es comparativa (E4)."
            },
            "parametric_spec": {
                "shape": "rectangular_tower",
                "battlements": True,
                "ashlar_courses": True,
                "has_parapet": True
            }
        })

    # 2. Lienzos de muralla del perímetro defensivo irregular
    wall_pairs = [
        ("W1", "Lienzo de muralla norte-noreste (T1–T2)", 0, 1, "E2"),
        ("W2", "Lienzo de muralla norte-noroeste (T2–T3)", 1, 2, "E2"),
        ("W3", "Lienzo de muralla del barranco oeste (T3–T4)", 2, 3, "E2"),
        ("W4", "Lienzo de muralla suroeste (T4–T5)", 3, 4, "E1"),
        ("W6", "Lienzo de muralla sur sobre el collado (T6–T7)", 5, 6, "E1"),
        ("W7", "Lienzo de muralla sureste (T7–T8)", 6, 7, "E2"),
        ("W8", "Lienzo de muralla del barranco este (T8–T9)", 7, 8, "E2"),
        ("W9", "Lienzo de muralla noreste (T9–T1)", 8, 0, "E2"),
    ]
    for wid, wname, i1, i2, ev in wall_pairs:
        _, _, x1, z1, *_ = TOWER_COORDS[i1]
        _, _, x2, z2, *_ = TOWER_COORDS[i2]
        mx, mz = (x1 + x2) / 2.0, (z1 + z2) / 2.0
        length = math.hypot(x2 - x1, z2 - z1)
        angle_deg = math.degrees(math.atan2(x2 - x1, z2 - z1))
        utm = to_utm(mx, mz, 0.0)
        elements.append({
            "id": wid,
            "name": wname,
            "category": "wall",
            "origin_phase": "980",
            "active_phases": ["850_hyp", "980", "1100", "1120", "1300", "1400", "present"] if wid in ("W4", "W6") else ["980", "1100", "1120", "1300", "1400", "present"],
            "evidence_level": ev,
            "geometry_source": "DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL (aproximación al borde irregular del cerro)",
            "is_placeholder_geometry": True,
            "position": {**utm, "local_x": round(mx, 2), "local_y": 0.0, "local_z": round(mz, 2), "rotation_deg": round(angle_deg, 1)},
            "dimensions": {
                "width_m": 2.2,
                "depth_m": round(length, 2),
                "preserved_height_m": 1.6 if ev == "E1" else 0.9,
                "reconstructed_height_m": 6.8,
                "height_uncertainty_m": 1.6
            },
            "construction_material": "Fábrica de doble paramento con exterior en sillares calizos (spolia de Complutum), granito puntual y relleno interior de mampostería y mortero de cal; reparaciones bajomedievales en ladrillo y mampostería en 1300–1400.",
            "bibliographic_reference": ["SRC-CM-TOWERS", "SRC-LOPEZ-2013", "SRC-CM-SITE"],
            "archaeological_evidence": "Las excavaciones recientes han sacado a la luz más de 100 metros lineales de cimentaciones de muralla andalusí de doble paramento adaptadas al escarpe natural del promontorio.",
            "alternative_interpretations": [
                "Altura del adarve estimada entre 5,5 m y 7,5 m según la pendiente del escarpe.",
                "Posibles brechas y desmantelamientos parciales durante el asedio castellano de 1118."
            ],
            "uncertainty_range": {
                "horizontal_m": 2.5,
                "vertical_m": 1.6,
                "chronological_years": "±40 años",
                "confidence_notes": "Grosor (~2,0–2,4 m) confirmado por cimentaciones excavadas; altura del parapeto comparativa (E4)."
            },
            "parametric_spec": {
                "shape": "curtain_wall",
                "start_local": [x1, z1],
                "end_local": [x2, z2],
                "thickness_m": 2.2
            }
        })

    # 3. Puerta principal suroeste, pasillo y arcos de herradura
    t5x, t5z = TOWER_COORDS[4][2], TOWER_COORDS[4][3]
    t6x, t6z = TOWER_COORDS[5][2], TOWER_COORDS[5][3]
    gx, gz = (t5x + t6x) / 2.0, (t5z + t6z) / 2.0
    gate_angle = math.degrees(math.atan2(t6x - t5x, t6z - t5z)) + 90.0

    elements.append({
        "id": "GATE-SW",
        "name": "Puerta Principal Suroeste (Cuerpo de puerta)",
        "category": "entrance",
        "origin_phase": "980",
        "active_phases": ["850_hyp", "980", "1100", "1120", "1300", "1400", "present"],
        "evidence_level": "E1",
        "geometry_source": "DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL (anclada a López Marcos et al. 2013)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(gx, gz), "local_x": round(gx, 2), "local_y": 0.0, "local_z": round(gz, 2), "rotation_deg": round(gate_angle, 1)},
        "dimensions": {
            "width_m": 12.0,
            "depth_m": 6.5,
            "preserved_height_m": 2.4,
            "reconstructed_height_m": 8.2,
            "height_uncertainty_m": 1.5
        },
        "construction_material": "Sillería caliza escuadrada, arcos de dovelas y mechinales empotrados para vigas de cierre de madera.",
        "bibliographic_reference": ["SRC-LOPEZ-2013", "SRC-CM-SITE", "SRC-RAMIREZ-2022"],
        "archaeological_evidence": "Acceso directo axial flanqueado por las Torres 5 y 6, excavado por J. Zozaya, A. Turina y equipos de la Comunidad de Madrid. Conserva losas de umbral, bases de jambas y mechinales de cierre.",
        "alternative_interpretations": [
            "Evolución estratigráfica en dos fases: supuesto arco interior emiral del siglo IX reforzado por arco exterior califal del siglo X.",
            "Cubierta plana de vigas de madera sobre el zaguán frente a bóveda de cañón."
        ],
        "uncertainty_range": {
            "horizontal_m": 1.0,
            "vertical_m": 1.5,
            "chronological_years": "Siglos IX–X d. C. (debate estratigráfico)",
            "confidence_notes": "Nodo arquitectónico mejor documentado de toda la fortaleza."
        },
        "parametric_spec": {"shape": "gatehouse", "passage_width_m": 3.2, "passage_height_m": 4.2}
    })

    elements.append({
        "id": "ARCH-EXT",
        "name": "Arco de Herradura Exterior (Fase califal)",
        "category": "arch",
        "origin_phase": "980",
        "active_phases": ["980", "1100", "1120", "1300", "1400"],
        "evidence_level": "E2",
        "geometry_source": "DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL (geometría califal comparativa)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(gx - 1.1, gz + 2.3), "local_x": round(gx - 1.1, 2), "local_y": 0.0, "local_z": round(gz + 2.3, 2), "rotation_deg": round(gate_angle, 1)},
        "dimensions": {
            "width_m": 3.4,
            "depth_m": 1.1,
            "preserved_height_m": 1.8,
            "reconstructed_height_m": 4.6,
            "height_uncertainty_m": 0.6
        },
        "construction_material": "Dovelas talladas de piedra caliza con despiece radial califal; sin yeserías nazaríes.",
        "bibliographic_reference": ["SRC-LOPEZ-2013"],
        "archaeological_evidence": "Arco de refuerzo exterior añadido en profundidad al pasillo de la puerta suroeste durante la fase califal del siglo X.",
        "alternative_interpretations": [
            "Enmarcado en un alfiz rectangular sencillo (paralelo califal) frente a paramento liso de sillería."
        ],
        "uncertainty_range": {
            "horizontal_m": 0.5,
            "vertical_m": 0.6,
            "chronological_years": "Siglo X d. C.",
            "confidence_notes": "Luz y arranques acotados por las jambas excavadas."
        },
        "parametric_spec": {"shape": "horseshoe_arch", "span_m": 3.0, "impost_height_m": 2.4}
    })

    elements.append({
        "id": "ARCH-INT",
        "name": "Arco de Herradura Interior (Zaguán)",
        "category": "arch",
        "origin_phase": "850_hyp",
        "active_phases": ["850_hyp", "980", "1100", "1120", "1300", "1400"],
        "evidence_level": "E2",
        "geometry_source": "DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL",
        "is_placeholder_geometry": True,
        "position": {**to_utm(gx + 1.0, gz - 2.1), "local_x": round(gx + 1.0, 2), "local_y": 0.0, "local_z": round(gz - 2.1, 2), "rotation_deg": round(gate_angle, 1)},
        "dimensions": {
            "width_m": 3.2,
            "depth_m": 1.0,
            "preserved_height_m": 1.6,
            "reconstructed_height_m": 4.4,
            "height_uncertainty_m": 0.6
        },
        "construction_material": "Dovelas de piedra caliza y jambas de sillería.",
        "bibliographic_reference": ["SRC-LOPEZ-2013"],
        "archaeological_evidence": "Arco de herradura interior en el pasillo de entrada; su relación estratigráfica sugiere una fase anterior reforzada luego por el arco exterior califal.",
        "alternative_interpretations": [
            "Atribuido por algunos investigadores a una fase emiral del siglo IX no confirmada; otros plantean dos momentos cercanos del siglo X."
        ],
        "uncertainty_range": {
            "horizontal_m": 0.5,
            "vertical_m": 0.6,
            "chronological_years": "Siglos IX–X d. C. (atribución emiral no confirmada)",
            "confidence_notes": "Basas de jambas documentadas; curva superior reconstruida por comparación (E4)."
        },
        "parametric_spec": {"shape": "horseshoe_arch", "span_m": 2.9, "impost_height_m": 2.3}
    })

    elements.append({
        "id": "PASSAGE-SW",
        "name": "Pasillo de Entrada Suroeste (Zaguán)",
        "category": "entrance",
        "origin_phase": "980",
        "active_phases": ["850_hyp", "980", "1100", "1120", "1300", "1400", "present"],
        "evidence_level": "E1",
        "geometry_source": "DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL",
        "is_placeholder_geometry": True,
        "position": {**to_utm(gx, gz), "local_x": round(gx, 2), "local_y": 0.0, "local_z": round(gz, 2), "rotation_deg": round(gate_angle, 1)},
        "dimensions": {
            "width_m": 3.2,
            "depth_m": 7.5,
            "preserved_height_m": 1.5,
            "reconstructed_height_m": 4.4,
            "height_uncertainty_m": 0.8
        },
        "construction_material": "Umbral enlosado en caliza, muros laterales de sillería con mechinales para trancas de madera.",
        "bibliographic_reference": ["SRC-LOPEZ-2013", "SRC-CM-SITE"],
        "archaeological_evidence": "Corredor de acceso directo entre las Torres 5 y 6 que conserva los huecos de encaje para hojas de puerta y trancas de madera.",
        "alternative_interpretations": [
            "Acceso directo axial durante toda la etapa califal; no se documenta acceso en recodo en este punto."
        ],
        "uncertainty_range": {
            "horizontal_m": 0.6,
            "vertical_m": 0.8,
            "chronological_years": "±40 años",
            "confidence_notes": "Pavimento y jambas medidos directamente."
        },
        "parametric_spec": {"shape": "passage"}
    })

    # 4. Aljibe subterráneo (~30 m², ~7 m profundidad)
    elements.append({
        "id": "CISTERN-01",
        "name": "Aljibe Subterráneo Abovedado",
        "category": "cistern",
        "origin_phase": "980",
        "active_phases": ["850_hyp", "980", "1100", "1120", "1300", "1400", "present"],
        "evidence_level": "E1",
        "geometry_source": "DIMENSIONES_PUBLICADAS_POSICIÓN_ESQUEMÁTICA (~30 m² en planta, ~7 m de profundidad)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(4.0, -14.0, -7.0), "local_x": 4.0, "local_y": -7.0, "local_z": -14.0, "rotation_deg": 12.0},
        "dimensions": {
            "width_m": 5.0,
            "depth_m": 6.2,
            "preserved_height_m": 7.0,
            "reconstructed_height_m": 7.0,
            "height_uncertainty_m": 0.4
        },
        "construction_material": "Mampostería revestida de mortero hidráulico impermeabilizante (almagra / opus signinum), bóveda de cañón reforzada con arcos fajones.",
        "bibliographic_reference": ["SRC-CM-SITE", "SRC-CM-DEC", "SRC-TORRES-BALBAS-1959"],
        "archaeological_evidence": "Gran aljibe subterráneo rectangular conservado (~30 m², ~7 m de profundidad), diseñado para almacenar agua de lluvia y garantizar el abastecimiento de la guarnición en caso de asedio. Cubierto con bóveda de cañón y arcos fajones.",
        "alternative_interpretations": [
            "Red superficial de canalizaciones cerámicas de captación pluvial inferida por paralelos hidráulicos andalusíes (E4)."
        ],
        "uncertainty_range": {
            "horizontal_m": 1.2,
            "vertical_m": 0.4,
            "chronological_years": "Siglo X d. C. (en uso durante la etapa cristiana)",
            "confidence_notes": "Cámara interior conservada y medible (E1); canalizaciones de cubierta en nivel E4."
        },
        "parametric_spec": {
            "shape": "vaulted_cistern",
            "transverse_ribs": 3,
            "water_level_m": 4.2,
            "wall_thickness_m": 0.85
        }
    })

    # 5. Silos de almacenamiento
    elements.append({
        "id": "SILOS-01",
        "name": "Silos Subterráneos de Almacenamiento (Sector occidental)",
        "category": "silos",
        "origin_phase": "980",
        "active_phases": ["980", "1100", "1120", "1300", "present"],
        "evidence_level": "E2",
        "geometry_source": "UBICACIÓN_ESQUEMÁTICA_DE_AGRUPACIÓN",
        "is_placeholder_geometry": True,
        "position": {**to_utm(-28.0, -8.0, -2.5), "local_x": -28.0, "local_y": -2.5, "local_z": -8.0, "rotation_deg": 0.0},
        "dimensions": {
            "width_m": 12.0,
            "depth_m": 10.0,
            "preserved_height_m": 2.5,
            "reconstructed_height_m": 2.5,
            "height_uncertainty_m": 0.5
        },
        "construction_material": "Excavados directamente en las arcillas y yesos miocenos, con paredes enlucidas y losas circulares de cierre.",
        "bibliographic_reference": ["SRC-CM-SITE", "SRC-CM-DEC"],
        "archaeological_evidence": "Múltiples silos acampanados excavados en el interior del recinto fortificado para almacenar grano y provisiones, rellenados posteriormente con restos cerámicos medievales.",
        "alternative_interpretations": [
            "Uso continuado desde el abastecimiento califal hasta el acopio previo al asedio de 1118."
        ],
        "uncertainty_range": {
            "horizontal_m": 4.0,
            "vertical_m": 0.5,
            "chronological_years": "Siglos X–XIII d. C.",
            "confidence_notes": "Morfología confirmada (E2); número exacto y coordenadas provisionales hasta digitalizar planos."
        },
        "parametric_spec": {"shape": "silo_cluster", "count": 6, "silo_radius_m": 1.1}
    })

    # 6. Foso defensivo
    elements.append({
        "id": "DITCH-SW",
        "name": "Foso Defensivo Suroeste",
        "category": "ditch",
        "origin_phase": "980",
        "active_phases": ["980", "1100", "1120", "1300", "1400", "present"],
        "evidence_level": "E2",
        "geometry_source": "DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL (~5 m de anchura documentada)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(-38.0, 62.0, -2.6), "local_x": -38.0, "local_y": -2.6, "local_z": 62.0, "rotation_deg": -22.0},
        "dimensions": {
            "width_m": 5.2,
            "depth_m": 52.0,
            "preserved_height_m": 2.2,
            "reconstructed_height_m": 3.5,
            "height_uncertainty_m": 0.9
        },
        "construction_material": "Trinchera defensiva seca excavada en el collado natural suroeste; paso mediante puente desmontable de madera.",
        "bibliographic_reference": ["SRC-RAMIREZ-2022", "SRC-CM-DEC"],
        "archaeological_evidence": "Foso seco artificial de unos 5 m de anchura que aísla el cerro de la fortaleza por su flanco más vulnerable, batido desde las Torres 5 y 6 y posteriormente desde la torre albarrana.",
        "alternative_interpretations": [
            "Reexcavado o profundizado durante las reformas del arzobispo Pedro Tenorio a finales del siglo XIV."
        ],
        "uncertainty_range": {
            "horizontal_m": 2.5,
            "vertical_m": 0.9,
            "chronological_years": "Siglos X–XIV d. C.",
            "confidence_notes": "Anchura (~5 m) documentada; la profundidad medieval original está parcialmente colmatada."
        },
        "parametric_spec": {"shape": "ditch"}
    })

    # 7. Estructuras internas (E4/E5 especulativas)
    elements.append({
        "id": "INTERNAL-BARRACKS",
        "name": "Cuarteles de Guarnición y Servicios (Hipotético)",
        "category": "internal",
        "origin_phase": "980",
        "active_phases": ["980", "1100", "1120"],
        "evidence_level": "E5",
        "geometry_source": "DISPOSICIÓN_ESPECULATIVA_COMPARATIVA (paralelos de alcazabas califales)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(-32.0, -26.0), "local_x": -32.0, "local_y": 0.0, "local_z": -26.0, "rotation_deg": 18.0},
        "dimensions": {
            "width_m": 24.0,
            "depth_m": 7.5,
            "preserved_height_m": 0.4,
            "reconstructed_height_m": 4.2,
            "height_uncertainty_m": 1.8
        },
        "construction_material": "Zócalos de mampostería, alzados de tapial o adobe y cubiertas de teja cerámica curva (teja árabe).",
        "bibliographic_reference": ["SRC-CM-SITE", "SRC-TORRES-BALBAS-1959"],
        "archaeological_evidence": "Cimentaciones fragmentarias de estancias domésticas/militares y conjuntos cerámicos en el interior del recinto; las plantas completas no están totalmente excavadas.",
        "alternative_interpretations": [
            "Albacar militar mayoritariamente diáfano con estructuras ligeras frente a cuarteles permanentes de obra."
        ],
        "uncertainty_range": {
            "horizontal_m": 8.0,
            "vertical_m": 1.8,
            "chronological_years": "Siglos X–XI d. C.",
            "confidence_notes": "ESPECULATIVO (E5): puede ocultarse de forma independiente mediante el botón 'Ocultar elementos especulativos'."
        },
        "parametric_spec": {"shape": "courtyard_range"}
    })

    elements.append({
        "id": "INTERNAL-COMMAND",
        "name": "Residencia del Alcaide / Patio de Mando (Hipotético)",
        "category": "internal",
        "origin_phase": "980",
        "active_phases": ["980", "1100"],
        "evidence_level": "E4",
        "geometry_source": "HIPÓTESIS_COMPARATIVA (alcazabas de la Marca Media)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(24.0, -18.0), "local_x": 24.0, "local_y": 0.0, "local_z": -18.0, "rotation_deg": -8.0},
        "dimensions": {
            "width_m": 16.0,
            "depth_m": 14.0,
            "preserved_height_m": 0.3,
            "reconstructed_height_m": 5.0,
            "height_uncertainty_m": 2.0
        },
        "construction_material": "Zócalo de mampostería caliza, muros enfoscados con cal, viguería de madera y teja curva; estrictamente sin decoración nazarí.",
        "bibliographic_reference": ["SRC-CM-SITE", "SRC-LOPEZ-2013"],
        "archaeological_evidence": "Hipótesis arquitectónica comparativa para una residencia administrativa junto al aljibe en la cota más alta del cerro.",
        "alternative_interpretations": [
            "Pudo situarse más cerca del escarpe norte o haber sido sustituida posteriormente por el recinto de la iglesia cristiana."
        ],
        "uncertainty_range": {
            "horizontal_m": 10.0,
            "vertical_m": 2.0,
            "chronological_years": "Siglo X d. C.",
            "confidence_notes": "COMPARATIVO (E4): se oculta al desactivar elementos especulativos/comparativos."
        },
        "parametric_spec": {"shape": "courtyard_house"}
    })

    # 8. Torre albarrana cristiana (s. XIV, Pedro Tenorio — E1)
    elements.append({
        "id": "ALBARRANA-01",
        "name": "Torre Albarrana (Fase cristiana bajomedieval)",
        "category": "albarrana",
        "origin_phase": "1400",
        "active_phases": ["1400", "present"],
        "evidence_level": "E1",
        "geometry_source": "DIMENSIONES_PUBLICADAS_POSICIÓN_ESQUEMÁTICA (~12 m de altura conservada)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(-14.0, 62.0), "local_x": -14.0, "local_y": -1.2, "local_z": 62.0, "rotation_deg": -20.0},
        "dimensions": {
            "width_m": 5.8,
            "depth_m": 5.8,
            "preserved_height_m": 12.0,
            "reconstructed_height_m": 13.5,
            "height_uncertainty_m": 1.0
        },
        "construction_material": "Zócalo inferior macizo de mampostería caliza; cuerpo superior de ladrillo cocido mudéjar con mortero de cal — excluida estrictamente de la fase califal de 980.",
        "bibliographic_reference": ["SRC-CM-SITE", "SRC-CM-DEC", "SRC-RAMIREZ-2022"],
        "archaeological_evidence": "Estructura mejor conservada del yacimiento (~12 m de altura, planta cuadrada). Torre adelantada que controla el acceso suroeste y el foso, atribuida a las reformas de finales del siglo XIV del arzobispo Pedro Tenorio.",
        "alternative_interpretations": [
            "Conectada al lienzo principal mediante puente o arco de obra (coracha) o pasarela de madera (E4).",
            "Posible reaprovechamiento de una cimentación avanzada andalusí previa (sin confirmar)."
        ],
        "uncertainty_range": {
            "horizontal_m": 1.5,
            "vertical_m": 1.0,
            "chronological_years": "c. 1377–1399 d. C. (Arzobispo Pedro Tenorio)",
            "confidence_notes": "Monumento en pie (E1); solo se reconstruye el remate superior del parapeto."
        },
        "parametric_spec": {"shape": "albarrana_tower", "plinth_height_m": 4.2, "has_bridge": True}
    })

    # 9. Iglesia medieval mudéjar
    elements.append({
        "id": "CHURCH-01",
        "name": "Iglesia / Ermita Medieval Mudéjar",
        "category": "church",
        "origin_phase": "1300",
        "active_phases": ["1300", "1400", "present"],
        "evidence_level": "E2",
        "geometry_source": "DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL",
        "is_placeholder_geometry": True,
        "position": {**to_utm(18.0, 12.0), "local_x": 18.0, "local_y": 0.0, "local_z": 12.0, "rotation_deg": 90.0},
        "dimensions": {
            "width_m": 8.5,
            "depth_m": 16.0,
            "preserved_height_m": 1.1,
            "reconstructed_height_m": 7.5,
            "height_uncertainty_m": 2.0
        },
        "construction_material": "Muros de ladrillo mudéjar y mampostería, ábside semicircular/poligonal al este y cubierta de madera a dos aguas con teja cerámica.",
        "bibliographic_reference": ["SRC-CM-DEC", "SRC-CM-SITE"],
        "archaeological_evidence": "Cimentaciones excavadas de una iglesia/ermita cristiana orientada este-oeste con espacio cementerial cristiano asociado.",
        "alternative_interpretations": [
            "Posible construcción sobre o junto a una mezquita u oratorio andalusí previo en el interior de la alcazaba (hipótesis E5)."
        ],
        "uncertainty_range": {
            "horizontal_m": 3.5,
            "vertical_m": 2.0,
            "chronological_years": "Siglos XIII–XIV d. C.",
            "confidence_notes": "Planta documentada arqueológicamente (E2); altura de cubierta comparativa (E4)."
        },
        "parametric_spec": {"shape": "mudejar_church"}
    })

    # 10. Arrabal occidental
    elements.append({
        "id": "ARRABAL-W",
        "name": "Arrabal Occidental (Asentamiento extramuros)",
        "category": "settlement",
        "origin_phase": "980",
        "active_phases": ["980", "1100", "1120"],
        "evidence_level": "E4",
        "geometry_source": "VOLUMETRÍA_ESQUEMÁTICA_DE_ZONA (ladera occidental)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(-125.0, 22.0, -12.0), "local_x": -125.0, "local_y": -12.0, "local_z": 22.0, "rotation_deg": 10.0},
        "dimensions": {
            "width_m": 55.0,
            "depth_m": 48.0,
            "preserved_height_m": 0.3,
            "reconstructed_height_m": 3.6,
            "height_uncertainty_m": 1.2
        },
        "construction_material": "Zócalos de mampostería en terrazas, muros de adobe/tapial y cubiertas de teja cerámica (volumetría esquemática).",
        "bibliographic_reference": ["SRC-CM-SITE", "SRC-CM-DEC", "SRC-TORRES-BALBAS-1959"],
        "archaeological_evidence": "Prospecciones y sondeos confirman zonas de asentamiento civil andalusí sin fortificar (arrabales) en las laderas occidentales fuera de la alcazaba.",
        "alternative_interpretations": [
            "La densidad urbana y el trazado exacto de calles no están excavados en extensión; representado como volumetría comparativa transparente (E4)."
        ],
        "uncertainty_range": {
            "horizontal_m": 15.0,
            "vertical_m": 1.2,
            "chronological_years": "Siglos X–inicios del XII d. C. (abandonado tras 1118)",
            "confidence_notes": "Zona atestiguada (E2); viviendas individuales son volumetrías comparativas esquemáticas (E4)."
        },
        "parametric_spec": {"shape": "settlement_cluster", "house_count": 10, "seed": 11}
    })

    # 11. Arrabal meridional
    elements.append({
        "id": "ARRABAL-S",
        "name": "Arrabal Meridional (Asentamiento extramuros)",
        "category": "settlement",
        "origin_phase": "980",
        "active_phases": ["980", "1100", "1120"],
        "evidence_level": "E4",
        "geometry_source": "VOLUMETRÍA_ESQUEMÁTICA_DE_ZONA (ladera meridional)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(12.0, 108.0, -9.0), "local_x": 12.0, "local_y": -9.0, "local_z": 108.0, "rotation_deg": -5.0},
        "dimensions": {
            "width_m": 65.0,
            "depth_m": 45.0,
            "preserved_height_m": 0.3,
            "reconstructed_height_m": 3.6,
            "height_uncertainty_m": 1.2
        },
        "construction_material": "Zócalos de mampostería, muros de adobe/tapial y teja curva (volumetría esquemática).",
        "bibliographic_reference": ["SRC-CM-SITE", "SRC-CM-DEC", "SRC-RAMIREZ-2022"],
        "archaeological_evidence": "Barrio civil extramuros documentado arqueológicamente en la ladera sur, estrechamente vinculado a la necrópolis islámica y al camino de acceso.",
        "alternative_interpretations": [
            "Despoblado progresivamente tras 1118 al trasladarse la población al valle del Henares."
        ],
        "uncertainty_range": {
            "horizontal_m": 15.0,
            "vertical_m": 1.2,
            "chronological_years": "Siglos X–XII d. C.",
            "confidence_notes": "Zona confirmada; viviendas individuales representadas de forma esquemática comparativa (E4)."
        },
        "parametric_spec": {"shape": "settlement_cluster", "house_count": 12, "seed": 23}
    })

    # 12. Necrópolis documentada
    elements.append({
        "id": "NECROPOLIS-S",
        "name": "Necrópolis Documentada (Maqbara islámica y fase cristiana)",
        "category": "necropolis",
        "origin_phase": "980",
        "active_phases": ["980", "1100", "1120", "1300", "1400", "present"],
        "evidence_level": "E2",
        "geometry_source": "DELIMITACIÓN_ESQUEMÁTICA_DE_ZONA (flanco del arrabal sur)",
        "is_placeholder_geometry": True,
        "position": {**to_utm(76.0, 92.0, -10.0), "local_x": 76.0, "local_y": -10.0, "local_z": 92.0, "rotation_deg": 32.0},
        "dimensions": {
            "width_m": 38.0,
            "depth_m": 28.0,
            "preserved_height_m": 0.25,
            "reconstructed_height_m": 0.55,
            "height_uncertainty_m": 0.3
        },
        "construction_material": "Fosas simples excavadas en tierra y señalizaciones calizas (inhumaciones islámicas orientadas hacia La Meca/SE; inhumaciones cristianas posteriores orientadas E–O).",
        "bibliographic_reference": ["SRC-CM-DEC", "SRC-CM-SITE"],
        "archaeological_evidence": "Área funeraria excavada en el arrabal meridional que conserva inhumaciones islámicas orientadas hacia la qibla (La Meca), así como fases funerarias cristianas medievales.",
        "alternative_interpretations": [
            "La extensión total de la maqbara podría prolongarse ladera abajo hacia el sur."
        ],
        "uncertainty_range": {
            "horizontal_m": 8.0,
            "vertical_m": 0.3,
            "chronological_years": "Siglos X–XIV d. C.",
            "confidence_notes": "Presencia y orientación funeraria confirmadas (E2); marcadores superficiales esquemáticos."
        },
        "parametric_spec": {"shape": "necropolis", "grave_count": 24}
    })

    return elements


def build_sqlite(elements):
    db_path = DATA_DIR / "evidence" / "qalat_evidence.sqlite"
    schema_path = DATA_DIR / "evidence" / "evidence_schema.sql"
    bib_path = RESEARCH_DIR / "bibliography.json"

    if db_path.exists():
        db_path.unlink()

    conn = sqlite3.connect(db_path)
    conn.executescript(schema_path.read_text(encoding="utf-8"))

    bib = json.loads(bib_path.read_text(encoding="utf-8"))
    for s in bib["sources"]:
        conn.execute(
            """
            INSERT INTO bibliographic_sources (id, title, author, year, source_type, url, doi_or_isbn)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                s["id"],
                s["title"],
                s["author"],
                s.get("year"),
                s["type"],
                s.get("url"),
                s.get("doi") or s.get("isbn") or s.get("crs") or "",
            ),
        )

    for el in elements:
        conn.execute(
            """
            INSERT INTO architectural_elements (
                id, name, category, origin_phase, active_phases_json, evidence_level,
                geometry_source, is_placeholder_geometry,
                utm_x, utm_y, utm_z, local_x, local_y, local_z, rotation_deg,
                width_m, depth_m, preserved_height_m, reconstructed_height_m, height_uncertainty_m,
                construction_material, bibliographic_refs_json, archaeological_evidence,
                alternative_interpretations_json, uncertainty_range_json, parametric_spec_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                el["id"],
                el["name"],
                el["category"],
                el["origin_phase"],
                json.dumps(el["active_phases"], ensure_ascii=False),
                el["evidence_level"],
                el["geometry_source"],
                1 if el["is_placeholder_geometry"] else 0,
                el["position"]["utm_x"],
                el["position"]["utm_y"],
                el["position"]["utm_z"],
                el["position"]["local_x"],
                el["position"]["local_y"],
                el["position"]["local_z"],
                el["position"]["rotation_deg"],
                el["dimensions"]["width_m"],
                el["dimensions"]["depth_m"],
                el["dimensions"]["preserved_height_m"],
                el["dimensions"]["reconstructed_height_m"],
                el["dimensions"]["height_uncertainty_m"],
                el["construction_material"],
                json.dumps(el["bibliographic_reference"], ensure_ascii=False),
                el["archaeological_evidence"],
                json.dumps(el["alternative_interpretations"], ensure_ascii=False),
                json.dumps(el["uncertainty_range"], ensure_ascii=False),
                json.dumps(el["parametric_spec"], ensure_ascii=False),
            ),
        )

    conn.commit()
    conn.close()
    print(f"Base de datos SQLite generada: {db_path} ({len(elements)} elementos)")


def build_geojson(elements):
    features = []
    ring = []
    for _, _, lx, lz, *_ in TOWER_COORDS:
        utm = to_utm(lx, lz)
        ring.append([utm["utm_x"], utm["utm_y"]])
    ring.append(ring[0])

    features.append({
        "type": "Feature",
        "properties": {
            "id": "PERIMETER-ALCAZABA",
            "name": "Perímetro fortificado de Alcalá la Vieja (~2 ha)",
            "category": "perimeter",
            "evidence_level": "E2",
            "is_placeholder_geometry": True,
            "geometry_source": "DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL"
        },
        "geometry": {
            "type": "Polygon",
            "coordinates": [ring]
        }
    })

    for el in elements:
        features.append({
            "type": "Feature",
            "properties": {
                "id": el["id"],
                "name": el["name"],
                "category": el["category"],
                "origin_phase": el["origin_phase"],
                "evidence_level": el["evidence_level"],
                "is_placeholder_geometry": el["is_placeholder_geometry"],
                "width_m": el["dimensions"]["width_m"],
                "depth_m": el["dimensions"]["depth_m"],
                "reconstructed_height_m": el["dimensions"]["reconstructed_height_m"]
            },
            "geometry": {
                "type": "Point",
                "coordinates": [el["position"]["utm_x"], el["position"]["utm_y"], el["position"]["utm_z"]]
            }
        })

    geojson = {
        "type": "FeatureCollection",
        "name": "qalat_alcala_la_vieja_planta",
        "crs": {
            "type": "name",
            "properties": {"name": "urn:ogc:def:crs:EPSG::25830"}
        },
        "metadata": {
            "status": "GEOMETRÍA_ESQUEMÁTICA_PROVISIONAL_PENDIENTE_CAD",
            "scientific_transparency_notice": "Coordenadas ancladas al origen EPSG:25830 (471419, 4481435) mediante métricas publicadas; sustituir por CAD digitalizado de excavación al incorporar los PDF locales."
        },
        "features": features
    }

    out_path = DATA_DIR / "geometry" / "fortress_footprint.geojson"
    out_path.write_text(json.dumps(geojson, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"GeoJSON generado: {out_path} ({len(features)} entidades)")


def main():
    elements = build_elements()
    out_json = DATA_DIR / "evidence" / "elements.json"
    out_json.write_text(json.dumps(elements, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"JSON de elementos generado: {out_json} ({len(elements)} elementos)")
    build_sqlite(elements)
    build_geojson(elements)


if __name__ == "__main__":
    main()
