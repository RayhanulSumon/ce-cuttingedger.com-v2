import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, ChevronRight, Plus, ShoppingBag } from 'lucide-react';
import {
    ClientOrderItem,
    OrderStatusBadge,
    formatOrderAmount,
} from '@/Components/Client/types';
import { Button } from '@/Components/ui/button';

interface RecentOrdersCardProps {
    orders: ClientOrderItem[];
    onSelectOrder: (order: ClientOrderItem) => void;
}

/** Latest orders list with an inviting empty state. */
export function RecentOrdersCard({ orders, onSelectOrder }: RecentOrdersCardProps) {
    return (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <div>
                    <h2 className="text-base font-bold text-ink">Recent Orders</h2>
                    <p className="text-xs text-subtle">Specifications, uploaded files, and production status</p>
                </div>
                {orders.length > 0 && (
                    <Link
                        href="/portal/orders"
                        preserveScroll
                        prefetch
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                        View all ({orders.length})
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                )}
            </header>

            {orders.length > 0 ? (
                <ul className="divide-y divide-line">
                    {orders.slice(0, 6).map((order) => (
                        <li key={order.id}>
                            <button
                                type="button"
                                onClick={() => onSelectOrder(order)}
                                className="flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none sm:px-6"
                            >
                                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary sm:flex">
                                    <ShoppingBag className="h-4 w-4" />
                                </span>
                                <div className="min-w-0 flex-1 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="truncate text-sm font-bold text-ink">
                                            {order.service_name}
                                        </span>
                                        <OrderStatusBadge status={order.status} />
                                    </div>
                                    <p className="truncate text-xs text-subtle">
                                        #{order.order_number} • {order.created_at_formatted} • {order.turnaround} •{' '}
                                        {order.uploaded_count} file(s)
                                    </p>
                                </div>
                                <div className="shrink-0 text-right">
                                    <span className="block text-2xs font-semibold uppercase text-faint">Amount</span>
                                    <span className="text-sm font-bold tabular-nums text-ink">
                                        {formatOrderAmount(order)}
                                    </span>
                                </div>
                                <ChevronRight className="h-4 w-4 shrink-0 text-faint" />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                        <ShoppingBag className="h-5 w-5" />
                    </span>
                    <div>
                        <p className="text-sm font-bold text-ink">No orders yet</p>
                        <p className="mx-auto mt-1 max-w-sm text-xs text-subtle">
                            Explore our studio capabilities to place your first order.
                        </p>
                    </div>
                    <Link href="/capabilities">
                        <Button className="cursor-pointer gap-1.5 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
                            <Plus className="h-4 w-4" />
                            Browse Services &amp; Start Order
                        </Button>
                    </Link>
                </div>
            )}
        </section>
    );
}
