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
import { Trash2 } from "lucide-react";
import { BulkDeleteType, ChatSessionItem } from "./types";

interface DeleteSessionDialogProps {
    session: ChatSessionItem | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function DeleteSessionDialog({
    session,
    onClose,
    onConfirm,
}: DeleteSessionDialogProps) {
    return (
        <AlertDialog open={!!session} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent className="bg-surface border border-line text-ink">
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-ink">
                        Delete Chat Transcript?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-subtle">
                        This will permanently remove this visitor session and all conversation
                        logs.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel className="bg-surface-2 border-line text-ink hover:bg-surface-2">
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        className="bg-danger hover:bg-danger-hover text-white"
                    >
                        Delete Transcript
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

interface BulkDeleteSessionsDialogProps {
    type: BulkDeleteType | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function BulkDeleteSessionsDialog({
    type,
    onClose,
    onConfirm,
}: BulkDeleteSessionsDialogProps) {
    return (
        <AlertDialog open={!!type} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent className="bg-surface border border-line text-ink">
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-ink flex items-center gap-2">
                        <Trash2 className="w-5 h-5 text-danger" />
                        {type === "empty"
                            ? "Clear Empty Visitor Sessions?"
                            : "Delete All Chat Transcripts?"}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-subtle">
                        {type === "empty"
                            ? "This will delete all visitor chat sessions that have 0 messages and no captured email leads, cleaning up phantom rows."
                            : "Are you sure you want to delete ALL chat sessions? All visitor conversations, leads, and transcripts will be permanently purged."}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel className="bg-surface-2 border-line text-ink hover:bg-surface-2">
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        className="bg-danger hover:bg-danger-hover text-white font-bold"
                    >
                        {type === "empty" ? "Clear Empty Sessions" : "Yes, Delete All"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
