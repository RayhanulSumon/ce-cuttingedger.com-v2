import React, { useMemo } from "react";
import { AdminLayout } from "@/Layouts/Admin/AdminLayout";
import { AdminPageHeader } from "@/Components/Admin/UI/AdminPageHeader";
import { AdminDataTable } from "@/Components/Admin/UI/AdminDataTable";
import { ClientAccountsIndexProps } from "@/Components/Admin/ClientAccounts/types";
import { useClientAccounts } from "@/Components/Admin/ClientAccounts/useClientAccounts";
import { buildClientAccountColumns } from "@/Components/Admin/ClientAccounts/clientAccountColumns";
import {
    ClientAccountFormDialog,
    DeleteClientDialog,
} from "@/Components/Admin/ClientAccounts/ClientAccountDialogs";

export default function ClientAccountsIndex({
    clients = [],
    clientRoleId,
}: ClientAccountsIndexProps) {
    const accounts = useClientAccounts(clientRoleId);

    const columns = useMemo(
        () =>
            buildClientAccountColumns({
                onEdit: accounts.openEditModal,
                onVerifyEmail: accounts.handleVerifyEmail,
                onToggleStatus: accounts.handleToggleStatus,
                onDelete: accounts.setClientToDelete,
            }),
        []
    );

    return (
        <AdminLayout title="Client Accounts">
            <AdminPageHeader
                title="Registered Client Accounts"
                description="Manage registered clients, verify email addresses, and inspect client portal accounts."
                badge={`${clients.length} Clients`}
                actionLabel="Add Client Account"
                onActionClick={() => accounts.setIsCreateOpen(true)}
            />

            <AdminDataTable
                columns={columns}
                data={clients}
                searchKey="name"
                searchPlaceholder="Search clients by name, email, or brand..."
            />

            <ClientAccountFormDialog
                mode="create"
                open={accounts.isCreateOpen}
                onOpenChange={accounts.setIsCreateOpen}
                form={accounts.createForm}
                onSubmit={accounts.handleCreate}
            />

            <ClientAccountFormDialog
                mode="edit"
                open={!!accounts.editingClient}
                onOpenChange={(open) => !open && accounts.setEditingClient(null)}
                form={accounts.editForm}
                onSubmit={accounts.handleUpdate}
            />

            <DeleteClientDialog
                client={accounts.clientToDelete}
                onClose={() => accounts.setClientToDelete(null)}
                onConfirm={accounts.handleDelete}
            />
        </AdminLayout>
    );
}
