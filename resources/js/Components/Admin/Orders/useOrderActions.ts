import { useState } from 'react';
import { router } from '@inertiajs/react';
import { OrderStatus, PaymentStatus } from './types';

/** Mutations for a single admin order (status/notes, deliverables, deletion) with pending flags. */
export function useOrderActions(onDone?: () => void) {
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [isUploadingDeliverables, setIsUploadingDeliverables] = useState(false);

    const updateStatus = (orderId: number, status: OrderStatus, paymentStatus?: PaymentStatus, notes?: string) => {
        setIsUpdatingStatus(true);
        const payload: Record<string, string> = { status };
        if (paymentStatus !== undefined) payload.payment_status = paymentStatus;
        if (notes !== undefined) payload.admin_notes = notes;

        router.put(`/admin/orders/${orderId}`, payload, {
            preserveScroll: true,
            onSuccess: () => onDone?.(),
            onFinish: () => setIsUpdatingStatus(false),
        });
    };

    const uploadDeliverables = (orderId: number, files: File[], markCompleted: boolean, onUploaded: () => void) => {
        if (files.length === 0) return;
        setIsUploadingDeliverables(true);
        router.post(
            `/admin/orders/${orderId}/deliverables`,
            { deliverables: files, mark_completed: markCompleted ? 1 : 0 },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    onUploaded();
                    if (markCompleted) onDone?.();
                },
                onFinish: () => setIsUploadingDeliverables(false),
            }
        );
    };

    const deleteDeliverable = (orderId: number, fileUrl: string) => {
        router.delete(`/admin/orders/${orderId}/deliverables`, {
            data: { file_url: fileUrl },
            preserveScroll: true,
        });
    };

    const deleteOrder = (orderId: number, onDeleted: () => void) => {
        router.delete(`/admin/orders/${orderId}`, {
            preserveScroll: true,
            onSuccess: onDeleted,
        });
    };

    return { isUpdatingStatus, isUploadingDeliverables, updateStatus, uploadDeliverables, deleteDeliverable, deleteOrder };
}
