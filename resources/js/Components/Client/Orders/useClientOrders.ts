import { useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import { ClientOrderItem } from '@/Components/Client/types';
import {
    GalleryAssetItem,
    IN_PROGRESS_STATUSES,
    LightboxAsset,
    OrderCategoryFilter,
    OrderMetrics,
    OrderStatusFilter,
    hasOrderDeliverables,
} from './types';

export function useClientOrders(orders: ClientOrderItem[]) {
    const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('all');
    const [categoryFilter, setCategoryFilter] = useState<OrderCategoryFilter>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<ClientOrderItem | null>(null);
    const [orderToCancel, setOrderToCancel] = useState<ClientOrderItem | null>(null);
    const [isCancelling, setIsCancelling] = useState(false);
    const [lightboxAsset, setLightboxAsset] = useState<LightboxAsset | null>(null);

    const handleConfirmCancel = () => {
        if (!orderToCancel) return;
        setIsCancelling(true);
        router.post(
            `/portal/orders/${orderToCancel.id}/cancel`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setOrderToCancel(null);
                    setSelectedOrder(null);
                },
                onFinish: () => setIsCancelling(false),
            }
        );
    };

    const clearFilters = () => {
        setStatusFilter('all');
        setSearchTerm('');
    };

    const galleryAssets = useMemo<GalleryAssetItem[]>(() => {
        const items: GalleryAssetItem[] = [];

        orders.forEach((order) => {
            (order.completed_files ?? []).forEach((url, idx) => {
                items.push({
                    url,
                    orderId: order.id,
                    orderNumber: order.order_number,
                    serviceName: order.service_name,
                    zipUrl: order.deliverables_zip_url,
                    index: idx + 1,
                });
            });
        });

        return items;
    }, [orders]);

    const metrics = useMemo<OrderMetrics>(() => {
        const inProgressCount = orders.filter((o) =>
            IN_PROGRESS_STATUSES.includes(o.status)
        ).length;
        const completedCount = orders.filter((o) => o.status === 'completed').length;
        const cancelledCount = orders.filter((o) => o.status === 'cancelled').length;
        const deliverablesCount = orders.filter(hasOrderDeliverables).length;

        return {
            inProgressCount,
            completedCount,
            cancelledCount,
            deliverablesCount,
        };
    }, [orders]);

    const filteredOrders = useMemo(() => {
        const needle = searchTerm.trim().toLowerCase();

        return orders.filter((order) => {
            if (statusFilter === 'in_progress' && !IN_PROGRESS_STATUSES.includes(order.status)) {
                return false;
            }
            if (statusFilter === 'completed' && order.status !== 'completed') {
                return false;
            }
            if (statusFilter === 'cancelled' && order.status !== 'cancelled') {
                return false;
            }
            if (
                categoryFilter === 'ai_fashion_model' &&
                !order.order_type.startsWith('ai_fashion_model')
            ) {
                return false;
            }
            if (categoryFilter === 'virtual_try_on' && order.order_type !== 'virtual_try_on_order') {
                return false;
            }
            if (needle !== '') {
                const matchesNumber = order.order_number.toLowerCase().includes(needle);
                const matchesService = order.service_name.toLowerCase().includes(needle);
                return matchesNumber || matchesService;
            }
            return true;
        });
    }, [orders, statusFilter, categoryFilter, searchTerm]);

    return {
        statusFilter,
        setStatusFilter,
        categoryFilter,
        setCategoryFilter,
        searchTerm,
        setSearchTerm,
        selectedOrder,
        setSelectedOrder,
        orderToCancel,
        setOrderToCancel,
        isCancelling,
        lightboxAsset,
        setLightboxAsset,
        handleConfirmCancel,
        clearFilters,
        galleryAssets,
        metrics,
        filteredOrders,
    };
}
