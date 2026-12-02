import React from "react";
import { AdminLayout } from "@/Layouts/Admin/AdminLayout";
import { AdminPageHeader } from "@/Components/Admin/UI/AdminPageHeader";
import { Button } from "@/Components/ui/button";
import { CapabilitiesIndexProps } from "@/Components/Admin/Capabilities/types";
import { useCapabilityManager } from "@/Components/Admin/Capabilities/useCapabilityManager";
import { CapabilityFilterBar } from "@/Components/Admin/Capabilities/CapabilityFilterBar";
import { CapabilityCategoryCard } from "@/Components/Admin/Capabilities/CapabilityCategoryCard";
import { CapabilityFormDialog } from "@/Components/Admin/Capabilities/CapabilityFormDialog";
import { DeleteCapabilityDialog } from "@/Components/Admin/Capabilities/DeleteCapabilityDialog";

export default function CapabilitiesIndex({ capabilities = [] }: CapabilitiesIndexProps) {
    const cap = useCapabilityManager(capabilities);
    const isSearching = cap.searchQuery.trim().length > 0;

    return (
        <AdminLayout title="Capabilities">
            <AdminPageHeader
                title="Capabilities"
                description="Manage main service categories and the capabilities listed under each."
                actionLabel="Add Category"
                onActionClick={() => cap.openCreate()}
            >
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={cap.toggleAllCategories}
                    className="min-h-10 sm:min-h-9 border-line bg-surface text-xs font-semibold text-ink-2 hover:bg-surface-2 cursor-pointer"
                >
                    {cap.allExpanded ? "Collapse All" : "Expand All"}
                </Button>
            </AdminPageHeader>

            <div className="space-y-4">
                <CapabilityFilterBar
                    capabilities={capabilities}
                    categoryFilter={cap.categoryFilter}
                    onSelectCategory={cap.selectCategoryFilter}
                    searchQuery={cap.searchQuery}
                    onSearchChange={cap.setSearchQuery}
                />

                {cap.filteredCapabilities.length === 0 ? (
                    <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center shadow-xs">
                        <p className="text-sm font-bold text-ink">No matching capabilities</p>
                        <p className="mt-1 text-xs text-subtle">
                            Try clearing your search or choosing &quot;All&quot; categories above.
                        </p>
                    </div>
                ) : (
                    cap.filteredCapabilities.map(({ main, children }) => (
                        <CapabilityCategoryCard
                            key={main.id}
                            main={main}
                            childrenList={children}
                            isExpanded={
                                isSearching || cap.categoryFilter !== "all" || !!cap.openIds[main.id]
                            }
                            onToggle={() => cap.toggleCategory(main.id)}
                            onAddService={() => cap.openCreate(String(main.id))}
                            onEdit={cap.openEdit}
                            onDelete={cap.setToDelete}
                        />
                    ))
                )}
            </div>

            <CapabilityFormDialog
                open={cap.isOpen}
                onOpenChange={cap.setIsOpen}
                editing={cap.editing}
                capabilities={capabilities}
                form={cap.form}
                activePreview={cap.activePreview}
                imageError={cap.imageError}
                showAdvanced={cap.showAdvanced}
                onToggleAdvanced={() => cap.setShowAdvanced((v) => !v)}
                onImageSelect={cap.handleImageSelect}
                onClearImage={cap.clearImage}
                onSubmit={cap.submit}
            />

            <DeleteCapabilityDialog
                capability={cap.toDelete}
                onClose={() => cap.setToDelete(null)}
                onConfirm={cap.confirmDelete}
            />
        </AdminLayout>
    );
}
