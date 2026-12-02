import React, { useMemo } from "react";
import { AdminDataTable } from "@/Components/Admin/UI/AdminDataTable";
import { AdminPageHeader } from "@/Components/Admin/UI/AdminPageHeader";
import { AdminLayout } from "@/Layouts/Admin/AdminLayout";
import { PricingIndexProps } from "@/Components/Admin/Pricing/types";
import { usePricingPlans } from "@/Components/Admin/Pricing/usePricingPlans";
import { buildPricingColumns } from "@/Components/Admin/Pricing/pricingColumns";
import { PricingBanners } from "@/Components/Admin/Pricing/PricingBanners";
import {
    DeletePricingPlanDialog,
    PricingPlanFormDialog,
} from "@/Components/Admin/Pricing/PricingPlanDialogs";

export default function PricingIndex({
    plans = [],
    pendingCreditOrdersCount = 0,
    totalCreditOrdersCount = 0,
}: PricingIndexProps) {
    const pricing = usePricingPlans(plans.length);

    const columns = useMemo(
        () =>
            buildPricingColumns({
                onEdit: pricing.openEdit,
                onDelete: pricing.setPlanToDelete,
            }),
        []
    );

    return (
        <AdminLayout title="PRICING & CREDIT PLANS">
            <AdminPageHeader
                title="Pricing & Credit Plans"
                description="Manage the preset credit packs shown on /pricing. Price and credit edits only affect future purchases."
                actionLabel="Create Credit Plan"
                onActionClick={pricing.openCreate}
            />

            <PricingBanners
                pendingCreditOrdersCount={pendingCreditOrdersCount}
                totalCreditOrdersCount={totalCreditOrdersCount}
            />

            <AdminDataTable
                columns={columns}
                data={plans}
                searchKey="name"
                searchPlaceholder="Search credit plans by name..."
            />

            <PricingPlanFormDialog
                open={pricing.modalOpen}
                onOpenChange={pricing.setModalOpen}
                editingPlan={pricing.editingPlan}
                form={pricing.form}
                featuresText={pricing.featuresText}
                onFeaturesTextChange={pricing.setFeaturesText}
                preview={pricing.preview}
                onSubmit={pricing.handleSubmit}
            />

            <DeletePricingPlanDialog
                plan={pricing.planToDelete}
                onClose={() => pricing.setPlanToDelete(null)}
                onConfirm={pricing.handleDelete}
            />
        </AdminLayout>
    );
}
