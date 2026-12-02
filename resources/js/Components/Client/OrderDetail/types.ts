import { ClientOrderItem } from '@/Components/Client/types';

export interface ClientOrderDetailModalProps {
    order: ClientOrderItem | null;
    onClose: () => void;
    onRequestCancel?: (order: ClientOrderItem) => void;
}

export interface GarmentReferenceItem {
    slot?: string;
    url: string;
    label: string;
    sublabel?: string;
}

export function formatPackageSize(bytes?: number | null): string {
    if (!bytes || bytes <= 0) {
        return '';
    }
    if (bytes >= 1024 * 1024) {
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function getOrderTypeLabel(orderType: string): string {
    if (orderType.startsWith('ai_fashion_model')) {
        return 'AI fashion model';
    }
    if (orderType === 'virtual_try_on_order') {
        return 'Virtual Try-On';
    }
    if (orderType === 'credit_purchase') {
        return 'Credit Plan';
    }
    return 'Studio Order';
}

export function isImageFileUrl(url: string): boolean {
    return /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(url);
}
