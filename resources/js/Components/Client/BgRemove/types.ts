import type React from 'react';

export type ModelPrecision = 'isnet_quint8' | 'isnet_fp16';
export type ViewMode = 'cutout' | 'compare' | 'original';
export type BackdropMode = 'transparent' | 'solid' | 'gradient' | 'image';
export type AspectPreset = 'original' | '1:1' | '4:5' | '16:9';
export type ExportFormat = 'image/png' | 'image/webp' | 'image/jpeg';

export interface StudioSettings {
    backdropMode: BackdropMode;
    solidColor: string;
    gradientId: string;
    bgImageUrl: string | null;
    autoTrim: boolean;
    paddingPercent: number;
    aspectPreset: AspectPreset;
    subjectScale: number;
    subjectOffsetX: number;
    subjectOffsetY: number;
    shadowEnabled: boolean;
    shadowOpacity: number;
    shadowBlur: number;
    shadowOffsetY: number;
    edgeFeather: number;
    edgeContract: number;
    exportFormat: ExportFormat;
    exportQuality: number;
}

export interface BatchItem {
    id: string;
    file: File;
    name: string;
    width: number;
    height: number;
    resultBlob: Blob | null;
    status: 'queued' | 'processing' | 'done' | 'error';
    error?: string;
}

export interface GradientPreset {
    id: string;
    label: string;
    from: string;
    to: string;
    css: string;
}

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
    backdropMode: 'transparent',
    solidColor: '#ffffff',
    gradientId: 'soft-studio',
    bgImageUrl: null,
    autoTrim: false,
    paddingPercent: 6,
    aspectPreset: 'original',
    subjectScale: 100,
    subjectOffsetX: 0,
    subjectOffsetY: 0,
    shadowEnabled: false,
    shadowOpacity: 28,
    shadowBlur: 24,
    shadowOffsetY: 14,
    edgeFeather: 0,
    edgeContract: 0,
    exportFormat: 'image/png',
    exportQuality: 85,
};

export const SOLID_SWATCHES: readonly { color: string; label: string }[] = [
    { color: '#ffffff', label: 'Pure White' },
    { color: '#f3f4f6', label: 'Studio Gray' },
    { color: '#111827', label: 'Charcoal' },
    { color: '#fef3c7', label: 'Warm Cream' },
    { color: '#dbeafe', label: 'Soft Sky' },
    { color: '#fce7f3', label: 'Blush' },
];

export const STUDIO_GRADIENTS: readonly GradientPreset[] = [
    { id: 'soft-studio', label: 'Studio', from: '#f8fafc', to: '#e2e8f0', css: 'linear-gradient(135deg, #f8fafc, #e2e8f0)' },
    { id: 'warm-sand', label: 'Sand', from: '#fffbeb', to: '#fde68a', css: 'linear-gradient(135deg, #fffbeb, #fde68a)' },
    { id: 'peach-glow', label: 'Peach', from: '#fff1f2', to: '#fed7aa', css: 'linear-gradient(135deg, #fff1f2, #fed7aa)' },
    { id: 'cool-mist', label: 'Mist', from: '#eff6ff', to: '#c7d2fe', css: 'linear-gradient(135deg, #eff6ff, #c7d2fe)' },
    { id: 'dark-slate', label: 'Noir', from: '#334155', to: '#0f172a', css: 'linear-gradient(135deg, #334155, #0f172a)' },
    { id: 'mint-air', label: 'Mint', from: '#ecfdf5', to: '#a7f3d0', css: 'linear-gradient(135deg, #ecfdf5, #a7f3d0)' },
];

export const ASPECT_PRESETS: readonly { id: AspectPreset; label: string }[] = [
    { id: 'original', label: 'Orig' },
    { id: '1:1', label: '1:1' },
    { id: '4:5', label: '4:5' },
    { id: '16:9', label: '16:9' },
];

export const EXPORT_FORMATS: readonly { value: ExportFormat; label: string; ext: string }[] = [
    { value: 'image/png', label: 'PNG', ext: 'png' },
    { value: 'image/webp', label: 'WebP', ext: 'webp' },
    { value: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
];

export const CHECKERBOARD_STYLE: React.CSSProperties = {
    backgroundImage:
        'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)',
    backgroundSize: '16px 16px',
    backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
    backgroundColor: '#ffffff',
};
