import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { TwinFormBasicTab } from './TwinFormBasicTab';
import { TwinFormPosesTab } from './TwinFormPosesTab';
import type {
    AdminAiFashionModelItem,
    TwinFormMediaState,
    TwinFormValues,
    TwinModalTab,
    TwinPosePreset,
} from './types';

interface TwinFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    modalTab: TwinModalTab;
    onModalTabChange: (tab: TwinModalTab) => void;
    editingTwin: AdminAiFashionModelItem | null;
    isSaving: boolean;
    formErrors: Record<string, string>;
    values: TwinFormValues;
    media: TwinFormMediaState;
    onFieldChange: <K extends keyof TwinFormValues>(key: K, value: TwinFormValues[K]) => void;
    onUpcomingToggle: (checked: boolean) => void;
    onModelFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSourceZipChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemoveSourceZip: () => void;
    onPoseFieldChange: (idx: number, field: keyof TwinPosePreset, val: string) => void;
    onPoseFileChange: (idx: number, e: React.ChangeEvent<HTMLInputElement>) => void;
    onSubmit: (e: React.FormEvent) => void;
}

export function TwinFormDialog({
    open,
    onOpenChange,
    modalTab,
    onModalTabChange,
    editingTwin,
    isSaving,
    formErrors,
    values,
    media,
    onFieldChange,
    onUpcomingToggle,
    onModelFileChange,
    onSourceZipChange,
    onRemoveSourceZip,
    onPoseFieldChange,
    onPoseFileChange,
    onSubmit,
}: TwinFormDialogProps) {
    const showingBasicTab = values.isUpcomingModel || modalTab === 'basic';
    const bannerErrors = Object.entries(formErrors)
        .filter(([key, msg]) => {
            if (!msg) return false;
            if (showingBasicTab && (key === 'model_image' || key === 'source_zip')) return false;
            if (!showingBasicTab && key.startsWith('pose_images.')) return false;
            return true;
        })
        .map(([, msg]) => msg);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {editingTwin ? `Edit ${editingTwin.name}` : 'Add AI fashion model Model'}
                    </DialogTitle>
                    <DialogDescription>
                        Images are automatically optimized for instant catalog display.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} noValidate className="space-y-4 pt-1 text-xs">
                    {bannerErrors.length > 0 && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                            <div className="space-y-0.5">
                                {bannerErrors.map((msg, idx) => (
                                    <p key={idx} className="font-medium">
                                        {msg}
                                    </p>
                                ))}
                            </div>
                        </div>
                    )}

                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-2 p-3.5 transition-colors hover:border-primary/40">
                        <input
                            type="checkbox"
                            checked={values.isUpcomingModel}
                            onChange={(e) => onUpcomingToggle(e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded border-line-strong text-primary accent-[var(--color-primary)]"
                        />
                        <div className="space-y-0.5">
                            <span className="block text-sm font-semibold text-ink">
                                Upcoming Preview (Quick Upload)
                            </span>
                            <span className="block text-xs text-subtle">
                                {values.isUpcomingModel
                                    ? 'Only Model Name, Look #, and Preview Image are required.'
                                    : 'Check this to upload a quick preview card without pricing or pose settings.'}
                            </span>
                        </div>
                    </label>

                    {!values.isUpcomingModel && (
                        <div className="flex items-center gap-1.5 rounded-xl bg-surface-2 p-1">
                            <button
                                type="button"
                                onClick={() => onModalTabChange('basic')}
                                className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                                    modalTab === 'basic'
                                        ? 'bg-surface text-ink shadow-xs'
                                        : 'text-muted hover:text-ink'
                                }`}
                            >
                                1. Basic Info &amp; Image
                            </button>
                            <button
                                type="button"
                                onClick={() => onModalTabChange('poses')}
                                className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                                    modalTab === 'poses'
                                        ? 'bg-surface text-ink shadow-xs'
                                        : 'text-muted hover:text-ink'
                                }`}
                            >
                                2. 6 Poses &amp; Advanced
                            </button>
                        </div>
                    )}

                    {showingBasicTab ? (
                        <TwinFormBasicTab
                            values={values}
                            media={media}
                            editingTwin={editingTwin}
                            formErrors={formErrors}
                            onFieldChange={onFieldChange}
                            onModelFileChange={onModelFileChange}
                            onSourceZipChange={onSourceZipChange}
                            onRemoveSourceZip={onRemoveSourceZip}
                        />
                    ) : (
                        <TwinFormPosesTab
                            values={values}
                            media={media}
                            formErrors={formErrors}
                            onFieldChange={onFieldChange}
                            onPoseFieldChange={onPoseFieldChange}
                            onPoseFileChange={onPoseFileChange}
                        />
                    )}

                    <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-3">
                        <div>
                            {!values.isUpcomingModel && modalTab === 'basic' && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => onModalTabChange('poses')}
                                    className="min-h-10 sm:min-h-9 cursor-pointer text-xs"
                                >
                                    Edit 6 Poses &amp; Advanced
                                </Button>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => onOpenChange(false)}
                                className="min-h-10 sm:min-h-9 cursor-pointer text-xs text-muted hover:bg-surface-2 hover:text-ink"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSaving}
                                className="min-h-10 sm:min-h-9 cursor-pointer bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                            >
                                {isSaving
                                    ? 'Saving...'
                                    : values.isUpcomingModel
                                      ? 'Save Preview'
                                      : 'Save Model'}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
