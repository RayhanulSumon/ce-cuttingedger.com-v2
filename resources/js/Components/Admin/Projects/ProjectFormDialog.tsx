import React from 'react';
import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Category } from '@/types/models';
import {
    ProjectCaseStudySection,
    ProjectCoreFields,
    ProjectFlagsSection,
    ProjectSeoSection,
} from './ProjectFormSections';
import { ProjectFormData, ProjectFormMode, ProjectFormSetter } from './types';

interface ProjectFormDialogProps {
    open: boolean;
    mode: ProjectFormMode;
    data: ProjectFormData;
    setData: ProjectFormSetter;
    categories: Category[];
    processing: boolean;
    onClose: () => void;
    onSubmit: (e: React.FormEvent) => void;
}

const DIALOG_COPY: Record<
    ProjectFormMode,
    { title: string; description: string; submitLabel: string; pendingLabel: string }
> = {
    create: {
        title: 'Commission New Flagship Project',
        description: 'Define project assets, metadata, client credentials, and deliverables.',
        submitLabel: 'Publish Project',
        pendingLabel: 'Publishing...',
    },
    edit: {
        title: 'Modify Project Blueprint',
        description: 'Revise specifications, live links, and asset references.',
        submitLabel: 'Save Modifications',
        pendingLabel: 'Saving...',
    },
};

export function ProjectFormDialog({
    open,
    mode,
    data,
    setData,
    categories,
    processing,
    onClose,
    onSubmit,
}: ProjectFormDialogProps) {
    const copy = DIALOG_COPY[mode];

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
            <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{copy.title}</DialogTitle>
                    <DialogDescription>{copy.description}</DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-5 pt-2">
                    <ProjectCoreFields
                        data={data}
                        setData={setData}
                        categories={categories}
                    />
                    <ProjectCaseStudySection data={data} setData={setData} />
                    <ProjectSeoSection data={data} setData={setData} />
                    <ProjectFlagsSection data={data} setData={setData} />

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? copy.pendingLabel : copy.submitLabel}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
