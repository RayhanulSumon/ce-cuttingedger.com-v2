import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Eye, ImagePlus, Trash2, X } from 'lucide-react';
import { TwinSpriteCrop } from '@/Components/Landing/AiFashionModels/TwinSpriteCrop';
import { getShortPoseName } from '@/Components/Landing/AiFashionModels/TwinPoseStage';
import { CREDITS_PER_POSE, POSE_METADATA } from './constants';
import { PoseDemoPopover } from './PoseDemoPopover';
import type { PoseCardProps } from './types';

export function PoseCard({
    pose,
    isSelected,
    isExtraPose,
    isReferenceRequired,
    demoTwin,
    files = [],
    errorMessage,
    index,
    totalCount,
    onToggle,
    onSelectFiles,
    onOpenPreview,
}: PoseCardProps) {
    const meta = POSE_METADATA[pose] ?? POSE_METADATA['Front'];
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const matchedStudioPose = useMemo(() => {
        if (isReferenceRequired || !isSelected || !demoTwin?.poses) {
            return null;
        }
        return demoTwin.poses.find((p) => getShortPoseName(p.id) === pose) ?? null;
    }, [isReferenceRequired, isSelected, demoTwin, pose]);

    const previewUrls = useMemo(() => {
        return files
            .filter((f) => f.type.startsWith('image/'))
            .map((f) => URL.createObjectURL(f));
    }, [files]);

    useEffect(() => {
        return () => {
            previewUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [previewUrls]);

    const primaryPreviewUrl = previewUrls[0] ?? null;

    const appendFiles = (incoming: File[]) => {
        if (incoming.length === 0) return;
        const merged = [...files];
        incoming.forEach((nextFile) => {
            const exists = merged.some(
                (f) => f.name === nextFile.name && f.size === nextFile.size
            );
            if (!exists) {
                merged.push(nextFile);
            }
        });
        onSelectFiles(merged);
    };

    const isFirst = index === 0;
    const isLast = index >= totalCount - 2;

    const popoverPosition = isFirst
        ? 'left-0 translate-x-0'
        : isLast
          ? 'right-0 left-auto translate-x-0'
          : 'left-1/2 -translate-x-1/2';

    const arrowPosition = isFirst
        ? 'left-8 -translate-x-1/2'
        : isLast
          ? 'right-8 translate-x-1/2'
          : 'left-1/2 -translate-x-1/2';

    return (
        <div
            onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(true);
            }}
            onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(false);
            }}
            onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(false);
                const dropped = Array.from(e.dataTransfer.files ?? []);
                if (dropped.length > 0) {
                    appendFiles(dropped);
                }
            }}
            className={`relative flex flex-col rounded-xl border p-1.5 transition-all duration-150 ${
                errorMessage
                    ? 'border-danger bg-danger/[0.04]'
                    : isDragging
                      ? 'border-primary bg-primary/10 ring-2 ring-primary/25'
                      : isSelected
                        ? 'border-primary/60 bg-primary/[0.03] ring-1 ring-primary/20 shadow-xs'
                        : 'border-ink/12 bg-surface opacity-85 hover:border-ink/25 hover:opacity-100'
            }`}
        >
            <input
                ref={inputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                onChange={(e) => {
                    const selected = Array.from(e.target.files ?? []);
                    if (selected.length > 0) {
                        appendFiles(selected);
                    }
                    e.currentTarget.value = '';
                }}
                className="hidden"
            />

            <div className="flex items-center justify-between gap-1 px-0.5">
                <button
                    type="button"
                    onClick={onToggle}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left"
                    title={isSelected ? `Deselect ${pose}` : `Select ${pose} (+${CREDITS_PER_POSE} Cr)`}
                >
                    <span
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border transition-colors ${
                            isSelected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-ink/25 bg-surface'
                        }`}
                    >
                        {isSelected && <Check size={10} strokeWidth={3} />}
                    </span>
                    <span className="truncate text-xs font-bold text-ink">{pose}</span>
                </button>

                {isExtraPose && (
                    <button
                        type="button"
                        onClick={onToggle}
                        aria-label={`Remove ${pose}`}
                        title={`Remove ${pose}`}
                        className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-full text-subtle transition-colors hover:bg-danger/10 hover:text-danger"
                    >
                        <X size={12} />
                    </button>
                )}
            </div>

            <div
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inputRef.current?.click();
                    }
                }}
                title={
                    files.length > 0
                        ? `${files.length} reference photo(s) attached (Click to add more)`
                        : `Upload one or more reference photos for ${pose} (auto-selects pose)`
                }
                className={`group/upload relative mt-1.5 h-28 w-full cursor-pointer overflow-hidden rounded-lg transition-colors sm:h-32 ${
                    files.length > 0
                        ? 'bg-surface-2'
                        : 'bg-surface-2/60 hover:bg-primary/[0.06]'
                }`}
            >
                {primaryPreviewUrl ? (
                    <>
                        <img
                            src={primaryPreviewUrl}
                            alt={`${pose} reference`}
                            className="h-full w-full object-cover object-top"
                        />
                        <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/45 opacity-0 transition-opacity group-hover/upload:opacity-100">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenPreview();
                                }}
                                aria-label={`Preview ${pose} photos`}
                                title={`Preview all (${files.length})`}
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white text-ink shadow transition-transform hover:scale-105"
                            >
                                <Eye size={13} />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    inputRef.current?.click();
                                }}
                                aria-label={`Add more ${pose} photos`}
                                title="Add more reference photos"
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white text-ink shadow transition-transform hover:scale-105"
                            >
                                <ImagePlus size={13} />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectFiles([]);
                                }}
                                aria-label={`Remove ${pose} photos`}
                                title="Clear all photos"
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-danger text-white shadow transition-transform hover:scale-105"
                            >
                                <Trash2 size={13} />
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onOpenPreview();
                            }}
                            className="absolute bottom-1.5 left-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md bg-ink/85 px-1.5 py-0.5 text-[8.5px] font-bold text-white backdrop-blur-xs shadow-xs hover:bg-primary"
                        >
                            <Eye size={9} />
                            <span>{files.length > 1 ? `${files.length} Photos` : '1 Photo'}</span>
                        </button>
                    </>
                ) : files.length > 0 ? (
                    <div className="flex h-full flex-col items-center justify-center p-2 text-center">
                        <Check size={16} className="text-emerald-600" />
                        <span className="mt-1 line-clamp-2 text-[10px] font-semibold text-ink">
                            {files.length} file(s)
                        </span>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelectFiles([]);
                            }}
                            className="mt-1 text-[9px] font-bold text-danger hover:underline"
                        >
                            Remove
                        </button>
                    </div>
                ) : matchedStudioPose && demoTwin ? (
                    <div
                        className="relative h-full w-full"
                        style={{ background: matchedStudioPose.backdrop }}
                    >
                        <TwinSpriteCrop
                            twin={demoTwin}
                            pose={matchedStudioPose}
                            className="h-full w-full object-contain"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover/upload:opacity-100">
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-ink shadow">
                                <ImagePlus size={11} />
                                Custom Ref
                            </span>
                        </div>
                        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-primary/90 px-1.5 py-0.5 text-[8.5px] font-bold text-white shadow-xs">
                            Studio Pose
                        </span>
                    </div>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center p-2 text-center">
                        <ImagePlus
                            size={16}
                            className="text-subtle transition-transform group-hover/upload:scale-110 group-hover/upload:text-primary"
                        />
                        <span className="mt-1.5 text-[11px] font-semibold text-ink">
                            {isDragging
                                ? 'Drop photo'
                                : isReferenceRequired
                                  ? isSelected
                                    ? 'Upload Ref *'
                                    : 'Add Ref Photo'
                                  : isSelected
                                    ? 'Studio Pose'
                                    : 'Add Ref Photo'}
                        </span>
                        <span
                            className={`text-[10px] ${
                                isReferenceRequired && isSelected
                                    ? 'font-semibold text-danger'
                                    : 'text-subtle'
                            }`}
                        >
                            {isReferenceRequired
                                ? isSelected
                                    ? 'Required'
                                    : 'Upload to select'
                                : isSelected
                                  ? '+ Add Ref (Opt)'
                                  : 'Optional'}
                        </span>
                    </div>
                )}
            </div>

            <div className="mt-1.5 flex items-center justify-between px-0.5">
                <div className="group/demo relative inline-flex items-center">
                    <span className="inline-flex cursor-help items-center gap-1 text-[10px] font-medium text-subtle transition-colors hover:text-primary">
                        <Eye size={11} />
                        <span>Demo</span>
                    </span>

                    <PoseDemoPopover
                        meta={meta}
                        popoverPosition={popoverPosition}
                        arrowPosition={arrowPosition}
                    />
                </div>

                <span
                    className={`text-[10px] font-bold tabular-nums ${
                        isSelected ? 'text-primary' : 'text-subtle'
                    }`}
                >
                    {Math.max(1, files.length) * CREDITS_PER_POSE} Cr
                </span>
            </div>

            {errorMessage && (
                <p className="mt-1 text-[10px] font-semibold leading-tight text-danger">
                    {errorMessage}
                </p>
            )}
        </div>
    );
}
