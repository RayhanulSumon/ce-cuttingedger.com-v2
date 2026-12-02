import React, { useRef } from 'react';
import { Crosshair, Upload } from 'lucide-react';
import { Pin } from './types';

interface PinPlacementCanvasProps {
    modelPreviewUrl: string;
    pins: Pin[];
    activePinIndex: number;
    onSelectPin: (index: number) => void;
    onPinMove: (left: number, top: number) => void;
    onModelFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function PinPlacementCanvas({
    modelPreviewUrl,
    pins,
    activePinIndex,
    onSelectPin,
    onPinMove,
    onModelFileChange,
}: PinPlacementCanvasProps) {
    const previewBoxRef = useRef<HTMLDivElement | null>(null);

    const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!previewBoxRef.current) return;
        const rect = previewBoxRef.current.getBoundingClientRect();
        const clickX = ((e.clientX - rect.left) / rect.width) * 100;
        const clickY = ((e.clientY - rect.top) / rect.height) * 100;

        const clampedLeft = Math.max(18, Math.min(96, Number(clickX.toFixed(1))));
        const clampedTop = Math.max(4, Math.min(96, Number(clickY.toFixed(1))));

        onPinMove(clampedLeft, clampedTop);
    };

    return (
        <div className="space-y-2 lg:col-span-5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                <Crosshair className="h-3.5 w-3.5 text-primary" />
                Tap photo to move Pin #{activePinIndex + 1}
            </span>

            <div
                ref={previewBoxRef}
                onClick={handlePreviewClick}
                aria-label="Model pin placement canvas"
                className="relative mx-auto aspect-[9/16] w-full max-w-[215px] cursor-crosshair select-none overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-surface-2 to-surface-3"
            >
                {modelPreviewUrl ? (
                    <img
                        src={modelPreviewUrl}
                        alt="Model Pin Placement Preview"
                        className="pointer-events-none h-full w-full object-contain object-bottom"
                    />
                ) : (
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex h-full flex-col items-center justify-center gap-2.5 p-4 text-center"
                    >
                        <p className="text-2xs font-medium leading-relaxed text-muted">
                            Upload a 9:16 transparent PNG/WebP model photo.
                        </p>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload Model Photo</span>
                            <input
                                key="tryon-model-file-step2"
                                type="file"
                                accept="image/png,image/webp,.png,.webp"
                                onChange={onModelFileChange}
                                className="sr-only"
                            />
                        </label>
                    </div>
                )}

                {pins.map((pin, idx) => {
                    const isActivePin = activePinIndex === idx;
                    return (
                        <div
                            key={idx}
                            style={{ top: `${pin.top}%`, width: `${pin.left}%` }}
                            className="pointer-events-none absolute left-0 z-10 flex -translate-y-1/2 items-center"
                        >
                            <button
                                type="button"
                                aria-label={`Select Pin ${idx + 1}`}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectPin(idx);
                                }}
                                className={`pointer-events-auto ml-1 grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full text-2xs font-bold shadow-md ring-2 ring-surface transition-transform ${
                                    isActivePin
                                        ? 'scale-110 bg-primary text-primary-foreground'
                                        : 'bg-ink text-surface'
                                }`}
                            >
                                {idx + 1}
                            </button>
                            <span
                                aria-hidden="true"
                                className={`h-[1.5px] min-w-0 flex-1 ${
                                    isActivePin ? 'bg-primary' : 'bg-ink/60'
                                }`}
                            />
                            <svg
                                aria-hidden="true"
                                width="7"
                                height="10"
                                viewBox="0 0 7 10"
                                className={`-ml-px shrink-0 ${
                                    isActivePin ? 'text-primary' : 'text-ink/70'
                                }`}
                            >
                                <path d="M0 0l7 5-7 5z" fill="currentColor" />
                            </svg>
                        </div>
                    );
                })}
            </div>

            <p className="text-center text-2xs text-subtle">
                Exact 9:16 live frame — arrow tip marks where the live pointer lands.
            </p>
        </div>
    );
}
