import React, { useEffect, useMemo } from 'react';
import { Trash2, X } from 'lucide-react';
import { CREDITS_PER_POSE } from './constants';

interface PosePreviewModalProps {
    pose: string | null;
    files: File[];
    onClose: () => void;
    onRemoveIndex: (index: number) => void;
}

export function PosePreviewModal({
    pose,
    files,
    onClose,
    onRemoveIndex,
}: PosePreviewModalProps) {
    const thumbnails = useMemo(
        () => files.map((f) => (f.type.startsWith('image/') ? URL.createObjectURL(f) : null)),
        [files]
    );

    useEffect(() => {
        return () => {
            thumbnails.forEach((url) => {
                if (url) URL.revokeObjectURL(url);
            });
        };
    }, [thumbnails]);

    if (!pose) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-[600] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                    <div>
                        <span className="text-2xs font-bold uppercase tracking-wider text-primary">
                            Pose Reference Photos
                        </span>
                        <h3 className="text-base font-bold text-ink">
                            {pose} ({files.length} {files.length === 1 ? 'Photo' : 'Photos'} ·{' '}
                            {Math.max(1, files.length) * CREDITS_PER_POSE} Credits)
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close pose preview"
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                    {files.length > 0 ? (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {files.map((f, idx) => {
                                const thumb = thumbnails[idx];
                                return (
                                    <div
                                        key={`${f.name}-${idx}`}
                                        className="overflow-hidden rounded-2xl border border-line bg-surface-2"
                                    >
                                        <div className="relative aspect-[3/4] w-full bg-surface">
                                            {thumb ? (
                                                <img
                                                    src={thumb}
                                                    alt={`${pose} #${idx + 1}`}
                                                    className="h-full w-full object-cover object-top"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-xs text-subtle">
                                                    {f.name}
                                                </div>
                                            )}
                                            <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-bold text-white">
                                                #{idx + 1}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-2 px-2.5 py-2 text-2xs">
                                            <span className="truncate font-semibold text-ink">
                                                {f.name}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => onRemoveIndex(idx)}
                                                aria-label={`Remove ${f.name}`}
                                                title="Remove photo"
                                                className="shrink-0 cursor-pointer text-danger hover:text-danger-hover"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="py-8 text-center text-xs text-subtle">
                            No reference photos attached to this pose yet.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
