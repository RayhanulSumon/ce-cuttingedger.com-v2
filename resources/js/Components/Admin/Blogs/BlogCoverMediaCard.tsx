import React from "react";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import {
    AlertCircle,
    CheckCircle2,
    ExternalLink,
    Image as ImageIcon,
    Loader2,
    Trash2,
    UploadCloud,
    X,
} from "lucide-react";

interface BlogCoverMediaCardProps {
    title: string;
    coverImage: string;
    error?: string;
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    imagePreviewError: boolean;
    onImagePreviewError: () => void;
    isUploading: boolean;
    uploadError: string | null;
    onClearUploadError: () => void;
    isDragging: boolean;
    uploadedFileName: string | null;
    onFileSelect: (file: File) => void;
    onRemoveImage: () => void;
    onDragOver: (e: React.DragEvent) => void;
    onDragLeave: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent) => void;
    onTriggerFilePicker: () => void;
}

export function BlogCoverMediaCard({
    title,
    coverImage,
    error,
    fileInputRef,
    imagePreviewError,
    onImagePreviewError,
    isUploading,
    uploadError,
    onClearUploadError,
    isDragging,
    uploadedFileName,
    onFileSelect,
    onRemoveImage,
    onDragOver,
    onDragLeave,
    onDrop,
    onTriggerFilePicker,
}: BlogCoverMediaCardProps) {
    const displayFileName = uploadedFileName || coverImage.split("/").pop();

    return (
        <div className="rounded-xl border border-line bg-surface p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-line">
                <span className="text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-primary-ink" />
                    COVER MEDIA &amp; BANNER
                </span>
                {coverImage && (
                    <Badge className="bg-success-soft text-success border border-success/25 text-2xs px-2 py-0.5">
                        ● ATTACHED
                    </Badge>
                )}
            </div>

            <div className="space-y-2">
                <label className="text-xs text-ink-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                        <UploadCloud className="w-3.5 h-3.5 text-subtle" />
                        <span>Upload Image File *</span>
                    </span>
                    <span className="text-2xs text-subtle">
                        Max 10MB • Auto-optimized WebP
                    </span>
                </label>

                <div
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    className={`group relative rounded-xl border-2 border-dashed transition-all duration-200 overflow-hidden p-5 flex flex-col items-center justify-center text-center gap-2.5 ${
                        isDragging
                            ? "border-primary bg-primary-soft shadow-md"
                            : isUploading
                                ? "border-primary/50 bg-surface opacity-80 cursor-wait"
                                : "border-line bg-surface hover:border-primary/60 hover:bg-surface-2"
                    }`}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                        className="hidden"
                        onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                                onFileSelect(e.target.files[0]);
                            }
                        }}
                    />

                    {isUploading ? (
                        <div className="flex flex-col items-center gap-2 py-2">
                            <Loader2 className="w-8 h-8 text-primary-ink animate-spin" />
                            <div className="flex flex-col items-center gap-0.5">
                                <span className="text-xs font-bold text-ink">
                                    Optimizing &amp; uploading image...
                                </span>
                                <span className="text-2xs text-subtle">
                                    Resizing &amp; encoding via Laravel
                                    Intervention
                                </span>
                            </div>
                        </div>
                    ) : uploadedFileName || coverImage ? (
                        <div className="flex items-center justify-between w-full p-2.5 rounded-lg bg-success-soft border border-success/25">
                            <button
                                type="button"
                                onClick={onTriggerFilePicker}
                                className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                            >
                                <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                                <div className="flex flex-col text-left min-w-0">
                                    <span className="text-xs text-ink truncate max-w-[170px]">
                                        {displayFileName}
                                    </span>
                                    <span className="text-2xs text-success">
                                        Optimized WebP • Click to replace
                                    </span>
                                </div>
                            </button>
                            <div className="flex items-center gap-1 shrink-0">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={onTriggerFilePicker}
                                    className="h-7 px-2 text-2xs text-ink-2 hover:text-ink"
                                >
                                    Replace
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={onRemoveImage}
                                    className="h-7 px-2 text-2xs text-danger hover:text-danger hover:bg-danger-soft"
                                    title="Remove cover image"
                                    aria-label="Remove cover image"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={onTriggerFilePicker}
                            className="w-full flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer"
                        >
                            <div className="w-10 h-10 rounded-full bg-surface-2 border border-line flex items-center justify-center text-subtle group-hover:text-primary-ink group-hover:border-primary/40 group-hover:scale-110 transition-all duration-200">
                                <UploadCloud className="w-5 h-5" />
                            </div>
                            <div className="space-y-0.5">
                                <p className="text-xs font-medium text-ink group-hover:text-primary-ink transition-colors">
                                    <span className="font-bold underline decoration-primary/60 underline-offset-2">
                                        Click to upload
                                    </span>{" "}
                                    or drag &amp; drop
                                </p>
                                <p className="text-2xs text-subtle">
                                    PNG, JPG, WEBP, AVIF or GIF (16:9 banner)
                                </p>
                            </div>
                        </button>
                    )}
                </div>

                {uploadError && (
                    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-danger-soft border border-danger/25 text-danger text-xs">
                        <AlertCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                        <span className="flex-1">{uploadError}</span>
                        <button
                            type="button"
                            onClick={onClearUploadError}
                            aria-label="Dismiss upload error"
                            className="text-danger hover:text-danger cursor-pointer"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                )}

                {error && (
                    <p className="text-danger text-xs flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {error}
                    </p>
                )}
            </div>

            {Boolean(coverImage) && (
                <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between">
                        <span className="text-2xs uppercase tracking-wider text-subtle flex items-center gap-1.5">
                            <ImageIcon className="w-3 h-3 text-primary-ink" />
                            <span>Live 16:9 Cinema Banner Preview</span>
                        </span>
                        {!imagePreviewError && (
                            <a
                                href={coverImage}
                                target="_blank"
                                rel="noreferrer"
                                className="text-2xs text-subtle hover:text-primary-ink flex items-center gap-1 transition-colors"
                                title="View full resolution image in new tab"
                            >
                                <span>Full Size</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                        )}
                    </div>

                    <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-line bg-surface flex items-center justify-center group/preview shadow-inner">
                        {!imagePreviewError ? (
                            <>
                                <img
                                    src={coverImage}
                                    alt={title || "Cover preview"}
                                    onError={onImagePreviewError}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover/preview:scale-[1.02]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-0 group-hover/preview:opacity-100 transition-opacity duration-200 flex items-end justify-between p-3">
                                    <span className="text-2xs text-white truncate max-w-[210px]">
                                        {displayFileName}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={onRemoveImage}
                                        className="px-2 py-1 rounded bg-danger/90 hover:bg-danger-hover text-white text-2xs flex items-center gap-1 transition-colors shadow-lg cursor-pointer"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                        <span>Remove</span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center gap-2 text-subtle text-xs p-4 text-center">
                                <ImageIcon className="w-8 h-8 opacity-30 text-subtle" />
                                <span className="text-danger text-2xs">
                                    Failed to load cover image
                                </span>
                                <button
                                    type="button"
                                    onClick={onRemoveImage}
                                    className="text-2xs text-subtle hover:text-ink underline cursor-pointer"
                                >
                                    Remove image
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
