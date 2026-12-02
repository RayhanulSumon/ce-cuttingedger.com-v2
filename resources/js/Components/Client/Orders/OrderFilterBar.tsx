import React from 'react';
import { Search } from 'lucide-react';
import { OrderCategoryFilter, OrderMetrics, OrderStatusFilter } from './types';

interface OrderFilterBarProps {
    totalOrders: number;
    metrics: OrderMetrics;
    galleryCount: number;
    statusFilter: OrderStatusFilter;
    onStatusChange: (status: OrderStatusFilter) => void;
    categoryFilter: OrderCategoryFilter;
    onCategoryChange: (category: OrderCategoryFilter) => void;
    searchTerm: string;
    onSearchChange: (term: string) => void;
}

export function OrderFilterBar({
    totalOrders,
    metrics,
    galleryCount,
    statusFilter,
    onStatusChange,
    categoryFilter,
    onCategoryChange,
    searchTerm,
    onSearchChange,
}: OrderFilterBarProps) {
    const statusPills: ReadonlyArray<{ id: OrderStatusFilter; label: string }> = [
        { id: 'all', label: `All (${totalOrders})` },
        { id: 'in_progress', label: `In Progress (${metrics.inProgressCount})` },
        { id: 'completed', label: `Completed (${metrics.completedCount})` },
        { id: 'cancelled', label: `Cancelled (${metrics.cancelledCount})` },
        { id: 'gallery', label: `Asset Gallery (${galleryCount})` },
    ];

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
                {statusPills.map((pill) => (
                    <button
                        key={pill.id}
                        type="button"
                        onClick={() => onStatusChange(pill.id)}
                        className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                            statusFilter === pill.id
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
                        onChange={(e) => onCategoryChange(e.target.value as OrderCategoryFilter)}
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
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search order # or service..."
                        aria-label="Search orders"
                        className="w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 text-xs text-ink placeholder:text-faint focus:border-ring focus:outline-none"
                    />
                </div>
            </div>
        </div>
    );
}
