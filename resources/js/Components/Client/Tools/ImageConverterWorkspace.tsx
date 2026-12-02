import React, { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { toast } from '@/Components/ui/sonner';
import { Button } from '@/Components/ui/button';
import { ImageDropzone } from './ImageDropzone';
import {
    FORMAT_OPTIONS,
    LoadedImage,
    OutputFormat,
    downloadBlob,
    formatBytes,
    getBaseFilename,
    getExtensionForFormat,
    loadImageFile,
    renderCanvasToBlob,
} from './imageUtils';

/** Browser-side image format converter (PNG, JPEG, WebP) with optional JPEG matte fill. */
export function ImageConverterWorkspace() {
    const [source, setSource] = useState<LoadedImage | null>(null);
    const [sourceUrl, setSourceUrl] = useState<string | null>(null);
    const [targetFormat, setTargetFormat] = useState<OutputFormat>('image/png');
    const [quality, setQuality] = useState<number>(92);
    const [bgColor, setBgColor] = useState<string>('#ffffff');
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
            setTargetFormat(file.type === 'image/png' ? 'image/webp' : 'image/png');
            setOutputBlob(null);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Unable to load image');
        }
    };

    useEffect(() => {
        if (!source) return;
        let cancelled = false;
        setProcessing(true);

        const timer = window.setTimeout(async () => {
            try {
                const blob = await renderCanvasToBlob(source.element, {
                    width: source.width,
                    height: source.height,
                    format: targetFormat,
                    quality: quality / 100,
                    backgroundColor: targetFormat === 'image/jpeg' ? bgColor : null,
                });
                if (!cancelled) setOutputBlob(blob);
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
    }, [source, targetFormat, quality, bgColor]);

    const handleDownload = () => {
        if (!source || !outputBlob) return;
        const ext = getExtensionForFormat(targetFormat);
        downloadBlob(outputBlob, `${getBaseFilename(source.file.name)}.${ext}`);
        toast.success(`Converted to ${ext.toUpperCase()} and downloaded.`);
    };

    if (!source) {
        return <ImageDropzone onFileSelect={handleSelect} />;
    }

    const sourceTypeLabel = source.file.type.replace('image/', '').toUpperCase() || 'IMAGE';
    const targetExt = getExtensionForFormat(targetFormat).toUpperCase();
    const supportsQuality = targetFormat !== 'image/png';

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                <div className="flex items-center justify-between border-b border-line px-4 py-3 text-xs">
                    <span className="truncate font-semibold text-ink">{source.file.name}</span>
                    <span className="shrink-0 tabular-nums text-subtle">
                        {sourceTypeLabel} • {source.width} × {source.height} px
                    </span>
                </div>
                <div className="flex min-h-[340px] flex-1 items-center justify-center bg-surface-2 p-6">
                    {sourceUrl && (
                        <img
                            src={sourceUrl}
                            alt="Conversion preview"
                            className="max-h-[420px] max-w-full rounded-xl border border-line object-contain shadow-xs"
                        />
                    )}
                </div>
            </div>

            <div className="space-y-5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-ink">Conversion Options</h2>
                    <button
                        type="button"
                        onClick={() => setSource(null)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-subtle hover:text-ink"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Change Image
                    </button>
                </div>

                <div className="space-y-2">
                    <span className="block text-xs font-semibold text-muted">Convert To</span>
                    <div className="grid grid-cols-3 gap-2">
                        {FORMAT_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => setTargetFormat(opt.value)}
                                className={`cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                                    targetFormat === opt.value
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-line bg-surface-2 text-ink-2 hover:border-primary/40'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                {supportsQuality && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-muted">Export Quality</span>
                            <span className="font-bold tabular-nums text-ink">{quality}%</span>
                        </div>
                        <input
                            type="range"
                            min={40}
                            max={100}
                            step={1}
                            value={quality}
                            onChange={(e) => setQuality(parseInt(e.target.value, 10))}
                            className="w-full accent-primary"
                        />
                    </div>
                )}

                {targetFormat === 'image/jpeg' && (
                    <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/60 px-3 py-2.5">
                        <div>
                            <span className="block text-xs font-semibold text-ink">Transparent Background Fill</span>
                            <span className="block text-2xs text-subtle">Used when converting transparent PNGs to JPEG</span>
                        </div>
                        <input
                            type="color"
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)}
                            aria-label="Background fill color"
                            className="h-8 w-10 cursor-pointer rounded-lg border border-line bg-surface p-0.5"
                        />
                    </div>
                )}

                <div className="rounded-xl border border-line bg-surface-2/70 p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-subtle">Format</span>
                        <span className="font-bold text-ink">
                            {sourceTypeLabel} → {targetExt}
                        </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-subtle">Converted Size</span>
                        <span className="font-bold tabular-nums text-primary">
                            {processing ? 'Converting...' : outputBlob ? formatBytes(outputBlob.size) : '—'}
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
                    Download {targetExt}
                </Button>
            </div>
        </div>
    );
}
