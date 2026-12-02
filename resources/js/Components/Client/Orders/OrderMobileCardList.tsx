import React from 'react';
import { Download, Eye, XCircle } from 'lucide-react';
import { ClientOrderItem, OrderStatusBadge, formatOrderAmount } from '@/Components/Client/types';
import { Button } from '@/Components/ui/button';
import { getOrderCategoryMeta, hasOrderDeliverables, isCreditPaidOrder } from './types';

interface OrderMobileCardListProps {
    orders: ClientOrderItem[];
    onSelectOrder: (order: ClientOrderItem) => void;
    onRequestCancel: (order: ClientOrderItem) => void;
}

export function OrderMobileCardList({
    orders,
    onSelectOrder,
    onRequestCancel,
}: OrderMobileCardListProps) {
    return (
        <div className="md:hidden space-y-3">
            {orders.map((order) => {
                const isCreditOrder = isCreditPaidOrder(order);
                const categoryMeta = getOrderCategoryMeta(order.order_type);
                const hasDeliverables = hasOrderDeliverables(order);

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
                                    className={`font-extrabold tabular-nums ${
                                        isCreditOrder ? 'text-primary' : 'text-ink'
                                    }`}
                                >
                                    {formatOrderAmount(order)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-3 py-2">
                                <span className="text-2xs font-semibold uppercase tracking-wide text-faint">
                                    Date
                                </span>
                                <span className="text-muted">{order.created_at_formatted}</span>
                            </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {isCreditOrder && (
                                    <span className="rounded-md bg-primary/10 px-2 py-1 text-2xs font-semibold text-primary">
                                        Paid with Credits
                                    </span>
                                )}
                                {hasDeliverables &&
                                    (order.ai_fashion_model_download_url ? (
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
                                    ))}
                            </div>

                            <div className="flex items-center gap-2">
                                {order.status === 'pending' && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onRequestCancel(order)}
                                        className="min-h-11 cursor-pointer gap-1 border-danger/30 text-xs font-semibold text-danger hover:bg-danger-soft"
                                    >
                                        <XCircle className="h-3.5 w-3.5" />
                                        <span>Cancel</span>
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onSelectOrder(order)}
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
    );
}
