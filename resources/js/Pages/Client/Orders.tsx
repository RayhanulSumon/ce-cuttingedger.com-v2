import React, { useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Archive, Download, Eye, Images, Plus, Search, Shirt, ShoppingBag, X, XCircle } from 'lucide-react';
import { AdminPageHeader } from '@/Components/Admin/UI/AdminPageHeader';
import { ClientOrderDetailModal } from '@/Components/Client/ClientOrderDetailModal';
import {
    ClientOrderItem,
    OrderStatusBadge,
    formatOrderAmount,
} from '@/Components/Client/types';
import { SeoHead } from '@/Components/Common/SeoHead';
import { Button } from '@/Components/ui/button';
import { getClientLayout } from '@/Layouts/Client/ClientLayout';

type OrderStatusFilter = 'all' | 'in_progress' | 'completed' | 'cancelled' | 'gallery';
type OrderCategoryFilter = 'all' | 'ai_fashion_model' | 'virtual_try_on';

function getOrderCategoryMeta(orderType: string): { label: string; className: string } {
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

const IN_PROGRESS_STATUSES: ClientOrderItem['status'][] = ['pending', 'in_production', 'review'];

interface ClientOrdersProps {
    orders: ClientOrderItem[];
}

export default function ClientOrders({ orders = [] }: ClientOrdersProps) {
    const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('all');
    const [categoryFilter, setCategoryFilter] = useState<OrderCategoryFilter>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<ClientOrderItem | null>(null);
    const [orderToCancel, setOrderToCancel] = useState<ClientOrderItem | null>(null);
    const [isCancelling, setIsCancelling] = useState(false);
    const [lightboxAsset, setLightboxAsset] = useState<{ url: string; orderNumber: string } | null>(null);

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

    const galleryAssets = useMemo(() => {
        const items: Array<{
            url: string;
            orderId: number;
            orderNumber: string;
            serviceName: string;
            zipUrl?: string | null;
            index: number;
        }> = [];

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

    const metrics = useMemo(() => {
        const inProgressCount = orders.filter((o) =>
            IN_PROGRESS_STATUSES.includes(o.status)
        ).length;
        const completedCount = orders.filter((o) => o.status === 'completed').length;
        const cancelledCount = orders.filter((o) => o.status === 'cancelled').length;
        const deliverablesCount = orders.filter(
            (o) =>
                Boolean(o.ai_fashion_model_download_url) ||
                (Array.isArray(o.completed_files) && o.completed_files.length > 0)
        ).length;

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
            if (categoryFilter === 'ai_fashion_model' && !order.order_type.startsWith('ai_fashion_model')) {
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

    return (
        <>
            <SeoHead
                title="Orders — Client Workspace"
                description="Track your submitted studio orders, turnaround times, and downloadable deliverables."
            />

            <AdminPageHeader
                title="My Orders"
                description="Track your submitted studio orders, turnaround times, and downloadable deliverables."
                actionLabel="New Order"
                actionHref="/capabilities"
            />

            <div className="space-y-6">
                {/* 4 Summary KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-1.5 rounded-2xl border border-primary/30 bg-surface p-5 shadow-xs">
                        <span className="block text-xs font-semibold text-subtle">
                            Total Orders
                        </span>
                        <div className="text-3xl font-extrabold tabular-nums text-ink">
                            {orders.length.toLocaleString()}
                        </div>
                        <span className="block text-xs text-subtle">
                            Submitted orders
                        </span>
                    </div>

                    <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                        <span className="block text-xs font-semibold text-subtle">
                            In Progress
                        </span>
                        <div className="text-3xl font-extrabold tabular-nums text-warning">
                            {metrics.inProgressCount.toLocaleString()}
                        </div>
                        <span className="block text-xs text-subtle">
                            Pending, in production &amp; QA
                        </span>
                    </div>

                    <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                        <span className="block text-xs font-semibold text-subtle">
                            Completed
                        </span>
                        <div className="text-3xl font-extrabold tabular-nums text-success">
                            {metrics.completedCount.toLocaleString()}
                        </div>
                        <span className="block text-xs text-subtle">
                            Finished studio orders
                        </span>
                    </div>

                    <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                        <span className="block text-xs font-semibold text-subtle">
                            Deliverables Ready
                        </span>
                        <div className="text-3xl font-extrabold tabular-nums text-ink">
                            {metrics.deliverablesCount.toLocaleString()}
                        </div>
                        <span className="block text-xs text-subtle">
                            Orders with files to download
                        </span>
                    </div>
                </div>

                {/* Compact Filter & Search Bar */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        {(
                            [
                                { id: 'all', label: `All (${orders.length})` },
                                {
                                    id: 'in_progress',
                                    label: `In Progress (${metrics.inProgressCount})`,
                                },
                                {
                                    id: 'completed',
                                    label: `Completed (${metrics.completedCount})`,
                                },
                                {
                                    id: 'cancelled',
                                    label: `Cancelled (${metrics.cancelledCount})`,
                                },
                                {
                                    id: 'gallery',
                                    label: `Asset Gallery (${galleryAssets.length})`,
                                },
                            ] as const
                        ).map((pill) => (
                            <button
                                key={pill.id}
                                type="button"
                                onClick={() => setStatusFilter(pill.id)}
                                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all ${statusFilter === pill.id
                                    ? 'bg-primary text-primary-foreground'
                                    : 'border border-line bg-surface text-muted hover:text-ink'
                                    }`}
                            >
                                {pill.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        {statusFilter !== 'gallery' && (
                            <select
                                value={categoryFilter}
                                onChange={(e) =>
                                    setCategoryFilter(e.target.value as OrderCategoryFilter)
                                }
                                aria-label="Filter by service category"
                                className="h-9 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink focus:border-ring focus:outline-none"
                            >
                                <option value="all">All Categories</option>
                                <option value="ai_fashion_model">AI fashion models</option>
                                <option value="virtual_try_on">Virtual Try-On</option>
                            </select>
                        )}
                        <div className="relative flex-1 sm:w-56">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search order # or service..."
                                aria-label="Search orders"
                                className="w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 text-xs text-ink placeholder:text-faint focus:border-ring focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Asset Gallery View OR Structured Orders */}
                {statusFilter === 'gallery' ? (
                    galleryAssets.length > 0 ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {galleryAssets
                                    .filter((asset) => {
                                        const needle = searchTerm.trim().toLowerCase();
                                        if (!needle) return true;
                                        return (
                                            asset.orderNumber.toLowerCase().includes(needle) ||
                                            asset.serviceName.toLowerCase().includes(needle)
                                        );
                                    })
                                    .map((asset) => {
                                        const isImage = /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(
                                            asset.url
                                        );
                                        return (
                                            <div
                                                key={`${asset.orderId}-${asset.index}-${asset.url}`}
                                                className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs flex flex-col justify-between"
                                            >
                                                {isImage ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setLightboxAsset({
                                                                url: asset.url,
                                                                orderNumber: asset.orderNumber,
                                                            })
                                                        }
                                                        className="group relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-surface-2"
                                                    >
                                                        <img
                                                            src={asset.url}
                                                            alt={`${asset.serviceName} #${asset.index}`}
                                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                        />
                                                        <span className="absolute left-2.5 top-2.5 rounded-full bg-ink/80 px-2 py-0.5 text-2xs font-bold text-white">
                                                            #{asset.orderNumber}
                                                        </span>
                                                        <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-ink/75 px-2 py-0.5 text-2xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                                                            <Eye size={11} />
                                                            Preview
                                                        </span>
                                                    </button>
                                                ) : (
                                                    <div className="flex aspect-[4/5] items-center justify-center bg-surface-2 text-xs font-semibold text-subtle">
                                                        Deliverable #{asset.index}
                                                    </div>
                                                )}

                                                <div className="space-y-2 p-3 border-t border-line">
                                                    <div>
                                                        <p className="truncate text-xs font-bold text-ink">
                                                            {asset.serviceName}
                                                        </p>
                                                        <p className="text-2xs text-subtle">
                                                            Output #{asset.index}
                                                        </p>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <a
                                                            href={asset.url}
                                                            download
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-2xs font-bold text-ink hover:bg-surface-3"
                                                        >
                                                            <Download size={11} />
                                                            Save
                                                        </a>
                                                        {asset.zipUrl && (
                                                            <a
                                                                href={asset.zipUrl}
                                                                title="Bulk ZIP download for this order"
                                                                className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-2xs font-bold text-ink hover:bg-surface-3"
                                                            >
                                                                <Archive size={11} />
                                                                ZIP
                                                            </a>
                                                        )}
                                                    </div>
                                                    {isImage && (
                                                        <Link
                                                            href={`/portal/capabilities/virtual-try-on?model_image=${encodeURIComponent(asset.url)}`}
                                                            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-2xs font-bold text-primary-ink transition-colors hover:bg-primary hover:text-primary-foreground"
                                                        >
                                                            <Shirt size={12} />
                                                            Use in Virtual Try-On
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                            <div className="space-y-3 p-10 sm:p-12 text-center">
                                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-surface-2 text-subtle">
                                    <Images className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-ink">
                                        No completed assets in gallery yet
                                    </p>
                                    <p className="mx-auto mt-1 max-w-md text-xs text-subtle">
                                        Once your AI fashion model or Try-On orders are completed, all final images will appear here for preview, ZIP download, and cross-service reuse.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )
                ) : filteredOrders.length > 0 ? (
                    <>
                        {/* Mobile Card Stack (< md) */}
                        <div className="md:hidden space-y-3">
                            {filteredOrders.map((order) => {
                                const isCreditOrder =
                                    order.order_type === 'credit_usage' ||
                                    Boolean(order.specifications?.paid_with_credits);
                                const categoryMeta = getOrderCategoryMeta(order.order_type);
                                const hasDeliverables =
                                    Boolean(order.ai_fashion_model_download_url) ||
                                    (Array.isArray(order.completed_files) &&
                                        order.completed_files.length > 0);

                                return (
                                    <div
                                        key={order.id}
                                        className="rounded-2xl border border-line bg-surface p-4 shadow-xs"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-subtle">
                                                    <span>#{order.order_number}</span>
                                                    <span
                                                        className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold ${categoryMeta.className}`}
                                                    >
                                                        {categoryMeta.label}
                                                    </span>
                                                </div>
                                                <div className="mt-0.5 text-sm font-bold text-ink break-words">
                                                    {order.service_name}
                                                </div>
                                            </div>
                                            <div className="shrink-0">
                                                <OrderStatusBadge status={order.status} />
                                            </div>
                                        </div>

                                        <div className="mt-3 divide-y divide-line border-t border-line text-xs">
                                            <div className="flex items-center justify-between gap-3 py-2">
                                                <span className="text-2xs font-semibold uppercase tracking-wide text-faint">
                                                    Assets &amp; Turnaround
                                                </span>
                                                <span className="text-right font-medium text-ink-2">
                                                    {order.quantity.toLocaleString()} asset(s) · {order.turnaround}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-3 py-2">
                                                <span className="text-2xs font-semibold uppercase tracking-wide text-faint">
                                                    Amount
                                                </span>
                                                <span
                                                    className={`font-extrabold tabular-nums ${isCreditOrder ? 'text-primary' : 'text-ink'
                                                        }`}
                                                >
                                                    {formatOrderAmount(order)}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-3 py-2">
                                                <span className="text-2xs font-semibold uppercase tracking-wide text-faint">
                                                    Date
                                                </span>
                                                <span className="text-muted">
                                                    {order.created_at_formatted}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {isCreditOrder && (
                                                    <span className="rounded-md bg-primary/10 px-2 py-1 text-2xs font-semibold text-primary">
                                                        Paid with Credits
                                                    </span>
                                                )}
                                                {hasDeliverables && (
                                                    order.ai_fashion_model_download_url ? (
                                                        <a
                                                            href={order.ai_fashion_model_download_url}
                                                            className="inline-flex items-center gap-1 rounded-lg bg-success px-2.5 py-1.5 text-2xs font-bold text-white hover:bg-success/90"
                                                        >
                                                            <Download className="h-3 w-3" />
                                                            <span>Download ZIP</span>
                                                        </a>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded-lg border border-success/25 bg-success-soft px-2 py-1 text-2xs font-semibold text-success">
                                                            <Download className="h-3 w-3" />
                                                            <span>{order.completed_files.length} Ready</span>
                                                        </span>
                                                    )
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {order.status === 'pending' && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setOrderToCancel(order)}
                                                        className="min-h-11 cursor-pointer gap-1 border-danger/30 text-xs font-semibold text-danger hover:bg-danger-soft"
                                                    >
                                                        <XCircle className="h-3.5 w-3.5" />
                                                        <span>Cancel</span>
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setSelectedOrder(order)}
                                                    className="min-h-11 flex-1 sm:flex-none cursor-pointer gap-1.5 px-4 text-xs font-semibold"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                    <span>View Details</span>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Desktop Table Card (md+) */}
                        <div className="hidden md:block overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-line bg-surface-2 text-2xs font-bold uppercase tracking-wider text-subtle">
                                        <tr>
                                            <th className="px-5 py-3.5">Order #</th>
                                            <th className="px-5 py-3.5">Service</th>
                                            <th className="px-5 py-3.5">Turnaround</th>
                                            <th className="px-5 py-3.5">Amount</th>
                                            <th className="px-5 py-3.5">Status</th>
                                            <th className="px-5 py-3.5">Date</th>
                                            <th className="px-5 py-3.5 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-line">
                                        {filteredOrders.map((order) => {
                                            const isCreditOrder =
                                                order.order_type === 'credit_usage' ||
                                                Boolean(order.specifications?.paid_with_credits);
                                            const categoryMeta = getOrderCategoryMeta(order.order_type);
                                            const hasDeliverables =
                                                Boolean(order.ai_fashion_model_download_url) ||
                                                (Array.isArray(order.completed_files) &&
                                                    order.completed_files.length > 0);

                                            return (
                                                <tr
                                                    key={order.id}
                                                    className="transition-colors hover:bg-surface-2"
                                                >
                                                    <td className="whitespace-nowrap px-5 py-4">
                                                        <div className="font-bold text-ink">
                                                            #{order.order_number}
                                                        </div>
                                                        <span
                                                            className={`mt-1 inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold ${categoryMeta.className}`}
                                                        >
                                                            {categoryMeta.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <div className="text-sm font-bold text-ink">
                                                            {order.service_name}
                                                        </div>
                                                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-subtle">
                                                            <span>
                                                                {order.quantity.toLocaleString()} asset(s) ·{' '}
                                                                {order.uploaded_count} file(s)
                                                            </span>
                                                            {isCreditOrder && (
                                                                <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-2xs font-semibold text-primary">
                                                                    Paid with Credits
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-5 py-4 font-medium text-ink-2">
                                                        {order.turnaround}
                                                    </td>
                                                    <td className="whitespace-nowrap px-5 py-4">
                                                        <span
                                                            className={`font-extrabold tabular-nums ${isCreditOrder ? 'text-primary' : 'text-ink'
                                                                }`}
                                                        >
                                                            {formatOrderAmount(order)}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-5 py-4">
                                                        <OrderStatusBadge status={order.status} />
                                                    </td>
                                                    <td className="whitespace-nowrap px-5 py-4 text-subtle">
                                                        {order.created_at_formatted}
                                                    </td>
                                                    <td className="whitespace-nowrap px-5 py-4 text-right">
                                                        <div className="inline-flex items-center justify-end gap-2">
                                                            {hasDeliverables && (
                                                                order.ai_fashion_model_download_url ? (
                                                                    <a
                                                                        href={order.ai_fashion_model_download_url}
                                                                        className="inline-flex items-center gap-1 rounded-lg bg-success px-2.5 py-1.5 text-2xs font-bold text-white hover:bg-success/90"
                                                                    >
                                                                        <Download className="h-3 w-3" />
                                                                        <span>ZIP</span>
                                                                    </a>
                                                                ) : (
                                                                    <span
                                                                        title="Deliverables ready"
                                                                        className="inline-flex items-center gap-1 rounded-lg border border-success/25 bg-success-soft px-2 py-1 text-2xs font-semibold text-success"
                                                                    >
                                                                        <Download className="h-3 w-3" />
                                                                        <span>{order.completed_files.length}</span>
                                                                    </span>
                                                                )
                                                            )}
                                                            {order.status === 'pending' && (
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => setOrderToCancel(order)}
                                                                    className="cursor-pointer gap-1 border-danger/30 text-xs text-danger hover:bg-danger-soft"
                                                                >
                                                                    <XCircle className="h-3.5 w-3.5" />
                                                                    <span>Cancel</span>
                                                                </Button>
                                                            )}
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => setSelectedOrder(order)}
                                                                className="cursor-pointer gap-1 text-xs"
                                                            >
                                                                <Eye className="h-3.5 w-3.5" />
                                                                <span>View</span>
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                ) : orders.length === 0 ? (
                    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                        <div className="space-y-3 p-10 sm:p-12 text-center">
                            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                <ShoppingBag className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-ink">No orders yet</p>
                                <p className="mx-auto mt-1 max-w-md text-xs text-subtle">
                                    Explore our studio capabilities to place a new order.
                                </p>
                            </div>
                            <Link
                                href="/capabilities"
                                className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                <span>Browse Services &amp; Start Order</span>
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                        <div className="space-y-3 p-10 sm:p-12 text-center">
                            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-surface-2 text-subtle">
                                <Search className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-ink">No matching orders</p>
                                <p className="mx-auto mt-1 max-w-md text-xs text-subtle">
                                    Try clearing your search or switching the status filter.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setStatusFilter('all');
                                    setSearchTerm('');
                                }}
                                className="min-h-11 sm:min-h-9 cursor-pointer text-xs font-semibold"
                            >
                                Clear Filters
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <ClientOrderDetailModal
                order={selectedOrder}
                onClose={() => setSelectedOrder(null)}
                onRequestCancel={(order) => setOrderToCancel(order)}
            />

            {orderToCancel && (
                <div
                    className="fixed inset-0 z-[600] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
                    onClick={() => !isCancelling && setOrderToCancel(null)}
                >
                    <div
                        className="w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-base font-bold text-ink">
                            Cancel Order #{orderToCancel.order_number}?
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-subtle">
                            This order is still pending review and has not entered studio production yet.
                            {orderToCancel.specifications?.paid_with_credits &&
                            orderToCancel.specifications?.credits_spent
                                ? ` All ${Number(orderToCancel.specifications.credits_spent).toLocaleString()} redeemed credits will be refunded immediately to your wallet.`
                                : ''}
                        </p>
                        <div className="mt-5 flex items-center justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isCancelling}
                                onClick={() => setOrderToCancel(null)}
                                className="cursor-pointer text-xs"
                            >
                                Keep Order
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                disabled={isCancelling}
                                onClick={handleConfirmCancel}
                                className="cursor-pointer bg-danger text-white hover:bg-danger-hover text-xs font-bold"
                            >
                                {isCancelling ? 'Cancelling...' : 'Yes, Cancel Order'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {lightboxAsset && (
                <div
                    className="fixed inset-0 z-[600] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
                    onClick={() => setLightboxAsset(null)}
                >
                    <div
                        className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setLightboxAsset(null)}
                            aria-label="Close asset preview"
                            className="absolute right-4 top-4 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-ink/80 text-white hover:bg-ink"
                        >
                            <X size={16} />
                        </button>
                        <img
                            src={lightboxAsset.url}
                            alt={`Order #${lightboxAsset.orderNumber} deliverable`}
                            className="max-h-[78vh] w-auto rounded-xl object-contain"
                        />
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                            <span className="text-xs font-bold text-subtle">
                                Order #{lightboxAsset.orderNumber}
                            </span>
                            <div className="flex items-center gap-2">
                                <a
                                    href={lightboxAsset.url}
                                    download
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 py-1.5 text-xs font-bold text-ink hover:bg-surface-3"
                                >
                                    <Download size={13} />
                                    Download
                                </a>
                                <Link
                                    href={`/portal/capabilities/virtual-try-on?model_image=${encodeURIComponent(lightboxAsset.url)}`}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover"
                                >
                                    <Shirt size={13} />
                                    Use in Virtual Try-On
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

ClientOrders.layout = getClientLayout;
