import { SITE_ORIGIN_UTM, TerrainMode } from '../types/qalat';

export interface RealDemGrid {
  source: string;
  grid_width: number;
  grid_height: number;
  bounds_utm30n: { min_x: number; max_x: number; min_y: number; max_y: number };
  elevations_m: number[];
}

let activeRealDem: RealDemGrid | null = null;

export function setRealDemGrid(dem: RealDemGrid | null) {
  activeRealDem = dem;
}

export function getActiveRealDem(): RealDemGrid | null {
  return activeRealDem;
}

function sampleRealDem(localX: number, localZ: number): number | null {
  if (!activeRealDem) return null;
  const utmX = SITE_ORIGIN_UTM.x + localX;
  const utmY = SITE_ORIGIN_UTM.y - localZ;
  const { min_x, max_x, min_y, max_y } = activeRealDem.bounds_utm30n;
  if (utmX < min_x || utmX > max_x || utmY < min_y || utmY > max_y) return null;

  const u = (utmX - min_x) / (max_x - min_x);
  const v = (max_y - utmY) / (max_y - min_y); // Row 0 is north (max_y)
  const gx = u * (activeRealDem.grid_width - 1);
  const gy = v * (activeRealDem.grid_height - 1);
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const x1 = Math.min(activeRealDem.grid_width - 1, x0 + 1);
  const y1 = Math.min(activeRealDem.grid_height - 1, y0 + 1);
  const fx = gx - x0;
  const fy = gy - y0;

  const at = (cx: number, cy: number) => activeRealDem!.elevations_m[cy * activeRealDem!.grid_width + cx];
  const e00 = at(x0, y0);
  const e10 = at(x1, y0);
  const e01 = at(x0, y1);
  const e11 = at(x1, y1);
  const elev = (e00 * (1 - fx) + e10 * fx) * (1 - fy) + (e01 * (1 - fx) + e11 * fx) * fy;
  return elev - SITE_ORIGIN_UTM.z;
}

/**
 * Deterministic geomorphological elevation model anchored to real IGN MTN50 / PNOA control points
 * for Alcalá la Vieja (EPSG:25830 origin: X=471419, Y=4481435, Z=644 m).
 *
 * Returns local Y in meters relative to 644.0 m a.s.l. (0.0 = 644 m).
 *
 * SCIENTIFIC TRANSPARENCY:
 * This is a SCHEMATIC_CONTROL_POINT_DEM interpolated from documented IGN elevations:
 *   - Main Fortress Hill (0, 0): 644 m (local y = 0 m)
 *   - Henares River Valley (z ~ -240..-360): 584 m (local y = -60 m)
 *   - Western & Eastern Defensive Ravines: ~605-612 m (local y = -39..-32 m)
 *   - Cerro Malvecino (-360, 150 scaled view / real -569, 235): 695 m (local y = +51 m)
 *   - Cerro Ecce Homo (440, -310 scaled horizon / real 1231, -865): 835 m (local y = +191 m, capped smoothly in local tile)
 *   - Southwestern Defensive Ditch (~5 m wide cut across saddle)
 */

function gaussian(dx: number, dz: number, rx: number, rz: number): number {
  const nx = dx / rx;
  const nz = dz / rz;
  return Math.exp(-(nx * nx + nz * nz));
}

export function getTerrainHeight(x: number, z: number, mode: TerrainMode = 'present'): number {
  const realSample = sampleRealDem(x, z);
  if (realSample !== null) {
    // Keep differential hypothetical medieval ditch cut over real IGN LiDAR terrain
    if (mode === 'medieval_hypothetical') {
      const dxDitch = x + 38;
      const dzDitch = z - 62;
      const rotX = dxDitch * Math.cos(0.38) - dzDitch * Math.sin(0.38);
      const rotZ = dxDitch * Math.sin(0.38) + dzDitch * Math.cos(0.38);
      if (Math.abs(rotX) < 30 && Math.abs(rotZ) < 6) {
        const ditchProfile = Math.exp(-Math.pow(rotZ / 3.2, 2)) * (1 - Math.pow(rotX / 30, 4));
        return realSample - 2.4 * ditchProfile;
      }
    }
    return realSample;
  }

  // Base surrounding plain (~612 m = -32 m local)
  let h = -32.0;

  // 1. Main Fortress Hill (Cerro de Alcalá la Vieja, 644 m -> local 0 m)
  // Flat-topped irregular ~2 ha clay/gypsum promontory
  const hillDist = Math.hypot((x - 2) / 86, (z + 2) / 64);
  if (hillDist < 1.0) {
    // Gentle summit plateau around 0 m
    h = Math.max(h, -1.8 * hillDist * hillDist);
  } else {
    const slope = Math.exp(-Math.pow((hillDist - 1.0) * 2.1, 2));
    h = Math.max(h, -32.0 + 30.2 * slope);
  }

  // 2. Southern & Southwestern Saddle (connects fortress hill toward southern arrabal)
  const saddle = gaussian(x + 25, z - 85, 65, 55);
  h += 18.0 * saddle * (hillDist > 0.9 ? 1.0 : 0.15);

  // 3. Natural Defensive Ravines (Barranco Occidental & Barranco Oriental)
  const westRavine = gaussian(x + 112, z + 15, 36, 95);
  const eastRavine = gaussian(x - 118, z - 5, 38, 105);
  h -= 22.0 * westRavine;
  h -= 24.0 * eastRavine;

  // 4. Henares River Valley (north / northwest, drops to ~584 m = -60 m local)
  // River channel meandering gently along z ≈ -210 + 28*sin(x/140)
  const riverCenterZ = -215 + 26 * Math.sin(x / 145);
  const distToRiver = z - riverCenterZ;
  if (distToRiver < 110) {
    const valleyDrop = Math.max(0, Math.min(1, (110 - distToRiver) / 140));
    h = h * (1 - valleyDrop) + -58.0 * valleyDrop;
  }
  const riverChannel = Math.exp(-Math.pow(distToRiver / 18, 2));
  h -= 4.5 * riverChannel;

  // 5. Western Settlement Terrace (Arrabal Occidental around x=-125, z=22)
  const arrabalW = gaussian(x + 145, z - 28, 65, 55);
  h += 16.0 * arrabalW;

  // 6. Southern Settlement Slope (Arrabal Meridional around x=12, z=108)
  const arrabalS = gaussian(x - 15, z - 125, 85, 65);
  h += 14.0 * arrabalS;

  // 7. Cerro Malvecino (WSW conical siege hill, 695 m -> +51 m local)
  // Placed at scaled scenic distance (-330, 155) for clear visibility in 3D while preserving true bearing
  const malvecino = gaussian(x + 330, z - 155, 105, 95);
  h += 76.0 * malvecino;

  // 8. Cerro del Ecce Homo (ENE tabular peak, 835 m -> +191 m local, flat-topped mesa)
  const ecceDist = Math.hypot((x - 420) / 155, (z + 250) / 135);
  const ecceHeight = ecceDist < 0.45 ? 1.0 : Math.exp(-Math.pow((ecceDist - 0.45) * 1.9, 2));
  h += 185.0 * ecceHeight;

  // 9. Southwestern Defensive Ditch (Foso, ~5 m wide cutting across saddle at z ≈ 62, x ≈ -38)
  const dxDitch = x + 38;
  const dzDitch = z - 62;
  const cosA = Math.cos(0.38);
  const sinA = Math.sin(0.38);
  const rotX = dxDitch * cosA - dzDitch * sinA;
  const rotZ = dxDitch * sinA + dzDitch * cosA;
  if (Math.abs(rotX) < 30 && Math.abs(rotZ) < 6) {
    const ditchProfile = Math.exp(-Math.pow(rotZ / 3.2, 2)) * (1 - Math.pow(rotX / 30, 4));
    // Medieval hypothetical terrain distinguishes deeper un-silted ditch (3.8 m) vs. present silted ditch (1.6 m)
    const ditchDepth = mode === 'medieval_hypothetical' ? 4.2 : 1.8;
    h -= ditchDepth * ditchProfile;
  }

  // 10. Medieval hypothetical subtle terracing in arrabales (distinguished from eroded present-day slopes)
  if (mode === 'medieval_hypothetical' && (arrabalW > 0.35 || arrabalS > 0.35)) {
    h = Math.round(h / 2.2) * 2.2 * 0.35 + h * 0.65;
  }

  // Gentle micro-relief + eroded clay gullies (cárcavas) on northern escarpment
  const northSlope = z < -55 && z > -165 && Math.abs(x) < 120 ? 1 : 0;
  const carcavas = northSlope * 1.6 * Math.sin(x * 0.16) * Math.exp(-Math.pow((z + 105) / 38, 2));
  const micro =
    0.45 * Math.sin(x * 0.045) * Math.cos(z * 0.042) +
    0.22 * Math.sin(x * 0.11 + z * 0.09) +
    carcavas;

  let finalH = h + micro;

  // Smoothly blend outer edge of the 1050 m inner tile into the -58.5 m regional valley plane
  // so there is NO visible hard drop-off seam against the 6.8 km Alcalá de Henares satellite map!
  const edgeDist = Math.max(Math.abs(x), Math.abs(z));
  if (edgeDist > 425) {
    const t = Math.min(1, (edgeDist - 425) / 100);
    const smooth = t * t * (3 - 2 * t);
    finalH = finalH * (1 - smooth) + -58.5 * smooth;
  }

  return finalH;
}

export function isHenaresRiver(x: number, z: number): boolean {
  const riverCenterZ = -215 + 26 * Math.sin(x / 145);
  return Math.abs(z - riverCenterZ) < 16;
}
