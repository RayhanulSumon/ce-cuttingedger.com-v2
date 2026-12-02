import React from 'react';
import { Link } from '@inertiajs/react';
import { Plus, Search, ShoppingBag } from 'lucide-react';
import { Button } from '@/Components/ui/button';

interface OrderEmptyStateProps {
    hasAnyOrders: boolean;
    onClearFilters: () => void;
}

export function OrderEmptyState({ hasAnyOrders, onClearFilters }: OrderEmptyStateProps) {
    if (!hasAnyOrders) {
        return (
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
        );
    }

    return (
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
                    onClick={onClearFilters}
                    className="min-h-11 sm:min-h-9 cursor-pointer text-xs font-semibold"
                >
                    Clear Filters
                </Button>
            </div>
        </div>
    );
}
