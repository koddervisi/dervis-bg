import type { ExportFormat } from '../types/studio';

const TR_CHAR_MAP: Record<string, string> = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  İ: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
};

export function sanitizeFilenameStem(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, '');
  const ascii = withoutExt
    .replace(/[çÇğĞıİöÖşŞüÜ]/g, (ch) => TR_CHAR_MAP[ch] ?? ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  return ascii || 'gorsel';
}

export function buildExportFilename(originalName: string, format: ExportFormat): string {
  const stem = sanitizeFilenameStem(originalName);
  const ext = format === 'jpeg' ? 'jpg' : format;
  return `dervis-bg-${stem}-hd.${ext}`;
}

export function formatResolutionBadge(width: number, height: number): string {
  const maxDim = Math.max(width, height);
  const tier = maxDim >= 3840 ? '4K UHD' : maxDim >= 1200 ? 'Tam HD' : 'HD';
  return `${width} × ${height} px · ${tier} · 0 Filigran`;
}

export interface CoverRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function computeCoverRect(
  srcWidth: number,
  srcHeight: number,
  dstWidth: number,
  dstHeight: number,
  overscan = 0,
): CoverRect {
  const targetW = dstWidth + overscan * 2;
  const targetH = dstHeight + overscan * 2;
  const srcRatio = srcWidth / srcHeight;
  const dstRatio = targetW / targetH;

  let drawW: number;
  let drawH: number;
  if (srcRatio > dstRatio) {
    drawH = targetH;
    drawW = targetH * srcRatio;
  } else {
    drawW = targetW;
    drawH = targetW / srcRatio;
  }

  return {
    x: (dstWidth - drawW) / 2,
    y: (dstHeight - drawH) / 2,
    width: drawW,
    height: drawH,
  };
}
