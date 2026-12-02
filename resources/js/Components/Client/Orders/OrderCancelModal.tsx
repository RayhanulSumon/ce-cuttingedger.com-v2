import React from 'react';
import { ClientOrderItem } from '@/Components/Client/types';
import { Button } from '@/Components/ui/button';

interface OrderCancelModalProps {
    order: ClientOrderItem | null;
    isCancelling: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export function OrderCancelModal({
    order,
    isCancelling,
    onClose,
    onConfirm,
}: OrderCancelModalProps) {
    if (!order) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-[600] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
            onClick={() => !isCancelling && onClose()}
        >
            <div
                className="w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <h3 className="text-base font-bold text-ink">
                    Cancel Order #{order.order_number}?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-subtle">
                    This order is still pending review and has not entered studio production yet.
                    {order.specifications?.paid_with_credits && order.specifications?.credits_spent
                        ? ` All ${Number(order.specifications.credits_spent).toLocaleString()} redeemed credits will be refunded immediately to your wallet.`
                        : ''}
                </p>
                <div className="mt-5 flex items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isCancelling}
                        onClick={onClose}
                        className="cursor-pointer text-xs"
                    >
                        Keep Order
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        disabled={isCancelling}
                        onClick={onConfirm}
                        className="cursor-pointer bg-danger text-white hover:bg-danger-hover text-xs font-bold"
                    >
                        {isCancelling ? 'Cancelling...' : 'Yes, Cancel Order'}
                    </Button>
                </div>
            </div>
        </div>
    );
}
