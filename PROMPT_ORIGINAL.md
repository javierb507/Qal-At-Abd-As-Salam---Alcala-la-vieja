# Prompt Original e Historial de Creación — Proyecto QALAT

Este documento preserva el **prompt original exacto** utilizado para concebir y generar el proyecto **QALAT — Virtual Archaeology Project (Alcalá la Vieja / *Qal'at 'Abd al-Salam*)**, así como las iteraciones sucesivas que refinaron el visor 3D, el idioma, el realismo y las métricas arqueológicas.

---

## 1. Prompt Fundacional (Generación del Proyecto)

```text
QALAT — Virtual Archaeology Project

OBJECTIVE

Develop a scientifically informed, interactive 3D reconstruction of the archaeological site of Alcalá la Vieja, historically known as Qal’at Abd al-Salam, in Alcalá de Henares, Madrid, Spain.

The project must combine archaeological evidence, historical research, real geospatial data and parametric architectural modelling.

PRIMARY HISTORICAL SCENARIO

Reconstruct the Andalusian fortress around 980 CE, during the Caliphate of Córdoba.

Create additional independent historical scenarios for 1100, 1120, 1300, 1400 and the present-day archaeological remains.

Treat any proposed ninth-century fortress as an unconfirmed alternative hypothesis.

PRIMARY SOURCES

https://www.comunidad.madrid/patrimonio-cultural/yacimiento-alcala-vieja-alcala-henares

https://doi.org/10.3989/arq.arqt.2013.017

https://www.comunidad.madrid/sites/default/files/alcala_de_henares._alcala_la_vieja_dec.pdf

https://www.comunidad.madrid/patrimonio-cultural/excavacion-restauracion-dos-torres-alcala-vieja-alcala-henares

https://publicaciones.uah.es/export/sites/publicaciones/.galleries/Galeria-Servicio-de-Publicaciones/primeras-paginas/9788418979279pp.pdf

https://madridislamico.org/wp-content/uploads/2020/05/TorresBalbasLeopoldoAlcala-0427.pdf

Download accessible publications, extract archaeological plans, identify scales, digitize geometries and create a structured evidence database.

TERRAIN

Obtain real elevation data from IGN and PNOA LiDAR.

Use ETRS89 / UTM zone 30N, EPSG:25830.

Reconstruct the natural terrain, including:

* Main fortress hill.
* Natural defensive ravines.
* Henares river valley.
* Cerro Malvecino.
* Cerro Ecce Homo.
* Western settlement area.
* Southern settlement area.

Do not replace real topography with procedurally generated fantasy terrain.

Distinguish present-day terrain from hypothetical medieval terrain modifications.

ARCHITECTURAL COMPONENTS

Create independent parametric models for:

* Irregular defensive perimeter.
* Nine documented defensive towers.
* Southwestern main entrance.
* Towers 5 and 6.
* Horseshoe arches.
* Entrance passage.
* Underground cistern.
* Storage silos.
* Defensive ditch.
* Internal structures.
* Christian-period albarrana tower.
* Medieval church.
* Western and southern settlements.
* Archaeologically documented necropolis.

Use archaeological plans to establish horizontal geometry.

Do not assign definitive heights to structures without supporting evidence.

CONSTRUCTION MATERIALS

For the tenth-century phase, prioritize documented limestone ashlar masonry and limited granite.

For later Christian phases, incorporate brick construction where supported by archaeological evidence.

Do not introduce late Nasrid decoration, Gothic architecture or later medieval defensive structures into the Caliphal reconstruction.

EVIDENCE SYSTEM

Every architectural object must include:

* Unique identifier.
* Historical phase.
* Geometry source.
* Position.
* Dimensions.
* Construction material.
* Bibliographic reference.
* Archaeological evidence.
* Alternative interpretations.
* Uncertainty range.

Classify evidence using:

E1: existing measured archaeological remains.

E2: excavated and documented structures.

E3: historical or iconographic documentation.

E4: comparative architectural reconstruction.

E5: speculative reconstruction.

The user must be able to hide speculative elements independently.

TECHNOLOGY STACK

Frontend:

* React.
* TypeScript.
* Vite.
* Three.js.
* React Three Fiber.
* Drei.

Geospatial processing:

* Python.
* GDAL.
* Rasterio.
* GeoPandas.
* Shapely.
* PDAL where appropriate.

3D processing:

* Blender Python API.
* glTF and GLB.
* Parametric meshes.

Data:

* JSON.
* GeoJSON.
* SQLite.

INTERACTIVE FEATURES

Implement:

1. Orbit camera.
2. First-person exploration.
3. Drone-style aerial exploration.
4. Historical timeline.
5. Evidence-based visualization.
6. Archaeological ruins overlay.
7. Interactive architectural element selection.
8. Source inspection panel.
9. Measurement tools.
10. Adjustable reconstruction parameters.
11. Alternative hypothesis comparison.
12. Underground cistern cross-section.
13. Terrain visibility controls.
14. Daylight simulation.
15. Model export.

PROJECT STRUCTURE

qalat/
research/
publications/
historical_sources/
archaeological_plans/
photographs/
data/
evidence/
terrain/
geometry/
historical_phases/
models/
caliphal/
christian/
current_ruins/
scripts/
terrain_processing/
plan_digitization/
model_generation/
frontend/
docs/

IMPLEMENTATION PHASES

Phase 1: Collect and index scientific publications.

Phase 2: Extract and georeference archaeological plans.

Phase 3: Obtain and process real elevation data.

Phase 4: Generate the documented footprint of the fortress.

Phase 5: Create parametric walls, towers and entrance structures.

Phase 6: Build the interactive web viewer.

Phase 7: Add alternative architectural hypotheses.

Phase 8: Validate the model against archaeological documentation.

INITIAL DELIVERABLE

Create a working MVP displaying:

* Real terrain when available.
* Georeferenced archaeological footprint.
* Nine individually selectable towers.
* Parametric defensive walls.
* Main entrance.
* Evidence inspector.
* Historical phase selector.

If real terrain or archaeological geometry is not yet available, use an explicitly labelled schematic placeholder.

Never present placeholder geometry as verified archaeological data.

Scientific transparency takes precedence over photorealism.
```

---

## 2. Iteraciones Posteriores de Refinamiento

1. **Localización completa al español:** Traducción integral de la interfaz, controles, etiquetas topográficas, base de datos SQLite/JSON y fases históricas.
2. **Estilo Google Maps 3D y realismo cartográfico:** Incorporación de capas satelitales/híbridas/cartográficas georreferenciadas sobre el relieve 3D, buscador flotante *fly-to*, brújula interactiva, vista 2D/3D, controles de zoom, escala métrica y paneles plegables.
3. **Geolocalización GPS y contexto de la ciudad actual:** Ampliación del mapa regional a **6,8 km × 6,8 km** abarcando toda la ciudad actual de Alcalá de Henares (*Plaza de Cervantes*, *Catedral Magistral*, *Palacio Arzobispal*, *Barrio del Val*, *Puente del Zulema*, *Complutum Romana*) y geolocalización GPS real del navegador con cálculo de distancia y rumbo.
4. **Realismo físico y arquitectónico:** Texturas PBR 1024×1024, entorno de iluminación física (`Environment` + `Lightformer`), cimentaciones profundas adaptadas a ladera, río Henares curvo, camino histórico, puente desmontable sobre el foso, iglesia mudéjar con cubierta a dos aguas y espadaña, vegetación y geología de Los Cerros.
5. **Revisión directa del artículo CSIC 2013 (`arqarqt.revistas.csic.es/index.php/arqarqt/article/view/156/168`):** Incorporación de la modulación en codos andalusíes documentada por López Marcos et al. (2013): **Torre 5 (10 × 12 codos)**, **Torre 6 (8 × 12 codos)**, murallas de **4 codos** de espesor y técnica de núcleo de **calicanto con tablazones de armadura** revestido de sillares calizos y de granito reutilizados de *Complutum*.
