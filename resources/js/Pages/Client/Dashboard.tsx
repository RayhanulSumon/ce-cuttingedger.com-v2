import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { CheckCircle2, Clock, Coins, Plus, ShoppingBag } from 'lucide-react';
import { AdminPageHeader } from '@/Components/Admin/UI/AdminPageHeader';
import { ClientOrderDetailModal } from '@/Components/Client/ClientOrderDetailModal';
import { CreditWalletCard } from '@/Components/Client/Dashboard/CreditWalletCard';
import { DashboardStatCard } from '@/Components/Client/Dashboard/DashboardStatCard';
import { RecentOrdersCard } from '@/Components/Client/Dashboard/RecentOrdersCard';
import { ClientOrderItem, CreditSummary, formatCreditExpiryText } from '@/Components/Client/types';
import { SeoHead } from '@/Components/Common/SeoHead';
import { Button } from '@/Components/ui/button';
import { getClientLayout } from '@/Layouts/Client/ClientLayout';
import { PageProps } from '@/types';

interface ClientDashboardProps {
    orders: ClientOrderItem[];
    stats: {
        total_orders: number;
        in_progress: number;
        completed: number;
        ai_fashion_model_orders?: number;
        try_on_orders?: number;
    };
    creditSummary?: CreditSummary;
}

export default function ClientDashboard({ orders = [], stats, creditSummary }: ClientDashboardProps) {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user ?? null;
    const [selectedOrder, setSelectedOrder] = useState<ClientOrderItem | null>(null);

    const summary: CreditSummary = {
        available_credits: creditSummary?.available_credits ?? user?.credits_balance ?? 0,
        active_plan_name: creditSummary?.active_plan_name ?? user?.active_plan_name ?? null,
        expires_at_formatted: creditSummary?.expires_at_formatted ?? user?.credits_expires_at_formatted ?? null,
        days_remaining: creditSummary?.days_remaining ?? null,
        is_expired: Boolean(creditSummary?.is_expired),
        total_purchased_credits: creditSummary?.total_purchased_credits ?? 0,
        pending_credits: creditSummary?.pending_credits ?? 0,
        total_used_credits: creditSummary?.total_used_credits ?? 0,
    };

    const creditsCaption = summary.expires_at_formatted
        ? formatCreditExpiryText(
              summary.expires_at_formatted,
              summary.days_remaining ?? null,
              Boolean(summary.is_expired),
              'Studio credit balance'
          )
        : summary.pending_credits > 0
          ? `+${summary.pending_credits.toLocaleString()} pending approval`
          : summary.active_plan_name || 'Studio credit balance';

    return (
        <>
            <SeoHead
                title="Client Workspace — CuttingEdger"
                description="Track your CuttingEdger studio orders, credits, and deliverables."
            />

            <AdminPageHeader
                title={`Welcome, ${user?.name || 'Client'}`}
                description="Track your active orders, studio credits, and deliverables."
            >
                <Link href="/capabilities">
                    <Button className="cursor-pointer gap-2 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
                        <Plus className="h-4 w-4" />
                        New Order
                    </Button>
                </Link>
            </AdminPageHeader>

            <div className="space-y-6">
                <CreditWalletCard summary={summary} />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <DashboardStatCard
                        label="Total Orders"
                        value={stats.total_orders}
                        caption="All submitted orders"
                        href="/portal/orders"
                        icon={ShoppingBag}
                        iconClassName="bg-primary-soft text-primary"
                    />
                    <DashboardStatCard
                        label="In Progress / Review"
                        value={stats.in_progress}
                        caption="Active studio production"
                        captionClassName="text-warning"
                        href="/portal/orders"
                        icon={Clock}
                        iconClassName="bg-warning-soft text-warning"
                    />
                    <DashboardStatCard
                        label="Completed Deliverables"
                        value={stats.completed}
                        caption="Ready for download"
                        captionClassName="text-success"
                        href="/portal/orders"
                        icon={CheckCircle2}
                        iconClassName="bg-success-soft text-success"
                    />
                    <DashboardStatCard
                        label="Account Credits"
                        value={summary.available_credits.toLocaleString()}
                        caption={creditsCaption}
                        captionClassName="text-primary"
                        href="/portal/credits"
                        icon={Coins}
                        iconClassName="bg-primary-soft text-primary"
                    />
                </div>

                <RecentOrdersCard orders={orders} onSelectOrder={setSelectedOrder} />
            </div>

            <ClientOrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
        </>
    );
}

ClientDashboard.layout = getClientLayout;
