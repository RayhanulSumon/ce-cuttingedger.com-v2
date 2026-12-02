import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { cn } from '@/lib/utils';
import { CreditPurchaseStats, CreditPurchasesPagination } from './types';

interface StatusCardsProps {
    stats: CreditPurchaseStats;
    currentStatus?: string;
    onSelect: (status?: string) => void;
}

const STATUS_CARDS = [
    {
        key: undefined,
        label: 'All Purchases',
        statKey: 'total',
        tone: 'text-ink',
        labelTone: 'text-subtle',
        active: 'bg-surface border-primary ring-2 ring-primary/15 shadow-xs',
    },
    {
        key: 'pending',
        label: 'Pending Approval',
        statKey: 'pending',
        tone: 'text-warning',
        labelTone: 'text-warning',
        active: 'bg-warning-soft border-warning/40 ring-2 ring-warning/15 shadow-xs',
    },
    {
        key: 'active',
        label: 'Active Plans',
        statKey: 'active',
        tone: 'text-success',
        labelTone: 'text-success',
        active: 'bg-success-soft border-success/40 ring-2 ring-success/15 shadow-xs',
    },
] as const;

/** Clickable status summary cards plus credits-issued and paid-revenue tiles. */
export function CreditPurchaseStatusCards({ stats, currentStatus, onSelect }: StatusCardsProps) {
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
                            isActive ? card.active : 'border-line bg-surface hover:border-line-strong'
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
                <span className="block text-2xs font-semibold uppercase tracking-wide text-subtle">
                    Credits Issued
                </span>
                <span className="mt-0.5 block text-2xl font-extrabold tabular-nums text-ink">
                    {stats.total_credits_issued.toLocaleString()}
                </span>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-3.5 text-left">
                <span className="block text-2xs font-semibold uppercase tracking-wide text-success">
                    Paid Revenue
                </span>
                <span className="mt-0.5 block text-2xl font-extrabold tabular-nums text-success">
                    ${stats.paid_revenue.toFixed(2)}
                </span>
            </div>
        </div>
    );
}

interface BillingAndProviderTabsProps {
    stats: CreditPurchaseStats;
    currentBillingType?: string;
    currentProvider?: string;
    onSelectBillingType: (billingType?: string) => void;
    onSelectProvider: (provider?: string) => void;
}

/** Billing-type and payment-provider filter pills. */
export function CreditPurchaseFilterTabs({
    stats,
    currentBillingType,
    currentProvider,
    onSelectBillingType,
    onSelectProvider,
}: BillingAndProviderTabsProps) {
    const billingTabs: { key?: string; label: string }[] = [
        { key: undefined, label: `All Plans (${stats.total})` },
        { key: 'one_time', label: `One-Time Packs (${stats.one_time_count})` },
        { key: 'monthly', label: `Monthly Subscriptions (${stats.monthly_count})` },
    ];

    const providerTabs: { key?: string; label: string }[] = [
        { key: undefined, label: 'All Providers' },
        { key: 'manual', label: `Manual (${stats.manual_count})` },
        { key: 'stripe', label: `Stripe (${stats.stripe_count})` },
    ];

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
                {billingTabs.map((tab) => {
                    const active = (currentBillingType || undefined) === tab.key;
                    return (
                        <button
                            key={tab.key ?? 'all'}
                            type="button"
                            onClick={() => onSelectBillingType(tab.key)}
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

            <div className="flex flex-wrap items-center gap-1.5">
                {providerTabs.map((providerTab) => {
                    const active = (currentProvider || undefined) === providerTab.key;
                    return (
                        <button
                            key={providerTab.key ?? 'all-providers'}
                            type="button"
                            onClick={() => onSelectProvider(providerTab.key)}
                            className={cn(
                                'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all',
                                active
                                    ? 'border-ink bg-ink text-surface'
                                    : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
                            )}
                        >
                            {providerTab.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

interface SearchBarProps {
    searchTerm?: string;
    purchases: CreditPurchasesPagination;
    onSearch: (query: string) => void;
}

/** Server-side search form with record count summary. */
export function CreditPurchaseSearchBar({ searchTerm, purchases, onSearch }: SearchBarProps) {
    const [searchQuery, setSearchQuery] = useState(searchTerm || '');

    useEffect(() => {
        setSearchQuery(searchTerm || '');
    }, [searchTerm]);

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                onSearch(searchQuery);
            }}
            className="flex flex-wrap items-center justify-between gap-3"
        >
            <div className="flex w-full flex-wrap items-center gap-2 sm:max-w-md">
                <div className="relative min-w-[200px] flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                    <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by ref #, client, email, plan, or Stripe ID..."
                        className="border-line bg-surface pl-9 text-ink"
                    />
                </div>
                <Button type="submit" variant="outline" size="sm" className="min-h-10 px-3.5 sm:min-h-9">
                    Search
                </Button>
                {(searchTerm || searchQuery) && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setSearchQuery('');
                            onSearch('');
                        }}
                        className="min-h-10 px-3 text-subtle hover:text-ink sm:min-h-9"
                    >
                        Clear
                    </Button>
                )}
            </div>

            <div className="text-xs text-subtle">
                Showing {purchases.from ?? 0}–{purchases.to ?? purchases.data.length} of {purchases.total} records
            </div>
        </form>
    );
}

interface PaginationProps {
    purchases: CreditPurchasesPagination;
    onPageChange: (page: number) => void;
}

/** Server pagination footer, hidden for single-page results. */
export function CreditPurchasePagination({ purchases, onPageChange }: PaginationProps) {
    if (purchases.last_page <= 1) {
        return null;
    }

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>
                Page {purchases.current_page} of {purchases.last_page}
            </span>
            <div className="flex items-center gap-2 self-end sm:self-auto">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(purchases.current_page - 1)}
                    disabled={purchases.current_page <= 1}
                    className="min-h-10 px-3 sm:min-h-8 sm:px-2.5"
                >
                    <ChevronLeft className="mr-1 h-4 w-4" /> Prev
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(purchases.current_page + 1)}
                    disabled={purchases.current_page >= purchases.last_page}
                    className="min-h-10 px-3 sm:min-h-8 sm:px-2.5"
                >
                    Next <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
