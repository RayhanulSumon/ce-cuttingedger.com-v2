import React, { useState } from 'react';
import { AlertCircle, Check, ImagePlus, Trash2 } from 'lucide-react';

interface FacePhotoUploadCardProps {
    inputRef: React.RefObject<HTMLInputElement | null>;
    customModelFile: File | null;
    customModelPreview: string | null;
    errorMessage: string | null;
    onSelectFile: (file: File | null) => void;
    onRemoveFile: () => void;
}

export function FacePhotoUploadCard({
    inputRef,
    customModelFile,
    customModelPreview,
    errorMessage,
    onSelectFile,
    onRemoveFile,
}: FacePhotoUploadCardProps) {
    const [isFaceDragging, setIsFaceDragging] = useState(false);

    return (
        <div
            onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsFaceDragging(true);
            }}
            onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsFaceDragging(false);
            }}
            onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsFaceDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) {
                    onSelectFile(file);
                }
            }}
            className={`mt-2.5 flex flex-col gap-2.5 rounded-xl border p-2.5 transition-all sm:flex-row sm:items-center sm:justify-between ${
                isFaceDragging
                    ? 'scale-[1.01] border-primary bg-primary/[0.06] ring-2 ring-primary/25'
                    : errorMessage
                      ? 'border-danger/60 bg-danger/[0.04] ring-2 ring-danger/25'
                      : 'border-ink/10 bg-surface-2/40'
            }`}
        >
            <div className="flex items-center gap-3">
                <div
                    className={`group relative h-14 w-12 shrink-0 overflow-hidden rounded-xl border transition-all ${
                        isFaceDragging
                            ? 'scale-105 border-2 border-primary bg-primary/20 shadow-md'
                            : errorMessage
                              ? 'border-2 border-danger bg-danger/10'
                              : customModelFile
                                ? 'border-primary/50 bg-primary/[0.04] shadow-xs'
                                : 'border-2 border-dashed border-ink/20 bg-surface hover:border-primary/50'
                    }`}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                        onChange={(e) => onSelectFile(e.target.files?.[0] ?? null)}
                        className="hidden"
                    />

                    {customModelFile && customModelPreview ? (
                        <>
                            <img
                                src={customModelPreview}
                                alt="Model face reference"
                                className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                                <button
                                    type="button"
                                    onClick={() => inputRef.current?.click()}
                                    aria-label="Replace face photo"
                                    title="Replace photo"
                                    className="grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-white/95 text-ink shadow hover:bg-white"
                                >
                                    <ImagePlus size={12} />
                                </button>
                                <button
                                    type="button"
                                    onClick={onRemoveFile}
                                    aria-label="Remove face photo"
                                    title="Remove photo"
                                    className="grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-danger text-white shadow hover:bg-danger/90"
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>
                            <span className="absolute bottom-1 right-1 grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground shadow-xs">
                                <Check size={9} strokeWidth={3} />
                            </span>
                        </>
                    ) : (
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 p-1 text-center transition-colors hover:bg-primary/5"
                        >
                            <div
                                className={`grid h-7 w-7 place-items-center rounded-lg transition-transform group-hover:scale-105 ${
                                    errorMessage
                                        ? 'bg-danger/20 text-danger'
                                        : 'bg-primary/10 text-primary'
                                }`}
                            >
                                <ImagePlus size={14} />
                            </div>
                            <span
                                className={`text-[10px] font-bold leading-tight ${
                                    errorMessage ? 'text-danger' : 'text-ink'
                                }`}
                            >
                                {isFaceDragging ? 'Drop' : 'Face Photo'}
                            </span>
                        </button>
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-ink">
                            {customModelFile ? customModelFile.name : 'Model Face & Likeness Photo'}
                        </span>
                        {customModelFile && (
                            <span className="text-2xs font-medium text-subtle">
                                ({(customModelFile.size / (1024 * 1024)).toFixed(1)} MB)
                            </span>
                        )}
                        <span className="text-xs font-bold text-danger">*</span>
                        {customModelFile ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-2xs font-bold text-emerald-700">
                                <Check size={10} strokeWidth={3} />
                                Face Identity Ready
                            </span>
                        ) : (
                            <span className="rounded-full bg-danger/10 px-2 py-0.5 text-2xs font-bold text-danger">
                                Required
                            </span>
                        )}
                    </div>
                    <p className="mt-0.5 text-2xs leading-normal text-subtle">
                        {customModelFile
                            ? 'Facial likeness will be replicated across all selected poses — default traits match this photo unless customized below.'
                            : 'Upload a clear portrait or headshot for facial likeness (Max 25MB • JPG, PNG, WEBP).'}
                    </p>
                    {errorMessage && (
                        <p className="mt-1 flex items-center gap-1 text-2xs font-bold text-danger">
                            <AlertCircle size={12} className="shrink-0" />
                            <span>{errorMessage}</span>
                        </p>
                    )}
                </div>
            </div>

            {customModelFile ? (
                <div className="flex shrink-0 items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-ink/15 bg-surface px-2.5 py-1.5 text-xs font-bold text-ink transition-colors hover:border-primary/40 hover:text-primary"
                    >
                        <ImagePlus size={12} />
                        <span>Replace</span>
                    </button>
                    <button
                        type="button"
                        onClick={onRemoveFile}
                        title="Remove face photo"
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-danger/25 bg-danger/5 px-2.5 py-1.5 text-xs font-bold text-danger transition-colors hover:bg-danger hover:text-white"
                    >
                        <Trash2 size={12} />
                        <span>Remove</span>
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                        errorMessage
                            ? 'border-danger bg-danger text-white shadow-xs hover:bg-danger/90'
                            : 'border-primary/30 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground'
                    }`}
                >
                    <ImagePlus size={13} />
                    <span>Upload Face Photo *</span>
                </button>
            )}
        </div>
    );
}
