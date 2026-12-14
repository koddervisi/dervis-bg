export type BackgroundMode = 'transparent' | 'solid' | 'gradient' | 'image';

export type ViewMode = 'compare' | 'result';

export type ExportFormat = 'png' | 'jpeg' | 'webp';

export interface SolidColorPreset {
  id: string;
  label: string;
  hex: string;
  group: 'studio' | 'pastel' | 'vivid';
}

export interface GradientPreset {
  id: string;
  label: string;
  angle: number;
  stops: string[];
  css: string;
}

export interface StudioSettings {
  bgMode: BackgroundMode;
  solidColor: string;
  gradientId: string;
  bgBlur: number;
  shadowEnabled: boolean;
  shadowIntensity: number;
  featherPx: number;
  subjectScale: number;
  subjectOffsetX: number;
  subjectOffsetY: number;
}

export interface ProcessingState {
  status: 'idle' | 'processing' | 'done' | 'error';
  percent: number;
  stage: string;
  error?: string;
}

export interface SamplePhotoDescriptor {
  id: string;
  title: string;
  subtitle: string;
  filename: string;
  width: number;
  height: number;
}
