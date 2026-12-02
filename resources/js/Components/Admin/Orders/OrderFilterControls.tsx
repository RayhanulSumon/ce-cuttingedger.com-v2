import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { cn } from '@/lib/utils';
import { OrderStats, OrdersPagination } from './types';

interface StatusCardsProps {
    stats: OrderStats;
    currentStatus?: string;
    onSelect: (status?: string) => void;
}

const STATUS_CARDS = [
    { key: undefined, label: 'All Orders', statKey: 'total', tone: 'text-ink', labelTone: 'text-subtle', active: 'border-primary bg-surface ring-primary/15' },
    { key: 'pending', label: 'Pending Review', statKey: 'pending', tone: 'text-warning', labelTone: 'text-warning', active: 'border-warning/40 bg-warning-soft ring-warning/15' },
    { key: 'in_production', label: 'In Production', statKey: 'in_production', tone: 'text-info', labelTone: 'text-info', active: 'border-info/40 bg-info-soft ring-info/15' },
    { key: 'completed', label: 'Completed', statKey: 'completed', tone: 'text-success', labelTone: 'text-success', active: 'border-success/40 bg-success-soft ring-success/15' },
] as const;

/** Clickable status summary cards plus a paid-revenue tile. */
export function OrderStatusCards({ stats, currentStatus, onSelect }: StatusCardsProps) {
    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {STATUS_CARDS.map((card) => {
                const isActive = (currentStatus || undefined) === card.key;
                return (
                    <button
                        key={card.key ?? 'all'}
                        type="button"
                        onClick={() => onSelect(card.key)}
                        className={cn(
                            'cursor-pointer rounded-2xl border p-3.5 text-left transition-all',
                            isActive ? `${card.active} shadow-xs ring-2` : 'border-line bg-surface hover:border-line-strong'
                        )}
                    >
                        <span className={cn('block text-2xs font-semibold uppercase tracking-wide', card.labelTone)}>
                            {card.label}
                        </span>
                        <span className={cn('mt-0.5 block text-2xl font-extrabold tabular-nums', card.tone)}>
                            {stats[card.statKey]}
                        </span>
                    </button>
                );
            })}
            <div className="rounded-2xl border border-line bg-surface p-3.5 text-left">
                <span className="block text-2xs font-semibold uppercase tracking-wide text-success">Paid Revenue</span>
                <span className="mt-0.5 block text-2xl font-extrabold tabular-nums text-success">
                    ${stats.total_revenue.toFixed(2)}
                </span>
            </div>
        </div>
    );
}

interface TypeTabsProps {
    stats: OrderStats;
    currentType?: string;
    onSelect: (type?: string) => void;
}

/** Order-type filter pills with counts. */
export function OrderTypeTabs({ stats, currentType, onSelect }: TypeTabsProps) {
    const tabs: { key?: string; label: string }[] = [
        { key: undefined, label: `All Orders (${stats.total})` },
        { key: 'ai_fashion_model', label: `AI fashion models (${stats.ai_fashion_model_orders ?? 0})` },
        { key: 'virtual_try_on', label: `Virtual Try-On (${stats.try_on_orders ?? 0})` },
        { key: 'credit_usage', label: `Credit Orders (${stats.credit_orders ?? 0})` },
        { key: 'free_trial', label: `Free Trials (${stats.total_trials ?? 0})` },
    ];

    return (
        <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
                const active = (currentType || undefined) === tab.key;
                return (
                    <button
                        key={tab.key ?? 'all'}
                        type="button"
                        onClick={() => onSelect(tab.key)}
                        className={cn(
                            'cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-all',
                            active
                                ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                                : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
                        )}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}

interface SearchBarProps {
    searchTerm?: string;
    orders: OrdersPagination;
    onSearch: (query: string) => void;
}

/** Server-side search form with result range summary. */
export function OrderSearchBar({ searchTerm, orders, onSearch }: SearchBarProps) {
    const [query, setQuery] = useState(searchTerm || '');

    useEffect(() => {
        setQuery(searchTerm || '');
    }, [searchTerm]);

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                onSearch(query);
            }}
            className="flex flex-wrap items-center justify-between gap-3"
        >
            <div className="flex w-full flex-wrap items-center gap-2 sm:max-w-md">
                <div className="relative min-w-[200px] flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by order #, client, email, or service..."
                        className="border-line bg-surface pl-9 text-ink"
                    />
                </div>
                <Button type="submit" variant="outline" size="sm" className="min-h-10 px-3.5 sm:min-h-9">
                    Search
                </Button>
                {(searchTerm || query) && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setQuery('');
                            onSearch('');
                        }}
                        className="min-h-10 px-3 text-subtle hover:text-ink sm:min-h-9"
                    >
                        Clear
                    </Button>
                )}
            </div>
            <div className="text-xs text-subtle">
                Showing {orders.from ?? 0}–{orders.to ?? orders.data.length} of {orders.total} orders
            </div>
        </form>
    );
}

interface PaginationProps {
    orders: OrdersPagination;
    onPageChange: (page: number) => void;
}

/** Previous / next footer, hidden for single-page results. */
export function OrderPagination({ orders, onPageChange }: PaginationProps) {
    if (orders.last_page <= 1) {
        return null;
    }

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>
                Page {orders.current_page} of {orders.last_page}
            </span>
            <div className="flex items-center gap-2 self-end sm:self-auto">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(orders.current_page - 1)}
                    disabled={orders.current_page <= 1}
                    className="min-h-10 px-3 sm:min-h-8 sm:px-2.5"
                >
                    <ChevronLeft className="mr-1 h-4 w-4" /> Prev
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(orders.current_page + 1)}
                    disabled={orders.current_page >= orders.last_page}
                    className="min-h-10 px-3 sm:min-h-8 sm:px-2.5"
                >
                    Next <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
