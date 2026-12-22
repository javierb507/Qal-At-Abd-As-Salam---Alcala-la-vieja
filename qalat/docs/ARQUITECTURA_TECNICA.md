# Arquitectura Técnica — Proyecto QALAT

## 1. Visión General del Sistema

```mermaid
flowchart LR
  A["Fuentes Primarias & IGN WCS"] --> B["Scripts Python SIG (GDAL/Rasterio/PDAL)"]
  A --> C["build_db.py"]
  C --> D["qalat_evidence.sqlite + elements.json + GeoJSON"]
  D --> E["Blender Python API (bpy) -> .GLB"]
  D --> F["Visor Web 3D (React + Three.js + R3F)"]
  B --> F
```

## 2. Sistema de Coordenadas

- **SRC oficial del proyecto:** `ETRS89 / UTM Huso 30N` (`EPSG:25830`).
- **Origen local del escenario 3D:** `X = 471.419 m`, `Y = 4.481.435 m`, `Z = 644 m s.n.m.` (WGS84 equivalente: `40.4825° N, -3.3372° O`).
- **Conversión Three.js ↔ UTM:**
  - `utm_x = 471419 + local_x`
  - `utm_y = 4481435 - local_z`
  - `elevacion = 644 + local_y`

## 3. Frontend 3D (`qalat/frontend/`)

- **Stack:** React 18, TypeScript 5, Vite 5, Three.js, `@react-three/fiber`, `@react-three/drei`, `lucide-react`.
- **Terreno de doble escala:**
  - **Malla interna de alta resolución (`1.050 m × 1.050 m`, 200×200 segmentos):** relieve del cerro de Alcalá la Vieja, barrancos naturales, río Henares curvo, collado sur con foso defensivo, Cerro Malvecino y Cerro Ecce Homo, con transición suave en bordes hacia el valle (`-58,5 m`).
  - **Contexto regional (`6.800 m × 6.800 m`):** teselas Web Mercator georreferenciadas (Esri World Imagery / Híbrido / OpenStreetMap) cubriendo la ciudad actual de Alcalá de Henares, silueta urbana 3D y torre de la Catedral Magistral.
- **Materiales PBR procedurales (`src/utils/materials.ts`):** texturas 1024×1024 generadas en `<canvas>` con mapas de color, *bump* y *roughness* para sillería caliza califal, mampostería, ladrillo mudéjar, teja árabe y roble envejecido, iluminadas mediante entorno físico offline (`<Environment>` + `<Lightformer>`).
- **Exportación en tiempo real:** `GLTFExporter` integrado para descargar el modelo activo en `.glb`, además de exportación directa de `elements.json` y `fortress_footprint.geojson`.

## 4. Pipelines Geoespaciales y 3D (`qalat/scripts/`)

- `terrain_processing/fetch_ign_mdt.py`: petición OGC WCS 2.0.1 a `https://servicios.idee.es/wcs-inspire/mdt` (`Elevacion25830_2`) y conversión con `rasterio` a malla JSON web.
- `terrain_processing/pnoa_lidar_pipeline.json`: clasificación de suelo (`Classification[2:2]`) de nubes PNOA-LiDAR `.laz` mediante PDAL.
- `plan_digitization/fetch_and_validate.py`: descarga automatizada de publicaciones y validación topológica de `fortress_footprint.geojson` con `geopandas`/`shapely`.
- `model_generation/generate_qalat_blender.py`: generación paramétrica por fases en Blender (`bpy`) con metadatos de evidencia incrustados en `extras` de glTF.
