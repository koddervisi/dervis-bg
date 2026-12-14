import type { GradientPreset, SolidColorPreset, StudioSettings } from '../types/studio';

export const SOLID_PRESETS: SolidColorPreset[] = [
  // E-ticaret & Stüdyo
  { id: 'ecommerce-white', label: 'E-Ticaret Beyazı', hex: '#FFFFFF', group: 'studio' },
  { id: 'studio-light', label: 'Stüdyo Grisi', hex: '#F1F5F9', group: 'studio' },
  { id: 'warm-paper', label: 'Sıcak Kırık Beyaz', hex: '#F5F3EF', group: 'studio' },
  { id: 'slate-mid', label: 'Nötr Gri', hex: '#94A3B8', group: 'studio' },
  { id: 'studio-dark', label: 'Koyu Stüdyo', hex: '#18181B', group: 'studio' },
  // Pastel
  { id: 'pastel-rose', label: 'Pudra Pembe', hex: '#FCE7F3', group: 'pastel' },
  { id: 'pastel-sky', label: 'Buz Mavisi', hex: '#E0F2FE', group: 'pastel' },
  { id: 'pastel-mint', label: 'Nane Yeşili', hex: '#D1FAE5', group: 'pastel' },
  { id: 'pastel-cream', label: 'Krem Sarı', hex: '#FEF3C7', group: 'pastel' },
  { id: 'pastel-lavender', label: 'Lavanta', hex: '#EDE9FE', group: 'pastel' },
  // Canlı
  { id: 'vivid-emerald', label: 'Zümrüt', hex: '#10B981', group: 'vivid' },
  { id: 'vivid-cobalt', label: 'Kobalt Mavi', hex: '#2563EB', group: 'vivid' },
  { id: 'vivid-coral', label: 'Mercan', hex: '#F43F5E', group: 'vivid' },
  { id: 'vivid-amber', label: 'Kehribar', hex: '#F59E0B', group: 'vivid' },
  { id: 'vivid-violet', label: 'Menekşe', hex: '#7C3AED', group: 'vivid' },
];

export const GRADIENT_PRESETS: GradientPreset[] = [
  {
    id: 'studio-silver',
    label: 'Stüdyo Gümüş',
    angle: 135,
    stops: ['#F8FAFC', '#E2E8F0', '#CBD5E1'],
    css: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 50%, #CBD5E1 100%)',
  },
  {
    id: 'midnight-indigo',
    label: 'Gece İndigo',
    angle: 135,
    stops: ['#0F172A', '#1E1B4B', '#312E81'],
    css: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 52%, #312E81 100%)',
  },
  {
    id: 'emerald-mist',
    label: 'Zümrüt Sis',
    angle: 135,
    stops: ['#042F2E', '#0F766E', '#2DD4BF'],
    css: 'linear-gradient(135deg, #042F2E 0%, #0F766E 55%, #2DD4BF 100%)',
  },
  {
    id: 'warm-peach',
    label: 'Şeftali Işık',
    angle: 135,
    stops: ['#FFF1F2', '#FECDD3', '#FDE68A'],
    css: 'linear-gradient(135deg, #FFF1F2 0%, #FECDD3 52%, #FDE68A 100%)',
  },
  {
    id: 'sunset-coral',
    label: 'Gün Batımı',
    angle: 135,
    stops: ['#4C1D95', '#DB2777', '#F97316'],
    css: 'linear-gradient(135deg, #4C1D95 0%, #DB2777 52%, #F97316 100%)',
  },
  {
    id: 'arctic-blue',
    label: 'Buzul Mavi',
    angle: 135,
    stops: ['#0C4A6E', '#0284C7', '#7DD3FC'],
    css: 'linear-gradient(135deg, #0C4A6E 0%, #0284C7 55%, #7DD3FC 100%)',
  },
];

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  bgMode: 'transparent',
  solidColor: '#FFFFFF',
  gradientId: GRADIENT_PRESETS[0].id,
  bgBlur: 0,
  shadowEnabled: false,
  shadowIntensity: 45,
  featherPx: 0,
  subjectScale: 1,
  subjectOffsetX: 0,
  subjectOffsetY: 0,
};
