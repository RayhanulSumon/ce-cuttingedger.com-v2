import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Eye } from 'lucide-react';
import { ClientOrderItem, CreditHistoryEntry } from '@/Components/Client/types';
import { Button } from '@/Components/ui/button';
import { getCreditStatusBadgeClass } from './types';

interface CreditHistoryDesktopTableProps {
    entries: CreditHistoryEntry[];
    orders: ClientOrderItem[];
    onSelectOrder: (order: ClientOrderItem) => void;
}

export function CreditHistoryDesktopTable({
    entries,
    orders,
    onSelectOrder,
}: CreditHistoryDesktopTableProps) {
    return (
        <div className="hidden md:block overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="border-b border-line bg-surface-2 text-2xs font-bold uppercase tracking-wider text-subtle">
                        <tr>
                            <th className="px-5 py-3.5">Reference</th>
                            <th className="px-5 py-3.5">Type</th>
                            <th className="px-5 py-3.5">Details</th>
                            <th className="px-5 py-3.5">Credits</th>
                            <th className="px-5 py-3.5">Status</th>
                            <th className="px-5 py-3.5">Date</th>
                            <th className="px-5 py-3.5 text-right">Order</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {entries.map((entry) => {
                            const isPurchase = entry.entry_type === 'purchase';
                            const matchingOrder = !isPurchase
                                ? orders.find((o) => o.id === entry.id) || null
                                : null;

                            return (
                                <tr
                                    key={`${entry.entry_type}-${entry.id}`}
                                    className="transition-colors hover:bg-surface-2"
                                >
                                    <td className="whitespace-nowrap px-5 py-4 font-bold text-ink">
                                        #{entry.order_number}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4">
                                        {isPurchase ? (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-success/25 bg-success-soft px-2.5 py-0.5 text-2xs font-semibold text-success">
                                                <ArrowDownLeft className="h-3 w-3" />
                                                Plan Purchase
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-warning/25 bg-warning-soft px-2.5 py-0.5 text-2xs font-semibold text-warning">
                                                <ArrowUpRight className="h-3 w-3" />
                                                Credit Usage
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="text-sm font-bold text-ink">
                                            {entry.title}
                                        </div>
                                        <div className="mt-0.5 text-subtle">
                                            {entry.subtitle}
                                            {entry.amount_usd > 0 && (
                                                <span className="ml-2 font-semibold text-ink-2">
                                                    · ${entry.amount_usd.toFixed(2)} USD
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4">
                                        <span
                                            className={`text-sm font-extrabold tabular-nums ${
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
                                                Balance after:{' '}
                                                {entry.balance_after.toLocaleString()}
                                            </span>
                                        )}
                                        {isPurchase && entry.validity_days && (
                                            <span className="mt-0.5 block text-2xs text-subtle">
                                                Valid {entry.validity_days} days ·{' '}
                                                {entry.expires_at_formatted
                                                    ? `Expires ${entry.expires_at_formatted}`
                                                    : 'Starts on approval'}
                                            </span>
                                        )}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4">
                                        <span
                                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-2xs font-semibold ${getCreditStatusBadgeClass(entry.status_label)}`}
                                        >
                                            {entry.status_label}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4 text-subtle">
                                        {entry.created_at_formatted}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4 text-right">
                                        {matchingOrder && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onSelectOrder(matchingOrder)}
                                                className="cursor-pointer gap-1 text-xs"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                <span>View</span>
                                            </Button>
                                        )}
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
