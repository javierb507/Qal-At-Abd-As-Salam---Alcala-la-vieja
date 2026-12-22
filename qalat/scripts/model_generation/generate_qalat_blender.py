#!/usr/bin/env python3
"""
QALAT Virtual Archaeology — Blender Python API (bpy) Parametric Model Generator
Run with:
  blender --background --python qalat/scripts/model_generation/generate_qalat_blender.py

Reads qalat/data/evidence/elements.json and exports phase-separated glTF/GLB assets:
  - qalat/models/caliphal/qalat_980ce.glb
  - qalat/models/christian/qalat_1400ce.glb
  - qalat/models/current_ruins/qalat_present.glb
"""

import json
import math
from pathlib import Path

try:
    import bpy
except ImportError:
    bpy = None

BASE_DIR = Path(__file__).resolve().parents[2]
ELEMENTS_PATH = BASE_DIR / "data" / "evidence" / "elements.json"


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_or_create_material(name: str, rgba: tuple[float, float, float, float]):
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name=name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = rgba
            bsdf.inputs["Roughness"].default_value = 0.85
    return mat


def create_element_mesh(el: dict, phase: str):
    dims = el["dimensions"]
    pos = el["position"]
    height = dims["preserved_height_m"] if phase == "present" else dims["reconstructed_height_m"]
    w, d = dims["width_m"], dims["depth_m"]
    # Blender uses Z-up; convert Three.js (x, y, z) -> Blender (x, -z, y)
    bx = pos["local_x"]
    by = -pos["local_z"]
    bz = pos["local_y"] + height / 2.0

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(bx, by, bz))
    obj = bpy.context.active_object
    obj.name = f"{el['id']}_{phase}"
    obj.scale = (w, d, height)
    obj.rotation_euler = (0.0, 0.0, math.radians(-pos.get("rotation_deg", 0.0)))

    # Attach scientific evidence metadata as custom properties in glTF extras
    obj["qalat_id"] = el["id"]
    obj["evidence_level"] = el["evidence_level"]
    obj["origin_phase"] = el["origin_phase"]
    obj["is_placeholder_geometry"] = bool(el["is_placeholder_geometry"])

    if el["category"] in ("albarrana", "church"):
        mat = get_or_create_material("MudejarBrick", (0.62, 0.28, 0.19, 1.0))
    elif el["category"] == "cistern":
        mat = get_or_create_material("HydraulicMortar", (0.45, 0.50, 0.54, 1.0))
    else:
        mat = get_or_create_material("CaliphalLimestoneAshlar", (0.76, 0.69, 0.56, 1.0))
    obj.data.materials.append(mat)


def export_phase(elements: list, phase: str, out_glb: Path):
    clear_scene()
    count = 0
    for el in elements:
        if phase in el["active_phases"]:
            create_element_mesh(el, phase)
            count += 1
    out_glb.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(out_glb),
        export_format="GLB",
        export_extras=True,
    )
    print(f"Exported {count} objects for phase '{phase}' -> {out_glb}")


def main():
    if bpy is None:
        print("This script must be executed inside Blender (`blender --background --python ...`).")
        return

    elements = json.loads(ELEMENTS_PATH.read_text(encoding="utf-8"))
    export_phase(elements, "980", BASE_DIR / "models" / "caliphal" / "qalat_980ce.glb")
    export_phase(elements, "1400", BASE_DIR / "models" / "christian" / "qalat_1400ce.glb")
    export_phase(elements, "present", BASE_DIR / "models" / "current_ruins" / "qalat_present.glb")


if __name__ == "__main__":
    main()
