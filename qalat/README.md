# QALAT — Virtual Archaeology Project

> **🌐 Live 3D Web Viewer (GitHub Pages):** https://javierb507.github.io/Qal-At-Abd-As-Salam---Alcala-la-vieja/

**Site:** Alcalá la Vieja (*Qal'at 'Abd al-Salam*), Alcalá de Henares, Madrid, Spain  
**Coordinate Reference System:** ETRS89 / UTM Zone 30N (`EPSG:25830`)  
**Site Origin:** `X = 471,419 m`, `Y = 4,481,435 m`, `Z = 644 m a.s.l.`

## Scientific Transparency Statement

> **Placeholder vs. Verified Data:** In this initial MVP, the terrain mesh is interpolated from real documented IGN MTN50 topographic control points (`SCHEMATIC_CONTROL_POINT_DEM`) and architectural horizontal footprints are explicitly labelled as `SCHEMATIC_PLAN_DIGITIZATION` anchored to published archaeological metrics. No placeholder geometry is presented as verified survey data. Run the provided IGN MDT02 / PNOA-LiDAR and plan digitization scripts to ingest authoritative survey rasters and CAD plans.

## Directory Structure

```text
qalat/
├── research/
│   ├── publications/          # Indexed bibliography.json & downloaded primary PDFs
│   ├── historical_sources/    # Chronicle notes and archival excerpts
│   ├── archaeological_plans/  # Georeferenced archaeological plans (EPSG:25830)
│   └── photographs/           # Reference site photography
├── data/
│   ├── evidence/              # SQLite evidence DB, schema SQL, and elements.json
│   ├── terrain/               # IGN control points & MDT02 / PNOA-LiDAR outputs
│   ├── geometry/              # Georeferenced fortress_footprint.geojson (EPSG:25830)
│   └── historical_phases/     # Independent historical scenarios (850_hyp..present)
├── models/
│   ├── caliphal/              # Exported 980 CE glTF/GLB assets
│   ├── christian/             # Exported 1400 CE glTF/GLB assets
│   └── current_ruins/         # Exported present-day ruins glTF/GLB assets
├── scripts/
│   ├── terrain_processing/    # IGN WCS MDT02 fetcher & PDAL PNOA-LiDAR pipeline
│   ├── plan_digitization/     # Publication downloader & GeoPandas/Shapely validator
│   └── model_generation/      # Blender Python API (bpy) parametric GLB exporter
├── frontend/                  # React + TypeScript + Vite + Three.js + R3F + Drei
└── docs/                      # Archaeological methodology & evidence protocol
```

## Quick Start

### 1. Run the Interactive 3D Web Viewer
```bash
cd qalat/frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### 2. Rebuild the Evidence SQLite Database & GeoJSON
```bash
python3 qalat/data/evidence/build_db.py
```

### 3. Ingest Real IGN MDT02 Elevation Data & Primary Publications
```bash
pip install -r qalat/scripts/requirements.txt
python3 qalat/scripts/terrain_processing/fetch_ign_mdt.py
python3 qalat/scripts/plan_digitization/fetch_and_validate.py
```

### 4. Generate Parametric GLB Models via Blender
```bash
blender --background --python qalat/scripts/model_generation/generate_qalat_blender.py
```

## Historical Scenarios
- **c. 980 CE (Primary):** Caliphate of Córdoba fortress — limestone ashlar masonry reused from Roman *Complutum*, limited granite, 9 towers, Towers 5 & 6 with double horseshoe arch entrance, vaulted cistern, silos, defensive ditch, western & southern *arrabales*, Islamic *maqbara*.
- **c. 850 CE (Unconfirmed Hypothesis):** Proposed 9th-century Emiral nucleus (explicitly marked as unconfirmed).
- **c. 1100 CE:** Late Taifa / Almoravid frontier stronghold prior to the 1118 siege.
- **c. 1120 CE:** Immediate post-1118 Christian conquest under Archbishop Bernardo de Sedirac.
- **c. 1300 CE:** High Medieval Christian / Mudéjar church and cemetery phase.
- **c. 1400 CE:** Archbishop Pedro Tenorio reforms featuring the brick-and-masonry *torre albarrana* (~12 m).
- **Present-Day Ruins:** Contemporary consolidated archaeological remains.
