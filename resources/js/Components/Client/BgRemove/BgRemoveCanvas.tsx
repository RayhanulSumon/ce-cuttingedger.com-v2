import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, Loader2, Maximize2, Minus, Move, Plus, RotateCcw, X, XCircle } from 'lucide-react';
import { BatchItem, CHECKERBOARD_STYLE, ViewMode } from './types';

interface BgRemoveCanvasProps {
    activeItem: BatchItem;
    items: BatchItem[];
    sourceUrl: string | null;
    composedUrl: string | null;
    viewMode: ViewMode;
    isProcessing: boolean;
    progressText: string;
    progressPercent: number;
    subjectOffsetX: number;
    subjectOffsetY: number;
    onMoveSubject: (offsetX: number, offsetY: number) => void;
    onCancel: () => void;
    onSelectItem: (id: string) => void;
    onRemoveItem: (id: string) => void;
}

/** Hero canvas with 50-400% zoom, drag-to-pan, move-subject mode, hold-to-peek original, compare slider, and batch strip. */
export function BgRemoveCanvas({
    activeItem,
    items,
    sourceUrl,
    composedUrl,
    viewMode,
    isProcessing,
    progressText,
    progressPercent,
    subjectOffsetX,
    subjectOffsetY,
    onMoveSubject,
    onCancel,
    onSelectItem,
    onRemoveItem,
}: BgRemoveCanvasProps) {
    const [zoom, setZoom] = useState<number>(100);
    const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [moveSubjectMode, setMoveSubjectMode] = useState<boolean>(false);
    const [dragging, setDragging] = useState<boolean>(false);
    const [peekingOriginal, setPeekingOriginal] = useState<boolean>(false);
    const [comparePos, setComparePos] = useState<number>(50);
    const imgRef = useRef<HTMLImageElement>(null);
    const dragOrigin = useRef<{
        mode: 'pan' | 'subject';
        x: number;
        y: number;
        startX: number;
        startY: number;
        boxW: number;
        boxH: number;
    } | null>(null);

    // Reset zoom & pan when switching active image
    useEffect(() => {
        setZoom(100);
        setPan({ x: 0, y: 0 });
    }, [activeItem.id]);

    // Spacebar hold-to-peek original (Photoshop style)
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space' && !e.repeat && document.activeElement?.tagName !== 'INPUT') {
                e.preventDefault();
                setPeekingOriginal(true);
            }
        };
        const onKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') setPeekingOriginal(false);
        };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
        };
    }, []);

    const adjustZoom = (delta: number) => {
        setZoom((prev) => {
            const next = Math.max(50, Math.min(400, prev + delta));
            if (next <= 100) setPan({ x: 0, y: 0 });
            return next;
        });
    };

    const resetView = () => {
        setZoom(100);
        setPan({ x: 0, y: 0 });
    };

    const handleWheel = (e: React.WheelEvent) => {
        if (viewMode === 'compare') return;
        e.preventDefault();
        adjustZoom(e.deltaY < 0 ? 15 : -15);
    };

    const handlePointerDown = (e: React.PointerEvent) => {
        if (viewMode === 'compare') return;

        if (moveSubjectMode && viewMode === 'cutout' && composedUrl) {
            const rect = imgRef.current?.getBoundingClientRect();
            setDragging(true);
            dragOrigin.current = {
                mode: 'subject',
                x: e.clientX,
                y: e.clientY,
                startX: subjectOffsetX,
                startY: subjectOffsetY,
                boxW: rect?.width || 400,
                boxH: rect?.height || 400,
            };
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            return;
        }

        if (zoom <= 100) return;
        setDragging(true);
        dragOrigin.current = {
            mode: 'pan',
            x: e.clientX,
            y: e.clientY,
            startX: pan.x,
            startY: pan.y,
            boxW: 1,
            boxH: 1,
        };
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!dragging || !dragOrigin.current) return;
        const origin = dragOrigin.current;
        const dx = e.clientX - origin.x;
        const dy = e.clientY - origin.y;

        if (origin.mode === 'subject') {
            const nextX = Math.max(-50, Math.min(50, Math.round(origin.startX + (dx / origin.boxW) * 100)));
            const nextY = Math.max(-50, Math.min(50, Math.round(origin.startY + (dy / origin.boxH) * 100)));
            onMoveSubject(nextX, nextY);
            return;
        }

        setPan({
            x: origin.startX + dx,
            y: origin.startY + dy,
        });
    };

    const handlePointerUp = () => {
        setDragging(false);
        dragOrigin.current = null;
    };

    const showOriginal = peekingOriginal || viewMode === 'original' || !composedUrl;
    const displayUrl = showOriginal ? sourceUrl : composedUrl;

    return (
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <div
                onWheel={handleWheel}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={!showOriginal ? CHECKERBOARD_STYLE : undefined}
                className={`relative flex min-h-[480px] flex-1 select-none items-center justify-center overflow-hidden bg-surface-2 p-6 lg:min-h-[560px] ${
                    moveSubjectMode && viewMode === 'cutout' && composedUrl
                        ? dragging
                            ? 'cursor-grabbing'
                            : 'cursor-move'
                        : zoom > 100 && viewMode !== 'compare'
                          ? dragging
                              ? 'cursor-grabbing'
                              : 'cursor-grab'
                          : ''
                }`}
            >
                {viewMode === 'compare' && composedUrl && sourceUrl && !peekingOriginal ? (
                    <div className="flex w-full flex-col items-center gap-3">
                        <div className="relative inline-block overflow-hidden rounded-xl border border-line shadow-sm">
                            <img
                                src={composedUrl}
                                alt="After background removal"
                                className="block max-h-[460px] max-w-full object-contain"
                                draggable={false}
                            />
                            <img
                                src={sourceUrl}
                                alt="Before background removal"
                                className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                                style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
                                draggable={false}
                            />
                            <div
                                className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary shadow-sm"
                                style={{ left: `${comparePos}%` }}
                            />
                            <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md bg-ink/75 px-2 py-0.5 text-2xs font-semibold text-surface">
                                Before
                            </span>
                            <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-md bg-primary/90 px-2 py-0.5 text-2xs font-semibold text-primary-foreground">
                                After
                            </span>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={100}
                            value={comparePos}
                            onChange={(e) => setComparePos(parseInt(e.target.value, 10))}
                            aria-label="Before and after comparison slider"
                            className="w-64 accent-primary"
                        />
                    </div>
                ) : (
                    displayUrl && (
                        <img
                            ref={imgRef}
                            src={displayUrl}
                            alt={showOriginal ? 'Original image' : 'Background removed cutout'}
                            draggable={false}
                            style={{
                                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom / 100})`,
                                transition: dragging ? 'none' : 'transform 140ms ease-out',
                            }}
                            className="max-h-[480px] max-w-full rounded-lg object-contain"
                        />
                    )
                )}

                {peekingOriginal && (
                    <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-ink/80 px-3 py-1 text-2xs font-semibold text-surface backdrop-blur-xs">
                        Showing Original
                    </span>
                )}

                {isProcessing && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-surface/85 px-6 text-center backdrop-blur-xs">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-xs font-semibold text-ink">{progressText || 'Removing background...'}</p>
                        <div className="h-1.5 w-56 overflow-hidden rounded-full bg-surface-3">
                            <div
                                className="h-full rounded-full bg-primary transition-[width] duration-200"
                                style={{ width: `${Math.max(10, progressPercent)}%` }}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={onCancel}
                            className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-2xs font-semibold text-muted shadow-2xs transition-colors hover:bg-surface-2 hover:text-ink"
                        >
                            <X className="h-3 w-3" />
                            Cancel
                        </button>
                    </div>
                )}

                {/* Floating Bottom Zoom & Peek Pill */}
                <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onWheel={(e) => e.stopPropagation()}
                    className="absolute bottom-3.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-surface/95 px-2 py-1.5 shadow-md backdrop-blur-md"
                >
                    <button
                        type="button"
                        onClick={() => adjustZoom(-25)}
                        aria-label="Zoom out"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                    >
                        <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[44px] text-center text-2xs font-bold tabular-nums text-ink">{zoom}%</span>
                    <button
                        type="button"
                        onClick={() => adjustZoom(25)}
                        aria-label="Zoom in"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                    >
                        <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={resetView}
                        aria-label="Fit to canvas"
                        title="Reset Zoom & Pan"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                    >
                        {zoom === 100 ? <Maximize2 className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
                    </button>
                    {composedUrl && (
                        <>
                            <div className="mx-1 h-4 w-px bg-line" />
                            <button
                                type="button"
                                onClick={() => setMoveSubjectMode((active) => !active)}
                                aria-label="Toggle move subject mode"
                                title="Drag to reposition cutout on backdrop"
                                className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-2xs font-semibold transition-colors ${
                                    moveSubjectMode
                                        ? 'bg-primary text-primary-foreground'
                                        : 'text-muted hover:bg-surface-2 hover:text-ink'
                                }`}
                            >
                                <Move className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Move Subject</span>
                            </button>
                            <button
                                type="button"
                                onPointerDown={(e) => {
                                    e.stopPropagation();
                                    setPeekingOriginal(true);
                                }}
                                onPointerUp={() => setPeekingOriginal(false)}
                                onPointerCancel={() => setPeekingOriginal(false)}
                                onPointerLeave={() => setPeekingOriginal(false)}
                                aria-label="Hold to peek original image"
                                title="Hold (or Spacebar) to peek original"
                                className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-2xs font-semibold transition-colors ${
                                    peekingOriginal
                                        ? 'bg-primary text-primary-foreground'
                                        : 'text-muted hover:bg-surface-2 hover:text-ink'
                                }`}
                            >
                                <Eye className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Hold Original</span>
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Batch Queue Strip (shown when 2+ images are loaded) */}
            {items.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto border-t border-line bg-surface px-3 py-2.5">
                    {items.map((item) => {
                        const isActive = item.id === activeItem.id;
                        return (
                            <div
                                key={item.id}
                                className={`group relative flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs transition-colors ${
                                    isActive
                                        ? 'border-primary bg-primary-soft/60 text-primary-ink'
                                        : 'border-line bg-surface-2/60 text-muted hover:text-ink'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => onSelectItem(item.id)}
                                    className="flex cursor-pointer items-center gap-1.5 text-left"
                                >
                                    {item.status === 'processing' || item.status === 'queued' ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                                    ) : item.status === 'done' ? (
                                        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                                    ) : (
                                        <XCircle className="h-3.5 w-3.5 text-danger" />
                                    )}
                                    <span className="max-w-[110px] truncate text-2xs font-semibold">{item.name}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onRemoveItem(item.id)}
                                    aria-label={`Remove ${item.name}`}
                                    className="cursor-pointer rounded p-0.5 text-faint hover:bg-danger-soft hover:text-danger"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
