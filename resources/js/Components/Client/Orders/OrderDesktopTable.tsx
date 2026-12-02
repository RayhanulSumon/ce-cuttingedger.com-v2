import React from 'react';
import { Download, Eye, XCircle } from 'lucide-react';
import { ClientOrderItem, OrderStatusBadge, formatOrderAmount } from '@/Components/Client/types';
import { Button } from '@/Components/ui/button';
import { getOrderCategoryMeta, hasOrderDeliverables, isCreditPaidOrder } from './types';

interface OrderDesktopTableProps {
    orders: ClientOrderItem[];
    onSelectOrder: (order: ClientOrderItem) => void;
    onRequestCancel: (order: ClientOrderItem) => void;
}

export function OrderDesktopTable({
    orders,
    onSelectOrder,
    onRequestCancel,
}: OrderDesktopTableProps) {
    return (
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
                        {orders.map((order) => {
                            const isCreditOrder = isCreditPaidOrder(order);
                            const categoryMeta = getOrderCategoryMeta(order.order_type);
                            const hasDeliverables = hasOrderDeliverables(order);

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
                                            className={`font-extrabold tabular-nums ${
                                                isCreditOrder ? 'text-primary' : 'text-ink'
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
                                            {hasDeliverables &&
                                                (order.ai_fashion_model_download_url ? (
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
                                                ))}
                                            {order.status === 'pending' && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onRequestCancel(order)}
                                                    className="cursor-pointer gap-1 border-danger/30 text-xs text-danger hover:bg-danger-soft"
                                                >
                                                    <XCircle className="h-3.5 w-3.5" />
                                                    <span>Cancel</span>
                                                </Button>
                                            )}
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onSelectOrder(order)}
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
    );
}
