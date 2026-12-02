import React, { useMemo, useState } from "react";
import { AdminDataTable } from "@/Components/Admin/UI/AdminDataTable";
import { AdminPageHeader } from "@/Components/Admin/UI/AdminPageHeader";
import { ImportRedirectsDialog, ResolveNotFoundDialog } from "@/Components/Admin/Redirects/RedirectActionDialogs";
import { RedirectPagination } from "@/Components/Admin/Redirects/RedirectPagination";
import { RedirectRuleDialog } from "@/Components/Admin/Redirects/RedirectRuleDialog";
import { RedirectStatsCards } from "@/Components/Admin/Redirects/RedirectStatsCards";
import { RedirectHeaderActions, RedirectTabsToolbar } from "@/Components/Admin/Redirects/RedirectTabsToolbar";
import { buildNotFoundColumns, renderNotFoundMobileCard } from "@/Components/Admin/Redirects/notFoundColumns";
import { buildRedirectColumns, renderRedirectMobileCard } from "@/Components/Admin/Redirects/redirectColumns";
import { NotFoundLog, RedirectRule, RedirectsIndexProps } from "@/Components/Admin/Redirects/types";
import { useRedirectActions } from "@/Components/Admin/Redirects/useRedirectActions";
import { useRedirectFilters } from "@/Components/Admin/Redirects/useRedirectFilters";
import { AdminLayout } from "@/Layouts/Admin/AdminLayout";

export default function RedirectsIndex({
    redirects,
    notFoundLogs = [],
    filters = {},
    stats,
}: RedirectsIndexProps) {
    const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<RedirectRule | null>(null);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [resolvingLog, setResolvingLog] = useState<NotFoundLog | null>(null);

    const { searchQuery, setSearchQuery, activeTab, setActiveTab, handleSearch, goToPageUrl } =
        useRedirectFilters(filters);
    const actions = useRedirectActions();

    const openCreateModal = () => {
        setEditingRule(null);
        setIsRuleModalOpen(true);
    };

    const openEditModal = (rule: RedirectRule) => {
        setEditingRule(rule);
        setIsRuleModalOpen(true);
    };

    const closeRuleModal = () => {
        setIsRuleModalOpen(false);
        setEditingRule(null);
    };

    const redirectHandlers = useMemo(
        () => ({
            onToggle: actions.toggleRule,
            onEdit: openEditModal,
            onDelete: actions.deleteRule,
        }),
        []
    );

    const redirectColumns = useMemo(
        () => buildRedirectColumns(redirectHandlers),
        [redirectHandlers]
    );

    const notFoundColumns = useMemo(
        () => buildNotFoundColumns({ onResolve: setResolvingLog }),
        []
    );

    return (
        <AdminLayout title="Redirects & 404 Engine">
            <div className="space-y-6 sm:space-y-8">
                <AdminPageHeader
                    title="Traffic & Redirect Engine"
                    description="Self-serve 301/302 link preservation, regex router, and real-time 404 error intelligence."
                    badge="SEO Engine"
                    eyebrow="Indexing & Link Equity"
                >
                    <RedirectHeaderActions
                        onExport={actions.exportCsv}
                        onImport={() => setIsImportModalOpen(true)}
                        onCreate={openCreateModal}
                    />
                </AdminPageHeader>

                <RedirectStatsCards stats={stats} />

                <RedirectTabsToolbar
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    totalRedirects={redirects.total}
                    total404s={stats.total_404s}
                    notFoundLogsCount={notFoundLogs.length}
                    searchQuery={searchQuery}
                    onSearchQueryChange={setSearchQuery}
                    onSearchSubmit={handleSearch}
                    onClear404s={actions.clear404s}
                />

                {activeTab === "rules" && (
                    <div className="space-y-4">
                        <AdminDataTable
                            columns={redirectColumns}
                            data={redirects.data}
                            pageSize={Math.max(redirects.data.length, 1)}
                            emptyMessage="No redirect rules found matching your criteria."
                            renderMobileCard={(rule) =>
                                renderRedirectMobileCard(rule, redirectHandlers)
                            }
                        />
                        <RedirectPagination links={redirects.links} onNavigate={goToPageUrl} />
                    </div>
                )}

                {activeTab === "404s" && (
                    <AdminDataTable
                        columns={notFoundColumns}
                        data={notFoundLogs}
                        pageSize={Math.max(notFoundLogs.length, 1)}
                        emptyMessage="Zero 404 dropped requests currently logged. All crawl pathways clean!"
                        renderMobileCard={(log) =>
                            renderNotFoundMobileCard(log, setResolvingLog)
                        }
                    />
                )}
            </div>

            <RedirectRuleDialog
                open={isRuleModalOpen}
                editingRule={editingRule}
                onClose={closeRuleModal}
            />
            <ResolveNotFoundDialog
                log={resolvingLog}
                onClose={() => setResolvingLog(null)}
            />
            <ImportRedirectsDialog
                open={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
            />
        </AdminLayout>
    );
}
