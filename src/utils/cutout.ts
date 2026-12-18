import { useEffect, useState } from 'react';

const cutoutCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

/**
 * Removes exterior white studio backgrounds via edge-connected BFS flood fill,
 * preserving interior white clothing/uniform details (like belts and collars),
 * and crops tightly to the subject bounding box.
 */
function normalizePublicAssetSrc(src: string): string {
  if (!src) return src;
  if (src.startsWith('/src/assets/')) {
    return src.replace(/^\/src\/assets\//, '/assets/');
  }
  if (src.startsWith('/public/assets/')) {
    return src.replace(/^\/public\/assets\//, '/assets/');
  }
  return src;
}

export function getTransparentCutoutUrl(src: string): Promise<string> {
  const normalizedSrc = normalizePublicAssetSrc(src);
  if (!normalizedSrc || normalizedSrc.includes('_nobg.png')) {
    return Promise.resolve(normalizedSrc);
  }
  const cached = cutoutCache.get(normalizedSrc);
  if (cached) {
    return Promise.resolve(cached);
  }
  const existing = inFlightCache.get(normalizedSrc);
  if (existing) {
    return existing;
  }

  const promise = new Promise<string>((resolve) => {
    if (typeof window === 'undefined') {
      resolve(normalizedSrc);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.src = normalizedSrc;

    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const offCanvas = document.createElement('canvas');
        const isDentistCuring = normalizedSrc.includes('image_d4fe111b');
        const isDentistPortrait = normalizedSrc.includes('image_170eb424');
        const isGuideGuy = normalizedSrc.includes('image_b8ecb892');
        const cropTop = isDentistCuring
          ? Math.floor(h * 0.10)
          : isDentistPortrait
          ? Math.min(28, Math.floor(h * 0.08))
          : 0;
        const cropBottom =
          (isDentistPortrait || isDentistCuring) && !normalizedSrc.includes('_nobg.png')
            ? Math.floor(h * 0.21)
            : isGuideGuy && !normalizedSrc.includes('_nobg.png')
            ? Math.floor(h * 0.075)
            : 0;
        const targetH = h - cropTop - cropBottom;
        offCanvas.width = w;
        offCanvas.height = targetH;
        const offCtx = offCanvas.getContext('2d');
        if (!offCtx || w <= 0 || targetH <= 0) {
          cutoutCache.set(normalizedSrc, normalizedSrc);
          resolve(normalizedSrc);
          return;
        }

        offCtx.drawImage(img, 0, cropTop, w, targetH, 0, 0, w, targetH);
        const actualW = offCanvas.width;
        const actualH = offCanvas.height;
        const imgData = offCtx.getImageData(0, 0, actualW, actualH);
        const d = imgData.data;

        if (d[3] < 20) {
          cutoutCache.set(normalizedSrc, normalizedSrc);
          resolve(normalizedSrc);
          return;
        }

        const visited = new Uint8Array(actualW * actualH);
        const queue = new Int32Array(actualW * actualH);
        let head = 0;
        let tail = 0;

        const isDonutIcon = src.includes('image_b465cef5');
        const isOrthodontistIcon = normalizedSrc.includes('orthodontist_');
        const isBgPixel = (idx4: number) => {
          const r = d[idx4];
          const g = d[idx4 + 1];
          const b = d[idx4 + 2];
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          if (isDonutIcon) {
            return minC >= 214 && maxC - minC <= 14;
          }
          if (isOrthodontistIcon) {
            return minC >= 214 && maxC - minC <= 16;
          }
          return r >= 238 && g >= 238 && b >= 238 && maxC - minC <= 14;
        };

        const enqueue = (x: number, y: number) => {
          const p = y * actualW + x;
          if (!visited[p] && isBgPixel(p * 4)) {
            visited[p] = 1;
            queue[tail++] = p;
          }
        };

        for (let x = 0; x < actualW; x++) {
          enqueue(x, 0);
          enqueue(x, actualH - 1);
          if (actualH > 2) {
            enqueue(x, 1);
            enqueue(x, actualH - 2);
          }
        }
        for (let y = 1; y < actualH - 1; y++) {
          enqueue(0, y);
          enqueue(actualW - 1, y);
          if (actualW > 2) {
            enqueue(1, y);
            enqueue(actualW - 2, y);
          }
        }

        while (head < tail) {
          const p = queue[head++];
          const px = p % actualW;
          const py = (p - px) / actualW;
          d[p * 4 + 3] = 0;

          if (px > 0) enqueue(px - 1, py);
          if (px < actualW - 1) enqueue(px + 1, py);
          if (py > 0) enqueue(px, py - 1);
          if (py < actualH - 1) enqueue(px, py + 1);
        }

        // Remove 1px grey border artifacts along outer image frame next to flooded white background
        const isEdgeArtifact = (idx4: number) => {
          const r = d[idx4];
          const g = d[idx4 + 1];
          const b = d[idx4 + 2];
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          return minC > 120 && maxC - minC < 32;
        };
        for (let x = 0; x < actualW; x++) {
          if (actualH > 1 && !visited[x] && visited[actualW + x] && isEdgeArtifact(x * 4)) {
            visited[x] = 1;
            d[x * 4 + 3] = 0;
          }
          const bot = (actualH - 1) * actualW + x;
          if (actualH > 1 && !visited[bot] && visited[bot - actualW] && isEdgeArtifact(bot * 4)) {
            visited[bot] = 1;
            d[bot * 4 + 3] = 0;
          }
        }
        for (let y = 0; y < actualH; y++) {
          const left = y * actualW;
          if (actualW > 1 && !visited[left] && visited[left + 1] && isEdgeArtifact(left * 4)) {
            visited[left] = 1;
            d[left * 4 + 3] = 0;
          }
          const right = y * actualW + (actualW - 1);
          if (actualW > 1 && !visited[right] && visited[right - 1] && isEdgeArtifact(right * 4)) {
            visited[right] = 1;
            d[right * 4 + 3] = 0;
          }
        }

        // Remove enclosed pure-white background pockets (e.g., Kendo armor gaps)
        if (normalizedSrc.includes('image_c1caac95')) {
          const seedThresh = 238;
          const fillThresh = 232;
          const minPocketArea = 100;
          const isPocketSeed = (idx4: number) => {
            const r = d[idx4];
            const g = d[idx4 + 1];
            const b = d[idx4 + 2];
            return r >= seedThresh && g >= seedThresh && b >= seedThresh && Math.max(r, g, b) - Math.min(r, g, b) <= 10;
          };
          const isPocketPixel = (idx4: number) => {
            const r = d[idx4];
            const g = d[idx4 + 1];
            const b = d[idx4 + 2];
            return r >= fillThresh && g >= fillThresh && b >= fillThresh && Math.max(r, g, b) - Math.min(r, g, b) <= 14;
          };
          const pocketSeen = new Uint8Array(actualW * actualH);
          const pQueue = new Int32Array(actualW * actualH);
          for (let y = 1; y < actualH - 1; y++) {
            for (let x = 1; x < actualW - 1; x++) {
              const p = y * actualW + x;
              if (visited[p] || pocketSeen[p] || !isPocketSeed(p * 4)) continue;
              let ph = 0;
              let pt = 0;
              pocketSeen[p] = 1;
              pQueue[pt++] = p;
              while (ph < pt) {
                const cp = pQueue[ph++];
                const cx = cp % actualW;
                const cy = (cp - cx) / actualW;
                if (cx > 0) {
                  const np = cp - 1;
                  if (!visited[np] && !pocketSeen[np] && isPocketPixel(np * 4)) {
                    pocketSeen[np] = 1;
                    pQueue[pt++] = np;
                  }
                }
                if (cx < actualW - 1) {
                  const np = cp + 1;
                  if (!visited[np] && !pocketSeen[np] && isPocketPixel(np * 4)) {
                    pocketSeen[np] = 1;
                    pQueue[pt++] = np;
                  }
                }
                if (cy > 0) {
                  const np = cp - actualW;
                  if (!visited[np] && !pocketSeen[np] && isPocketPixel(np * 4)) {
                    pocketSeen[np] = 1;
                    pQueue[pt++] = np;
                  }
                }
                if (cy < actualH - 1) {
                  const np = cp + actualW;
                  if (!visited[np] && !pocketSeen[np] && isPocketPixel(np * 4)) {
                    pocketSeen[np] = 1;
                    pQueue[pt++] = np;
                  }
                }
              }
              if (pt >= minPocketArea) {
                for (let k = 0; k < pt; k++) {
                  const rp = pQueue[k];
                  visited[rp] = 1;
                  d[rp * 4 + 3] = 0;
                }
              }
            }
          }
        }

        // Clean 1px–2px anti-aliased edge feathering + white-matte color decontamination
        const ringMask = new Uint8Array(actualW * actualH);
        for (let y = 1; y < actualH - 1; y++) {
          for (let x = 1; x < actualW - 1; x++) {
            const p = y * actualW + x;
            if (visited[p]) continue;
            if (
              visited[p - 1] ||
              visited[p + 1] ||
              visited[p - actualW] ||
              visited[p + actualW]
            ) {
              ringMask[p] = 1;
            }
          }
        }
        for (let y = 1; y < actualH - 1; y++) {
          for (let x = 1; x < actualW - 1; x++) {
            const p = y * actualW + x;
            if (visited[p] || ringMask[p]) continue;
            if (
              ringMask[p - 1] === 1 ||
              ringMask[p + 1] === 1 ||
              ringMask[p - actualW] === 1 ||
              ringMask[p + actualW] === 1
            ) {
              ringMask[p] = 2;
            }
          }
        }
        for (let y = 1; y < actualH - 1; y++) {
          for (let x = 1; x < actualW - 1; x++) {
            const p = y * actualW + x;
            const ring = ringMask[p];
            if (!ring) continue;
            const idx4 = p * 4;
            const r = d[idx4];
            const g = d[idx4 + 1];
            const b = d[idx4 + 2];
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const sat = maxC - minC;
            const lum = (r + g + b) / 3;
            if (ring === 1) {
              if (lum >= 198 && sat <= 24) {
                d[idx4 + 3] = 0;
              } else if (sat <= 28 && lum > 115) {
                const aNorm = Math.max(0, Math.min(1, (202 - lum) / 87));
                d[idx4 + 3] = Math.round(d[idx4 + 3] * aNorm);
                const denom = Math.max(0.24, aNorm);
                d[idx4] = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - aNorm)) / denom)));
                d[idx4 + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - aNorm)) / denom)));
                d[idx4 + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - aNorm)) / denom)));
              } else if (minC >= 195) {
                const aNorm = Math.max(0, Math.min(1, (242 - minC) / 50));
                d[idx4 + 3] = Math.round(d[idx4 + 3] * aNorm);
                const denom = Math.max(0.3, aNorm);
                d[idx4] = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - aNorm)) / denom)));
                d[idx4 + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - aNorm)) / denom)));
                d[idx4 + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - aNorm)) / denom)));
              }
            } else if (ring === 2 && lum >= 208 && sat <= 20) {
              const aNorm = Math.max(0, Math.min(1, (226 - lum) / 36));
              d[idx4 + 3] = Math.round(d[idx4 + 3] * aNorm);
              const denom = Math.max(0.28, aNorm);
              d[idx4] = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - aNorm)) / denom)));
              d[idx4 + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - aNorm)) / denom)));
              d[idx4 + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - aNorm)) / denom)));
            }
          }
        }

        if (src.includes('image_0753e5da')) {
          for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] > 0) {
              d[i] = Math.min(255, Math.round(d[i] * 1.06 + 18));
              d[i + 1] = Math.round(d[i + 1] * 0.72);
              d[i + 2] = Math.round(d[i + 2] * 0.70);
            }
          }
        } else if (
          normalizedSrc.includes('magnetic_hockey_guy') ||
          normalizedSrc.includes('image_20a69943')
        ) {
          const tint = 0.26;
          for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] > 0) {
              d[i] = Math.round(d[i] * (1 - tint) + 5 * tint);
              d[i + 1] = Math.round(d[i + 1] * (1 - tint) + 245 * tint);
              d[i + 2] = Math.round(d[i + 2] * (1 - tint) + 233 * tint);
            }
          }
        }

        offCtx.putImageData(imgData, 0, 0);

        let minX = actualW;
        let minY = actualH;
        let maxX = -1;
        let maxY = -1;
        for (let y = 0; y < actualH; y++) {
          for (let x = 0; x < actualW; x++) {
            if (d[(y * actualW + x) * 4 + 3] > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        let targetCanvas = offCanvas;
        if (maxX > minX && maxY > minY) {
          const cropW = maxX - minX + 1;
          const cropH = maxY - minY + 1;
          const cropped = document.createElement('canvas');
          cropped.width = cropW;
          cropped.height = cropH;
          const croppedCtx = cropped.getContext('2d');
          if (croppedCtx) {
            croppedCtx.drawImage(offCanvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
            targetCanvas = cropped;
          }
        }

        const dataUrl = targetCanvas.toDataURL('image/png');
        cutoutCache.set(normalizedSrc, dataUrl);
        resolve(dataUrl);
      } catch {
        cutoutCache.set(normalizedSrc, normalizedSrc);
        resolve(normalizedSrc);
      }
    };

    img.onerror = () => {
      resolve(normalizedSrc);
    };
  }).finally(() => {
    inFlightCache.delete(normalizedSrc);
  });

  inFlightCache.set(normalizedSrc, promise);
  return promise;
}

export function useCutoutAvatar(src: string): string {
  const normalizedSrc = normalizePublicAssetSrc(src);
  const [resolvedSrc, setResolvedSrc] = useState<string>(
    () => cutoutCache.get(normalizedSrc) || normalizedSrc
  );

  useEffect(() => {
    if (!normalizedSrc || normalizedSrc.includes('_nobg.png')) {
      setResolvedSrc(normalizedSrc);
      return;
    }
    const cached = cutoutCache.get(normalizedSrc);
    if (cached) {
      setResolvedSrc(cached);
      return;
    }

    let cancelled = false;
    void getTransparentCutoutUrl(normalizedSrc).then((url) => {
      if (!cancelled) {
        setResolvedSrc(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [normalizedSrc]);

  return resolvedSrc;
}
