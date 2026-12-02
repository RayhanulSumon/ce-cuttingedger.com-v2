import React from 'react';
import { X } from 'lucide-react';
import { ClientOrderItem, OrderStatusBadge } from '@/Components/Client/types';
import { getOrderTypeLabel } from './types';

interface OrderDetailHeaderProps {
    order: ClientOrderItem;
    onClose: () => void;
}

export function OrderDetailHeader({ order, onClose }: OrderDetailHeaderProps) {
    return (
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
            <div>
                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-ink px-2.5 py-0.5 text-xs font-bold text-surface">
                        #{order.order_number}
                    </span>
                    <span className="rounded-lg border border-line bg-surface-2 px-2 py-0.5 text-2xs font-bold text-ink">
                        {getOrderTypeLabel(order.order_type)}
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
    );
}
