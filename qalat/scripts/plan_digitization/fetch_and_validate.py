#!/usr/bin/env python3
"""
Download accessible primary publications indexed in research/publications/bibliography.json
and validate GeoJSON footprints in EPSG:25830 using GeoPandas/Shapely.
"""

import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
BIB_PATH = BASE_DIR / "research" / "publications" / "bibliography.json"
FOOTPRINT_PATH = BASE_DIR / "data" / "geometry" / "fortress_footprint.geojson"


def download_publications():
    try:
        import requests
    except ImportError:
        print("Install requests to download publications: pip install -r scripts/requirements.txt")
        return

    bib = json.loads(BIB_PATH.read_text(encoding="utf-8"))
    for src in bib["sources"]:
        local_rel = src.get("local_file")
        url = src.get("url")
        if not local_rel or not url:
            continue
        dest = BASE_DIR / local_rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        try:
            print(f"Downloading {src['id']} -> {dest.name} ...")
            r = requests.get(url, timeout=30, headers={"User-Agent": "QALAT-Virtual-Archaeology/1.0"})
            r.raise_for_status()
            dest.write_bytes(r.content)
            src["status"] = "downloaded"
            print(f"  OK ({dest.stat().st_size:,} bytes)")
        except Exception as exc:
            print(f"  Skipped/Failed ({exc})")

    BIB_PATH.write_text(json.dumps(bib, indent=2, ensure_ascii=False), encoding="utf-8")


def validate_footprint_crs():
    """Verify fortress_footprint.geojson geometry validity & enclosed area in EPSG:25830."""
    try:
        import geopandas as gpd
    except ImportError:
        print("GeoPandas not installed; skipping Shapely/GeoPandas geometry validation.")
        return

    gdf = gpd.read_file(FOOTPRINT_PATH)
    gdf = gdf.set_crs("EPSG:25830", allow_override=True)
    polygons = gdf[gdf.geometry.type == "Polygon"]
    for _, row in polygons.iterrows():
        area_ha = row.geometry.area / 10000.0
        perim_m = row.geometry.length
        print(f"Validated {row['id']}: area = {area_ha:.2f} ha, perimeter = {perim_m:.1f} m (valid={row.geometry.is_valid})")


if __name__ == "__main__":
    download_publications()
    validate_footprint_crs()
