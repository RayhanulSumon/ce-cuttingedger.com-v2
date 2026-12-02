import React, { useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageDropzoneProps {
    onFileSelect: (file: File) => void;
    hint?: string;
    compact?: boolean;
}

/** Shared drag-and-drop image picker for browser-side client utility tools. */
export function ImageDropzone({
    onFileSelect,
    hint = 'PNG, JPG, WebP, AVIF or GIF — processed instantly in your browser',
    compact = false,
}: ImageDropzoneProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    const handleFiles = (files: FileList | null) => {
        const file = files?.[0];
        if (file && file.type.startsWith('image/')) {
            onFileSelect(file);
        }
    };

    return (
        <div
            onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFiles(e.dataTransfer.files);
            }}
            className={cn(
                'relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all',
                dragging
                    ? 'border-primary bg-primary-soft/50'
                    : 'border-line bg-surface hover:border-primary/40 hover:bg-surface-2/60',
                compact ? 'px-4 py-6 text-center' : 'px-6 py-16 text-center'
            )}
        >
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                    handleFiles(e.target.files);
                    e.target.value = '';
                }}
            />
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <ImagePlus className="h-6 w-6" />
            </span>
            <p className="text-sm font-bold text-ink">Drop an image here or browse from your device</p>
            <p className="mt-1 max-w-md text-xs text-subtle">{hint}</p>
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
            >
                Choose Image
            </button>
        </div>
    );
}
