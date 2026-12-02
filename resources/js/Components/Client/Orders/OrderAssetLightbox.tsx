import React from 'react';
import { Link } from '@inertiajs/react';
import { Download, Shirt, X } from 'lucide-react';
import { LightboxAsset } from './types';

interface OrderAssetLightboxProps {
    asset: LightboxAsset | null;
    onClose: () => void;
}

export function OrderAssetLightbox({ asset, onClose }: OrderAssetLightboxProps) {
    if (!asset) {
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
                    aria-label="Close asset preview"
                    className="absolute right-4 top-4 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-ink/80 text-white hover:bg-ink"
                >
                    <X size={16} />
                </button>
                <img
                    src={asset.url}
                    alt={`Order #${asset.orderNumber} deliverable`}
                    className="max-h-[78vh] w-auto rounded-xl object-contain"
                />
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                    <span className="text-xs font-bold text-subtle">
                        Order #{asset.orderNumber}
                    </span>
                    <div className="flex items-center gap-2">
                        <a
                            href={asset.url}
                            download
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 py-1.5 text-xs font-bold text-ink hover:bg-surface-3"
                        >
                            <Download size={13} />
                            Download
                        </a>
                        <Link
                            href={`/portal/capabilities/virtual-try-on?model_image=${encodeURIComponent(asset.url)}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover"
                        >
                            <Shirt size={13} />
                            Use in Virtual Try-On
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
