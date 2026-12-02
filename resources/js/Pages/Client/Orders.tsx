import React from 'react';
import { ClientOrderDetailModal } from '@/Components/Client/ClientOrderDetailModal';
import { OrderAssetGallery } from '@/Components/Client/Orders/OrderAssetGallery';
import { OrderAssetLightbox } from '@/Components/Client/Orders/OrderAssetLightbox';
import { OrderCancelModal } from '@/Components/Client/Orders/OrderCancelModal';
import { OrderDesktopTable } from '@/Components/Client/Orders/OrderDesktopTable';
import { OrderEmptyState } from '@/Components/Client/Orders/OrderEmptyState';
import { OrderFilterBar } from '@/Components/Client/Orders/OrderFilterBar';
import { OrderMobileCardList } from '@/Components/Client/Orders/OrderMobileCardList';
import { OrderStatsRow } from '@/Components/Client/Orders/OrderStatsRow';
import { useClientOrders } from '@/Components/Client/Orders/useClientOrders';
import { ClientOrderItem } from '@/Components/Client/types';
import { PageHeader } from '@/Components/Common/PageHeader';
import { SeoHead } from '@/Components/Common/SeoHead';
import { getClientLayout } from '@/Layouts/Client/ClientLayout';

interface ClientOrdersProps {
    orders: ClientOrderItem[];
}

export default function ClientOrders({ orders = [] }: ClientOrdersProps) {
    const {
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
    } = useClientOrders(orders);

    return (
        <>
            <SeoHead
                title="Orders — Client Workspace"
                description="Track your submitted studio orders, turnaround times, and downloadable deliverables."
            />

            <PageHeader
                title="My Orders"
                description="Track your submitted studio orders, turnaround times, and downloadable deliverables."
                actionLabel="New Order"
                actionHref="/capabilities"
            />

            <div className="space-y-6">
                <OrderStatsRow totalOrders={orders.length} metrics={metrics} />

                <OrderFilterBar
                    totalOrders={orders.length}
                    metrics={metrics}
                    galleryCount={galleryAssets.length}
                    statusFilter={statusFilter}
                    onStatusChange={setStatusFilter}
                    categoryFilter={categoryFilter}
                    onCategoryChange={setCategoryFilter}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                />

                {statusFilter === 'gallery' ? (
                    <OrderAssetGallery
                        assets={galleryAssets}
                        searchTerm={searchTerm}
                        onPreviewAsset={setLightboxAsset}
                    />
                ) : filteredOrders.length > 0 ? (
                    <>
                        <OrderMobileCardList
                            orders={filteredOrders}
                            onSelectOrder={setSelectedOrder}
                            onRequestCancel={setOrderToCancel}
                        />
                        <OrderDesktopTable
                            orders={filteredOrders}
                            onSelectOrder={setSelectedOrder}
                            onRequestCancel={setOrderToCancel}
                        />
                    </>
                ) : (
                    <OrderEmptyState
                        hasAnyOrders={orders.length > 0}
                        onClearFilters={clearFilters}
                    />
                )}
            </div>

            <ClientOrderDetailModal
                order={selectedOrder}
                onClose={() => setSelectedOrder(null)}
                onRequestCancel={setOrderToCancel}
            />

            <OrderCancelModal
                order={orderToCancel}
                isCancelling={isCancelling}
                onClose={() => setOrderToCancel(null)}
                onConfirm={handleConfirmCancel}
            />

            <OrderAssetLightbox asset={lightboxAsset} onClose={() => setLightboxAsset(null)} />
        </>
    );
}

ClientOrders.layout = getClientLayout;
