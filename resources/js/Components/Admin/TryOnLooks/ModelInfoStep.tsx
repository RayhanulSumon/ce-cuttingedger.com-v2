import React from 'react';
import { Upload } from 'lucide-react';
import { StudioImageValidationResult } from '@/lib/studioImageValidation';
import { INPUT_CLASS, LABEL_CLASS } from './helpers';
import { ImageValidationBadge } from './ImageValidationBadge';
import { AdminTryOnLookItem } from './types';

interface ModelInfoStepProps {
    editingLook: AdminTryOnLookItem | null;
    modelName: string;
    onModelNameChange: (value: string) => void;
    modelPreviewUrl: string;
    modelImageFile: File | null;
    modelImageMeta: StudioImageValidationResult | null;
    modelImageError?: string;
    onModelFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    isFeaturedOnHome: boolean;
    onFeaturedChange: (checked: boolean) => void;
    sortOrder: number;
    onSortOrderChange: (value: number) => void;
}

export function ModelInfoStep({
    editingLook,
    modelName,
    onModelNameChange,
    modelPreviewUrl,
    modelImageFile,
    modelImageMeta,
    modelImageError,
    onModelFileChange,
    isFeaturedOnHome,
    onFeaturedChange,
    sortOrder,
    onSortOrderChange,
}: ModelInfoStepProps) {
    return (
        <div className="space-y-4">
            <div>
                <label className={LABEL_CLASS}>Model Name *</label>
                <input
                    type="text"
                    value={modelName}
                    onChange={(e) => onModelNameChange(e.target.value)}
                    placeholder="e.g. John"
                    className={INPUT_CLASS}
                />
            </div>

            <div className="flex flex-col items-start gap-4 rounded-xl border border-line bg-surface-2 p-3.5 sm:flex-row sm:items-center">
                <div className="aspect-[9/16] w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-surface-2">
                    {modelPreviewUrl ? (
                        <img
                            src={modelPreviewUrl}
                            alt={modelName || 'Model preview'}
                            className="h-full w-full object-contain object-bottom"
                        />
                    ) : (
                        <div className="grid h-full place-items-center p-2 text-center text-2xs text-subtle">
                            No Image
                        </div>
                    )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                    <div>
                        <label className="block text-xs font-bold text-ink">
                            Full-Body Model Photo {editingLook ? '' : '*'}
                        </label>
                        <p className="mt-0.5 text-2xs text-subtle">
                            Transparent PNG/WebP · 9:16 portrait (1080×1920 px)
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">
                            <Upload className="h-3.5 w-3.5" />
                            <span>
                                {modelPreviewUrl ? 'Change Model Image' : 'Upload Model Image'}
                            </span>
                            <input
                                key="tryon-model-file"
                                type="file"
                                accept="image/png,image/webp,.png,.webp"
                                onChange={onModelFileChange}
                                className="sr-only"
                            />
                        </label>
                        <span className="max-w-[200px] truncate text-xs text-muted">
                            {modelImageFile
                                ? modelImageFile.name
                                : editingLook
                                  ? 'Current image saved'
                                  : 'No file selected'}
                        </span>
                    </div>

                    <ImageValidationBadge meta={modelImageMeta} />

                    {modelImageError && (
                        <p className="text-2xs font-semibold text-danger">{modelImageError}</p>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                    <input
                        type="checkbox"
                        checked={isFeaturedOnHome}
                        onChange={(e) => onFeaturedChange(e.target.checked)}
                        className="h-4 w-4 rounded border-line-strong accent-[var(--color-primary)]"
                    />
                    Show on Homepage Runway
                </label>
                <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-ink-2">Order</label>
                    <input
                        type="number"
                        value={sortOrder}
                        onChange={(e) => onSortOrderChange(Number(e.target.value))}
                        className="w-20 rounded-xl border border-line bg-surface px-3 py-1.5 text-sm text-ink focus:border-ring focus:outline-none"
                    />
                </div>
            </div>
        </div>
    );
}
