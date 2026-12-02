import React from 'react';
import { Link } from '@inertiajs/react';
import { Archive, Download, Eye, Images, Shirt } from 'lucide-react';
import { GalleryAssetItem, LightboxAsset } from './types';

interface OrderAssetGalleryProps {
    assets: GalleryAssetItem[];
    searchTerm: string;
    onPreviewAsset: (asset: LightboxAsset) => void;
}

export function OrderAssetGallery({
    assets,
    searchTerm,
    onPreviewAsset,
}: OrderAssetGalleryProps) {
    if (assets.length === 0) {
        return (
            <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                <div className="space-y-3 p-10 sm:p-12 text-center">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-surface-2 text-subtle">
                        <Images className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-ink">
                            No completed assets in gallery yet
                        </p>
                        <p className="mx-auto mt-1 max-w-md text-xs text-subtle">
                            Once your AI fashion model or Try-On orders are completed, all final
                            images will appear here for preview, ZIP download, and cross-service
                            reuse.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const needle = searchTerm.trim().toLowerCase();
    const visibleAssets = assets.filter((asset) => {
        if (!needle) return true;
        return (
            asset.orderNumber.toLowerCase().includes(needle) ||
            asset.serviceName.toLowerCase().includes(needle)
        );
    });

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {visibleAssets.map((asset) => {
                    const isImage = /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(asset.url);
                    return (
                        <div
                            key={`${asset.orderId}-${asset.index}-${asset.url}`}
                            className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs flex flex-col justify-between"
                        >
                            {isImage ? (
                                <button
                                    type="button"
                                    onClick={() =>
                                        onPreviewAsset({
                                            url: asset.url,
                                            orderNumber: asset.orderNumber,
                                        })
                                    }
                                    className="group relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-surface-2"
                                >
                                    <img
                                        src={asset.url}
                                        alt={`${asset.serviceName} #${asset.index}`}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                    <span className="absolute left-2.5 top-2.5 rounded-full bg-ink/80 px-2 py-0.5 text-2xs font-bold text-white">
                                        #{asset.orderNumber}
                                    </span>
                                    <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-ink/75 px-2 py-0.5 text-2xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                                        <Eye size={11} />
                                        Preview
                                    </span>
                                </button>
                            ) : (
                                <div className="flex aspect-[4/5] items-center justify-center bg-surface-2 text-xs font-semibold text-subtle">
                                    Deliverable #{asset.index}
                                </div>
                            )}

                            <div className="space-y-2 p-3 border-t border-line">
                                <div>
                                    <p className="truncate text-xs font-bold text-ink">
                                        {asset.serviceName}
                                    </p>
                                    <p className="text-2xs text-subtle">Output #{asset.index}</p>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <a
                                        href={asset.url}
                                        download
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-2xs font-bold text-ink hover:bg-surface-3"
                                    >
                                        <Download size={11} />
                                        Save
                                    </a>
                                    {asset.zipUrl && (
                                        <a
                                            href={asset.zipUrl}
                                            title="Bulk ZIP download for this order"
                                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-2xs font-bold text-ink hover:bg-surface-3"
                                        >
                                            <Archive size={11} />
                                            ZIP
                                        </a>
                                    )}
                                </div>
                                {isImage && (
                                    <Link
                                        href={`/portal/capabilities/virtual-try-on?model_image=${encodeURIComponent(asset.url)}`}
                                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-2xs font-bold text-primary-ink transition-colors hover:bg-primary hover:text-primary-foreground"
                                    >
                                        <Shirt size={12} />
                                        Use in Virtual Try-On
                                    </Link>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
