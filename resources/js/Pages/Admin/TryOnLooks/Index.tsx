import React, { useMemo, useState } from 'react';
import { AdminPageHeader } from '@/Components/Admin/UI/AdminPageHeader';
import { TryOnLookFilters } from '@/Components/Admin/TryOnLooks/TryOnLookFilters';
import { TryOnLookFormDialog } from '@/Components/Admin/TryOnLooks/TryOnLookFormDialog';
import { TryOnLookGrid } from '@/Components/Admin/TryOnLooks/TryOnLookGrid';
import { TryOnLooksPageProps } from '@/Components/Admin/TryOnLooks/types';
import { useTryOnLookActions } from '@/Components/Admin/TryOnLooks/useTryOnLookActions';
import { useTryOnLookForm } from '@/Components/Admin/TryOnLooks/useTryOnLookForm';
import { AdminLayout } from '@/Layouts/Admin/AdminLayout';

export default function AdminTryOnLooksIndex({ looks = [] }: TryOnLooksPageProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [homepageOnly, setHomepageOnly] = useState(false);

    const { isSaving, saveLook, deleteLook } = useTryOnLookActions();
    const form = useTryOnLookForm({ looksCount: looks.length, onSave: saveLook });

    const featuredCount = useMemo(
        () => looks.filter((look) => look.isFeaturedOnHome).length,
        [looks],
    );

    const filteredLooks = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return looks.filter((look) => {
            if (homepageOnly && !look.isFeaturedOnHome) return false;
            if (!q) return true;
            return (
                look.modelName.toLowerCase().includes(q) ||
                look.pieces.some((p) => p.name.toLowerCase().includes(q))
            );
        });
    }, [looks, searchQuery, homepageOnly]);

    return (
        <AdminLayout title="Virtual Try-On">
            <AdminPageHeader
                title="Virtual Try-On"
                description="Manage runway models, garment pieces, and interactive hotspot pins."
                actionLabel="Add Try-On Look"
                onActionClick={form.openCreateLook}
            />

            <div className="space-y-5">
                <TryOnLookFilters
                    totalCount={looks.length}
                    featuredCount={featuredCount}
                    homepageOnly={homepageOnly}
                    searchQuery={searchQuery}
                    onHomepageOnlyChange={setHomepageOnly}
                    onSearchQueryChange={setSearchQuery}
                />

                <TryOnLookGrid
                    looks={filteredLooks}
                    onEdit={form.openEditLook}
                    onDelete={deleteLook}
                />
            </div>

            <TryOnLookFormDialog form={form} isSaving={isSaving} />
        </AdminLayout>
    );
}
