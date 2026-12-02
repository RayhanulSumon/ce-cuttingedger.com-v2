import React from 'react';
import { AlertTriangle, CheckCircle2, Upload } from 'lucide-react';
import { TwinSpriteCrop } from '@/Components/Landing/AiFashionModels/TwinSpriteCrop';
import { INPUT_CLASS, LABEL_CLASS } from './constants';
import { TwinSourceZipField } from './TwinSourceZipField';
import type { AdminAiFashionModelItem, TwinFormMediaState, TwinFormValues } from './types';

interface TwinFormBasicTabProps {
    values: TwinFormValues;
    media: TwinFormMediaState;
    editingTwin: AdminAiFashionModelItem | null;
    formErrors: Record<string, string>;
    onFieldChange: <K extends keyof TwinFormValues>(key: K, value: TwinFormValues[K]) => void;
    onModelFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSourceZipChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemoveSourceZip: () => void;
}

export function TwinFormBasicTab({
    values,
    media,
    editingTwin,
    formErrors,
    onFieldChange,
    onModelFileChange,
    onSourceZipChange,
    onRemoveSourceZip,
}: TwinFormBasicTabProps) {
    const { isUpcomingModel } = values;
    const {
        modelImageFile,
        modelImagePreviewUrl,
        modelImageMeta,
        sourceZipFile,
        removeSourceZip,
    } = media;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                    <label className={LABEL_CLASS}>Model Name *</label>
                    <input
                        type="text"
                        required
                        value={values.name}
                        onChange={(e) => onFieldChange('name', e.target.value)}
                        placeholder={isUpcomingModel ? 'e.g. Upcoming Model' : 'e.g. Laura'}
                        className={INPUT_CLASS}
                    />
                </div>
                <div>
                    <label className={LABEL_CLASS}>Look Number *</label>
                    <input
                        type="number"
                        required
                        min={1}
                        value={values.lookNumber}
                        onChange={(e) => onFieldChange('lookNumber', Number(e.target.value))}
                        className={INPUT_CLASS}
                    />
                </div>
            </div>

            {!isUpcomingModel && (
                <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                            <label className={LABEL_CLASS}>Category *</label>
                            <input
                                type="text"
                                list="ai-fashion-model-categories"
                                required
                                value={values.archetype}
                                onChange={(e) => onFieldChange('archetype', e.target.value)}
                                placeholder="Female or Male"
                                className={INPUT_CLASS}
                            />
                            <datalist id="ai-fashion-model-categories">
                                <option value="Female" />
                                <option value="Male" />
                            </datalist>
                        </div>
                        <div>
                            <label className={LABEL_CLASS}>Preset Price *</label>
                            <input
                                type="text"
                                required
                                value={values.presetPrice}
                                onChange={(e) => onFieldChange('presetPrice', e.target.value)}
                                className={INPUT_CLASS}
                            />
                        </div>
                        <div>
                            <label className={LABEL_CLASS}>Lifetime Price *</label>
                            <input
                                type="text"
                                required
                                value={values.lifetimePrice}
                                onChange={(e) => onFieldChange('lifetimePrice', e.target.value)}
                                className={INPUT_CLASS}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={LABEL_CLASS}>Short Description *</label>
                        <textarea
                            rows={2}
                            required
                            value={values.description}
                            onChange={(e) => onFieldChange('description', e.target.value)}
                            placeholder="Describe garments, lighting calibration, and style..."
                            className={INPUT_CLASS}
                        />
                    </div>
                </>
            )}

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-xl border border-line bg-surface-2 p-3.5">
                {(modelImagePreviewUrl || editingTwin) && (
                    <div className="h-24 w-18 shrink-0 overflow-hidden rounded-lg border border-line bg-surface-2">
                        {modelImagePreviewUrl ? (
                            <img
                                src={modelImagePreviewUrl}
                                alt={values.name || 'Model preview'}
                                className="h-full w-full object-contain"
                            />
                        ) : editingTwin ? (
                            <TwinSpriteCrop
                                twin={editingTwin}
                                className="h-full w-full object-contain"
                            />
                        ) : null}
                    </div>
                )}
                <div className="min-w-0 flex-1 space-y-2">
                    <div>
                        <label className="block text-xs font-bold text-ink">Model Image</label>
                        <p className="mt-0.5 text-2xs text-subtle">
                            Transparent PNG/WebP · 9:16 portrait (1080×1920 px)
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">
                            <Upload className="h-3.5 w-3.5" />
                            <span>
                                {modelImagePreviewUrl || editingTwin
                                    ? 'Change Model Image'
                                    : 'Upload Model Image'}
                            </span>
                            <input
                                key="twin-model-file"
                                type="file"
                                accept="image/png,image/webp,.png,.webp"
                                onChange={onModelFileChange}
                                className="sr-only"
                            />
                        </label>
                        <span className="max-w-[200px] truncate text-xs text-muted">
                            {modelImageFile
                                ? modelImageFile.name
                                : editingTwin
                                  ? 'Current image saved'
                                  : 'No file selected'}
                        </span>
                    </div>

                    {modelImageMeta?.valid && (
                        <p
                            className={`flex items-center gap-1.5 text-2xs font-medium ${
                                modelImageMeta.warning ? 'text-warning' : 'text-success'
                            }`}
                        >
                            {modelImageMeta.warning ? (
                                <>
                                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                    <span>
                                        {modelImageMeta.width}×{modelImageMeta.height} px ·{' '}
                                        {modelImageMeta.warning}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                    <span>
                                        {modelImageMeta.width}×{modelImageMeta.height} px ·
                                        Transparent
                                    </span>
                                </>
                            )}
                        </p>
                    )}

                    {formErrors.model_image && (
                        <p className="text-2xs font-semibold text-danger">
                            {formErrors.model_image}
                        </p>
                    )}
                </div>
            </div>

            {!isUpcomingModel && (
                <TwinSourceZipField
                    editingTwin={editingTwin}
                    sourceZipFile={sourceZipFile}
                    removeSourceZip={removeSourceZip}
                    error={formErrors.source_zip}
                    onSourceZipChange={onSourceZipChange}
                    onRemoveSourceZip={onRemoveSourceZip}
                />
            )}

            {!isUpcomingModel ? (
                <div className="flex flex-wrap items-center gap-6 rounded-xl border border-line bg-surface px-4 py-3">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                        <input
                            type="checkbox"
                            checked={values.isFeaturedOnHome}
                            onChange={(e) => onFieldChange('isFeaturedOnHome', e.target.checked)}
                            className="h-4 w-4 rounded border-line-strong accent-[var(--color-primary)]"
                        />
                        Show on Homepage
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-danger">
                        <input
                            type="checkbox"
                            checked={values.isCopyrightSold}
                            onChange={(e) => onFieldChange('isCopyrightSold', e.target.checked)}
                            className="h-4 w-4 rounded border-line-strong accent-danger"
                        />
                        Copyright Sold Out
                    </label>
                </div>
            ) : (
                <div className="max-w-[180px]">
                    <label className={LABEL_CLASS}>Sort Order</label>
                    <input
                        type="number"
                        value={values.sortOrder}
                        onChange={(e) => onFieldChange('sortOrder', Number(e.target.value))}
                        className={INPUT_CLASS}
                    />
                </div>
            )}
        </div>
    );
}
