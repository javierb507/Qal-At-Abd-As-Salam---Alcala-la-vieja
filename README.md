# QALAT — Proyecto de Arqueología Virtual de Alcalá la Vieja (*Qal'at 'Abd al-Salam*)

Reconstrucción 3D interactiva, georreferenciada y científicamente informada del yacimiento arqueológico de **Alcalá la Vieja** (*Qal'at 'Abd al-Salam*), situado en el Parque Natural de Los Cerros de **Alcalá de Henares (Madrid, España)**.

El proyecto combina evidencia arqueológica documentada, investigación histórica, datos geoespaciales reales (`ETRS89 / UTM Huso 30N · EPSG:25830`), cartografía satelital tipo Google Maps 3D y modelado arquitectónico paramétrico con trazabilidad epistémica completa (**E1–E5**).

---

## Principio de Transparencia Científica

> **La transparencia científica prevalece sobre el fotorrealismo.**  
> En esta versión MVP, el relieve 3D se interpola a partir de puntos de control altimétricos documentados del IGN (`MDT esquemático` pendiente de ingesta del GeoTIFF oficial `MDT02 / PNOA-LiDAR`) y las plantas horizontales se etiquetan explícitamente como `DIGITALIZACIÓN_ESQUEMÁTICA_PROVISIONAL` ancladas a métricas publicadas (incluyendo la modulación en codos de López Marcos et al., 2013). Ninguna geometría provisional se presenta como levantamiento arqueológico definitivo.

---

## Escenarios Históricos Independientes

| Fase | Periodo | Estatus |
| :--- | :--- | :--- |
| **c. 980 d. C. (Principal)** | Califato de Córdoba (*al-Hakam II / Hisham II*) | **Escenario principal reconstruido** |
| **c. 850 d. C.** | Emirato de Córdoba (*Muhammad I*) | **Hipótesis alternativa no confirmada** |
| **c. 1100 d. C.** | Taifa de Toledo / Frontera Almorávide | Escenario histórico independiente |
| **c. 1120 d. C.** | Posconquista castellana (tras el asedio de 1118) | Escenario histórico independiente |
| **c. 1300 d. C.** | Plena Edad Media cristiana / Iglesia mudéjar | Escenario histórico independiente |
| **c. 1400 d. C.** | Reformas del arzobispo Pedro Tenorio (*Torre Albarrana*) | Escenario histórico independiente |
| **Actualidad** | Restos arqueológicos consolidados (BIC) | Estado actual del yacimiento |

---

## Características Principales del Visor 3D

- **Experiencia tipo Google Maps / Google Earth 3D:**
  - Capas de mapa reales georreferenciadas (**Satélite**, **Híbrido**, **Mapa** y **Relieve**).
  - **Entorno regional de la ciudad actual de Alcalá de Henares (6,8 km × 6,8 km)** con silueta urbana, torre de la Catedral Magistral e hitos clicables (*Plaza de Cervantes*, *Catedral Magistral*, *Palacio Arzobispal*, *Barrio del Val*, *Puente del Zulema*, *Complutum Romana*).
  - **Geolocalización GPS real («Mi ubicación»)** con cálculo de distancia geodésica y rumbo hacia la fortaleza, marcador azul pulsante y modo de simulación in situ.
  - Buscador flotante con vuelo suave (*fly-to*), brújula interactiva, vista 2D/3D, zoom `+`/`−`, barra de escala métrica y telemetría **WGS84 + ETRS89 / UTM 30N (`EPSG:25830`)**.
- **Las 15 herramientas arqueológicas interactivas:**
  1. Cámara orbital · 2. Exploración en primera persona (`WASD`, 1,65 m) · 3. Dron aéreo libre (`WASD + Q/E`) · 4. Línea temporal histórica · 5. Visualización por materiales vs. niveles de evidencia (`E1–E5`) + filtro independiente para ocultar especulativos (`E4–E5`) · 6. Superposición de restos arqueológicos conservados · 7. Selección interactiva de las 9 torres (`T1`–`T9`) y todas las estructuras · 8. Panel inspector de fuentes y 10 campos de evidencia · 9. Regla de medición 3D punto a punto · 10. Parámetros de reconstrucción ajustables y envolvente de incertidumbre (`±m`) · 11. Comparador de hipótesis alternativas · 12. Sección transversal interactiva del aljibe subterráneo (~30 m², 7 m prof., arcos fajones) · 13. Controles de terreno actual vs. medieval hipotético · 14. Simulación solar precisa a 40,48° N · 15. Exportación directa a `.GLB`, `.GeoJSON` y `.JSON`.

---

## Estructura del Repositorio

```text
.
├── README.md                              # Documentación principal del proyecto
├── PROMPT_ORIGINAL.md                     # Prompt original y evolución que generó el proyecto
└── qalat/
    ├── research/
    │   ├── publications/                  # bibliography.json indexado y PDFs primarios
    │   ├── historical_sources/            # Fuentes históricas y crónicas
    │   ├── archaeological_plans/          # Planimetrías arqueológicas georreferenciadas
    │   └── photographs/                   # Fotografía de referencia
    ├── data/
    │   ├── evidence/                      # Base de datos SQLite, esquema SQL y elements.json
    │   ├── terrain/                       # Puntos de control IGN y salidas MDT02/LiDAR
    │   ├── geometry/                      # fortress_footprint.geojson (EPSG:25830)
    │   └── historical_phases/             # phases.json (850_hyp..present)
    ├── models/                            # Exportaciones GLB (caliphal / christian / current_ruins)
    ├── scripts/
    │   ├── terrain_processing/            # Descarga WCS IGN MDT02 + pipeline PDAL PNOA-LiDAR
    │   ├── plan_digitization/             # Descarga de publicaciones + validación GeoPandas/Shapely
    │   └── model_generation/              # Script Blender Python API (bpy) para exportar GLB
    ├── frontend/                          # Visor 3D: React + TypeScript + Vite + Three.js + R3F + Drei
    └── docs/
        ├── METODOLOGIA_ARQUEOLOGICA.md    # Escala E1–E5, disciplina material y fuentes
        ├── ARQUITECTURA_TECNICA.md        # Diseño técnico del visor, PBR y pipelines SIG
        └── GUIA_DE_USO.md                 # Guía rápida de las 15 herramientas interactivas
```

---

## Puesta en Marcha

### 1. Arrancar el Visor 3D Interactivo
```bash
cd qalat/frontend
npm install
npm run dev
```
Abrir en el navegador: `http://127.0.0.1:5173/`

### 2. Reconstruir la Base de Datos SQLite de Evidencias y GeoJSON
```bash
python3 qalat/data/evidence/build_db.py
```

### 3. Ingesta de Datos Reales IGN MDT02 / PNOA-LiDAR y Publicaciones
```bash
pip install -r qalat/scripts/requirements.txt
python3 qalat/scripts/terrain_processing/fetch_ign_mdt.py
python3 qalat/scripts/plan_digitization/fetch_and_validate.py
```

### 4. Generación Paramétrica en Blender (`bpy`)
```bash
blender --background --python qalat/scripts/model_generation/generate_qalat_blender.py
```

---

## Documentación Adicional

- [PROMPT_ORIGINAL.md](./PROMPT_ORIGINAL.md) — Prompt íntegro que dio origen al proyecto y su historial de iteraciones.
- [qalat/docs/METODOLOGIA_ARQUEOLOGICA.md](./qalat/docs/METODOLOGIA_ARQUEOLOGICA.md) — Criterios científicos, escala `E1–E5` y fuentes primarias (incl. López Marcos et al., CSIC 2013).
- [qalat/docs/ARQUITECTURA_TECNICA.md](./qalat/docs/ARQUITECTURA_TECNICA.md) — Arquitectura frontend 3D, motor de teselas satélite, texturas PBR y pipelines Python/Blender.
- [qalat/docs/GUIA_DE_USO.md](./qalat/docs/GUIA_DE_USO.md) — Manual de uso de las 15 funcionalidades interactivas y la geolocalización GPS.
