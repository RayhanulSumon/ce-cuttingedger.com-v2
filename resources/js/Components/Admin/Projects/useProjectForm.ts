import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Category, Project } from '@/types/models';
import {
    createEmptyProjectFormData,
    ProjectFormData,
    ProjectFormMode,
    projectToFormData,
} from './types';

/** Manages create/edit modal state and Inertia form submission for admin projects. */
export function useProjectForm(categories: Category[]) {
    const [isOpen, setIsOpen] = useState(false);
    const [mode, setMode] = useState<ProjectFormMode>('create');
    const [editingProject, setEditingProject] = useState<Project | null>(null);

    const defaultCategoryId = categories[0]?.id ?? '';
    const form = useForm<ProjectFormData>(createEmptyProjectFormData(defaultCategoryId));

    const openCreate = () => {
        setMode('create');
        setEditingProject(null);
        form.setData(createEmptyProjectFormData(categories[0]?.id ?? ''));
        form.clearErrors();
        setIsOpen(true);
    };

    const openEdit = (project: Project) => {
        setMode('edit');
        setEditingProject(project);
        form.setData(projectToFormData(project));
        form.clearErrors();
        setIsOpen(true);
    };

    const closeForm = () => {
        setIsOpen(false);
        setEditingProject(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (mode === 'create') {
            form.post(route('admin.projects.store'), {
                onSuccess: () => {
                    closeForm();
                    form.reset();
                },
            });
            return;
        }

        if (!editingProject) {
            return;
        }

        form.put(route('admin.projects.update', editingProject.id), {
            onSuccess: () => {
                closeForm();
                form.reset();
            },
        });
    };

    return {
        isOpen,
        mode,
        data: form.data,
        setData: form.setData,
        processing: form.processing,
        openCreate,
        openEdit,
        closeForm,
        handleSubmit,
    };
}
