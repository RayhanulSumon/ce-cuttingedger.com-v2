import React, { useRef } from 'react';
import { Archive, Download, Eraser, ImagePlus, Loader2, RotateCcw } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { formatBytes } from '../Tools/imageUtils';
import {
    ASPECT_PRESETS,
    BackdropMode,
    EXPORT_FORMATS,
    ModelPrecision,
    SOLID_SWATCHES,
    STUDIO_GRADIENTS,
    StudioSettings,
} from './types';

interface BgRemoveInspectorProps {
    model: ModelPrecision;
    onModelChange: (model: ModelPrecision) => void;
    settings: StudioSettings;
    onSettingsChange: (patch: Partial<StudioSettings>) => void;
    onResetSettings: () => void;
    onRerun: () => void;
    onDownloadCurrent: () => void;
    onDownloadBatchZip: () => void;
    isProcessing: boolean;
    hasResult: boolean;
    composedSize: number | null;
    completedCount: number;
    exporting: boolean;
    zipping: boolean;
}

const BACKDROP_TABS: readonly { id: BackdropMode; label: string }[] = [
    { id: 'transparent', label: 'None' },
    { id: 'solid', label: 'Solid' },
    { id: 'gradient', label: 'Gradient' },
    { id: 'image', label: 'Image' },
];

/** Slim right-hand studio inspector for model, backdrop, framing, shadow, edge refinement, and export. */
export function BgRemoveInspector({
    model,
    onModelChange,
    settings,
    onSettingsChange,
    onResetSettings,
    onRerun,
    onDownloadCurrent,
    onDownloadBatchZip,
    isProcessing,
    hasResult,
    composedSize,
    completedCount,
    exporting,
    zipping,
}: BgRemoveInspectorProps) {
    const bgFileInputRef = useRef<HTMLInputElement>(null);

    const handleBgImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                onSettingsChange({ backdropMode: 'image', bgImageUrl: reader.result });
            }
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const activeFormat = EXPORT_FORMATS.find((f) => f.value === settings.exportFormat) ?? EXPORT_FORMATS[0];

    return (
        <aside className="flex w-full shrink-0 flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-xs lg:w-[300px]">
            {/* AI Model */}
            <section className="space-y-2">
                <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold uppercase tracking-wider text-subtle">AI Model</span>
                    <button
                        type="button"
                        onClick={onRerun}
                        disabled={isProcessing}
                        className="inline-flex cursor-pointer items-center gap-1 text-2xs font-semibold text-primary hover:underline disabled:opacity-50"
                    >
                        <Eraser className="h-3 w-3" />
                        Re-run
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                    <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => onModelChange('isnet_quint8')}
                        className={`cursor-pointer rounded-xl border px-2.5 py-2 text-left transition-colors ${
                            model === 'isnet_quint8'
                                ? 'border-primary bg-primary-soft text-primary-ink'
                                : 'border-line bg-surface-2 text-muted hover:text-ink'
                        }`}
                    >
                        <span className="block text-xs font-bold">Fast</span>
                        <span className="block text-2xs opacity-75">~1–2s • IS-Net</span>
                    </button>
                    <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => onModelChange('isnet_fp16')}
                        className={`cursor-pointer rounded-xl border px-2.5 py-2 text-left transition-colors ${
                            model === 'isnet_fp16'
                                ? 'border-primary bg-primary-soft text-primary-ink'
                                : 'border-line bg-surface-2 text-muted hover:text-ink'
                        }`}
                    >
                        <span className="block text-xs font-bold">Precision</span>
                        <span className="block text-2xs opacity-75">Fine hair/edges</span>
                    </button>
                </div>
            </section>

            {/* Backdrop */}
            <section className="space-y-2 border-t border-line pt-3.5">
                <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold uppercase tracking-wider text-subtle">Backdrop</span>
                    <button
                        type="button"
                        onClick={onResetSettings}
                        className="inline-flex cursor-pointer items-center gap-1 text-2xs font-semibold text-subtle hover:text-ink"
                    >
                        <RotateCcw className="h-3 w-3" />
                        Reset
                    </button>
                </div>

                <div className="grid grid-cols-4 gap-1 rounded-xl bg-surface-2 p-1">
                    {BACKDROP_TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onSettingsChange({ backdropMode: tab.id })}
                            className={`cursor-pointer rounded-lg py-1 text-2xs font-semibold transition-colors ${
                                settings.backdropMode === tab.id
                                    ? 'bg-surface text-ink shadow-2xs'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {settings.backdropMode === 'solid' && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {SOLID_SWATCHES.map((s) => (
                            <button
                                key={s.color}
                                type="button"
                                title={s.label}
                                aria-label={s.label}
                                onClick={() => onSettingsChange({ solidColor: s.color })}
                                style={{ backgroundColor: s.color }}
                                className={`h-7 w-7 cursor-pointer rounded-lg border transition-transform hover:scale-105 ${
                                    settings.solidColor === s.color
                                        ? 'border-primary ring-2 ring-primary/30'
                                        : 'border-line'
                                }`}
                            />
                        ))}
                        <label className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-line bg-surface-2 px-2 text-2xs font-semibold text-muted">
                            <span>Pick</span>
                            <input
                                type="color"
                                value={settings.solidColor}
                                onChange={(e) => onSettingsChange({ solidColor: e.target.value })}
                                aria-label="Custom solid backdrop color"
                                className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                            />
                        </label>
                    </div>
                )}

                {settings.backdropMode === 'gradient' && (
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                        {STUDIO_GRADIENTS.map((g) => (
                            <button
                                key={g.id}
                                type="button"
                                onClick={() => onSettingsChange({ gradientId: g.id })}
                                style={{ background: g.css }}
                                className={`h-8 cursor-pointer rounded-lg border text-2xs font-bold transition-all ${
                                    g.id === 'dark-slate' ? 'text-white' : 'text-slate-800'
                                } ${
                                    settings.gradientId === g.id
                                        ? 'border-primary ring-2 ring-primary/30'
                                        : 'border-line'
                                }`}
                            >
                                {g.label}
                            </button>
                        ))}
                    </div>
                )}

                {settings.backdropMode === 'image' && (
                    <div className="pt-1">
                        <input
                            ref={bgFileInputRef}
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={handleBgImagePick}
                        />
                        <button
                            type="button"
                            onClick={() => bgFileInputRef.current?.click()}
                            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-line bg-surface-2/60 py-2.5 text-xs font-semibold text-ink hover:border-primary/40"
                        >
                            <ImagePlus className="h-3.5 w-3.5 text-primary" />
                            {settings.bgImageUrl ? 'Replace Backdrop Image' : 'Upload Backdrop Image'}
                        </button>
                    </div>
                )}
            </section>

            {/* E-commerce Framing */}
            <section className="space-y-2.5 border-t border-line pt-3.5">
                <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold uppercase tracking-wider text-subtle">Framing &amp; Trim</span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-2xs font-semibold text-ink">
                        <input
                            type="checkbox"
                            checked={settings.autoTrim}
                            onChange={(e) => onSettingsChange({ autoTrim: e.target.checked })}
                            className="h-3.5 w-3.5 rounded accent-primary"
                        />
                        Auto-Trim
                    </label>
                </div>

                <div className="grid grid-cols-4 gap-1">
                    {ASPECT_PRESETS.map((preset) => (
                        <button
                            key={preset.id}
                            type="button"
                            onClick={() => onSettingsChange({ aspectPreset: preset.id })}
                            className={`cursor-pointer rounded-lg border py-1 text-2xs font-semibold transition-colors ${
                                settings.aspectPreset === preset.id
                                    ? 'border-primary bg-primary-soft text-primary-ink'
                                    : 'border-line bg-surface-2 text-muted hover:text-ink'
                            }`}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>

                {(settings.autoTrim || settings.aspectPreset !== 'original') && (
                    <div className="space-y-1">
                        <div className="flex justify-between text-2xs">
                            <span className="text-subtle">Margin Padding</span>
                            <span className="font-bold tabular-nums text-ink">{settings.paddingPercent}%</span>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={20}
                            value={settings.paddingPercent}
                            onChange={(e) => onSettingsChange({ paddingPercent: parseInt(e.target.value, 10) })}
                            className="w-full accent-primary"
                        />
                    </div>
                )}

                <div className="space-y-2 rounded-xl border border-line/80 bg-surface-2/40 p-2.5">
                    <div className="flex items-center justify-between text-2xs">
                        <span className="font-semibold text-muted">Subject Scale &amp; Position</span>
                        {(settings.subjectScale !== 100 ||
                            settings.subjectOffsetX !== 0 ||
                            settings.subjectOffsetY !== 0) && (
                            <button
                                type="button"
                                onClick={() =>
                                    onSettingsChange({ subjectScale: 100, subjectOffsetX: 0, subjectOffsetY: 0 })
                                }
                                className="cursor-pointer font-semibold text-primary hover:underline"
                            >
                                Center
                            </button>
                        )}
                    </div>
                    <label className="block space-y-0.5">
                        <span className="flex justify-between text-2xs text-subtle">
                            <span>Scale</span>
                            <span className="font-semibold tabular-nums text-ink">{settings.subjectScale}%</span>
                        </span>
                        <input
                            type="range"
                            min={40}
                            max={150}
                            value={settings.subjectScale}
                            onChange={(e) => onSettingsChange({ subjectScale: parseInt(e.target.value, 10) })}
                            className="w-full accent-primary"
                        />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-0.5">
                            <span className="flex justify-between text-2xs text-subtle">
                                <span>Move X</span>
                                <span className="font-semibold tabular-nums text-ink">{settings.subjectOffsetX}%</span>
                            </span>
                            <input
                                type="range"
                                min={-50}
                                max={50}
                                value={settings.subjectOffsetX}
                                onChange={(e) => onSettingsChange({ subjectOffsetX: parseInt(e.target.value, 10) })}
                                className="w-full accent-primary"
                            />
                        </label>
                        <label className="space-y-0.5">
                            <span className="flex justify-between text-2xs text-subtle">
                                <span>Move Y</span>
                                <span className="font-semibold tabular-nums text-ink">{settings.subjectOffsetY}%</span>
                            </span>
                            <input
                                type="range"
                                min={-50}
                                max={50}
                                value={settings.subjectOffsetY}
                                onChange={(e) => onSettingsChange({ subjectOffsetY: parseInt(e.target.value, 10) })}
                                className="w-full accent-primary"
                            />
                        </label>
                    </div>
                </div>
            </section>

            {/* Studio Shadow & Edge Refine */}
            <section className="space-y-2.5 border-t border-line pt-3.5">
                <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold uppercase tracking-wider text-subtle">Shadow &amp; Edges</span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-2xs font-semibold text-ink">
                        <input
                            type="checkbox"
                            checked={settings.shadowEnabled}
                            onChange={(e) => onSettingsChange({ shadowEnabled: e.target.checked })}
                            className="h-3.5 w-3.5 rounded accent-primary"
                        />
                        Drop Shadow
                    </label>
                </div>

                {settings.shadowEnabled && (
                    <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-1">
                            <span className="flex justify-between text-2xs text-subtle">
                                <span>Opacity</span>
                                <span className="font-semibold tabular-nums text-ink">{settings.shadowOpacity}%</span>
                            </span>
                            <input
                                type="range"
                                min={5}
                                max={65}
                                value={settings.shadowOpacity}
                                onChange={(e) => onSettingsChange({ shadowOpacity: parseInt(e.target.value, 10) })}
                                className="w-full accent-primary"
                            />
                        </label>
                        <label className="space-y-1">
                            <span className="flex justify-between text-2xs text-subtle">
                                <span>Blur</span>
                                <span className="font-semibold tabular-nums text-ink">{settings.shadowBlur}px</span>
                            </span>
                            <input
                                type="range"
                                min={4}
                                max={48}
                                value={settings.shadowBlur}
                                onChange={(e) => onSettingsChange({ shadowBlur: parseInt(e.target.value, 10) })}
                                className="w-full accent-primary"
                            />
                        </label>
                    </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                        <span className="flex justify-between text-2xs text-subtle">
                            <span>Edge Smooth</span>
                            <span className="font-semibold tabular-nums text-ink">{settings.edgeFeather}px</span>
                        </span>
                        <input
                            type="range"
                            min={0}
                            max={3}
                            step={0.5}
                            value={settings.edgeFeather}
                            onChange={(e) => onSettingsChange({ edgeFeather: parseFloat(e.target.value) })}
                            className="w-full accent-primary"
                        />
                    </label>
                    <label className="space-y-1">
                        <span className="flex justify-between text-2xs text-subtle">
                            <span>Halo Trim</span>
                            <span className="font-semibold tabular-nums text-ink">{settings.edgeContract}px</span>
                        </span>
                        <input
                            type="range"
                            min={0}
                            max={3}
                            step={1}
                            value={settings.edgeContract}
                            onChange={(e) => onSettingsChange({ edgeContract: parseInt(e.target.value, 10) })}
                            className="w-full accent-primary"
                        />
                    </label>
                </div>
            </section>

            {/* Export */}
            <section className="space-y-2.5 border-t border-line pt-3.5">
                <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold uppercase tracking-wider text-subtle">Export</span>
                    {composedSize !== null ? (
                        <span className="text-2xs font-bold tabular-nums text-primary">{formatBytes(composedSize)}</span>
                    ) : (
                        <span className="text-2xs font-semibold text-subtle">
                            {settings.exportFormat === 'image/webp'
                                ? 'Compact WebP'
                                : settings.exportFormat === 'image/jpeg'
                                  ? 'Compact JPEG'
                                  : 'Lossless PNG'}
                        </span>
                    )}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                    {EXPORT_FORMATS.map((fmt) => (
                        <button
                            key={fmt.value}
                            type="button"
                            onClick={() => onSettingsChange({ exportFormat: fmt.value })}
                            className={`cursor-pointer rounded-lg border py-1.5 text-2xs font-semibold transition-colors ${
                                settings.exportFormat === fmt.value
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'border-line bg-surface-2 text-muted hover:text-ink'
                            }`}
                        >
                            {fmt.label}
                        </button>
                    ))}
                </div>

                {settings.exportFormat !== 'image/png' && (
                    <div className="space-y-1">
                        <div className="flex justify-between text-2xs">
                            <span className="text-subtle">Quality</span>
                            <span className="font-bold tabular-nums text-ink">{settings.exportQuality}%</span>
                        </div>
                        <input
                            type="range"
                            min={50}
                            max={100}
                            value={settings.exportQuality}
                            onChange={(e) => onSettingsChange({ exportQuality: parseInt(e.target.value, 10) })}
                            className="w-full accent-primary"
                        />
                    </div>
                )}

                <Button
                    type="button"
                    disabled={!hasResult || isProcessing || exporting}
                    onClick={onDownloadCurrent}
                    className="h-10 w-full cursor-pointer gap-2 bg-primary text-xs font-bold text-primary-foreground hover:bg-primary-hover"
                >
                    {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    {exporting ? `Exporting Full-Res ${activeFormat.label}...` : `Download ${activeFormat.label}`}
                </Button>

                {completedCount > 1 && (
                    <Button
                        type="button"
                        variant="outline"
                        disabled={zipping || isProcessing}
                        onClick={onDownloadBatchZip}
                        className="h-9 w-full cursor-pointer gap-2 border-line bg-surface text-xs font-semibold text-ink hover:bg-surface-2"
                    >
                        {zipping ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Archive className="h-3.5 w-3.5" />}
                        Download All ({completedCount}) as ZIP
                    </Button>
                )}
            </section>
        </aside>
    );
}
