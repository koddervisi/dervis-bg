import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  AlertCircle,
  ClipboardPaste,
  Columns2,
  Eye,
  MoveHorizontal,
  RefreshCw,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { ProcessingState, StudioSettings, ViewMode } from '../types/studio';
import { renderCompositeCanvas } from '../utils/compositor';
import { formatResolutionBadge } from '../utils/exportHelpers';
import { generateSamplePreviewUrl, SAMPLE_PHOTOS } from '../utils/samplePhotos';

interface PreviewStageProps {
  sourceUrl: string | null;
  sourceSize: { width: number; height: number } | null;
  cutoutImage: HTMLImageElement | null;
  bgImage: HTMLImageElement | null;
  settings: StudioSettings;
  processing: ProcessingState;
  viewMode: ViewMode;
  isDraggingFile: boolean;
  onViewModeChange: (mode: ViewMode) => void;
  onPickFile: () => void;
  onSelectSample: (sampleId: string) => void;
  onRetry: () => void;
  onTransformChange: (patch: Partial<Pick<StudioSettings, 'subjectScale' | 'subjectOffsetX' | 'subjectOffsetY'>>) => void;
}

export function PreviewStage({
  sourceUrl,
  sourceSize,
  cutoutImage,
  bgImage,
  settings,
  processing,
  viewMode,
  isDraggingFile,
  onViewModeChange,
  onPickFile,
  onSelectSample,
  onRetry,
  onTransformChange,
}: PreviewStageProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [viewportBox, setViewportBox] = useState({ width: 800, height: 600 });
  const [splitPercent, setSplitPercent] = useState(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [panState, setPanState] = useState<{
    pointerId: number;
    startX: number;
    startY: number;
    originOffsetX: number;
    originOffsetY: number;
  } | null>(null);

  const sampleThumbnails = useMemo(() => {
    const map: Record<string, string> = {};
    for (const sample of SAMPLE_PHOTOS) {
      map[sample.id] = generateSamplePreviewUrl(sample.id);
    }
    return map;
  }, []);

  // Reset split slider cleanly whenever a new photo is loaded
  useEffect(() => {
    setSplitPercent(50);
  }, [sourceUrl]);

  // Track available stage area so the preview frame fits h-screen cleanly at any aspect ratio
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const update = () => {
      setViewportBox({
        width: Math.max(200, el.clientWidth),
        height: Math.max(200, el.clientHeight),
      });
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [sourceUrl]);

  const frameSize = useMemo(() => {
    if (!sourceSize) return { width: 0, height: 0 };
    const ratio = sourceSize.width / sourceSize.height;
    const availW = viewportBox.width;
    const availH = viewportBox.height;

    let w = availW;
    let h = w / ratio;
    if (h > availH) {
      h = availH;
      w = h * ratio;
    }
    return { width: Math.floor(w), height: Math.floor(h) };
  }, [sourceSize, viewportBox]);

  // Render live composite preview canvas at HiDPI resolution capped to original pixels
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cutoutImage || frameSize.width <= 0 || frameSize.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const renderW = Math.min(cutoutImage.naturalWidth, Math.round(frameSize.width * dpr));
    const renderH = Math.min(cutoutImage.naturalHeight, Math.round(frameSize.height * dpr));

    renderCompositeCanvas(canvas, {
      cutout: cutoutImage,
      bgImage,
      settings,
      width: Math.max(1, renderW),
      height: Math.max(1, renderH),
    });
  }, [cutoutImage, bgImage, settings, frameSize.width, frameSize.height]);

  const updateSplitFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.min(100, Math.max(0, pct)));
  };

  const handleFramePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (processing.status !== 'done' || !cutoutImage) return;

    if (viewMode === 'compare') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDraggingSplit(true);
      updateSplitFromClientX(e.clientX);
    } else {
      e.currentTarget.setPointerCapture(e.pointerId);
      setPanState({
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originOffsetX: settings.subjectOffsetX,
        originOffsetY: settings.subjectOffsetY,
      });
    }
  };

  const handleFramePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (isDraggingSplit && viewMode === 'compare') {
      updateSplitFromClientX(e.clientX);
      return;
    }
    if (panState && panState.pointerId === e.pointerId && frameSize.width > 0 && frameSize.height > 0) {
      const dx = (e.clientX - panState.startX) / frameSize.width;
      const dy = (e.clientY - panState.startY) / frameSize.height;
      onTransformChange({
        subjectOffsetX: Math.max(-0.5, Math.min(0.5, panState.originOffsetX + dx)),
        subjectOffsetY: Math.max(-0.5, Math.min(0.5, panState.originOffsetY + dy)),
      });
    }
  };

  const handleFramePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingSplit(false);
    setPanState(null);
  };

  const handleFrameWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (processing.status !== 'done' || viewMode !== 'result') return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.06 : -0.06;
    const next = Math.max(0.5, Math.min(1.8, Number((settings.subjectScale + delta).toFixed(2))));
    onTransformChange({ subjectScale: next });
  };

  const showEmpty = !sourceUrl;

  return (
    <section className="flex-1 min-w-0 h-full studio-grid-bg relative flex flex-col overflow-hidden">
      {/* Global drag overlay */}
      {isDraggingFile && (
        <div className="absolute inset-3 z-40 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-950/70 backdrop-blur-sm flex flex-col items-center justify-center gap-3 pointer-events-none">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300">
            <Upload className="w-7 h-7" />
          </div>
          <p className="text-base font-semibold text-emerald-100">
            Fotoğrafı buraya bırakın
          </p>
          <p className="text-xs text-emerald-200/80">
            Tam çözünürlükte yalnızca tarayıcınızda işlenir
          </p>
        </div>
      )}

      {showEmpty ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-y-auto">
          <div className="w-full max-w-2xl space-y-6">
            {/* Primary Dropzone Card */}
            <div
              role="button"
              tabIndex={0}
              onClick={onPickFile}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onPickFile();
                }
              }}
              className="group relative rounded-2xl border-2 border-dashed border-[#2A3344] hover:border-emerald-500/70 bg-[#11141B]/90 hover:bg-[#141923] p-8 sm:p-10 text-center transition-all cursor-pointer shadow-2xl shadow-black/40"
            >
              <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 group-hover:scale-105 transition-transform flex items-center justify-center text-emerald-400 mb-4">
                <Upload className="w-7 h-7" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-100 tracking-tight">
                Arka Planı Tek Tıkla HD Temizle
              </h2>
              <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">
                Fotoğrafınızı sürükleyip bırakın, cihazınızdan seçin veya{' '}
                <span className="font-mono-tech text-slate-200 bg-[#1C2230] px-1.5 py-0.5 rounded border border-[#2B3447]">
                  Ctrl+V
                </span>{' '}
                ile panodan yapıştırın.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm px-5 py-2.5 shadow-lg shadow-emerald-500/20 transition-colors">
                  <Upload className="w-4 h-4" />
                  Kendi Fotoğrafını Yükle
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <ClipboardPaste className="w-3.5 h-3.5 text-slate-500" />
                  PNG · JPG · WebP · Tam Çözünürlük
                </span>
              </div>
            </div>

            {/* Quick Start Sample Photos */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Hızlı Başlangıç · Örnek Fotoğraf Dene
                </span>
                <span className="text-[11px] text-slate-500">
                  Gerçek yerel AI ile anında test et
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {SAMPLE_PHOTOS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => onSelectSample(sample.id)}
                    className="group rounded-xl border border-[#232B3A] hover:border-emerald-500/60 bg-[#11141B] overflow-hidden text-left transition-all cursor-pointer shadow-lg shadow-black/30"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#171B24]">
                      <img
                        src={sampleThumbnails[sample.id]}
                        alt={sample.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <div className="px-3 py-2.5">
                      <p className="text-xs font-semibold text-slate-100 group-hover:text-emerald-300 transition-colors truncate">
                        {sample.title}
                      </p>
                      <p className="text-[11px] font-mono-tech text-slate-400 truncate mt-0.5">
                        {sample.subtitle}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Top Stage HUD: View Mode Toggle + Resolution Badge */}
          <div className="shrink-0 px-4 pt-3 pb-1 flex flex-wrap items-center justify-between gap-2 z-10">
            <div className="inline-flex items-center rounded-xl border border-[#232B3A] bg-[#11141B]/95 p-1 shadow-lg">
              <button
                type="button"
                disabled={processing.status !== 'done'}
                onClick={() => onViewModeChange('compare')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 ${
                  viewMode === 'compare'
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                Karşılaştır
              </button>
              <button
                type="button"
                disabled={processing.status !== 'done'}
                onClick={() => onViewModeChange('result')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 ${
                  viewMode === 'result'
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Sadece Sonuç
              </button>
            </div>

            {processing.status === 'done' && sourceSize && (
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-[#11141B]/95 px-3.5 py-1.5 text-xs font-mono-tech text-emerald-300 shadow-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>{formatResolutionBadge(sourceSize.width, sourceSize.height)}</span>
              </div>
            )}
          </div>

          {/* Interactive Stage Viewport */}
          <div
            ref={viewportRef}
            className="flex-1 min-h-0 flex items-center justify-center p-4 lg:p-6 overflow-hidden"
          >
            {frameSize.width > 0 && frameSize.height > 0 && (
              <div
                ref={frameRef}
                onPointerDown={handleFramePointerDown}
                onPointerMove={handleFramePointerMove}
                onPointerUp={handleFramePointerUp}
                onPointerCancel={handleFramePointerUp}
                onWheel={handleFrameWheel}
                style={{ width: frameSize.width, height: frameSize.height }}
                className={`relative rounded-2xl overflow-hidden border border-[#263042] shadow-2xl shadow-black/60 select-none touch-none ${
                  settings.bgMode === 'transparent' ? 'checkerboard-bg' : 'bg-[#11141B]'
                } ${
                  processing.status === 'done'
                    ? viewMode === 'compare'
                      ? 'cursor-ew-resize'
                      : panState
                        ? 'cursor-grabbing'
                        : 'cursor-grab'
                    : 'cursor-default'
                }`}
              >
                {/* Result Composite Canvas */}
                {cutoutImage && processing.status === 'done' ? (
                  <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full block pointer-events-none"
                  />
                ) : (
                  <img
                    src={sourceUrl}
                    alt="Yüklenen fotoğraf"
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-contain block pointer-events-none"
                  />
                )}

                {/* Before / After Clipped Original Layer & Draggable Divider */}
                {processing.status === 'done' && cutoutImage && viewMode === 'compare' && (
                  <>
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                    >
                      <img
                        src={sourceUrl}
                        alt="Orijinal fotoğraf"
                        draggable={false}
                        className="w-full h-full object-cover block"
                      />
                    </div>

                    {/* Micro Labels */}
                    <span className="absolute top-3 left-3 z-20 rounded-md bg-black/65 backdrop-blur-sm border border-white/15 px-2 py-0.5 text-[11px] font-medium text-slate-100 pointer-events-none">
                      Öncesi
                    </span>
                    <span className="absolute top-3 right-3 z-20 rounded-md bg-emerald-950/80 backdrop-blur-sm border border-emerald-400/35 px-2 py-0.5 text-[11px] font-medium text-emerald-200 pointer-events-none">
                      Sonrası
                    </span>

                    {/* Vertical Split Line & Handle */}
                    <div
                      role="slider"
                      tabIndex={0}
                      aria-label="Öncesi ve sonrası karşılaştırma sürgüsü"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(splitPercent)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowLeft') setSplitPercent((p) => Math.max(0, p - 4));
                        if (e.key === 'ArrowRight') setSplitPercent((p) => Math.min(100, p + 4));
                      }}
                      style={{ left: `${splitPercent}%` }}
                      className="absolute top-0 bottom-0 z-20 -translate-x-1/2 flex items-center justify-center focus:outline-none group"
                    >
                      <div className="w-[2px] h-full bg-white/95 shadow-[0_0_12px_rgba(0,0,0,0.8)]" />
                      <div className="absolute w-10 h-10 rounded-full bg-[#11141B]/95 border-2 border-white text-white shadow-xl flex items-center justify-center group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-emerald-400 transition-transform">
                        <MoveHorizontal className="w-4 h-4" />
                      </div>
                    </div>
                  </>
                )}

                {/* AI Processing Overlay */}
                {processing.status === 'processing' && (
                  <div className="absolute inset-0 z-30 bg-[#0B0D11]/75 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-full max-w-xs rounded-2xl border border-[#283144] bg-[#11141B]/95 p-5 shadow-2xl space-y-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-2 font-medium text-slate-100">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          {processing.stage}
                        </span>
                        <span className="font-mono-tech font-semibold text-emerald-400">
                          %{processing.percent}
                        </span>
                      </div>

                      <div className="h-2 w-full rounded-full bg-[#1E2534] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-200 ease-out"
                          style={{ width: `${Math.max(4, processing.percent)}%` }}
                        />
                      </div>

                      <p className="text-[11px] text-slate-400">
                        Fotoğraf cihazınızdan çıkmadan WASM/WebGPU ile işleniyor
                      </p>
                    </div>
                  </div>
                )}

                {/* Error Overlay */}
                {processing.status === 'error' && (
                  <div className="absolute inset-0 z-30 bg-[#0B0D11]/85 backdrop-blur-md flex items-center justify-center p-6">
                    <div className="max-w-sm rounded-2xl border border-rose-500/35 bg-[#151218] p-5 text-center space-y-3 shadow-2xl">
                      <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
                      <h3 className="text-sm font-semibold text-rose-100">
                        Arka plan temizlenemedi
                      </h3>
                      <p className="text-xs text-rose-200/75">
                        {processing.error ?? 'Tarayıcı yapay zeka motoru çalıştırılırken beklenmeyen bir hata oluştu.'}
                      </p>
                      <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-semibold text-xs px-4 py-2 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Tekrar Dene
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Subtle contextual footer hint */}
          <div className="shrink-0 pb-2.5 px-4 text-center">
            <p className="text-[11px] text-slate-400">
              {processing.status === 'done'
                ? viewMode === 'compare'
                  ? 'Karşılaştırmak için dikey ayırıcıyı sağa veya sola sürükleyin'
                  : 'Görseli konumlandırmak için sürükleyin · Ölçek için fare tekerleğini kullanın'
                : 'Tam çözünürlüklü yerel işleme aktif'}
            </p>
          </div>
        </>
      )}
    </section>
  );
}
