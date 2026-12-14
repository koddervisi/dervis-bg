export interface RemovalProgressUpdate {
  percent: number;
  stage: string;
}

function mapStageLabel(key: string): string {
  if (key.startsWith('fetch:')) {
    return 'AI modeli hazırlanıyor...';
  }
  if (key.startsWith('compute:')) {
    return 'Arka plan temizleniyor...';
  }
  return 'Görsel işleniyor...';
}

/**
 * 100% in-browser AI background removal via @imgly/background-removal (WASM/WebGPU).
 * Zero image bytes leave the user's browser.
 */
export async function removePhotoBackground(
  source: string | Blob,
  onProgress: (update: RemovalProgressUpdate) => void,
): Promise<Blob> {
  onProgress({ percent: 4, stage: 'AI modeli hazırlanıyor...' });
  const { removeBackground } = await import('@imgly/background-removal');

  let maxPercent = 5;

  const blob = await removeBackground(source, {
    model: 'isnet_fp16',
    output: {
      format: 'image/png',
      quality: 1,
    },
    progress: (key: string, current: number, total: number) => {
      const stage = mapStageLabel(key);
      let pct = maxPercent;
      if (total > 0) {
        const ratio = Math.min(1, Math.max(0, current / total));
        pct = key.startsWith('fetch:')
          ? Math.round(8 + ratio * 67)
          : Math.round(75 + ratio * 23);
      } else if (key.startsWith('compute:')) {
        pct = Math.max(maxPercent, 84);
      }
      maxPercent = Math.max(maxPercent, pct);
      onProgress({ percent: Math.min(98, maxPercent), stage });
    },
  });

  onProgress({ percent: 100, stage: 'Arka plan temizlendi' });
  return blob;
}
