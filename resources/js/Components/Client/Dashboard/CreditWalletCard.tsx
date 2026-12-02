import React from 'react';
import { Link } from '@inertiajs/react';
import { CreditCard, Coins, History } from 'lucide-react';
import { CreditSummary, formatCreditExpiryText } from '@/Components/Client/types';
import { Button } from '@/Components/ui/button';

interface CreditWalletCardProps {
    summary: CreditSummary;
    fallbackPlanName?: string | null;
}

/** Hero credit wallet: balance, usage progress, and top-up actions. */
export function CreditWalletCard({ summary, fallbackPlanName }: CreditWalletCardProps) {
    const planName = summary.active_plan_name ?? fallbackPlanName ?? null;
    const purchased = summary.total_purchased_credits;
    const used = summary.total_used_credits;
    const usagePercent = purchased > 0 ? Math.min(100, Math.round((used / purchased) * 100)) : 0;
    const isExpired = Boolean(summary.is_expired);

    const stats = [
        { label: 'Purchased', value: `+${purchased.toLocaleString()}`, tone: 'text-success' },
        { label: 'Used', value: used.toLocaleString(), tone: 'text-ink' },
        { label: 'Pending', value: summary.pending_credits.toLocaleString(), tone: 'text-warning' },
    ];

    return (
        <section
            aria-label="Studio credit wallet"
            className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
        >
            <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-primary-soft/70 to-transparent" />

            <div className="relative grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
                <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-2xs font-bold uppercase tracking-wider text-primary-ink">
                            <Coins className="h-3.5 w-3.5" />
                            Studio Credit Wallet
                        </span>
                        <span className="rounded-full bg-surface-2 px-3 py-1 text-2xs font-semibold text-muted">
                            {planName || 'No active plan'}
                        </span>
                        {summary.expires_at_formatted && (
                            <span
                                className={`rounded-full border px-3 py-1 text-2xs font-semibold ${
                                    isExpired
                                        ? 'border-danger/25 bg-danger-soft text-danger'
                                        : 'border-success/25 bg-success-soft text-success'
                                }`}
                            >
                                {formatCreditExpiryText(
                                    summary.expires_at_formatted,
                                    summary.days_remaining ?? null,
                                    isExpired,
                                    ''
                                )}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
                        <div>
                            <span className="block text-xs font-medium text-subtle">Available credits</span>
                            <span className="text-5xl font-extrabold leading-none tracking-tight tabular-nums text-ink">
                                {summary.available_credits.toLocaleString()}
                            </span>
                        </div>

                        <dl className="flex gap-6 border-l border-line pl-6">
                            {stats.map((stat) => (
                                <div key={stat.label}>
                                    <dt className="text-xs text-faint">{stat.label}</dt>
                                    <dd className={`text-lg font-bold tabular-nums ${stat.tone}`}>{stat.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>

                    {purchased > 0 && (
                        <div className="max-w-md space-y-1.5">
                            <div className="flex justify-between text-2xs font-medium text-subtle">
                                <span>Credits used</span>
                                <span className="tabular-nums">{usagePercent}%</span>
                            </div>
                            <div
                                role="progressbar"
                                aria-valuenow={usagePercent}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label="Credits used"
                                className="h-1.5 overflow-hidden rounded-full bg-surface-3"
                            >
                                <div
                                    className="h-full rounded-full bg-primary transition-[width] duration-500"
                                    style={{ width: `${usagePercent}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-2.5 lg:flex-col lg:items-stretch">
                    <Link href="/pricing">
                        <Button className="h-10 w-full cursor-pointer gap-2 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
                            <CreditCard className="h-4 w-4" />
                            Buy / Top Up Credits
                        </Button>
                    </Link>
                    <Link href="/portal/credits" preserveScroll prefetch>
                        <Button
                            variant="outline"
                            className="h-10 w-full cursor-pointer gap-2 border-line bg-surface text-sm font-semibold text-ink hover:bg-surface-2"
                        >
                            <History className="h-4 w-4 text-primary" />
                            Credit History
                        </Button>
                    </Link>
                </div>
            </div>
        </section>
    );
}
