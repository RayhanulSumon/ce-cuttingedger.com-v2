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
import { CreditPurchaseItem } from './types';

interface DeleteCreditPurchaseDialogProps {
    purchase: CreditPurchaseItem | null;
    onCancel: () => void;
    onConfirm: () => void;
}

export function DeleteCreditPurchaseDialog({
    purchase,
    onCancel,
    onConfirm,
}: DeleteCreditPurchaseDialogProps) {
    return (
        <AlertDialog open={!!purchase} onOpenChange={(open) => !open && onCancel()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete Purchase #{purchase?.reference_number}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This permanently deletes the credit purchase record from billing history.
                        Already-credited balances on the user account are not altered.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm} className="bg-danger text-white">
                        Delete Record
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
