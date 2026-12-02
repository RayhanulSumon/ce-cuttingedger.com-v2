import React, { useState } from 'react';
import { AdminLayout } from '@/Layouts/Admin/AdminLayout';
import { AdminPageHeader } from '@/Components/Admin/UI/AdminPageHeader';
import { AttributeFormDialog } from '@/Components/Admin/AiFashionModels/AttributeFormDialog';
import { AttributeList } from '@/Components/Admin/AiFashionModels/AttributeList';
import { ModelCardGrid } from '@/Components/Admin/AiFashionModels/ModelCardGrid';
import { ModelFilterBar } from '@/Components/Admin/AiFashionModels/ModelFilterBar';
import { SectionTabs } from '@/Components/Admin/AiFashionModels/SectionTabs';
import { TwinFormDialog } from '@/Components/Admin/AiFashionModels/TwinFormDialog';
import type {
    ActiveSectionTab,
    AiFashionModelsPageProps,
} from '@/Components/Admin/AiFashionModels/types';
import { useAiFashionModelActions } from '@/Components/Admin/AiFashionModels/useAiFashionModelActions';
import { useAiFashionModelFilters } from '@/Components/Admin/AiFashionModels/useAiFashionModelFilters';
import { useAiFashionModelForm } from '@/Components/Admin/AiFashionModels/useAiFashionModelForm';
import { useAttributeForm } from '@/Components/Admin/AiFashionModels/useAttributeForm';

export default function AdminAiFashionModelsIndex({
    twins = [],
    attributes = [],
    defaultPoses = [],
}: AiFashionModelsPageProps) {
    const [activeTab, setActiveTab] = useState<ActiveSectionTab>('models');

    const filters = useAiFashionModelFilters(twins);
    const actions = useAiFashionModelActions();
    const twinForm = useAiFashionModelForm(twins.length, defaultPoses);
    const attributeForm = useAttributeForm(attributes.length);

    return (
        <AdminLayout title="AI fashion models">
            <AdminPageHeader
                title="AI fashion models"
                description="Manage AI AI fashion model models, copyright availability, and custom order options."
                actionLabel={activeTab === 'models' ? 'Add Model' : 'Add Option'}
                onActionClick={
                    activeTab === 'models' ? twinForm.openCreate : attributeForm.openCreate
                }
            />

            <div className="space-y-5">
                <SectionTabs
                    activeTab={activeTab}
                    modelsCount={twins.length}
                    attributesCount={attributes.length}
                    onTabChange={setActiveTab}
                />

                {activeTab === 'models' && (
                    <>
                        <ModelFilterBar
                            totalCount={twins.length}
                            counts={filters.counts}
                            statusFilter={filters.statusFilter}
                            searchQuery={filters.searchQuery}
                            onStatusFilterChange={filters.setStatusFilter}
                            onSearchQueryChange={filters.setSearchQuery}
                        />

                        <ModelCardGrid
                            twins={filters.filteredTwins}
                            hasActiveFilters={
                                Boolean(filters.searchQuery) || filters.statusFilter !== 'all'
                            }
                            onClearFilters={filters.clearFilters}
                            onToggleSoldOut={actions.toggleSoldOut}
                            onEdit={twinForm.openEdit}
                            onDelete={actions.deleteTwin}
                        />
                    </>
                )}

                {activeTab === 'attributes' && (
                    <AttributeList
                        attributes={attributes}
                        onEdit={attributeForm.openEdit}
                        onDelete={actions.deleteAttribute}
                    />
                )}
            </div>

            <TwinFormDialog
                open={twinForm.isOpen}
                onOpenChange={twinForm.handleOpenChange}
                modalTab={twinForm.modalTab}
                onModalTabChange={twinForm.setModalTab}
                editingTwin={twinForm.editingTwin}
                isSaving={twinForm.isSaving}
                formErrors={twinForm.formErrors}
                values={twinForm.values}
                media={twinForm.media}
                onFieldChange={twinForm.updateField}
                onUpcomingToggle={twinForm.handleUpcomingToggle}
                onModelFileChange={twinForm.handleModelFileChange}
                onSourceZipChange={twinForm.handleSourceZipChange}
                onRemoveSourceZip={twinForm.handleRemoveSourceZip}
                onPoseFieldChange={twinForm.handlePoseFieldChange}
                onPoseFileChange={twinForm.handlePoseFileChange}
                onSubmit={twinForm.handleSubmit}
            />

            <AttributeFormDialog
                open={attributeForm.isOpen}
                onOpenChange={attributeForm.setIsOpen}
                editingAttr={attributeForm.editingAttr}
                isSaving={attributeForm.isSaving}
                values={attributeForm.values}
                onFieldChange={attributeForm.updateField}
                onSubmit={attributeForm.handleSubmit}
            />
        </AdminLayout>
    );
}
