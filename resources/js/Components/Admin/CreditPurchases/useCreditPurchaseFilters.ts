import { router } from '@inertiajs/react';
import { CreditPurchaseFilters } from './types';

type FilterOverrides = Partial<Record<'status' | 'billing_type' | 'payment_provider' | 'search', string>> & {
    page?: number;
};

/** Server-side filter and pagination navigation for the admin credit purchases ledger. */
export function useCreditPurchaseFilters({
    currentStatus,
    currentBillingType,
    currentProvider,
    searchTerm,
}: CreditPurchaseFilters) {
    const visit = (overrides: FilterOverrides) => {
        const nextStatus = 'status' in overrides ? overrides.status : currentStatus;
        const nextBilling = 'billing_type' in overrides ? overrides.billing_type : currentBillingType;
        const nextProvider = 'payment_provider' in overrides ? overrides.payment_provider : currentProvider;
        const nextSearch = 'search' in overrides ? overrides.search : searchTerm;
        const nextPage = overrides.page;

        const merged: Record<string, string | number> = {};
        if (nextStatus) merged.status = nextStatus;
        if (nextBilling) merged.billing_type = nextBilling;
        if (nextProvider) merged.payment_provider = nextProvider;
        if (nextSearch && String(nextSearch).trim() !== '') merged.search = String(nextSearch).trim();
        if (nextPage) merged.page = nextPage;

        router.get('/admin/credit-purchases', merged, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return {
        filterByStatus: (status?: string) => visit({ status, page: undefined }),
        filterByBillingType: (billingType?: string) => visit({ billing_type: billingType, page: undefined }),
        filterByProvider: (provider?: string) => visit({ payment_provider: provider, page: undefined }),
        search: (query: string) => visit({ search: query, page: undefined }),
        goToPage: (page: number) => visit({ page }),
    };
}
