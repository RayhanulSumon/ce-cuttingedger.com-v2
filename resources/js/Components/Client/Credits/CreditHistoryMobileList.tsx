import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Eye } from 'lucide-react';
import { ClientOrderItem, CreditHistoryEntry } from '@/Components/Client/types';
import { Button } from '@/Components/ui/button';
import { getCreditStatusBadgeClass } from './types';

interface CreditHistoryMobileListProps {
    entries: CreditHistoryEntry[];
    orders: ClientOrderItem[];
    onSelectOrder: (order: ClientOrderItem) => void;
}

export function CreditHistoryMobileList({
    entries,
    orders,
    onSelectOrder,
}: CreditHistoryMobileListProps) {
    return (
        <div className="md:hidden space-y-3">
            {entries.map((entry) => {
                const isPurchase = entry.entry_type === 'purchase';
                const matchingOrder = !isPurchase
                    ? orders.find((o) => o.id === entry.id) || null
                    : null;

                return (
                    <div
                        key={`${entry.entry_type}-${entry.id}`}
                        className="rounded-2xl border border-line bg-surface p-4 shadow-xs"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-bold text-subtle">
                                        #{entry.order_number}
                                    </span>
                                    {isPurchase ? (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-success/25 bg-success-soft px-2 py-0.5 text-2xs font-semibold text-success">
                                            <ArrowDownLeft className="h-3 w-3" />
                                            Plan Purchase
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-warning/25 bg-warning-soft px-2 py-0.5 text-2xs font-semibold text-warning">
                                            <ArrowUpRight className="h-3 w-3" />
                                            Credit Usage
                                        </span>
                                    )}
                                </div>
                                <div className="mt-1 text-sm font-bold text-ink break-words">
                                    {entry.title}
                                </div>
                                <div className="mt-0.5 text-xs text-subtle break-words">
                                    {entry.subtitle}
                                </div>
                            </div>
                            <span
                                className={`shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 text-2xs font-semibold ${getCreditStatusBadgeClass(entry.status_label)}`}
                            >
                                {entry.status_label}
                            </span>
                        </div>

                        <div className="mt-3 divide-y divide-line border-t border-line text-xs">
                            <div className="flex items-start justify-between gap-3 py-2">
                                <span className="text-2xs font-semibold uppercase tracking-wide text-faint">
                                    Credits
                                </span>
                                <div className="text-right">
                                    <span
                                        className={`font-extrabold tabular-nums ${
                                            entry.credits_delta >= 0
                                                ? 'text-success'
                                                : 'text-danger'
                                        }`}
                                    >
                                        {entry.credits_delta >= 0
                                            ? `+${entry.credits_delta.toLocaleString()}`
                                            : entry.credits_delta.toLocaleString()}{' '}
                                        Credits
                                    </span>
                                    {entry.balance_after !== null && (
                                        <span className="mt-0.5 block text-2xs tabular-nums text-subtle">
                                            Balance: {entry.balance_after.toLocaleString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                            {(entry.amount_usd > 0 || (isPurchase && entry.validity_days)) && (
                                <div className="flex items-start justify-between gap-3 py-2">
                                    <span className="text-2xs font-semibold uppercase tracking-wide text-faint">
                                        {entry.amount_usd > 0 ? 'Amount & Validity' : 'Validity'}
                                    </span>
                                    <div className="text-right text-ink-2">
                                        {entry.amount_usd > 0 && (
                                            <span className="font-bold text-ink block">
                                                ${entry.amount_usd.toFixed(2)} USD
                                            </span>
                                        )}
                                        {isPurchase && entry.validity_days && (
                                            <span className="text-2xs text-subtle block">
                                                Valid {entry.validity_days} days ·{' '}
                                                {entry.expires_at_formatted
                                                    ? `Expires ${entry.expires_at_formatted}`
                                                    : 'Starts on approval'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                            <div className="flex items-center justify-between gap-3 py-2">
                                <span className="text-2xs font-semibold uppercase tracking-wide text-faint">
                                    Date
                                </span>
                                <span className="text-muted">{entry.created_at_formatted}</span>
                            </div>
                        </div>

                        {matchingOrder && (
                            <div className="mt-3 pt-3 border-t border-line flex justify-end">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onSelectOrder(matchingOrder)}
                                    className="min-h-11 w-full sm:w-auto cursor-pointer gap-1.5 text-xs font-semibold"
                                >
                                    <Eye className="h-4 w-4" />
                                    <span>View Linked Order</span>
                                </Button>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
