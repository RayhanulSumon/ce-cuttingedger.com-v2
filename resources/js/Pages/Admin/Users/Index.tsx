import React, { useMemo } from "react";
import { AdminLayout } from "@/Layouts/Admin/AdminLayout";
import { AdminPageHeader } from "@/Components/Admin/UI/AdminPageHeader";
import { AdminDataTable } from "@/Components/Admin/UI/AdminDataTable";
import { KeyRound, ShieldCheck } from "lucide-react";
import { UsersIndexProps } from "@/Components/Admin/Users/types";
import { useUserManagement } from "@/Components/Admin/Users/useUserManagement";
import { buildUserColumns } from "@/Components/Admin/Users/userColumns";
import { RolesGrid } from "@/Components/Admin/Users/RolesGrid";
import {
    CreateUserDialog,
    DeleteUserDialog,
    EditUserDialog,
} from "@/Components/Admin/Users/UserFormDialogs";
import {
    CreateRoleDialog,
    EditRoleDialog,
} from "@/Components/Admin/Users/RoleFormDialogs";

export default function UsersIndex({
    users = [],
    roles = [],
    permissions = [],
}: UsersIndexProps) {
    const mgmt = useUserManagement(roles);

    const columns = useMemo(
        () =>
            buildUserColumns({
                onEdit: mgmt.openEditModal,
                onToggleStatus: mgmt.handleToggleStatus,
                onDelete: mgmt.setUserToDelete,
            }),
        []
    );

    return (
        <AdminLayout title="Admin Users & Roles">
            <AdminPageHeader
                title="Admin Staff & Spatie Roles"
                description="Manage internal studio administrators and configure granular Spatie roles & permissions."
                badge="Spatie Permission"
                actionLabel={
                    mgmt.activeSection === "staff" ? "Add Admin User" : "Create New Role"
                }
                onActionClick={() =>
                    mgmt.activeSection === "staff"
                        ? mgmt.setIsCreateOpen(true)
                        : mgmt.setIsCreateRoleOpen(true)
                }
            />

            <div className="flex flex-wrap items-center gap-2 mb-6">
                <button
                    type="button"
                    onClick={() => mgmt.setActiveSection("staff")}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        mgmt.activeSection === "staff"
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "bg-surface text-muted border border-line hover:text-ink"
                    }`}
                >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin Staff ({users.length})</span>
                </button>
                <button
                    type="button"
                    onClick={() => mgmt.setActiveSection("roles")}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        mgmt.activeSection === "roles"
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "bg-surface text-muted border border-line hover:text-ink"
                    }`}
                >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Roles & Permissions ({roles.length})</span>
                </button>
            </div>

            {mgmt.activeSection === "staff" ? (
                <AdminDataTable
                    columns={columns}
                    data={users}
                    searchKey="name"
                    searchPlaceholder="Search admin staff by name or email..."
                />
            ) : (
                <RolesGrid
                    roles={roles}
                    permissions={permissions}
                    onEditRole={mgmt.openEditRoleModal}
                    onDeleteRole={mgmt.handleDeleteRole}
                />
            )}

            <CreateUserDialog
                open={mgmt.isCreateOpen}
                onOpenChange={mgmt.setIsCreateOpen}
                roles={roles}
                form={mgmt.createForm}
                onSubmit={mgmt.handleCreate}
            />
            <EditUserDialog
                user={mgmt.editingUser}
                onClose={() => mgmt.setEditingUser(null)}
                roles={roles}
                form={mgmt.editForm}
                onSubmit={mgmt.handleUpdate}
            />
            <CreateRoleDialog
                open={mgmt.isCreateRoleOpen}
                onOpenChange={mgmt.setIsCreateRoleOpen}
                permissions={permissions}
                name={mgmt.createRoleForm.data.name}
                selectedPermissions={mgmt.createRoleForm.data.permissions}
                processing={mgmt.createRoleForm.processing}
                onNameChange={(name) => mgmt.createRoleForm.setData("name", name)}
                onPermissionsChange={(next) =>
                    mgmt.createRoleForm.setData("permissions", next)
                }
                onSubmit={mgmt.handleCreateRole}
            />
            <EditRoleDialog
                role={mgmt.editingRole}
                onClose={() => mgmt.setEditingRole(null)}
                permissions={permissions}
                selectedPermissions={mgmt.editRoleForm.data.permissions}
                processing={mgmt.editRoleForm.processing}
                onPermissionsChange={(next) =>
                    mgmt.editRoleForm.setData("permissions", next)
                }
                onSubmit={mgmt.handleUpdateRole}
            />
            <DeleteUserDialog
                user={mgmt.userToDelete}
                onClose={() => mgmt.setUserToDelete(null)}
                onConfirm={mgmt.handleDelete}
            />
        </AdminLayout>
    );
}
