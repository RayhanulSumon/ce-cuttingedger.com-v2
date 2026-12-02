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

/** Browser-side image compressor with live quality tuning and savings calculation. */
export function ImageCompressorWorkspace() {
    const [source, setSource] = useState<LoadedImage | null>(null);
    const [sourceUrl, setSourceUrl] = useState<string | null>(null);
    const [quality, setQuality] = useState<number>(78);
    const [maxWidth, setMaxWidth] = useState<number>(0);
    const [format, setFormat] = useState<OutputFormat>('image/webp');
    const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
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

    useEffect(() => {
        if (!outputBlob) {
            setPreviewUrl(null);
            return;
        }
        const url = URL.createObjectURL(outputBlob);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [outputBlob]);

    const handleSelect = async (file: File) => {
        try {
            const loaded = await loadImageFile(file);
            URL.revokeObjectURL(loaded.url);
            setSource(loaded);
            setMaxWidth(0);
            setOutputBlob(null);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Unable to load image');
        }
    };

    useEffect(() => {
        if (!source) return;
        let cancelled = false;
        setProcessing(true);

        const targetWidth = maxWidth > 0 && maxWidth < source.width ? maxWidth : source.width;
        const targetHeight = Math.max(1, Math.round((targetWidth * source.height) / source.width));

        const timer = window.setTimeout(async () => {
            try {
                const blob = await renderCanvasToBlob(source.element, {
                    width: targetWidth,
                    height: targetHeight,
                    format,
                    quality: quality / 100,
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
    }, [source, quality, maxWidth, format]);

    const handleDownload = () => {
        if (!source || !outputBlob) return;
        const ext = getExtensionForFormat(format);
        downloadBlob(outputBlob, `${getBaseFilename(source.file.name)}-compressed.${ext}`);
        toast.success('Compressed image downloaded.');
    };

    if (!source) {
        return <ImageDropzone onFileSelect={handleSelect} />;
    }

    const savedBytes = outputBlob ? source.file.size - outputBlob.size : 0;
    const savedPercent = outputBlob && source.file.size > 0 ? Math.round((savedBytes / source.file.size) * 100) : 0;
    const isLossy = format !== 'image/png';

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                <div className="flex items-center justify-between border-b border-line px-4 py-3 text-xs">
                    <span className="truncate font-semibold text-ink">{source.file.name}</span>
                    <span className="shrink-0 tabular-nums text-subtle">
                        {source.width} × {source.height} px • {formatBytes(source.file.size)}
                    </span>
                </div>
                <div className="flex min-h-[340px] flex-1 items-center justify-center bg-surface-2 p-6">
                    {(previewUrl || sourceUrl) && (
                        <img
                            src={previewUrl || sourceUrl || ''}
                            alt="Compressed preview"
                            className="max-h-[420px] max-w-full rounded-xl border border-line object-contain shadow-xs"
                        />
                    )}
                </div>
            </div>

            <div className="space-y-5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-ink">Compression Controls</h2>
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

                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-muted">Quality</span>
                        <span className="font-bold tabular-nums text-ink">{isLossy ? `${quality}%` : 'Lossless'}</span>
                    </div>
                    <input
                        type="range"
                        min={10}
                        max={100}
                        step={1}
                        disabled={!isLossy}
                        value={quality}
                        onChange={(e) => setQuality(parseInt(e.target.value, 10))}
                        className="w-full accent-primary disabled:opacity-40"
                    />
                    <div className="flex justify-between text-2xs text-subtle">
                        <span>Smallest file</span>
                        <span>Highest detail</span>
                    </div>
                </div>

                <div className="space-y-2">
                    <span className="block text-xs font-semibold text-muted">Optional Max Width</span>
                    <div className="grid grid-cols-4 gap-2">
                        {[0, 1920, 1280, 800].map((val) => (
                            <button
                                key={val}
                                type="button"
                                onClick={() => setMaxWidth(val)}
                                className={`cursor-pointer rounded-xl border px-2 py-2 text-xs font-semibold tabular-nums transition-colors ${
                                    maxWidth === val
                                        ? 'border-primary bg-primary-soft text-primary-ink'
                                        : 'border-line bg-surface-2 text-muted hover:text-ink'
                                }`}
                            >
                                {val === 0 ? 'Original' : `${val}px`}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="rounded-xl border border-line bg-surface-2/70 p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-subtle">Original Size</span>
                        <span className="font-semibold tabular-nums text-ink">{formatBytes(source.file.size)}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-subtle">Compressed Size</span>
                        <span className="font-bold tabular-nums text-ink">
                            {processing ? 'Compressing...' : outputBlob ? formatBytes(outputBlob.size) : '—'}
                        </span>
                    </div>
                    {outputBlob && !processing && (
                        <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
                            <span className="text-subtle">Savings</span>
                            <span
                                className={`rounded-full px-2 py-0.5 text-2xs font-bold tabular-nums ${
                                    savedPercent > 0
                                        ? 'bg-success-soft text-success'
                                        : 'bg-warning-soft text-warning'
                                }`}
                            >
                                {savedPercent > 0 ? `-${savedPercent}% (${formatBytes(savedBytes)} saved)` : 'No reduction'}
                            </span>
                        </div>
                    )}
                </div>

                <Button
                    type="button"
                    onClick={handleDownload}
                    disabled={!outputBlob || processing}
                    className="h-10 w-full cursor-pointer gap-2 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                    <Download className="h-4 w-4" />
                    Download Compressed Image
                </Button>
            </div>
        </div>
    );
}
