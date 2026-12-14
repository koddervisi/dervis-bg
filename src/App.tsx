import { useCallback, useEffect, useRef, useState } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { PreviewStage } from './components/PreviewStage';
import { TopBar } from './components/TopBar';
import { DEFAULT_STUDIO_SETTINGS } from './data/presets';
import type {
  ExportFormat,
  ProcessingState,
  StudioSettings,
  ViewMode,
} from './types/studio';
import { removePhotoBackground } from './utils/backgroundRemoval';
import { exportFullResolutionBlob, triggerBlobDownload } from './utils/compositor';
import { buildExportFilename } from './utils/exportHelpers';
import { generateSamplePhotoFile } from './utils/samplePhotos';

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Görsel tarayıcıda açılamadı.'));
    img.src = url;
  });
}

export default function App() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const jobIdRef = useRef(0);
  const sourceFileRef = useRef<File | null>(null);
  const dragDepthRef = useRef(0);

  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceFilename, setSourceFilename] = useState('gorsel.png');
  const [sourceSize, setSourceSize] = useState<{ width: number; height: number } | null>(null);
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(null);
  const [cutoutImage, setCutoutImage] = useState<HTMLImageElement | null>(null);

  const [bgPhotoUrl, setBgPhotoUrl] = useState<string | null>(null);
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);

  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_STUDIO_SETTINGS);
  const [viewMode, setViewMode] = useState<ViewMode>('compare');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [processing, setProcessing] = useState<ProcessingState>({
    status: 'idle',
    percent: 0,
    stage: '',
  });

  // Revoke object URLs on replacement/unmount to avoid memory leaks on large HD photos
  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  useEffect(() => {
    return () => {
      if (cutoutUrl) URL.revokeObjectURL(cutoutUrl);
    };
  }, [cutoutUrl]);

  useEffect(() => {
    return () => {
      if (bgPhotoUrl) URL.revokeObjectURL(bgPhotoUrl);
    };
  }, [bgPhotoUrl]);

  const runRemovalJob = useCallback(async (file: File, previewUrl: string) => {
    const jobId = ++jobIdRef.current;
    setProcessing({
      status: 'processing',
      percent: 3,
      stage: 'AI modeli hazırlanıyor...',
    });

    try {
      const resultBlob = await removePhotoBackground(file, (update) => {
        if (jobId !== jobIdRef.current) return;
        setProcessing({
          status: 'processing',
          percent: update.percent,
          stage: update.stage,
        });
      });

      if (jobId !== jobIdRef.current) return;
      const nextCutoutUrl = URL.createObjectURL(resultBlob);
      const loadedCutout = await loadImageElement(nextCutoutUrl);

      if (jobId !== jobIdRef.current) {
        URL.revokeObjectURL(nextCutoutUrl);
        return;
      }

      setCutoutUrl(nextCutoutUrl);
      setCutoutImage(loadedCutout);
      setSourceSize({
        width: loadedCutout.naturalWidth,
        height: loadedCutout.naturalHeight,
      });
      setProcessing({
        status: 'done',
        percent: 100,
        stage: 'Arka plan temizlendi',
      });
      setViewMode('compare');
    } catch (err) {
      if (jobId !== jobIdRef.current) return;
      console.error('Background removal error:', err);
      // Keep original preview visible while surfacing retry state
      if (!previewUrl) return;
      setProcessing({
        status: 'error',
        percent: 0,
        stage: '',
        error:
          err instanceof Error
            ? err.message
            : 'Arka plan silme işlemi başarısız oldu.',
      });
    }
  }, []);

  const handleIncomingFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) return;

      sourceFileRef.current = file;
      const nextSourceUrl = URL.createObjectURL(file);

      try {
        const img = await loadImageElement(nextSourceUrl);
        setSourceUrl(nextSourceUrl);
        setSourceFilename(file.name || 'pano-gorseli.png');
        setSourceSize({ width: img.naturalWidth, height: img.naturalHeight });
        setCutoutImage(null);
        setCutoutUrl(null);
        setSettings((prev) => ({
          ...prev,
          subjectScale: 1,
          subjectOffsetX: 0,
          subjectOffsetY: 0,
        }));
        void runRemovalJob(file, nextSourceUrl);
      } catch (err) {
        URL.revokeObjectURL(nextSourceUrl);
        setProcessing({
          status: 'error',
          percent: 0,
          stage: '',
          error: err instanceof Error ? err.message : 'Geçersiz görsel dosyası.',
        });
      }
    },
    [runRemovalJob],
  );

  // Global Ctrl+V clipboard paste support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            const ext = blob.type.split('/')[1] || 'png';
            const pastedFile = new File([blob], `pano-gorseli.${ext}`, {
              type: blob.type,
            });
            void handleIncomingFile(pastedFile);
            return;
          }
        }
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleIncomingFile]);

  const handleSelectSample = useCallback(
    async (sampleId: string) => {
      const file = await generateSamplePhotoFile(sampleId);
      void handleIncomingFile(file);
    },
    [handleIncomingFile],
  );

  const handleRetry = useCallback(() => {
    if (sourceFileRef.current && sourceUrl) {
      void runRemovalJob(sourceFileRef.current, sourceUrl);
    }
  }, [runRemovalJob, sourceUrl]);

  const handleSettingsChange = useCallback((patch: Partial<StudioSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetTransform = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      subjectScale: 1,
      subjectOffsetX: 0,
      subjectOffsetY: 0,
    }));
  }, []);

  const handleBgPhotoSelected = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImageElement(url);
      setBgPhotoUrl(url);
      setBgImage(img);
      setSettings((prev) => ({ ...prev, bgMode: 'image' }));
    } catch {
      URL.revokeObjectURL(url);
    }
  }, []);

  const handleBgPhotoClear = useCallback(() => {
    setBgPhotoUrl(null);
    setBgImage(null);
    setSettings((prev) => ({ ...prev, bgBlur: 0 }));
  }, []);

  const handleExport = useCallback(
    async (format: ExportFormat) => {
      if (!cutoutImage || isExporting) return;
      setIsExporting(true);
      try {
        const blob = await exportFullResolutionBlob(cutoutImage, bgImage, settings, format);
        const filename = buildExportFilename(sourceFilename, format);
        triggerBlobDownload(blob, filename);
      } finally {
        setIsExporting(false);
      }
    },
    [cutoutImage, bgImage, settings, sourceFilename, isExporting],
  );

  const handleCopyClipboard = useCallback(async () => {
    if (!cutoutImage || isExporting) return;
    setIsExporting(true);
    try {
      const blob = await exportFullResolutionBlob(cutoutImage, bgImage, settings, 'png');
      if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
        throw new Error('Tarayıcı pano kopyalamayı desteklemiyor.');
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2000);
    } catch (err) {
      console.error('Clipboard copy failed:', err);
      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    } finally {
      setIsExporting(false);
    }
  }, [cutoutImage, bgImage, settings, isExporting]);

  const canEdit = processing.status === 'done' && Boolean(cutoutImage);

  return (
    <div
      className="h-screen w-screen overflow-hidden flex flex-col bg-[#0B0D11] text-slate-100"
      onDragEnter={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        dragDepthRef.current += 1;
        setIsDraggingFile(true);
      }}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
      }}
      onDragLeave={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
        if (dragDepthRef.current === 0) setIsDraggingFile(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        dragDepthRef.current = 0;
        setIsDraggingFile(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void handleIncomingFile(file);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleIncomingFile(file);
          e.target.value = '';
        }}
      />

      <TopBar
        hasImage={Boolean(sourceUrl)}
        isProcessing={processing.status === 'processing'}
        onPickFile={() => fileInputRef.current?.click()}
      />

      <main className="flex-1 min-h-0 flex overflow-hidden">
        <PreviewStage
          sourceUrl={sourceUrl}
          sourceSize={sourceSize}
          cutoutImage={cutoutImage}
          bgImage={bgImage}
          settings={settings}
          processing={processing}
          viewMode={viewMode}
          isDraggingFile={isDraggingFile}
          onViewModeChange={setViewMode}
          onPickFile={() => fileInputRef.current?.click()}
          onSelectSample={handleSelectSample}
          onRetry={handleRetry}
          onTransformChange={handleSettingsChange}
        />

        <ControlPanel
          settings={settings}
          bgPhotoUrl={bgPhotoUrl}
          sourceFilename={sourceFilename}
          canEdit={canEdit}
          isExporting={isExporting}
          copyStatus={copyStatus}
          onSettingsChange={handleSettingsChange}
          onResetTransform={handleResetTransform}
          onBgPhotoSelected={handleBgPhotoSelected}
          onBgPhotoClear={handleBgPhotoClear}
          onExport={handleExport}
          onCopyClipboard={handleCopyClipboard}
        />
      </main>
    </div>
  );
}
