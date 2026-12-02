import { useState } from 'react';
import { router } from '@inertiajs/react';
import { CreditPurchaseItem } from './types';

/** Mutations for approving, updating, and deleting admin credit purchases. */
export function useCreditPurchaseActions(onMutationSuccess?: () => void) {
    const [isProcessing, setIsProcessing] = useState(false);

    const approvePurchase = (purchase: CreditPurchaseItem, notes?: string) => {
        setIsProcessing(true);
        router.post(
            `/admin/credit-purchases/${purchase.id}/approve`,
            notes !== undefined ? { admin_notes: notes } : {},
            {
                preserveScroll: true,
                onSuccess: () => onMutationSuccess?.(),
                onFinish: () => setIsProcessing(false),
            }
        );
    };

    const updatePurchase = (
        purchaseId: number,
        newStatus: string,
        newPaymentStatus?: string,
        notes?: string
    ) => {
        setIsProcessing(true);
        const payload: Record<string, string> = {
            status: newStatus,
        };
        if (newPaymentStatus !== undefined) {
            payload.payment_status = newPaymentStatus;
        }
        if (notes !== undefined) {
            payload.admin_notes = notes;
        }

        router.put(`/admin/credit-purchases/${purchaseId}`, payload, {
            preserveScroll: true,
            onSuccess: () => onMutationSuccess?.(),
            onFinish: () => setIsProcessing(false),
        });
    };

    const deletePurchase = (purchaseId: number, onDeleted: () => void) => {
        router.delete(`/admin/credit-purchases/${purchaseId}`, {
            preserveScroll: true,
            onSuccess: onDeleted,
        });
    };

    return {
        isProcessing,
        approvePurchase,
        updatePurchase,
        deletePurchase,
    };
}
