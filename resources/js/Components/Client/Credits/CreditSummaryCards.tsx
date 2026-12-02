import React from 'react';
import { formatCreditExpiryText } from '@/Components/Client/types';

interface CreditSummaryCardsProps {
    availableCredits: number;
    activePlanName: string | null;
    expiresAtFormatted: string | null;
    daysRemaining: number | null;
    isExpired: boolean;
    totalPurchasedCredits: number;
    totalUsedCredits: number;
    pendingCredits: number;
}

export function CreditSummaryCards({
    availableCredits,
    activePlanName,
    expiresAtFormatted,
    daysRemaining,
    isExpired,
    totalPurchasedCredits,
    totalUsedCredits,
    pendingCredits,
}: CreditSummaryCardsProps) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5 rounded-2xl border border-primary/30 bg-surface p-5 shadow-xs">
                <span className="block text-xs font-semibold text-subtle">Available Balance</span>
                <div className="text-3xl font-extrabold tabular-nums text-ink">
                    {availableCredits.toLocaleString()}
                </div>
                <span className="block text-xs font-semibold text-primary">
                    {activePlanName || 'No active plan'}
                </span>
                {expiresAtFormatted && (
                    <span
                        className={`block text-2xs font-semibold ${
                            isExpired ? 'text-danger' : 'text-success'
                        }`}
                    >
                        {formatCreditExpiryText(expiresAtFormatted, daysRemaining, isExpired, '')}
                    </span>
                )}
            </div>

            <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <span className="block text-xs font-semibold text-subtle">
                    Total Purchased (Credited)
                </span>
                <div className="text-3xl font-extrabold tabular-nums text-success">
                    +{totalPurchasedCredits.toLocaleString()}
                </div>
                <span className="block text-xs text-subtle">Activated across approved plans</span>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <span className="block text-xs font-semibold text-subtle">
                    Total Used on Orders
                </span>
                <div className="text-3xl font-extrabold tabular-nums text-ink">
                    {totalUsedCredits.toLocaleString()}
                </div>
                <span className="block text-xs text-subtle">Redeemed on production orders</span>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <span className="block text-xs font-semibold text-subtle">Pending Approval</span>
                <div className="text-3xl font-extrabold tabular-nums text-warning">
                    {pendingCredits.toLocaleString()}
                </div>
                <span className="block text-xs text-subtle">Awaiting payment confirmation</span>
            </div>
        </div>
    );
}
