import { router } from '@inertiajs/react';
import { OrderFilters } from './types';

type FilterOverrides = Partial<Record<'type' | 'status' | 'payment_status' | 'search', string>> & { page?: number };

/** Server-side filter/pagination navigation for the admin orders index. */
export function useOrderFilters({ currentStatus, currentPaymentStatus, currentType, searchTerm }: OrderFilters) {
    const visit = (overrides: FilterOverrides) => {
        const next = {
            type: 'type' in overrides ? overrides.type : currentType,
            status: 'status' in overrides ? overrides.status : currentStatus,
            payment_status: 'payment_status' in overrides ? overrides.payment_status : currentPaymentStatus,
            search: 'search' in overrides ? overrides.search : searchTerm,
            page: overrides.page,
        };

        const params: Record<string, string | number> = {};
        if (next.type) params.type = next.type;
        if (next.status) params.status = next.status;
        if (next.payment_status) params.payment_status = next.payment_status;
        if (next.search && next.search.trim() !== '') params.search = next.search.trim();
        if (next.page) params.page = next.page;

        router.get('/admin/orders', params, { preserveState: true, preserveScroll: true });
    };

    return {
        filterByStatus: (status?: string) => visit({ status, page: undefined }),
        filterByType: (type?: string) => visit({ type, page: undefined }),
        search: (query: string) => visit({ search: query, page: undefined }),
        goToPage: (page: number) => visit({ page }),
    };
}
