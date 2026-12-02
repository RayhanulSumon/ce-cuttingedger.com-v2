import React, { useMemo } from 'react';
import { DeleteProjectDialog } from '@/Components/Admin/Projects/DeleteProjectDialog';
import { buildProjectColumns } from '@/Components/Admin/Projects/projectColumns';
import { ProjectFormDialog } from '@/Components/Admin/Projects/ProjectFormDialog';
import { ProjectsIndexProps } from '@/Components/Admin/Projects/types';
import { useProjectActions } from '@/Components/Admin/Projects/useProjectActions';
import { useProjectForm } from '@/Components/Admin/Projects/useProjectForm';
import { AdminDataTable } from '@/Components/Admin/UI/AdminDataTable';
import { AdminPageHeader } from '@/Components/Admin/UI/AdminPageHeader';
import { AdminLayout } from '@/Layouts/Admin/AdminLayout';

export default function ProjectsIndex({
    projects = [],
    categories = [],
}: ProjectsIndexProps) {
    const projectForm = useProjectForm(categories);
    const { projectToDelete, setProjectToDelete, confirmDelete } = useProjectActions();

    const columns = useMemo(
        () =>
            buildProjectColumns({
                onEdit: projectForm.openEdit,
                onDelete: setProjectToDelete,
            }),
        [projectForm.openEdit, setProjectToDelete]
    );

    return (
        <AdminLayout title="PORTFOLIO & FLAGSHIPS">
            <AdminPageHeader
                title="Projects Management"
                description="Curate kinetic showcases, digital flagships, and spatial 3D experiences."
                actionLabel="Create Project"
                onActionClick={projectForm.openCreate}
            />

            <AdminDataTable
                columns={columns}
                data={projects}
                searchKey="title"
                searchPlaceholder="Search projects by title..."
            />

            <ProjectFormDialog
                open={projectForm.isOpen}
                mode={projectForm.mode}
                data={projectForm.data}
                setData={projectForm.setData}
                categories={categories}
                processing={projectForm.processing}
                onClose={projectForm.closeForm}
                onSubmit={projectForm.handleSubmit}
            />

            <DeleteProjectDialog
                project={projectToDelete}
                onCancel={() => setProjectToDelete(null)}
                onConfirm={confirmDelete}
            />
        </AdminLayout>
    );
}
