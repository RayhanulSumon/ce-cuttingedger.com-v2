import React from 'react';
import { OrderItem } from './types';

interface OrderSpecificationsProps {
    order: OrderItem;
    onPreview: (url: string) => void;
}

const LABEL = 'block text-2xs text-subtle';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <span className={LABEL}>{label}</span>
            {children}
        </div>
    );
}

function formatAttribute(value: unknown): string {
    if (typeof value === 'object' && value !== null) {
        return Object.entries(value)
            .map(([k, v]) => `${k}: ${v}`)
            .join(' | ');
    }
    return String(value);
}

function AiFashionModelSpecs({ order, onPreview }: OrderSpecificationsProps) {
    const specs = order.specifications ?? {};
    const poses: string[] = Array.isArray(specs.selected_poses) ? specs.selected_poses : [];
    const credits = specs.credits_spent ?? specs.estimated_credits;
    const referenceImages = Object.entries(specs.pose_reference_images ?? {});
    const attributes = Object.entries(specs.attributes ?? {});

    return (
        <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
                <Field label="Order Mode">
                    <span className="font-bold uppercase text-primary-ink">{specs.mode}</span>
                </Field>
                <Field label="Reference / Licensed Twin">
                    <span className="font-semibold text-ink">{specs.reference_twin_name || 'Build from scratch'}</span>
                </Field>
            </div>

            {poses.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Field label="Requested Pose Angles">
                        <span className="font-medium text-ink">{poses.join(', ')}</span>
                    </Field>
                    {credits && (
                        <div className="rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 text-right">
                            <span className={LABEL}>{specs.paid_with_credits ? 'Credits Paid' : 'Estimated Credits'}</span>
                            <span className="text-xs font-bold text-primary-ink">{Number(credits).toLocaleString()} Cr</span>
                        </div>
                    )}
                </div>
            )}

            {referenceImages.length > 0 && (
                <div className="border-t border-line pt-2">
                    <span className={`${LABEL} mb-1.5`}>Pose &amp; Face Reference Uploads</span>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {referenceImages.flatMap(([poseLabel, rawUrls]) => {
                            const urls = Array.isArray(rawUrls) ? rawUrls : [rawUrls];
                            return urls.map((imgUrl, idx) => (
                                <button
                                    key={`${poseLabel}-${idx}`}
                                    type="button"
                                    onClick={() => onPreview(String(imgUrl))}
                                    className="group relative overflow-hidden rounded-lg border border-line bg-surface text-left hover:border-primary/40"
                                >
                                    <img src={String(imgUrl)} alt={poseLabel} className="h-16 w-full object-cover" />
                                    <span className="block truncate px-1.5 py-0.5 text-2xs font-semibold text-ink">
                                        {urls.length > 1 ? `${poseLabel} #${idx + 1}` : poseLabel}
                                    </span>
                                </button>
                            ));
                        })}
                    </div>
                </div>
            )}

            {attributes.length > 0 && (
                <div className="grid grid-cols-2 gap-2 border-t border-line pt-2">
                    {attributes.map(([key, value]) => (
                        <div key={key} className="rounded-lg border border-line bg-surface p-2">
                            <span className={LABEL}>{key}</span>
                            <span className="font-semibold text-ink">{formatAttribute(value)}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function TryOnSpecs({ order }: { order: OrderItem }) {
    const specs = order.specifications ?? {};
    const labeledFiles = Object.entries(specs.labeled_files ?? {});
    const selected = specs.selected_model_name
        ? `${specs.selected_model_name} (${specs.selected_look_name})`
        : specs.selected_look_name || 'Client Custom Talent';

    return (
        <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
                <Field label="Model Source">
                    <span className="font-bold uppercase text-primary-ink">
                        {specs.model_source === 'our_model' ? 'Our Studio Model' : 'Client Uploaded Model'}
                    </span>
                </Field>
                <Field label="Selected Model / Look">
                    <span className="font-semibold text-ink">{selected}</span>
                </Field>
            </div>

            {labeledFiles.length > 0 && (
                <div className="grid grid-cols-2 gap-2 border-t border-line pt-2 sm:grid-cols-4">
                    {labeledFiles.map(([slotKey, fileUrl]) => (
                        <a
                            key={slotKey}
                            href={String(fileUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-2 transition-colors hover:bg-surface-2"
                        >
                            <span className="text-2xs font-bold uppercase text-primary-ink">{slotKey.replace('_', ' ')}</span>
                            <span className="text-2xs text-info underline">View / Download ↗</span>
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
}

/** Order specification block adapted to AI fashion model or Virtual Try-On orders. */
export function OrderSpecifications({ order, onPreview }: OrderSpecificationsProps) {
    if (!order.specifications || Object.keys(order.specifications).length === 0) {
        return null;
    }

    const isFashion = Boolean(order.order_type?.startsWith('ai_fashion_model'));
    const isTryOn = order.order_type === 'virtual_try_on_order';
    const heading = isFashion
        ? 'AI fashion model Specification & Custom Attributes'
        : isTryOn
          ? 'Virtual Try-On Model & Garment Slots'
          : 'Order Specifications';

    return (
        <div className="space-y-2.5 rounded-xl border border-line bg-surface-2 p-3.5">
            <span className="block text-2xs font-bold uppercase tracking-wider text-primary-ink">{heading}</span>
            {isFashion && <AiFashionModelSpecs order={order} onPreview={onPreview} />}
            {isTryOn && <TryOnSpecs order={order} />}
        </div>
    );
}
