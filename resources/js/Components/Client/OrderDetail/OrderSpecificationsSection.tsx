import React from 'react';
import { ClientOrderItem } from '@/Components/Client/types';
import { GarmentReferenceItem } from './types';

interface OrderSpecificationsSectionProps {
    order: ClientOrderItem;
    onPreviewImage: (url: string) => void;
}

export function OrderSpecificationsSection({
    order,
    onPreviewImage,
}: OrderSpecificationsSectionProps) {
    const specs = order.specifications;

    if (!specs || Object.keys(specs).length === 0) {
        return null;
    }

    const garmentItems: GarmentReferenceItem[] = Array.isArray(specs.garment_items)
        ? (specs.garment_items as GarmentReferenceItem[])
        : [];
    const featuresSnapshot: string[] = Array.isArray(specs.features_snapshot)
        ? (specs.features_snapshot as string[])
        : [];
    const selectedPoses: string[] = Array.isArray(specs.selected_poses)
        ? (specs.selected_poses as string[])
        : [];
    const poseRefImages =
        specs.pose_reference_images && typeof specs.pose_reference_images === 'object'
            ? (specs.pose_reference_images as Record<string, string | string[]>)
            : null;
    const attributes =
        specs.attributes && typeof specs.attributes === 'object'
            ? (specs.attributes as Record<string, unknown>)
            : null;

    return (
        <div className="space-y-3 rounded-2xl border border-line bg-surface-2 p-4">
            <span className="block text-2xs font-bold uppercase tracking-wider text-primary">
                Order Specifications
            </span>

            {specs.plan_name && (
                <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="rounded-xl border border-line bg-surface p-2.5">
                            <span className="block text-2xs font-bold uppercase text-faint">
                                Credit Plan Snapshot
                            </span>
                            <strong className="text-ink">{specs.plan_name}</strong>
                        </div>
                        <div className="rounded-xl border border-line bg-surface p-2.5">
                            <span className="block text-2xs font-bold uppercase text-faint">
                                Total Credits
                            </span>
                            <strong className="text-ink">
                                {Number(specs.total_credits ?? order.quantity).toLocaleString()}{' '}
                                Credits ({specs.credits_activated ? 'Activated' : 'Pending Approval'}
                                )
                            </strong>
                        </div>
                    </div>
                    {specs.validity_days && (
                        <div className="rounded-xl border border-line bg-surface p-2.5">
                            <span className="block text-2xs font-bold uppercase text-faint">
                                Validity &amp; Expiry
                            </span>
                            <strong className="text-ink">
                                Valid for {Number(specs.validity_days)} days ·{' '}
                                {specs.expires_at_formatted
                                    ? `Expires ${specs.expires_at_formatted}`
                                    : 'Starts upon admin approval'}
                            </strong>
                        </div>
                    )}
                    {featuresSnapshot.length > 0 && (
                        <div className="rounded-xl border border-line bg-surface p-2.5">
                            <span className="mb-1 block text-2xs font-bold uppercase text-faint">
                                Purchased Plan Benefits
                            </span>
                            <ul className="list-disc space-y-0.5 pl-4 text-muted">
                                {featuresSnapshot.map((feat, idx) => (
                                    <li key={idx}>{feat}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {specs.paid_with_credits && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="rounded-xl border border-line bg-surface p-2.5">
                        <span className="block text-2xs font-bold uppercase text-faint">
                            Credits Redeemed
                        </span>
                        <strong className="text-primary">
                            {Number(specs.credits_spent ?? 0).toLocaleString()} Credits
                        </strong>
                    </div>
                    {specs.remaining_credits !== undefined && (
                        <div className="rounded-xl border border-line bg-surface p-2.5">
                            <span className="block text-2xs font-bold uppercase text-faint">
                                Balance After Order
                            </span>
                            <strong className="text-ink">
                                {Number(specs.remaining_credits).toLocaleString()} Credits
                            </strong>
                        </div>
                    )}
                </div>
            )}

            {specs.reference_twin_name && (
                <div>
                    <span className="text-subtle">Reference / Model: </span>
                    <strong className="text-ink">{specs.reference_twin_name}</strong>
                </div>
            )}

            {specs.selected_model_name && (
                <div>
                    <span className="text-subtle">Try-On Model: </span>
                    <strong className="text-ink">
                        {specs.selected_model_name}
                        {specs.selected_look_name &&
                        specs.selected_look_name !== specs.selected_model_name
                            ? ` (${specs.selected_look_name})`
                            : ''}
                    </strong>
                </div>
            )}

            {selectedPoses.length > 0 && (
                <div className="rounded-xl border border-line bg-surface p-2.5">
                    <span className="block text-2xs font-bold uppercase text-faint">
                        Selected Poses
                        {specs.total_shots ? ` (${specs.total_shots} Shots)` : ''}
                    </span>
                    <span className="font-bold text-ink">{selectedPoses.join(', ')}</span>
                </div>
            )}

            {specs.variants && (
                <div className="rounded-xl border border-line bg-surface p-2.5">
                    <span className="block text-2xs font-bold uppercase text-faint">
                        Output Variants
                    </span>
                    <span className="font-bold text-ink">{specs.variants} variant(s)</span>
                </div>
            )}

            {poseRefImages && Object.keys(poseRefImages).length > 0 && (
                <div className="space-y-1.5 pt-1">
                    <span className="block text-2xs font-bold uppercase text-faint">
                        Pose &amp; Face Reference Uploads
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {Object.entries(poseRefImages).flatMap(([poseLabel, rawUrls]) => {
                            const urls = Array.isArray(rawUrls) ? rawUrls : [rawUrls];
                            return urls.map((imgUrl, idx) => (
                                <button
                                    key={`${poseLabel}-${idx}`}
                                    type="button"
                                    onClick={() => onPreviewImage(String(imgUrl))}
                                    className="group overflow-hidden rounded-xl border border-line bg-surface text-left hover:border-primary/40 cursor-pointer"
                                >
                                    <img
                                        src={String(imgUrl)}
                                        alt={poseLabel}
                                        className="h-20 w-full object-cover"
                                    />
                                    <span className="block truncate px-1.5 py-1 text-[10px] font-bold text-ink">
                                        {urls.length > 1 ? `${poseLabel} #${idx + 1}` : poseLabel}
                                    </span>
                                </button>
                            ));
                        })}
                    </div>
                </div>
            )}

            {garmentItems.length > 0 && (
                <div className="space-y-1.5 pt-1">
                    <span className="block text-2xs font-bold uppercase text-faint">
                        Garments &amp; Styling References
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {garmentItems.map((item, idx) => (
                            <button
                                key={`${item.slot ?? 'garment'}-${idx}`}
                                type="button"
                                onClick={() => onPreviewImage(String(item.url))}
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
                        ))}
                    </div>
                </div>
            )}

            {attributes && Object.keys(attributes).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                    {Object.entries(attributes).map(([k, v]) => (
                        <div key={k} className="rounded-xl border border-line bg-surface p-2.5">
                            <span className="block text-2xs font-bold uppercase text-faint">
                                {k}
                            </span>
                            <span className="font-bold text-ink">
                                {typeof v === 'object' && v !== null
                                    ? Object.entries(v as Record<string, unknown>)
                                          .map(([subK, subV]) => `${subK}: ${String(subV)}`)
                                          .join(' | ')
                                    : String(v)}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
