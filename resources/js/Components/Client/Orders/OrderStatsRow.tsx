import React from 'react';
import { OrderMetrics } from './types';

interface OrderStatsRowProps {
    totalOrders: number;
    metrics: OrderMetrics;
}

export function OrderStatsRow({ totalOrders, metrics }: OrderStatsRowProps) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5 rounded-2xl border border-primary/30 bg-surface p-5 shadow-xs">
                <span className="block text-xs font-semibold text-subtle">Total Orders</span>
                <div className="text-3xl font-extrabold tabular-nums text-ink">
                    {totalOrders.toLocaleString()}
                </div>
                <span className="block text-xs text-subtle">Submitted orders</span>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <span className="block text-xs font-semibold text-subtle">In Progress</span>
                <div className="text-3xl font-extrabold tabular-nums text-warning">
                    {metrics.inProgressCount.toLocaleString()}
                </div>
                <span className="block text-xs text-subtle">
                    Pending, in production &amp; QA
                </span>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <span className="block text-xs font-semibold text-subtle">Completed</span>
                <div className="text-3xl font-extrabold tabular-nums text-success">
                    {metrics.completedCount.toLocaleString()}
                </div>
                <span className="block text-xs text-subtle">Finished studio orders</span>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <span className="block text-xs font-semibold text-subtle">Deliverables Ready</span>
                <div className="text-3xl font-extrabold tabular-nums text-ink">
                    {metrics.deliverablesCount.toLocaleString()}
                </div>
                <span className="block text-xs text-subtle">Orders with files to download</span>
            </div>
        </div>
    );
}
