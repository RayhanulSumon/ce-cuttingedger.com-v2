import React from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/Components/ui/alert-dialog";
import { Capability } from "@/types/models";

interface DeleteCapabilityDialogProps {
    capability: Capability | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function DeleteCapabilityDialog({
    capability,
    onClose,
    onConfirm,
}: DeleteCapabilityDialogProps) {
    return (
        <AlertDialog open={capability !== null} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete {capability?.title}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        {capability &&
                        !capability.parent_id &&
                        (capability.children ?? []).length > 0
                            ? `This also deletes its ${(capability.children ?? []).length} services under this category. `
                            : ""}
                        Visitors opening its old link will be redirected to the capabilities page.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
