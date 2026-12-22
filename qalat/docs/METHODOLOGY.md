# QALAT Archaeological Methodology & Evidence Classification

## 1. Evidence Classification Scale (E1–E5)

Every architectural object in `data/evidence/qalat_evidence.sqlite` and `elements.json` is tagged with a formal epistemic level following virtual archaeology transparency standards (London Charter / Seville Principles):

| Level | Label | Definition | Speculative? |
| :--- | :--- | :--- | :--- |
| **E1** | Existing Measured Remains | Directly measurable standing or consolidated structures (e.g., *Torre Albarrana*, Towers 5 & 6 footings, subterranean *aljibe*). | No |
| **E2** | Excavated & Documented | Confirmed via archaeological excavation trenches and published site plans (e.g., curtain wall footings, silos, Mudéjar church, necropolis). | No |
| **E3** | Historical / Iconographic | Attested in medieval Arabic or Castilian chronicles and archival documentation. | No |
| **E4** | Comparative Reconstruction | Architectural elevations or morphology inferred from contemporary Caliphal Middle March parallels (Gormaz, Vascos, Madrid). | Yes (toggleable) |
| **E5** | Speculative Reconstruction | Hypothetical completion where direct archaeological or textual evidence is absent (e.g., internal garrison quarters). | Yes (toggleable) |

## 2. Chronological & Material Discipline

- **10th-Century Caliphal Phase (Primary 980 CE):** Strictly restricted to documented double-faced limestone ashlar masonry (*sillares calizos*, largely reused from Roman *Complutum*), limited granite blocks, and lime-mortar rubble cores. Late Nasrid stucco ornamentation, Gothic tracery, and later Christian brick towers are excluded.
- **13th–14th-Century Christian / Mudéjar Phases (1300–1400 CE):** Introduces fired brick (*ladrillo*) upper bodies over rubble masonry plinths where archaeologically attested (notably the ~12 m *torre albarrana* of Archbishop Pedro Tenorio and the medieval church).
- **9th-Century Emiral Foundation (c. 850 CE):** Isolated as an explicitly labelled **Unconfirmed Alternative Hypothesis** (`850_hyp`).

## 3. Geospatial Standards

- All horizontal and vertical coordinates are referenced to **ETRS89 / UTM Zone 30N (`EPSG:25830`)**.
- Real elevation data is fetched from the official **IGN / IDEE OGC WCS 2.0.1** service (`https://servicios.idee.es/wcs-inspire/mdt`, Hoja MTN50 `0560 — Alcalá de Henares`) and **PNOA-LiDAR** point clouds processed via PDAL.
- Present-day terrain and hypothetical medieval terrain modifications (un-silted defensive ditch and terraced *arrabal* slopes) are kept strictly separated via the Terrain Visibility Controls.
