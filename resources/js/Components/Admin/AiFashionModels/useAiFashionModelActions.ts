import { router } from '@inertiajs/react';
import type { AdminAiFashionModelItem, AiFashionModelAttributeItem } from './types';

export function useAiFashionModelActions() {
    const toggleSoldOut = (twin: AdminAiFashionModelItem) => {
        if (!twin.id) return;
        router.post(`/admin/ai-fashion-models/${twin.id}/toggle-sold-out`, {}, { preserveScroll: true });
    };

    const deleteTwin = (twin: AdminAiFashionModelItem) => {
        if (!twin.id) return;
        if (!window.confirm(`Delete AI fashion model "${twin.name}"?`)) return;
        router.delete(`/admin/ai-fashion-models/${twin.id}`, { preserveScroll: true });
    };

    const deleteAttribute = (attr: AiFashionModelAttributeItem) => {
        if (!attr.id) return;
        if (!window.confirm(`Delete order option "${attr.name}"?`)) return;
        router.delete(`/admin/ai-fashion-models/attributes/${attr.id}`, { preserveScroll: true });
    };

    return {
        toggleSoldOut,
        deleteTwin,
        deleteAttribute,
    };
}
