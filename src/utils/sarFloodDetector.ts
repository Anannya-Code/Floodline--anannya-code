export interface FloodDetectionResult {
  width: number;
  height: number;
  fileName: string;
  sarDataUrl: string;
  predictedWaterThumbUrl: string;
  permanentWaterThumbUrl: string;
  newFloodThumbUrl: string;
  permanentOverlayUrl: string;
  newFloodOverlayUrl: string;
  totalWaterPixels: number;
  permanentWaterPixels: number;
  newFloodPixels: number;
  floodedHectares: number;
  newFloodPercent: number;
  permanentWaterPercent: number;
  sceneKm2: number;
  otsuThreshold: number;
}

const CHIP_SIZE = 512;
const TOTAL_PIXELS = CHIP_SIZE * CHIP_SIZE;

function computeOtsuThreshold(values: Float32Array): number {
  const hist = new Int32Array(256);
  let count = 0;
  for (let i = 0; i < values.length; i++) {
    const bin = Math.max(0, Math.min(255, Math.round(values[i])));
    hist[bin]++;
    count++;
  }
  if (count === 0) return 90;

  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];

  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let threshold = 90;

  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = count - wB;
    if (wF === 0) break;

    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const betweenVar = wB * wF * (mB - mF) * (mB - mF);
    if (betweenVar > maxVar) {
      maxVar = betweenVar;
      threshold = t;
    }
  }
  return threshold;
}

function dilateDisk(mask: Uint8Array, w: number, h: number, radius: number): Uint8Array {
  const out = new Uint8Array(w * h);
  const r2 = radius * radius;
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h - 1, y + radius);
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (mask[idx] === 1) {
        out[idx] = 1;
        continue;
      }
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w - 1, x + radius);
      let hit = false;
      for (let ny = y0; ny <= y1 && !hit; ny++) {
        const dy = ny - y;
        for (let nx = x0; nx <= x1; nx++) {
          const dx = nx - x;
          if (dx * dx + dy * dy <= r2 && mask[ny * w + nx] === 1) {
            hit = true;
            break;
          }
        }
      }
      if (hit) out[idx] = 1;
    }
  }
  return out;
}

function erodeDisk(mask: Uint8Array, w: number, h: number, radius: number): Uint8Array {
  const out = new Uint8Array(w * h);
  const r2 = radius * radius;
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h - 1, y + radius);
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (mask[idx] === 0) continue;
      if (x - radius < 0 || x + radius >= w || y - radius < 0 || y + radius >= h) {
        continue;
      }
      let allOn = true;
      for (let ny = y0; ny <= y1 && allOn; ny++) {
        const dy = ny - y;
        for (let nx = x0Bound(x, radius, w); nx <= x + radius; nx++) {
          const dx = nx - x;
          if (dx * dx + dy * dy <= r2 && mask[ny * w + nx] === 0) {
            allOn = false;
            break;
          }
        }
      }
      if (allOn) out[idx] = 1;
    }
  }
  return out;
}

function x0Bound(x: number, r: number, w: number): number {
  return Math.max(0, Math.min(w - 1, x - r));
}

function removeSmallObjects(mask: Uint8Array, w: number, h: number, minSize: number): Uint8Array {
  const visited = new Uint8Array(w * h);
  const out = new Uint8Array(mask);
  const queue = new Int32Array(w * h);
  const component = new Int32Array(w * h);

  for (let i = 0; i < w * h; i++) {
    if (out[i] === 0 || visited[i] === 1) continue;

    let head = 0;
    let tail = 0;
    let compLen = 0;

    queue[tail++] = i;
    visited[i] = 1;

    while (head < tail) {
      const curr = queue[head++];
      component[compLen++] = curr;
      const cx = curr % w;
      const cy = (curr - cx) / w;

      if (cx > 0) {
        const n = curr - 1;
        if (out[n] === 1 && visited[n] === 0) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (cx < w - 1) {
        const n = curr + 1;
        if (out[n] === 1 && visited[n] === 0) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (cy > 0) {
        const n = curr - w;
        if (out[n] === 1 && visited[n] === 0) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (cy < h - 1) {
        const n = curr + w;
        if (out[n] === 1 && visited[n] === 0) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
    }

    if (compLen < minSize) {
      for (let k = 0; k < compLen; k++) {
        out[component[k]] = 0;
      }
    }
  }

  return out;
}

function renderMaskCanvas(
  mask: Uint8Array,
  w: number,
  h: number,
  fgRgb: [number, number, number],
  bgRgb: [number, number, number] | null
): string {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imgData = ctx.createImageData(w, h);
  const data = imgData.data;

  for (let i = 0; i < mask.length; i++) {
    const p = i * 4;
    if (mask[i] === 1) {
      data[p] = fgRgb[0];
      data[p + 1] = fgRgb[1];
      data[p + 2] = fgRgb[2];
      data[p + 3] = 255;
    } else if (bgRgb) {
      data[p] = bgRgb[0];
      data[p + 1] = bgRgb[1];
      data[p + 2] = bgRgb[2];
      data[p + 3] = 255;
    } else {
      data[p + 3] = 0;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

export async function analyzeSarImage(
  imageSrc: string,
  fileName: string
): Promise<FloodDetectionResult> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode uploaded satellite image.'));
    el.src = imageSrc;
  });

  const canvas = document.createElement('canvas');
  canvas.width = CHIP_SIZE;
  canvas.height = CHIP_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  ctx.drawImage(img, 0, 0, CHIP_SIZE, CHIP_SIZE);
  const srcData = ctx.getImageData(0, 0, CHIP_SIZE, CHIP_SIZE);
  const rgba = srcData.data;

  // Convert to grayscale backscatter proxy and re-render normalized SAR chip
  const lum = new Float32Array(TOTAL_PIXELS);
  for (let i = 0; i < TOTAL_PIXELS; i++) {
    const p = i * 4;
    const g = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
    lum[i] = g;
    rgba[p] = g;
    rgba[p + 1] = g;
    rgba[p + 2] = g;
    rgba[p + 3] = 255;
  }
  ctx.putImageData(srcData, 0, 0);
  const sarDataUrl = canvas.toDataURL('image/png');

  // 1. 3x3 speckle smoothing
  const smoothed = new Float32Array(TOTAL_PIXELS);
  for (let y = 0; y < CHIP_SIZE; y++) {
    const y0 = Math.max(0, y - 1);
    const y1 = Math.min(CHIP_SIZE - 1, y + 1);
    for (let x = 0; x < CHIP_SIZE; x++) {
      const x0 = Math.max(0, x - 1);
      const x1 = Math.min(CHIP_SIZE - 1, x + 1);
      let acc = 0;
      let cnt = 0;
      for (let ny = y0; ny <= y1; ny++) {
        for (let nx = x0; nx <= x1; nx++) {
          acc += lum[ny * CHIP_SIZE + nx];
          cnt++;
        }
      }
      smoothed[y * CHIP_SIZE + x] = acc / cnt;
    }
  }

  // 2. Adaptive Otsu threshold + local smoothness water probability
  const otsu = computeOtsuThreshold(smoothed);
  const waterCutoff = Math.min(125, Math.max(24, otsu * 0.92));

  const rawMask = new Uint8Array(TOTAL_PIXELS);
  for (let y = 0; y < CHIP_SIZE; y++) {
    const y0 = Math.max(0, y - 2);
    const y1 = Math.min(CHIP_SIZE - 1, y + 2);
    for (let x = 0; x < CHIP_SIZE; x++) {
      const idx = y * CHIP_SIZE + x;
      const val = smoothed[idx];
      if (val > waterCutoff + 18) continue;

      // Local std dev: smooth open water has low backscatter variance
      const x0 = Math.max(0, x - 2);
      const x1 = Math.min(CHIP_SIZE - 1, x + 2);
      let mean = 0;
      let cnt = 0;
      for (let ny = y0; ny <= y1; ny++) {
        for (let nx = x0; nx <= x1; nx++) {
          mean += smoothed[ny * CHIP_SIZE + nx];
          cnt++;
        }
      }
      mean /= cnt;
      let varSum = 0;
      for (let ny = y0; ny <= y1; ny++) {
        for (let nx = x0; nx <= x1; nx++) {
          const d = smoothed[ny * CHIP_SIZE + nx] - mean;
          varSum += d * d;
        }
      }
      const std = Math.sqrt(varSum / cnt);

      const intensityScore = (waterCutoff - val) / Math.max(20, waterCutoff) + 0.55;
      const texturePenalty = Math.min(0.35, std / 95);
      const prob = intensityScore - texturePenalty;

      if (prob > 0.5) {
        rawMask[idx] = 1;
      }
    }
  }

  // 3. Remove small objects (< 50 px) & morphological closing (disk 2), matching notebook Cell 7
  const cleaned = removeSmallObjects(rawMask, CHIP_SIZE, CHIP_SIZE, 50);
  const dilated = dilateDisk(cleaned, CHIP_SIZE, CHIP_SIZE, 2);
  const waterMask = erodeDisk(dilated, CHIP_SIZE, CHIP_SIZE, 2);

  // 4. Separate deep core channel baseline (permanent water proxy) vs outer flood overflow
  const coreEroded = erodeDisk(waterMask, CHIP_SIZE, CHIP_SIZE, 5);
  const coreClean = removeSmallObjects(coreEroded, CHIP_SIZE, CHIP_SIZE, 120);
  const coreDilated = dilateDisk(coreClean, CHIP_SIZE, CHIP_SIZE, 4);

  const permMask = new Uint8Array(TOTAL_PIXELS);
  const newFloodMask = new Uint8Array(TOTAL_PIXELS);

  let totalWaterPixels = 0;
  let permanentWaterPixels = 0;
  let newFloodPixels = 0;

  for (let i = 0; i < TOTAL_PIXELS; i++) {
    if (waterMask[i] === 1) {
      totalWaterPixels++;
      // Deepest darkest core channel pixels stay permanent; surrounding inundation is new flood
      if (coreDilated[i] === 1 && smoothed[i] < waterCutoff * 0.85) {
        permMask[i] = 1;
        permanentWaterPixels++;
      } else {
        newFloodMask[i] = 1;
        newFloodPixels++;
      }
    }
  }

  const BG_DARK: [number, number, number] = [14, 30, 36];
  const BLUE: [number, number, number] = [42, 98, 201];
  const MAGENTA: [number, number, number] = [194, 24, 91];

  const predictedWaterThumbUrl = renderMaskCanvas(waterMask, CHIP_SIZE, CHIP_SIZE, BLUE, BG_DARK);
  const permanentWaterThumbUrl = renderMaskCanvas(permMask, CHIP_SIZE, CHIP_SIZE, BLUE, BG_DARK);
  const newFloodThumbUrl = renderMaskCanvas(newFloodMask, CHIP_SIZE, CHIP_SIZE, MAGENTA, BG_DARK);
  const permanentOverlayUrl = renderMaskCanvas(permMask, CHIP_SIZE, CHIP_SIZE, BLUE, null);
  const newFloodOverlayUrl = renderMaskCanvas(newFloodMask, CHIP_SIZE, CHIP_SIZE, MAGENTA, null);

  return {
    width: CHIP_SIZE,
    height: CHIP_SIZE,
    fileName,
    sarDataUrl,
    predictedWaterThumbUrl,
    permanentWaterThumbUrl,
    newFloodThumbUrl,
    permanentOverlayUrl,
    newFloodOverlayUrl,
    totalWaterPixels,
    permanentWaterPixels,
    newFloodPixels,
    floodedHectares: newFloodPixels * 0.01,
    newFloodPercent: (newFloodPixels / TOTAL_PIXELS) * 100,
    permanentWaterPercent: (permanentWaterPixels / TOTAL_PIXELS) * 100,
    sceneKm2: 26.2,
    otsuThreshold: Math.round(otsu),
  };
}

/**
 * Generates a realistic 512x512 C-band Sentinel-1 SAR (VV) grayscale sample chip
 * with multiplicative radar speckle, rough terrain, main river channel, and floodplains,
 * so the presenter can demonstrate live detection immediately on a projector.
 */
export function generateSampleSarChip(): { dataUrl: string; fileName: string } {
  const canvas = document.createElement('canvas');
  canvas.width = CHIP_SIZE;
  canvas.height = CHIP_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { dataUrl: '', fileName: 'river_basin_sar.png' };

  const imgData = ctx.createImageData(CHIP_SIZE, CHIP_SIZE);
  const data = imgData.data;

  // Deterministic pseudo-random helper for realistic radar speckle
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let y = 0; y < CHIP_SIZE; y++) {
    // Winding river centerline across the 512x512 basin
    const riverX =
      268 +
      Math.sin(y * 0.015) * 48 +
      Math.cos(y * 0.008) * 24;

    for (let x = 0; x < CHIP_SIZE; x++) {
      const idx = (y * CHIP_SIZE + x) * 4;
      const distRiver = Math.abs(x - riverX);

      // Terrain rough backscatter texture (mid-to-bright gray with agricultural field blocks)
      const blockX = Math.floor(x / 48);
      const blockY = Math.floor(y / 48);
      const fieldBias = ((blockX * 37 + blockY * 19) % 32) - 16;
      const terrainWave = Math.sin(x * 0.045) * 14 + Math.cos(y * 0.038) * 12;
      let base = 138 + fieldBias + terrainWave;

      // Main permanent channel (very dark specular reflection)
      const isMainChannel = distRiver < 16 + Math.sin(y * 0.03) * 3;

      // Broad floodplain overflow lobes along the river bends + two adjacent inundated depressions
      const lobeLeft =
        x < riverX &&
        distRiver < 66 + Math.sin(y * 0.02 + 1.1) * 28 &&
        y > 70 &&
        y < 430;
      const lobeRight =
        x >= riverX &&
        distRiver < 52 + Math.cos(y * 0.022) * 24 &&
        y > 120 &&
        y < 470;
      const pondA = Math.hypot(x - 102, y - 340) < 34;
      const pondB = Math.hypot(x - 418, y - 165) < 28;

      if (isMainChannel) {
        base = 18;
      } else if (lobeLeft || lobeRight || pondA || pondB) {
        base = 34;
      }

      // Add realistic SAR multiplicative speckle noise
      const speckle = (rand() + rand() - 1) * (base < 55 ? 11 : 38);
      const val = Math.max(4, Math.min(250, Math.round(base + speckle)));

      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return {
    dataUrl: canvas.toDataURL('image/png'),
    fileName: 'river_basin_sar.png',
  };
}
