import { Eraser, ShieldCheck, Upload } from 'lucide-react';

interface TopBarProps {
  hasImage: boolean;
  isProcessing: boolean;
  onPickFile: () => void;
}

export function TopBar({ hasImage, isProcessing, onPickFile }: TopBarProps) {
  return (
    <header className="h-14 shrink-0 border-b border-[#1E2430] bg-[#11141B] px-4 lg:px-5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
            <Eraser className="w-4 h-4" />
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-semibold tracking-tight text-slate-100">
              Derviş BG
            </h1>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              HD Arka Plan Silici
            </p>
          </div>
        </div>

        <div className="h-5 w-px bg-[#1E2430] hidden md:block" />

        <div
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300 truncate"
          title="Tüm AI işlemleri tarayıcınızda WASM/WebGPU ile yerel olarak çalışır"
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
          <span className="truncate">Sunucusuz · %100 Yerel AI · 0 Filigran</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] text-slate-400 font-mono-tech px-2 py-1 rounded-md bg-[#171B24] border border-[#232B3A]">
          Ctrl+V Yapıştır
        </span>
        {hasImage && (
          <button
            type="button"
            onClick={onPickFile}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A3344] bg-[#171B24] hover:bg-[#1E2432] hover:border-slate-500/50 disabled:opacity-50 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span>Yeni Fotoğraf</span>
          </button>
        )}
      </div>
    </header>
  );
}
