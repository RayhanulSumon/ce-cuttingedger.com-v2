import { useMemo, useState } from 'react';
import { checkIsUpcoming } from './constants';
import type { AdminAiFashionModelItem, ModelFilter, ModelFilterCounts } from './types';

export function useAiFashionModelFilters(twins: AdminAiFashionModelItem[]) {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<ModelFilter>('all');

    const counts: ModelFilterCounts = useMemo(() => {
        let homepage = 0;
        let available = 0;
        let soldOut = 0;
        let upcoming = 0;
        twins.forEach((twin) => {
            const isUp = checkIsUpcoming(twin);
            if (isUp) {
                upcoming += 1;
                return;
            }
            if (twin.isFeaturedOnHome) homepage += 1;
            if (twin.isCopyrightSold) soldOut += 1;
            else available += 1;
        });
        return { homepage, available, soldOut, upcoming };
    }, [twins]);

    const filteredTwins = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return twins.filter((twin) => {
            const isUp = checkIsUpcoming(twin);
            if (statusFilter === 'homepage' && (!twin.isFeaturedOnHome || isUp)) return false;
            if (statusFilter === 'available' && (isUp || twin.isCopyrightSold)) return false;
            if (statusFilter === 'sold_out' && (isUp || !twin.isCopyrightSold)) return false;
            if (statusFilter === 'upcoming' && !isUp) return false;

            if (!q) return true;
            const lookTag = `#${String(twin.lookNumber).padStart(2, '0')}`;
            return (
                twin.name.toLowerCase().includes(q) ||
                twin.archetype.toLowerCase().includes(q) ||
                lookTag.includes(q) ||
                String(twin.lookNumber).includes(q)
            );
        });
    }, [twins, searchQuery, statusFilter]);

    const clearFilters = () => {
        setSearchQuery('');
        setStatusFilter('all');
    };

    return {
        searchQuery,
        setSearchQuery,
        statusFilter,
        setStatusFilter,
        counts,
        filteredTwins,
        clearFilters,
    };
}
