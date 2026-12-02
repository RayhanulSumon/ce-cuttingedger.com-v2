import React from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/Components/ui/alert-dialog';
import { Project } from '@/types/models';

interface DeleteProjectDialogProps {
    project: Project | null;
    onCancel: () => void;
    onConfirm: () => void;
}

export function DeleteProjectDialog({
    project,
    onCancel,
    onConfirm,
}: DeleteProjectDialogProps) {
    return (
        <AlertDialog open={!!project} onOpenChange={(open) => !open && onCancel()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Purge Flagship Project?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you certain you wish to archive project{' '}
                        <span className="font-semibold text-ink">{project?.title}</span>?
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>Purge Project</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
