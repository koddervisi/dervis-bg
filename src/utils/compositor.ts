import { GRADIENT_PRESETS } from '../data/presets';
import type { ExportFormat, StudioSettings } from '../types/studio';
import { computeCoverRect } from './exportHelpers';

export interface CompositeRenderParams {
  cutout: HTMLImageElement;
  bgImage: HTMLImageElement | null;
  settings: StudioSettings;
  width: number;
  height: number;
  forceOpaqueBackground?: boolean;
}

function fillLinearGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angleDeg: number,
  stops: string[],
) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  const halfDiag = Math.hypot(width, height) / 2;
  const dx = Math.cos(rad) * halfDiag;
  const dy = Math.sin(rad) * halfDiag;

  const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
  const lastIndex = Math.max(1, stops.length - 1);
  stops.forEach((color, idx) => {
    grad.addColorStop(idx / lastIndex, color);
  });

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Produces an alpha-feathered copy of the cutout without blurring interior detail.
 * shortcut: single-pass blurred alpha mask with source-in; upgrade to signed-distance erosion if sub-pixel halo removal is ever needed.
 */
function buildFeatheredSubject(
  cutout: HTMLImageElement,
  width: number,
  height: number,
  featherPx: number,
): HTMLCanvasElement {
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const octx = offscreen.getContext('2d');
  if (!octx) return offscreen;

  octx.save();
  octx.filter = `blur(${featherPx.toFixed(2)}px)`;
  octx.drawImage(cutout, 0, 0, width, height);
  octx.restore();

  octx.globalCompositeOperation = 'source-in';
  octx.drawImage(cutout, 0, 0, width, height);
  octx.globalCompositeOperation = 'source-over';
  return offscreen;
}

export function renderCompositeCanvas(
  canvas: HTMLCanvasElement,
  params: CompositeRenderParams,
): void {
  const { cutout, bgImage, settings, width, height, forceOpaqueBackground = false } = params;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Resolution scale keeps feather, shadow, and blur consistent between preview and full-res export.
  const resScale = Math.max(width, height) / 1000;

  // 1. Background layer
  if (settings.bgMode === 'solid') {
    ctx.fillStyle = settings.solidColor;
    ctx.fillRect(0, 0, width, height);
  } else if (settings.bgMode === 'gradient') {
    const preset =
      GRADIENT_PRESETS.find((g) => g.id === settings.gradientId) ?? GRADIENT_PRESETS[0];
    fillLinearGradient(ctx, width, height, preset.angle, preset.stops);
  } else if (settings.bgMode === 'image' && bgImage) {
    const blurPx = settings.bgBlur * resScale;
    const overscan = blurPx > 0 ? Math.ceil(blurPx * 2.2) : 0;
    const rect = computeCoverRect(
      bgImage.naturalWidth,
      bgImage.naturalHeight,
      width,
      height,
      overscan,
    );
    ctx.save();
    if (blurPx > 0) {
      ctx.filter = `blur(${blurPx.toFixed(2)}px)`;
    }
    ctx.drawImage(bgImage, rect.x, rect.y, rect.width, rect.height);
    ctx.restore();
  } else if (forceOpaqueBackground) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Subject layer (with optional edge feathering + contour drop shadow + scale/position)
  const scaledFeather = settings.featherPx * resScale;
  const subjectSource: CanvasImageSource =
    scaledFeather > 0.1
      ? buildFeatheredSubject(cutout, width, height, scaledFeather)
      : cutout;

  const drawW = width * settings.subjectScale;
  const drawH = height * settings.subjectScale;
  const drawX = (width - drawW) / 2 + settings.subjectOffsetX * width;
  const drawY = (height - drawH) / 2 + settings.subjectOffsetY * height;

  ctx.save();
  if (settings.shadowEnabled && settings.shadowIntensity > 0) {
    const t = Math.min(1, Math.max(0, settings.shadowIntensity / 100));
    ctx.shadowColor = `rgba(0, 0, 0, ${(0.12 + t * 0.48).toFixed(3)})`;
    ctx.shadowBlur = (10 + t * 44) * resScale;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = (6 + t * 26) * resScale;
  }
  ctx.drawImage(subjectSource, drawX, drawY, drawW, drawH);
  ctx.restore();
}

export async function exportFullResolutionBlob(
  cutout: HTMLImageElement,
  bgImage: HTMLImageElement | null,
  settings: StudioSettings,
  format: ExportFormat,
): Promise<Blob> {
  const width = cutout.naturalWidth;
  const height = cutout.naturalHeight;
  const canvas = document.createElement('canvas');

  renderCompositeCanvas(canvas, {
    cutout,
    bgImage,
    settings,
    width,
    height,
    forceOpaqueBackground: format === 'jpeg',
  });

  const mime =
    format === 'png' ? 'image/png' : format === 'jpeg' ? 'image/jpeg' : 'image/webp';
  const quality = format === 'png' ? undefined : 0.95;

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Görsel dışa aktarılamadı.'));
          return;
        }
        resolve(blob);
      },
      mime,
      quality,
    );
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
