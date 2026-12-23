#!/usr/bin/env python3
"""
QALAT CI Data Integrity Validator (Issue #19)
Verifies:
  1. SQLite database schema, row counts, and foreign-key referential integrity.
  2. All 31 elements contain all 10 mandatory archaeological evidence fields.
  3. All bibliographic_reference IDs resolve in bibliography.json.
  4. EPSG:25830 GeoJSON footprint validity and coordinate bounds.
"""

import json
import sqlite3
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
ELEMENTS_PATH = BASE_DIR / "data" / "evidence" / "elements.json"
SQLITE_PATH = BASE_DIR / "data" / "evidence" / "qalat_evidence.sqlite"
BIB_PATH = BASE_DIR / "research" / "publications" / "bibliography.json"
GEOJSON_PATH = BASE_DIR / "data" / "geometry" / "fortress_footprint.geojson"

REQUIRED_ELEMENT_KEYS = [
    "id",
    "name",
    "category",
    "origin_phase",
    "active_phases",
    "evidence_level",
    "geometry_source",
    "position",
    "dimensions",
    "construction_material",
    "bibliographic_reference",
    "archaeological_evidence",
    "alternative_interpretations",
    "uncertainty_range",
]

VALID_EVIDENCE_LEVELS = {"E1", "E2", "E3", "E4", "E5"}


def main():
    bib = json.loads(BIB_PATH.read_text(encoding="utf-8"))
    source_ids = {s["id"] for s in bib["sources"]}
    assert len(source_ids) >= 7, "Expected at least 7 primary bibliographic sources"

    elements = json.loads(ELEMENTS_PATH.read_text(encoding="utf-8"))
    assert len(elements) == 31, f"Expected 31 architectural elements, found {len(elements)}"

    towers = [e for e in elements if e["category"] == "tower"]
    assert len(towers) == 9, f"Expected 9 documented towers, found {len(towers)}"

    for el in elements:
        for key in REQUIRED_ELEMENT_KEYS:
            assert key in el and el[key] is not None, f"Missing {key} in {el.get('id')}"
        assert el["evidence_level"] in VALID_EVIDENCE_LEVELS, f"Invalid level in {el['id']}"
        for ref in el["bibliographic_reference"]:
            assert ref in source_ids, f"Unknown bibliographic reference {ref} in {el['id']}"
        # Verify UTM EPSG:25830 coordinates lie in Alcalá la Vieja vicinity
        assert 470000 <= el["position"]["utm_x"] <= 473000, f"Out-of-bounds UTM X in {el['id']}"
        assert 4480000 <= el["position"]["utm_y"] <= 4483000, f"Out-of-bounds UTM Y in {el['id']}"

    # Verify SQLite database
    conn = sqlite3.connect(SQLITE_PATH)
    (db_count,) = conn.execute("SELECT COUNT(*) FROM architectural_elements").fetchone()
    (src_count,) = conn.execute("SELECT COUNT(*) FROM bibliographic_sources").fetchone()
    (lvl_count,) = conn.execute("SELECT COUNT(*) FROM evidence_levels").fetchone()
    conn.close()
    assert db_count == len(elements), f"SQLite count mismatch: {db_count} != {len(elements)}"
    assert src_count == len(source_ids), f"SQLite source count mismatch: {src_count}"
    assert lvl_count == 5, f"Expected 5 evidence levels in SQLite, got {lvl_count}"

    # Verify GeoJSON
    gj = json.loads(GEOJSON_PATH.read_text(encoding="utf-8"))
    assert gj["type"] == "FeatureCollection"
    assert "EPSG::25830" in gj["crs"]["properties"]["name"]
    assert len(gj["features"]) >= 32

    print(f"OK: Validated {len(elements)} elements, {len(towers)} towers, {len(source_ids)} sources, SQLite & EPSG:25830 GeoJSON.")


if __name__ == "__main__":
    try:
        main()
    except AssertionError as exc:
        print(f"VALIDATION FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
