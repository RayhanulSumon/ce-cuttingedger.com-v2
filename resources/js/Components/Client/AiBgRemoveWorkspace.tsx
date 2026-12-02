import React, { useEffect, useState } from 'react';
import { Download, Eraser, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { toast } from '@/Components/ui/sonner';
import { ImageDropzone } from './Tools/ImageDropzone';
import {
    LoadedImage,
    downloadBlob,
    formatBytes,
    getBaseFilename,
    loadImageFile,
} from './Tools/imageUtils';

type ModelPrecision = 'isnet_quint8' | 'isnet_fp16';
type PreviewBg = 'transparent' | '#ffffff' | '#f3f4f6' | '#111827' | 'custom';

const BG_SWATCHES: readonly { id: PreviewBg; label: string; color?: string }[] = [
    { id: 'transparent', label: 'Transparent' },
    { id: '#ffffff', label: 'White', color: '#ffffff' },
    { id: '#f3f4f6', label: 'Studio Gray', color: '#f3f4f6' },
    { id: '#111827', label: 'Dark', color: '#111827' },
];

const CHECKERBOARD_STYLE: React.CSSProperties = {
    backgroundImage:
        'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)',
    backgroundSize: '16px 16px',
    backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
    backgroundColor: '#ffffff',
};

/** 100% free browser-side AI background remover powered by ONNX Runtime Web (@imgly/background-removal). */
export function AiBgRemoveWorkspace() {
    const [source, setSource] = useState<LoadedImage | null>(null);
    const [resultBlob, setResultBlob] = useState<Blob | null>(null);
    const [resultUrl, setResultUrl] = useState<string | null>(null);
    const [model, setModel] = useState<ModelPrecision>('isnet_quint8');
    const [previewBg, setPreviewBg] = useState<PreviewBg>('transparent');
    const [customColor, setCustomColor] = useState<string>('#2563eb');
    const [viewMode, setViewMode] = useState<'result' | 'original'>('result');
    const [processing, setProcessing] = useState<boolean>(false);
    const [progressText, setProgressText] = useState<string>('');
    const [progressPercent, setProgressPercent] = useState<number>(0);

    useEffect(() => {
        return () => {
            if (source) URL.revokeObjectURL(source.url);
        };
    }, [source]);

    useEffect(() => {
        return () => {
            if (resultUrl) URL.revokeObjectURL(resultUrl);
        };
    }, [resultUrl]);

    const handleSelect = async (file: File) => {
        try {
            const loaded = await loadImageFile(file);
            setSource(loaded);
            setResultBlob(null);
            setResultUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return null;
            });
            setViewMode('original');
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Unable to load image.');
        }
    };

    const handleRemoveBackground = async () => {
        if (!source) return;
        setProcessing(true);
        setProgressPercent(5);
        setProgressText('Loading local AI model...');

        try {
            const { removeBackground } = await import('@imgly/background-removal');
            const blob = await removeBackground(source.file, {
                model,
                output: { format: 'image/png', quality: 1 },
                progress: (key: string, current: number, total: number) => {
                    if (total > 0) {
                        const pct = Math.min(99, Math.round((current / total) * 100));
                        setProgressPercent(pct);
                        setProgressText(
                            key.startsWith('fetch:')
                                ? `Downloading AI model (cached after first use)... ${pct}%`
                                : `Removing background locally... ${pct}%`
                        );
                    }
                },
            });

            const nextUrl = URL.createObjectURL(blob);
            setResultBlob(blob);
            setResultUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return nextUrl;
            });
            setViewMode('result');
            toast.success('Background removed cleanly!');
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Background removal failed.');
        } finally {
            setProcessing(false);
            setProgressPercent(0);
            setProgressText('');
        }
    };

    const handleDownload = async () => {
        if (!source || !resultBlob || !resultUrl) return;
        const base = getBaseFilename(source.file.name);

        if (previewBg === 'transparent') {
            downloadBlob(resultBlob, `${base}-no-bg.png`);
            toast.success('Transparent PNG downloaded.');
            return;
        }

        const fill = previewBg === 'custom' ? customColor : previewBg;
        try {
            const img = new Image();
            await new Promise<void>((resolve, reject) => {
                img.onload = () => resolve();
                img.onerror = () => reject(new Error('Could not composite background.'));
                img.src = resultUrl;
            });

            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Canvas unavailable.');

            ctx.fillStyle = fill;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);

            const composited = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob(
                    (b) => (b ? resolve(b) : reject(new Error('Export failed.'))),
                    'image/png'
                );
            });
            downloadBlob(composited, `${base}-bg.png`);
            toast.success('Image with custom background downloaded.');
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Download failed.');
        }
    };

    if (!source) {
        return (
            <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success-soft px-3 py-1 text-xs font-semibold text-success">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>100% Free • Runs Locally in Your Browser • 0 Credits Used</span>
                </div>
                <ImageDropzone
                    onFileSelect={handleSelect}
                    hint="PNG, JPG, or WebP — private on-device AI segmentation with zero server uploads"
                />
            </div>
        );
    }

    const activeFillStyle: React.CSSProperties =
        viewMode === 'result' && resultUrl
            ? previewBg === 'transparent'
                ? CHECKERBOARD_STYLE
                : { backgroundColor: previewBg === 'custom' ? customColor : previewBg }
            : {};

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 text-xs">
                    <span className="truncate font-semibold text-ink">{source.file.name}</span>
                    {resultUrl && (
                        <div className="inline-flex rounded-lg border border-line bg-surface-2 p-0.5">
                            <button
                                type="button"
                                onClick={() => setViewMode('result')}
                                className={`cursor-pointer rounded-md px-2.5 py-1 text-2xs font-semibold transition-colors ${
                                    viewMode === 'result'
                                        ? 'bg-primary text-primary-foreground'
                                        : 'text-muted hover:text-ink'
                                }`}
                            >
                                Cutout
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('original')}
                                className={`cursor-pointer rounded-md px-2.5 py-1 text-2xs font-semibold transition-colors ${
                                    viewMode === 'original'
                                        ? 'bg-primary text-primary-foreground'
                                        : 'text-muted hover:text-ink'
                                }`}
                            >
                                Original
                            </button>
                        </div>
                    )}
                </div>

                <div
                    className="relative flex min-h-[360px] flex-1 items-center justify-center bg-surface-2 p-6"
                    style={activeFillStyle}
                >
                    <img
                        src={viewMode === 'result' && resultUrl ? resultUrl : source.url}
                        alt="Background removal preview"
                        className="max-h-[440px] max-w-full rounded-xl object-contain"
                    />

                    {processing && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface/85 px-6 text-center backdrop-blur-xs">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="text-xs font-semibold text-ink">{progressText || 'Processing...'}</p>
                            <div className="h-1.5 w-56 overflow-hidden rounded-full bg-surface-3">
                                <div
                                    className="h-full rounded-full bg-primary transition-[width] duration-200"
                                    style={{ width: `${Math.max(8, progressPercent)}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-2xs font-bold text-success">
                        <Sparkles className="h-3 w-3" />
                        Free Local AI
                    </span>
                    <button
                        type="button"
                        disabled={processing}
                        onClick={() => {
                            setSource(null);
                            setResultBlob(null);
                            setResultUrl(null);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-subtle hover:text-ink disabled:opacity-50"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Change Image
                    </button>
                </div>

                <div className="space-y-2">
                    <span className="block text-xs font-semibold text-muted">AI Model Mode</span>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            disabled={processing}
                            onClick={() => setModel('isnet_quint8')}
                            className={`cursor-pointer rounded-xl border px-3 py-2 text-left transition-colors ${
                                model === 'isnet_quint8'
                                    ? 'border-primary bg-primary-soft text-primary-ink'
                                    : 'border-line bg-surface-2 text-muted hover:text-ink'
                            }`}
                        >
                            <span className="block text-xs font-bold">Fast (Recommended)</span>
                            <span className="block text-2xs opacity-80">Lighter model, quick cutouts</span>
                        </button>
                        <button
                            type="button"
                            disabled={processing}
                            onClick={() => setModel('isnet_fp16')}
                            className={`cursor-pointer rounded-xl border px-3 py-2 text-left transition-colors ${
                                model === 'isnet_fp16'
                                    ? 'border-primary bg-primary-soft text-primary-ink'
                                    : 'border-line bg-surface-2 text-muted hover:text-ink'
                            }`}
                        >
                            <span className="block text-xs font-bold">High Precision</span>
                            <span className="block text-2xs opacity-80">Finer hair &amp; edge detail</span>
                        </button>
                    </div>
                </div>

                <Button
                    type="button"
                    disabled={processing}
                    onClick={handleRemoveBackground}
                    className="h-10 w-full cursor-pointer gap-2 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                    {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eraser className="h-4 w-4" />}
                    <span>{resultBlob ? 'Re-run Background Removal' : 'Remove Background (Free)'}</span>
                </Button>

                {resultBlob && (
                    <>
                        <div className="space-y-2 border-t border-line pt-4">
                            <span className="block text-xs font-semibold text-muted">Background Backdrop</span>
                            <div className="flex flex-wrap items-center gap-2">
                                {BG_SWATCHES.map((swatch) => (
                                    <button
                                        key={swatch.id}
                                        type="button"
                                        onClick={() => {
                                            setPreviewBg(swatch.id);
                                            setViewMode('result');
                                        }}
                                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-2xs font-semibold transition-colors ${
                                            previewBg === swatch.id
                                                ? 'border-primary bg-primary-soft text-primary-ink'
                                                : 'border-line bg-surface-2 text-muted hover:text-ink'
                                        }`}
                                    >
                                        {swatch.label}
                                    </button>
                                ))}
                                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2 py-1 text-2xs font-semibold text-muted hover:text-ink">
                                    <span>Custom</span>
                                    <input
                                        type="color"
                                        value={customColor}
                                        onChange={(e) => {
                                            setCustomColor(e.target.value);
                                            setPreviewBg('custom');
                                            setViewMode('result');
                                        }}
                                        aria-label="Custom background color"
                                        className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="rounded-xl border border-line bg-surface-2/70 p-3 text-xs">
                            <div className="flex items-center justify-between">
                                <span className="text-subtle">Dimensions</span>
                                <span className="font-semibold tabular-nums text-ink">
                                    {source.width} × {source.height} px
                                </span>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between">
                                <span className="text-subtle">Output PNG Size</span>
                                <span className="font-bold tabular-nums text-primary">
                                    {formatBytes(resultBlob.size)}
                                </span>
                            </div>
                        </div>

                        <Button
                            type="button"
                            onClick={handleDownload}
                            className="h-10 w-full cursor-pointer gap-2 bg-ink text-sm font-semibold text-surface hover:bg-ink-2"
                        >
                            <Download className="h-4 w-4" />
                            <span>
                                {previewBg === 'transparent' ? 'Download Transparent PNG' : 'Download PNG with Backdrop'}
                            </span>
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}
