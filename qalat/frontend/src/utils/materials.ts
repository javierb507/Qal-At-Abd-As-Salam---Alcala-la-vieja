import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function toTiledTexture(canvas: HTMLCanvasElement, rx: number, ry: number, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * High-res 1024×1024 Caliphal limestone ashlar masonry (sillares calizos de Complutum + bloques de granito)
 * Includes recessed lime-mortar joints, chisel striations, warm ochre weathering, and subtle AO gradient.
 */
export function createCaliphalAshlarTextures(): PBRTextureSet {
  const size = 1024;
  const [cDiff, ctxD] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const [cRough, ctxR] = makeCanvas(size, size);
  const rand = seededRand(980);

  // Recessed lime mortar bed
  ctxD.fillStyle = '#7e715b';
  ctxD.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#181818';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#f0f0f0';
  ctxR.fillRect(0, 0, size, size);

  const rows = 14;
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    let x = (r % 2) * -48;
    while (x < size) {
      const bw = 96 + Math.floor(rand() * 88);
      // 14% documented granite spolia blocks
      const isGranite = rand() < 0.14;
      const baseL = isGranite ? 50 + rand() * 14 : 64 + rand() * 15;
      const hue = isGranite ? 26 + rand() * 8 : 35 + rand() * 9;
      const sat = isGranite ? 9 + rand() * 6 : 24 + rand() * 13;

      // Stone block fill with subtle top-to-bottom light gradient
      const grad = ctxD.createLinearGradient(0, y + 3, 0, y + rowH - 3);
      grad.addColorStop(0, `hsl(${hue}, ${sat}%, ${baseL + 4}%)`);
      grad.addColorStop(0.7, `hsl(${hue}, ${sat}%, ${baseL}%)`);
      grad.addColorStop(1, `hsl(${hue}, ${sat + 4}%, ${baseL - 7}%)`);
      ctxD.fillStyle = grad;
      ctxD.fillRect(x + 3, y + 3, bw - 6, rowH - 6);

      // Subtle dark AO bevel around each ashlar
      ctxD.strokeStyle = 'rgba(42, 33, 22, 0.35)';
      ctxD.lineWidth = 2;
      ctxD.strokeRect(x + 3.5, y + 3.5, bw - 7, rowH - 7);

      // Chisel grain & limestone pores
      for (let k = 0; k < 28; k++) {
        const gx = x + 5 + rand() * (bw - 10);
        const gy = y + 5 + rand() * (rowH - 10);
        ctxD.fillStyle = rand() > 0.45 ? 'rgba(255,247,230,0.09)' : 'rgba(58,44,28,0.12)';
        ctxD.fillRect(gx, gy, 5 + rand() * 16, 2 + rand() * 5);
      }

      // Bump map block height + surface roughness variation
      const bVal = Math.floor(170 + rand() * 65);
      ctxB.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      ctxB.fillRect(x + 4, y + 4, bw - 8, rowH - 8);

      const rVal = Math.floor(185 + rand() * 55);
      ctxR.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      ctxR.fillRect(x + 4, y + 4, bw - 8, rowH - 8);

      x += bw;
    }
  }

  // Subtle vertical rainwater weathering streaks
  for (let i = 0; i < 45; i++) {
    const sx = rand() * size;
    const sw = 10 + rand() * 28;
    const g = ctxD.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, 'rgba(48, 40, 28, 0.14)');
    g.addColorStop(0.5, 'rgba(48, 40, 28, 0.03)');
    g.addColorStop(1, 'rgba(65, 50, 32, 0.18)');
    ctxD.fillStyle = g;
    ctxD.fillRect(sx, 0, sw, size);
  }

  return {
    map: toTiledTexture(cDiff, 2.2, 2.2, true),
    bumpMap: toTiledTexture(cBump, 2.2, 2.2, false),
    roughnessMap: toTiledTexture(cRough, 2.2, 2.2, false),
  };
}

/**
 * 1024×1024 Mudéjar fired brick (ladrillo mudéjar) with thick Castilian lime mortar joints
 */
export function createMudejarBrickTextures(): PBRTextureSet {
  const size = 1024;
  const [cDiff, ctxD] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const rand = seededRand(1400);

  ctxD.fillStyle = '#bfb095';
  ctxD.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#1c1c1c';
  ctxB.fillRect(0, 0, size, size);

  const rows = 32;
  const rowH = size / rows;
  const brickW = 104;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * (brickW / 2);
    for (let x = -brickW; x < size + brickW; x += brickW) {
      const hue = 11 + rand() * 11;
      const sat = 38 + rand() * 18;
      const light = 33 + rand() * 15;
      ctxD.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`;
      ctxD.fillRect(x + offset + 3, y + 3, brickW - 6, rowH - 6);

      // Kiln-fired darker edge variation
      if (rand() < 0.22) {
        ctxD.fillStyle = 'rgba(45, 22, 14, 0.22)';
        ctxD.fillRect(x + offset + 3, y + 3, brickW - 6, rowH - 6);
      }

      const bVal = Math.floor(180 + rand() * 60);
      ctxB.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      ctxB.fillRect(x + offset + 3, y + 3, brickW - 6, rowH - 6);
    }
  }

  return {
    map: toTiledTexture(cDiff, 2.0, 2.0, true),
    bumpMap: toTiledTexture(cBump, 2.0, 2.0, false),
  };
}

/**
 * 1024×1024 Limestone rubble masonry (mampostería) for tower footings & Albarrana plinth
 */
export function createRubbleMasonryTextures(): PBRTextureSet {
  const size = 1024;
  const [cDiff, ctxD] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const rand = seededRand(1118);

  ctxD.fillStyle = '#847660';
  ctxD.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#222222';
  ctxB.fillRect(0, 0, size, size);

  for (let i = 0; i < 680; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rx = 14 + rand() * 34;
    const ry = 10 + rand() * 22;
    const rot = (rand() - 0.5) * 0.55;
    const l = 46 + rand() * 26;

    ctxD.save();
    ctxD.translate(cx, cy);
    ctxD.rotate(rot);
    ctxD.fillStyle = `hsl(${33 + rand() * 10}, ${16 + rand() * 12}%, ${l}%)`;
    ctxD.beginPath();
    ctxD.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctxD.fill();
    ctxD.strokeStyle = 'rgba(42,34,24,0.35)';
    ctxD.lineWidth = 2;
    ctxD.stroke();
    ctxD.restore();

    ctxB.save();
    ctxB.translate(cx, cy);
    ctxB.rotate(rot);
    const bVal = Math.floor(145 + rand() * 100);
    ctxB.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    ctxB.beginPath();
    ctxB.ellipse(0, 0, rx - 2, ry - 2, 0, 0, Math.PI * 2);
    ctxB.fill();
    ctxB.restore();
  }

  return {
    map: toTiledTexture(cDiff, 2.2, 2.2, true),
    bumpMap: toTiledTexture(cBump, 2.2, 2.2, false),
  };
}

/**
 * Curved terracotta roof tiles (teja árabe)
 */
export function createTerracottaRoofTextures(): PBRTextureSet {
  const size = 512;
  const [cDiff, ctxD] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const rand = seededRand(1300);

  ctxD.fillStyle = '#7e3c24';
  ctxD.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#303030';
  ctxB.fillRect(0, 0, size, size);

  const cols = 16;
  const rows = 14;
  const cw = size / cols;
  const rh = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hue = 15 + rand() * 11;
      const light = 33 + rand() * 16;
      const gradD = ctxD.createLinearGradient(c * cw, 0, (c + 1) * cw, 0);
      gradD.addColorStop(0, `hsl(${hue}, 46%, ${light - 7}%)`);
      gradD.addColorStop(0.5, `hsl(${hue}, 50%, ${light + 5}%)`);
      gradD.addColorStop(1, `hsl(${hue}, 46%, ${light - 9}%)`);
      ctxD.fillStyle = gradD;
      ctxD.fillRect(c * cw + 1, r * rh + 1, cw - 2, rh - 2);

      const gradB = ctxB.createLinearGradient(c * cw, 0, (c + 1) * cw, 0);
      gradB.addColorStop(0, '#282828');
      gradB.addColorStop(0.5, '#f0f0f0');
      gradB.addColorStop(1, '#282828');
      ctxB.fillStyle = gradB;
      ctxB.fillRect(c * cw, r * rh, cw, rh - 2);
    }
  }

  return {
    map: toTiledTexture(cDiff, 3.0, 3.0, true),
    bumpMap: toTiledTexture(cBump, 3.0, 3.0, false),
  };
}

/**
 * Weathered oak timber for gatehouse doors, drawbars, and ditch bridge
 */
export function createAgedTimberTextures(): PBRTextureSet {
  const size = 512;
  const [cDiff, ctxD] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const rand = seededRand(985);

  ctxD.fillStyle = '#4f3622';
  ctxD.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  const planks = 8;
  const pw = size / planks;
  for (let p = 0; p < planks; p++) {
    const x = p * pw;
    const l = 21 + rand() * 8;
    ctxD.fillStyle = `hsl(26, 36%, ${l}%)`;
    ctxD.fillRect(x + 2, 0, pw - 4, size);
    ctxD.fillStyle = '#24170d';
    ctxD.fillRect(x, 0, 2, size);

    for (let g = 0; g < 30; g++) {
      const gx = x + 3 + rand() * (pw - 6);
      ctxD.fillStyle = rand() > 0.5 ? 'rgba(255,220,180,0.06)' : 'rgba(20,10,5,0.14)';
      ctxD.fillRect(gx, 0, 2, size);
      ctxB.fillStyle = rand() > 0.5 ? '#a8a8a8' : '#585858';
      ctxB.fillRect(gx, 0, 2, size);
    }
  }

  return {
    map: toTiledTexture(cDiff, 1, 1, true),
    bumpMap: toTiledTexture(cBump, 1, 1, false),
  };
}

let cachedMaterials: {
  ashlar: PBRTextureSet;
  brick: PBRTextureSet;
  rubble: PBRTextureSet;
  roof: PBRTextureSet;
  timber: PBRTextureSet;
} | null = null;

export function getSharedPBRTextures() {
  if (!cachedMaterials) {
    cachedMaterials = {
      ashlar: createCaliphalAshlarTextures(),
      brick: createMudejarBrickTextures(),
      rubble: createRubbleMasonryTextures(),
      roof: createTerracottaRoofTextures(),
      timber: createAgedTimberTextures(),
    };
  }
  return cachedMaterials;
}
