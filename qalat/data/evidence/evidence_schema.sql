-- Esquema de la Base de Datos de Evidencias — Proyecto QALAT
-- SRC: ETRS89 / UTM Huso 30N (EPSG:25830)

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS bibliographic_sources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    year INTEGER,
    source_type TEXT NOT NULL,
    url TEXT,
    doi_or_isbn TEXT
);

CREATE TABLE IF NOT EXISTS evidence_levels (
    code TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    description TEXT NOT NULL,
    color_hex TEXT NOT NULL,
    is_speculative INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS architectural_elements (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    origin_phase TEXT NOT NULL,
    active_phases_json TEXT NOT NULL,
    evidence_level TEXT NOT NULL REFERENCES evidence_levels(code),
    geometry_source TEXT NOT NULL,
    is_placeholder_geometry INTEGER NOT NULL DEFAULT 1,
    utm_x REAL NOT NULL,
    utm_y REAL NOT NULL,
    utm_z REAL NOT NULL,
    local_x REAL NOT NULL,
    local_y REAL NOT NULL,
    local_z REAL NOT NULL,
    rotation_deg REAL NOT NULL DEFAULT 0,
    width_m REAL NOT NULL,
    depth_m REAL NOT NULL,
    preserved_height_m REAL NOT NULL,
    reconstructed_height_m REAL NOT NULL,
    height_uncertainty_m REAL NOT NULL,
    construction_material TEXT NOT NULL,
    bibliographic_refs_json TEXT NOT NULL,
    archaeological_evidence TEXT NOT NULL,
    alternative_interpretations_json TEXT NOT NULL,
    uncertainty_range_json TEXT NOT NULL,
    parametric_spec_json TEXT NOT NULL
);

INSERT OR REPLACE INTO evidence_levels (code, label, description, color_hex, is_speculative) VALUES
('E1', 'Restos existentes medidos', 'Estructuras arqueológicas en pie o consolidadas directamente medibles en el yacimiento.', '#2ecc71', 0),
('E2', 'Estructuras excavadas y documentadas', 'Estructuras confirmadas mediante excavación arqueológica y planimetría publicada.', '#3498db', 0),
('E3', 'Documentación histórica o iconográfica', 'Elementos atestiguados en crónicas árabes o castellanas y documentación archivística.', '#f1c40f', 0),
('E4', 'Reconstrucción arquitectónica comparativa', 'Alzado o morfología inferida a partir de paralelos califales contemporáneos (Gormaz, Vascos, Madrid).', '#e67e22', 1),
('E5', 'Reconstrucción especulativa', 'Compleción hipotética donde no existe evidencia arqueológica ni textual directa.', '#e74c3c', 1);
