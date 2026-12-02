import React from 'react';
import { Link } from '@inertiajs/react';
import { Archive, Download, Eye, Shirt } from 'lucide-react';
import { ClientOrderItem } from '@/Components/Client/types';
import { formatPackageSize, isImageFileUrl } from './types';

interface OrderDeliverablesSectionProps {
    order: ClientOrderItem;
    onPreviewImage: (url: string) => void;
}

export function OrderDeliverablesSection({
    order,
    onPreviewImage,
}: OrderDeliverablesSectionProps) {
    return (
        <>
            {order.instructions && (
                <div className="rounded-2xl border border-line bg-surface-2 p-4">
                    <span className="block text-2xs font-bold uppercase text-faint">
                        Notes / Description
                    </span>
                    <p className="mt-1 text-ink">{order.instructions}</p>
                </div>
            )}

            {order.images.length > 0 && (
                <div>
                    <span className="mb-2 block text-2xs font-bold uppercase tracking-wider text-subtle">
                        Uploaded Files ({order.images.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {order.images.map((imgUrl, idx) => (
                            <a
                                key={idx}
                                href={imgUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="overflow-hidden rounded-xl border border-line bg-surface-2"
                            >
                                <img
                                    src={imgUrl}
                                    alt={`Attachment ${idx + 1}`}
                                    className="h-28 w-full object-cover"
                                />
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {order.ai_fashion_model_download_url && (
                <div className="rounded-2xl border border-success/25 bg-success-soft p-4">
                    <span className="mb-1 block text-2xs font-bold uppercase tracking-wider text-success">
                        AI fashion model Raw Package Ready
                    </span>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-success">
                            <Archive size={15} className="shrink-0 text-success" />
                            <span className="font-semibold">
                                {order.ai_fashion_model_download_name ||
                                    'ai-fashion-model-raw-pack.zip'}
                            </span>
                            {order.ai_fashion_model_download_size ? (
                                <span className="text-2xs text-success">
                                    ({formatPackageSize(order.ai_fashion_model_download_size)})
                                </span>
                            ) : null}
                        </div>
                        <a
                            href={order.ai_fashion_model_download_url}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-success px-3.5 py-2 text-xs font-bold text-white hover:bg-success/90"
                        >
                            <Download size={13} />
                            Download Full ZIP
                        </a>
                    </div>
                </div>
            )}

            {order.completed_files && order.completed_files.length > 0 && (
                <div className="rounded-2xl border border-success/25 bg-success-soft p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span className="block text-2xs font-bold uppercase tracking-wider text-success">
                                Completed Studio Deliverables ({order.completed_files.length})
                            </span>
                            <p className="text-2xs text-subtle">
                                Preview, download individually, bulk-download as ZIP, or send any
                                look to Virtual Try-On.
                            </p>
                        </div>
                        {order.deliverables_zip_url && (
                            <a
                                href={order.deliverables_zip_url}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-success px-3.5 py-2 text-xs font-bold text-white hover:bg-success/90"
                            >
                                <Archive size={13} />
                                Download All (ZIP)
                            </a>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {order.completed_files.map((fileUrl, idx) => {
                            const isImage = isImageFileUrl(fileUrl);
                            return (
                                <div
                                    key={`${fileUrl}-${idx}`}
                                    className="overflow-hidden rounded-xl border border-line bg-surface flex flex-col justify-between"
                                >
                                    {isImage ? (
                                        <button
                                            type="button"
                                            onClick={() => onPreviewImage(fileUrl)}
                                            className="group relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-surface-2"
                                        >
                                            <img
                                                src={fileUrl}
                                                alt={`Deliverable ${idx + 1}`}
                                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink/75 px-2 py-0.5 text-2xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                                                <Eye size={11} />
                                                Preview
                                            </span>
                                        </button>
                                    ) : (
                                        <div className="flex aspect-[4/5] items-center justify-center bg-surface-2 text-xs font-semibold text-subtle">
                                            File #{idx + 1}
                                        </div>
                                    )}

                                    <div className="space-y-1.5 p-2.5 border-t border-line">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-2xs font-bold text-ink">
                                                Deliverable #{idx + 1}
                                            </span>
                                            <a
                                                href={fileUrl}
                                                download
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-2 px-2 py-1 text-2xs font-bold text-ink hover:bg-surface-3"
                                            >
                                                <Download size={11} />
                                                Save
                                            </a>
                                        </div>
                                        {isImage && (
                                            <Link
                                                href={`/portal/capabilities/virtual-try-on?model_image=${encodeURIComponent(fileUrl)}`}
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
            )}
        </>
    );
}
