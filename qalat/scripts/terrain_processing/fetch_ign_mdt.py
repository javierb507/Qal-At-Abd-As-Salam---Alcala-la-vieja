#!/usr/bin/env python3
"""
IGN / IDEE MDT02 & PNOA-LiDAR Terrain Acquisition and Processing Pipeline
CRS: ETRS89 / UTM Zone 30N (EPSG:25830)
Coverage: Alcalá la Vieja (471419, 4481435), Henares Valley, Cerro Malvecino, Cerro Ecce Homo.
"""

import json
import sys
from pathlib import Path
from urllib.parse import urlencode

BASE_DIR = Path(__file__).resolve().parents[2]
TERRAIN_DIR = BASE_DIR / "data" / "terrain"

# Bounding box in EPSG:25830 covering fortress hill, ravines, Henares valley,
# Cerro Malvecino (470850, 4481200) and Cerro Ecce Homo (472650, 4482300)
BBOX_EPSG25830 = {
    "min_x": 470200.0,
    "max_x": 473000.0,
    "min_y": 4480600.0,
    "max_y": 4482600.0,
}

WCS_ENDPOINT = "https://servicios.idee.es/wcs-inspire/mdt"
COVERAGE_ID = "Elevacion25830_2"  # IGN MDT02 (2 m resolution) in EPSG:25830


def build_wcs_url() -> str:
    """Build OGC WCS 2.0.1 GetCoverage URL for IGN MDT02 GeoTIFF."""
    params = [
        ("service", "WCS"),
        ("version", "2.0.1"),
        ("request", "GetCoverage"),
        ("coverageId", COVERAGE_ID),
        ("format", "image/tiff"),
        ("subset", f"x({BBOX_EPSG25830['min_x']},{BBOX_EPSG25830['max_x']})"),
        ("subset", f"y({BBOX_EPSG25830['min_y']},{BBOX_EPSG25830['max_y']})"),
    ]
    return f"{WCS_ENDPOINT}?{urlencode(params)}"


def download_geotiff(out_tif: Path) -> bool:
    try:
        import requests
    except ImportError:
        print("Install requests (`pip install -r scripts/requirements.txt`) to download IGN MDT.")
        return False

    url = build_wcs_url()
    print(f"Requesting IGN MDT02 GeoTIFF:\n  {url}")
    resp = requests.get(url, timeout=60)
    resp.raise_for_status()
    out_tif.write_bytes(resp.content)
    print(f"Saved real IGN MDT GeoTIFF to {out_tif} ({out_tif.stat().st_size:,} bytes)")
    return True


def geotiff_to_web_dem(tif_path: Path, out_json: Path, target_grid: int = 160):
    """Downsample GeoTIFF using Rasterio/GDAL into a compact JSON heightmap for Three.js."""
    try:
        import numpy as np
        import rasterio
        from rasterio.enums import Resampling
    except ImportError:
        print("Install rasterio & numpy (`pip install -r scripts/requirements.txt`) to process GeoTIFF.")
        return

    with rasterio.open(tif_path) as src:
        data = src.read(
            1,
            out_shape=(target_grid, target_grid),
            resampling=Resampling.bilinear,
        )
        bounds = src.bounds
        nodata = src.nodata
        if nodata is not None:
            data = np.where(data == nodata, np.nanmedian(data), data)

        payload = {
            "crs": "EPSG:25830",
            "source": "IGN_MDT02_PNOA_LIDAR",
            "is_real_dem": True,
            "grid_width": target_grid,
            "grid_height": target_grid,
            "bounds_utm30n": {
                "min_x": bounds.left,
                "max_x": bounds.right,
                "min_y": bounds.bottom,
                "max_y": bounds.top,
            },
            "origin_utm30n": {"x": 471419.0, "y": 4481435.0, "z": 644.0},
            "elevations_m": [round(float(v), 2) for v in data.flatten()],
        }
        out_json.write_text(json.dumps(payload), encoding="utf-8")
        print(f"Exported real web DEM JSON to {out_json}")


if __name__ == "__main__":
    TERRAIN_DIR.mkdir(parents=True, exist_ok=True)
    tif_file = TERRAIN_DIR / "alcala_la_vieja_mdt02_25830.tif"
    json_file = TERRAIN_DIR / "alcala_la_vieja_dem_real.json"
    if "--print-url" in sys.argv:
        print(build_wcs_url())
    else:
        if download_geotiff(tif_file):
            geotiff_to_web_dem(tif_file, json_file)
