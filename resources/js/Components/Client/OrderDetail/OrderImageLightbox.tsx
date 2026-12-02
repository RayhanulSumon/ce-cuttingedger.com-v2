import React from 'react';
import { Link } from '@inertiajs/react';
import { Download, Shirt, X } from 'lucide-react';

interface OrderImageLightboxProps {
    imageUrl: string | null;
    onClose: () => void;
}

export function OrderImageLightbox({ imageUrl, onClose }: OrderImageLightboxProps) {
    if (!imageUrl) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-[600] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close image preview"
                    className="absolute right-4 top-4 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-ink/80 text-white hover:bg-ink"
                >
                    <X size={16} />
                </button>
                <img
                    src={imageUrl}
                    alt="Deliverable preview"
                    className="max-h-[78vh] w-auto rounded-xl object-contain"
                />
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                    <a
                        href={imageUrl}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 py-1.5 text-xs font-bold text-ink hover:bg-surface-3"
                    >
                        <Download size={13} />
                        Download Image
                    </a>
                    <Link
                        href={`/portal/capabilities/virtual-try-on?model_image=${encodeURIComponent(imageUrl)}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover"
                    >
                        <Shirt size={13} />
                        Use in Virtual Try-On
                    </Link>
                </div>
            </div>
        </div>
    );
}
