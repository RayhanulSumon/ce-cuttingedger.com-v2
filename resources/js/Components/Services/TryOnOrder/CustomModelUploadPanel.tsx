import React from 'react';
import { Check, ImagePlus, Images, Trash2 } from 'lucide-react';
import type { BuiltModelAsset } from './types';

interface CustomModelUploadPanelProps {
    inputRef: React.RefObject<HTMLInputElement | null>;
    myBuiltModels: BuiltModelAsset[];
    modelFile: File | null;
    modelPreview: string | null;
    modelImageUrl: string;
    errorMessage?: string;
    onModelFileChange: (file: File | null) => void;
    onModelImageUrlChange: (url: string) => void;
    onOpenGallery: () => void;
}

export function CustomModelUploadPanel({
    inputRef,
    myBuiltModels,
    modelFile,
    modelPreview,
    modelImageUrl,
    errorMessage,
    onModelFileChange,
    onModelImageUrlChange,
    onOpenGallery,
}: CustomModelUploadPanelProps) {
    return (
        <div className="mt-4">
            {myBuiltModels.length > 0 && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-2xs font-bold uppercase tracking-wider text-primary">
                            Your Built AI fashion models ({myBuiltModels.length})
                        </span>
                        <span className="text-2xs text-subtle">
                            Click any completed asset to use as model
                        </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                        {myBuiltModels.map((asset, idx) => {
                            const isPicked = !modelFile && modelImageUrl === asset.url;
                            return (
                                <button
                                    key={`${asset.url}-${idx}`}
                                    type="button"
                                    onClick={() => {
                                        onModelFileChange(null);
                                        onModelImageUrlChange(asset.url);
                                    }}
                                    className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                        isPicked
                                            ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                                            : 'border-ink/10 bg-surface hover:border-ink/35'
                                    }`}
                                >
                                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-2">
                                        <img
                                            src={asset.url}
                                            alt={asset.label}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        {isPicked && (
                                            <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                                <Check size={11} strokeWidth={3} />
                                            </span>
                                        )}
                                    </div>
                                    <div className="px-2 py-1.5">
                                        <p className="truncate text-[10px] font-bold text-ink">
                                            {asset.label}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <input
                ref={inputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                onChange={(e) => onModelFileChange(e.target.files?.[0] ?? null)}
                className="hidden"
            />

            {modelFile && modelPreview ? (
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-primary/[0.04] p-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                        <img
                            src={modelPreview}
                            alt="Uploaded client model"
                            className="h-16 w-14 shrink-0 rounded-xl border border-ink/10 object-cover"
                        />
                        <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-ink">{modelFile.name}</p>
                            <p className="mt-0.5 text-2xs text-subtle">
                                {(modelFile.size / (1024 * 1024)).toFixed(2)} MB • High-res model
                                photo attached
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="cursor-pointer rounded-full border border-ink/15 bg-surface px-3 py-1.5 text-2xs font-bold text-ink hover:border-primary hover:text-primary"
                        >
                            Replace
                        </button>
                        <button
                            type="button"
                            onClick={() => onModelFileChange(null)}
                            className="cursor-pointer rounded-full p-1.5 text-danger hover:bg-danger-soft"
                            aria-label="Remove model photo"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>
            ) : modelImageUrl ? (
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-primary/[0.04] p-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                        <img
                            src={modelImageUrl}
                            alt="Selected AI fashion model asset"
                            className="h-16 w-14 shrink-0 rounded-xl border border-ink/10 object-cover"
                        />
                        <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-ink">
                                AI fashion model Studio Asset
                            </p>
                            <p className="mt-0.5 text-2xs text-subtle">
                                Imported directly from your completed Asset Gallery
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="cursor-pointer rounded-full border border-ink/15 bg-surface px-3 py-1.5 text-2xs font-bold text-ink hover:border-primary hover:text-primary"
                        >
                            Replace
                        </button>
                        <button
                            type="button"
                            onClick={() => onModelImageUrlChange('')}
                            className="cursor-pointer rounded-full p-1.5 text-danger hover:bg-danger-soft"
                            aria-label="Remove studio asset"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-ink/20 bg-surface-2 px-4 py-3.5 text-left transition-colors hover:border-primary hover:bg-primary/5 sm:col-span-2"
                    >
                        <div className="flex items-center gap-3">
                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                                <ImagePlus size={18} />
                            </div>
                            <div>
                                <span className="block text-xs font-bold text-ink">
                                    Upload New Model Photo
                                </span>
                                <span className="block text-2xs text-subtle">
                                    JPG, PNG, WEBP, TIFF, PSD • Max 25MB
                                </span>
                            </div>
                        </div>
                        <span className="hidden shrink-0 rounded-full border border-ink/15 bg-surface px-3 py-1.5 text-2xs font-bold text-ink sm:inline-flex">
                            Choose File
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={onOpenGallery}
                        className="flex cursor-pointer items-center gap-3 rounded-2xl border border-ink/15 bg-surface px-4 py-3.5 text-left transition-colors hover:border-primary/50 hover:bg-primary/[0.04]"
                    >
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary">
                            <Images size={18} />
                        </div>
                        <div className="min-w-0">
                            <span className="block text-xs font-bold text-ink">
                                From Asset Gallery
                            </span>
                            <span className="block truncate text-2xs text-subtle">
                                {myBuiltModels.length > 0
                                    ? `${myBuiltModels.length} generated asset${myBuiltModels.length === 1 ? '' : 's'}`
                                    : 'AI fashion models & AI outputs'}
                            </span>
                        </div>
                    </button>
                </div>
            )}

            {errorMessage && (
                <p className="mt-2 text-xs font-semibold text-danger">{errorMessage}</p>
            )}
        </div>
    );
}
