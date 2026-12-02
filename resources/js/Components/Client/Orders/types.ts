import { ClientOrderItem } from '@/Components/Client/types';

export type OrderStatusFilter = 'all' | 'in_progress' | 'completed' | 'cancelled' | 'gallery';
export type OrderCategoryFilter = 'all' | 'ai_fashion_model' | 'virtual_try_on';

export interface OrderMetrics {
    inProgressCount: number;
    completedCount: number;
    cancelledCount: number;
    deliverablesCount: number;
}

export interface GalleryAssetItem {
    url: string;
    orderId: number;
    orderNumber: string;
    serviceName: string;
    zipUrl?: string | null;
    index: number;
}

export interface LightboxAsset {
    url: string;
    orderNumber: string;
}

export interface OrderCategoryMeta {
    label: string;
    className: string;
}

export const IN_PROGRESS_STATUSES: ClientOrderItem['status'][] = [
    'pending',
    'in_production',
    'review',
];

export function getOrderCategoryMeta(orderType: string): OrderCategoryMeta {
    if (orderType.startsWith('ai_fashion_model')) {
        return {
            label: 'AI fashion model',
            className: 'border-primary/25 bg-primary/10 text-primary-ink',
        };
    }
    if (orderType === 'virtual_try_on_order') {
        return {
            label: 'Virtual Try-On',
            className: 'border-info/25 bg-info-soft text-info',
        };
    }
    if (orderType === 'credit_purchase') {
        return {
            label: 'Credit Plan',
            className: 'border-success/25 bg-success-soft text-success',
        };
    }
    if (orderType === 'credit_usage') {
        return {
            label: 'Credit Order',
            className: 'border-primary/25 bg-primary/10 text-primary',
        };
    }
    return {
        label: 'Studio Order',
        className: 'border-line bg-surface-2 text-subtle',
    };
}

export function isCreditPaidOrder(order: ClientOrderItem): boolean {
    return order.order_type === 'credit_usage' || Boolean(order.specifications?.paid_with_credits);
}

export function hasOrderDeliverables(order: ClientOrderItem): boolean {
    return (
        Boolean(order.ai_fashion_model_download_url) ||
        (Array.isArray(order.completed_files) && order.completed_files.length > 0)
    );
}
