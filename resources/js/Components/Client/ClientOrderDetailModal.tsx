import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Archive, Download, Eye, Shirt, X, XCircle } from 'lucide-react';
import { ClientOrderItem, OrderStatusBadge } from './types';

function formatPackageSize(bytes?: number | null): string {
    if (!bytes || bytes <= 0) {
        return '';
    }
    if (bytes >= 1024 * 1024) {
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

interface ClientOrderDetailModalProps {
    order: ClientOrderItem | null;
    onClose: () => void;
    onRequestCancel?: (order: ClientOrderItem) => void;
}

/** Detail modal displaying order specifications, uploaded files, and studio deliverables. */
export function ClientOrderDetailModal({
    order,
    onClose,
    onRequestCancel,
}: ClientOrderDetailModalProps) {
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

    if (!order) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-[500] flex items-center justify-center bg-surface-2 p-4 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line bg-surface p-4 text-ink shadow-2xl sm:p-6 md:p-8"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-ink px-2.5 py-0.5 text-xs font-bold text-surface">
                                #{order.order_number}
                            </span>
                            <span className="rounded-lg border border-line bg-surface-2 px-2 py-0.5 text-2xs font-bold text-ink">
                                {order.order_type.startsWith('ai_fashion_model')
                                    ? 'AI fashion model'
                                    : order.order_type === 'virtual_try_on_order'
                                      ? 'Virtual Try-On'
                                      : order.order_type === 'credit_purchase'
                                        ? 'Credit Plan'
                                        : 'Studio Order'}
                            </span>
                            <OrderStatusBadge status={order.status} />
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-ink">{order.service_name}</h3>
                        <p className="text-xs text-subtle">Submitted on {order.created_at_formatted}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close order details"
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="mt-5 space-y-5 text-xs">
                    {order.specifications && Object.keys(order.specifications).length > 0 && (
                        <div className="space-y-3 rounded-2xl border border-line bg-surface-2 p-4">
                            <span className="block text-2xs font-bold uppercase tracking-wider text-primary">
                                Order Specifications
                            </span>

                            {order.specifications.plan_name && (
                                <div className="space-y-2">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div className="rounded-xl border border-line bg-surface p-2.5">
                                            <span className="block text-2xs font-bold uppercase text-faint">
                                                Credit Plan Snapshot
                                            </span>
                                            <strong className="text-ink">
                                                {order.specifications.plan_name}
                                            </strong>
                                        </div>
                                        <div className="rounded-xl border border-line bg-surface p-2.5">
                                            <span className="block text-2xs font-bold uppercase text-faint">
                                                Total Credits
                                            </span>
                                            <strong className="text-ink">
                                                {Number(
                                                    order.specifications.total_credits ?? order.quantity
                                                ).toLocaleString()}{' '}
                                                Credits (
                                                {order.specifications.credits_activated
                                                    ? 'Activated'
                                                    : 'Pending Approval'}
                                                )
                                            </strong>
                                        </div>
                                    </div>
                                    {order.specifications.validity_days && (
                                        <div className="rounded-xl border border-line bg-surface p-2.5">
                                            <span className="block text-2xs font-bold uppercase text-faint">
                                                Validity &amp; Expiry
                                            </span>
                                            <strong className="text-ink">
                                                Valid for {Number(order.specifications.validity_days)} days ·{' '}
                                                {order.specifications.expires_at_formatted
                                                    ? `Expires ${order.specifications.expires_at_formatted}`
                                                    : 'Starts upon admin approval'}
                                            </strong>
                                        </div>
                                    )}
                                    {Array.isArray(order.specifications.features_snapshot) &&
                                        order.specifications.features_snapshot.length > 0 && (
                                            <div className="rounded-xl border border-line bg-surface p-2.5">
                                                <span className="mb-1 block text-2xs font-bold uppercase text-faint">
                                                    Purchased Plan Benefits
                                                </span>
                                                <ul className="list-disc space-y-0.5 pl-4 text-muted">
                                                    {order.specifications.features_snapshot.map(
                                                        (feat: string, idx: number) => (
                                                            <li key={idx}>{feat}</li>
                                                        )
                                                    )}
                                                </ul>
                                            </div>
                                        )}
                                </div>
                            )}

                            {order.specifications.paid_with_credits && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <div className="rounded-xl border border-line bg-surface p-2.5">
                                        <span className="block text-2xs font-bold uppercase text-faint">
                                            Credits Redeemed
                                        </span>
                                        <strong className="text-primary">
                                            {Number(order.specifications.credits_spent ?? 0).toLocaleString()} Credits
                                        </strong>
                                    </div>
                                    {order.specifications.remaining_credits !== undefined && (
                                        <div className="rounded-xl border border-line bg-surface p-2.5">
                                            <span className="block text-2xs font-bold uppercase text-faint">
                                                Balance After Order
                                            </span>
                                            <strong className="text-ink">
                                                {Number(order.specifications.remaining_credits).toLocaleString()}{' '}
                                                Credits
                                            </strong>
                                        </div>
                                    )}
                                </div>
                            )}

                            {order.specifications.reference_twin_name && (
                                <div>
                                    <span className="text-subtle">Reference / Model: </span>
                                    <strong className="text-ink">
                                        {order.specifications.reference_twin_name}
                                    </strong>
                                </div>
                            )}

                            {order.specifications.selected_model_name && (
                                <div>
                                    <span className="text-subtle">Try-On Model: </span>
                                    <strong className="text-ink">
                                        {order.specifications.selected_model_name}
                                        {order.specifications.selected_look_name &&
                                        order.specifications.selected_look_name !==
                                            order.specifications.selected_model_name
                                            ? ` (${order.specifications.selected_look_name})`
                                            : ''}
                                    </strong>
                                </div>
                            )}

                            {Array.isArray(order.specifications.selected_poses) &&
                                order.specifications.selected_poses.length > 0 && (
                                    <div className="rounded-xl border border-line bg-surface p-2.5">
                                        <span className="block text-2xs font-bold uppercase text-faint">
                                            Selected Poses
                                            {order.specifications.total_shots
                                                ? ` (${order.specifications.total_shots} Shots)`
                                                : ''}
                                        </span>
                                        <span className="font-bold text-ink">
                                            {order.specifications.selected_poses.join(', ')}
                                        </span>
                                    </div>
                                )}

                            {order.specifications.variants && (
                                <div className="rounded-xl border border-line bg-surface p-2.5">
                                    <span className="block text-2xs font-bold uppercase text-faint">
                                        Output Variants
                                    </span>
                                    <span className="font-bold text-ink">
                                        {order.specifications.variants} variant(s)
                                    </span>
                                </div>
                            )}

                            {order.specifications.pose_reference_images &&
                                Object.keys(order.specifications.pose_reference_images).length > 0 && (
                                    <div className="space-y-1.5 pt-1">
                                        <span className="block text-2xs font-bold uppercase text-faint">
                                            Pose &amp; Face Reference Uploads
                                        </span>
                                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                                            {Object.entries(
                                                order.specifications.pose_reference_images
                                            ).flatMap(([poseLabel, rawUrls]) => {
                                                const urls = Array.isArray(rawUrls)
                                                    ? rawUrls
                                                    : [rawUrls];
                                                return urls.map((imgUrl, idx) => (
                                                    <button
                                                        key={`${poseLabel}-${idx}`}
                                                        type="button"
                                                        onClick={() => setLightboxUrl(String(imgUrl))}
                                                        className="group overflow-hidden rounded-xl border border-line bg-surface text-left hover:border-primary/40 cursor-pointer"
                                                    >
                                                        <img
                                                            src={String(imgUrl)}
                                                            alt={poseLabel}
                                                            className="h-20 w-full object-cover"
                                                        />
                                                        <span className="block truncate px-1.5 py-1 text-[10px] font-bold text-ink">
                                                            {urls.length > 1
                                                                ? `${poseLabel} #${idx + 1}`
                                                                : poseLabel}
                                                        </span>
                                                    </button>
                                                ));
                                            })}
                                        </div>
                                    </div>
                                )}

                            {Array.isArray(order.specifications.garment_items) &&
                                order.specifications.garment_items.length > 0 && (
                                    <div className="space-y-1.5 pt-1">
                                        <span className="block text-2xs font-bold uppercase text-faint">
                                            Garments &amp; Styling References
                                        </span>
                                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                                            {order.specifications.garment_items.map(
                                                (item: any, idx: number) => (
                                                    <button
                                                        key={`${item.slot}-${idx}`}
                                                        type="button"
                                                        onClick={() =>
                                                            setLightboxUrl(String(item.url))
                                                        }
                                                        className="group overflow-hidden rounded-xl border border-line bg-surface text-left hover:border-primary/40 cursor-pointer"
                                                    >
                                                        <img
                                                            src={String(item.url)}
                                                            alt={item.label}
                                                            className="h-20 w-full object-cover"
                                                        />
                                                        <div className="px-1.5 py-1">
                                                            <span className="block truncate text-[10px] font-bold text-ink">
                                                                {item.label}
                                                            </span>
                                                            {item.sublabel && (
                                                                <span className="block truncate text-[9px] text-subtle">
                                                                    {item.sublabel}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </button>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                            {order.specifications.attributes &&
                                Object.keys(order.specifications.attributes).length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                                        {Object.entries(order.specifications.attributes).map(([k, v]) => (
                                            <div
                                                key={k}
                                                className="rounded-xl border border-line bg-surface p-2.5"
                                            >
                                                <span className="block text-2xs font-bold uppercase text-faint">
                                                    {k}
                                                </span>
                                                <span className="font-bold text-ink">
                                                    {typeof v === 'object' && v !== null
                                                        ? Object.entries(v)
                                                              .map(([subK, subV]) => `${subK}: ${subV}`)
                                                              .join(' | ')
                                                        : String(v)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                        </div>
                    )}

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
                                        {order.ai_fashion_model_download_name || 'ai-fashion-model-raw-pack.zip'}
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
                                        Preview, download individually, bulk-download as ZIP, or send any look to Virtual Try-On.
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
                                    const isImage = /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(fileUrl);
                                    return (
                                        <div
                                            key={`${fileUrl}-${idx}`}
                                            className="overflow-hidden rounded-xl border border-line bg-surface flex flex-col justify-between"
                                        >
                                            {isImage ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setLightboxUrl(fileUrl)}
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
                    {order.status === 'pending' && onRequestCancel && (
                        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                            <p className="text-2xs text-subtle">
                                Order is pending review. You can cancel it for a full credit refund.
                            </p>
                            <button
                                type="button"
                                onClick={() => onRequestCancel(order)}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2 text-xs font-bold text-danger hover:bg-danger hover:text-white transition-colors"
                            >
                                <XCircle size={13} />
                                Cancel Order
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {lightboxUrl && (
                <div
                    className="fixed inset-0 z-[600] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
                    onClick={() => setLightboxUrl(null)}
                >
                    <div
                        className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setLightboxUrl(null)}
                            aria-label="Close image preview"
                            className="absolute right-4 top-4 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-ink/80 text-white hover:bg-ink"
                        >
                            <X size={16} />
                        </button>
                        <img
                            src={lightboxUrl}
                            alt="Deliverable preview"
                            className="max-h-[78vh] w-auto rounded-xl object-contain"
                        />
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                            <a
                                href={lightboxUrl}
                                download
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 py-1.5 text-xs font-bold text-ink hover:bg-surface-3"
                            >
                                <Download size={13} />
                                Download Image
                            </a>
                            <Link
                                href={`/portal/capabilities/virtual-try-on?model_image=${encodeURIComponent(lightboxUrl)}`}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover"
                            >
                                <Shirt size={13} />
                                Use in Virtual Try-On
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
