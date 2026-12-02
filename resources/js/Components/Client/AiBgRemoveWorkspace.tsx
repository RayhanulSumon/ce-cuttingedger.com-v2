import React, { useEffect, useRef, useState } from 'react';
import { Download, ImagePlus, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { toast } from '@/Components/ui/sonner';
import { BgRemoveCanvas } from './BgRemove/BgRemoveCanvas';
import { BgRemoveInspector } from './BgRemove/BgRemoveInspector';
import {
    CachedImageSource,
    buildZipBlob,
    composeCutoutBlob,
    createCachedCanvas,
    renderFastPreviewBlob,
} from './BgRemove/canvasComposer';
import {
    DEFAULT_STUDIO_SETTINGS,
    EXPORT_FORMATS,
    ModelPrecision,
    StudioSettings,
    ViewMode,
} from './BgRemove/types';
import { useBgRemoveEngine } from './BgRemove/useBgRemoveEngine';
import { downloadBlob, formatBytes, getBaseFilename } from './Tools/imageUtils';

interface AiBgRemoveWorkspaceProps {
    rembgServerEnabled?: boolean;
}

/** Pro canvas-first background removal studio with auto-run, zoom/pan, framing, shadow, edge refine, and batch ZIP. */
export function AiBgRemoveWorkspace({ rembgServerEnabled = false }: AiBgRemoveWorkspaceProps) {
    const [model, setModel] = useState<ModelPrecision>('isnet_quint8');
    const [viewMode, setViewMode] = useState<ViewMode>('cutout');
    const [settings, setSettings] = useState<StudioSettings>(DEFAULT_STUDIO_SETTINGS);
    const [sourceUrl, setSourceUrl] = useState<string | null>(null);
    const [previewProxy, setPreviewProxy] = useState<CachedImageSource | null>(null);
    const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
    const [composedUrl, setComposedUrl] = useState<string | null>(null);
    const [lastExportSize, setLastExportSize] = useState<number | null>(null);
    const [exporting, setExporting] = useState<boolean>(false);
    const [zipping, setZipping] = useState<boolean>(false);
    const [draggingDrop, setDraggingDrop] = useState<boolean>(false);

    const addMoreInputRef = useRef<HTMLInputElement>(null);
    const emptyInputRef = useRef<HTMLInputElement>(null);

    const {
        items,
        activeItem,
        setActiveId,
        progressText,
        progressPercent,
        addFiles,
        rerunItem,
        cancelProcessing,
        removeItem,
        clearAll,
    } = useBgRemoveEngine({ rembgServerEnabled, model });

    // Manage active original object URL safely
    useEffect(() => {
        if (!activeItem) {
            setSourceUrl(null);
            return;
        }
        const url = URL.createObjectURL(activeItem.file);
        setSourceUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [activeItem?.id, activeItem?.file]);

    // Build a fast 900px proxy canvas ONCE per cutout so slider drags stay instant (<15ms)
    useEffect(() => {
        const resultBlob = activeItem?.resultBlob ?? null;
        if (!resultBlob) {
            setPreviewProxy(null);
            setPreviewBlob(null);
            return;
        }

        let cancelled = false;
        createCachedCanvas(resultBlob, 900)
            .then((proxy) => {
                if (!cancelled) setPreviewProxy(proxy);
            })
            .catch(() => {
                if (!cancelled) setPreviewProxy(null);
            });

        return () => {
            cancelled = true;
        };
    }, [activeItem?.resultBlob]);

    // Re-compose fast preview on proxy canvas whenever settings change
    useEffect(() => {
        if (!previewProxy || !activeItem) {
            setPreviewBlob(null);
            return;
        }

        let cancelled = false;
        const origMax = Math.max(activeItem.width, activeItem.height);
        const timer = window.setTimeout(async () => {
            try {
                const next = await renderFastPreviewBlob(previewProxy, origMax, settings);
                if (!cancelled) setPreviewBlob(next);
            } catch {
                if (!cancelled) setPreviewBlob(activeItem.resultBlob);
            }
        }, 24);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [previewProxy, activeItem?.width, activeItem?.height, settings]);

    // Manage composed preview object URL safely
    useEffect(() => {
        if (!previewBlob) {
            setComposedUrl(null);
            return;
        }
        const url = URL.createObjectURL(previewBlob);
        setComposedUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [previewBlob]);

    const patchSettings = (patch: Partial<StudioSettings>) => {
        setLastExportSize(null);
        setSettings((prev) => ({ ...prev, ...patch }));
    };

    const handleDownloadCurrent = async () => {
        if (!activeItem?.resultBlob) return;
        setExporting(true);
        try {
            const ext = EXPORT_FORMATS.find((f) => f.value === settings.exportFormat)?.ext ?? 'png';
            const fullResBlob = await composeCutoutBlob(activeItem.resultBlob, settings);
            setLastExportSize(fullResBlob.size);
            downloadBlob(fullResBlob, `${getBaseFilename(activeItem.name)}-cutout.${ext}`);
            toast.success(`Downloaded ${ext.toUpperCase()} (${formatBytes(fullResBlob.size)}).`);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Export failed.');
        } finally {
            setExporting(false);
        }
    };

    const handleDownloadBatchZip = async () => {
        const ready = items.filter((it) => it.status === 'done' && it.resultBlob);
        if (ready.length === 0) return;

        setZipping(true);
        try {
            const ext = EXPORT_FORMATS.find((f) => f.value === settings.exportFormat)?.ext ?? 'png';
            const entries: Array<{ name: string; data: Uint8Array }> = [];

            for (const item of ready) {
                const finalBlob = await composeCutoutBlob(item.resultBlob!, settings);
                const buffer = await finalBlob.arrayBuffer();
                entries.push({
                    name: `${getBaseFilename(item.name)}-cutout.${ext}`,
                    data: new Uint8Array(buffer),
                });
            }

            const zipBlob = buildZipBlob(entries);
            downloadBlob(zipBlob, `cuttingedger-cutouts-${ready.length}.zip`);
            toast.success(`Downloaded ${ready.length} cutouts as ZIP.`);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'ZIP export failed.');
        } finally {
            setZipping(false);
        }
    };

    if (!activeItem) {
        return (
            <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success-soft px-3 py-1 text-xs font-semibold text-success">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                        100% Free • {rembgServerEnabled ? 'Instant Studio Server Engine' : 'Local Browser Engine'} • 0 Credits
                    </span>
                </div>

                <div
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDraggingDrop(true);
                    }}
                    onDragLeave={() => setDraggingDrop(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDraggingDrop(false);
                        addFiles(e.dataTransfer.files);
                    }}
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-20 text-center transition-all ${
                        draggingDrop
                            ? 'border-primary bg-primary-soft/50'
                            : 'border-line bg-surface hover:border-primary/40 hover:bg-surface-2/60'
                    }`}
                >
                    <input
                        ref={emptyInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={(e) => {
                            if (e.target.files) addFiles(e.target.files);
                            e.target.value = '';
                        }}
                    />
                    <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                        <ImagePlus className="h-7 w-7" />
                    </span>
                    <p className="text-base font-bold text-ink">Drop one or multiple images to remove background instantly</p>
                    <p className="mt-1 max-w-md text-xs text-subtle">
                        Auto-runs immediately on upload • Supports batch processing (up to 20 images) • PNG, JPG, WebP
                    </p>
                    <Button
                        type="button"
                        onClick={() => emptyInputRef.current?.click()}
                        className="mt-5 cursor-pointer gap-2 bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                    >
                        <Plus className="h-4 w-4" />
                        Choose Image(s)
                    </Button>
                </div>
            </div>
        );
    }

    const isProcessingActive = activeItem.status === 'processing' || activeItem.status === 'queued';
    const completedCount = items.filter((it) => it.status === 'done' && it.resultBlob).length;

    return (
        <div className="space-y-3">
            {/* Top Compact Studio Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-line bg-surface px-4 py-2.5 shadow-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-2xs font-bold text-success">
                        <Sparkles className="h-3 w-3" />
                        Free
                    </span>
                    <span className="max-w-[180px] truncate text-xs font-bold text-ink sm:max-w-[260px]">
                        {activeItem.name}
                    </span>
                    <span className="hidden text-2xs tabular-nums text-subtle sm:inline">
                        {activeItem.width} × {activeItem.height} px
                    </span>
                </div>

                {/* View Mode Switcher */}
                <div className="inline-flex rounded-xl border border-line bg-surface-2 p-0.5">
                    {(
                        [
                            { id: 'cutout', label: 'Cutout' },
                            { id: 'compare', label: 'Before / After' },
                            { id: 'original', label: 'Original' },
                        ] as const
                    ).map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setViewMode(tab.id)}
                            className={`cursor-pointer rounded-lg px-3 py-1 text-2xs font-semibold transition-colors ${
                                viewMode === tab.id
                                    ? 'bg-primary text-primary-foreground shadow-2xs'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="flex items-center gap-1.5">
                    <input
                        ref={addMoreInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={(e) => {
                            if (e.target.files) addFiles(e.target.files);
                            e.target.value = '';
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => addMoreInputRef.current?.click()}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 text-2xs font-semibold text-ink hover:bg-surface-3"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                    </button>
                    <button
                        type="button"
                        onClick={clearAll}
                        aria-label="Clear all images"
                        title="Clear all images"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface-2 text-muted hover:bg-danger-soft hover:text-danger"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <Button
                        type="button"
                        size="sm"
                        disabled={!activeItem.resultBlob || isProcessingActive || exporting}
                        onClick={handleDownloadCurrent}
                        className="h-8 cursor-pointer gap-1.5 bg-primary px-3 text-2xs font-bold text-primary-foreground hover:bg-primary-hover"
                    >
                        {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                        Download
                    </Button>
                </div>
            </div>

            {/* 2-Zone Studio Body: Large Centered Canvas + Slim Right Inspector */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                <BgRemoveCanvas
                    activeItem={activeItem}
                    items={items}
                    sourceUrl={sourceUrl}
                    composedUrl={composedUrl}
                    viewMode={viewMode}
                    isProcessing={isProcessingActive}
                    progressText={progressText}
                    progressPercent={progressPercent}
                    subjectOffsetX={settings.subjectOffsetX}
                    subjectOffsetY={settings.subjectOffsetY}
                    onMoveSubject={(x, y) => patchSettings({ subjectOffsetX: x, subjectOffsetY: y })}
                    onCancel={cancelProcessing}
                    onSelectItem={setActiveId}
                    onRemoveItem={removeItem}
                />

                <BgRemoveInspector
                    model={model}
                    onModelChange={(next) => {
                        setModel(next);
                        if (activeItem) rerunItem(activeItem.id);
                    }}
                    settings={settings}
                    onSettingsChange={patchSettings}
                    onResetSettings={() => {
                        setLastExportSize(null);
                        setSettings(DEFAULT_STUDIO_SETTINGS);
                    }}
                    onRerun={() => rerunItem(activeItem.id)}
                    onDownloadCurrent={handleDownloadCurrent}
                    onDownloadBatchZip={handleDownloadBatchZip}
                    isProcessing={isProcessingActive}
                    hasResult={Boolean(activeItem.resultBlob)}
                    composedSize={lastExportSize}
                    completedCount={completedCount}
                    exporting={exporting}
                    zipping={zipping}
                />
            </div>
        </div>
    );
}
