import React, { useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { CreditCard } from 'lucide-react';
import { ClientOrderDetailModal } from '@/Components/Client/ClientOrderDetailModal';
import { CreditFilterPills } from '@/Components/Client/Credits/CreditFilterPills';
import { CreditHistoryDesktopTable } from '@/Components/Client/Credits/CreditHistoryDesktopTable';
import { CreditHistoryEmptyState } from '@/Components/Client/Credits/CreditHistoryEmptyState';
import { CreditHistoryMobileList } from '@/Components/Client/Credits/CreditHistoryMobileList';
import { CreditSummaryCards } from '@/Components/Client/Credits/CreditSummaryCards';
import { CreditFilterType } from '@/Components/Client/Credits/types';
import { ClientOrderItem, CreditHistoryEntry, CreditSummary } from '@/Components/Client/types';
import { PageHeader } from '@/Components/Common/PageHeader';
import { SeoHead } from '@/Components/Common/SeoHead';
import { getClientLayout } from '@/Layouts/Client/ClientLayout';
import { PageProps } from '@/types';

interface ClientCreditsProps {
    orders: ClientOrderItem[];
    creditSummary?: CreditSummary;
    creditHistory: CreditHistoryEntry[];
}

export default function ClientCredits({
    orders = [],
    creditSummary,
    creditHistory = [],
}: ClientCreditsProps) {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user ?? null;

    const [creditFilter, setCreditFilter] = useState<CreditFilterType>('all');
    const [selectedOrder, setSelectedOrder] = useState<ClientOrderItem | null>(null);

    const availableCredits = creditSummary?.available_credits ?? user?.credits_balance ?? 0;
    const activePlanName = creditSummary?.active_plan_name ?? user?.active_plan_name ?? null;
    const expiresAtFormatted =
        creditSummary?.expires_at_formatted ?? user?.credits_expires_at_formatted ?? null;
    const daysRemaining = creditSummary?.days_remaining ?? null;
    const isExpired = Boolean(creditSummary?.is_expired);
    const totalPurchasedCredits = creditSummary?.total_purchased_credits ?? 0;
    const pendingCredits = creditSummary?.pending_credits ?? 0;
    const totalUsedCredits = creditSummary?.total_used_credits ?? 0;

    const filteredCreditHistory = useMemo(() => {
        if (creditFilter === 'all') {
            return creditHistory;
        }
        return creditHistory.filter((entry) => entry.entry_type === creditFilter);
    }, [creditHistory, creditFilter]);

    return (
        <>
            <SeoHead
                title="Credits & Plans — Client Workspace"
                description="Track your credit plan purchases, approvals, redemptions, and studio credit balance."
            />

            <PageHeader
                title="Credits & Plan History"
                description="Track your credit plan purchases, admin approvals, order redemptions, and remaining studio balance."
            >
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/pricing"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
                    >
                        <CreditCard className="h-3.5 w-3.5" />
                        <span>Buy / Top Up Credits</span>
                    </Link>
                </div>
            </PageHeader>

            <div className="space-y-6">
                <CreditSummaryCards
                    availableCredits={availableCredits}
                    activePlanName={activePlanName}
                    expiresAtFormatted={expiresAtFormatted}
                    daysRemaining={daysRemaining}
                    isExpired={isExpired}
                    totalPurchasedCredits={totalPurchasedCredits}
                    totalUsedCredits={totalUsedCredits}
                    pendingCredits={pendingCredits}
                />

                <CreditFilterPills
                    creditHistory={creditHistory}
                    activeFilter={creditFilter}
                    onChange={setCreditFilter}
                />

                {filteredCreditHistory.length > 0 ? (
                    <>
                        <CreditHistoryMobileList
                            entries={filteredCreditHistory}
                            orders={orders}
                            onSelectOrder={setSelectedOrder}
                        />
                        <CreditHistoryDesktopTable
                            entries={filteredCreditHistory}
                            orders={orders}
                            onSelectOrder={setSelectedOrder}
                        />
                    </>
                ) : (
                    <CreditHistoryEmptyState />
                )}
            </div>

            <ClientOrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
        </>
    );
}

ClientCredits.layout = getClientLayout;
