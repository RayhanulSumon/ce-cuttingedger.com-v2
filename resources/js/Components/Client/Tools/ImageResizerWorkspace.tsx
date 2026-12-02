import React, { useEffect, useState } from 'react';
import { Download, Link2, Link2Off, RotateCcw } from 'lucide-react';
import { toast } from '@/Components/ui/sonner';
import { Button } from '@/Components/ui/button';
import { ImageDropzone } from './ImageDropzone';
import {
    FORMAT_OPTIONS,
    LoadedImage,
    OutputFormat,
    RESIZE_PRESETS,
    downloadBlob,
    formatBytes,
    getBaseFilename,
    getExtensionForFormat,
    loadImageFile,
    renderCanvasToBlob,
} from './imageUtils';

/** Browser-side image resizer with aspect ratio lock and e-commerce dimension presets. */
export function ImageResizerWorkspace() {
    const [source, setSource] = useState<LoadedImage | null>(null);
    const [sourceUrl, setSourceUrl] = useState<string | null>(null);
    const [width, setWidth] = useState<number>(1080);
    const [height, setHeight] = useState<number>(1080);
    const [lockAspect, setLockAspect] = useState<boolean>(true);
    const [format, setFormat] = useState<OutputFormat>('image/webp');
    const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
    const [processing, setProcessing] = useState<boolean>(false);

    useEffect(() => {
        if (!source) {
            setSourceUrl(null);
            return;
        }
        const url = URL.createObjectURL(source.file);
        setSourceUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [source]);

    const handleSelect = async (file: File) => {
        try {
            const loaded = await loadImageFile(file);
            URL.revokeObjectURL(loaded.url);
            setSource(loaded);
            setWidth(loaded.width);
            setHeight(loaded.height);
            setOutputBlob(null);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Unable to load image');
        }
    };

    const handleWidthChange = (nextWidth: number) => {
        const clamped = Math.max(1, Math.min(8000, nextWidth || 1));
        setWidth(clamped);
        if (lockAspect && source) {
            setHeight(Math.max(1, Math.round((clamped * source.height) / source.width)));
        }
    };

    const handleHeightChange = (nextHeight: number) => {
        const clamped = Math.max(1, Math.min(8000, nextHeight || 1));
        setHeight(clamped);
        if (lockAspect && source) {
            setWidth(Math.max(1, Math.round((clamped * source.width) / source.height)));
        }
    };

    const applyPreset = (presetWidth: number, presetHeight: number) => {
        setLockAspect(false);
        setWidth(presetWidth);
        setHeight(presetHeight);
    };

    useEffect(() => {
        if (!source) return;
        let cancelled = false;
        setProcessing(true);

        const timer = window.setTimeout(async () => {
            try {
                const blob = await renderCanvasToBlob(source.element, {
                    width,
                    height,
                    format,
                    quality: 0.9,
                    backgroundColor: format === 'image/jpeg' ? '#ffffff' : null,
                });
                if (!cancelled) {
                    setOutputBlob(blob);
                }
            } catch {
                if (!cancelled) setOutputBlob(null);
            } finally {
                if (!cancelled) setProcessing(false);
            }
        }, 120);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [source, width, height, format]);

    const handleDownload = () => {
        if (!source || !outputBlob) return;
        const ext = getExtensionForFormat(format);
        downloadBlob(outputBlob, `${getBaseFilename(source.file.name)}-${width}x${height}.${ext}`);
        toast.success('Resized image downloaded.');
    };

    if (!source) {
        return <ImageDropzone onFileSelect={handleSelect} />;
    }

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                <div className="flex items-center justify-between border-b border-line px-4 py-3 text-xs">
                    <span className="truncate font-semibold text-ink">{source.file.name}</span>
                    <span className="shrink-0 tabular-nums text-subtle">
                        Original: {source.width} × {source.height} px • {formatBytes(source.file.size)}
                    </span>
                </div>
                <div className="flex min-h-[340px] flex-1 items-center justify-center bg-surface-2 p-6">
                    {sourceUrl && (
                        <img
                            src={sourceUrl}
                            alt="Resize preview"
                            className="max-h-[420px] max-w-full rounded-xl border border-line object-contain shadow-xs"
                        />
                    )}
                </div>
            </div>

            <div className="space-y-5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-ink">Resize Settings</h2>
                    <button
                        type="button"
                        onClick={() => setSource(null)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-subtle hover:text-ink"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Change Image
                    </button>
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                    <label className="space-y-1">
                        <span className="block text-xs font-semibold text-muted">Width (px)</span>
                        <input
                            type="number"
                            min={1}
                            max={8000}
                            value={width}
                            onChange={(e) => handleWidthChange(parseInt(e.target.value, 10))}
                            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm font-semibold tabular-nums text-ink focus:border-primary focus:outline-none"
                        />
                    </label>

                    <button
                        type="button"
                        onClick={() => setLockAspect((locked) => !locked)}
                        aria-label={lockAspect ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
                        title={lockAspect ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                        className={`mb-0.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                            lockAspect
                                ? 'border-primary/40 bg-primary-soft text-primary'
                                : 'border-line bg-surface-2 text-subtle hover:text-ink'
                        }`}
                    >
                        {lockAspect ? <Link2 className="h-4 w-4" /> : <Link2Off className="h-4 w-4" />}
                    </button>

                    <label className="space-y-1">
                        <span className="block text-xs font-semibold text-muted">Height (px)</span>
                        <input
                            type="number"
                            min={1}
                            max={8000}
                            value={height}
                            onChange={(e) => handleHeightChange(parseInt(e.target.value, 10))}
                            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm font-semibold tabular-nums text-ink focus:border-primary focus:outline-none"
                        />
                    </label>
                </div>

                <div className="space-y-2">
                    <span className="block text-xs font-semibold text-muted">Quick Presets</span>
                    <div className="grid grid-cols-2 gap-2">
                        {RESIZE_PRESETS.map((preset) => (
                            <button
                                key={preset.label}
                                type="button"
                                onClick={() => applyPreset(preset.width, preset.height)}
                                className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-surface-2/60 px-3 py-2 text-left transition-colors hover:border-primary/40 hover:bg-primary-soft/30"
                            >
                                <div>
                                    <span className="block text-xs font-semibold text-ink">{preset.label}</span>
                                    <span className="block text-2xs tabular-nums text-subtle">
                                        {preset.width} × {preset.height}
                                    </span>
                                </div>
                                <span className="rounded-md bg-surface px-1.5 py-0.5 text-2xs font-bold text-muted">
                                    {preset.tag}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                    <span className="block text-xs font-semibold text-muted">Output Format</span>
                    <div className="grid grid-cols-3 gap-2">
                        {FORMAT_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => setFormat(opt.value)}
                                className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                                    format === opt.value
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-line bg-surface-2 text-ink-2 hover:border-primary/40'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="rounded-xl border border-line bg-surface-2/70 p-3 text-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-subtle">Output Dimensions</span>
                        <span className="font-bold tabular-nums text-ink">
                            {width} × {height} px
                        </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-subtle">Estimated Size</span>
                        <span className="font-bold tabular-nums text-primary">
                            {processing ? 'Calculating...' : outputBlob ? formatBytes(outputBlob.size) : '—'}
                        </span>
                    </div>
                </div>

                <Button
                    type="button"
                    onClick={handleDownload}
                    disabled={!outputBlob || processing}
                    className="h-10 w-full cursor-pointer gap-2 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                    <Download className="h-4 w-4" />
                    Download Resized Image
                </Button>
            </div>
        </div>
    );
}
