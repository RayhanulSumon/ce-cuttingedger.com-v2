import React, { useMemo } from "react";
import { AdminLayout } from "@/Layouts/Admin/AdminLayout";
import { AdminPageHeader } from "@/Components/Admin/UI/AdminPageHeader";
import { AdminDataTable } from "@/Components/Admin/UI/AdminDataTable";
import { TeamIndexProps } from "@/Components/Admin/Team/types";
import { useTeamManagement } from "@/Components/Admin/Team/useTeamManagement";
import { buildTeamColumns } from "@/Components/Admin/Team/teamColumns";
import {
    DeleteTeamMemberDialog,
    TeamMemberFormDialog,
} from "@/Components/Admin/Team/TeamDialogs";

export default function TeamIndex({ team = [] }: TeamIndexProps) {
    const mgmt = useTeamManagement();

    const columns = useMemo(
        () =>
            buildTeamColumns({
                onEdit: mgmt.openEdit,
                onDelete: mgmt.setMemberToDelete,
            }),
        []
    );

    return (
        <AdminLayout title="CREW & OPERATIVES">
            <AdminPageHeader
                title="Team Members"
                description="Governs studio leaders, kinetic designers, and creative technologist profiles."
                actionLabel="Add Operative"
                onActionClick={() => mgmt.setIsCreateOpen(true)}
            />

            <AdminDataTable
                columns={columns}
                data={team}
                searchKey="name"
                searchPlaceholder="Search crew by name..."
            />

            <TeamMemberFormDialog
                mode="create"
                open={mgmt.isCreateOpen}
                onOpenChange={mgmt.setIsCreateOpen}
                form={mgmt.createForm}
                onSubmit={mgmt.handleCreate}
            />

            <TeamMemberFormDialog
                mode="edit"
                open={!!mgmt.editingMember}
                onOpenChange={(open) => !open && mgmt.setEditingMember(null)}
                form={mgmt.editForm}
                onSubmit={mgmt.handleUpdate}
            />

            <DeleteTeamMemberDialog
                member={mgmt.memberToDelete}
                onClose={() => mgmt.setMemberToDelete(null)}
                onConfirm={mgmt.handleDelete}
            />
        </AdminLayout>
    );
}
