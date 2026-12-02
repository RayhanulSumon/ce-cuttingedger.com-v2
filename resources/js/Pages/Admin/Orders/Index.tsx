import React, { useEffect, useMemo, useState } from 'react';
import { AdminDataTable } from '@/Components/Admin/UI/AdminDataTable';
import { AdminPageHeader } from '@/Components/Admin/UI/AdminPageHeader';
import { DeleteOrderDialog, ImagePreviewDialog } from '@/Components/Admin/Orders/OrderDialogs';
import { OrderDetailDialog } from '@/Components/Admin/Orders/OrderDetailDialog';
import {
    OrderPagination,
    OrderSearchBar,
    OrderStatusCards,
    OrderTypeTabs,
} from '@/Components/Admin/Orders/OrderFilterControls';
import { buildOrderColumns } from '@/Components/Admin/Orders/orderColumns';
import { OrderItem, OrdersPageProps } from '@/Components/Admin/Orders/types';
import { useOrderActions } from '@/Components/Admin/Orders/useOrderActions';
import { useOrderFilters } from '@/Components/Admin/Orders/useOrderFilters';
import { AdminLayout } from '@/Layouts/Admin/AdminLayout';

export default function OrdersIndex({ orders, stats, ...filters }: OrdersPageProps) {
    const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [orderToDelete, setOrderToDelete] = useState<OrderItem | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const { filterByStatus, filterByType, search, goToPage } = useOrderFilters(filters);
    const actions = useOrderActions();

    useEffect(() => {
        if (!selectedOrder) return;
        const fresh = orders.data.find((order) => order.id === selectedOrder.id);
        if (fresh) {
            setSelectedOrder(fresh);
        }
    }, [orders.data]);

    const columns = useMemo(
        () =>
            buildOrderColumns({
                onReview: (order) => {
                    setSelectedOrder(order);
                    setIsDetailOpen(true);
                },
                onQuickStatus: (orderId, status) => actions.updateStatus(orderId, status),
                onDelete: setOrderToDelete,
            }),
        []
    );

    const confirmDelete = () => {
        if (orderToDelete) {
            actions.deleteOrder(orderToDelete.id, () => setOrderToDelete(null));
        }
    };

    return (
        <AdminLayout title="Orders">
            <div className="space-y-6">
                <AdminPageHeader
                    title="Orders"
                    description="Manage AI fashion model orders, Virtual Try-On orders, credit orders, inspect client uploads, and download production assets."
                />

                <OrderStatusCards stats={stats} currentStatus={filters.currentStatus} onSelect={filterByStatus} />
                <OrderTypeTabs stats={stats} currentType={filters.currentType} onSelect={filterByType} />
                <OrderSearchBar searchTerm={filters.searchTerm} orders={orders} onSearch={search} />

                <AdminDataTable
                    columns={columns}
                    data={orders.data}
                    pageSize={orders.per_page || 15}
                    emptyMessage="No orders match the current filters."
                />

                <OrderPagination orders={orders} onPageChange={goToPage} />
            </div>

            <OrderDetailDialog
                order={selectedOrder}
                open={isDetailOpen}
                onOpenChange={(open) => {
                    setIsDetailOpen(open);
                    if (!open) setSelectedOrder(null);
                }}
                onPreview={setPreviewImage}
            />
            <ImagePreviewDialog src={previewImage} onClose={() => setPreviewImage(null)} />
            <DeleteOrderDialog order={orderToDelete} onCancel={() => setOrderToDelete(null)} onConfirm={confirmDelete} />
        </AdminLayout>
    );
}
