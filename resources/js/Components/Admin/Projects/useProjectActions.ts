import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Project } from '@/types/models';

/** Manages project deletion state and Inertia destroy mutation. */
export function useProjectActions() {
    const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

    const confirmDelete = () => {
        if (!projectToDelete) {
            return;
        }

        router.delete(route('admin.projects.destroy', projectToDelete.id), {
            onSuccess: () => setProjectToDelete(null),
        });
    };

    return {
        projectToDelete,
        setProjectToDelete,
        confirmDelete,
    };
}
