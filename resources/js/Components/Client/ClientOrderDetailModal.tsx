import React, { useState } from 'react';
import { XCircle } from 'lucide-react';
import { OrderDeliverablesSection } from './OrderDetail/OrderDeliverablesSection';
import { OrderDetailHeader } from './OrderDetail/OrderDetailHeader';
import { OrderImageLightbox } from './OrderDetail/OrderImageLightbox';
import { OrderSpecificationsSection } from './OrderDetail/OrderSpecificationsSection';
import { ClientOrderDetailModalProps } from './OrderDetail/types';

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
                <OrderDetailHeader order={order} onClose={onClose} />

                <div className="mt-5 space-y-5 text-xs">
                    <OrderSpecificationsSection order={order} onPreviewImage={setLightboxUrl} />

                    <OrderDeliverablesSection order={order} onPreviewImage={setLightboxUrl} />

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

            <OrderImageLightbox imageUrl={lightboxUrl} onClose={() => setLightboxUrl(null)} />
        </div>
    );
}
