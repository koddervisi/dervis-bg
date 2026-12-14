import { useRef } from 'react';
import {
  Check,
  Copy,
  Download,
  Grid2x2,
  ImagePlus,
  Layers,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { GRADIENT_PRESETS, SOLID_PRESETS } from '../data/presets';
import type { BackgroundMode, ExportFormat, StudioSettings } from '../types/studio';
import { buildExportFilename } from '../utils/exportHelpers';

interface ControlPanelProps {
  settings: StudioSettings;
  bgPhotoUrl: string | null;
  sourceFilename: string;
  canEdit: boolean;
  isExporting: boolean;
  copyStatus: 'idle' | 'copied' | 'error';
  onSettingsChange: (patch: Partial<StudioSettings>) => void;
  onResetTransform: () => void;
  onBgPhotoSelected: (file: File) => void;
  onBgPhotoClear: () => void;
  onExport: (format: ExportFormat) => void;
  onCopyClipboard: () => void;
}

const BG_TABS: { id: BackgroundMode; label: string; icon: typeof Grid2x2 }[] = [
  { id: 'transparent', label: 'Şeffaf', icon: Grid2x2 },
  { id: 'solid', label: 'Düz Renk', icon: Palette },
  { id: 'gradient', label: 'Gradyan', icon: Sparkles },
  { id: 'image', label: 'Özel Fotoğraf', icon: ImagePlus },
];

export function ControlPanel({
  settings,
  bgPhotoUrl,
  sourceFilename,
  canEdit,
  isExporting,
  copyStatus,
  onSettingsChange,
  onResetTransform,
  onBgPhotoSelected,
  onBgPhotoClear,
  onExport,
  onCopyClipboard,
}: ControlPanelProps) {
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);

  const isTransformed =
    settings.subjectScale !== 1 ||
    settings.subjectOffsetX !== 0 ||
    settings.subjectOffsetY !== 0;

  const studioColors = SOLID_PRESETS.filter((c) => c.group === 'studio');
  const pastelColors = SOLID_PRESETS.filter((c) => c.group === 'pastel');
  const vividColors = SOLID_PRESETS.filter((c) => c.group === 'vivid');

  return (
    <aside className="w-[332px] lg:w-[368px] shrink-0 h-full border-l border-[#1E2430] bg-[#11141B] flex flex-col overflow-hidden">
      {/* Scrollable Studio Controls */}
      <div className="flex-1 min-h-0 overflow-y-auto studio-scroll p-4 space-y-5">
        {/* Section 1: Live Background Studio */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              Arka Plan Stüdyosu
            </h2>
            {!canEdit && (
              <span className="text-[11px] text-slate-500">Görsel bekleniyor</span>
            )}
          </div>

          {/* 4 Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0B0D11] border border-[#1E2430]">
            {BG_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = settings.bgMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSettingsChange({ bgMode: tab.id })}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D2433] text-emerald-300 border border-emerald-500/35 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panel Content */}
          <div className="rounded-xl border border-[#1E2430] bg-[#151923] p-3.5 space-y-3.5">
            {settings.bgMode === 'transparent' && (
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg checkerboard-sm border border-[#2C3547] shrink-0" />
                <div className="text-xs leading-relaxed text-slate-300">
                  <p className="font-medium text-slate-100">Şeffaf Alfa Kanalı</p>
                  <p className="text-[11px] text-slate-400">
                    PNG ve WebP çıktılarda arka plan tamamen saydam kaydedilir.
                  </p>
                </div>
              </div>
            )}

            {settings.bgMode === 'solid' && (
              <div className="space-y-3">
                {[
                  { title: 'E-Ticaret & Stüdyo', items: studioColors },
                  { title: 'Pastel', items: pastelColors },
                  { title: 'Canlı', items: vividColors },
                ].map((group) => (
                  <div key={group.title} className="space-y-1.5">
                    <p className="text-[11px] font-medium text-slate-400">{group.title}</p>
                    <div className="grid grid-cols-5 gap-2">
                      {group.items.map((swatch) => {
                        const selected =
                          settings.solidColor.toLowerCase() === swatch.hex.toLowerCase();
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            title={`${swatch.label} (${swatch.hex})`}
                            aria-label={swatch.label}
                            onClick={() => onSettingsChange({ solidColor: swatch.hex })}
                            style={{ backgroundColor: swatch.hex }}
                            className={`h-8 rounded-lg border transition-transform cursor-pointer ${
                              selected
                                ? 'border-emerald-400 ring-2 ring-emerald-400/50 scale-105'
                                : 'border-white/15 hover:scale-105'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Custom Color Picker */}
                <div className="pt-2 border-t border-[#222A3A] flex items-center justify-between gap-2">
                  <label
                    htmlFor="custom-bg-color"
                    className="text-xs font-medium text-slate-300"
                  >
                    Özel Renk
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono-tech uppercase text-slate-300 bg-[#0E1117] px-2 py-1 rounded-md border border-[#242C3D]">
                      {settings.solidColor}
                    </span>
                    <input
                      id="custom-bg-color"
                      type="color"
                      value={settings.solidColor}
                      onChange={(e) => onSettingsChange({ solidColor: e.target.value })}
                      className="w-8 h-8 rounded-lg border border-[#2C3547] bg-transparent cursor-pointer p-0.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {settings.bgMode === 'gradient' && (
              <div className="grid grid-cols-2 gap-2">
                {GRADIENT_PRESETS.map((grad) => {
                  const selected = settings.gradientId === grad.id;
                  return (
                    <button
                      key={grad.id}
                      type="button"
                      onClick={() => onSettingsChange({ gradientId: grad.id })}
                      className={`group rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                          : 'border-[#252E40] hover:border-slate-500'
                      }`}
                    >
                      <div className="h-12 w-full" style={{ background: grad.css }} />
                      <div className="px-2.5 py-1.5 bg-[#0F131B]">
                        <p className="text-[11px] font-medium text-slate-200 truncate">
                          {grad.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {settings.bgMode === 'image' && (
              <div className="space-y-3">
                <input
                  ref={bgFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onBgPhotoSelected(file);
                    e.target.value = '';
                  }}
                />

                {bgPhotoUrl ? (
                  <div className="flex items-center gap-3 rounded-lg border border-[#263042] bg-[#0F131B] p-2">
                    <img
                      src={bgPhotoUrl}
                      alt="Özel arka plan"
                      className="w-12 h-12 rounded-md object-cover shrink-0 border border-white/10"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-200 truncate">
                        Özel Arka Plan
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => bgFileInputRef.current?.click()}
                          className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer"
                        >
                          Değiştir
                        </button>
                        <button
                          type="button"
                          onClick={onBgPhotoClear}
                          className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Kaldır
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => bgFileInputRef.current?.click()}
                    className="w-full rounded-xl border border-dashed border-[#2E384D] hover:border-emerald-500/70 bg-[#0F131B] hover:bg-[#131924] py-4 px-3 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ImagePlus className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs font-medium text-slate-200">
                      Arka Plan Fotoğrafı Yükle
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Otomatik kırpılır (Cover)
                    </span>
                  </button>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">Arka Plan Bulanıklığı</span>
                    <span className="font-mono-tech text-emerald-400">{settings.bgBlur} px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    step={1}
                    disabled={!bgPhotoUrl}
                    value={settings.bgBlur}
                    onChange={(e) => onSettingsChange({ bgBlur: Number(e.target.value) })}
                    className="studio-range"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Fine Adjustments */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
            İnce Ayarlar
          </h2>

          <div className="rounded-xl border border-[#1E2430] bg-[#151923] p-3.5 space-y-4">
            {/* Drop Shadow Toggle + Intensity */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-200">Alt Gölge (Drop Shadow)</p>
                  <p className="text-[11px] text-slate-500">Yumuşak ürün / portre gölgesi</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.shadowEnabled}
                  aria-label="Alt gölgeyi aç veya kapat"
                  onClick={() => onSettingsChange({ shadowEnabled: !settings.shadowEnabled })}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    settings.shadowEnabled ? 'bg-emerald-500' : 'bg-[#2A3344]'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      settings.shadowEnabled ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {settings.shadowEnabled && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Gölge Yoğunluğu</span>
                    <span className="font-mono-tech text-emerald-400">
                      %{settings.shadowIntensity}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={settings.shadowIntensity}
                    onChange={(e) =>
                      onSettingsChange({ shadowIntensity: Number(e.target.value) })
                    }
                    className="studio-range"
                  />
                </div>
              )}
            </div>

            {/* Feather 0-4px */}
            <div className="pt-3 border-t border-[#222A3A] space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-200 font-medium">Kenar Yumuşatma (Feather)</span>
                <span className="font-mono-tech text-emerald-400">
                  {settings.featherPx.toFixed(1)} px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                step={0.5}
                value={settings.featherPx}
                onChange={(e) => onSettingsChange({ featherPx: Number(e.target.value) })}
                className="studio-range"
              />
            </div>

            {/* Subject Scale & Reset */}
            <div className="pt-3 border-t border-[#222A3A] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-200 font-medium">Görsel Ölçeği</span>
                <span className="font-mono-tech text-emerald-400">
                  %{Math.round(settings.subjectScale * 100)}
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.8}
                step={0.02}
                value={settings.subjectScale}
                onChange={(e) => onSettingsChange({ subjectScale: Number(e.target.value) })}
                className="studio-range"
              />
              <button
                type="button"
                disabled={!isTransformed}
                onClick={onResetTransform}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#263042] bg-[#0F131B] hover:bg-[#1A2130] disabled:opacity-40 py-1.5 text-xs font-medium text-slate-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ölçek ve Konumu Sıfırla
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pinned Full-Resolution Export Dock */}
      <div className="shrink-0 border-t border-[#1E2430] bg-[#0E1117] p-4 space-y-2.5">
        <button
          type="button"
          disabled={!canEdit || isExporting}
          onClick={() => onExport('png')}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-[#1E2634] disabled:text-slate-500 text-slate-950 font-semibold text-sm py-2.5 px-4 shadow-lg shadow-emerald-500/15 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>HD PNG İndir</span>
          {settings.bgMode === 'transparent' && canEdit && (
            <span className="text-[10px] font-mono-tech uppercase bg-slate-950/20 px-1.5 py-0.5 rounded">
              Şeffaf
            </span>
          )}
        </button>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={!canEdit || isExporting}
            onClick={() => onExport('jpeg')}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#252E40] bg-[#161B25] hover:bg-[#1E2534] disabled:opacity-40 py-2 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            JPG İndir
          </button>

          <button
            type="button"
            disabled={!canEdit || isExporting}
            onClick={() => onExport('webp')}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#252E40] bg-[#161B25] hover:bg-[#1E2534] disabled:opacity-40 py-2 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            WebP İndir
          </button>

          <button
            type="button"
            disabled={!canEdit || isExporting}
            onClick={onCopyClipboard}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border py-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 ${
              copyStatus === 'copied'
                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                : copyStatus === 'error'
                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                  : 'border-[#252E40] bg-[#161B25] hover:bg-[#1E2534] text-slate-200'
            }`}
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Kopyalandı
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                Kopyala
              </>
            )}
          </button>
        </div>

        <p
          className="text-[11px] font-mono-tech text-slate-500 truncate text-center"
          title={buildExportFilename(sourceFilename, 'png')}
        >
          {canEdit
            ? buildExportFilename(sourceFilename, 'png')
            : 'Tam orijinal çözünürlükte çıktı'}
        </p>
      </div>
    </aside>
  );
}
