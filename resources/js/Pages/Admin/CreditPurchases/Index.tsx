import React, { useMemo, useState } from 'react';
import { AdminDataTable } from '@/Components/Admin/UI/AdminDataTable';
import { AdminPageHeader } from '@/Components/Admin/UI/AdminPageHeader';
import { buildCreditPurchaseColumns } from '@/Components/Admin/CreditPurchases/creditPurchaseColumns';
import { CreditPurchaseDetailDialog } from '@/Components/Admin/CreditPurchases/CreditPurchaseDetailDialog';
import {
    CreditPurchaseFilterTabs,
    CreditPurchasePagination,
    CreditPurchaseSearchBar,
    CreditPurchaseStatusCards,
} from '@/Components/Admin/CreditPurchases/CreditPurchaseFilterControls';
import { DeleteCreditPurchaseDialog } from '@/Components/Admin/CreditPurchases/DeleteCreditPurchaseDialog';
import { CreditPurchaseItem, CreditPurchasesPageProps } from '@/Components/Admin/CreditPurchases/types';
import { useCreditPurchaseActions } from '@/Components/Admin/CreditPurchases/useCreditPurchaseActions';
import { useCreditPurchaseFilters } from '@/Components/Admin/CreditPurchases/useCreditPurchaseFilters';
import { AdminLayout } from '@/Layouts/Admin/AdminLayout';

export default function CreditPurchasesIndex({ purchases, stats, ...filters }: CreditPurchasesPageProps) {
    const [selectedPurchase, setSelectedPurchase] = useState<CreditPurchaseItem | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [purchaseToDelete, setPurchaseToDelete] = useState<CreditPurchaseItem | null>(null);

    const { filterByStatus, filterByBillingType, filterByProvider, search, goToPage } =
        useCreditPurchaseFilters(filters);

    const closeDetail = () => {
        setIsDetailOpen(false);
        setSelectedPurchase(null);
    };

    const { isProcessing, approvePurchase, updatePurchase, deletePurchase } =
        useCreditPurchaseActions(closeDetail);

    const columns = useMemo(
        () =>
            buildCreditPurchaseColumns({
                isProcessing,
                onReview: (purchase) => {
                    setSelectedPurchase(purchase);
                    setIsDetailOpen(true);
                },
                onApprove: (purchase) => approvePurchase(purchase),
                onMarkInvoiceSent: (purchase) => updatePurchase(purchase.id, purchase.status, 'invoice_sent'),
                onCancelRequest: (purchase) => updatePurchase(purchase.id, 'cancelled', purchase.payment_status),
                onDelete: setPurchaseToDelete,
            }),
        [isProcessing]
    );

    const confirmDelete = () => {
        if (purchaseToDelete) {
            deletePurchase(purchaseToDelete.id, () => setPurchaseToDelete(null));
        }
    };

    return (
        <AdminLayout title="Credit Purchases & Subscriptions">
            <div className="space-y-6">
                <AdminPageHeader
                    title="Credit Purchases & Subscriptions"
                    description="Dedicated billing ledger for studio credit packs and monthly subscriptions—isolated from production orders and structured for Stripe integration."
                />

                <CreditPurchaseStatusCards
                    stats={stats}
                    currentStatus={filters.currentStatus}
                    onSelect={filterByStatus}
                />

                <CreditPurchaseFilterTabs
                    stats={stats}
                    currentBillingType={filters.currentBillingType}
                    currentProvider={filters.currentProvider}
                    onSelectBillingType={filterByBillingType}
                    onSelectProvider={filterByProvider}
                />

                <CreditPurchaseSearchBar
                    searchTerm={filters.searchTerm}
                    purchases={purchases}
                    onSearch={search}
                />

                <AdminDataTable
                    columns={columns}
                    data={purchases.data}
                    pageSize={purchases.per_page || 15}
                    emptyMessage="No credit purchases or subscriptions match the current filters."
                />

                <CreditPurchasePagination purchases={purchases} onPageChange={goToPage} />
            </div>

            <CreditPurchaseDetailDialog
                purchase={selectedPurchase}
                open={isDetailOpen}
                isProcessing={isProcessing}
                onOpenChange={(open) => {
                    setIsDetailOpen(open);
                    if (!open) setSelectedPurchase(null);
                }}
                onApprove={(purchase, notes) => approvePurchase(purchase, notes)}
                onUpdate={(id, status, paymentStatus, notes) => updatePurchase(id, status, paymentStatus, notes)}
            />

            <DeleteCreditPurchaseDialog
                purchase={purchaseToDelete}
                onCancel={() => setPurchaseToDelete(null)}
                onConfirm={confirmDelete}
            />
        </AdminLayout>
    );
}
