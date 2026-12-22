import * as THREE from 'three';

export type MapStyle = 'satellite' | 'hybrid' | 'topo' | 'geomorph';

/**
 * Exact WGS84 geographic center of Alcalá la Vieja (Qal'at 'Abd al-Salam)
 * Corresponding to ETRS89 / UTM 30N X=471419, Y=4481435
 */
export const SITE_LAT = 40.4825;
export const SITE_LON = -3.3372;

function lon2tile(lon: number, zoom: number): number {
  return ((lon + 180) / 360) * Math.pow(2, zoom);
}

function lat2tile(lat: number, zoom: number): number {
  const rad = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, zoom);
}

function tileUrl(style: MapStyle, z: number, x: number, y: number): string {
  if (style === 'satellite' || style === 'hybrid') {
    // Esri World Imagery (high-resolution aerial satellite, CORS-enabled)
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  }
  if (style === 'topo') {
    // OpenTopoMap / IGN-like topographic relief tiles
    return `https://a.tile.openstreetmap.org/${z}/${x}/${y}.png`;
  }
  return '';
}

function overlayLabelsUrl(z: number, x: number, y: number): string {
  // CartoDB Positron / Esri Reference overlay for hybrid labels & roads
  return `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${y}/${x}`;
}

function loadImageCORS(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Builds a high-resolution georeferenced Web Mercator texture covering
 * `terrainSizeMeters × terrainSizeMeters` centered on Alcalá la Vieja (40.4825° N, -3.3372° W).
 * Supports both high-detail inner site tiles (1050 m @ z16) and regional city tiles (6400 m @ z14).
 */
export async function loadGeoreferencedMapTexture(
  style: MapStyle,
  terrainSizeMeters = 1050,
  zoomOverride?: number
): Promise<THREE.CanvasTexture | null> {
  if (style === 'geomorph') return null;

  const zoom = zoomOverride ?? (terrainSizeMeters > 2500 ? 14 : 16);
  const metersPerTile = (40075016.686 * Math.cos((SITE_LAT * Math.PI) / 180)) / Math.pow(2, zoom);
  const centerTx = lon2tile(SITE_LON, zoom);
  const centerTy = lat2tile(SITE_LAT, zoom);

  const halfTiles = terrainSizeMeters / 2 / metersPerTile;
  const minTx = Math.floor(centerTx - halfTiles);
  const maxTx = Math.floor(centerTx + halfTiles);
  const minTy = Math.floor(centerTy - halfTiles);
  const maxTy = Math.floor(centerTy + halfTiles);

  const outSize = terrainSizeMeters > 2500 ? 1536 : 1536;
  const canvas = document.createElement('canvas');
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8b7b63';
  ctx.fillRect(0, 0, outSize, outSize);

  const tileSpan = halfTiles * 2;
  const pxPerTile = outSize / tileSpan;
  const startTx = centerTx - halfTiles;
  const startTy = centerTy - halfTiles;

  const tasks: Promise<void>[] = [];
  let loadedCount = 0;

  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      const dx = (tx - startTx) * pxPerTile;
      const dy = (ty - startTy) * pxPerTile;
      const base = tileUrl(style, zoom, tx, ty);
      tasks.push(
        loadImageCORS(base).then((img) => {
          if (img) {
            ctx.drawImage(img, dx, dy, pxPerTile + 1, pxPerTile + 1);
            loadedCount++;
          }
        })
      );
    }
  }

  await Promise.all(tasks);

  if (loadedCount === 0) {
    return null;
  }

  // If hybrid mode, draw road/place labels on top
  if (style === 'hybrid') {
    const labelTasks: Promise<void>[] = [];
    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        const dx = (tx - startTx) * pxPerTile;
        const dy = (ty - startTy) * pxPerTile;
        labelTasks.push(
          loadImageCORS(overlayLabelsUrl(zoom, tx, ty)).then((img) => {
            if (img) {
              ctx.drawImage(img, dx, dy, pxPerTile + 1, pxPerTile + 1);
            }
          })
        );
      }
    }
    await Promise.all(labelTasks);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}
